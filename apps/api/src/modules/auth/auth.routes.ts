import crypto from 'node:crypto';
import { Router, Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import {
  AuthUserDto,
  ERROR_CODES,
  ROLE_PERMISSIONS,
  RoleKey,
} from '@veritax/shared-contracts';
import { env } from '../../config/env.js';
import { UserModel } from '../../models/User.js';
import { AuditLogModel } from '../../models/AuditLog.js';
import { AppError } from '../../middleware/errorHandler.js';
import { authenticateJwt } from '../../middleware/auth.js';

export const authRouter = Router();

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
  fullName: z.string().min(2).max(120),
  roleKey: z.enum(['citizen', 'lawyer', 'police']).default('citizen'),
  preferredLanguage: z.enum(['en', 'ta', 'hi']).default('en'),
  consentAccepted: z.boolean().optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

function toAuthUserDto(user: {
  _id: unknown;
  tenantId: string;
  email: string;
  fullName: string;
  roleKey: RoleKey;
  preferredLanguage: 'en' | 'ta' | 'hi';
  status: 'active' | 'suspended' | 'pending_verification';
}): AuthUserDto {
  return {
    id: String(user._id),
    tenantId: user.tenantId,
    email: user.email,
    fullName: user.fullName,
    roleKey: user.roleKey,
    permissions: ROLE_PERMISSIONS[user.roleKey] ?? [],
    preferredLanguage: user.preferredLanguage,
    status: user.status,
  };
}

function signAccessToken(user: { _id: unknown; tenantId: string; roleKey: RoleKey }): string {
  return jwt.sign(
    {
      sub: String(user._id),
      tenantId: user.tenantId,
      roleKey: user.roleKey,
    },
    env.JWT_ACCESS_SECRET,
    { expiresIn: env.JWT_ACCESS_EXPIRES_IN as jwt.SignOptions['expiresIn'] }
  );
}

authRouter.post('/register', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const input = registerSchema.parse(req.body);
    const existing = await UserModel.findOne({ email: input.email.toLowerCase() });
    if (existing) {
      throw new AppError(409, ERROR_CODES.CONFLICT, 'An account with this email already exists.');
    }

    const passwordHash = await bcrypt.hash(input.password, 12);
    const tenantId = `ten_${crypto.randomUUID()}`;
    const status = input.roleKey === 'citizen' ? 'active' : 'pending_verification';

    const user = await UserModel.create({
      tenantId,
      email: input.email.toLowerCase(),
      passwordHash,
      fullName: input.fullName,
      roleKey: input.roleKey,
      status,
      preferredLanguage: input.preferredLanguage,
      consentAcceptedAt: input.consentAccepted === false ? undefined : new Date(),
    });

    await AuditLogModel.create({
      tenantId: user.tenantId,
      actorId: String(user._id),
      actorRole: user.roleKey,
      action: 'user_registered',
      resourceType: 'users',
      resourceId: String(user._id),
      status: 'success',
      ipAddress: req.ip,
      requestId: req.requestId,
    });

    const accessToken = signAccessToken(user);
    res.status(201).json({ user: toAuthUserDto(user), accessToken });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/login', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const input = loginSchema.parse(req.body);
    const user = await UserModel.findOne({ email: input.email.toLowerCase() });
    if (!user) {
      throw new AppError(401, ERROR_CODES.UNAUTHENTICATED, 'Invalid email or password.');
    }

    const valid = await bcrypt.compare(input.password, user.passwordHash);
    if (!valid) {
      await AuditLogModel.create({
        tenantId: user.tenantId,
        actorId: String(user._id),
        actorRole: user.roleKey,
        action: 'user_login_failed',
        resourceType: 'auth',
        status: 'denied',
        ipAddress: req.ip,
        requestId: req.requestId,
      });
      throw new AppError(401, ERROR_CODES.UNAUTHENTICATED, 'Invalid email or password.');
    }

    if (user.status === 'suspended') {
      throw new AppError(403, ERROR_CODES.FORBIDDEN_ROLE, 'Account is suspended.');
    }

    user.lastLoginAt = new Date();
    await user.save();

    await AuditLogModel.create({
      tenantId: user.tenantId,
      actorId: String(user._id),
      actorRole: user.roleKey,
      action: 'user_login',
      resourceType: 'auth',
      status: 'success',
      ipAddress: req.ip,
      requestId: req.requestId,
    });

    const accessToken = signAccessToken(user);
    res.status(200).json({ user: toAuthUserDto(user), accessToken });
  } catch (err) {
    next(err);
  }
});

authRouter.get('/me', authenticateJwt, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await UserModel.findById(req.auth!.userId);
    if (!user) {
      throw new AppError(404, ERROR_CODES.RESOURCE_NOT_FOUND, 'User not found.');
    }
    res.status(200).json({ user: toAuthUserDto(user) });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/logout', authenticateJwt, async (req: Request, res: Response, next: NextFunction) => {
  try {
    await AuditLogModel.create({
      tenantId: req.auth!.tenantId,
      actorId: req.auth!.userId,
      actorRole: req.auth!.roleKey,
      action: 'user_logout',
      resourceType: 'auth',
      status: 'success',
      ipAddress: req.ip,
      requestId: req.requestId,
    });
    res.status(200).json({ message: 'Logged out successfully.' });
  } catch (err) {
    next(err);
  }
});
