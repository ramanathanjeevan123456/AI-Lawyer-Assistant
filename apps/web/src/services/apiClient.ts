import { ApiErrorResponse } from '@veritax/shared-contracts';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api/v1';

export class ApiClientError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string
  ) {
    super(message);
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit & { token?: string | null } = {}
): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (options.token) {
    headers.set('Authorization', `Bearer ${options.token}`);
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let errPayload: ApiErrorResponse | null = null;
    try {
      errPayload = (await response.json()) as ApiErrorResponse;
    } catch {
      // ignore non-JSON error
    }
    throw new ApiClientError(
      response.status,
      errPayload?.error?.code ?? 'HTTP_ERROR',
      errPayload?.error?.message ?? `Request failed with status ${response.status}`
    );
  }

  return (await response.json()) as T;
}
