'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useDebounced } from '../../lib/debounce';
import type { Design } from './catalogue';

const PAGES = [
  ['/designs', 'All designs', 'templates gallery demo'],
  ['/how-it-works', 'How to use it', 'guide steps start help'],
  ['/features', 'Features', 'editor products orders publish'],
  ['/faq', 'Questions', 'faq price payment help'],
  ['/enquire', 'Contact us', 'enquiry message support'],
] as const;

/** Search over every design and page. Opens from the header, or with Ctrl/Cmd + K. */
export function SearchDialog({ designs, open, onClose }: { designs: Design[]; open: boolean; onClose(): void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [text, setText] = useState('');
  const query = useDebounced(text.trim().toLowerCase());
  const waiting = text.trim().toLowerCase() !== query;

  useEffect(() => {
    const d = ref.current!;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const words = query.split(/\s+/).filter(Boolean);
  const hit = (hay: string) => words.every((w) => hay.includes(w));
  const found = useMemo(() => (words.length ? designs.filter((d) => hit(d.keywords)) : designs).slice(0, 6), [designs, query]); // eslint-disable-line react-hooks/exhaustive-deps
  const pages = PAGES.filter(([, label, more]) => hit(`${label} ${more}`.toLowerCase()));

  return (
    <dialog ref={ref} className="mk-search" aria-label="Search" onClose={onClose} onClick={(e) => e.target === ref.current && onClose()}>
      <div className="mk-search-bar">
        <input type="search" autoFocus value={text} onChange={(e) => setText(e.target.value)} placeholder="Search: bakery, clinic, shoes…" aria-label="Search designs and pages" />
        <button type="button" onClick={onClose}>Esc</button>
      </div>
      <p className="mk-sr" role="status">{waiting ? '' : `${found.length + pages.length} results`}</p>
      <div className={`mk-search-results${waiting ? ' waiting' : ''}`}>
        {found.length > 0 && <p className="mk-tag">{words.length ? 'Designs' : 'Popular designs'}</p>}
        {found.map((d) => (
          <div className="mk-result" key={d.id}>
            <Link href={`/designs?q=${encodeURIComponent(d.name)}`} onClick={onClose}><strong>{d.name}</strong><span>{d.kind}</span></Link>
            <a href={`/demos/${d.id}`} target="_blank" rel="noreferrer">Demo<span className="mk-sr"> of {d.name}</span></a>
          </div>
        ))}
        {pages.length > 0 && <p className="mk-tag">Pages</p>}
        {pages.map(([href, label]) => <div className="mk-result" key={href}><Link href={href} onClick={onClose}><strong>{label}</strong></Link></div>)}
        {!found.length && !pages.length && <p className="mk-empty">Nothing matches “{query}”. Try the kind of business you run.</p>}
      </div>
    </dialog>
  );
}
