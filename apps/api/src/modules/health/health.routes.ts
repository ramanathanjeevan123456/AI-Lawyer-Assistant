import { Router } from 'express';
import { ServiceHealthDto } from '@veritax/shared-contracts';
import { getDatabaseHealth } from '../../config/db.js';
import { env } from '../../config/env.js';

export const healthRouter = Router();

healthRouter.get('/', async (_req, res) => {
  const dbHealth = getDatabaseHealth();
  let aiHealth: { status: 'up' | 'down'; detail?: string } = { status: 'down', detail: 'unreachable' };

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 1500);
    const resp = await fetch(`${env.AI_SERVICE_URL}/health`, { signal: controller.signal });
    clearTimeout(timeout);
    if (resp.ok) {
      aiHealth = { status: 'up', detail: 'connected' };
    } else {
      aiHealth = { status: 'down', detail: `http_${resp.status}` };
    }
  } catch {
    aiHealth = { status: 'down', detail: 'unreachable' };
  }

  const overallStatus: ServiceHealthDto['status'] =
    dbHealth.status === 'up' && aiHealth.status === 'up'
      ? 'ok'
      : dbHealth.status === 'up'
      ? 'degraded'
      : 'down';

  const payload: ServiceHealthDto = {
    status: overallStatus,
    service: 'veritax-api-gateway',
    version: '0.1.0',
    timestamp: new Date().toISOString(),
    dependencies: {
      mongodb: dbHealth,
      ai_service: aiHealth,
    },
  };

  res.status(overallStatus === 'down' ? 503 : 200).json(payload);
});
