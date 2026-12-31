/**
 * Styles for the newer header and footer arrangements. Unlike the older ones in css.ts, these are only
 * added to the stylesheet of a design that uses them, so the other designs are untouched.
 *
 * Headers  call: the phone number is the main action, with a bar to tap on phones.
 *          tabs: a row of page tabs that stays on screen at every width; no hidden menu.
 *          index: name and one "Menu" word; the menu is a full page with the contact details.
 * Footers  sheet: hours and address as a printed information sheet, then the links.
 *          colophon: one invitation in large type, then quiet columns.
 *          slim: one ruled row.
 */
export const VARIANT_HEADER_CSS: Record<string, string> = {
  call: `
.hd-call{background:var(--header-bg);backdrop-filter:none;-webkit-backdrop-filter:none;border-bottom:3px solid var(--ink)}
.hd-call .bar{min-height:76px}
.hd-tel{display:flex;flex-direction:column;align-items:flex-end;text-decoration:none;line-height:1.2;padding:4px 0;min-height:44px;justify-content:center}
.hd-tel small{font-size:.8rem;color:var(--muted)}.hd-tel strong{font:700 1.45rem/1.15 var(--sans);font-variant-numeric:tabular-nums;white-space:nowrap}
.hd-tel:hover strong{text-decoration:underline;text-underline-offset:5px}
.hd-callbar{display:none}
@media(max-width:700px){.hd-call .hd-tel{display:none}
.hd-callbar{display:grid;grid-template-columns:1fr 1fr;position:fixed;inset:auto 0 0;z-index:45;border-top:2px solid var(--ink);background:var(--surface)}
.hd-callbar a{display:flex;align-items:center;justify-content:center;min-height:56px;font-weight:700;text-decoration:none}
.hd-callbar a+a{background:var(--primary);color:var(--on-primary)}
body{padding-bottom:58px}}
`,
  tabs: `
.hd-tabs{background:var(--header-bg);backdrop-filter:none;-webkit-backdrop-filter:none;position:static;border-bottom:0}
.hd-tabs .bar{flex-wrap:wrap;gap:0 16px;min-height:0;padding-top:14px}
.hd-tabs .menu-btn{display:none}
.hd-tabs .brand{min-height:44px}
.hd-tabs .nav{order:3;position:static;display:flex;flex-direction:row;flex:0 0 calc(100% + 48px);width:auto;margin:10px -24px 0;padding:0 24px;overflow-x:auto;border:0;border-bottom:1px solid var(--ink);box-shadow:none;background:none;max-height:none;gap:2px;scrollbar-width:none}
.hd-tabs .nav a{border:1px solid transparent;border-bottom:0;padding:11px 16px;color:var(--header-text)}
@media(max-width:600px){.hd-tabs .nav a{padding-inline:10px;font-size:.94rem}}
@media(max-width:400px){.hd-tabs .nav{padding:0 8px}.hd-tabs .nav a{padding-inline:7px;font-size:.86rem}}
.hd-tabs .nav a[aria-current]{border-color:var(--ink);background:var(--bg);font-weight:700;margin-bottom:-1px;padding-bottom:12px}
.hd-tabs .nav a:hover{text-decoration:underline;text-underline-offset:5px}
`,
  index: `
.hd-index{position:static;background:var(--header-bg);backdrop-filter:none;-webkit-backdrop-filter:none;border-bottom:0}
.hd-index .bar{min-height:96px}
.hd-index .menu-btn{display:inline-flex;order:3;width:auto;height:44px;border-radius:0;padding:0 2px 0 18px;border-left:1px solid var(--line);gap:8px;align-items:center;font:500 .95rem var(--sans)}
.hd-index .menu-btn .ic{display:none}.hd-index .menu-btn:hover{background:none;text-decoration:underline;text-underline-offset:6px}
.hd-index .actions{margin-left:auto;order:2}
.hd-index .menu-btn[aria-expanded=true]{font-size:0}.hd-index .menu-btn[aria-expanded=true]::after{content:"Close";font-size:.95rem}
.hd-index .nav{position:fixed;inset:0;z-index:80;display:none;flex-direction:column;justify-content:flex-start;gap:0;margin:0;padding:96px max(24px,calc((100vw - var(--wrap))/2 + 24px)) 32px;background:var(--bg);overflow:auto;box-shadow:none;border:0;max-height:none}
.hd-index .nav.open{display:flex}
.hd-index .nav a{font:400 clamp(1.8rem,4.6vw,3.2rem)/1.2 var(--serif);padding:14px 0;border:0;border-bottom:1px solid var(--line);color:var(--ink)}
.hd-index .nav a[aria-current]{font-style:italic}.hd-index .nav a:hover{padding-left:10px}
.hd-index .nav-meta{margin-top:auto;padding-top:28px;color:var(--muted);white-space:pre-line;font-size:.95rem}
.hd-index:has(.nav.open) .menu-btn{position:fixed;z-index:81;top:26px;right:max(24px,calc((100vw - var(--wrap))/2 + 24px))}
body:has(.hd-index .nav.open){overflow:hidden}
@media(max-width:600px){.hd-index .actions{display:none}.hd-index .menu-btn{margin-left:auto;border-left:0}.hd-index .bar{min-height:76px}}
`,
};

