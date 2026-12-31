/**
 * The component preview: every header, footer, card, banner, page style, section and state of the
 * template kit, drawn by the real templates code. `pnpm preview`, then serve templates/preview/out.
 */
const fs = require('fs');
const path = require('path');
const dist = path.resolve(__dirname, '../dist');
const { buildSite } = require(dist + '/build-site');
const { TEMPLATE_MODULES } = require(dist + '/modules');
const { sampleSite } = require(dist + '/samples');
const { studioTemplate } = require(dist + '/studio-kit/design');
const { SECTION_TEMPLATES, withNewIds } = require(dist + '/builder/library');
const { HERO_LAYOUTS } = require(dist + '/builder/blocks');

const out = path.resolve(process.argv[2] ?? path.join(__dirname, 'out'));
const HEADERS = ['bar', 'split', 'stack', 'float', 'block', 'over', 'side', 'desk', 'call', 'tabs', 'index'];
const FOOTERS = ['columns', 'giant', 'centre', 'panel', 'ledger', 'light', 'sheet', 'colophon', 'slim'];
const CARDS = ['plain', 'boxed', 'overlay', 'frame', 'square', 'line', 'pop'];
const CONTACT = ['split', 'panel', 'poster', 'cards', 'picture'];
const ABOUT = ['half', 'poster', 'letter', 'arch', 'wide', 'strip'];
const GALLERY = ['masonry', 'grid', 'frames', 'wide'];

/** A deliberately neutral design, so that only the component under review differs from frame to frame. */
const base = {
  name: 'Preview', description: 'Preview only.', kind: 'general', listing: 'Services', enquire: 'Get a quote',
  theme: { primary: '#23364a', accent: '#8a3b12', bg: '#ffffff', surface: '#ffffff', alt: '#f0f2f4', ink: '#171b20', muted: '#4d5560', line: '#ccd2d8', dark: '#151d27', radius: '4px' },
  head: 'archivo', header: 'bar', footer: 'columns', card: 'line', contact: 'split', about: 'half', css: '',
  pages: [{ slug: 'privacy', title: 'Privacy', legal: true, intro: 'Placeholder.' }, { slug: 'terms', title: 'Terms', legal: true, intro: 'Placeholder.' }],
  copy: {
    announcement: 'A line for one timely notice', footer: 'One sentence that says what the business does.',
    hero: { eyebrow: 'Kind of business', title: 'A headline that says what you do.', text: 'Two sentences on who it is for and what happens next. Replace with your own.', button: 'Get a quote', second: 'See services' },
    categories: ['Kinds of work', ''], featured: ['Services', 'With a starting price.'],
    reasons: { title: 'Why us', items: [['Written prices', 'Agreed before work starts.', 'check'], ['On time', 'We ring if we are held up.', 'clock'], ['Guaranteed', 'We come back and put it right.', 'shield']] },
    promo: ['Not sure what you need?', 'Send a photograph and we will tell you.', 'Ask us'],
    reviews: { title: 'What customers say', items: [['[Customer name]', '[A real review goes here.]'], ['[Customer name]', '[A real review goes here.]']] },
    faq: { title: 'Questions', items: [['How do I book?', 'By phone or with the form.'], ['What does it cost?', 'The price list shows where each job starts.']] },
    listing: ['Services', 'Everything we do.'], about: ['About us', 'Who we are.'], story: ['How we began', 'A short, true account of the business.'],
    values: [['Plain words', 'No jargon.'], ['Fair prices', 'Listed openly.']], contact: ['Contact', 'Tell us what you need.'],
    hours: 'Mon to Fri, 9 to 6\nSaturday, 10 to 2', policies: ['How booking works.', 'How cancelling works.'],
    gallery: ['Recent work', 'A few finished jobs.', ['Kitchen refit', 'Garden wall', 'Loft boards', 'A much longer caption, to show how two lines of text sit under a picture']],
  },
  home: (h) => [h.hero('split'), h.products('list', 4), h.faq('split', 'soft')],
};

