import React, { useEffect, useState } from 'react';
import { AuthUserDto, ServiceHealthDto } from '@veritax/shared-contracts';
import { apiRequest, ApiClientError } from './services/apiClient';
import { Alert } from './components/ui/Alert';
import { Badge, Card } from './components/ui/Card';
import { Button } from './components/ui/Button';

export function App() {
  const [health, setHealth] = useState<ServiceHealthDto | null>(null);
  const [healthError, setHealthError] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUserDto | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [roleKey, setRoleKey] = useState<'citizen' | 'lawyer' | 'police'>('citizen');
  const [authError, setAuthError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiRequest<ServiceHealthDto>('/health')
      .then(setHealth)
      .catch((err) => setHealthError(err instanceof Error ? err.message : 'Health check failed'));
  }, []);

  async function handleAuthSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    setSubmitting(true);
    try {
      const path = mode === 'login' ? '/auth/login' : '/auth/register';
      const body =
        mode === 'login'
          ? { email, password }
          : { email, password, fullName, roleKey, preferredLanguage: 'en' };
      const res = await apiRequest<{ user: AuthUserDto; accessToken: string }>(path, {
        method: 'POST',
        body: JSON.stringify(body),
      });
      setUser(res.user);
      setToken(res.accessToken);
    } catch (err) {
      setAuthError(err instanceof ApiClientError ? err.message : 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLogout() {
    if (token) {
      await apiRequest('/auth/logout', { method: 'POST', token }).catch(() => undefined);
    }
    setUser(null);
    setToken(null);
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-lg font-bold tracking-tight">VERITAX AI</span>
          <Badge tone="simulation">Phase 1 Foundation</Badge>
        </div>
        {user && (
          <div className="flex items-center gap-4 text-sm">
            <span>
              {user.fullName} ({user.roleKey})
            </span>
            <Button variant="secondary" onClick={handleLogout}>
              Logout
            </Button>
          </div>
        )}
      </header>

      <main className="mx-auto max-w-4xl p-6 space-y-6">
        <Card title="System & API Gateway Health">
          {healthError ? (
            <Alert tone="warning" title="Backend Gateway Unreachable">
              {healthError} (Start `apps/api` to verify live connectivity.)
            </Alert>
          ) : health ? (
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <Badge tone={health.status === 'ok' ? 'verified' : 'simulation'}>
                Gateway: {health.status.toUpperCase()}
              </Badge>
              <span>MongoDB: {health.dependencies.mongodb?.status ?? 'unknown'}</span>
              <span>AI Service: {health.dependencies.ai_service?.status ?? 'unknown'}</span>
            </div>
          ) : (
            <p className="text-sm text-slate-500">Checking backend health...</p>
          )}
        </Card>

        {!user ? (
          <Card title={mode === 'login' ? 'Sign In to VERITAX AI' : 'Create VERITAX AI Account'}>
            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {authError && <Alert tone="error">{authError}</Alert>}
              {mode === 'register' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-slate-700">Full Name</label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700">Role</label>
                    <select
                      value={roleKey}
                      onChange={(e) => setRoleKey(e.target.value as 'citizen' | 'lawyer' | 'police')}
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                    >
                      <option value="citizen">Citizen</option>
                      <option value="lawyer">Lawyer / Advocate</option>
                      <option value="police">Police (Authorized)</option>
                    </select>
                  </div>
                </>
              )}
              <div>
                <label className="block text-sm font-medium text-slate-700">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Password</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="flex items-center gap-3">
                <Button type="submit" loading={submitting}>
                  {mode === 'login' ? 'Sign In' : 'Register'}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
                >
                  {mode === 'login' ? 'Need an account? Register' : 'Already registered? Sign In'}
                </Button>
              </div>
            </form>
          </Card>
        ) : (
          <Card title={`Active Portal: ${user.roleKey.toUpperCase()}`}>
            <Alert tone="info" title="Authenticated Workspace Ready">
              Tenant ID: <code>{user.tenantId}</code> | Permissions: {user.permissions.length} granted.
              Portal modules will be wired in Phase 2–5.
            </Alert>
          </Card>
        )}
      </main>
    </div>
  );
}

export default App;
