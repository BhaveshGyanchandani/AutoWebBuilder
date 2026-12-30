'use client';

/** Colours, fonts, corners and spacing for the whole shop, shown live on the canvas beside it. */
import { FONTS, styleCss, type SiteStyle } from '@website-platform/templates/dist/builder/style';
import { PARTS } from '@website-platform/templates/dist/theme/colours';
import { useState } from 'react';
import { api } from '../../lib/api';
import { LOOKS, type LookKind } from '@website-platform/templates/dist/builder/looks';
import { LookPicker } from './LookPicker';
import { TypeControls } from './TypeControls';
import { errorText } from '../../lib/hooks';

const COLOURS = [['primary', 'Main colour'], ['accent', 'Highlight colour'], ['bg', 'Background'], ['ink', 'Text']] as const;

/** How readable two colours are against each other (WCAG contrast ratio). */
function contrast(a: string, b: string): number {
  const light = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * bl!;
  };
  const [hi, lo] = [light(a), light(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}

/** The design's own colour, read from its stylesheet, to show while the owner has not chosen one. */
function designColour(css: string, key: string): string {
  const value = new RegExp(`--${key}:(#[0-9a-fA-F]{3,6})[;}]`).exec(css)?.[1] ?? '#ffffff';
  return value.length === 4 ? `#${[...value.slice(1)].map((c) => c + c).join('')}` : value;
}

export function StylePanel({ websiteId, value, designCss, onChange, onCancel, onSaved }: {
  websiteId: string;
  value: SiteStyle;
  designCss: string;
  onChange: (style: SiteStyle) => void;
  onCancel: () => void;
  onSaved: (style: SiteStyle) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (key: Exclude<keyof SiteStyle, 'parts' | 'looks' | 'type'>, next: string) => onChange({ ...value, [key]: next });
  const shown = (key: (typeof COLOURS)[number][0]) => value[key] || designColour(designCss, key);

  const warnings = [
    contrast(shown('ink'), shown('bg')) < 4.5 && 'Text will be hard to read on this background.',
    contrast(shown('primary'), '#ffffff') < 4.5 && 'White button text will be hard to read on this main colour.',
  ].filter(Boolean);

  async function save() {
    setBusy(true);
    setError('');
    try {
      onSaved((await api<{ style: SiteStyle }>(`/websites/${websiteId}/layout/style`, { method: 'PUT', body: value })).style);
    } catch (e) {
      setError(errorText(e));
      setBusy(false);
    }
  }

  /** The colour a part shows while it follows the common theme. */
  const common = (token: string) => (token.startsWith('#') ? token : value[token as 'primary'] || designColour(designCss, token));
  const setPart = (name: string, next: { bg?: string; text?: string } | null) => {
    const parts = { ...value.parts };
    if (next) parts[name] = { ...parts[name], ...next };
    else delete parts[name];
    onChange({ ...value, parts });
  };
  const choose = (label: string, key: Exclude<keyof SiteStyle, 'parts' | 'looks' | 'type'>, options: Array<[string, string]>) => (
    <label>
      {label}
      <select value={value[key] ?? ''} onChange={(e) => set(key, e.target.value)}>
        <option value="">Design default</option>
        {options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
      </select>
    </label>
  );
  const fonts = Object.entries(FONTS).map(([key, f]): [string, string] => [key, f.label]);

  return (
    <section className="style-panel" aria-label="Style">
      <h3>Style</h3>
      {COLOURS.map(([key, label]) => (
        <label key={key}>
          {label}
          <span>
            <input type="color" aria-label={label} value={shown(key)} onChange={(e) => set(key, e.target.value)} />{' '}
            <button type="button" disabled={!value[key]} onClick={() => set(key, '')}>Reset</button>
          </span>
        </label>
      ))}
      {warnings.map((w) => <p className="err" key={String(w)}>{w}</p>)}
      {choose('Heading font', 'headingFont', fonts)}
      {choose('Text font', 'bodyFont', fonts)}
      {choose('Corners', 'corners', [['square', 'Square'], ['soft', 'Soft'], ['round', 'Round']])}
      {choose('Spacing', 'spacing', [['compact', 'Compact'], ['roomy', 'Roomy']])}
      <h4>Fonts and sizes</h4>
      <TypeControls value={value.type ?? {}} onChange={(type) => onChange({ ...value, type })} />
      <h4>Ready-made looks</h4>
      <LookPicker kinds={Object.keys(LOOKS) as LookKind[]} value={value.looks ?? {}} onChange={(looks) => onChange({ ...value, looks })} css={`${designCss}${styleCss({ ...value, looks: {} })}`} />
      <p className="muted">Header and footer looks show in Preview.</p>
      <details>
        <summary>Colours for separate parts</summary>
        <p>Each part follows the colours above until you give it its own.</p>
        {Object.entries(PARTS).map(([name, part]) => {
          const own = value.parts?.[name];
          return (
            <div className="part-row" key={name}>
              <label>
                {part.label}
                <select aria-label={`${part.label}: colour source`} value={own ? 'own' : 'common'} onChange={(e) => setPart(name, e.target.value === 'own' ? { bg: common(part.background), text: common(part.text) } : null)}>
                  <option value="common">Common</option>
                  <option value="own">Own colour</option>
                </select>
              </label>
              {own && (
                <div className="builder-row">
                  <label>Background<input type="color" aria-label={`${part.label} background`} value={own.bg || common(part.background)} onChange={(e) => setPart(name, { bg: e.target.value })} /></label>
                  <label>Text<input type="color" aria-label={`${part.label} text`} value={own.text || common(part.text)} onChange={(e) => setPart(name, { text: e.target.value })} /></label>
                </div>
              )}
            </div>
          );
        })}
      </details>
      {error && <p className="err" role="alert">{error}</p>}
      <div className="builder-row">
        <button type="button" onClick={() => onChange({})}>Design defaults</button>
        <button type="button" onClick={onCancel} disabled={busy}>Cancel</button>
        <button type="button" className="primary" onClick={() => void save()} disabled={busy}>{busy ? 'Saving…' : 'Save style'}</button>
      </div>
    </section>
  );
}
