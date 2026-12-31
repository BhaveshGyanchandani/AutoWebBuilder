export interface TemplateStyle {
  primary: string;
  accent: string;
  background: string;
  text: string;
  font: string;
  headingFont: string;
  radius: string;
  gridColumns: number;
  dark: boolean;
}

const sans = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const serif = 'Georgia, "Times New Roman", serif';

/** Per-template look. Customers can override primary/accent/font via WebsiteConfig.theme. */
export const TEMPLATE_STYLES: Record<string, TemplateStyle> = {
  'ecommerce-01': { primary: '#111111', accent: '#b8860b', background: '#faf8f5', text: '#1a1a1a', font: sans, headingFont: serif, radius: '2px', gridColumns: 3, dark: false },
  'ecommerce-02': { primary: '#e11d48', accent: '#f59e0b', background: '#ffffff', text: '#111827', font: sans, headingFont: sans, radius: '10px', gridColumns: 4, dark: false },
  'ecommerce-03': { primary: '#111111', accent: '#6b7280', background: '#ffffff', text: '#111111', font: sans, headingFont: sans, radius: '0', gridColumns: 3, dark: false },
  'business-01': { primary: '#1d4ed8', accent: '#0ea5e9', background: '#ffffff', text: '#0f172a', font: sans, headingFont: sans, radius: '8px', gridColumns: 3, dark: false },
  'restaurant-01': { primary: '#b45309', accent: '#7c2d12', background: '#fffbf5', text: '#2b1d12', font: serif, headingFont: serif, radius: '6px', gridColumns: 3, dark: false },
  'portfolio-01': { primary: '#22d3ee', accent: '#a78bfa', background: '#0f172a', text: '#e2e8f0', font: sans, headingFont: sans, radius: '12px', gridColumns: 3, dark: true },
};

export const DEFAULT_STYLE = TEMPLATE_STYLES['business-01']!;

const SAFE_COLOR = /^#[0-9a-fA-F]{6}$/;
const SAFE_FONT = /^[A-Za-z0-9 ,'-]{1,60}$/;

export function resolveStyle(templateId: string, theme: { primaryColor?: string; accentColor?: string; fontFamily?: string }): TemplateStyle {
  const base = TEMPLATE_STYLES[templateId] ?? DEFAULT_STYLE;
  return {
    ...base,
    primary: theme.primaryColor && SAFE_COLOR.test(theme.primaryColor) ? theme.primaryColor : base.primary,
    accent: theme.accentColor && SAFE_COLOR.test(theme.accentColor) ? theme.accentColor : base.accent,
    font: theme.fontFamily && SAFE_FONT.test(theme.fontFamily) ? `"${theme.fontFamily}", ${base.font}` : base.font,
  };
}

/** Values are validated above, so interpolating them into a <style> block is safe. */
export function buildCss(s: TemplateStyle): string {
  const onPrimary = s.dark ? '#0f172a' : '#ffffff';
  return `
:root{--primary:${s.primary};--accent:${s.accent};--bg:${s.background};--text:${s.text};--on-primary:${onPrimary};--radius:${s.radius};--cols:${s.gridColumns};--muted:${s.dark ? '#94a3b8' : '#6b7280'};--surface:${s.dark ? '#1e293b' : 'rgba(0,0,0,.035)'};--line:${s.dark ? '#334155' : 'rgba(0,0,0,.1)'}}
*{box-sizing:border-box}html{scroll-behavior:smooth}
body{margin:0;background:var(--bg);color:var(--text);font-family:${s.font};line-height:1.6}
h1,h2,h3{font-family:${s.headingFont};line-height:1.2;margin:0 0 .5em}
h1{font-size:clamp(2rem,5vw,3.5rem)}h2{font-size:clamp(1.5rem,3vw,2.25rem)}
img{max-width:100%;display:block}a{color:inherit}
.container{max-width:1100px;margin:0 auto;padding:0 20px}
section{padding:64px 0}section.alt{background:var(--surface)}
.site-header{border-bottom:1px solid var(--line);position:sticky;top:0;background:var(--bg);z-index:10}
.site-header .container{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:64px}
.brand{display:flex;align-items:center;gap:10px;font-weight:700;font-size:1.15rem;text-decoration:none}
.brand img{height:36px;width:auto}
nav{display:flex;gap:18px;flex-wrap:wrap}nav a{text-decoration:none;opacity:.8}nav a:hover{opacity:1}
.hero{padding:96px 0}.hero-grid{display:grid;grid-template-columns:1fr;gap:32px;align-items:center}
@media(min-width:800px){.hero-grid:has(.hero-img){grid-template-columns:1.1fr .9fr}.split:has(.side-img){display:grid;grid-template-columns:1fr 1fr;gap:40px;align-items:center}}
.hero-img,.side-img{border-radius:var(--radius);width:100%;object-fit:cover}
.lead{font-size:1.15rem;color:var(--muted);max-width:60ch}.center{text-align:center}.center .lead{margin-inline:auto}
.btn{display:inline-block;background:var(--primary);color:var(--on-primary);padding:12px 24px;border-radius:var(--radius);border:0;font:inherit;font-weight:600;text-decoration:none;cursor:pointer}
.btn.small{padding:8px 16px;font-size:.9rem}.btn[disabled]{opacity:.5;cursor:not-allowed}
.cards,.grid{display:grid;gap:20px;grid-template-columns:repeat(auto-fill,minmax(240px,1fr))}
.card{background:var(--surface);padding:24px;border-radius:var(--radius)}.card h3{font-size:1.15rem}
.products{grid-template-columns:repeat(auto-fill,minmax(min(100%,${Math.max(160, Math.floor(1100 / s.gridColumns) - 24)}px),1fr))}
.product{display:flex;flex-direction:column;gap:6px}.product img,.product .ph{width:100%;aspect-ratio:1;object-fit:cover;background:var(--surface);border-radius:var(--radius)}
.product h3{font-size:1rem;margin:8px 0 0}.price{margin:0;color:var(--muted)}.price strong{color:var(--text)}
.muted{color:var(--muted)}
.cart-items{list-style:none;padding:0}.cart-items li{display:flex;gap:12px;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--line)}
.checkout{display:grid;gap:10px;max-width:480px}.checkout input{padding:10px 12px;border:1px solid var(--line);border-radius:var(--radius);font:inherit;background:var(--bg);color:var(--text)}
.cart-fab{position:fixed;right:16px;bottom:16px;z-index:20}
footer{border-top:1px solid var(--line);padding:40px 0;color:var(--muted);font-size:.9rem}
.foot-row{display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px 32px;align-items:baseline}.foot-name{color:var(--text);font-weight:700;font-size:1.1rem;margin:0}
@media(max-width:600px){.site-header .container{flex-wrap:wrap;padding-block:10px}}
.preview-banner{background:#fde68a;color:#78350f;text-align:center;padding:6px;font:600 13px system-ui}
`.trim();
}
