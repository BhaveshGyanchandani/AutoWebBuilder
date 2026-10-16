import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { gzip } from 'node:zlib';
import type { NextFunction, Request, Response } from 'express';
import type { LocalDeploymentProvider } from '@website-platform/deployment';
import { cacheControlFor, etagFor, resolveSystemDesign, securityHeaders } from '@website-platform/templates';

const gzipAsync = promisify(gzip);

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.xml': 'application/xml; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.ico': 'image/x-icon',
};
const COMPRESSIBLE = new Set(['.html', '.txt', '.css', '.js', '.json', '.xml']);

/** Tiny bounded cache so hot files are not re-compressed on every request. */
const gzCache = new Map<string, Buffer>();
function remember(key: string, value: Buffer): void {
  if (gzCache.size >= 300) gzCache.delete(gzCache.keys().next().value as string);
  gzCache.set(key, value);
}

/**
 * Serves locally-"deployed" static sites (DEPLOY_PROVIDER=local) by Host header:
 * `abc.localhost:4000` -> the live deployment of subdomain `abc`. Other hosts fall through to the API.
 * With a real provider (Vercel) the platform never serves tenant sites itself.
 *
 * It applies the SAME cache and security policy the generated `_headers` / `vercel.json` files declare
 * (templates/System_design_and_optimization), plus ETag/304 and gzip, so what you test locally behaves
 * like production behind a CDN.
 */
export function siteHostMiddleware(provider: LocalDeploymentProvider, subdomainBase: string) {
  const suffix = `.${subdomainBase}`.toLowerCase();
  const cfg = resolveSystemDesign();
  const security = securityHeaders({ ...cfg, security: { ...cfg.security, hsts: false } }); // no HSTS over plain http dev

  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const host = (req.headers.host ?? '').toLowerCase().replace(/:\d+$/, '');
    if (!host.endsWith(suffix)) return next();
    const label = host.slice(0, -suffix.length);
    if (!label || label.includes('.') || label === 'api' || label === 'www') return next();
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.status(405).set('Allow', 'GET, HEAD').end();
      return;
    }

    let status = 200;
    let file = await provider.resolveFile(label, req.path);
    let info = file ? await stat(file).catch(() => null) : null;
    if (!file || !info?.isFile()) {
      status = 404;
      file = await provider.resolveFile(label, '/404.html'); // the template's own not-found page
      info = file ? await stat(file).catch(() => null) : null;
      if (!file || !info?.isFile()) {
        res.status(404).type('text/plain').send('Site not found');
        return;
      }
    }

    const ext = path.extname(file);
    const relative = req.path.endsWith('/') ? `${req.path}index.html` : req.path;
    const body = await readFile(file);
    const etag = etagFor(body);
    res.set({
      ...security,
      'Content-Type': TYPES[ext] ?? 'application/octet-stream',
      'Cache-Control': status === 404 ? 'no-store' : cacheControlFor(relative, cfg),
      Vary: 'Accept-Encoding',
      ETag: etag,
    });
    if (status === 200 && req.headers['if-none-match'] === etag) {
      res.status(304).end();
      return;
    }

    let out: Buffer = body;
    if (COMPRESSIBLE.has(ext) && body.length > 1024 && /\bgzip\b/.test(String(req.headers['accept-encoding'] ?? ''))) {
      const key = `${etag}`;
      let zipped = gzCache.get(key);
      if (!zipped) {
        zipped = await gzipAsync(body);
        remember(key, zipped);
      }
      out = zipped;
      res.set('Content-Encoding', 'gzip');
    }
    res.status(status).set('Content-Length', String(out.length));
    if (req.method === 'HEAD') res.end();
    else res.end(out);
  };
}
