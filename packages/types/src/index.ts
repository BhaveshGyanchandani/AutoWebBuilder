// Shared, framework-free types used by the API and every frontend.
// Keep this package dependency-free: no Prisma, no Nest, no Zod.

export const USER_ROLES = ['PLATFORM_ADMIN', 'TENANT_OWNER', 'TENANT_ADMIN', 'TENANT_EDITOR'] as const;
export type UserRole = (typeof USER_ROLES)[number];

/** Claims inside the short-lived access JWT. tenantId is ONLY ever read from here (docs/SECURITY.md). */
export interface AccessTokenClaims {
  sub: string; // userId
  tenantId: string;
  role: UserRole;
}

/** What the API puts on `request.user` after AuthGuard succeeds. */
export interface AuthenticatedUser {
  userId: string;
  tenantId: string;
  role: UserRole;
}

export interface AuthUserDto {
  id: string;
  email: string;
  role: UserRole;
  tenant: { id: string; name: string; slug: string };
}

export interface AuthResponse {
  accessToken: string;
  /** Seconds until the access token expires. */
  expiresIn: number;
  user: AuthUserDto;
}

/** Uniform error body returned by the API's global exception filter. */
export interface ApiErrorBody {
  statusCode: number;
  error: string;
  message: string;
  /** Field-level validation issues, when the request body/query failed validation. */
  details?: Array<{ path: string; message: string }>;
  requestId?: string;
}

export interface HealthResponse {
  status: 'ok' | 'error';
  checks: { database: 'up' | 'down' };
  uptimeSeconds: number;
  timestamp: string;
}

export interface ProfileDto {
  email: string;
  businessName: string;
  memberSince: string;
  fullName: string | null;
  phone: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  postalCode: string | null;
  country: string | null;
  about: string | null;
}
