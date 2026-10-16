import type { SystemDesignConfig } from './config';
import { pageNumbers, paginate } from './pagination';
import { createTokenBucket } from './rate-limiting';

/**
 * THE SHARED BROWSER RUNTIME (`window.SD`) — injected automatically into every page that ships
 * JavaScript, before that JavaScript runs. Template code just calls it:
 *
 *   SD.fetchJson(url, opts)    timeout + retry with exponential backoff & jitter (GET only) + circuit breaker
 *   SD.createTokenBucket(n,ms) client-side rate limiter
 *   SD.paginate / SD.pageNumbers   the same pagination maths the build uses
 *   SD.storage.get/set         localStorage that never throws (private mode, quota, disabled)
 *   SD.debounce(fn, ms)
 *
 * The functions below are stringified into the asset, so they must stay self-contained.
 */

/* eslint-disable @typescript-eslint/no-explicit-any */
function sdClientBase(SD: any, CFG: any): void {
  SD.config = CFG;

  SD.storage = {
    get(key: string, fallback: unknown) {
      try {
        const raw = localStorage.getItem(key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch {
        return fallback;
      }
    },
    set(key: string, value: unknown) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
      } catch {
        return false;
      }
    },
  };

  SD.debounce = (fn: (...a: any[]) => void, ms: number) => {
    let t: any;
    return (...a: any[]) => {
      clearTimeout(t);
      t = setTimeout(() => fn(...a), ms);
    };
  };

  let failures = 0;
  let openUntil = 0;
  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

  /**
   * Resolves `{ ok, status, data }`. Network errors, timeouts, 5xx and 429 are retried (GET only; a
   * write is never replayed automatically). After `breakerThreshold` consecutive failures the breaker
   * opens and calls fail fast for `breakerCooldownMs` instead of piling onto a struggling API.
   */
  SD.fetchJson = async (url: string, opts: any = {}) => {
    const method = String(opts.method || 'GET').toUpperCase();
    const retries = method === 'GET' ? (opts.retries ?? CFG.fetchRetries) : 0;
    if (Date.now() < openUntil) {
      const e: any = new Error('The service is temporarily unavailable. Please try again shortly.');
      e.code = 'breaker';
      throw e;
    }
    let lastError: any;
    for (let attempt = 0; attempt <= retries; attempt++) {
      const ctl = new AbortController();
      const timer = setTimeout(() => ctl.abort(), opts.timeoutMs || CFG.fetchTimeoutMs);
      try {
        const res = await fetch(url, { ...opts, signal: ctl.signal });
        clearTimeout(timer);
        if (res.status >= 500 || res.status === 429) {
          const retryAfter = Number(res.headers.get('retry-after')) * 1000 || 0;
          lastError = Object.assign(new Error('Request failed (' + res.status + ')'), { status: res.status, retryAfter });
        } else {
          failures = 0;
          let data: any = null;
          try {
            data = await res.json();
          } catch {
            /* empty body */
          }
          return { ok: res.ok, status: res.status, data };
        }
      } catch (e: any) {
        clearTimeout(timer);
        lastError = e;
      }
      if (attempt < retries) {
        const backoff = CFG.backoffBaseMs * Math.pow(2, attempt) + Math.random() * 100;
        await sleep(Math.max(backoff, lastError && lastError.retryAfter ? Math.min(lastError.retryAfter, 5000) : 0));
      }
    }
    failures++;
    if (failures >= CFG.breakerThreshold) openUntil = Date.now() + CFG.breakerCooldownMs;
    throw lastError;
  };
}

/** Builds the runtime asset body for a given configuration. */
export function buildClientRuntime(cfg: SystemDesignConfig): string {
  const config = {
    fetchTimeoutMs: cfg.resilience.fetchTimeoutMs,
    fetchRetries: cfg.resilience.fetchRetries,
    backoffBaseMs: cfg.resilience.backoffBaseMs,
    breakerThreshold: cfg.resilience.breakerThreshold,
    breakerCooldownMs: cfg.resilience.breakerCooldownMs,
    cartActions: cfg.rateLimit.client.cartActions,
    windowMs: cfg.rateLimit.client.windowMs,
    checkoutCooldownMs: cfg.rateLimit.client.checkoutCooldownMs,
    pageSize: cfg.pagination.pageSize,
    maxPageSize: cfg.pagination.maxPageSize,
  };
  return [
    '(function(){var SD=window.SD={};',
    `SD.paginate=${paginate.toString()};`,
    `SD.pageNumbers=${pageNumbers.toString()};`,
    `SD.createTokenBucket=${createTokenBucket.toString()};`,
    `(${sdClientBase.toString()})(SD,${JSON.stringify(config)});`,
    '})();',
  ].join('\n');
}
