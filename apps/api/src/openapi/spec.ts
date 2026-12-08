export const openApiSpec = {
  openapi: '3.1.0',
  info: {
    title: 'VERITAX AI API Gateway',
    version: '0.1.0',
    description: 'Primary authorization and business workflow API gateway for VERITAX AI.',
  },
  servers: [{ url: '/api/v1' }],
  paths: {
    '/health': {
      get: {
        summary: 'Service and dependency health check',
        responses: { '200': { description: 'Healthy or degraded' }, '503': { description: 'Unhealthy' } },
      },
    },
    '/auth/register': {
      post: {
        summary: 'Register a new user account',
        responses: { '201': { description: 'User registered' }, '409': { description: 'Email conflict' } },
      },
    },
    '/auth/login': {
      post: {
        summary: 'Authenticate and receive JWT access token',
        responses: { '200': { description: 'Authenticated' }, '401': { description: 'Invalid credentials' } },
      },
    },
    '/auth/me': {
      get: {
        summary: 'Get current authenticated user profile',
        responses: { '200': { description: 'Current user' }, '401': { description: 'Unauthenticated' } },
      },
    },
    '/admin/audit-logs': {
      get: {
        summary: 'Read recent audit logs (Admin only)',
        responses: { '200': { description: 'Audit log entries' }, '403': { description: 'Forbidden' } },
      },
    },
  },
};
