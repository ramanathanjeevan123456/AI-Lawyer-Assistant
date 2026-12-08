import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import {
  ERROR_CODES,
  PermissionKey,
  ROLE_PERMISSIONS,
  RoleKey,
} from '@veritax/shared-contracts';
import { env } from '../config/env.js';
import { AppError } from './errorHandler.js';
import { AuditLogModel } from '../models/AuditLog.js';

export interface AuthContext {
  userId: string;
  tenantId: string;
  roleKey: RoleKey;
  permissions: PermissionKey[];
}

declare global {
  namespace Express {
    interface Request {
      auth?: AuthContext;
    }
  }
}

export function authenticateJwt(req: Request, _res: Response, next: NextFunction): void {
  const header = req.header('authorization');
  if (!header || !header.startsWith('Bearer ')) {
    throw new AppError(401, ERROR_CODES.UNAUTHENTICATED, 'Authentication token is required.');
  }

  const token = header.slice(7).trim();
  try {
    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET) as {
      sub: string;
      tenantId: string;
      roleKey: RoleKey;
    };
    const permissions = ROLE_PERMISSIONS[payload.roleKey] ?? [];
    req.auth = {
      userId: payload.sub,
      tenantId: payload.tenantId,
      roleKey: payload.roleKey,
      permissions,
    };
    next();
  } catch {
    throw new AppError(401, ERROR_CODES.UNAUTHENTICATED, 'Invalid or expired authentication token.');
  }
}

export function requireRole(...allowedRoles: RoleKey[]) {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    if (!req.auth) {
      throw new AppError(401, ERROR_CODES.UNAUTHENTICATED, 'Authentication required.');
    }
    if (!allowedRoles.includes(req.auth.roleKey)) {
      await AuditLogModel.create({
        tenantId: req.auth.tenantId,
        actorId: req.auth.userId,
        actorRole: req.auth.roleKey,
        action: 'access_denied_role',
        resourceType: req.baseUrl || 'route',
        status: 'denied',
        ipAddress: req.ip,
        requestId: req.requestId,
      }).catch(() => undefined);
      throw new AppError(403, ERROR_CODES.FORBIDDEN_ROLE, 'Insufficient role privileges.');
    }
    next();
  };
}

export function requirePermission(...required: PermissionKey[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.auth) {
      throw new AppError(401, ERROR_CODES.UNAUTHENTICATED, 'Authentication required.');
    }
    const hasAll = required.every((p) => req.auth!.permissions.includes(p));
    if (!hasAll) {
      throw new AppError(403, ERROR_CODES.FORBIDDEN_ROLE, 'Missing required permission.');
    }
    next();
  };
}

export function assertTenantAccess(req: Request, targetTenantId: string): void {
  if (!req.auth) {
    throw new AppError(401, ERROR_CODES.UNAUTHENTICATED, 'Authentication required.');
  }
  if (req.auth.roleKey !== 'admin' && req.auth.tenantId !== targetTenantId) {
    throw new AppError(
      403,
      ERROR_CODES.FORBIDDEN_TENANT_ACCESS,
      'Cross-tenant resource access is forbidden.'
    );
  }
}
