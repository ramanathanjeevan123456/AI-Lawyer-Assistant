import crypto from 'node:crypto';
import { env } from '../config/env.js';

export function signInternalServiceRequest(
  method: string,
  path: string,
  body: string,
  userContext: { userId: string; tenantId: string; roleKey: string }
): Record<string, string> {
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const payload = `${timestamp}.${method.toUpperCase()}.${path}.${body}`;
  const signature = crypto
    .createHmac('sha256', env.INTERNAL_SERVICE_HMAC_SECRET)
    .update(payload)
    .digest('hex');

  return {
    'x-veritax-timestamp': timestamp,
    'x-veritax-signature': signature,
    'x-veritax-user-id': userContext.userId,
    'x-veritax-tenant-id': userContext.tenantId,
    'x-veritax-role': userContext.roleKey,
  };
}
