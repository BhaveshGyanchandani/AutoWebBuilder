/**
 * Pictures for shops that have not uploaded photos yet. Each kind of business has its own eight drawings
 * (art-objects.ts) and its own settings for them: a laid table, a shop window, a hillside, a studio...
 * They fill their whole frame like a photograph would, and take the shop's own two colours. Browser-safe.
 */
import { OBJECTS } from './art-objects';

/** letter -> colour. `p`/`a` follow the brand; the rest are fixed so that things look like themselves. */
const COLOURS: Record<string, string> = {
  p: 'var(--primary)', a: 'var(--accent)', d: 'var(--art-d)', t: 'var(--art-t)', u: 'var(--art-u)',
  c: '#fff6e6', n: '#ffffff', k: '#ccd0d2', j: '#6d7478', w: '#c18f5e', v: '#7d5333', g: '#6d9560', h: '#3f6346',
  s: '#c4704a', y: '#ecb84f', r: '#c94b3c', b: '#5b8fae', q: '#9a5f33', o: '#e09b54', m: '#eda99f',
};
/** The two tints are the brand colours let down with warm white; the dark is the design's own. */
export const artVars = ':root{--art-t:color-mix(in srgb,var(--accent) 34%,#fff4e4);--art-u:color-mix(in srgb,var(--primary) 32%,#fdf6ec);--art-d:color-mix(in srgb,var(--dark) 88%,#ffffff)}';

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
export function mixHex(a: string, b: string, share: number): string {
  const [x, y] = [rgb(a), rgb(b)];
  return `#${x.map((v, i) => Math.round(v * share + y[i]! * (1 - share)).toString(16).padStart(2, '0')).join('')}`;
}

const inline = (svg: string) => svg.replace(/@([a-z])/g, (_m, l: string) => COLOURS[l] ?? COLOURS.p!);

/* ---------------------------------------------------------------- putting drawings into a picture */

const rect = (x: number, y: number, w: number, h: number, f: string, o = 1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="@${f}"${o < 1 ? ` opacity="${o}"` : ''}/>`;
const path = (d: string, f: string, o = 1) => `<path d="${d}" fill="@${f}"${o < 1 ? ` opacity="${o}"` : ''}/>`;
const disc = (x: number, y: number, r: number, f: string, o = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="@${f}"${o < 1 ? ` opacity="${o}"` : ''}/>`;
const line = (d: string, f: string, w: number, o = 1) => `<path d="${d}" fill="none" stroke="@${f}" stroke-width="${w}"${o < 1 ? ` opacity="${o}"` : ''}/>`;
/** Stands a drawing on the point (x, y), with the long shadow of a low sun. */
const put = (name: string, x: number, y: number, s = 1, turn = 0) =>
  `<g transform="translate(${x} ${y})"><path d="M${-70 * s} 0h${140 * s}l${90 * s} ${26 * s}h${-150 * s}z" fill="#000" opacity=".1"/><g transform="scale(${s})${turn ? ` rotate(${turn})` : ''} translate(-100 -190)">${OBJECTS[name] ?? OBJECTS.giftbox}</g></g>`;
/** The same without a shadow, centred on the point: for things seen from above, or on a tile. */
const lay = (name: string, x: number, y: number, s = 1, turn = 0) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${s}) translate(-100 -105)">${OBJECTS[name] ?? OBJECTS.giftbox}</g>`;

type Setting = (o: (i: number) => string) => string;

