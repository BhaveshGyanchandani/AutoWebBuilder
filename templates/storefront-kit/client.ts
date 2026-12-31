/* eslint-disable @typescript-eslint/no-explicit-any */
import { phIndex as phIndexSource } from './context';

/**
 * Browser behaviour for ecommerce-01. Authored as a normal typed function and stringified into one
 * minified, fingerprinted asset by the system-design pipeline, so it must stay self-contained
 * (it only relies on `window.SD`, the shared runtime, and `phIndex`, prepended below).
 *
 * Security: every DOM write uses textContent / setAttribute: product names come from customers.
 */
declare function phIndex(s: string, own?: string[]): number;

function storefrontClient(): void {
  const SD: any = (window as any).SD;
  const cfgEl = document.getElementById('sf-config');
  if (!SD || !cfgEl) return;
  const cfg: any = JSON.parse(cfgEl.textContent || '{}');
  const KEY = 'cart:' + cfg.websiteId;
  const $ = (s: string, r: ParentNode = document): any => r.querySelector(s);
  const $$ = (s: string, r: ParentNode = document): any[] => Array.prototype.slice.call(r.querySelectorAll(s));
  const money = (n: number): string => {
    try {
      if (cfg.currency === 'INR' && Number.isInteger(n)) return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 }).format(n);
      return new Intl.NumberFormat('en', { style: 'currency', currency: cfg.currency }).format(n);
    } catch {
      return cfg.currency + ' ' + n.toFixed(2);
    }
  };

  /** Tiny DOM builder: h('a', {href}, 'text', child). */
  function h(tag: string, attrs?: any, ...kids: any[]): any {
    const el = document.createElement(tag);
    for (const k in attrs || {}) {
      const v = attrs[k];
      if (v === null || v === undefined || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : String(v));
    }
    kids.forEach((c) => {
      if (c !== null && c !== undefined && c !== false) el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return el;
  }
  const href = (p: string) => (cfg.basePath || '') + p;
  const placeholder = (name: string, cls?: string) =>
    h('div', { class: 'ph ph-' + phIndex(name, cfg.art) + (cls ? ' ' + cls : ''), role: 'img', 'aria-label': name }, h('span', { 'aria-hidden': 'true', text: (name.trim()[0] || '·').toUpperCase() }));

  // ---------------------------------------------------------------- cart state
  let cart: Record<string, number> = SD.storage.get(KEY, {}) || {};
  if (typeof cart !== 'object' || Array.isArray(cart)) cart = {};
  const bucket = SD.createTokenBucket(SD.config.cartActions, SD.config.windowMs);
  let catalog: any[] | null = null;
  const byId: Record<string, any> = {};

  function loadCatalog(): Promise<any[]> {
    if (catalog) return Promise.resolve(catalog);
    return SD.fetchJson(cfg.catalogUrl).then((r: any) => {
      if (!r.ok || !Array.isArray(r.data)) throw new Error('catalog');
      catalog = r.data as any[];
      catalog.forEach((p) => {
        byId[p.i] = p;
      });
      return catalog;
    });
  }
  const count = () => Object.keys(cart).reduce((n, id) => n + cart[id]!, 0);
  const unit = (p: any) => Number(p.d || p.p);

  function toast(msg: string) {
    const t = $('#toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout((toast as any).t);
    (toast as any).t = setTimeout(() => t.classList.remove('show'), 2200);
  }

  function badge() {
    const n = count();
    $$('[data-cart-count]').forEach((b) => {
      b.textContent = String(n);
      b.hidden = n === 0;
    });
  }

  function persist() {
    SD.storage.set(KEY, cart);
    badge();
    renderDrawer();
    renderCartPage();
    renderCheckoutSummary();
  }

  function setQty(id: string, qty: number) {
    qty = Math.max(0, Math.min(99, Math.floor(qty) || 0));
    if (qty === 0) delete cart[id];
    else cart[id] = qty;
    persist();
  }

  function add(id: string, qty: number, opts?: any) {
    if (!bucket.take()) return toast('Easy there: please wait a moment.');
    cart[id] = Math.min(99, (cart[id] || 0) + Math.max(1, Math.floor(qty) || 1));
    persist();
    if (!opts || !opts.silent) {
      toast(cfg.added || 'Added to cart');
      if (!opts || !opts.noDrawer) openDrawer();
    }
  }

  function line(p: any, q: number, kind: 'drawer' | 'page' | 'mini'): any {
    const thumb = h('div', { class: 'thumb' }, p.m ? h('img', { src: p.m, alt: '', width: 96, height: 96, loading: 'lazy' }) : placeholder(p.n));
    const title = h('a', { href: href('/product/' + p.s + '/'), text: p.n });
    const step = (d: number) => h('button', { type: 'button', class: 'step', text: d < 0 ? '−' : '+', 'aria-label': (d < 0 ? 'Decrease' : 'Increase') + ' quantity of ' + p.n, onclick: () => setQty(p.i, (cart[p.i] || 0) + d) });
    if (kind === 'mini') {
      return h('li', null, thumb, h('div', { class: 'grow' }, h('strong', { text: p.n }), h('div', { class: 'muted', text: 'Qty ' + q })), h('strong', { text: money(unit(p) * q) }));
    }
    if (kind === 'drawer') {
      return h('li', null, thumb, h('div', null, h('h3', null, title), h('small', { text: q + ' × ' + money(unit(p)) }), h('div', null, step(-1), ' ', step(1), ' ', h('button', { type: 'button', class: 'remove', text: 'Remove', onclick: () => setQty(p.i, 0) }))), h('strong', { text: money(unit(p) * q) }));
    }
    const input = h('input', { type: 'number', min: 1, max: 99, value: q, 'aria-label': 'Quantity of ' + p.n, onchange: (e: any) => setQty(p.i, Number(e.target.value)) });
    const qtyBox = h('div', { class: 'qty', role: 'group' }, h('button', { type: 'button', 'aria-label': 'Decrease quantity', onclick: () => setQty(p.i, q - 1), text: '−' }), input, h('button', { type: 'button', 'aria-label': 'Increase quantity', onclick: () => setQty(p.i, q + 1), text: '+' }));
    return h('li', null, thumb, h('div', null, h('h3', null, title), h('p', { class: 'muted small', text: money(unit(p)) + ' each' }), qtyBox, h('button', { type: 'button', class: 'remove', text: 'Remove', onclick: () => setQty(p.i, 0) })), h('div', { class: 'line-total', text: money(unit(p) * q) }));
  }

  function entries(): Array<{ p: any; q: number }> {
    return Object.keys(cart).filter((id) => byId[id]).map((id) => ({ p: byId[id], q: cart[id]! }));
  }
  const total = () => entries().reduce((s, e) => s + unit(e.p) * e.q, 0);

  // ---------------------------------------------------------------- drawer
  const drawer = $('#drawer');
  const overlay = $('[data-overlay]');
  function renderDrawer() {
    if (!drawer || drawer.hidden) return;
    const list = $('#drawer-items');
    list.textContent = '';
    const rows = entries();
    rows.forEach((e) => list.appendChild(line(e.p, e.q, 'drawer')));
    $('#drawer-empty').hidden = rows.length > 0;
    $('.drawer-foot').hidden = rows.length === 0;
    $('#drawer-total').textContent = money(total());
  }
  function openDrawer() {
    if (!drawer) return;
    loadCatalog().then(() => {
      drawer.hidden = false;
      overlay.hidden = false;
      renderDrawer();
      requestAnimationFrame(() => {
        drawer.classList.add('show');
        overlay.classList.add('show');
        drawer.setAttribute('aria-hidden', 'false');
      });
    }).catch(() => (location.href = href('/cart/')));
  }
  function closeDrawer() {
    if (!drawer) return;
    drawer.classList.remove('show');
    overlay.classList.remove('show');
    drawer.setAttribute('aria-hidden', 'true');
    setTimeout(() => {
      drawer.hidden = true;
      overlay.hidden = true;
    }, 320);
  }
  overlay && overlay.addEventListener('click', closeDrawer);
  document.addEventListener('keydown', (e) => e.key === 'Escape' && closeDrawer());
  $$('[data-drawer-close]').forEach((b) => b.addEventListener('click', closeDrawer));
  $$('[data-cart-open]').forEach((a) => a.addEventListener('click', (e: Event) => {
    if (document.body.dataset.page === 'cart' || document.body.dataset.page === 'checkout') return;
    e.preventDefault();
    openDrawer();
  }));

  // ---------------------------------------------------------------- global clicks
  document.addEventListener('click', (e: any) => {
    const addBtn = e.target.closest && e.target.closest('[data-add]');
    if (addBtn && !addBtn.disabled) {
      const from = addBtn.getAttribute('data-qty-from');
      const qty = from ? Number(($(from) || {}).value) || 1 : 1;
      loadCatalog().catch(() => null).then(() => add(addBtn.getAttribute('data-add'), qty));
      return;
    }
    const buy = e.target.closest && e.target.closest('[data-buy-now]');
    if (buy && !buy.disabled) {
      const from = buy.getAttribute('data-qty-from');
      add(buy.getAttribute('data-buy-now'), from ? Number(($(from) || {}).value) || 1 : 1, { silent: true });
      location.href = href('/checkout/');
    }
  });

  // mobile navigation
  const navBtn = $('[data-nav-toggle]');
  const setNav = (open: boolean) => {
    $('#primary-nav').classList.toggle('open', open);
    navBtn.setAttribute('aria-expanded', String(open));
  };
  if (navBtn) {
    navBtn.addEventListener('click', () => setNav(!$('#primary-nav').classList.contains('open')));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && $('#primary-nav').classList.contains('open')) { setNav(false); navBtn.focus(); }
    });
  }

  // ---------------------------------------------------------------- product page
  if ($('[data-product-page]')) {
    $$('[data-thumb]').forEach((b) => b.addEventListener('click', () => {
      const img = $('#gallery-img');
      if (!img) return;
      img.src = b.getAttribute('data-thumb');
      img.alt = b.getAttribute('data-alt') || '';
      $$('[data-thumb]').forEach((x) => x.classList.toggle('on', x === b));
    }));
    const qty = $('#qty');
    const clamp = () => qty && (qty.value = String(Math.max(1, Math.min(99, Math.floor(Number(qty.value)) || 1))));
    if (qty) qty.addEventListener('change', clamp);
    if (qty) $('[data-qty-dec]').addEventListener('click', () => { qty.value = String(Number(qty.value) - 1); clamp(); });
    if (qty) $('[data-qty-inc]').addEventListener('click', () => { qty.value = String(Number(qty.value) + 1); clamp(); });
    const mbar = $('[data-mbar]');
    const buyRow = $('.buy-row');
    if (mbar && buyRow && 'IntersectionObserver' in window) {
      new IntersectionObserver((en) => mbar.classList.toggle('show', !en[0]!.isIntersecting), { threshold: 0 }).observe(buyRow);
    }
  }

  // ---------------------------------------------------------------- cart page
  function renderCartPage() {
    const page = $('[data-cart-page]');
    if (!page) return;
    const list = $('#cart-list');
    list.textContent = '';
    const rows = entries();
    rows.forEach((e) => list.appendChild(line(e.p, e.q, 'page')));
    $('#cart-empty').hidden = rows.length > 0;
    $('#cart-summary').hidden = rows.length === 0;
    $('#cart-subtotal').textContent = money(total());
  }

  // ---------------------------------------------------------------- checkout
  function renderCheckoutSummary() {
    const box = $('#checkout-items');
    if (!box) return;
    box.textContent = '';
    entries().forEach((e) => box.appendChild(line(e.p, e.q, 'mini')));
    $('#checkout-total').textContent = money(total());
  }

  const form = $('#checkout-form');
  if (form) {
    let busy = false;
    let lastSubmit = 0;
    const msg = $('#checkout-msg');
    const say = (t: string, ok?: boolean) => { msg.textContent = t; msg.classList.toggle('ok', !!ok); };
    form.addEventListener('submit', (ev: Event) => {
      ev.preventDefault();
      if (cfg.mode === 'preview') return say('Checkout is disabled in preview. Publish your site to take orders.');
      if (busy) return;
      if (Date.now() - lastSubmit < SD.config.checkoutCooldownMs) return say('Please wait a moment before trying again.');
      const items = Object.keys(cart).map((id) => ({ productId: id, quantity: cart[id] }));
      if (!items.length) return say('Your cart is empty.');
      const f = new FormData(form);
      const v = (k: string) => String(f.get(k) || '').trim();
      const need = ['name', 'email', 'line1', 'city', 'postalCode', 'country'].filter((k) => !v(k));
      if (need.length) return say('Please fill in all required fields.');
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v('email'))) return say('Please enter a valid email address.');
      const body: any = {
        customer: { name: v('name'), email: v('email'), ...(v('phone') ? { phone: v('phone') } : {}) },
        items,
        shippingAddress: { line1: v('line1'), city: v('city'), postalCode: v('postalCode'), country: v('country'), ...(v('line2') ? { line2: v('line2') } : {}), ...(v('state') ? { state: v('state') } : {}) },
        ...(v('notes') ? { notes: v('notes') } : {}),
      };
      busy = true;
      lastSubmit = Date.now();
      const btn = $('#place-order');
      btn.disabled = true;
      say('Placing your order…', true);
      SD.fetchJson(String(cfg.apiUrl).replace(/\/$/, '') + '/api/public/sites/' + encodeURIComponent(cfg.websiteId) + '/orders', {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
      }).then((r: any) => {
        if (r.ok) {
          cart = {};
          persist();
          form.hidden = true;
          $('.checkout-layout .summary').hidden = true;
          $('#done-text').textContent = 'Order ' + r.data.orderId + ' · ' + money(Number(r.data.total)) + '. We have received your order and will contact you at ' + v('email') + ' with the next steps.'; say('');
          $('#checkout-done').hidden = false;
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          say((r.data && r.data.message) || 'We could not place your order. Please try again.');
        }
      }).catch((err: any) => say(err && err.code === 'breaker' ? err.message : 'Network problem: nothing was charged. Please try again.'))
        .then(() => { busy = false; btn.disabled = false; });
    });
  }

  // ---------------------------------------------------------------- contact (mailto: no backend needed)
  const contact = $('#contact-form');
  // Arriving from a service's own button: say what the message is about.
  const about = new URLSearchParams(location.search).get('about');
  if (contact && about && $('#c-subject')) $('#c-subject').value = about.slice(0, 150);
  if (contact) contact.addEventListener('submit', (ev: Event) => {
    ev.preventDefault();
    const f = new FormData(contact);
    const body = String(f.get('message') || '').trim();
    let msg = $('.form-msg', contact);
    if (!msg) msg = contact.appendChild(h('p', { class: 'form-msg', role: 'status' }));
    const missing = ['name', 'message'].filter((n) => {
      const field = contact.elements.namedItem(n);
      const empty = !String(field.value || '').trim();
      field.setAttribute('aria-invalid', String(empty));
      return empty;
    });
    msg.classList.toggle('ok', !missing.length);
    if (missing.length) {
      msg.textContent = missing.length > 1 ? 'Add your name and a message.' : missing[0] === 'name' ? 'Add your name.' : 'Write your message.';
      contact.elements.namedItem(missing[0]).focus();
      return;
    }
    msg.textContent = 'Opening your email app. Nothing is sent until you press send there.';
    const subject = String(f.get('subject') || '').trim() || 'Message from ' + String(f.get('name') || 'a customer');
    location.href = 'mailto:' + encodeURIComponent(contact.getAttribute('data-to')) + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body + '\n\n' + String(f.get('name') || ''));
  });

  // ---------------------------------------------------------------- shop: search / sort / price / client pagination
  const shop = $('[data-shop]');
  if (shop) {
    const cat = shop.getAttribute('data-cat') || '';
    const G = () => $('#product-grid');
    const P = () => $('#pager');
    const countEl = $('#result-count');
    const none = $('#no-results');
    const qEl = $('#shop-search');
    const sortEl = $('#shop-sort');
    const minEl = $('#price-min');
    const maxEl = $('#price-max');
    const serverGrid = G().cloneNode(true);
    const serverPager = P().cloneNode(true);
    const serverCount = countEl.textContent;
    const pageSize = SD.config.pageSize;
    const params = new URLSearchParams(location.search);
    const state: any = { q: (params.get('q') || '').slice(0, 80), sort: params.get('sort') || 'newest', min: params.get('min') || '', max: params.get('max') || '', page: Number(params.get('page')) || 1 };
    let enhanced = false;

    const isDefault = () => !state.q && state.sort === 'newest' && !state.min && !state.max && state.page === 1;
    const sync = () => {
      const p = new URLSearchParams();
      if (state.q) p.set('q', state.q);
      if (state.sort !== 'newest') p.set('sort', state.sort);
      if (state.min) p.set('min', state.min);
      if (state.max) p.set('max', state.max);
      if (state.page > 1) p.set('page', String(state.page));
      history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : ''));
    };

    // Mirrors components.tsx ProductCard (keep the two in sync).
    function card(p: any): any {
      const off = p.d ? Math.round((1 - Number(p.d) / Number(p.p)) * 100) : 0;
      const media = h('a', { class: 'card-media', href: href('/product/' + p.s + '/'), 'aria-label': p.n, tabindex: -1 },
        p.m ? h('img', { src: p.m, alt: p.a || p.n, width: 640, height: 800, loading: 'lazy', decoding: 'async' }) : placeholder(p.n),
        h('span', { class: 'badges' }, off ? h('span', { class: 'badge sale', text: '−' + off + '%' }) : null, p.st === 'out' ? h('span', { class: 'badge out', text: cfg.enquire ? 'Not available' : 'Sold out' }) : p.st === 'low' && !cfg.enquire ? h('span', { class: 'badge low', text: 'Low stock' }) : null));
      const price = p.d
        ? h('p', { class: 'price' }, h('strong', { text: money(Number(p.d)) }), ' ', h('s', { text: money(Number(p.p)) }))
        : h('p', { class: 'price' }, h('strong', { text: money(Number(p.p)) }));
      return h('article', { class: 'card', 'data-product': p.i }, media,
        h('div', { class: 'card-body' }, p.c ? h('a', { class: 'card-cat', href: href('/category/' + p.cs + '/'), text: p.c }) : null,
          h('h3', { class: 'card-title' }, h('a', { href: href('/product/' + p.s + '/'), text: p.n })), price,
          cfg.enquire
            ? h('a', { class: 'btn sm full', href: href('/contact/?about=' + encodeURIComponent(p.n)), 'aria-label': cfg.enquire + ': ' + p.n, text: cfg.enquire })
            : h('button', { class: 'btn sm full', type: 'button', 'data-add': p.i, disabled: p.st === 'out', text: p.st === 'out' ? 'Sold out' : cfg.add || 'Add to cart' })));
    }

    function render(all: any[]) {
      let list = all.filter((p) => !cat || p.cs === cat);
      const q = state.q.toLowerCase();
      if (q) list = list.filter((p) => (p.n + ' ' + (p.c || '') + ' ' + (p.k || '')).toLowerCase().indexOf(q) !== -1);
      const lo = parseFloat(state.min), hi = parseFloat(state.max);
      if (isFinite(lo)) list = list.filter((p) => unit(p) >= lo);
      if (isFinite(hi)) list = list.filter((p) => unit(p) <= hi);
      const sorters: any = {
        newest: (a: any, b: any) => (a.t < b.t ? 1 : -1),
        'price-asc': (a: any, b: any) => unit(a) - unit(b),
        'price-desc': (a: any, b: any) => unit(b) - unit(a),
        name: (a: any, b: any) => a.n.localeCompare(b.n),
      };
      list.sort(sorters[state.sort] || sorters.newest);
      const pg = SD.paginate(list, state.page, pageSize, SD.config.maxPageSize);
      state.page = pg.page;

      const fresh = h('div', { class: 'grid', id: 'product-grid' });
      pg.items.forEach((p: any) => fresh.appendChild(card(p)));
      G().replaceWith(fresh);
      none.hidden = list.length > 0;
      countEl.textContent = list.length ? 'Showing ' + ((pg.page - 1) * pg.pageSize + 1) + '–' + Math.min(list.length, pg.page * pg.pageSize) + ' of ' + list.length : 'No products';

      const nav = h('nav', { class: 'pager', id: 'pager', 'aria-label': 'Pagination' });
      if (pg.totalPages > 1) {
        const btn = (label: string, n: number, cls: string, aria?: string) =>
          h('button', { type: 'button', class: 'pg ' + cls, text: label, 'aria-label': aria, 'aria-current': n === pg.page ? 'page' : null, disabled: cls === 'off', onclick: () => { state.page = n; run(); window.scrollTo({ top: shop.offsetTop - 80, behavior: 'smooth' }); } });
        nav.appendChild(btn('‹', pg.page - 1, pg.hasPrev ? '' : 'off', 'Previous page'));
        SD.pageNumbers(pg.page, pg.totalPages).forEach((n: any) => nav.appendChild(n === '…' ? h('span', { class: 'pg gap', text: '…' }) : btn(String(n), n, n === pg.page ? 'on' : '')));
        nav.appendChild(btn('›', pg.page + 1, pg.hasNext ? '' : 'off', 'Next page'));
      } else nav.hidden = true;
      P().replaceWith(nav);
    }

    function run() {
      sync();
      if (isDefault()) {
        if (enhanced) {
          G().replaceWith(serverGrid.cloneNode(true));
          P().replaceWith(serverPager.cloneNode(true));
          countEl.textContent = serverCount;
          none.hidden = true;
          enhanced = false;
        }
        return;
      }
      enhanced = true;
      loadCatalog().then(render).catch(() => { countEl.textContent = 'Could not load products. Please refresh.'; });
    }

    qEl.value = state.q; sortEl.value = state.sort; minEl.value = state.min; maxEl.value = state.max;
    qEl.addEventListener('input', SD.debounce(() => { state.q = qEl.value.trim().slice(0, 80); state.page = 1; run(); }, 200));
    sortEl.addEventListener('change', () => { state.sort = sortEl.value; state.page = 1; run(); });
    const onPrice = SD.debounce(() => { state.min = minEl.value.replace(/[^\d.]/g, ''); state.max = maxEl.value.replace(/[^\d.]/g, ''); state.page = 1; run(); }, 250);
    minEl.addEventListener('input', onPrice);
    maxEl.addEventListener('input', onPrice);
    document.addEventListener('click', (e: any) => {
      if (e.target.closest && e.target.closest('[data-reset]')) {
        state.q = ''; state.min = ''; state.max = ''; state.sort = 'newest'; state.page = 1;
        qEl.value = ''; minEl.value = ''; maxEl.value = ''; sortEl.value = 'newest';
        run();
      }
    });
    if (!isDefault()) run(); // e.g. arriving from the header search with ?q=
  }

  // ---------------------------------------------------------------- gallery lightbox
  $$('[data-lightbox]').forEach((b) => b.addEventListener('click', () => {
    const src = b.getAttribute('data-lightbox');
    const last = document.activeElement as HTMLElement | null;
    const shut = () => { box.remove(); document.removeEventListener('keydown', onKey); if (last) last.focus(); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') shut(); };
    const close = h('button', { type: 'button', class: 'lb-close', 'aria-label': 'Close photo', text: '×' });
    const box = h('div', { class: 'lightbox', role: 'dialog', 'aria-modal': 'true', 'aria-label': b.getAttribute('data-caption') || 'Photo', onclick: (e: any) => { if (e.target === box || e.target === close) shut(); } }, h('img', { src, alt: b.getAttribute('data-caption') || '' }), close);
    document.body.appendChild(box);
    document.addEventListener('keydown', onKey);
    close.focus();
  }));

  // ---------------------------------------------------------------- boot
  badge();
  if ($('[data-cart-page]') || $('#checkout-items') || (drawer && count() > 0)) {
    loadCatalog().then(() => { renderCartPage(); renderCheckoutSummary(); }).catch(() => {
      const e = $('#cart-empty');
      if (e) { e.hidden = false; e.firstElementChild.textContent = 'We could not load your cart. Please refresh the page.'; }
    });
  }
}

/** The complete script asset body. `phIndex` is prepended so server and browser agree on placeholders. */
export const STOREFRONT_JS = `var phIndex=${phIndexSource.toString()};\n(${storefrontClient.toString()})();`;
