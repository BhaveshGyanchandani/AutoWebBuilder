'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { Design } from './catalogue';
import { Frame } from './parts';

/** One design large, a list to switch between them, and a computer/phone switch. */
export function Showcase({ designs }: { designs: Design[] }) {
  const [at, setAt] = useState(0);
  const [device, setDevice] = useState<'desktop' | 'phone'>('desktop');
  const d = designs[at]!;
  return (
    <div className="mk-show" data-reveal>
      <ul className="mk-show-list">
        {designs.map((x, i) => (
          <li key={x.id}><button type="button" aria-pressed={i === at} onClick={() => setAt(i)}><strong>{x.name}</strong><span>{x.kind}</span></button></li>
        ))}
      </ul>
      <div className="mk-show-stage">
        <div className="mk-toggle" role="group" aria-label="Preview size">
          <button type="button" aria-pressed={device === 'desktop'} onClick={() => setDevice('desktop')}>Computer</button>
          <button type="button" aria-pressed={device === 'phone'} onClick={() => setDevice('phone')}>Phone</button>
        </div>
        <div className="mk-show-frame" key={`${d.id}-${device}`}><Frame id={d.id} title={`${d.name} preview`} device={device} /></div>
        <p>{d.description}</p>
        <div className="mk-actions">
          <a className="mk-btn ghost" href={`/demos/${d.id}`} target="_blank" rel="noreferrer">Open {d.name}</a>
          <Link className="mk-btn" href={`/create?design=${d.id}`}>Use this design</Link>
        </div>
      </div>
    </div>
  );
}