export const SETTINGS: Record<string, Setting> = {
  /** Things on a table in low evening light. */
  table: (o) => `${rect(0, 0, 800, 640, 't')}${disc(570, 236, 196, 'c', 0.85)}${path('M0 0h250L90 470H0z', 'c', 0.35)}${rect(0, 470, 800, 170, 'p')}${rect(0, 470, 800, 12, 'c', 0.25)}${put(o(1), 196, 548, 1.35)}${put(o(2), 622, 552, 1.45)}${put(o(0), 408, 590, 1.95)}${put(o(3), 736, 602, 0.8)}`,
  /** An arched wall shelf. */
  niche: (o) => `${rect(0, 0, 800, 640, 'u')}${path('M130 640V320C130 150 250 50 400 50s270 100 270 270v320z', 'p')}${path('M160 640V324c0-154 108-244 240-244s240 90 240 244v316z', 't')}${rect(160, 332, 480, 16, 'c')}${rect(160, 348, 480, 10, 'v', 0.35)}${put(o(1), 270, 332, 0.9)}${put(o(2), 408, 332, 1.05)}${put(o(3), 540, 332, 0.86)}${rect(110, 594, 580, 46, 'c')}${put(o(0), 330, 594, 1.2)}${put(o(4), 520, 594, 1.02)}`,
  /** Stepped display plinths. */
  podium: (o) => `${rect(0, 0, 800, 640, 'a')}${disc(400, 330, 280, 't')}${disc(400, 330, 214, 'c', 0.55)}${rect(0, 560, 800, 80, 'p')}${rect(280, 440, 240, 200, 'c')}${rect(420, 440, 100, 200, 'v', 0.14)}${rect(110, 510, 190, 130, 'p')}${rect(500, 490, 200, 150, 'u')}${rect(610, 490, 90, 150, 'v', 0.14)}${put(o(0), 400, 442, 1.7)}${put(o(1), 204, 512, 1.05)}${put(o(2), 604, 492, 1.1)}`,
  /** A wall of coloured tiles. */
  mosaic: (o) => {
    const f = ['t', 'p', 'c', 'a', 'u', 'c', 'a', 't', 'p', 'u', 't', 'y'];
    const shape = ['', 'q', '', 'o', '', 's', '', '', 'q', '', 'o', ''];
    let n = 0;
    return f.map((fill, i) => {
      const [x, y] = [(i % 4) * 200, Math.floor(i / 4) * 214 - 1];
      const k = shape[i];
      const inside = k === 'q' ? path(`M${x} ${y}h200a200 200 0 0 1-200 200z`, 'a') + path(`M${x} ${y}h110a110 110 0 0 1-110 110z`, 'c')
        : k === 'o' ? disc(x + 100, y + 107, 76, 'c') + disc(x + 100, y + 107, 42, i % 2 ? 'p' : 'a')
        : k === 's' ? [0, 1, 2, 3].map((r) => rect(x, y + r * 54, 200, 27, 'p')).join('')
        : lay(o(n++), x + 100, y + 108, 0.84);
      return rect(x, y, 201, 216, fill) + inside;
    }).join('');
  },
  /** Laid out neatly and seen from above. */
  flatlay: (o) => `${rect(0, 0, 800, 640, 'p')}<g transform="rotate(-12 400 320)">${[0, 1, 2, 3, 4, 5, 6, 7, 1].map((i, n) => { const [x, y] = [130 + (n % 3) * 270, 60 + Math.floor(n / 3) * 262]; return rect(x - 118, y - 114, 236, 228, n % 2 ? 'u' : 't') + lay(o(i), x, y, 1.02, n % 2 ? 8 : -6); }).join('')}</g>`,
  /** One thing, very large. */
  single: (o) => `${rect(0, 0, 800, 640, 'u')}${rect(400, 0, 400, 640, 't')}${disc(400, 316, 254, 'p')}${line('M400 24a292 292 0 0 1 0 584', 'a', 10)}${lay(o(0), 400, 322, 2.35)}`,
  /** A sunny sill with a view. */
  window: (o) => `${rect(0, 0, 800, 640, 'c')}${rect(0, 0, 800, 640, 't', 0.6)}${rect(150, 40, 500, 470, 'c')}${rect(168, 58, 464, 434, 'u')}${disc(500, 190, 62, 'c')}${path('M168 380c90-80 150-60 230-20s150-60 234-30v162H168z', 'g')}${path('M168 430c120-50 220-10 300-20s110-30 164-10v92H168z', 'h')}${rect(390, 58, 20, 434, 'c')}${rect(168, 262, 464, 16, 'c')}${path('M60 0h90v560H40z', 'a')}${path('M650 0h90l20 560H650z', 'a')}${path('M112 0h38v560h-24zM700 0h40l20 560h-36z', 'v', 0.16)}${rect(90, 508, 620, 34, 'p')}${rect(0, 542, 800, 98, 'u')}${put(o(0), 300, 512, 1.15)}${put(o(1), 500, 512, 0.95)}`,
  /** A shop front on the street. */
  street: (o) => `${rect(0, 0, 800, 640, 'u')}${rect(60, 60, 680, 520, 'p')}${rect(60, 60, 680, 74, 'd')}${rect(230, 82, 340, 28, 'c', 0.9)}${rect(100, 190, 390, 330, 't')}${path('M100 190h200L170 520h-70z', 'n', 0.4)}${rect(100, 398, 390, 12, 'v')}${put(o(1), 180, 398, 0.86)}${put(o(2), 300, 398, 0.92)}${put(o(3), 414, 398, 0.86)}${put(o(0), 230, 520, 0.6)}${put(o(4), 366, 520, 0.6)}${rect(540, 190, 150, 390, 'd')}${rect(556, 206, 118, 210, 'b', 0.8)}${path('M556 206h60l-60 130z', 'n', 0.4)}${disc(560, 450, 7, 'y')}${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => path(`M${40 + i * 72} 134h72v44a36 22 0 0 1-72 0z`, i % 2 ? 'c' : 'a')).join('')}${rect(0, 580, 800, 60, 'k')}${rect(0, 580, 800, 8, 'j', 0.4)}`,
  /** Morning over hills. */
  hills: (o) => `${rect(0, 0, 800, 640, 't')}${disc(560, 200, 92, 'c')}${disc(560, 200, 130, 'c', 0.35)}${path('M0 330L150 190l110 110 130-150 190 190 90-70 130 90v300H0z', 'u')}${path('M390 150l-60 70 40 12 24-18 30 22 28-24z', 'n', 0.8)}${path('M0 420c140-90 260-60 380-10s280 10 420-50v280H0z', 'g')}${path('M0 510c160-70 300-20 420-10s260-20 380-60v200H0z', 'h')}${line('M420 640c-40-60 60-80 20-130s-60-40-40-80', 'c', 26, 0.9)}${put(o(0), 210, 560, 1.15)}${put(o(1), 640, 580, 1.05)}`,
  /** A field at the end of the day. */
  field: (o) => `${rect(0, 0, 800, 640, 'y', 0.55)}${rect(0, 0, 800, 640, 't', 0.5)}${disc(250, 230, 100, 'c')}${path('M0 330c200-60 500-60 800 0v310H0z', 'g')}${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => path(`M${400 + (i - 4) * 14} 318h8L${(i - 3.2) * 250 + 330} 640h-90z`, 'h')).join('')}${rect(0, 560, 800, 80, 'v')}${put(o(0), 250, 600, 1.5)}${put(o(1), 500, 604, 1.2)}${put(o(2), 688, 600, 0.95)}`,
  /** A modern building in hard light. */
  facade: () => `${rect(0, 0, 800, 640, 'u')}${disc(650, 130, 60, 'c')}${path('M120 640V210h330v430z', 'c')}${path('M450 640V120l220 70v450z', 'p')}${path('M450 120l220 70v60L450 190z', 'n', 0.16)}${rect(70, 180, 420, 36, 'd')}${[0, 1, 2].map((r) => [0, 1, 2].map((c) => rect(154 + c * 98, 250 + r * 104, 70, 72, (r + c) % 2 ? 'b' : 'a') + path(`M${154 + c * 98} ${250 + r * 104}h30l-30 60z`, 'n', 0.35)).join('')).join('')}${[0, 1, 2, 3].map((r) => path(`M490 ${220 + r * 92}l140 34v44L490 ${264 + r * 92}z`, 't')).join('')}${path('M120 640L0 600V560l120 30z', 'v', 0.2)}${path('M0 590h800v50H0z', 'g')}${disc(60, 560, 54, 'h')}${disc(116, 580, 38, 'g')}${disc(742, 566, 50, 'h')}`,
  /** A furnished corner. */
  room: (o) => `${rect(0, 0, 800, 640, 't')}${rect(0, 460, 800, 180, 'w')}${rect(0, 452, 800, 12, 'c')}${path('M0 0h330L190 452H0z', 'n', 0.25)}${rect(300, 70, 150, 190, 'c')}${rect(314, 84, 122, 162, 'p')}${disc(375, 150, 34, 'y')}${path('M314 246c30-50 92-50 122 0z', 'a')}${rect(480, 110, 110, 130, 'c')}${rect(492, 122, 86, 106, 'u')}<ellipse cx="400" cy="566" rx="330" ry="54" fill="@u"/><ellipse cx="400" cy="566" rx="280" ry="42" fill="@c"/>${put(o(0), 380, 560, 1.9)}${put(o(1), 664, 540, 1.7)}${put(o(2), 124, 552, 1.45)}`,
  /** Rooftops and towers. */
  city: () => `${rect(0, 0, 800, 640, 't')}${disc(230, 210, 110, 'c')}${[[20, 300, 90, 'u'], [120, 220, 80, 'u'], [420, 160, 90, 'u'], [560, 250, 110, 'u'], [700, 190, 90, 'u']].map(([x, y, w, f]) => rect(Number(x), Number(y), Number(w), 440, String(f))).join('')}${[[0, 390, 130, 'p'], [150, 310, 120, 'a'], [290, 250, 130, 'p'], [440, 340, 110, 'd'], [570, 290, 120, 'a'], [710, 380, 90, 'p']].map(([x, y, w, f], b) => rect(Number(x), Number(y), Number(w), 400, String(f)) + Array.from({ length: 24 }, (_, i) => { const [cx, cy] = [Number(x) + 14 + (i % 4) * (Number(w) - 24) / 4, Number(y) + 22 + Math.floor(i / 4) * 46]; return rect(Math.round(cx), cy, 14, 22, (i + b) % 5 ? 'c' : 'y', (i * 7 + b) % 3 ? 0.85 : 0.3); }).join('')).join('')}${rect(0, 590, 800, 50, 'h')}`,
  /** Drapes, lights and flowers. */
  stage: (o) => `${rect(0, 0, 800, 640, 'p')}${path('M0 0h800v120C640 210 520 100 400 150S160 210 0 120z', 'a')}${path('M0 0h800v66C650 140 520 50 400 92S150 140 0 66z', 't')}${path('M0 80c60 180 50 360-10 560H130C190 460 170 260 110 60zM800 80c-60 180-50 360 10 560H670c-60-180-40-380 20-580z', 'm')}${path('M60 90c50 180 50 370 10 550h60c60-180 40-380-20-560zM740 90c-50 180-50 370-10 550h-60c-60-180-40-380 20-560z', 'v', 0.16)}${line('M130 190c90 90 180 90 270 0 90 90 180 90 270 0', 'y', 3)}${[170, 214, 262, 310, 356, 444, 490, 538, 586, 630].map((x, i) => disc(x, [224, 246, 256, 246, 222][i % 5]!, 9, 'y') + disc(x, [224, 246, 256, 246, 222][i % 5]!, 18, 'y', 0.25)).join('')}<ellipse cx="400" cy="580" rx="300" ry="50" fill="@t"/>${put(o(0), 400, 582, 1.7)}${put(o(1), 228, 590, 0.95)}${put(o(2), 584, 590, 0.95)}`,
  /** An open road. */
  road: (o) => `${rect(0, 0, 800, 640, 't')}${disc(400, 270, 130, 'y')}${disc(400, 270, 180, 'y', 0.25)}${path('M0 300l130-120 120 110 110-80 130 100 120-140 190 150v320H0z', 'p')}${path('M0 380c130-70 260-50 400-20s280-30 400-10v290H0z', 'g')}${path('M372 352h56l240 288H132z', 'd')}${path('M396 370h8l6 40h-20zM388 440h24l10 60h-44zM374 530h52l18 110h-88z', 'c')}${put(o(0), 190, 560, 1.15)}${put(o(1), 640, 540, 1.1)}`,
  /** A working desk. */
  desk: (o) => `${rect(0, 0, 800, 640, 'c')}${rect(0, 0, 800, 640, 'u', 0.55)}${rect(80, 70, 240, 170, 'n')}${rect(100, 90, 200, 130, 't')}${line('M116 196l46-50 40 26 80-66', 'p', 7)}${rect(360, 60, 120, 150, 'a')}${disc(420, 124, 34, 'c')}${rect(520, 70, 210, 12, 'v')}${put(o(3), 580, 72, 0.44)}${put(o(4), 672, 72, 0.44)}${rect(0, 520, 800, 34, 'w')}${rect(0, 554, 800, 86, 'v')}${put(o(0), 390, 522, 1.55)}${put(o(1), 164, 522, 1.15)}${put(o(2), 640, 522, 1.2)}`,
  /** Playing surface with its markings. */
  court: (o) => `${rect(0, 0, 800, 640, 'p')}${path('M0 0h800v640z', 'n', 0.06)}${line('M40 40h720v560H40zM400 40v560', 'c', 7, 0.75)}${`<circle cx="400" cy="320" r="104" fill="none" stroke="@c" stroke-width="7" opacity=".75"/>`}${line('M40 190h130v260H40M760 190H630v260h130', 'c', 7, 0.75)}${lay(o(0), 270, 300, 1.75, -10)}${lay(o(1), 560, 400, 1.15, 10)}${lay(o(2), 600, 160, 0.9, 14)}`,
};

