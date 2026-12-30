/**
 * The owner's colours, fonts, corners and spacing, as CSS appended to the design's own. Browser-safe.
 * Every value is either a checked #rrggbb colour or a key into a fixed list, so nothing the owner
 * types can reach the stylesheet as CSS.
 */
import { PARTS } from '../theme/colours';
import { looksCss } from './looks';

export interface SiteStyle {
  /** A part's own colours; anything unset keeps following the common theme. */
  parts?: Record<string, { bg?: string; text?: string }>;
  primary?: string;
  accent?: string;
  bg?: string;
  ink?: string;
  headingFont?: string;
  bodyFont?: string;
  corners?: string;
  spacing?: string;
  /** Ready-made looks for the whole shop: kind -> look. */
  looks?: Record<string, string>;
}

/** System font stacks only: no downloads, no third-party requests. */
export const FONTS: Record<string, { label: string; stack: string }> = {
  classic: { label: 'Classic serif', stack: '"Iowan Old Style","Palatino Linotype",Palatino,"Book Antiqua",Georgia,serif' },
  modern: { label: 'Modern', stack: 'ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif' },
  friendly: { label: 'Friendly rounded', stack: 'ui-rounded,"SF Pro Rounded","Segoe UI Variable Text",Nunito,"Trebuchet MS",sans-serif' },
  elegant: { label: 'Elegant', stack: 'Didot,"Bodoni 72","Bodoni MT",Garamond,"Times New Roman",serif' },
  typewriter: { label: 'Typewriter', stack: '"Cascadia Mono",Consolas,"Courier New",monospace' },
};
const CORNERS: Record<string, string> = { square: '0px', soft: '8px', round: '24px' };
const SPACING: Record<string, number> = { compact: 40, roomy: 112 };

const colour = (v: unknown) => (typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v) ? v : '');
const from = <T,>(table: Record<string, T>, key: unknown): T | undefined => (typeof key === 'string' && Object.prototype.hasOwnProperty.call(table, key) ? table[key] : undefined);

export function styleCss(style: unknown): string {
  const s = (style && typeof style === 'object' ? style : {}) as Record<string, unknown>;
  const vars: string[] = [];
  const [primary, accent, bg, ink] = [colour(s.primary), colour(s.accent), colour(s.bg), colour(s.ink)];
  if (primary) vars.push(`--primary:${primary}`);
  if (accent) vars.push(`--accent:${accent}`);
  // The softer background, lines and grey text follow the two main colours.
  if (bg) vars.push(`--bg:${bg}`, `--alt:color-mix(in srgb,${bg} 93%,var(--ink))`, `--line:color-mix(in srgb,${bg} 86%,var(--ink))`);
  if (ink) vars.push(`--ink:${ink}`, `--muted:color-mix(in srgb,${ink} 68%,var(--bg))`);
  const heading = from(FONTS, s.headingFont);
  const body = from(FONTS, s.bodyFont);
  if (heading) vars.push(`--serif:${heading.stack}`);
  if (body) vars.push(`--sans:${body.stack}`);
  const radius = from(CORNERS, s.corners);
  if (radius) vars.push(`--radius:${radius}`, `--radius-sm:${radius}`);
  const space = from(SPACING, s.spacing);
  const parts = (s.parts && typeof s.parts === 'object' ? s.parts : {}) as Record<string, { bg?: unknown; text?: unknown }>;
  for (const name of Object.keys(PARTS)) {
    if (!Object.prototype.hasOwnProperty.call(parts, name)) continue;
    const [background, text] = [colour(parts[name]?.bg), colour(parts[name]?.text)];
    if (background) vars.push(`--${name}-bg:${background}`);
    if (text) vars.push(`--${name}-text:${text}`);
  }
  return `${vars.length ? `:root{${vars.join(';')}}` : ''}${space ? `.sec,.b-section.pad-large{padding-top:${space}px;padding-bottom:${space}px}` : ''}${looksCss(s.looks)}`;
}