const frameIds = new Set();
/** Builds one variant and keeps the chosen page. edit() changes that page's markup to show a state. */
function frame(id, { design = {}, page = 'index.html', site: change, edit } = {}) {
  if (frameIds.has(id)) return `/f/${id}/`;
  frameIds.add(id);
  const moduleId = `pv-${id}`;
  TEMPLATE_MODULES[moduleId] = studioTemplate({ ...base, ...design, id: moduleId });
  const site = sampleSite('removals-01');
  site.config = { ...site.config, templateId: moduleId, companyName: 'Northside Works' };
  change?.(site);
  for (const f of buildSite(site, { mode: 'preview', basePath: `/f/${id}` })) {
    const file = path.join(out, 'f', id, f.path);
    let body = f.content;
    if (f.path.endsWith('.html')) {
      body = String(body).replace(/<div class="sd-preview"[^>]*>.*?<\/div>/, '');
      if (edit && f.path === page) body = edit(body).replace('</head>', '<link rel="stylesheet" href="/state.css"></head>');
    }
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, body);
  }
  delete TEMPLATE_MODULES[moduleId];
  return `/f/${id}/${page.replace(/index\.html$/, '')}`;
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const view = (src, width, height, scale) => `<figure><div class="view" style="width:${width * scale}px;height:${height * scale}px"><iframe loading="lazy" title="${width}px wide" src="${src}" style="width:${width}px;height:${height}px;transform:scale(${scale})"></iframe></div><figcaption><a href="${src}">${width}px, open full size</a></figcaption></figure>`;
const both = (src, desktop = 640, mobile = 640) => view(src, 1280, desktop, 0.6) + view(src, 360, mobile, 0.6);
const PAGES = [['index', 'Inventory'], ['headers', 'Headers'], ['footers', 'Footers'], ['cards', 'Cards'], ['banners', 'Banners'], ['pages', 'Page styles'], ['sections', 'Sections'], ['states', 'States']];
function sheet(name, title, items) {
  const nav = PAGES.map(([file, label]) => `<a href="/${file}.html"${file === name ? ' aria-current="page"' : ''}>${label}</a>`).join('');
  const body = items.map((i) => (typeof i === 'string' ? i : `<section id="${i.id}"><h2>${esc(i.id)}</h2>${i.note ? `<p>${esc(i.note)}</p>` : ''}<div class="row">${i.html}</div></section>`)).join('\n');
  fs.writeFileSync(path.join(out, `${name}.html`), `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} · component preview</title><link rel="stylesheet" href="/preview.css"></head><body><nav aria-label="Preview">${nav}</nav><main><h1>${esc(title)}</h1>${body}</main></body></html>`);
}

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'preview.css'), 'body{margin:0;font:16px/1.5 system-ui,sans-serif;color:#171b20;background:#e9ebee}nav{display:flex;flex-wrap:wrap;gap:4px 20px;padding:14px 24px;background:#fff;border-bottom:1px solid #ccd2d8}nav a{color:#171b20;min-height:24px}nav a[aria-current]{font-weight:700}main{padding:24px}h1{font-size:1.8rem;margin:0 0 16px}h2{font-size:1.1rem;margin:32px 0 4px}.row{display:flex;flex-wrap:wrap;gap:20px;align-items:flex-start}figure{margin:0;max-width:100%;overflow:auto}.view{overflow:hidden;background:#fff;border:1px solid #9aa3ad}iframe{border:0;transform-origin:0 0}figcaption{font-size:.85rem}figcaption a{color:#23364a}table{border-collapse:collapse;background:#fff;width:100%;max-width:1100px}th,td{border:1px solid #ccd2d8;padding:8px 12px;text-align:left;vertical-align:top}');
fs.writeFileSync(path.join(out, 'state.css'), '.pv-focus{outline:3px solid #0b57d0!important;outline-offset:2px}.pv-force-toast{opacity:1!important;visibility:visible!important;transform:none!important}');