/* ---------------------------------------------------------------- each kind of business */

export interface ArtKind {
  label: string;
  /** [words that mean this drawing, the drawing]: up to eight. */
  items: Array<[string, string]>;
  hero: string;
  story: string;
  detail: string;
}
const kind = (label: string, hero: string, story: string, detail: string, items: Array<[string, string]>): ArtKind => ({ label, hero, story, detail, items });

export const ART = {
  general: kind('General', 'table', 'niche', 'flatlay', [['tote|bag', 'tote'], ['candle|soap', 'candle'], ['cushion|vase|linen', 'vase'], ['gift|box|card|hamper', 'giftbox'], ['note|book|paper', 'notebook'], ['clock|time', 'clock'], ['lamp|light', 'tablelamp'], ['mug|cup|bottle', 'cup']]),
  cafe: kind('Café', 'table', 'niche', 'street', [['flat|cappu|latte|coffee|espresso|chai|tea', 'cup'], ['bean|roast|granola', 'beans'], ['cold|iced|shake|juice|take|home', 'takeaway'], ['toast|croissant|bread|puff', 'croissant'], ['cake|brownie|cheese', 'cakeslice'], ['plate|bowl|salad|soup', 'bowl'], ['cookie|jar|jam|honey', 'jar'], ['pot|filter|press', 'teapot']]),
  fashion: kind('Clothing', 'niche', 'podium', 'flatlay', [['shirt|top|tee', 'shirt'], ['trouser|jean|bottom|pant', 'trousers'], ['jacket|coat|layer|overshirt|cardigan|knit', 'jacket'], ['dress|skirt|gown', 'dress'], ['bag|purse', 'bag'], ['hat|cap', 'hat'], ['tote|scarf', 'tote'], ['shoe|sneaker|loafer', 'loafer']]),
  flowers: kind('Flowers', 'window', 'table', 'street', [['bouquet|mixed|hamper', 'bouquet'], ['tulip|lily|arrange', 'tulips'], ['rose', 'rose'], ['wreath|dried|garland', 'wreath'], ['peace|plant|indoor', 'monstera'], ['succulent|cactus|trio', 'cactus'], ['gift|card', 'giftbox'], ['vase|pot', 'vase']]),
  restaurant: kind('Restaurant', 'table', 'niche', 'stage', [['curry|masala|main|paneer|dal|soup', 'bowl'], ['thali|platter|starter|small', 'thali'], ['biryani|rice|handi|slow', 'pot'], ['drink|soda|mocktail|cooler|juice', 'glass'], ['chef|special|tasting', 'cloche'], ['chilli|spic|pickle|chutney', 'chilli'], ['dessert|cake|sweet|kheer', 'cakeslice'], ['naan|bread|samosa|snack', 'samosa']]),
  kitchen: kind('Takeaway and tiffin', 'mosaic', 'podium', 'flatlay', [['tiffin|meal|lunch|week', 'tiffin'], ['roll|wrap|kathi|frankie', 'roll'], ['burger|bun|pav', 'burger'], ['noodle|hakka|bowl|rice', 'noodles'], ['samosa|snack|side|fries', 'samosa'], ['chilli|sauce|hot', 'chilli'], ['drink|shake|soda|lassi|chaas', 'glass'], ['thali|combo', 'thali']]),
  grocery: kind('Grocery', 'mosaic', 'street', 'niche', [['rice|flour|atta|dal|grain|staple', 'sack'], ['oil|syrup|sauce', 'oilcan'], ['fruit|box|basket|fresh', 'basket'], ['egg', 'eggs'], ['milk|dairy|curd|paneer', 'milk'], ['honey|jaggery|jam|ghee', 'honey'], ['mix|snack|nut|jar|pickle', 'jar'], ['tomato|vegetable|onion', 'tomato']]),
  organic: kind('Farm and organic', 'field', 'hills', 'table', [['vegetable|box|basket|weekly', 'basket'], ['carrot|root|beet', 'carrot'], ['green|spinach|salad|leaf|herb', 'greens'], ['egg', 'eggs'], ['honey|ghee|jaggery', 'honey'], ['milk|curd|dairy|paneer', 'milk'], ['flour|grain|millet|rice|atta|dal', 'sack'], ['tomato|fruit|mango', 'tomato']]),
  sweets: kind('Sweets', 'niche', 'table', 'stage', [['laddoo|ladoo|besan|boondi', 'laddoo'], ['katli|barfi|box|festival|wedding|burfi', 'barfi'], ['jalebi|imarti', 'jalebi'], ['mix|chips|namkeen|sev|bhujia', 'jar'], ['diya|gift|hamper', 'diya'], ['samosa|kachori|snack', 'samosa'], ['cake|halwa', 'cakeslice'], ['milk|rasmalai|kulfi|peda', 'bowl']]),
  icecream: kind('Ice cream', 'podium', 'mosaic', 'single', [['cone|scoop|vanilla|classic', 'cone'], ['sundae|cup|float', 'sundae'], ['kulfi|bar|stick|pop|lolly', 'popsicle'], ['tub|family|litre|take', 'tub'], ['shake|smoothie|juice|soda', 'glass'], ['waffle|cake|brownie', 'cakeslice'], ['coffee|affogato', 'takeaway'], ['mango|fruit|berry', 'basket']]),
  spices: kind('Tea and spices', 'niche', 'hills', 'flatlay', [['tea|assam|darjeeling|leaf|chai', 'tin'], ['pot|kettle|brew', 'teapot'], ['chilli|chili|red', 'chilli'], ['garam|masala|blend|powder|turmeric|haldi', 'spoon'], ['anise|clove|cardamom|whole|pepper', 'star'], ['green|tulsi|mint|herb', 'leaf'], ['pickle|jar|honey', 'jar'], ['gift|set|box|sampler', 'giftbox']]),
  electronics: kind('Electronics', 'podium', 'desk', 'mosaic', [['phone|mobile|charger|cable|power', 'phone'], ['headphone|headset', 'headphones'], ['laptop|computer|keyboard|monitor', 'laptop'], ['speaker|sound|audio', 'speaker'], ['watch|band|wear', 'watch'], ['camera|webcam|cam', 'camera'], ['bud|earphone|pod', 'earbuds'], ['game|controller|console|pad', 'gamepad']]),
  furniture: kind('Furniture', 'room', 'desk', 'niche', [['sofa|couch|seater|settee', 'sofa'], ['chair|stool|seat', 'chair'], ['lamp|light', 'floorlamp'], ['table|desk|dining', 'table'], ['shel|book|storage|cabinet|rack', 'shelf'], ['bed|mattress', 'bed'], ['pouf|ottoman|rug|cushion', 'pouf'], ['mirror|vase|decor', 'mirror']]),
  decor: kind('Home and decor', 'room', 'niche', 'window', [['table lamp|lamp|lantern', 'tablelamp'], ['floor lamp|light', 'floorlamp'], ['vase|stoneware|ceramic|pot|bowl', 'vase'], ['cushion|throw|linen|pouf|rug', 'pouf'], ['candle|scent', 'candle'], ['mirror|frame', 'mirror'], ['tray|table|wood', 'table'], ['clock|wall', 'clock']]),
  beauty: kind('Beauty and cosmetics', 'podium', 'niche', 'flatlay', [['serum|drop|oil|vitamin', 'serum'], ['cream|balm|moistur|jar|mask', 'creamjar'], ['lip|gloss|kajal|liner', 'lipstick'], ['wash|cleanser|gel|sun|spf|tube', 'tube'], ['powder|blush|compact|palette', 'compact'], ['perfume|mist|scent|attar', 'perfume'], ['brush|tool|sponge', 'brush'], ['set|kit|gift', 'giftbox']]),
  salon: kind('Salon and spa', 'niche', 'room', 'window', [['cut|trim|style|finish|hair', 'scissors'], ['blow|dry|colour|color', 'dryer'], ['massage|spa|towel|body', 'toweltower'], ['facial|skin|glow|cream', 'creamjar'], ['oil|serum|treatment', 'serum'], ['voucher|gift|card', 'giftbox'], ['nail|makeup|bridal|brush', 'brush'], ['mirror|consult|comb', 'mirror']]),
  barber: kind('Barber', 'street', 'desk', 'mosaic', [['cut|trim|fade|hair', 'scissors'], ['shave|beard|razor', 'razor'], ['pole|full|combo|ritual|classic', 'barberpole'], ['wash|dry|style', 'dryer'], ['oil|balm|tonic', 'serum'], ['wax|pomade|cream|clay', 'creamjar'], ['comb|kid|junior', 'comb'], ['towel|massage|head', 'toweltower']]),
  footwear: kind('Footwear', 'podium', 'court', 'mosaic', [['sneaker|trainer|run|sport|court', 'sneaker'], ['boot|trek|hik', 'boot'], ['heel|pump|party', 'heel'], ['loafer|formal|oxford|derby|office', 'loafer'], ['sandal|slide|slipper|flip', 'sandal'], ['jutti|mojari|ethnic|kolhapuri', 'jutti'], ['box|care|gift|polish|sock|lace', 'shoebox'], ['bag|tote', 'tote']]),
  gym: kind('Gym and fitness', 'court', 'podium', 'mosaic', [['strength|dumbbell|weight|lift', 'dumbbell'], ['kettle|circuit|hiit|bootcamp', 'kettlebell'], ['power|barbell|plate|crossfit', 'plate'], ['nutrition|diet|protein|shake', 'shaker'], ['cardio|rope|zumba|box', 'rope'], ['yoga|mat|mobility|stretch', 'mat'], ['personal|coach|trainer|1:1|one', 'trophy'], ['member|month|day|pass|year', 'jersey']]),
  yoga: kind('Yoga and wellness', 'hills', 'window', 'niche', [['hatha|flow|class|vinyasa|beginner|morning', 'yogi'], ['mat|drop|single', 'mat'], ['sound|bowl|bath|meditat|breath', 'singingbowl'], ['retreat|lotus|prenatal|gentle', 'lotus'], ['candle|evening|restor|yin', 'candle'], ['tea|herbal|ayur', 'teapot'], ['month|pass|member', 'clock'], ['massage|oil|towel', 'toweltower']]),
  pets: kind('Pets', 'window', 'mosaic', 'room', [['dog|puppy|chew|treat', 'dog'], ['cat|kitten|litter', 'cat'], ['bowl|feeder|water', 'petbowl'], ['food|kibble|dry|grain', 'petfood'], ['ball|toy|rope|play', 'petball'], ['collar|leash|harness|lead', 'collar'], ['bed|blanket|cushion|sleep', 'petbed'], ['shampoo|groom|wash|brush', 'tube']]),
  toys: kind('Toys and kids', 'mosaic', 'room', 'podium', [['block|build|puzzle|cube', 'blocks'], ['teddy|bear|soft|plush|bunny', 'teddy'], ['car|truck|vehicle|train', 'toycar'], ['rocket|space|science|robot', 'rocket'], ['ring|stack|baby|rattle', 'stacker'], ['duck|bath|water', 'duck'], ['kite|outdoor|garden', 'kite'], ['book|draw|art|colour|craft', 'pencilcup']]),
  pharmacy: kind('Pharmacy', 'niche', 'desk', 'mosaic', [['tablet|vitamin|supplement|capsule|multi', 'pills'], ['strip|pain|cold|relief', 'blister'], ['syrup|cough|tonic', 'syrup'], ['aid|bandage|kit|plaster', 'firstaid'], ['herbal|ayur|chyawan|natural|ashwa', 'mortar'], ['thermo|monitor|device|bp|meter', 'thermo'], ['cream|gel|ointment|sun|lotion', 'tube'], ['baby|care|wash|sanit', 'milk']]),
  clinic: kind('Clinic', 'desk', 'window', 'facade', [['general|consult|physician|check', 'stethoscope'], ['dental|tooth|teeth|clean', 'tooth'], ['report|full|test|lab|package', 'clipboard'], ['vaccin|fever|child|paed', 'thermo'], ['first|dress|wound|minor', 'firstaid'], ['physio|back|joint|rehab', 'mat'], ['skin|derma', 'creamjar'], ['diet|nutrition|sugar|diabet', 'greens']]),
  crafts: kind('Handicrafts', 'niche', 'table', 'mosaic', [['pot|clay|terracotta|blue|ceramic', 'clay'], ['basket|cane|bamboo|jute', 'basket'], ['elephant|figur|wood|carv|toy', 'elephant'], ['wall|macrame|hanging|weav', 'hanging'], ['textile|block|fabric|dhurrie|throw|print', 'fabric'], ['diya|brass|lamp', 'diya'], ['bangle|lac|jewel', 'bangles'], ['tray|vase|lacquer', 'vase']]),
  stationery: kind('Stationery', 'desk', 'flatlay', 'podium', [['note|journal|planner|diary', 'notebook'], ['pencil|marker|brush pen|colour', 'pencilcup'], ['ink|pen|fountain|nib', 'inkbottle'], ['card|envelope|letter|wrap', 'envelope'], ['tape|washi|sticker|clip', 'tape'], ['stamp|seal|wax', 'stamp'], ['ruler|scale|cutter|desk', 'ruler'], ['paint|art|sketch|water', 'palette']]),
  books: kind('Books', 'desk', 'niche', 'window', [['novel|fiction|quiet|stories|story', 'novel'], ['set|collection|history|series', 'books'], ['poem|open|idea|essay|making', 'openbook'], ['note|journal|ruled', 'notebook'], ['pen|ink', 'inkbottle'], ['child|kid|picture', 'teddy'], ['gift|card|voucher', 'giftbox'], ['map|travel|places', 'map']]),
  sports: kind('Sports goods', 'court', 'podium', 'mosaic', [['bat|cricket set|willow', 'bat'], ['cricket|leather', 'cricketball'], ['football|soccer', 'football'], ['racket|racquet|tennis|badminton', 'racket'], ['shuttle|feather', 'shuttle'], ['helmet|pad|glove|guard', 'helmet'], ['jersey|kit|shirt|wear', 'jersey'], ['trophy|medal|award|team', 'trophy']]),
  hardware: kind('Hardware', 'mosaic', 'desk', 'street', [['hammer|nail|chisel', 'hammer'], ['drill|power|machine', 'drill'], ['wrench|spanner|plier|plumb', 'wrench'], ['paint|primer|brush|roller', 'paint'], ['box|kit|set', 'toolbox'], ['tape|measure|level', 'measure'], ['bulb|light|switch|electri|wire', 'bulb'], ['tap|pipe|fitting', 'tap']]),
  repair: kind('Home repairs', 'street', 'mosaic', 'desk', [['plumb|leak|tap|pipe|bath', 'tap'], ['electri|wiring|switch|plug|socket', 'plug'], ['fan|ac|cool|air', 'fan'], ['paint|wall|damp', 'paint'], ['carpent|door|furniture|wood', 'hammer'], ['light|bulb', 'bulb'], ['full|check|visit|annual|care', 'toolbox'], ['drill|install|mount|tv', 'drill']]),
  auto: kind('Auto accessories', 'road', 'podium', 'mosaic', [['tyre|tire|wheel|alloy', 'tyre'], ['oil|lubric|coolant|polish|shampoo', 'oilcan'], ['battery|charg|jump', 'battery'], ['steer|cover|seat|mat|interior', 'steering'], ['helmet|rider|bike|glove', 'helmet'], ['light|lamp|bulb|horn', 'bulb'], ['plug|filter|brake|spare', 'spark'], ['car|cover|wash|service', 'carfront']]),
  optical: kind('Optician', 'podium', 'desk', 'single', [['aviator|pilot', 'aviators'], ['sun|polar|shade', 'sunglasses'], ['round|wire|titan|metal', 'roundglasses'], ['case|cloth|clean|chain', 'eyecase'], ['test|eye exam|lens|contact', 'eyechart'], ['read|frame|square|acetate|blue', 'glasses']]),
  photography: kind('Photography', 'hills', 'desk', 'stage', [['wedding|event|day|coverage', 'camera'], ['portrait|family|couple|print|frame', 'photoframe'], ['film|analogue|reel|video', 'film'], ['studio|product|headshot|half', 'softbox'], ['album|book', 'album'], ['tripod|kit|drone|workshop', 'tripod'], ['baby|newborn|maternity', 'teddy'], ['gift|voucher|card', 'giftbox']]),
  studio: kind('Studio and maker', 'desk', 'mosaic', 'podium', [['poster|print', 'poster'], ['session|day|shoot', 'camera'], ['brand|identity|colour|swatch', 'swatches'], ['kit|starter|workshop', 'pencilcup'], ['web|site|digital|app', 'laptop'], ['gift|card|voucher', 'giftbox'], ['plan|layout|book', 'notebook'], ['paint|art', 'palette']]),
  education: kind('Coaching and education', 'desk', 'niche', 'window', [['science|physics|chem|bio|entrance|jee|neet', 'globe'], ['math|commerce|account', 'calculator'], ['board|class|batch|foundation|school', 'board'], ['english|language|reading|spoken', 'openbook'], ['test|mock|exam|series', 'clipboard'], ['notes|book|material', 'books'], ['degree|college|cap|competitive', 'gradcap'], ['draw|geometry|olympiad', 'ruler']]),
  hotel: kind('Stays and hotels', 'hills', 'window', 'room', [['room|double|suite|deluxe|bed|twin', 'bed'], ['cottage|villa|house|family|whole', 'house'], ['tent|camp|glamp', 'tent'], ['breakfast|meal|dinner|thali', 'thali'], ['spa|massage|towel', 'toweltower'], ['transfer|pickup|jeep|drive', 'jeep'], ['garden|pool|beach|palm', 'palm'], ['door|courtyard|heritage|haveli', 'door']]),
  travel: kind('Travel and tours', 'road', 'hills', 'mosaic', [['trek|camp|himal|mountain|snow', 'tent'], ['jeep|road|desert|safari', 'jeep'], ['beach|island|coast|goa|palm', 'palm'], ['boat|backwater|river|cruise|kerala', 'boat'], ['city|heritage|walk|food', 'map'], ['weekend|short|getaway', 'suitcase'], ['photo|wild', 'camera'], ['custom|private|plan', 'compass']]),
  interior: kind('Architecture and interiors', 'facade', 'room', 'desk', [['plan|layout|drawing|concept|consult', 'plan'], ['home|house|villa|residen', 'model'], ['material|colour|palette|styl', 'swatches'], ['kitchen|furniture|living', 'sofa'], ['office|work|commercial|retail', 'tower'], ['light|lamp', 'floorlamp'], ['site|supervis|build|turnkey', 'setsquare'], ['bed|room', 'bed']]),
  realestate: kind('Property', 'city', 'facade', 'window', [['apartment|flat|bhk|tower|studio', 'tower'], ['villa|bungalow|duplex', 'villa'], ['house|home|row|independent', 'house'], ['plot|land|site', 'map'], ['rent|lease|key', 'key'], ['office|shop|commercial', 'briefcase'], ['plan|legal|paper|loan|valuation', 'plan'], ['door|visit', 'door']]),
  events: kind('Events and weddings', 'stage', 'table', 'mosaic', [['wedding|mandap|ceremony|reception', 'mandap'], ['birthday|balloon|kid|baby', 'balloons'], ['decor|flower|garland|haldi|mehndi', 'garland'], ['light|lantern|diwali|sangeet|evening', 'lantern'], ['invite|card|station', 'invitation'], ['cake|cater|food|menu', 'cake'], ['corporate|office|launch|conference', 'bells'], ['gift|favour|hamper', 'giftbox']]),
  consulting: kind('Consultancy', 'desk', 'city', 'podium', [['strategy|growth|plan|review|audit', 'chart'], ['tax|gst|account|book|payroll', 'calculator'], ['legal|company|register|incorp|compliance', 'folder'], ['retainer|advis|cfo|board', 'briefcase'], ['report|due|assess|check', 'clipboard'], ['direction|coach|mentor|workshop', 'compass'], ['digital|system|software|data', 'laptop'], ['hire|people|hr|train', 'books']]),
  nursery: kind('Plants and garden', 'window', 'niche', 'field', [['monstera|philo|indoor|foliage', 'monstera'], ['snake|sansev|zz|low', 'snakeplant'], ['cactus|succulent|aloe', 'cactus'], ['hang|pothos|money|trail|ivy', 'hangplant'], ['can|water|spray', 'wateringcan'], ['tool|trowel|glove|prune', 'trowel'], ['seed|bulb|kit|grow', 'seedpack'], ['pot|planter|ceramic|terracotta', 'clay']]),
  ethnic: kind('Sarees and ethnic wear', 'niche', 'stage', 'podium', [['saree|sari|silk|banaras|kanji', 'saree'], ['kurta|kurti|sherwani|set', 'kurta'], ['fabric|dupatta|stole|shawl|unstitched', 'fabric'], ['lehenga|dress|gown|anarkali', 'dress'], ['jutti|mojari|footwear', 'jutti'], ['jhumka|earring|jewel', 'earrings'], ['bangle|kada|chooda', 'bangles'], ['potli|bag|clutch', 'bag']]),
  jewellery: kind('Jewellery', 'podium', 'single', 'niche', [['ring|band|solitaire', 'jring'], ['chain|necklace|pendant|choker|mangal', 'necklace'], ['earring|hoop|jhumka|stud|drop', 'earrings'], ['bangle|bracelet|kada|cuff', 'bangles'], ['stone|gem|diamond|loose|custom', 'gemstone'], ['gift|box|voucher', 'giftbox'], ['watch', 'dialwatch']]),
} satisfies Record<string, ArtKind>;

