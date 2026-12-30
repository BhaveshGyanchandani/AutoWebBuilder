'use client';

import { useEffect, useState } from 'react';

const STEPS = [
  { title: 'Choose your kind of business', text: 'Say what you run. You only see designs made for it, each with a live demo.' },
  { title: 'Name it', text: 'The design fills in with your business name, ready for your own words.' },
  { title: 'Add what you sell', text: 'Products one at a time, or all together from a spreadsheet.' },
  { title: 'Arrange your pages', text: 'Drag sections where you want them and pick colours, fonts and looks.' },
  { title: 'Preview, then publish', text: 'Check it privately first. Later changes go live when you publish again.' },
];

/** A small drawing of the screen for each step. */
function Screen({ step }: { step: number }) {
  if (step === 0) return <div className="ui-grid">{['Bakery', 'Clinic', 'Clothing', 'Gym', 'Florist', 'Hotel'].map((k, i) => <b key={k} className={i === 1 ? 'on' : ''}>{k}</b>)}</div>;
  if (step === 1) return <div className="ui-form"><span>Business name</span><div className="ui-input"><em>Banyan Family Clinic</em></div><div className="ui-button">Create my site</div></div>;
  if (step === 2) return <div className="ui-rows">{['Country sourdough|₹220', 'Butter croissant|₹120', 'Fruit tart|₹380', 'Cinnamon bun|₹140'].map((r) => { const [n, p] = r.split('|'); return <div key={n}><i /><span>{n}</span><b>{p}</b></div>; })}</div>;
  if (step === 3) return <div className="ui-blocks"><div className="hero">Hero</div><div className="move">Gallery ⠿</div><div>Products</div><div>Reviews</div></div>;
  return <div className="ui-live"><div className="ui-tick">✓</div><strong>Published</strong><span>yourshop, ready to share</span></div>;
}

export function HowTo() {
  const [at, setAt] = useState(0);
  const [auto, setAuto] = useState(true);
  useEffect(() => {
    if (!auto || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setAt((i) => (i + 1) % STEPS.length), 4200);
    return () => clearInterval(t);
  }, [auto]);

  return (
    <div className="mk-howto" data-reveal onPointerEnter={() => setAuto(false)} onFocus={() => setAuto(false)}>
      <ol>
        {STEPS.map((s, i) => (
          <li key={s.title} className={i === at ? 'on' : ''}>
            <button type="button" aria-pressed={i === at} onClick={() => { setAuto(false); setAt(i); }}><span>{i + 1}</span><strong>{s.title}</strong></button>
            <p>{s.text}</p>
          </li>
        ))}
      </ol>
      <div className="mk-screen" aria-hidden="true">
        <div className="mk-frame-bar"><i /><i /><i /></div>
        <div className="mk-screen-body" key={at}><Screen step={at} /></div>
      </div>
    </div>
  );
}