const openMenu = (html) => html.replace('class="nav"', 'class="nav open"').replace('aria-expanded="false" aria-controls="primary-nav"', 'aria-expanded="true" aria-controls="primary-nav"');
sheet('headers', 'Headers', HEADERS.map((header) => {
  const design = { header, ...(header === 'over' ? { home: (h) => [h.hero('full'), h.products('list', 4)] } : {}) };
  const src = frame(`header-${header}`, { design });
  const open = header === 'tabs' ? '' : view(frame(`header-${header}-open`, { design, edit: openMenu }), 360, 640, 0.6);
  return { id: header, note: header === 'tabs' ? 'No hidden menu: the tabs stay on screen.' : 'Third frame: the phone menu open.', html: both(src) + open };
}));

const onlyFooter = (html) => html.replace(/<main id="main">[\s\S]*<\/main>/, '<main id="main"><h1 class="sr">Footer</h1></main>').replace(/<header[\s\S]*?<\/header>/, '').replace(/<div class="announce">[\s\S]*?<\/div>/, '');
sheet('footers', 'Footers', FOOTERS.map((footer) => ({ id: footer, html: both(frame(`footer-${footer}`, { design: { footer }, edit: onlyFooter }), 520, 900) })));

sheet('cards', 'Product and service cards', CARDS.map((card) => ({ id: card, html: both(frame(`card-${card}`, { design: { card }, page: 'service/index.html' }), 900, 900) })));

sheet('banners', 'Opening banners', HERO_LAYOUTS.map((layout) => ({ id: layout, html: both(frame(`hero-${layout}`, { design: { home: (h) => [h.hero(layout, { points: ['Written quote', 'No charge to reschedule once', 'Goods covered in transit'] })] } }), 760, 760) })));

sheet('pages', 'About, contact and gallery styles', [
  ...ABOUT.map((about) => ({ id: `about-${about}`, html: both(frame(`about-${about}`, { design: { about }, page: 'about/index.html' }), 900, 900) })),
  ...CONTACT.map((contact) => ({ id: `contact-${contact}`, html: both(frame(`contact-${contact}`, { design: { contact }, page: 'contact/index.html' }), 900, 900) })),
  ...GALLERY.map((gallery) => ({ id: `gallery-${gallery}`, html: both(frame(`gallery-${gallery}`, { design: { gallery }, page: 'gallery/index.html' }), 900, 900) })),
]);

const groups = [...new Set(SECTION_TEMPLATES.map((s) => s.group))];
sheet('sections', 'Page builder sections', groups.map((group) => {
  const slug = group.toLowerCase().replace(/[^a-z]+/g, '-');
  let n = 0;
  const blocks = () => SECTION_TEMPLATES.filter((s) => s.group === group).map((s) => s.build(() => `pv-${slug}-${++n}`));
  return { id: group, note: `${SECTION_TEMPLATES.filter((s) => s.group === group).map((s) => s.name).join(' · ')}. Scroll inside the frames.`, html: both(frame(`sections-${slug}`, { design: { home: blocks } }), 900, 900) };
}));