export type NewArt = keyof typeof ART;
const entry = (k: string): ArtKind => (ART as Record<string, ArtKind>)[k] ?? ART.general;
export const isArtKind = (k: unknown): k is NewArt => typeof k === 'string' && Object.prototype.hasOwnProperty.call(ART, k);

/** The words that pick a drawing for a product or category name, for this kind of business. */
export const artWords = (k: string | undefined): string[] | undefined => (isArtKind(k) ? entry(k).items.map(([words]) => words) : undefined);

/** `hero`, `story`, `detail`, or `item0` to `item7`: the inside of an 800 x 640 drawing. */
export function artwork(k: NewArt, name: string): string {
  const art = entry(k);
  const item = (i: number) => art.items[((i % art.items.length) + art.items.length) % art.items.length]![1];
  const tile = /^item(\d)$/.exec(name);
  if (tile) {
    const n = Number(tile[1]);
    const [ground, moon] = [['t', 'c'], ['p', 'u'], ['u', 'c'], ['a', 't'], ['c', 't'], ['t', 'a'], ['p', 't'], ['u', 'a']][n % 8]!;
    return inline(`${rect(0, 0, 800, 640, ground!)}${disc(n % 2 ? 480 : 330, 300, 230, moon!, 0.9)}${rect(0, 520, 800, 120, n % 3 ? 'p' : 'a', ground === 'p' ? 0 : 0.9)}${rect(0, 520, 800, 120, 'd', ground === 'p' ? 0.35 : 0)}${put(item(n), 400, 566, 2.2)}`);
  }
  // The second and third pictures start further down the list, so a page never repeats itself.
  const [setting, shift] = name === 'story' ? [art.story, 2] : name === 'detail' ? [art.detail, 4] : [art.hero, 0];
  return inline(SETTINGS[setting]!((i) => item(i + shift)));
}

