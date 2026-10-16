/**
 * RATE LIMITING — three layers, one source of truth.
 *
 *  1. SERVER presets  (`RATE_LIMIT_PRESETS`): requests per minute per IP. The API reads these as its
 *     defaults (env variables can still override them), so limits are tuned here, not per endpoint.
 *  2. SERVER limiter  (`createRateLimiter`): a small in-memory sliding-window limiter for anything that
 *     is not behind the API's throttler (the website-runtime preview route uses it). Swap the store for
 *     Redis when running several instances.
 *  3. CLIENT limiter  (`createTokenBucket`): runs in the visitor's browser (shipped in the shared SD
 *     runtime) so a buggy script or an impatient double click cannot hammer the API.
 */

/** Requests per minute, per client IP. */
export const RATE_LIMIT_PRESETS = {
  global: 120,
  auth: 10,
  authRefresh: 60,
  checkout: 10,
  ai: 10,
  deploy: 6,
  upload: 60,
  import: 20,
  preview: 240,
} as const;
export type RateLimitPreset = keyof typeof RATE_LIMIT_PRESETS;

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  /** Milliseconds until the caller may retry (0 when allowed). */
  retryAfterMs: number;
}

export interface RateLimiter {
  check(key: string, now?: number): RateLimitResult;
}

/** Sliding-window-log limiter with a bounded key table (cannot be used to exhaust memory). */
export function createRateLimiter(options: { limit: number; windowMs: number; maxKeys?: number }): RateLimiter {
  const { limit, windowMs, maxKeys = 10_000 } = options;
  const hits = new Map<string, number[]>();

  return {
    check(key, now = Date.now()) {
      const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
      if (recent.length >= limit) {
        hits.set(key, recent);
        return { allowed: false, remaining: 0, retryAfterMs: Math.max(0, windowMs - (now - recent[0]!)) };
      }
      recent.push(now);
      hits.delete(key); // re-insert so the Map stays ordered by recency
      hits.set(key, recent);
      if (hits.size > maxKeys) {
        const oldest = hits.keys().next().value;
        if (oldest !== undefined) hits.delete(oldest);
      }
      return { allowed: true, remaining: limit - recent.length, retryAfterMs: 0 };
    },
  };
}

/**
 * Browser-side token bucket. NOTE: this function is stringified into the client runtime, so it must
 * stay self-contained (no references to anything outside its own body).
 */
export function createTokenBucket(capacity: number, windowMs: number) {
  let tokens = capacity;
  let last = Date.now();
  return {
    take(): boolean {
      const now = Date.now();
      tokens = Math.min(capacity, tokens + ((now - last) / windowMs) * capacity);
      last = now;
      if (tokens >= 1) {
        tokens -= 1;
        return true;
      }
      return false;
    },
  };
}
