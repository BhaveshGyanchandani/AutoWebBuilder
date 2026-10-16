import type { SystemDesignConfig } from './config';
import { imageSrcSet } from './cdn';

/**
 * PERFORMANCE passes over finished HTML. Templates just write normal markup; these run for all of them.
 *
 *  - lazy-load below-the-fold images, `decoding="async"`
 *  - mark the hero image (`data-lcp`) as high priority so the Largest Contentful Paint is fast
 *  - responsive `srcset` when an image CDN is configured
 *  - safe HTML minification
 */

const IMG = /<img\b[^>]*>/gi;
const hasAttr = (tag: string, name: string) => new RegExp(`\\s${name}(=|\\s|>|/)`, 'i').test(tag);
const attr = (tag: string, name: string) => new RegExp(`\\s${name}=["']([^"']*)["']`, 'i').exec(tag)?.[1];

export function optimizeImages(html: string, cfg: SystemDesignConfig): string {
  return html.replace(IMG, (tag) => {
    let t = tag;
    const lcp = hasAttr(t, 'data-lcp');
    const add = (s: string) => {
      t = t.replace(/\s*\/?>$/, ` ${s}${t.endsWith('/>') ? '/>' : '>'}`);
    };
    if (lcp) {
      if (!hasAttr(t, 'fetchpriority')) add('fetchpriority="high"');
      if (!hasAttr(t, 'decoding')) add('decoding="async"');
    } else if (cfg.performance.lazyImages) {
      if (!hasAttr(t, 'loading')) add('loading="lazy"');
      if (!hasAttr(t, 'decoding')) add('decoding="async"');
    }
    const src = attr(t, 'src');
    if (src && !hasAttr(t, 'srcset')) {
      const set = imageSrcSet(src, cfg);
      if (set) add(`srcset="${set}"${hasAttr(t, 'sizes') ? '' : ' sizes="(min-width: 900px) 33vw, 100vw"'}`);
    }
    return t;
  });
}

/**
 * Conservative HTML minifier: strips comments and collapses whitespace OUTSIDE pre/textarea/script/style.
 * It never removes the single space between inline elements, so layout cannot change.
 */
// Whitespace next to these tags never renders, so it is safe to drop; between inline tags it is NOT.
const BLOCK = '(?:html|head|body|meta|link|title|style|script|header|footer|main|nav|section|article|aside|div|p|h[1-6]|ul|ol|li|table|thead|tbody|tr|td|th|form|fieldset|legend|details|summary|figure|figcaption|blockquote|hr|br|option|select)';
const BLOCK_BEFORE = new RegExp(String.raw`\s+(</?${BLOCK}\b)`, 'gi');
const BLOCK_AFTER = new RegExp(String.raw`(</?${BLOCK}\b[^>]*>)\s+`, 'gi');

export function minifyHtml(html: string): string {
  const keep: string[] = [];
  const guarded = html.replace(/<(pre|textarea|script|style)\b[\s\S]*?<\/\1>/gi, (m) => {
    keep.push(m);
    return `\u0000${keep.length - 1}\u0000`;
  });
  const squeezed = guarded
    .replace(/<!--(?!\[if)[\s\S]*?-->/g, '')
    .replace(/[ \t\r\n]+/g, ' ')
    .replace(BLOCK_BEFORE, '$1')
    .replace(BLOCK_AFTER, '$1')
    .trim();
  // eslint-disable-next-line no-control-regex
  return squeezed.replace(/\u0000(\d+)\u0000/g, (_m, i: string) => keep[Number(i)]!);
}