const contactState = (state) => (html) => {
  const invalid = state === 'error';
  let next = html;
  if (invalid) next = next.replace(/<(input|textarea)([^>]*name="(?:name|message)")/g, '<$1 aria-invalid="true"$2');
  const message = state === 'error' ? '<p class="form-msg" role="status">Add your name and a message.</p>' : '<p class="form-msg ok" role="status">Opening your email app. Nothing is sent until you press send there.</p>';
  return next.replace(/(<form[^>]*contact-form[^>]*>[\s\S]*?)<\/form>/, `$1${message}</form>`);
};
const state = (id, note, opts, h = 960) => ({ id, note, html: both(frame(`state-${id}`, opts), h, h) });
const contactPage = 'contact/index.html';
sheet('states', 'States', [
  state('long-name', 'A very long business name and headline.', { design: { header: 'bar', copy: { ...base.copy, hero: { ...base.copy.hero, title: 'A much longer headline that a real business might well type into the dashboard without thinking about line breaks.' } } }, site: (s) => { s.config.companyName = 'Northside and Riverside Household Removals and Storage Company'; } }),
  state('missing-image', 'No photograph: the gallery keeps its shape.', { design: { kind: 'jewellery' }, page: 'gallery/index.html' }),
  state('empty-listing', 'Nothing on the list yet.', { page: 'service/index.html', site: (s) => { s.products = []; s.categories = []; } }),
  state('form-empty', 'Contact form before anything is typed.', { page: contactPage }),
  state('form-error', 'Sent with fields missing.', { page: contactPage, edit: contactState('error') }),
  state('form-success', 'Demo behaviour: it opens the visitor’s email app. There is no server behind it.', { page: contactPage, edit: contactState('success') }),
  state('focus', 'Keyboard focus ring, forced on the main button and first menu link.', { edit: (html) => html.replace(/class="btn([^"]*)"/, 'class="btn pv-focus$1"').replace('<nav id="primary-nav" class="nav" aria-label="Primary"><a ', '<nav id="primary-nav" class="nav" aria-label="Primary"><a class="pv-focus" ') }),
  state('disabled', 'Sold out: the buy buttons are disabled.', { design: { enquire: undefined, listing: 'Shop' }, page: 'product/one-room-move/index.html', site: (s) => { s.products = s.products.slice(0, 4).map((p) => ({ ...p, inStock: false, stock: 'out' })); } }),
  state('cart-drawer', 'Shops only: the cart drawer, empty.', { design: { enquire: undefined, listing: 'Shop' }, edit: (html) => html.replace(/<(aside|div)([^>]*id="drawer"[^>]*)>/, (all) => all.replace(/ hidden(="")?/, '').replace('class="', 'class="show ').replace('aria-hidden="true"', 'aria-hidden="false"')) }),
  state('toast', 'The confirmation shown after adding to the cart.', { design: { enquire: undefined, listing: 'Shop' }, edit: (html) => html.replace(/(<div[^>]*id="toast"[^>]*>)/, (all) => all.replace('class="', 'class="show ') + 'Added to cart') }),
  state('not-found', 'The 404 page.', { page: '404.html' }),
]);

const list = (a) => a.join(', ');
const rows = [
  ['Header', `${HEADERS.length}: ${list(HEADERS)}`, 'design.header', 'headers'],
  ['Footer', `${FOOTERS.length}: ${list(FOOTERS)}`, 'design.footer', 'footers'],
  ['Primary navigation', 'menu drawer, tabs, full-page index, side column', 'follows the header', 'headers'],
  ['Product or service card', `${CARDS.length}: ${list(CARDS)}`, 'design.card', 'cards'],
  ['Listing', '3: grid, wide, list', 'design.view', 'cards'],
  ['Opening banner (hero)', `${HERO_LAYOUTS.length}: ${list(HERO_LAYOUTS)}`, 'Hero block layout', 'banners'],
  ['About page', `${ABOUT.length}: ${list(ABOUT)}`, 'design.about, or design.aboutPage', 'pages'],
  ['Contact page and form', `${CONTACT.length}: ${list(CONTACT)}`, 'design.contact', 'pages'],
  ['Gallery', `${GALLERY.length}: ${list(GALLERY)}`, 'design.gallery', 'pages'],
  ['Buttons', 'solid, ghost, light, small, large, full width, disabled', 'classes on .btn', 'states'],
  ['Forms', 'contact, search, checkout; empty, error, success', 'built in', 'states'],
  ['Page builder sections', `${SECTION_TEMPLATES.length} ready-made: ${list(groups)}`, 'builder/library.ts', 'sections'],
  ['Price list, hours, plans, steps, team, FAQ, reviews, collage, showcase, visit', 'layouts set per block', 'composer in studio-kit/home.ts', 'sections'],
  ['Cart drawer and toast (the only overlay; there is no modal)', 'one of each', 'shops only', 'states'],
];
sheet('index', 'Shared component inventory', [`<table><thead><tr><th scope="col">Component</th><th scope="col">Variants</th><th scope="col">Chosen by</th><th scope="col">See</th></tr></thead><tbody>${rows.map(([a, b, c, d]) => `<tr><th scope="row">${esc(a)}</th><td>${esc(b)}</td><td>${esc(c)}</td><td><a href="/${d}.html">${d}</a></td></tr>`).join('')}</tbody></table>`]);
console.log(`${frameIds.size} frames in ${out}`);
