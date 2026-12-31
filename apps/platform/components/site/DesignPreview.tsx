'use client';

import { useEffect, useRef, useState } from 'react';

type Page = { href: string; label: string };

/** The pages a demo offers, read from its own menu, plus one product or service page. */
function pagesOf(doc: Document, id: string): Page[] {
  const root = `/demos/${id}`;
  const found = new Map<string, string>([[root, 'Home']]);
  const links = [...doc.querySelectorAll<HTMLAnchorElement>('a[href]')];
  const clean = (a: HTMLAnchorElement) => (a.getAttribute('href') ?? '').split(/[?#]/)[0]!.replace(/\/+$/, '');
  for (const a of links.filter((l) => l.closest('header, nav'))) {
    const href = clean(a);
    const label = a.textContent?.trim() ?? '';
    if (href.startsWith(`${root}/`) && !/\/(cart|checkout|category)(\/|$)/.test(href) && label && label.length < 24 && !found.has(href)) found.set(href, label);
  }
  const item = links.map(clean).find((h) => new RegExp(`^${root}/(product|service)/[^/]+$`).test(h));
  if (item && !found.has(item)) found.set(item, 'Item page');
  return [...found].map(([href, label]) => ({ href, label })).slice(0, 8);
}

/** A design opened large: every page of its demo, on a computer or a phone. */
export function DesignPreview({ design, onClose, onUse }: { design: { id: string; name: string } | null; onClose(): void; onUse(id: string): void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [pages, setPages] = useState<Page[]>([]);
  const [at, setAt] = useState('');
  const [device, setDevice] = useState<'desktop' | 'phone'>('desktop');
  const [box, setBox] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const d = ref.current!;
    if (design && !d.open) d.showModal();
    if (!design && d.open) d.close();
    setPages([]);
    setAt(design ? `/demos/${design.id}` : '');
    if (design) setDevice(matchMedia('(max-width: 700px)').matches ? 'phone' : 'desktop');
  }, [design]);
  useEffect(() => {
    const seen = new ResizeObserver(([e]) => setBox({ w: e!.contentRect.width, h: e!.contentRect.height }));
    seen.observe(stage.current!);
    return () => seen.disconnect();
  }, []);

  const width = device === 'phone' ? 390 : 1280;
  const scale = box.w ? Math.min(1, box.w / width) : 1;

  return (
    <dialog ref={ref} className="mk-preview" aria-label={design ? `Preview of ${design.name}` : 'Preview'} onClose={onClose}>
      <div className="mk-preview-bar">
        <strong>{design?.name}</strong>
        <div className="mk-toggle" role="group" aria-label="Preview size">
          <button type="button" aria-pressed={device === 'desktop'} onClick={() => setDevice('desktop')}>Computer</button>
          <button type="button" aria-pressed={device === 'phone'} onClick={() => setDevice('phone')}>Phone</button>
        </div>
        <button type="button" className="mk-btn small" onClick={() => design && onUse(design.id)}>Use this design</button>
        <button type="button" className="mk-btn small ghost" onClick={onClose}>Close</button>
      </div>
      <div className="mk-preview-pages" role="group" aria-label="Pages">
        {pages.map((p) => <button type="button" key={p.href} aria-pressed={at === p.href} onClick={() => setAt(p.href)}>{p.label}</button>)}
      </div>
      <div className="mk-preview-stage" ref={stage}>
        {design && (
          <div style={{ width: width * scale, height: box.h }}>
            <iframe
              // A fresh frame for each page, so that looking round does not fill the browser's history.
              key={`${at}|${device}`}
              src={at || undefined}
              title={`${design.name} page preview`}
              sandbox="allow-same-origin"
              style={{ width, height: box.h / scale, transform: `scale(${scale})` }}
              onLoad={(e) => {
                const doc = e.currentTarget.contentDocument;
                if (!doc) return;
                if (!pages.length) setPages(pagesOf(doc, design.id));
                // Links inside the preview move the chosen page tab with them.
                doc.addEventListener('click', (ev) => {
                  const href = (ev.target as Element).closest?.('a[href]')?.getAttribute('href')?.split(/[?#]/)[0]?.replace(/\/+$/, '');
                  if (!href) return;
                  ev.preventDefault();
                  if (href === `/demos/${design.id}` || href.startsWith(`/demos/${design.id}/`)) setAt(href);
                });
              }}
            />
          </div>
        )}
      </div>
    </dialog>
  );
}
