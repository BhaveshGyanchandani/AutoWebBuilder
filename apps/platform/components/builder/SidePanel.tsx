'use client';

/**
 * The left panel, built around sections: "My page" lists the page top to bottom (choose, move, copy,
 * remove), "Add" shows finished designs as pictures. Clicking is all it takes.
 */
import { usePuck } from '@puckeditor/core';
import type { BlockData } from '@website-platform/templates/dist/builder/blocks';
import { PAGE_TEMPLATES, SECTION_TEMPLATES, withNewIds } from '@website-platform/templates/dist/builder/library';
import { unpair } from '@website-platform/templates/dist/builder/presets';
import { LOOK_NAMES, LOOKS, type LookKind } from '@website-platform/templates/dist/builder/looks';
import { useContext, useMemo, useState } from 'react';
import { EVERY_LOOK, LOOKS_FOR } from './config';
import { Sample, type Chosen } from './LookPicker';
import { LibraryContext, Thumb, uid } from './Gallery';

const ROOT = 'root:default-content';
const WHOLE = 'Whole pages';
const MINE = 'My sections';
const PIECES = 'Single pieces';
const PIECE_TYPES = ['Heading', 'Text', 'TextLead', 'TextQuote', 'TextList', 'Button', 'ButtonPair', 'Image', 'ImageWide', 'ImageCircle', 'Collage', 'CollageBento', 'Section', 'Columns', 'Spacer', 'Divider', 'Products', 'Categories'];

/** The first few words found in a section, so that two of a kind can be told apart. */
function summary(block: BlockData): string {
  const p = block.props as Record<string, unknown>;
  for (const key of ['title', 'text', 'label', 'eyebrow']) if (typeof p[key] === 'string' && p[key]) return p[key] as string;
  for (const value of Object.values(p)) {
    if (!Array.isArray(value)) continue;
    for (const inner of value) {
      const found = (inner as BlockData).type ? summary(inner as BlockData) : String((inner as { title?: unknown }).title ?? '');
      if (found) return found;
    }
  }
  return '';
}

/** A composed section is named after what is in it. */
function kindOf(block: BlockData): string {
  const types: string[] = [];
  const walk = (b: BlockData) => {
    types.push(b.type);
    for (const value of Object.values(b.props)) if (Array.isArray(value)) for (const inner of value) if ((inner as BlockData).type) walk(inner as BlockData);
  };
  walk(block);
  const has = (type: string) => types.includes(type);
  if (has('Products') || has('Categories')) return 'Shop section';
  if (has('Image') && has('Heading')) return 'Words and pictures';
  if (has('Image') || has('Collage')) return 'Pictures';
  if (has('Columns')) return 'Columns';
  if (has('Button')) return 'Invitation';
  return 'Words';
}

/** The kinds of component inside a block: a container offers only what it really holds. */
function partsOf(block: BlockData): LookKind[] {
  const inside = Object.values(block.props).flatMap((v) => (Array.isArray(v) ? (v as BlockData[]).filter((b) => b.type) : []));
  if (!['Section', 'Columns', 'ButtonRow'].includes(block.type)) return LOOKS_FOR[block.type] ?? EVERY_LOOK;
  return [...new Set<LookKind>([...inside.flatMap(partsOf), 'section'])];
}

const canvas = () => document.querySelector<HTMLIFrameElement>('#preview-frame')?.contentDocument;

