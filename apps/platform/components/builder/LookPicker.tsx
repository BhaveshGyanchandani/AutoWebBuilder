'use client';

/** Choose a ready-made look, seeing each one drawn in the shop's own colours. */
import { LOOK_NAMES, LOOKS, type LookKind } from '@website-platform/templates/dist/builder/looks';
import { useContext, useState } from 'react';
import { LibraryContext } from './Gallery';

export type Chosen = Partial<Record<LookKind, string>>;

const PICTURE = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='200'%3E%3Crect width='300' height='200' fill='%23d9a066'/%3E%3Ccircle cx='215' cy='65' r='30' fill='%23fff3d6'/%3E%3Cpath d='M0 200l95-110 60 62 45-40 100 88z' fill='%238a4b24'/%3E%3C/svg%3E";

const SAMPLES: Record<LookKind, string> = {
  button: '<div class="wrap al-center"><a class="btn lg">Order now</a></div>',
  heading: '<div class="wrap al-center"><h2>Good things</h2></div>',
  card: '<div class="wrap"><div class="benefit"><h3>Made today</h3><p>Fresh every morning.</p></div></div>',
  image: `<div class="wrap al-center"><img class="b-img" style="max-width:200px" src="${PICTURE}" alt=""></div>`,
  text: '<div class="wrap"><p class="b-text">Made by hand in small batches, and ready when you are. Come and see us.</p></div>',
  label: '<div class="wrap al-center"><p class="eyebrow">New this week</p></div>',
  product: '<div class="wrap"><div class="grid"><article class="card"><div class="card-media"><img src="PICTURE" alt="" style="width:100%;height:80px;object-fit:cover"></div><h3>Honey loaf</h3></article><article class="card"><div class="card-media"><img src="PICTURE" alt="" style="width:100%;height:80px;object-fit:cover"></div><h3>Rye loaf</h3></article></div></div>',
  category: '<div class="wrap"><div class="cat-grid" style="grid-template-columns:1fr 1fr"><a class="cat-tile ph-1" style="min-height:110px"><img src="PICTURE" alt=""></a><a class="cat-tile ph-2" style="min-height:110px"><img src="PICTURE" alt=""></a></div></div>',
  gallery: '<div class="wrap"><div class="b-collage n3 gap-small shape-square" style="grid-template-columns:repeat(3,1fr)"><img src="PICTURE" alt=""><img src="PICTURE" alt=""><img src="PICTURE" alt=""></div></div>',
  review: '<div class="wrap"><div class="quote-grid"><figure class="quote"><blockquote>Lovely every time.</blockquote><figcaption><strong>Asha</strong></figcaption></figure></div></div>',
  price: '<div class="wrap"><div class="b-plans" style="grid-template-columns:1fr 1fr;gap:8px"><article style="padding:12px"><h3>Basic</h3><p class="b-price">$20</p></article><article style="padding:12px"><h3>Plus</h3><p class="b-price">$35</p></article></div></div>',
  faq: '<div class="wrap"><div class="b-faq"><details><summary>Do you deliver?</summary><p>Yes.</p></details><details><summary>Can I return it?</summary><p>Yes.</p></details></div></div>',
  stat: '<div class="wrap"><ul class="b-stats" style="grid-template-columns:1fr 1fr"><li><strong>12</strong><span>years</span></li><li><strong>4.8</strong><span>rating</span></li></ul></div>',
  steps: '<div class="wrap"><ol class="b-steps" style="grid-template-columns:1fr 1fr;margin:0"><li><h3>Choose</h3></li><li><h3>Collect</h3></li></ol></div>',
  list: '<div class="wrap"><ul class="b-rows"><li><strong>Monday</strong><span>9 to 6</span></li><li><strong>Tuesday</strong><span>9 to 6</span></li><li><strong>Sunday</strong><span>Closed</span></li></ul></div>',
  team: '<div class="wrap"><div class="b-team" style="grid-template-columns:1fr 1fr"><figure><span class="b-initial" style="width:80px;height:80px">A</span><figcaption><strong>Asha</strong></figcaption></figure><figure><span class="b-initial" style="width:80px;height:80px">R</span><figcaption><strong>Ravi</strong></figcaption></figure></div></div>',
  marquee: '<div class="b-marquee"><div><ul><li>Fresh</li><li>Local</li><li>Handmade</li></ul></div></div>',
  divider: '<div class="wrap"><hr class="b-rule"></div>',
  form: '<div class="wrap"><input placeholder="Your name" style="width:100%;margin-bottom:8px"><input placeholder="Email" style="width:100%"></div>',
  section: '<section class="b-section pad-large"><div class="wrap al-center"><h3>Your section</h3></div></section>',
  header: '<header class="site-header"><div class="wrap bar"><a class="brand">My Shop</a><nav class="nav"><a>Home</a><a>Shop</a></nav></div></header>',
  footer: '<footer class="site-footer"><div class="wrap"><p>My Shop · Contact · About</p></div></footer>',
};

export function Sample({ kind, look, css }: { kind: LookKind; look: string; css: string }) {
  const own = look ? LOOKS[kind][look]!.css(kind === 'section' ? '.d-s ' : '') : '';
  const sample = SAMPLES[kind].split('PICTURE"').join(`${PICTURE}"`);
  const body = kind === 'section' ? `<div class="d-s">${sample}</div>` : sample;
  // The samples are phone-narrow; the header one must still show its menu.
  const menu = kind === 'header' ? '.site-header .nav{display:flex;flex-direction:row;position:static;padding:0;background:none;box-shadow:none;border:0}.site-header .menu-btn{display:none}' : '';
  const html = `<!doctype html><style>${css}${menu}${own}body{margin:0;overflow:hidden;display:grid;align-content:center;min-height:100vh}.wrap{padding-block:8px}</style>${body}`;
  return <span className="look-sample"><iframe title="" tabIndex={-1} sandbox="" loading="lazy" srcDoc={html} /></span>;
}

export function LookPicker({ kinds, value, onChange, css }: { kinds: LookKind[]; value: Chosen; onChange: (next: Chosen) => void; css?: string }) {
  const library = useContext(LibraryContext);
  const [open, setOpen] = useState<LookKind | null>(null);
  if (!library) return null;

  const choose = (kind: LookKind, key: string) => {
    const next = { ...value, [kind]: key };
    if (!key) delete next[kind];
    onChange(next);
  };

  return (
    <div className="look-picker">
      {kinds.map((kind) => (
        <div key={kind}>
          <button type="button" className="look-kind" aria-expanded={open === kind} onClick={() => setOpen(open === kind ? null : kind)}>
            <span>{open === kind ? '▾' : '▸'} {LOOK_NAMES[kind]}</span>
            <small>{value[kind] ? LOOKS[kind][value[kind]!]?.label : 'Shop default'}</small>
          </button>
          {open === kind && (
            <div className="look-grid">
              {[['', 'Default'] as const, ...Object.entries(LOOKS[kind]).map(([key, l]) => [key, l.label] as const)].map(([key, label]) => (
                <button key={key} type="button" aria-pressed={(value[kind] ?? '') === key} onClick={() => choose(kind, key)}>
                  <Sample kind={kind} look={key} css={css ?? library.css} />
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
