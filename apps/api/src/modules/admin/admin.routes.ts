import { Router } from 'express';
import { authenticateJwt, requirePermission } from '../../middleware/auth.js';
import { PERMISSIONS } from '@veritax/shared-contracts';
import { AuditLogModel } from '../../models/AuditLog.js';

export const adminRouter = Router();

adminRouter.get(
  '/audit-logs',
  authenticateJwt,
  requirePermission(PERMISSIONS.ADMIN_AUDIT_READ),
  async (_req, res, next) => {
    try {
      const logs = await AuditLogModel.find().sort({ timestamp: -1 }).limit(50).lean();
      res.status(200).json({ items: logs });
    } catch (err) {
      next(err);
    }
  }
);