export const VARIANT_FOOTER_CSS: Record<string, string> = {
  sheet: `
.ft-sheet{--footer-bg:var(--surface);--footer-text:var(--ink);border-top:3px solid var(--ink);padding-top:44px}
.ft-sheet .sheet{display:grid;gap:28px;padding-bottom:28px}@media(min-width:860px){.ft-sheet .sheet{grid-template-columns:1fr 1.4fr;gap:64px}}
.ft-sheet dl{margin:0}.ft-sheet dl>div{display:grid;grid-template-columns:96px 1fr;gap:12px;padding:12px 0;border-top:1px solid var(--line)}
.ft-sheet dt{font-weight:700}.ft-sheet dd{margin:0;white-space:pre-line;overflow-wrap:anywhere}
.ft-sheet .sheet-links{display:flex;flex-wrap:wrap;gap:0 24px;border-top:1px solid var(--ink);padding-block:6px}
.ft-sheet .sheet-links a{display:inline-flex;align-items:center;min-height:44px}
`,
  colophon: `
.ft-colophon{--footer-bg:var(--bg);--footer-text:var(--ink);padding-top:clamp(72px,10vw,144px);border-top:1px solid var(--line)}
.ft-colophon .invite{font:400 clamp(2rem,4.6vw,3.8rem)/1.12 var(--serif);max-width:18em;margin-bottom:56px;letter-spacing:-.01em}
.ft-colophon .invite a{text-decoration:underline;text-underline-offset:.16em;text-decoration-thickness:1px}
.ft-colophon .cols{display:grid;gap:28px;padding-bottom:40px;border-top:1px solid var(--line);padding-top:28px}@media(min-width:760px){.ft-colophon .cols{grid-template-columns:2fr 1fr 1fr}}
.ft-colophon .cols p{white-space:pre-line;margin:0;overflow-wrap:anywhere}.ft-colophon .cols a{display:inline-flex;align-items:center;min-height:32px}
.ft-colophon .cols li{margin:0}
`,
  slim: `
.ft-slim{padding-top:0}
.ft-slim .slim{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 28px;padding-block:26px}
.ft-slim ul{display:flex;flex-wrap:wrap;gap:0 22px}.ft-slim li{margin:0}.ft-slim a{display:inline-flex;align-items:center;min-height:44px}
.ft-slim p{margin:0}
`,
};

/** Privacy and terms links, and the pictureless layout, shared by every design that asks for them. */
export const LEGAL_CSS = `.foot-legal{display:inline-flex;flex-wrap:wrap;gap:0 18px;margin-left:18px}.foot-legal a{display:inline-flex;align-items:center;min-height:32px}
.legal{max-width:68ch}.legal h2{font-size:1.35rem;margin-top:2em}.legal .note{border:1px dashed currentColor;padding:14px 16px}`;

/** For designs that show no drawings: a picture only appears once the owner adds one. */
export const PLAIN_CSS = `.card-media:has(>.ph),.gallery:has(.ph),.thumb:has(>.ph),.ct-art{display:none!important}
.product:not(:has(.gallery img)){grid-template-columns:minmax(0,68ch)}
.pv-list .card{grid-template-columns:1fr auto}`;
