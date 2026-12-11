import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';
import { signInternalServiceRequest } from '../src/utils/hmac.js';
import { assertTenantAccess } from '../src/middleware/auth.js';
import { AppError } from '../src/middleware/errorHandler.js';

describe('Phase 1 API Gateway Foundation (Health, Auth, RBAC, HMAC)', () => {
  let mongoServer: MongoMemoryServer;
  const app = createApp();

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await connectDatabase(mongoServer.getUri());
  });

  afterAll(async () => {
    await disconnectDatabase();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  it('GET /api/v1/health reports MongoDB up', async () => {
    const res = await request(app).get('/api/v1/health');
    expect([200, 503]).toContain(res.status);
    expect(res.body.service).toBe('veritax-api-gateway');
    expect(res.body.dependencies.mongodb.status).toBe('up');
  });

  it('registers a citizen, logs in, and accesses /auth/me', async () => {
    const reg = await request(app).post('/api/v1/auth/register').send({
      email: 'citizen@veritax.in',
      password: 'StrongPassword123!',
      fullName: 'Aarav Citizen',
      roleKey: 'citizen',
      preferredLanguage: 'en',
    });
    expect(reg.status).toBe(201);
    expect(reg.body.user.roleKey).toBe('citizen');
    expect(reg.body.accessToken).toBeTruthy();

    const login = await request(app).post('/api/v1/auth/login').send({
      email: 'citizen@veritax.in',
      password: 'StrongPassword123!',
    });
    expect(login.status).toBe(200);
    const token = login.body.accessToken;

    const me = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe('citizen@veritax.in');
  });

  it('enforces RBAC: rejects unauthenticated (401) and citizen access to admin audit logs (403)', async () => {
    const unauth = await request(app).get('/api/v1/admin/audit-logs');
    expect(unauth.status).toBe(401);

    const login = await request(app).post('/api/v1/auth/login').send({
      email: 'citizen@veritax.in',
      password: 'StrongPassword123!',
    });
    const forbidden = await request(app)
      .get('/api/v1/admin/audit-logs')
      .set('Authorization', `Bearer ${login.body.accessToken}`);
    expect(forbidden.status).toBe(403);
    expect(forbidden.body.error.code).toBe('FORBIDDEN_ROLE');
  });

  it('generates valid HMAC headers for internal AI service requests', () => {
    const headers = signInternalServiceRequest('POST', '/internal/v1/ping', '{"ok":true}', {
      userId: 'u1',
      tenantId: 't1',
      roleKey: 'lawyer',
    });
    expect(headers['x-veritax-signature']).toMatch(/^[a-f0-9]{64}$/);
    expect(headers['x-veritax-tenant-id']).toBe('t1');
  });

  it('rejects duplicate email registration (409) and invalid credentials (401)', async () => {
    const dup = await request(app).post('/api/v1/auth/register').send({
      email: 'citizen@veritax.in',
      password: 'StrongPassword123!',
      fullName: 'Duplicate User',
      roleKey: 'citizen',
    });
    expect(dup.status).toBe(409);
    expect(dup.body.error.code).toBe('CONFLICT');

    const badLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'citizen@veritax.in',
      password: 'WrongPassword!',
    });
    expect(badLogin.status).toBe(401);
    expect(badLogin.body.error.code).toBe('UNAUTHENTICATED');
  });

  it('enforces tenant isolation in assertTenantAccess (blocks cross-tenant, allows same-tenant & admin)', () => {
    const citizenReq = {
      auth: { userId: 'u1', tenantId: 'ten_a', roleKey: 'citizen', permissions: [] },
    } as never;

    expect(() => assertTenantAccess(citizenReq, 'ten_a')).not.toThrow();
    expect(() => assertTenantAccess(citizenReq, 'ten_b')).toThrowError(AppError);

    const adminReq = {
      auth: { userId: 'a1', tenantId: 'ten_admin', roleKey: 'admin', permissions: [] },
    } as never;
    expect(() => assertTenantAccess(adminReq, 'ten_b')).not.toThrow();
  });

  it('returns structured 404 with requestId for unknown routes', async () => {
    const res = await request(app).get('/api/v1/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('RESOURCE_NOT_FOUND');
    expect(res.body.error.requestId).toBeTruthy();
    expect(res.body.error.requestId).not.toBe('none');
  });
});
