'use client';

/** The section gallery and the owner's own saved sections ("My sections"). */
import { usePuck } from '@puckeditor/core';
import { layoutCss, renderBlocks, type BlockData, type BuilderEnv } from '@website-platform/templates/dist/builder/blocks';
import { PAGE_TEMPLATES, SECTION_TEMPLATES, withNewIds } from '@website-platform/templates/dist/builder/library';
import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { renderToStaticMarkup } from 'react-dom/server';

export interface SavedSection {
  id: string;
  name: string;
  block: BlockData;
}

export interface Library {
  env: BuilderEnv;
  css: string;
  saved: SavedSection[];
  /** Replaces the whole list; rejects if the server refuses it. */
  store: (next: SavedSection[]) => Promise<void>;
  /** The selected block in its saved form. */
  clean: (block: unknown) => BlockData;
}

export const LibraryContext = createContext<Library | null>(null);
export const uid = () => Math.random().toString(36).slice(2, 10);
const MINE = 'My sections';
const PAGES = 'Whole pages';
const ROOT = 'root:default-zone';

/** A true miniature of the section, drawn with the shop's own styles. */
export function Thumb({ blocks, env, css }: { blocks: BlockData[]; env: BuilderEnv; css: string }) {
  const html = useMemo(() => {
    const doc = { content: blocks };
    return `<!doctype html><style>${css}${layoutCss(doc)}a{pointer-events:none}body{margin:0;overflow:hidden}</style>${renderToStaticMarkup(<>{renderBlocks(doc, env)}</>)}`;
  }, [blocks, env, css]);
  return <span className="gallery-thumb"><iframe title="" tabIndex={-1} sandbox="" loading="lazy" srcDoc={html} /></span>;
}

export function GalleryButton() {
  const library = useContext(LibraryContext)!;
  const { appState, dispatch } = usePuck();
  const [open, setOpen] = useState(false);
  const [group, setGroup] = useState(SECTION_TEMPLATES[0]!.group);
  const [error, setError] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (open && !dialog.current?.open) dialog.current?.showModal();
  }, [open]);

  const groups = [...new Set(SECTION_TEMPLATES.map((s) => s.group)), PAGES, MINE];
  const designs = useMemo(() => {
    const sections = SECTION_TEMPLATES.map((s) => ({ key: s.key, group: s.group, name: s.name, blocks: [s.build(uid, library.env.kind)] }));
    const pages = PAGE_TEMPLATES.map((p) => ({ key: p.key, group: PAGES, name: p.name, blocks: p.sections.map((k) => SECTION_TEMPLATES.find((s) => s.key === k)!.build(uid, library.env.kind)) }));
    return [...sections, ...pages];
  }, [library.env.kind]);
  const shown = group === MINE ? library.saved.map((s) => ({ key: s.id, group: MINE, name: s.name, blocks: [s.block] })) : designs.filter((d) => d.group === group);

  /** Goes under the selected section, or at the end of the page. Undo takes it away again. */
  function add(blocks: BlockData[]) {
    const content = [...appState.data.content];
    const at = appState.ui.itemSelector;
    const index = at && (at.zone ?? ROOT) === ROOT ? at.index + 1 : content.length;
    content.splice(index, 0, ...blocks.map((block) => withNewIds(block, uid) as never));
    dispatch({ type: 'setData', data: { ...appState.data, content }, recordHistory: true });
    dispatch({ type: 'setUi', ui: { itemSelector: { index, zone: ROOT } } });
    setOpen(false);
  }

  async function forget(id: string) {
    if (!window.confirm('Remove this design from My sections? Pages that already use it keep it.')) return;
    setError('');
    await library.store(library.saved.filter((s) => s.id !== id)).catch(() => setError('It could not be removed. Try again.'));
  }

  return (
    <>
      <button type="button" className="gallery-open" onClick={() => setOpen(true)}>+ Section designs</button>
      {open && createPortal(
        <dialog ref={dialog} className="picture-editor gallery" onClose={() => setOpen(false)}>
          <div className="gallery-head">
            <h3>Section designs</h3>
            <button type="button" onClick={() => setOpen(false)}>Close</button>
          </div>
          <div className="gallery-tabs" role="tablist">
            {groups.map((g) => (
              <button key={g} type="button" role="tab" aria-selected={g === group} onClick={() => setGroup(g)}>
                {g}{g === MINE ? ` (${library.saved.length})` : ''}
              </button>
            ))}
          </div>
          {!shown.length && <p>Nothing here yet. Select any section on your page, then use “Save to My sections” in the right-hand panel.</p>}
          {error && <p className="err" role="alert">{error}</p>}
          <div className="gallery-grid">
            {shown.map((d) => (
              <div className="gallery-card" key={d.key}>
                <button type="button" className="gallery-use" aria-label={`Add ${d.name}`} onClick={() => add(d.blocks)}>
                  <Thumb blocks={d.blocks} env={library.env} css={library.css} />
                  <span>{d.name}</span>
                </button>
                {group === MINE && <button type="button" onClick={() => void forget(d.key)}>Remove</button>}
              </div>
            ))}
          </div>
        </dialog>,
        document.body,
      )}
    </>
  );
}

/** Keeps the selected block, with everything inside it, to use again. */
export function SaveSectionField() {
  const library = useContext(LibraryContext);
  const { selectedItem } = usePuck();
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  if (!library || !selectedItem) return null;

  async function save() {
    setMessage('Saving…');
    try {
      await library!.store([{ id: uid(), name: name.trim(), block: library!.clean(selectedItem) }, ...library!.saved]);
      setName('');
      setMessage('Saved. Find it under “+ Section designs”.');
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'It could not be saved.');
    }
  }

  return (
    <div className="builder-image">
      <span>Use this design again</span>
      <input aria-label="Name for this design" placeholder="Name it, e.g. Festive offer" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />
      <button type="button" disabled={!name.trim() || library.saved.length >= 30} onClick={() => void save()}>Save to My sections</button>
      {library.saved.length >= 30 && <p>You have 30 saved designs. Remove one to save another.</p>}
      {message && <p role="status">{message}</p>}
    </div>
  );
}