/** Product and category pictures for things without a photo: `.ph-0` to `.ph-7`. */
export function phCss(k: NewArt, theme: { primary: string; accent: string; dark: string }): string {
  const art = entry(k);
  const flat: Record<string, string> = { ...COLOURS, p: theme.primary, a: theme.accent, d: mixHex(theme.dark, '#ffffff', 0.88), t: mixHex(theme.accent, '#fff4e4', 0.34), u: mixHex(theme.primary, '#fdf6ec', 0.32) };
  const grounds = [0.2, 0.16, 0.26, 0.12].flatMap((s) => [mixHex(theme.accent, '#fffaf2', s), mixHex(theme.primary, '#fffaf2', s * 0.8)]);
  return Array.from({ length: 8 }, (_, i) => {
    const drawing = OBJECTS[art.items[i % art.items.length]![1]]!.replace(/@([a-z])/g, (_m, l: string) => flat[l] ?? theme.primary);
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 206'><ellipse cx='108' cy='192' rx='78' ry='9' fill='#000' opacity='.1'/>${drawing.replace(/"/g, "'")}</svg>`;
    const data = encodeURIComponent(svg).replace(/'/g, '%27').replace(/%20/g, ' ').replace(/%3D/g, '=').replace(/%2F/g, '/').replace(/%3A/g, ':');
    return `.ph-${i}{background:url("data:image/svg+xml,${data}") center/68% 74% no-repeat,${grounds[i]}}`;
  }).join('') + '.ph span{display:none}';
}
