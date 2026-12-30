/**
 * The style library: finished looks for buttons, headings, cards, pictures, sections, header and
 * footer. A look can be given to one block, or to the whole shop. Only these keys ever reach the
 * stylesheet. Browser-safe.
 */

export interface Look {
  label: string;
  /** CSS for the look, with every selector under `s` ('' for the whole shop, '.d-id ' for one block). */
  css(s: string): string;
}

export type LookKind = 'button' | 'heading' | 'card' | 'image' | 'section' | 'header' | 'footer';

const each = (s: string, selectors: string, rules: string) => `${selectors.split(',').map((x) => `${s}${x}`).join(',')}{${rules}}`;
const BTN = '.btn';
const HEAD = 'h1,h2';
const CARD = '.card,.benefit,.quote';
const IMG = '.b-img,.b-collage img,.card-media img,.cat-tile,.hero-photo,.b-team img';
const look = (label: string, selectors: string, rules: string, more: (s: string) => string = () => ''): Look => ({ label, css: (s) => each(s, selectors, rules) + more(s) });
/** A section look dresses the block itself, so what is inside lets it show through. */
const backdrop = (label: string, rules: string): Look => ({
  label,
  css: (s) => {
    const own = s.trim() || '.sec';
    return `${own}{${rules}}${s.trim() ? `${own}>*{background:transparent}` : ''}`;
  },
});

export const LOOK_NAMES: Record<LookKind, string> = { button: 'Buttons', heading: 'Headings', card: 'Cards', image: 'Pictures', section: 'Section background', header: 'Header', footer: 'Footer' };

