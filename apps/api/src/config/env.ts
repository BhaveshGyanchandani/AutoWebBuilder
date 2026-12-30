import { RATE_LIMIT_PRESETS } from '@website-platform/templates';
import { z } from 'zod';
/** The most any picture may be. */
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const booleanFromString = z.enum(['true', 'false']).transform((v) => v === 'true');

/**
 * Every environment variable the API reads, validated once at boot. The process refuses to
 * start with a bad config rather than failing later at request time.
 *
 * Third-party integrations (AI, storage, payments, deployment) are intentionally NOT required
 * yet; each one is added here, as required, in the step that first uses it.
 */
export const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    API_PORT: z.coerce.number().int().min(1).max(65535).default(4000),
    DATABASE_URL: z.string().min(1),

    JWT_ACCESS_SECRET: z.string().min(32, 'JWT_ACCESS_SECRET must be at least 32 characters'),
    JWT_ACCESS_EXPIRES_IN_SECONDS: z.coerce.number().int().min(60).default(900),
    REFRESH_TOKEN_TTL_DAYS: z.coerce.number().int().min(1).max(365).default(30),

    /** OAuth client ID for "Sign in with Google". Unset = the button is hidden. */
    /** The platform owner: signing in with Google using this verified address grants platform admin. */
    SEED_ADMIN_EMAIL: z.string().optional().transform((v) => v?.trim().toLowerCase() || undefined),
    GOOGLE_CLIENT_ID: z.string().optional().transform((v) => (v && !/^change-?me/i.test(v) ? v : undefined)),

    PLATFORM_APP_URL: z.string().url().default('http://localhost:3100'),
    COOKIE_SECURE: booleanFromString.optional(),
    // Number of reverse-proxy hops in front of the API (so rate limiting sees the real client IP).
    TRUST_PROXY_HOPS: z.coerce.number().int().min(0).default(0),

    // Per-IP request ceilings per minute. Auth routes are far stricter (credential stuffing).
    RATE_LIMIT_GLOBAL_PER_MIN: z.coerce.number().int().min(1).default(RATE_LIMIT_PRESETS.global),
    RATE_LIMIT_AUTH_PER_MIN: z.coerce.number().int().min(1).default(RATE_LIMIT_PRESETS.auth),

    MAX_WEBSITES_PER_TENANT: z.coerce.number().int().min(1).default(5),

    API_URL: z.string().url().default('http://localhost:4000'),
    /** Where the Next.js website-runtime serves previews (Step 8). */
    RUNTIME_URL: z.string().url().default('http://localhost:3001'),
    PREVIEW_TOKEN_TTL_SECONDS: z.coerce.number().int().min(30).default(600),

    // ---- AI content generation (Step 7). No key = AI off, default content is used. ----
    AI_PROVIDER: z.enum(['anthropic', 'openai']).default('anthropic'),
    AI_API_KEY: z.string().optional(),
    AI_MODEL: z.string().optional(),
    AI_TIMEOUT_MS: z.coerce.number().int().min(1000).default(30_000),

    // ---- Object storage (Step 10). S3-compatible; unset = local disk driver for development. ----
    STORAGE_ENDPOINT: z.string().optional(),
    STORAGE_REGION: z.string().default('auto'),
    STORAGE_BUCKET: z.string().optional(),
    STORAGE_ACCESS_KEY_ID: z.string().optional(),
    STORAGE_SECRET_ACCESS_KEY: z.string().optional(),
    STORAGE_PUBLIC_URL: z.string().optional(),
    // Can be lowered, never raised: 5 MB is the most any picture may be.
    MAX_UPLOAD_BYTES: z.coerce.number().int().min(1024).default(MAX_IMAGE_BYTES).transform((n) => Math.min(n, MAX_IMAGE_BYTES)),
    MAX_IMPORT_BYTES: z.coerce.number().int().min(1024).default(5 * 1024 * 1024),
    MAX_IMPORT_ROWS: z.coerce.number().int().min(1).default(5000),

    // ---- Deployment (Steps 13-14). "local" serves static sites from this API; no keys needed. ----
    DEPLOY_PROVIDER: z.enum(['local', 'vercel']).default('local'),
    VERCEL_TOKEN: z.string().optional(),
    VERCEL_TEAM_ID: z.string().optional(),
    GITHUB_TOKEN: z.string().optional(),
    GITHUB_OWNER: z.string().optional(),
    SUBDOMAIN_BASE: z.string().default('localhost'),

    // ---- Delivery optimisation (templates/System_design_and_optimization) ----
    /** Origin-pull CDN in front of your sites, e.g. https://cdn.example.com. Empty = serve assets from the site itself. */
    CDN_BASE_URL: z.string().url().optional().or(z.literal('').transform(() => undefined)),
    /** Resize images at the CDN edge. */
    IMAGE_TRANSFORM: z.enum(['none', 'cloudflare', 'vercel']).default('none'),

    LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).optional(),
  })
  .superRefine((env, ctx) => {
    if (env.NODE_ENV === 'production' && /change-?me/i.test(env.JWT_ACCESS_SECRET)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['JWT_ACCESS_SECRET'],
        message: 'JWT_ACCESS_SECRET still has the placeholder value',
      });
    }
  });

export type Env = z.infer<typeof envSchema>;

export interface AppConfig extends Env {
  isProduction: boolean;
  cookieSecure: boolean;
  /** True only when a real (non-placeholder) AI key is configured. */
  aiEnabled: boolean;
  storageDriver: 's3' | 'local';
}

/** Treat empty values and the .env.example placeholders as "not configured". */
export const isConfigured = (v: string | undefined): v is string => !!v && !/^change-?me/i.test(v);

export function loadConfig(source: NodeJS.ProcessEnv = process.env): AppConfig {
  const parsed = envSchema.safeParse(source);
  if (!parsed.success) {
    const lines = parsed.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`);
    throw new Error(`Invalid environment configuration:\n${lines.join('\n')}`);
  }
  const env = parsed.data;
  const isProduction = env.NODE_ENV === 'production';
  const s3 = [env.STORAGE_ENDPOINT, env.STORAGE_BUCKET, env.STORAGE_ACCESS_KEY_ID, env.STORAGE_SECRET_ACCESS_KEY];
  return {
    ...env,
    isProduction,
    cookieSecure: env.COOKIE_SECURE ?? isProduction,
    aiEnabled: isConfigured(env.AI_API_KEY),
    storageDriver: s3.every((v) => isConfigured(v) && !v.includes('<')) ? 's3' : 'local',
  };
}