export function SidePanel() {
  const library = useContext(LibraryContext);
  const { appState, dispatch, config, selectedItem } = usePuck();
  const [tab, setTab] = useState<'page' | 'add' | 'styles'>('page');
  const [part, setPart] = useState<LookKind | null>(null);
  const [group, setGroup] = useState(SECTION_TEMPLATES[0]!.group);
  const [search, setSearch] = useState('');
  const kind = library?.env.kind;

  const designs = useMemo(() => {
    const byKey = new Map(SECTION_TEMPLATES.map((s) => [s.key, s]));
    return [
      ...SECTION_TEMPLATES.map((s) => ({ key: s.key, group: s.group, name: s.name, blocks: [s.build(uid, kind)] })),
      ...PAGE_TEMPLATES.map((p) => ({ key: p.key, group: WHOLE, name: p.name, blocks: p.sections.map((k) => byKey.get(k)!.build(uid, kind)) })),
    ];
  }, [kind]);
  if (!library) return <></>;

  const content = appState.data.content as unknown as BlockData[];
  const selected = appState.ui.itemSelector;
  const chosen = selected && (selected.zone ?? ROOT) === ROOT ? selected.index : -1;
  const label = (type: string) => config.components[type]?.label ?? type;
  const groups = [...new Set(designs.map((d) => d.group)), PIECES, MINE];

  const change = (next: BlockData[]) => dispatch({ type: 'setData', data: { ...appState.data, content: next as never }, recordHistory: true });

  /** Clicks the section on the page as the owner would, which opens its settings. */
  const choose = (id: unknown, wait = 0) =>
    setTimeout(() => {
      const found = canvas()?.querySelector<HTMLElement>(`[data-puck-component="${String(id)}"]`);
      found?.scrollIntoView({ block: 'center' });
      found?.click();
      dispatch({ type: 'setUi', ui: { rightSideBarVisible: true } });
    }, wait);

  /** Below the chosen section, or at the bottom of the page. */
  function insert(blocks: BlockData[], replace = false) {
    const fresh = unpair(blocks, uid).map((b) => withNewIds(b, uid));
    const next = replace ? [] : [...content];
    next.splice(!replace && chosen >= 0 ? chosen + 1 : next.length, 0, ...fresh);
    change(next);
    choose(fresh[0]!.props.id, 450);
  }

  const move = (from: number, by: number) => {
    const next = [...content];
    const [item] = next.splice(from, 1);
    next.splice(from + by, 0, item!);
    change(next);
    choose(item!.props.id, 300);
  };

  // Components: the styles that suit whatever is chosen on the page.
  const item = selectedItem as unknown as BlockData | null;
  const fits = item ? partsOf(item) : [];
  const current = part ?? fits.find((k) => k !== 'section') ?? fits[0] ?? 'button';
  const design = (item?.props.design ?? {}) as { looks?: Chosen };
  const suits = fits.includes(current);

  function style(key: string) {
    if (!item || !selected) return;
    const looks: Chosen = { ...design.looks, [current]: key };
    if (!key) delete looks[current];
    const data = { ...item, props: { ...item.props, design: { ...design, looks } } };
    dispatch({ type: 'replace', destinationIndex: selected.index, destinationZone: selected.zone ?? ROOT, data: data as never });
  }

  const wanted = search.trim().toLowerCase();
  const shown = group === MINE && !wanted
    ? library.saved.map((s) => ({ key: s.id, group: MINE, name: s.name, blocks: [s.block] }))
    : designs.filter((d) => (wanted ? `${d.name} ${d.group}`.toLowerCase().includes(wanted) : d.group === group));

  return (
    <div className="side-panel">
      <div className="side-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'page'} onClick={() => setTab('page')}>My page ({content.length})</button>
        <button type="button" role="tab" aria-selected={tab === 'add'} onClick={() => setTab('add')}>Add new</button>
        <button type="button" role="tab" aria-selected={tab === 'styles'} onClick={() => setTab('styles')}>Components</button>
      </div>

      {tab === 'page' && (
        <>
          <p className="side-hint">Click a section to edit it. Use the arrows to change the order.</p>
          <ol className="side-list">
            {content.map((block, i) => (
              <li key={String(block.props.id)} className={i === chosen ? 'on' : ''}>
                <button type="button" className="side-item" onClick={() => choose(block.props.id)}>
                  <b>{i + 1}</b>
                  <span><strong>{block.type === 'Section' ? kindOf(block) : label(block.type)}</strong><small>{summary(block)}</small></span>
                </button>
                <span className="side-actions">
                  <button type="button" aria-label="Move up" title="Move up" disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
                  <button type="button" aria-label="Move down" title="Move down" disabled={i === content.length - 1} onClick={() => move(i, 1)}>↓</button>
                  <button type="button" aria-label="Make a copy" title="Make a copy" onClick={() => { const next = [...content]; const copy = withNewIds(block, uid); next.splice(i + 1, 0, copy); change(next); choose(copy.props.id, 450); }}>⧉</button>
                  <button type="button" aria-label="Remove" title="Remove (Undo brings it back)" onClick={() => change(content.filter((_, n) => n !== i))}>✕</button>
                </span>
              </li>
            ))}
          </ol>
          {!content.length && <p className="side-hint">This page is empty.</p>}
          <button type="button" className="side-add" onClick={() => setTab('add')}>+ Add a section</button>
        </>
      )}

      {tab === 'styles' && (
        <>
          <div className="side-chips">
            {[...EVERY_LOOK].sort((a, b) => Number(fits.includes(b)) - Number(fits.includes(a))).map((k) => <button key={k} type="button" aria-pressed={k === current} className={fits.includes(k) ? 'fits' : ''} onClick={() => setPart(k)}>{LOOK_NAMES[k]}</button>)}
          </div>
          <p className="side-hint">
            {!item ? 'Click something on your page, then pick a style for it.' : suits ? (current === 'button' && item.props.secondText ? 'This changes both buttons. To style one, first press “Make every part movable” on the right.' : `Styling: ${label(item.type)}. Only what you clicked changes.`) : `${label(item.type)} has no ${LOOK_NAMES[current].toLowerCase()}. Click a part of your page that does.`}
          </p>
          <div className="look-grid">
            {[['', 'Default'] as const, ...Object.entries(LOOKS[current]).map(([key, l]) => [key, l.label] as const)].map(([key, name]) => (
              <button key={key} type="button" disabled={!suits} aria-pressed={suits && (design.looks?.[current] ?? '') === key} onClick={() => style(key)}>
                <Sample kind={current} look={key} css={library.css} />
                {name}
              </button>
            ))}
          </div>
        </>
      )}

      {tab === 'add' && (
        <>
          <input type="search" aria-label="Search designs" placeholder="Search: gallery, price, team…" value={search} onChange={(e) => setSearch(e.target.value)} />
          {!wanted && (
            <div className="side-chips">
              {groups.map((g) => <button key={g} type="button" aria-pressed={g === group} onClick={() => setGroup(g)}>{g}</button>)}
            </div>
          )}
          {group === PIECES && !wanted ? (
            <div className="side-pieces">
              {PIECE_TYPES.map((type) => (
                <button key={type} type="button" onClick={() => insert([{ type, props: { ...config.components[type]?.defaultProps } }])}>{label(type)}</button>
              ))}
            </div>
          ) : (
            <div className="side-cards">
              {shown.map((d) =>
                d.group === WHOLE ? (
                  <div className="side-card" key={d.key}>
                    <Thumb blocks={d.blocks} env={library.env} css={library.css} />
                    <strong>{d.name} · {d.blocks.length} sections</strong>
                    <span className="side-row">
                      <button type="button" onClick={() => { if (!content.length || window.confirm('Replace everything on this page with this design? Undo brings it back.')) insert(d.blocks, true); }}>Use for this page</button>
                      <button type="button" onClick={() => insert(d.blocks)}>Add below</button>
                    </span>
                  </div>
                ) : (
                  <button type="button" className="side-card" key={d.key} aria-label={`Add ${d.name}`} onClick={() => insert(d.blocks)}>
                    <Thumb blocks={d.blocks} env={library.env} css={library.css} />
                    <strong>{d.name}</strong>
                  </button>
                ),
              )}
              {!shown.length && <p className="side-hint">{wanted ? 'Nothing matches that.' : 'Nothing saved yet. Choose a section, then use “Save to My sections” in the right-hand panel.'}</p>}
            </div>
          )}
        </>
      )}
    </div>
  );
}
