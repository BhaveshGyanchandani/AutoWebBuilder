import { createHash } from 'node:crypto';
import { transformSync } from 'esbuild';
import type { SystemDesignConfig } from './config';
import { assetUrl } from './cdn';

/**
 * ASSET PIPELINE: inline <style>/<script> blocks -> minified, content-hashed files.
 *
 * Why: a template that inlines its CSS/JS would re-ship the same bytes on every page and could not
 * be cached or served from a CDN. After this stage every page is a few KB of HTML plus shared,
 * immutable, fingerprinted assets (`assets/site.<hash>.css`). Identical content on different pages
 * hashes to the same file, so it is downloaded once.
 */

const hash = (s: string) => createHash('sha256').update(s).digest('hex').slice(0, 10);

export function minifyCss(css: string, enabled: boolean): string {
  if (!enabled) return css;
  try {
    return transformSync(css, { loader: 'css', minify: true }).code.trim();
  } catch {
    return css;
  }
}

export function minifyJs(js: string, enabled: boolean): string {
  if (!enabled) return js;
  try {
    return transformSync(js, { loader: 'js', minify: true, target: 'es2019' }).code.trim();
  } catch {
    return js; // never fail a deployment because of the minifier
  }
}

export interface AssetStore {
  files: Map<string, string>;
}

function emit(store: AssetStore, kind: 'css' | 'js', name: string, code: string): string {
  const path = `assets/${name}.${hash(code)}.${kind}`;
  store.files.set(path, code);
  return path;
}

/** Registers an already-built asset (e.g. the shared client runtime) and returns its path. */
export function addAsset(store: AssetStore, kind: 'css' | 'js', name: string, code: string): string {
  return emit(store, kind, name, code);
}

/** Replaces inline <style> and plain <script> blocks with references to fingerprinted files. */
export function extractInlineAssets(
  html: string,
  store: AssetStore,
  ctx: { basePath: string },
  cfg: SystemDesignConfig,
): string {
  let out = html.replace(/<style>([\s\S]*?)<\/style>/g, (_m, css: string) => {
    const path = emit(store, 'css', 'site', minifyCss(css, cfg.performance.minifyCss));
    return `<link rel="stylesheet" href="${assetUrl(path, ctx, cfg)}">`;
  });
  // Only attribute-less <script> blocks: JSON/JSON-LD data blocks carry a type and stay inline.
  out = out.replace(/<script>([\s\S]*?)<\/script>/g, (_m, js: string) => {
    const path = emit(store, 'js', 'app', minifyJs(js, cfg.performance.minifyJs));
    return `<script src="${assetUrl(path, ctx, cfg)}" defer></script>`;
  });
  return out;
}
