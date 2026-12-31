'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useDebounced } from '../../lib/debounce';
import { TIERS } from '../../lib/tiers';
import type { Design } from './catalogue';
import { DesignPreview } from './DesignPreview';
import { DesignCard } from './parts';

const PAGE = 12;

/** The gallery: search as you type and filter by group; the address keeps both so it can be shared. */
export function DesignBrowser({ designs, groups }: { designs: Design[]; groups: Array<{ name: string; id: string; count: number }> }) {
  const [text, setText] = useState('');
  const [group, setGroup] = useState('');
  const [tier, setTier] = useState('');
  const [limit, setLimit] = useState(PAGE);
  const [ready, setReady] = useState(false);
  const [preview, setPreview] = useState<{ id: string; name: string } | null>(null);
  const router = useRouter();
  const query = useDebounced(text.trim().toLowerCase());

  useEffect(() => {
    const read = () => {
      const p = new URLSearchParams(location.search);
      setText(p.get('q') ?? '');
      setGroup(p.get('group') ?? '');
      setTier(TIERS.find((t) => t.toLowerCase() === p.get('tier')) ?? '');
    };
    read();
    setReady(true);
    // Links in the header change the address without leaving the page.
    const links = (e: MouseEvent) => (e.target as Element).closest?.('a[href^="/designs?"]') && setTimeout(read, 60);
    addEventListener('click', links);
    addEventListener('popstate', read);
    return () => {
      removeEventListener('click', links);
      removeEventListener('popstate', read);
    };
  }, []);
  useEffect(() => {
    if (!ready) return;
    const p = new URLSearchParams();
    if (query) p.set('q', query);
    if (group) p.set('group', group);
    if (tier) p.set('tier', tier.toLowerCase());
    history.replaceState(history.state, '', p.size ? `/designs?${p}` : '/designs');
    setLimit(PAGE);
  }, [query, group, tier, ready]);

  const name = groups.find((g) => g.id === group)?.name;
  const words = query.split(/\s+/).filter(Boolean);
  const found = designs.filter((d) => (!name || d.group === name) && (!tier || d.tier === tier) && words.every((w) => d.keywords.includes(w)));

  return (
    <div className="mk-wrap mk-browser">
      <div className="mk-filter">
        <input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="What do you sell? Try “sweets” or “gym”" aria-label="Search designs" />
        <div className="mk-chips" role="group" aria-label="Kind of business">
          <button type="button" aria-pressed={!group} onClick={() => setGroup('')}>All <span>{designs.length}</span></button>
          {groups.map((g) => <button type="button" key={g.id} aria-pressed={group === g.id} onClick={() => setGroup(g.id)}>{g.name} <span>{g.count}</span></button>)}
        </div>
        <div className="mk-chips" role="group" aria-label="Normal or luxury">
          <button type="button" aria-pressed={!tier} onClick={() => setTier('')}>Normal and Luxury</button>
          {TIERS.map((t) => <button type="button" key={t} aria-pressed={tier === t} onClick={() => setTier(t)}>{t} <span>{designs.filter((d) => d.tier === t && (!name || d.group === name)).length}</span></button>)}
        </div>
      </div>
      <p className="mk-count" role="status">{found.length} {found.length === 1 ? 'design' : 'designs'}</p>
      <div className="mk-designs" key={`${group}|${tier}|${query}`}>
        {found.slice(0, limit).map((d, i) => <DesignCard key={d.id} {...d} onPreview={setPreview} style={{ animationDelay: `${(i % PAGE) * 45}ms` }} />)}
      </div>
      <DesignPreview design={preview} onClose={() => setPreview(null)} onUse={(id) => router.push(`/create?design=${id}`)} />
      {!found.length && (
        <div className="mk-empty">
          <p>Nothing by that name yet.</p>
          <button type="button" className="mk-btn ghost" onClick={() => { setText(''); setGroup(''); setTier(''); }}>Show every design</button>
        </div>
      )}
      {found.length > limit && <div className="mk-more"><button type="button" className="mk-btn ghost" onClick={() => setLimit(limit + PAGE)}>Show more designs</button></div>}
    </div>
  );
}
