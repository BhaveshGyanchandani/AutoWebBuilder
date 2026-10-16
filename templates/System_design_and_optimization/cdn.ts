import type { SystemDesignConfig } from './config';

/**
 * CDN SUPPORT.
 *
 *  - `assetUrl`   every fingerprinted asset is referenced through here: from `cdn.baseUrl` when one is
 *                 configured (origin-pull CDN: point the CDN at your site, set CDN_BASE_URL), otherwise
 *                 from the site itself (which Vercel/Netlify/Cloudflare already serve from their edge).
 *  - `imageSrcSet` optional edge image resizing (`IMAGE_TRANSFORM=cloudflare|vercel`): responsive
 *                 `srcset` for every <img>, so phones download 320px images instead of 1280px ones.
 *  - cache headers for the CDN come from caching.ts (immutable assets + stale-while-revalidate HTML).
 */

export function assetUrl(path: string, ctx: { basePath: string }, cfg: SystemDesignConfig): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  return cfg.cdn.baseUrl ? `${cfg.cdn.baseUrl}${clean}` : `${ctx.basePath}${clean}`;
}

export function cdnOrigin(cfg: SystemDesignConfig): string | undefined {
  if (!cfg.cdn.baseUrl) return undefined;
  try {
    return new URL(cfg.cdn.baseUrl).origin;
  } catch {
    return undefined;
  }
}

const isRemote = (u: string) => /^https?:\/\//i.test(u);

/** URL of `src` resized to `width` by the configured edge transformer (or `src` unchanged). */
export function transformImageUrl(src: string, width: number, cfg: SystemDesignConfig): string {
  switch (cfg.cdn.imageTransform) {
    case 'cloudflare':
      return `/cdn-cgi/image/width=${width},quality=80,format=auto/${src.replace(/^\//, '')}`;
    case 'vercel':
      return isRemote(src) ? `/_vercel/image?url=${encodeURIComponent(src)}&w=${width}&q=80` : src;
    default:
      return src;
  }
}

export function imageSrcSet(src: string, cfg: SystemDesignConfig): string | null {
  if (cfg.cdn.imageTransform === 'none' || src.startsWith('data:')) return null;
  if (cfg.cdn.imageTransform === 'vercel' && !isRemote(src)) return null;
  return cfg.cdn.imageWidths.map((w) => `${transformImageUrl(src, w, cfg)} ${w}w`).join(', ');
}

/** <link rel="preconnect"> tags for origins the page talks to early. */
export function preconnectTags(origins: Array<string | undefined>): string {
  return [...new Set(origins.filter((o): o is string => !!o))]
    .map((o) => `<link rel="preconnect" href="${o}" crossorigin>`)
    .join('');
}