export const LOOKS: Record<LookKind, Record<string, Look>> = {
  button: {
    pill: look('Pill', BTN, 'border-radius:99px'),
    square: look('Square', BTN, 'border-radius:0'),
    outline: look('Outline', BTN, 'background:transparent;color:var(--primary);border:2px solid var(--primary)'),
    raised: look('Raised', BTN, 'box-shadow:0 5px 0 rgba(0,0,0,.28)', (s) => each(s, '.btn:active', 'transform:translateY(3px);box-shadow:0 2px 0 rgba(0,0,0,.28)')),
    gradient: look('Gradient', BTN, 'background:linear-gradient(120deg,var(--primary),var(--accent));border-color:transparent;color:#fff'),
    glow: look('Glow', BTN, 'box-shadow:0 8px 28px color-mix(in srgb,var(--primary) 55%,transparent)'),
    link: look('Underlined', BTN, 'background:transparent;border-color:transparent;color:var(--primary);text-decoration:underline;text-underline-offset:6px;padding-inline:2px'),
    caps: look('Capitals', BTN, 'text-transform:uppercase;letter-spacing:.14em;font-size:.82rem'),
  },
  heading: {
    underline: look('Underline', HEAD, 'text-decoration:underline;text-decoration-color:var(--accent);text-decoration-thickness:4px;text-underline-offset:10px'),
    caps: look('Capitals', HEAD, 'text-transform:uppercase;letter-spacing:.1em'),
    gradient: look('Gradient', HEAD, 'background:linear-gradient(90deg,var(--primary),var(--accent));-webkit-background-clip:text;background-clip:text;color:transparent'),
    marker: look('Highlighter', HEAD, 'background:linear-gradient(transparent 62%,color-mix(in srgb,var(--accent) 35%,transparent) 0);width:fit-content;margin-inline:auto;max-width:100%'),
    italic: look('Italic', HEAD, 'font-style:italic;font-weight:500'),
    huge: look('Extra large', HEAD, 'font-size:clamp(2.4rem,6vw,4.6rem);letter-spacing:-.02em'),
  },
  card: {
    flat: look('Flat', CARD, 'box-shadow:none;border:0;background:var(--alt)'),
    bordered: look('Bordered', CARD, 'box-shadow:none;border:2px solid var(--ink)'),
    floating: look('Floating', CARD, 'border:0;box-shadow:0 18px 44px rgba(0,0,0,.14)'),
    sharp: look('Sharp', CARD, 'border-radius:0'),
    rounded: look('Extra round', CARD, 'border-radius:32px;overflow:hidden'),
    stripe: look('Top stripe', CARD, 'border-top:6px solid var(--accent)'),
  },
  image: {
    square: look('Square corners', IMG, 'border-radius:0'),
    round: look('Very round', IMG, 'border-radius:36px'),
    arch: look('Arch', IMG, 'border-radius:999px 999px 16px 16px'),
    frame: look('Photo frame', IMG, 'border:10px solid #fff;box-shadow:0 12px 30px rgba(0,0,0,.18)'),
    shadow: look('Deep shadow', IMG, 'box-shadow:0 28px 60px rgba(0,0,0,.3)'),
    mono: look('Black and white', IMG, 'filter:grayscale(1)'),
  },
  section: {
    dots: backdrop('Dots', 'background-color:var(--bg);background-image:radial-gradient(color-mix(in srgb,var(--accent) 45%,transparent) 1.5px,transparent 1.5px);background-size:22px 22px'),
    stripes: backdrop('Stripes', 'background:repeating-linear-gradient(135deg,var(--bg),var(--bg) 18px,var(--alt) 18px,var(--alt) 36px)'),
    glow: backdrop('Soft glow', 'background:radial-gradient(900px 420px at 50% 0,color-mix(in srgb,var(--accent) 28%,transparent),transparent),var(--bg)'),
    fade: backdrop('Fade down', 'background:linear-gradient(var(--alt),var(--bg))'),
    framed: backdrop('Framed', 'background:var(--bg);box-shadow:inset 0 0 0 12px var(--bg),inset 0 0 0 14px var(--accent);padding-block:14px'),
    rules: backdrop('Lines above and below', 'border-block:3px double var(--accent)'),
  },
  header: {
    centred: look('Centred', '.site-header .wrap', 'flex-wrap:wrap;justify-content:center;row-gap:6px;padding-block:8px'),
    filled: look('Brand colour', '.site-header', 'background:var(--primary);color:#fff', (s) => each(s, '.site-header a,.site-header .icon-btn,.site-header .nav a[aria-current]', 'color:#fff')),
    dark: look('Dark', '.site-header', 'background:var(--dark);color:#fff', (s) => each(s, '.site-header a,.site-header .icon-btn,.site-header .nav a[aria-current]', 'color:#fff')),
    shadow: look('Shadow', '.site-header', 'border:0;box-shadow:0 6px 24px rgba(0,0,0,.12)'),
    floating: look('Floating', '.site-header', 'top:10px;margin:10px 16px;border-radius:99px;box-shadow:0 8px 28px rgba(0,0,0,.16)'),
    caps: look('Capital menu', '.site-header .nav a', 'text-transform:uppercase;letter-spacing:.14em;font-size:.8rem'),
  },
  footer: {
    light: look('Light', '.site-footer', 'background:var(--alt);color:var(--ink)', (s) => each(s, '.site-footer a,.site-footer h2,.site-footer p,.site-footer li', 'color:var(--ink)')),
    brand: look('Brand colour', '.site-footer', 'background:var(--primary);color:#fff', (s) => each(s, '.site-footer a,.site-footer h2,.site-footer p,.site-footer li', 'color:#fff')),
    centred: look('Centred', '.site-footer .wrap', 'text-align:center;justify-items:center;justify-content:center'),
    topline: look('Accent line', '.site-footer', 'border-top:6px solid var(--accent)'),
  },
};

/** CSS for the chosen looks. Anything that is not a known kind and key is ignored. */
export function looksCss(chosen: unknown, scope = ''): string {
  if (!chosen || typeof chosen !== 'object') return '';
  return (Object.keys(LOOKS) as LookKind[])
    .map((kind) => {
      const key = (chosen as Record<string, unknown>)[kind];
      return typeof key === 'string' && Object.prototype.hasOwnProperty.call(LOOKS[kind], key) ? LOOKS[kind][key]!.css(scope) : '';
    })
    .join('');
}
