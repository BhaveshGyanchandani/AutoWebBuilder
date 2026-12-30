'use client';

/** The design controls every block has: ready-made looks, colours, gradient, picture, spacing, size, border and CSS. */
import { usePuck } from '@puckeditor/core';
import type { ReactNode } from 'react';
import type { BlockData } from '@website-platform/templates/dist/builder/blocks';
import { safeDeclarations, type Design } from '@website-platform/templates/dist/builder/design';
import type { LookKind } from '@website-platform/templates/dist/builder/looks';
import { LookPicker, type Chosen } from './LookPicker';
import type { TypeSet } from '@website-platform/templates/dist/builder/type';
import { TypeControls } from './TypeControls';
import { CodeButton } from './CodeEditor';
import { ImageField } from './ImageField';

/** One group of settings: what it is, what it changes, and whether anything in it has been changed. */
function Panel({ icon, title, hint, changed, children }: { icon: string; title: string; hint: string; changed: boolean; children: ReactNode }) {
  return (
    <details className="design-panel">
      <summary>
        <i aria-hidden="true">{icon}</i>
        <span><strong>{title}</strong><small>{hint}</small></span>
        {changed && <em>Changed</em>}
      </summary>
      <div className="design-panel-body">{children}</div>
    </details>
  );
}

export function DesignField({ value, onChange, looks }: { value?: Design; onChange: (design: Design) => void; looks: LookKind[] }) {
  const d = value ?? {};
  const set = (key: string, next: unknown) => {
    const copy = { ...d, [key]: next };
    if (next === '' || next === null) delete copy[key];
    onChange(copy);
  };

  const colour = (key: string, label: string) => (
    <label>
      {label}
      <span>
        <input type="color" aria-label={label} value={(d[key] as string) || '#ffffff'} onChange={(e) => set(key, e.target.value)} />{' '}
        <button type="button" disabled={!d[key]} onClick={() => set(key, '')}>Clear</button>
      </span>
    </label>
  );
  const number = (key: string, label: string, max: number) => (
    <label>
      {label}
      <input type="number" min={0} max={max} placeholder="auto" value={(d[key] as number | undefined) ?? ''} onChange={(e) => set(key, e.target.value === '' ? null : Math.min(max, Math.max(0, Number(e.target.value))))} />
    </label>
  );
  const choose = (key: string, label: string, options: Array<[string, string]>) => (
    <label>
      {label}
      <select value={(d[key] as string) ?? ''} onChange={(e) => set(key, e.target.value)}>
        <option value="">Default</option>
        {options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
      </select>
    </label>
  );

  const css = (d.css as string) ?? '';
  const any = (...keys: string[]) => keys.some((key) => (d as Record<string, unknown>)[key] !== undefined && (d as Record<string, unknown>)[key] !== '');
  const skipped = css.split(';').filter((x) => x.trim()).length - safeDeclarations(css).split(';').filter(Boolean).length;

  return (
    <div className="design-field builder-image">
      <h4>Style</h4>
      {looks.length > 0 && (
      <Panel icon="✨" title="Ready-made looks" hint="Pick a finished style" changed={any('looks')}>
          <LookPicker kinds={looks} value={(d.looks as Chosen) ?? {}} onChange={(next) => set('looks', Object.keys(next).length ? next : null)} />
      </Panel>
      )}
      <Panel icon="Aa" title="Fonts and sizes" hint="Headlines, text and buttons" changed={any('type')}>
        <TypeControls value={(d.type as TypeSet) ?? {}} onChange={(next) => set('type', Object.keys(next).length ? next : null)} />
      </Panel>
      <Panel icon="🎨" title="Background" hint="Colour, gradient or photo" changed={any('bg', 'bg2', 'angle', 'image', 'overlay')}>
        {colour('bg', 'Colour')}
        {colour('bg2', 'Gradient to')}
        {number('angle', 'Gradient angle', 360)}
        <ImageField value={d.image as string | undefined} onChange={(url) => set('image', url)} />
        {number('overlay', 'Darken picture %', 90)}
      </Panel>
      <Panel icon="✏️" title="Text colour" hint="Colour and alignment" changed={any('color', 'align')}>
        {colour('color', 'Text colour')}
        {choose('align', 'Alignment', [['left', 'Left'], ['center', 'Centre'], ['right', 'Right']])}
      </Panel>
      <h4>Layout</h4>
      <Panel icon="↔️" title="Size and spacing" hint="Room around and inside" changed={any('padY', 'padX', 'marginY', 'minHeight', 'width')}>
        {number('padY', 'Space inside, top and bottom', 200)}
        {number('padX', 'Space inside, sides', 120)}
        {number('marginY', 'Space outside', 160)}
        {number('minHeight', 'Minimum height', 900)}
        {choose('width', 'Width', [['narrow', 'Narrow'], ['medium', 'Medium'], ['wide', 'Wide']])}
      </Panel>
      <Panel icon="▢" title="Border and shadow" hint="Corners, edges and depth" changed={any('radius', 'borderWidth', 'borderColor', 'shadow')}>
        {number('radius', 'Rounded corners', 80)}
        {number('borderWidth', 'Border thickness', 16)}
        {colour('borderColor', 'Border colour')}
        {choose('shadow', 'Shadow', [['soft', 'Soft'], ['strong', 'Strong']])}
      </Panel>
      <Panel icon="📱" title="Phones and computers" hint="What changes on each screen" changed={any('phonePad', 'phoneText', 'hideOn')}>
        {number('phonePad', 'Space inside on phones', 120)}
        {number('phoneText', 'Text size on phones', 28)}
        {choose('hideOn', 'Hide on', [['phone', 'Phones'], ['desktop', 'Computers']])}
      </Panel>
      <Panel icon="🎬" title="Movement" hint="Animation and hover" changed={any('animate', 'hover')}>
        {choose('animate', 'When the page opens', [['fade', 'Fade in'], ['rise', 'Rise up'], ['zoom', 'Zoom in']])}
        {choose('hover', 'Under the mouse', [['lift', 'Lift buttons, cards and pictures']])}
      </Panel>
      <h4>For experts</h4>
      <Panel icon="{ }" title="CSS code" hint="Write your own styling" changed={any('css', 'code')}>
        <CodeButton value={(d.code as string) ?? ''} onApply={(code) => set('code', code)} />
        <span>Quick CSS</span>
        <textarea aria-label="Custom CSS" rows={4} maxLength={1000} placeholder={'letter-spacing: 1px;\nopacity: 0.9'} value={css} onChange={(e) => set('css', e.target.value)} />
        <p>Write property: value pairs for this block. Selectors and file links are ignored.</p>
        {skipped > 0 && <p className="err">{skipped} line(s) are being ignored.</p>}
      </Panel>
      <button type="button" disabled={!Object.keys(d).length} onClick={() => onChange({})}>Reset this section’s design</button>
    </div>
  );
}

/** Replaces a one-piece section with a section whose parts can be moved and edited on their own. */
export function SplitField({ build }: { build: (props: Record<string, unknown>) => BlockData }) {
  const { appState, dispatch, selectedItem } = usePuck();
  const at = appState.ui.itemSelector;
  return (
    <div className="builder-image split-box">
      <strong>Want to edit each part?</strong>
      <p>Turns this into a section of separate text, buttons and pictures. Undo brings it back.</p>
      <button
        type="button"
        className="split-button"
        disabled={!at || !selectedItem}
        onClick={() => {
          if (!at?.zone || !selectedItem) return;
          const next = build(selectedItem.props);
          // The editor only allows a replacement that keeps the block's ID; its design comes along too.
          const data = { ...next, props: { ...next.props, id: selectedItem.props.id, design: selectedItem.props.design } };
          dispatch({ type: 'replace', destinationIndex: at.index, destinationZone: at.zone, data: data as never });
        }}
      >
        Make every part movable
      </button>
    </div>
  );
}
