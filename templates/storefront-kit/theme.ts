import { COMMON, partsCss } from '../theme/colours';

const SAFE_COLOR = /^#[0-9a-fA-F]{6}$/;
const SAFE_FONT = /^[A-Za-z0-9 ,'-]{1,60}$/;

export interface Theme {
  primary: string;
  accent: string;
  font: string;
  /** Optional design tokens; unset ones keep the warm-neutral defaults. */
  heading?: string;
  bg?: string;
  surface?: string;
  alt?: string;
  ink?: string;
  muted?: string;
  line?: string;
  dark?: string;
  radius?: string;
}

const SERIF = '"Iowan Old Style","Palatino Linotype",Palatino,"Book Antiqua",Georgia,"Times New Roman",serif';
const SANS = 'ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif';

/** Customer theme overrides are validated here, so interpolating them into CSS is safe. */
export function resolveTheme(
  t: { primaryColor?: string; accentColor?: string; fontFamily?: string } | undefined,
  base: Partial<Theme> = {},
): Theme {
  const font = base.font ?? SANS;
  return {
    ...base,
    primary: t?.primaryColor && SAFE_COLOR.test(t.primaryColor) ? t.primaryColor : (base.primary ?? COMMON.primary),
    accent: t?.accentColor && SAFE_COLOR.test(t.accentColor) ? t.accentColor : (base.accent ?? COMMON.accent),
    font: t?.fontFamily && SAFE_FONT.test(t.fontFamily) ? `"${t.fontFamily}",${font}` : font,
  };
}

/** Pairs of [from, to] for the 8 placeholder / category-tile gradients. */
const GRADIENTS: Array<[string, string]> = [
  ['#e8d5c4', '#c9a58a'], ['#cfe0d6', '#8fb3a0'], ['#e3d6ea', '#b79bc8'], ['#f3dfc1', '#e0b26e'],
  ['#d3deea', '#8ea9c6'], ['#f0d3d3', '#d89a9a'], ['#dfe6c9', '#a9b87a'], ['#d9d2c5', '#a39a85'],
];

export function buildCss(theme: Theme): string {
  const ph = GRADIENTS.map(([a, b], i) => `.ph-${i}{background:linear-gradient(135deg,${a},${b})}`).join('');
  return `
${partsCss()}
:root{--primary:${theme.primary};--accent:${theme.accent};--bg:${theme.bg ?? COMMON.bg};--surface:${theme.surface ?? COMMON.surface};--alt:${theme.alt ?? COMMON.alt};--ink:${theme.ink ?? COMMON.ink};--muted:${theme.muted ?? COMMON.muted};--line:${theme.line ?? COMMON.line};--dark:${theme.dark ?? COMMON.dark};--radius:${theme.radius ?? '14px'};--radius-sm:9px;--shadow:0 1px 2px rgba(23,20,15,.06),0 8px 24px rgba(23,20,15,.06);--shadow-lg:0 2px 4px rgba(23,20,15,.06),0 24px 48px rgba(23,20,15,.12);--serif:${theme.heading ?? SERIF};--sans:${theme.font};--wrap:1200px;--ease:cubic-bezier(.2,.7,.2,1)}
*,*::before,*::after{box-sizing:border-box}
html{scroll-behavior:smooth;-webkit-text-size-adjust:100%;overflow-x:clip}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.65 var(--sans);-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
h1,h2,h3{font-family:var(--serif);font-weight:600;line-height:1.15;letter-spacing:-.01em;margin:0 0 .5em;text-wrap:balance}
h1{font-size:clamp(2.2rem,5.2vw,4rem)}h2{font-size:clamp(1.6rem,3vw,2.35rem)}h3{font-size:1.15rem}
p{margin:0 0 1em;text-wrap:pretty}a{color:inherit;text-underline-offset:3px}img{max-width:100%;display:block;height:auto}
ul,ol{margin:0;padding:0;list-style:none}button{font:inherit;color:inherit}
:focus-visible{outline:2px solid var(--accent);outline-offset:3px;border-radius:4px}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.skip{position:absolute;left:-999px;top:8px;background:var(--ink);color:#fff;padding:10px 16px;border-radius:8px;z-index:100}.skip:focus{left:8px}
.wrap{max-width:var(--wrap);margin:0 auto;padding:0 24px}.narrow{max-width:780px}.center{text-align:center}
.ic{flex:none}.muted{color:var(--muted)}.small{font-size:.875rem}
.lead{font-size:1.15rem;color:var(--muted);max-width:60ch}.center .lead,.sec-head.center .lead{margin-inline:auto}
.eyebrow,.pill{display:inline-block;font:600 .78rem/1 var(--sans);letter-spacing:.12em;text-transform:uppercase;color:var(--accent);margin:0 0 14px}
.pill{background:color-mix(in srgb,var(--accent) 12%,transparent);padding:8px 14px;border-radius:99px;letter-spacing:.06em}
/* buttons */
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;background:var(--button-bg);color:var(--button-text);border:1.5px solid var(--button-bg);border-radius:99px;padding:12px 24px;font-weight:600;text-decoration:none;cursor:pointer;transition:transform .2s var(--ease),box-shadow .2s var(--ease),background .2s}
.btn:hover{transform:translateY(-1px);box-shadow:var(--shadow)}.btn:active{transform:none}
.btn.ghost{background:transparent;color:var(--ink);border-color:var(--line)}.btn.ghost:hover{border-color:var(--ink)}
.btn.light{background:#fff;color:var(--ink);border-color:#fff}
.btn.sm{padding:9px 16px;font-size:.9rem}.btn.lg{padding:15px 30px;font-size:1.02rem}.btn.full{width:100%}.btn.grow{flex:1}
.btn[disabled]{opacity:.45;cursor:not-allowed;transform:none;box-shadow:none}
.icon-btn{display:inline-grid;place-items:center;width:42px;height:42px;border:0;background:transparent;border-radius:99px;cursor:pointer;color:inherit;position:relative;text-decoration:none}.icon-btn:hover{background:var(--alt)}
.linklike{background:none;border:0;padding:0;color:var(--primary);text-decoration:underline;cursor:pointer}
.link-arrow{display:inline-flex;align-items:center;gap:6px;font-weight:600;text-decoration:none;color:var(--primary);white-space:nowrap}.link-arrow:hover{gap:10px}.link-arrow.center{justify-content:center;width:100%;margin-top:14px}
/* header */
.announce{background:var(--announcement-bg);color:var(--announcement-text);text-align:center;font-size:.85rem;padding:9px 16px}.announce p{margin:0}
.site-header{position:sticky;top:0;z-index:40;background:color-mix(in srgb,var(--header-bg) 86%,transparent);color:var(--header-text);backdrop-filter:saturate(1.4) blur(14px);-webkit-backdrop-filter:saturate(1.4) blur(14px);border-bottom:1px solid var(--line)}
.bar{display:flex;align-items:center;gap:20px;min-height:72px}
.brand{display:flex;align-items:center;gap:10px;font:700 1.35rem/1 var(--serif);text-decoration:none;letter-spacing:-.02em}.brand img{border-radius:8px}
.nav{display:flex;gap:26px;margin-left:12px}.nav a{text-decoration:none;font-weight:500;color:color-mix(in srgb,var(--header-text) 68%,var(--header-bg));padding:6px 0;border-bottom:2px solid transparent}.nav a:hover,.nav a[aria-current]{color:var(--header-text);border-color:var(--accent)}.nav-cat{display:none}
.actions{margin-left:auto;display:flex;align-items:center;gap:6px}
.search{display:flex;align-items:center;background:var(--alt);border-radius:99px;padding-left:16px}.search input{border:0;background:transparent;outline:0;width:150px;font:inherit;padding:9px 0;transition:width .25s var(--ease)}.search input:focus{width:210px}
.cart-count{position:absolute;top:2px;right:0;min-width:18px;height:18px;padding:0 5px;border-radius:99px;background:var(--accent);color:#fff;font:700 .7rem/18px var(--sans);text-align:center}
.menu-btn{display:none}
@media(max-width:900px){.menu-btn{display:inline-grid}.nav{position:absolute;left:0;right:0;top:100%;flex-direction:column;gap:0;margin:0;background:var(--header-bg);border-bottom:1px solid var(--line);padding:8px 24px 16px;display:none}.nav.open{display:flex}.nav a{padding:14px 0;border-bottom:1px solid var(--line)}.nav-cat{display:block}.search input,.search input:focus{width:90px}.bar{gap:8px}.brand{font-size:1.15rem}}
@media(max-width:560px){.search{display:none}}
/* hero */
.hero{position:relative;overflow:hidden;padding:72px 0 80px;background:radial-gradient(1000px 500px at 85% -10%,color-mix(in srgb,var(--accent) 16%,transparent),transparent),radial-gradient(800px 400px at -10% 110%,color-mix(in srgb,var(--primary) 14%,transparent),transparent)}
.hero-grid{display:grid;gap:48px;align-items:center}
@media(min-width:960px){.hero-grid{grid-template-columns:1.05fr .95fr}}
.hero-copy h1{margin-bottom:.35em}.cta-row{display:flex;gap:12px;flex-wrap:wrap;margin:28px 0}.cta-row.center{justify-content:center}
.hero-points{display:flex;gap:22px;flex-wrap:wrap;color:var(--muted);font-size:.92rem}.hero-points li{display:flex;align-items:center;gap:8px}.hero-points .ic{color:var(--accent)}
.hero-art{position:relative;min-height:380px;display:grid;place-items:center}
.blob{position:absolute;border-radius:50%;filter:blur(50px);opacity:.55}.b1{width:300px;height:300px;background:var(--accent);top:4%;right:6%}.b2{width:260px;height:260px;background:var(--primary);bottom:0;left:6%;opacity:.35}
.hero-photo{position:relative;width:100%;max-width:520px;aspect-ratio:5/6;object-fit:cover;border-radius:28px;box-shadow:var(--shadow-lg)}
.stack{position:relative;width:min(440px,100%);height:440px}
.stack-card{position:absolute;display:flex;flex-direction:column;gap:6px;background:var(--surface);padding:12px;border-radius:20px;box-shadow:var(--shadow-lg);text-decoration:none;width:62%;transition:transform .4s var(--ease)}
.stack-card.s0{top:0;left:0;transform:rotate(-4deg);z-index:3}.stack-card.s1{top:40px;right:0;transform:rotate(5deg);z-index:2}.stack-card.s2{bottom:0;left:18%;transform:rotate(-1deg);z-index:1}
.stack-card:hover{transform:rotate(0) scale(1.03);z-index:5}
.stack-media{aspect-ratio:1;border-radius:12px;overflow:hidden}.stack-media img,.stack-media .ph{width:100%;height:100%;object-fit:cover}
.stack-name{font-weight:600;font-size:.92rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.stack-price{color:var(--muted);font-size:.9rem}
.stack-card.empty{position:relative;width:70%;margin:auto}
/* placeholders */
.ph{display:grid;place-items:center;width:100%;aspect-ratio:4/5;color:rgba(23,20,15,.28);font:600 4.5rem/1 var(--serif)}.ph.big{aspect-ratio:1;font-size:9rem;border-radius:var(--radius)}
${ph}
/* sections */
.sec{padding:84px 0}.sec.alt{background:var(--alt)}.sec.tight{padding:36px 0 84px}
.sec-head{margin-bottom:36px}.sec-head.center{text-align:center}.sec-head h2{margin-bottom:.3em}
.sec-row{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;flex-wrap:wrap}
.empty-note{padding:40px;text-align:center;color:var(--muted);background:var(--surface);border:1px dashed var(--line);border-radius:var(--radius)}
/* category tiles */
.cat-grid{display:grid;gap:18px;grid-template-columns:repeat(auto-fit,minmax(240px,1fr))}
.cat-tile{position:relative;display:block;min-height:220px;border-radius:var(--radius);overflow:hidden;text-decoration:none;color:#fff;isolation:isolate}
.cat-tile img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-2;transition:transform .6s var(--ease)}.cat-tile:hover img{transform:scale(1.06)}
.cat-shade{position:absolute;inset:0;background:linear-gradient(to top,rgba(10,8,6,.72),rgba(10,8,6,.05) 60%);z-index:-1}
.cat-info{position:absolute;left:20px;right:20px;bottom:18px;display:flex;flex-direction:column}.cat-info strong{font:600 1.35rem var(--serif)}.cat-info small{opacity:.85}
/* products */
.grid{display:grid;gap:26px 20px;grid-template-columns:repeat(2,1fr)}
@media(min-width:600px){.grid{grid-template-columns:repeat(3,1fr)}}@media(min-width:1000px){.grid{grid-template-columns:repeat(4,1fr)}}
.card{display:flex;flex-direction:column;min-width:0}
.card-media{position:relative;display:block;border-radius:var(--radius);overflow:hidden;background:var(--alt);aspect-ratio:4/5}
.card-media img,.card-media .ph{width:100%;height:100%;object-fit:cover;transition:transform .6s var(--ease)}.card:hover .card-media img,.card:hover .card-media .ph{transform:scale(1.05)}
.badges{position:absolute;top:10px;left:10px;display:flex;gap:6px;flex-wrap:wrap}
.badge{display:inline-block;font:700 .72rem/1 var(--sans);padding:6px 10px;border-radius:99px;background:var(--ink);color:#fff;letter-spacing:.03em}
.badge.sale{background:var(--accent)}.badge.out{background:#fff;color:var(--ink)}.badge.low{background:#fff4dc;color:#7a5200}.badge.lg{position:absolute;top:16px;left:16px;font-size:.85rem;padding:8px 14px}
.card-body{display:flex;flex-direction:column;gap:4px;padding:14px 2px 0;flex:1}
.card-cat{font-size:.78rem;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);text-decoration:none}.card-cat:hover{color:var(--accent)}
.card-title{font:600 1rem/1.35 var(--sans);margin:0}.card-title a{text-decoration:none}.card-title a:hover{text-decoration:underline}
.price{margin:2px 0 10px;color:var(--muted)}.price strong{color:var(--ink);font-weight:700}.price s{margin-left:6px;font-size:.9em}.price.lg{font-size:1.5rem}.price.lg s{font-size:1.05rem}
.card .btn{margin-top:auto}
/* promo + benefits + quotes + faq */
.promo{background:linear-gradient(120deg,var(--banner-bg),color-mix(in srgb,var(--banner-bg) 55%,#000));color:var(--banner-text);padding:56px 0}
.promo-in{display:flex;justify-content:space-between;align-items:center;gap:28px;flex-wrap:wrap}.promo h2{margin:0 0 6px}.promo p{margin:0;opacity:.85;max-width:56ch}
.benefit-grid{display:grid;gap:22px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr))}.benefit-grid.three{grid-template-columns:repeat(auto-fit,minmax(260px,1fr))}
.benefit{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);padding:26px}.benefit h3{margin:14px 0 6px}.benefit p{margin:0;color:var(--muted);font-size:.95rem}
.benefit-ic{display:inline-grid;place-items:center;width:46px;height:46px;border-radius:14px;background:color-mix(in srgb,var(--accent) 14%,transparent);color:var(--accent)}
.quote-grid{display:grid;gap:22px;grid-template-columns:repeat(auto-fit,minmax(280px,1fr))}
.quote{margin:0;background:var(--surface);border-radius:var(--radius);padding:28px;box-shadow:var(--shadow)}.stars{display:flex;gap:2px;color:var(--accent);margin-bottom:12px}.stars .ic{fill:currentColor}
.quote blockquote{margin:0 0 18px;font:500 1.05rem/1.6 var(--serif)}.quote figcaption{display:flex;align-items:center;gap:12px}.quote figcaption span:last-child{display:flex;flex-direction:column;line-height:1.3}.quote small{color:var(--muted)}
.avatar{display:grid;place-items:center;width:42px;height:42px;border-radius:50%;background:var(--primary);color:#fff;font-weight:700}
.faq details{border-bottom:1px solid var(--line)}.faq summary{cursor:pointer;list-style:none;padding:20px 40px 20px 0;font-weight:600;position:relative}.faq summary::-webkit-details-marker{display:none}
.faq summary::after{content:"+";position:absolute;right:6px;top:50%;transform:translateY(-50%);font:400 1.5rem/1 var(--sans);color:var(--accent);transition:transform .25s}.faq details[open] summary::after{transform:translateY(-50%) rotate(45deg)}
.faq details p,.faq details .prose{padding:0 0 20px;margin:0;color:var(--muted)}
/* page heads, breadcrumbs, prose */
.page-head{padding:34px 0 40px;background:linear-gradient(to bottom,var(--alt),var(--bg))}.page-head h1{font-size:clamp(2rem,4vw,3rem);margin-bottom:.3em}.page-h{margin:10px 0 24px}
.crumbs ol{display:flex;flex-wrap:wrap;gap:8px;font-size:.85rem;color:var(--muted);margin-bottom:18px}.crumbs li+li::before{content:"/";margin-right:8px;opacity:.5}.crumbs a{text-decoration:none}.crumbs a:hover{text-decoration:underline}
.crumb-row{padding-top:26px}.crumb-row .crumbs ol{margin-bottom:0}
.prose p{color:var(--muted)}.prose.big p{font-size:1.1rem;color:var(--ink)}.split-hero{display:grid;gap:36px;align-items:center}@media(min-width:900px){.split-hero:has(.about-img){grid-template-columns:1.1fr .9fr}}
.about-img{border-radius:24px;width:100%;object-fit:cover;box-shadow:var(--shadow-lg)}
/* shop */
.shop-layout{display:grid;gap:36px;grid-template-columns:minmax(0,1fr)}@media(min-width:960px){.shop-layout{grid-template-columns:240px 1fr}}
.filters{align-self:start;position:sticky;top:96px}.filters-h{font:700 .78rem var(--sans);text-transform:uppercase;letter-spacing:.1em;color:var(--muted);margin:0 0 12px}
.cat-list{margin-bottom:28px}.cat-list a{display:flex;justify-content:space-between;padding:8px 12px;border-radius:10px;text-decoration:none;color:var(--muted)}.cat-list a:hover{background:var(--alt);color:var(--ink)}.cat-list a[aria-current]{background:var(--primary);color:#fff}.cat-list small{opacity:.7}
.price-range{display:flex;align-items:center;gap:8px}.price-range input{width:100%}
input,select,textarea{font:inherit;color:var(--ink);background:var(--surface);border:1.5px solid var(--line);border-radius:var(--radius-sm);padding:11px 14px;width:100%;transition:border-color .15s,box-shadow .15s}
input:focus,select:focus,textarea:focus{outline:0;border-color:var(--primary);box-shadow:0 0 0 4px color-mix(in srgb,var(--primary) 14%,transparent)}
.search input{border:0;background:transparent;width:150px;padding:9px 0;box-shadow:none}
.toolbar{display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;margin-bottom:22px}.count{margin:0;color:var(--muted)}.toolbar-controls{display:flex;gap:10px;max-width:100%}.toolbar-controls>*{min-width:0}.toolbar-controls input{width:180px}.toolbar-controls select{width:auto}
.pager{display:flex;justify-content:center;gap:6px;margin-top:44px;flex-wrap:wrap}.pg{display:grid;place-items:center;min-width:42px;height:42px;padding:0 10px;border-radius:99px;text-decoration:none;border:1.5px solid var(--line);background:var(--surface);cursor:pointer;font-weight:600}.pg:hover{border-color:var(--ink)}.pg.on{background:var(--primary);border-color:var(--primary);color:#fff}.pg.off{opacity:.35;cursor:default}.pg.gap{border:0;background:none}
/* product page */
.product{display:grid;gap:40px;padding-top:24px;padding-bottom:72px}@media(min-width:960px){.product{grid-template-columns:1.1fr .9fr;gap:64px}}
.gallery-main{position:relative;border-radius:var(--radius);overflow:hidden;background:var(--alt)}.gallery-main img{width:100%;aspect-ratio:1;object-fit:cover}
.thumbs{display:grid;grid-template-columns:repeat(auto-fill,minmax(72px,1fr));gap:10px;margin-top:12px}.thumbs button{padding:0;border:2px solid transparent;border-radius:10px;overflow:hidden;cursor:pointer;background:none;width:100%}.thumbs button.on{border-color:var(--primary)}.thumbs img{aspect-ratio:1;object-fit:cover;width:100%}
.buy h1{font-size:clamp(1.8rem,3.4vw,2.6rem);margin:6px 0 10px}.short{color:var(--muted)}
.stock{display:flex;align-items:center;gap:6px;font-size:.92rem;font-weight:600;color:#26734d}.stock.low{color:#9a6700}.stock.out{color:#b42318}
.buy-row{display:flex;gap:12px;margin:22px 0 12px;flex-wrap:wrap}
.qty{display:inline-flex;align-items:center;border:1.5px solid var(--line);border-radius:99px;background:var(--surface)}.qty button{width:44px;height:48px;border:0;background:none;cursor:pointer;display:grid;place-items:center;border-radius:99px}.qty button:hover{background:var(--alt)}
.qty input{width:48px;border:0;text-align:center;padding:0;background:none;box-shadow:none;-moz-appearance:textfield}.qty input::-webkit-outer-spin-button,.qty input::-webkit-inner-spin-button{-webkit-appearance:none}
.assure{display:flex;gap:18px;flex-wrap:wrap;margin:22px 0;color:var(--muted);font-size:.9rem}.assure li{display:flex;gap:6px;align-items:center}.assure .ic{color:var(--accent)}
.pdp-acc{border-top:1px solid var(--line);margin-top:10px}.sku{font-size:.82rem;color:var(--muted);margin-top:16px}
.spec{width:100%;border-collapse:collapse;margin-bottom:16px}.spec th,.spec td{text-align:left;padding:10px 0;border-bottom:1px solid var(--line);font-size:.95rem}.spec th{color:var(--muted);font-weight:500;width:40%}
.mbar{display:none}
@media(max-width:700px){.mbar{position:fixed;left:0;right:0;bottom:0;z-index:30;display:flex;justify-content:space-between;align-items:center;gap:12px;padding:10px 16px;background:var(--surface);border-top:1px solid var(--line);box-shadow:0 -8px 24px rgba(0,0,0,.08);transform:translateY(110%);transition:transform .3s var(--ease)}.mbar.show{transform:none}.mbar div{display:flex;flex-direction:column;min-width:0}.mbar small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--muted)}}
/* cart + checkout */
.cart-layout,.checkout-layout{display:grid;gap:36px;align-items:start}@media(min-width:900px){.cart-layout,.checkout-layout{grid-template-columns:1fr 380px}}
.cart-list li{display:grid;grid-template-columns:96px 1fr auto;gap:18px;align-items:center;padding:18px 0;border-bottom:1px solid var(--line)}
.cart-list .thumb{width:96px;border-radius:12px;overflow:hidden;background:var(--alt)}.cart-list .thumb img,.cart-list .thumb .ph{width:100%;aspect-ratio:1;object-fit:cover;font-size:2rem}
.cart-list h3{margin:0 0 4px;font:600 1rem var(--sans)}.cart-list a{text-decoration:none}.line-total{font-weight:700;text-align:right}.remove{background:none;border:0;color:var(--muted);text-decoration:underline;cursor:pointer;font-size:.85rem;padding:6px 0}
.cart-list .qty{transform:scale(.88);transform-origin:left}
.summary{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);padding:26px;position:sticky;top:100px}.summary h2{font-size:1.3rem}.row{display:flex;justify-content:space-between;gap:12px;margin:0 0 14px}
.cart-empty{text-align:center;padding:60px 0}.cart-empty p{font-size:1.2rem;color:var(--muted)}
fieldset{border:0;padding:0;margin:0 0 28px}legend{font:600 1.2rem var(--serif);margin-bottom:14px;padding:0}
.fields{display:grid;gap:14px;grid-template-columns:1fr 1fr}.field.wide{grid-column:1/-1}.field label{display:block;font-size:.85rem;font-weight:600;margin-bottom:6px}
@media(max-width:560px){.fields{grid-template-columns:1fr}}
.notice{background:color-mix(in srgb,var(--accent) 10%,transparent);border-radius:var(--radius-sm);padding:14px 16px;font-size:.92rem}.form-msg{min-height:1.4em;color:#b42318;font-weight:600}.form-msg.ok{color:#26734d}
.mini-list li{display:flex;gap:12px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line);font-size:.92rem}.mini-list .thumb{width:52px;border-radius:8px;overflow:hidden;flex:none}.mini-list .thumb img,.mini-list .thumb .ph{width:100%;aspect-ratio:1;object-fit:cover;font-size:1.2rem}.mini-list .grow{flex:1;min-width:0}
.done{grid-column:1/-1;text-align:center;padding:60px 20px}.done-ic{display:inline-grid;place-items:center;width:64px;height:64px;border-radius:50%;background:#dff5e8;color:#26734d;margin-bottom:16px}
.contact-grid{display:grid;gap:36px}@media(min-width:900px){.contact-grid{grid-template-columns:.8fr 1.2fr}}
.info-cards{display:grid;gap:14px;align-content:start}.info{display:flex;gap:16px;background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);padding:20px}.info .ic{color:var(--accent);margin-top:3px}.info div{display:flex;flex-direction:column}.info a,.info span{color:var(--muted)}
.contact-form{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);padding:28px}.contact-form .field{margin-bottom:16px}
/* footer, drawer, toast */
.site-footer{background:var(--footer-bg);color:var(--footer-text);padding:64px 0 0;margin-top:0}.foot-grid{display:grid;gap:36px;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));padding-bottom:44px}
.foot-brand{font:700 1.5rem var(--serif);margin:0 0 10px}.foot-h{font:700 .78rem var(--sans);letter-spacing:.12em;text-transform:uppercase;color:#9d968a;margin:0 0 14px}
.site-footer li{margin-bottom:10px}.site-footer a{text-decoration:none;color:var(--footer-text)}.site-footer a:hover{color:#fff;text-decoration:underline}.muted-on-dark{color:#9d968a;max-width:36ch}
.contact-list li{display:flex;gap:10px;align-items:center;color:#c9c2b6}.social{display:flex;gap:10px;margin-top:16px}.social a{display:grid;place-items:center;width:38px;height:38px;border:1px solid #3a342b;border-radius:50%}
.foot-base{border-top:1px solid #2a251e;padding:20px 24px;color:#9d968a;font-size:.85rem}.foot-base p{margin:0}
.overlay{position:fixed;inset:0;background:rgba(10,8,6,.45);backdrop-filter:blur(2px);z-index:60;opacity:0;transition:opacity .25s}.overlay.show{opacity:1}
.drawer{position:fixed;top:0;right:0;bottom:0;width:min(420px,100%);background:var(--surface);z-index:70;display:flex;flex-direction:column;transform:translateX(100%);transition:transform .35s var(--ease);box-shadow:var(--shadow-lg)}.drawer.show{transform:none}.drawer[hidden]{display:none}
.drawer-head{display:flex;justify-content:space-between;align-items:center;padding:18px 20px;border-bottom:1px solid var(--line)}.drawer-head h2{margin:0;font-size:1.3rem}
.drawer-items{flex:1;overflow:auto;padding:6px 20px}.drawer-items li{display:grid;grid-template-columns:64px 1fr auto;gap:14px;align-items:center;padding:14px 0;border-bottom:1px solid var(--line)}
.drawer-items .thumb{width:64px;border-radius:10px;overflow:hidden}.drawer-items .thumb img,.drawer-items .thumb .ph{width:100%;aspect-ratio:1;object-fit:cover;font-size:1.4rem}.drawer-items h3{margin:0;font:600 .95rem var(--sans)}.drawer-items small{color:var(--muted)}
.drawer-empty{padding:40px 20px;text-align:center;color:var(--muted)}.drawer-foot{padding:18px 20px;border-top:1px solid var(--line);display:grid;gap:10px}
.toast{position:fixed;left:50%;bottom:24px;transform:translate(-50%,30px);background:var(--ink);color:#fff;padding:12px 20px;border-radius:99px;font-weight:600;font-size:.92rem;opacity:0;pointer-events:none;transition:all .3s var(--ease);z-index:90}.toast.show{opacity:1;transform:translate(-50%,0)}
@media(max-width:700px){.toast{bottom:auto;top:14px;transform:translate(-50%,-30px)}}
.card-media,.stack-card,.cat-tile{text-decoration:none}.price .badge{margin-left:8px;vertical-align:middle}
.step{width:28px;height:28px;border:1.5px solid var(--line);border-radius:50%;background:var(--surface);cursor:pointer;line-height:1;display:inline-grid;place-items:center;padding:0}.step:hover{border-color:var(--ink)}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}
@media print{.site-header,.site-footer,.announce,.drawer,.overlay,.mbar{display:none}}
.hero{background:none;padding:clamp(48px,6vw,88px) 0}
.eyebrow,.pill{background:none;padding:0;border-radius:0;text-transform:none;letter-spacing:0;font:italic 400 1.1rem/1.4 var(--serif);color:var(--accent)}
.btn{border-radius:var(--radius)}.btn:hover{transform:none;box-shadow:none;filter:brightness(1.12)}
.scene{filter:none}
.sec-head.center{text-align:left}.sec-head.center .lead{margin-inline:0}
.sec-head h2{font-size:clamp(1.9rem,3.6vw,2.8rem)}
.trust{background:none;border-block:1px solid var(--ink)}
.benefit{background:none;border:0;border-top:1px solid var(--ink);border-radius:0;padding:20px 0 0}.benefit-ic{background:none;width:auto;height:auto;border-radius:0;display:inline-block}
.highlights .benefit{text-align:left}
.quote{background:none;box-shadow:none;border-radius:0;border-top:1px solid var(--line);padding:24px 0 0}.quote blockquote{font-size:1.35rem;line-height:1.45;font-weight:400}.stars,.avatar{display:none}
.promo{background:var(--banner-bg)}
`.replace(/\n+/g, '\n').trim();
}
