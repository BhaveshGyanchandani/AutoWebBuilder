/**
 * The owner's typography: font, size, weight, style, case, letter and line spacing for big headlines,
 * headings, text and buttons. Every value is a key into a fixed list or a number in range, so nothing
 * typed reaches the stylesheet. Browser-safe.
 */

/** System font stacks only: no downloads, no third-party requests. */
export const FONTS: Record<string, { label: string; stack: string }> = {
  classic: { label: 'Classic serif', stack: '"Iowan Old Style","Palatino Linotype",Palatino,"Book Antiqua",Georgia,serif' },
  modern: { label: 'Modern', stack: 'ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif' },
  friendly: { label: 'Friendly rounded', stack: 'ui-rounded,"SF Pro Rounded","Segoe UI Variable Text",Nunito,"Trebuchet MS",sans-serif' },
  elegant: { label: 'Elegant', stack: 'Didot,"Bodoni 72","Bodoni MT",Garamond,"Times New Roman",serif' },
  typewriter: { label: 'Typewriter', stack: '"Cascadia Mono",Consolas,"Courier New",monospace' },
  book: { label: 'Book', stack: 'Cambria,"Hoefler Text",Georgia,serif' },
  clean: { label: 'Clean', stack: '"Helvetica Neue",Helvetica,Arial,sans-serif' },
  humanist: { label: 'Humanist', stack: 'Seravek,"Gill Sans","Gill Sans MT",Calibri,"Trebuchet MS",sans-serif' },
  geometric: { label: 'Geometric', stack: 'Futura,"Century Gothic",Avenir,"Segoe UI",sans-serif' },
  condensed: { label: 'Tall and narrow', stack: '"Avenir Next Condensed","Bahnschrift Condensed","Arial Narrow","Roboto Condensed",sans-serif' },
  poster: { label: 'Poster', stack: 'Impact,Haettenschweiler,"Arial Narrow Bold","Franklin Gothic Bold",sans-serif' },
  hand: { label: 'Handwritten', stack: '"Segoe Print","Bradley Hand","Comic Sans MS",cursive' },
};

export const TYPE_TARGETS = { title: 'Main headline', head: 'Headings', body: 'Text', button: 'Buttons' } as const;
export type TypeTarget = keyof typeof TYPE_TARGETS;

export const TYPE_CHOICES = {
  weight: { label: 'Weight', options: { '300': 'Light', '400': 'Regular', '500': 'Medium', '600': 'Semibold', '700': 'Bold', '900': 'Heaviest' } },
  italic: { label: 'Style', options: { italic: 'Italic', normal: 'Upright' } },
  case: { label: 'Capitals', options: { uppercase: 'ALL CAPITALS', none: 'As typed', capitalize: 'Each Word' } },
  spacing: { label: 'Letter spacing', options: { '-0.03em': 'Tight', '0em': 'Normal', '0.06em': 'Wide', '0.16em': 'Very wide' } },
  line: { label: 'Line spacing', options: { '1': 'Tight', '1.25': 'Snug', '1.6': 'Comfortable', '2': 'Airy' } },
} as const;
export type TypeChoice = keyof typeof TYPE_CHOICES;

export const TYPE_SIZES: Record<TypeTarget, { min: number; max: number }> = {
  title: { min: 24, max: 140 }, head: { min: 16, max: 90 }, body: { min: 12, max: 30 }, button: { min: 11, max: 28 },
};

export type TypeValue = { font?: string; size?: number | null } & Partial<Record<TypeChoice, string>>;
export type TypeSet = Partial<Record<TypeTarget, TypeValue>>;

const SELECTORS: Record<TypeTarget, string[]> = {
  title: ['h1'],
  head: ['h2', 'h3'],
  body: ['p', 'li', 'blockquote', 'summary', 'figcaption', 'dd'],
  button: ['.btn'],
};
const PROPERTY: Record<TypeChoice, string> = { weight: 'font-weight', italic: 'font-style', case: 'text-transform', spacing: 'letter-spacing', line: 'line-height' };
const has = (table: object, key: unknown): key is string => typeof key === 'string' && Object.prototype.hasOwnProperty.call(table, key);

/**
 * CSS for a set of choices. `scope` is '' for the whole shop or '.d-id ' for one block. The `:not(#_)`
 * only raises how strongly the rule applies: it beats the design, and a block beats the whole shop.
 */
export function typeCss(set: unknown, scope = ''): string {
  if (!set || typeof set !== 'object') return '';
  const strength = scope ? ':not(#_):not(#_)' : ':not(#_)';
  return (Object.keys(SELECTORS) as TypeTarget[])
    .map((target) => {
      const value = (set as TypeSet)[target];
      if (!value || typeof value !== 'object') return '';
      const rules: string[] = [];
      if (has(FONTS, value.font)) rules.push(`font-family:${FONTS[value.font]!.stack}`);
      const { min, max } = TYPE_SIZES[target];
      const size = typeof value.size === 'number' && value.size >= min && value.size <= max ? Math.round(value.size) : null;
      // Large headings still fit a phone.
      if (size) rules.push(target === 'title' || target === 'head' ? `font-size:min(${size}px,${Math.max(9, Math.round(size / 8))}vw)` : `font-size:${size}px`);
      for (const key of Object.keys(PROPERTY) as TypeChoice[]) {
        const chosen = value[key];
        if (has(TYPE_CHOICES[key].options, chosen)) rules.push(`${PROPERTY[key]}:${chosen}`);
      }
      if (!rules.length) return '';
      // Inside one block the block's own element may itself be the heading or text.
      const list = scope ? SELECTORS[target] : target === 'body' ? SELECTORS[target].map((s) => `main ${s}`) : SELECTORS[target];
      return `${list.map((s) => `${scope}${s}${strength}`).join(',')}{${rules.join(';')}}`;
    })
    .join('');
}
