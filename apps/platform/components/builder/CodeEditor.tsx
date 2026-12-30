'use client';

/** The CSS code editor: the block's current HTML and CSS, the owner's CSS, and both looks side by side. */
import { usePuck } from '@puckeditor/core';
import { layoutCss, renderBlocks, type BlockData, type BuilderEnv } from '@website-platform/templates/dist/builder/blocks';
import { CODE_LIMIT, scopeCss, selectorList } from '@website-platform/templates/dist/builder/code';
import type { Design } from '@website-platform/templates/dist/builder/design';
import { useContext, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { renderToStaticMarkup } from 'react-dom/server';
import { LibraryContext } from './Gallery';

const markupOf = (block: BlockData, env: BuilderEnv) => renderToStaticMarkup(<>{renderBlocks({ content: [block] }, env)}</>);

/** One tag per line, indented, to be read rather than run. */
function pretty(html: string): string {
  let depth = 0;
  return html
    .replace(/^<h1 class="sr">.*?<\/h1>/, '')
    .replace(/>\s*</g, '>\n<')
    .split('\n')
    .map((line) => {
      if (line.startsWith('</')) depth--;
      const out = '  '.repeat(Math.max(depth, 0)) + line;
      if (/^<(?!\/|img|input|br|hr|path|circle|rect)[^>]*>/.test(line) && !line.includes('</') && !line.endsWith('/>')) depth++;
      return out;
    })
    .join('\n');
}

/** The shop's rules that currently apply to something in this block, written out to read or copy. */
function rulesUsed(markup: string, css: string): string {
  const page = new DOMParser().parseFromString(markup, 'text/html').body;
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(css);
  const used = (selector: string) => {
    if (/^(\*|html|body|:root|::)/.test(selector)) return false;
    try {
      return !!page.querySelector(selector.replace(/::?(before|after|placeholder|hover|focus-visible|focus-within|focus|active|visited)/g, '') || '*');
    } catch {
      return false;
    }
  };
  const write = (rules: CSSRuleList, pad: string): string =>
    Array.from(rules)
      .map((rule) => {
        if (rule instanceof CSSMediaRule) {
          const inner = write(rule.cssRules, `${pad}  `);
          return inner && `${pad}@media ${rule.conditionText} {\n${inner}${pad}}\n`;
        }
        if (!(rule instanceof CSSStyleRule)) return '';
        const selectors = (selectorList(rule.selectorText) ?? []).filter(used);
        if (!selectors.length || !rule.style.cssText) return '';
        const lines = rule.style.cssText.split(/;\s*/).filter(Boolean).map((d) => `${pad}  ${d};\n`).join('');
        return `${pad}${selectors.join(', ')} {\n${lines}${pad}}\n`;
      })
      .join('');
  return write(sheet.cssRules, '');
}

function Look({ title, block, env, css }: { title: string; block: BlockData; env: BuilderEnv; css: string }) {
  const html = `<!doctype html><style>${css}${layoutCss({ content: [block] })}a{pointer-events:none}</style>${markupOf(block, env)}`;
  return (
    <figure>
      <figcaption>{title}</figcaption>
      <span className="code-look"><iframe title={title} sandbox="" srcDoc={html} /></span>
    </figure>
  );
}

function Dialog({ block, initial, onApply, onClose }: { block: BlockData; initial: string; onApply: (code: string) => void; onClose: () => void }) {
  const { env, css } = useContext(LibraryContext)!;
  const [code, setCode] = useState(initial);
  const slow = useDeferredValue(code);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);

  const withCode = (value: string): BlockData => ({ ...block, props: { ...block.props, design: { ...(block.props.design as Design | undefined), code: value } } });
  const markup = useMemo(() => markupOf(block, env), [block, env]);
  const current = useMemo(() => rulesUsed(markup, css), [markup, css]);
  const skipped = scopeCss(slow, '.x').skipped;
  const copy = () => {
    if (code.trim() && !window.confirm('Replace your CSS with the current CSS?')) return;
    setCode(current.slice(0, CODE_LIMIT));
  };

  return (
    <dialog
      ref={dialog}
      className="picture-editor gallery code-editor"
      onClose={(e) => { e.stopPropagation(); onClose(); }}
    >
      <div className="gallery-head">
        <h3>CSS code for this block</h3>
        <button type="button" onClick={onClose}>Close</button>
      </div>
      <div className="code-pair">
        <Look title="Now" block={block} env={env} css={css} />
        <Look title="With your code" block={withCode(slow)} env={env} css={css} />
      </div>
      <div className="code-pair">
        <label>
          Your CSS
          <textarea spellCheck={false} maxLength={CODE_LIMIT} value={code} onChange={(e) => setCode(e.target.value)} placeholder={'h2 {\n  color: #b4641e;\n  letter-spacing: 1px;\n}\n\n@media (max-width: 759px) {\n  h2 { font-size: 1.6rem; }\n}'} />
        </label>
        <label>
          Current CSS (to read or copy)
          <textarea readOnly spellCheck={false} value={current} />
        </label>
      </div>
      <p>Rules only affect this block. Use <code>&amp;</code> for the block itself, for example <code>&amp; {'{ padding: 40px; }'}</code>. Scripts, file links and imports are not allowed.</p>
      {skipped.length > 0 && (
        <div className="err" role="status">
          Being ignored:
          <ul>{skipped.slice(0, 6).map((s, i) => <li key={i}>{s}</li>)}</ul>
        </div>
      )}
      <details>
        <summary>HTML of this block (read only)</summary>
        <textarea readOnly spellCheck={false} aria-label="HTML of this block" value={pretty(markup)} />
      </details>
      <div className="picture-actions">
        <button type="button" onClick={copy}>Copy current CSS into mine</button>
        <button type="button" onClick={() => onApply(code)}>Use my code</button>
        <button type="button" onClick={onClose}>Cancel</button>
      </div>
    </dialog>
  );
}

export function CodeButton({ value, onApply }: { value: string; onApply: (code: string) => void }) {
  const library = useContext(LibraryContext);
  const { selectedItem } = usePuck();
  const [block, setBlock] = useState<BlockData | null>(null);
  if (!library || !selectedItem) return null;
  return (
    <>
      <button type="button" className="split-button" onClick={() => setBlock(library.clean(selectedItem))}>
        {value ? 'Edit your CSS code' : 'Edit CSS code'}
      </button>
      {block && createPortal(
        <Dialog block={block} initial={value} onClose={() => setBlock(null)} onApply={(code) => { onApply(code.trim()); setBlock(null); }} />,
        document.body,
      )}
    </>
  );
}
