import type { SystemDesignConfig } from './config';

/**
 * SECURITY HEADERS + CONTENT-SECURITY-POLICY for every generated site.
 *
 * The CSP is computed from what the page actually contains: because the pipeline moves inline
 * scripts/styles into same-origin files, most sites get a strict policy with NO 'unsafe-inline'.
 * Only if a template still emits inline executable code or style attributes does the policy
 * loosen, and only for that directive.
 */

export function securityHeaders(cfg: SystemDesignConfig): Record<string, string> {
  return {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'SAMEORIGIN',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(self)',
    'Cross-Origin-Opener-Policy': 'same-origin',
    ...(cfg.security.hsts ? { 'Strict-Transport-Security': 'max-age=31536000; includeSubDomains' } : {}),
  };
}

export interface CspInput {
  /** CDN origin (when assets are served from one). */
  cdnOrigin?: string;
  /** API origin the page may call (checkout). */
  apiOrigin?: string;
  inlineScript: boolean;
  inlineStyle: boolean;
}

export function buildCsp(i: CspInput): string {
  const cdn = i.cdnOrigin ? ` ${i.cdnOrigin}` : '';
  return [
    "default-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "object-src 'none'",
    `script-src 'self'${cdn}${i.inlineScript ? " 'unsafe-inline'" : ''}`,
    `style-src 'self'${cdn}${i.inlineStyle ? " 'unsafe-inline'" : ''}`,
    `img-src 'self'${cdn} data: https: http:`,
    "font-src 'self' data:",
    `connect-src 'self'${i.apiOrigin ? ` ${i.apiOrigin}` : ''}`,
    "manifest-src 'self'",
  ].join('; ');
}

const CSP_META = /<meta[^>]+http-equiv=["']Content-Security-Policy["'][^>]*>/gi;

/** Inspects the FINAL html of a page and (re)writes its CSP meta accordingly. */
export function injectCsp(html: string, input: { cdnOrigin?: string; apiOrigin?: string }): string {
  const stripped = html.replace(CSP_META, '');
  const inlineScript = /<script(?![^>]*\bsrc=)(?![^>]*type=["']application\/(?:ld\+)?json["'])[^>]*>/i.test(stripped);
  const inlineStyle = /<style[\s>]/i.test(stripped) || /\sstyle=["']/i.test(stripped);
  const csp = buildCsp({ ...input, inlineScript, inlineStyle });
  const tag = `<meta http-equiv="Content-Security-Policy" content="${csp.replace(/"/g, '&quot;')}">`;
  // Keep <meta charset> first: browsers only honour it within the first 1024 bytes.
  return /<meta[^>]+charset/i.test(stripped)
    ? stripped.replace(/(<meta[^>]+charset[^>]*>)/i, `$1${tag}`)
    : stripped.replace(/<head([^>]*)>/i, `<head$1>${tag}`);
}
