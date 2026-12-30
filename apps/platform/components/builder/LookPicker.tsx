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
  section: '<section class="b-section pad-large"><div class="wrap al-center"><h3>Your section</h3></div></section>',
  header: '<header class="site-header"><div class="wrap bar"><a class="brand">My Shop</a><nav class="nav"><a>Home</a><a>Shop</a></nav></div></header>',
  footer: '<footer class="site-footer"><div class="wrap"><p>My Shop · Contact · About</p></div></footer>',
};

function Sample({ kind, look, css }: { kind: LookKind; look: string; css: string }) {
  const own = look ? LOOKS[kind][look]!.css(kind === 'section' ? '.d-s ' : '') : '';
  const body = kind === 'section' ? `<div class="d-s">${SAMPLES[kind]}</div>` : SAMPLES[kind];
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
