/**
 * Per-block design, turned into a stylesheet rule (the shop's CSP forbids style attributes). Browser-safe.
 * Every value is re-checked here, so nothing an owner types can leave its own rule.
 */
import { scopeCss } from './code';
import { looksCss } from './looks';
import { typeCss } from './type';

export type Design = Record<string, unknown>;

const colour = (v: unknown) => (typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v) ? v : '');
const num = (v: unknown, min: number, max: number) => (typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max ? Math.round(v) : null);
const picture = (v: unknown) => (typeof v === 'string' && /^(https?:\/\/|\/(?!\/))[^\s"'()\\<>]+$/.test(v) ? v : '');
const WIDTHS: Record<string, string> = { narrow: '640px', medium: '900px', wide: '1200px' };
const SHADOWS: Record<string, string> = { soft: '0 8px 24px rgba(0,0,0,.10)', strong: '0 24px 60px rgba(0,0,0,.28)' };

const balanced = (v: string) => (v.split('"').length - 1) % 2 === 0 && (v.split("'").length - 1) % 2 === 0 && v.split('(').length === v.split(')').length;

/**
 * Hand-written CSS is accepted as "property: value" pairs only: no selectors, braces, at-rules,
 * escapes, comments or anything that loads a file.
 */
export function safeDeclarations(css: unknown, limit = 1000): string {
  if (typeof css !== 'string') return '';
  return css
    .slice(0, limit)
    .split(';')
    .map((d) => d.trim())
    .filter((d) => /^(--|-)?[a-z][a-z0-9-]*\s*:[^{}<>\\@]+$/i.test(d) && !/url\s*\(|image-set|expression|\/\*|\*\//i.test(d) && balanced(d))
    .join(';');
}

export const designClass = (id: unknown) => `d-${String(id ?? '').replace(/[^a-zA-Z0-9]/g, '')}`;

export function designCss(id: unknown, design: unknown): string {
  if (!design || typeof design !== 'object') return '';
  const d = design as Design;
  const sel = `.${designClass(id)}`;
  const own: string[] = [];
  const rules: string[] = [];
  const [bg, bg2, text, line, image] = [colour(d.bg), colour(d.bg2), colour(d.color), colour(d.borderColor), picture(d.image)];

  const layers: string[] = [];
  const shade = num(d.overlay, 0, 90);
  if (image && shade) layers.push(`linear-gradient(rgba(0,0,0,${shade / 100}),rgba(0,0,0,${shade / 100}))`);
  if (image) layers.push(`url("${image}")`);
  else if (bg && bg2) layers.push(`linear-gradient(${num(d.angle, 0, 360) ?? 135}deg,${bg},${bg2})`);
  if (bg) own.push(`background-color:${bg}`);
  if (layers.length) own.push(`background-image:${layers.join(',')}`, 'background-size:cover', 'background-position:center');
  if (bg || layers.length) rules.push(`${sel}>*{background:transparent}`);

  if (text) {
    own.push(`color:${text}`);
    rules.push(`${sel} :is(h1,h2,h3,p,li,blockquote,figcaption,.lead,.eyebrow,.b-text){color:${text}}`, `${sel} :is(.card,.benefit,.quote) :is(h3,p,blockquote){color:var(--ink)}`);
  }
  if (d.align === 'left' || d.align === 'center' || d.align === 'right') {
    own.push(`text-align:${d.align}`);
    rules.push(`${sel} :is(.al-left,.al-center,.al-right){text-align:${d.align}}`);
    if (d.align === 'center') rules.push(`${sel} .cta-row{justify-content:center}`, `${sel} .lead{margin-inline:auto}`);
  }
  const [padY, padX, marginY, minHeight, radius, border] = [num(d.padY, 0, 200), num(d.padX, 0, 120), num(d.marginY, 0, 160), num(d.minHeight, 0, 900), num(d.radius, 0, 80), num(d.borderWidth, 0, 16)];
  if (padY !== null) own.push(`padding-block:${padY}px`);
  if (padX !== null) own.push(`padding-inline:${padX}px`);
  if (marginY !== null) own.push(`margin-block:${marginY}px`);
  if (minHeight) own.push(`min-height:${minHeight}px`, 'display:flex', 'flex-direction:column', 'justify-content:center');
  if (radius !== null) own.push(`border-radius:${radius}px`, 'overflow:hidden');
  if (border) own.push(`border:${border}px solid ${line || 'var(--line)'}`);
  const width = typeof d.width === 'string' ? WIDTHS[d.width] : undefined;
  if (width) own.push(`max-width:${width}`, 'margin-inline:auto', 'width:100%');
  const shadow = typeof d.shadow === 'string' ? SHADOWS[d.shadow] : undefined;
  if (shadow) own.push(`box-shadow:${shadow}`);
  const looks = looksCss(d.looks, `${sel} `);
  const custom = safeDeclarations(d.css);
  if (custom) own.push(custom);
  // A hand-written text colour must also reach the softer paragraph text.
  if (/(^|;)\s*color\s*:/i.test(custom)) rules.push(`${sel} :is(.lead,.b-text){color:inherit}`);
  if (d.animate === 'fade' || d.animate === 'rise' || d.animate === 'zoom') own.push(`animation:b-${d.animate} .9s ease both`);
  if (d.hover === 'lift') rules.push(`${sel} :is(.btn,.card,.benefit,.quote,img){transition:transform .2s}`, `${sel} :is(.btn,.card,.benefit,.quote,img):hover{transform:translateY(-4px)}`);
  const [phonePad, phoneText] = [num(d.phonePad, 0, 120), num(d.phoneText, 12, 28)];
  if (phonePad !== null) rules.push(`@media(max-width:759px){${sel},${sel}>*{padding-block:${phonePad}px}}`);
  if (phoneText !== null) rules.push(`@media(max-width:759px){${sel} :is(p,li,.lead,.b-text):not(#_):not(#_){font-size:${phoneText}px}}`);
  const type = typeCss(d.type, `${sel} `);
  if (type) rules.unshift(type);
  if (d.hideOn === 'phone') rules.push(`@media(max-width:759px){${sel}{display:none!important}}`);
  if (d.hideOn === 'desktop') rules.push(`@media(min-width:760px){${sel}{display:none!important}}`);
  // The owner's own code goes last, so it wins over the controls above.
  return `${looks}${own.length ? `${sel}{${own.join(';')}}` : ''}${rules.join('')}${scopeCss(d.code, sel).css}`;
}
