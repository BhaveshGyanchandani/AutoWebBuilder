'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import type { Branch } from '../lib/tree';

const ART: Record<string, string> = { bakery: 'bakery', instruments: 'instrument', general: 'general' };

/** The parent website: what we offer, then the two ways in. */
export default function HomePage() {
  const { user } = useAuth();
  const [tree, setTree] = useState<Branch[]>([]);
  useEffect(() => {
    api<Branch[]>('/catalog/tree').then(setTree).catch(() => setTree([]));
  }, []);

  return (
    <main className="site landing">
      <header className="site-nav">
        <strong>Website Platform</strong>
        <Link href={user ? '/dashboard' : '/login'}>{user ? 'My dashboard' : 'Sign in'}</Link>
      </header>
      <section className="site-hero">
        <h1>Your shop, online in minutes.</h1>
        <p>Pick your kind of business, choose a design, make it yours and publish.</p>
        <div className="row center">
          <Link className="btn" href="/create">Create your site</Link>
          <Link className="btn ghost" href="/enquire">Enquire</Link>
        </div>
      </section>
      <ol className="how">
        <li><strong>1. Pick your business</strong><span>Bakery, music instruments or any other shop.</span></li>
        <li><strong>2. Choose a design</strong><span>Each one comes with every page, a cart and checkout.</span></li>
        <li><strong>3. Make it yours</strong><span>Change words, photos and colours, then publish.</span></li>
      </ol>
      <section className="cards branches">
        {tree.map((b) => (
          <article className="card branch" key={b.id}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/scenes/${ART[b.id] ?? 'general'}.svg`} alt="" width={800} height={640} />
            <h3>{b.label}</h3>
            <p className="muted">{b.description}</p>
            <p className="muted small">{b.templates.length} designs: {b.templates.map((t) => t.name).join(' · ')}</p>
            <Link className="btn ghost" href="/create">Start a {b.id === 'general' ? 'shop' : b.label.toLowerCase().replace(/s$/, '') + ' shop'}</Link>
          </article>
        ))}
      </section>
    </main>
  );
}
