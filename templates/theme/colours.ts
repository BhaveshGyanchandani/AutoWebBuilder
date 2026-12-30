/**
 * THE global colour file for every shop. Browser-safe.
 *
 * COMMON holds the shared colours. PARTS says which colours each part of a shop uses: the name of a
 * common colour (it then follows that colour), or a #rrggbb of its own.
 *
 *   Give a part its own colour:    buttons: { background: '#1d5c4a', ... }
 *   Make it common again:          buttons: { background: 'primary', ... }
 *
 * Each part becomes two CSS variables, --<part>-bg and --<part>-text. A design that wants a different
 * palette overrides COMMON in its own folder; a shop owner overrides either from the Style panel.
 */
export const COMMON = {
  primary: '#23392f',
  accent: '#c8663a',
  bg: '#fbf9f6',
  surface: '#ffffff',
  alt: '#f4efe8',
  ink: '#17140f',
  muted: '#6c665d',
  line: '#e6dfd4',
  dark: '#14110d',
};
export type CommonColour = keyof typeof COMMON;

export interface Part {
  label: string;
  background: CommonColour | `#${string}`;
  text: CommonColour | `#${string}`;
}

export const PARTS = {
  announcement: { label: 'Top message bar', background: 'primary', text: '#ffffff' },
  header: { label: 'Header and menu', background: 'bg', text: 'ink' },
  button: { label: 'Buttons', background: 'primary', text: '#ffffff' },
  banner: { label: 'Offer strip', background: 'primary', text: '#ffffff' },
  footer: { label: 'Footer', background: 'dark', text: '#e9e4dc' },
  // Spare colour sets: choose one as the background of any builder section.
  own1: { label: 'Colour set A', background: 'alt', text: 'ink' },
  own2: { label: 'Colour set B', background: 'accent', text: '#ffffff' },
  own3: { label: 'Colour set C', background: 'dark', text: '#ffffff' },
} satisfies Record<string, Part>;
export type PartName = keyof typeof PARTS;

const value = (colour: string) => (colour.startsWith('#') ? colour : `var(--${colour})`);

/** The variables for every part, plus the classes for the spare sets. */
export function partsCss(parts: Record<string, Part> = PARTS): string {
  const vars = Object.entries(parts).map(([name, p]) => `--${name}-bg:${value(p.background)};--${name}-text:${value(p.text)}`).join(';');
  const sets = Object.keys(parts)
    .filter((name) => name.startsWith('own'))
    .map((n) => `.tone-${n}{background:var(--${n}-bg);color:var(--${n}-text)}.tone-${n} .lead,.tone-${n} .eyebrow{color:inherit;opacity:.85}.tone-${n} .benefit,.tone-${n} .quote,.tone-${n} .card{color:var(--ink)}`)
    .join('');
  return `:root{${vars}}${sets}`;
}
