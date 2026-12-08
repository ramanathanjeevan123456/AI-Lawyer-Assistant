export const ROLES = {
  CITIZEN: 'citizen',
  LAWYER: 'lawyer',
  POLICE: 'police',
  ADMIN: 'admin',
} as const;

export type RoleKey = (typeof ROLES)[keyof typeof ROLES];

export const PERMISSIONS = {
  PROFILE_READ: 'profile:read',
  PROFILE_WRITE: 'profile:write',
  ASSISTANT_USE: 'assistant:use',
  FIR_DRAFT_USE: 'fir_draft:use',
  CASES_READ: 'cases:read',
  CASES_WRITE: 'cases:write',
  CLIENTS_READ: 'clients:read',
  CLIENTS_WRITE: 'clients:write',
  DOCUMENTS_READ: 'documents:read',
  DOCUMENTS_WRITE: 'documents:write',
  EVIDENCE_READ: 'evidence:read',
  EVIDENCE_WRITE: 'evidence:write',
  COURTROOM_USE: 'courtroom:use',
  ADMIN_USERS_READ: 'admin:users:read',
  ADMIN_USERS_WRITE: 'admin:users:write',
  ADMIN_VERIFICATIONS_READ: 'admin:verifications:read',
  ADMIN_VERIFICATIONS_WRITE: 'admin:verifications:write',
  ADMIN_AUDIT_READ: 'admin:audit:read',
} as const;

export type PermissionKey = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export const ROLE_PERMISSIONS: Record<RoleKey, PermissionKey[]> = {
  citizen: [
    PERMISSIONS.PROFILE_READ,
    PERMISSIONS.PROFILE_WRITE,
    PERMISSIONS.ASSISTANT_USE,
    PERMISSIONS.FIR_DRAFT_USE,
    PERMISSIONS.DOCUMENTS_READ,
    PERMISSIONS.DOCUMENTS_WRITE,
    PERMISSIONS.COURTROOM_USE,
  ],
  lawyer: [
    PERMISSIONS.PROFILE_READ,
    PERMISSIONS.PROFILE_WRITE,
    PERMISSIONS.ASSISTANT_USE,
    PERMISSIONS.FIR_DRAFT_USE,
    PERMISSIONS.CASES_READ,
    PERMISSIONS.CASES_WRITE,
    PERMISSIONS.CLIENTS_READ,
    PERMISSIONS.CLIENTS_WRITE,
    PERMISSIONS.DOCUMENTS_READ,
    PERMISSIONS.DOCUMENTS_WRITE,
    PERMISSIONS.COURTROOM_USE,
  ],
  police: [
    PERMISSIONS.PROFILE_READ,
    PERMISSIONS.PROFILE_WRITE,
    PERMISSIONS.ASSISTANT_USE,
    PERMISSIONS.FIR_DRAFT_USE,
    PERMISSIONS.CASES_READ,
    PERMISSIONS.CASES_WRITE,
    PERMISSIONS.DOCUMENTS_READ,
    PERMISSIONS.DOCUMENTS_WRITE,
    PERMISSIONS.EVIDENCE_READ,
    PERMISSIONS.EVIDENCE_WRITE,
  ],
  admin: Object.values(PERMISSIONS),
};

export type SupportedLanguage = 'en' | 'ta' | 'hi';

export const ERROR_CODES = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  UNAUTHENTICATED: 'UNAUTHENTICATED',
  FORBIDDEN_ROLE: 'FORBIDDEN_ROLE',
  FORBIDDEN_TENANT_ACCESS: 'FORBIDDEN_TENANT_ACCESS',
  RESOURCE_NOT_FOUND: 'RESOURCE_NOT_FOUND',
  CONFLICT: 'CONFLICT',
  INVALID_STATE_TRANSITION: 'INVALID_STATE_TRANSITION',
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',
  AI_SERVICE_UNAVAILABLE: 'AI_SERVICE_UNAVAILABLE',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
} as const;

export interface ApiErrorResponse {
  error: {
    code: string;
    message: string;
    requestId: string;
    details?: unknown[];
  };
}

export interface AuthUserDto {
  id: string;
  tenantId: string;
  email: string;
  fullName: string;
  roleKey: RoleKey;
  permissions: PermissionKey[];
  preferredLanguage: SupportedLanguage;
  status: 'active' | 'suspended' | 'pending_verification';
}

export interface ServiceHealthDto {
  status: 'ok' | 'degraded' | 'down';
  service: string;
  version: string;
  timestamp: string;
  dependencies: Record<string, { status: 'up' | 'down' | 'not_configured'; detail?: string }>;
}
