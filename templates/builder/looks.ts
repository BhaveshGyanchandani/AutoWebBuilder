/**
 * The style library: finished looks for buttons, headings, cards, pictures, sections, header and
 * footer. A look can be given to one block, or to the whole shop. Only these keys ever reach the
 * stylesheet. Browser-safe.
 */

export interface Look {
  label: string;
  /** CSS for the look, with every selector under `s` ('' for the whole shop, '.d-id ' for one block). */
  css(s: string): string;
}

export type LookKind =
  | 'button' | 'heading' | 'text' | 'label' | 'card' | 'product' | 'category' | 'image' | 'gallery' | 'review' | 'price' | 'faq'
  | 'stat' | 'steps' | 'list' | 'team' | 'marquee' | 'divider' | 'section' | 'form' | 'header' | 'footer';

const each = (s: string, selectors: string, rules: string) => `${selectors.split(',').map((x) => `${s}${x}`).join(',')}{${rules}}`;
const BTN = '.btn';
const FIELD = 'input,select,textarea';
const HEAD = 'h1,h2';
const CARD = '.card,.benefit,.quote';
const IMG = '.b-img,.b-collage img,.card-media img,.cat-tile,.hero-photo,.b-team img';
const look = (label: string, selectors: string, rules: string, more: (s: string) => string = () => ''): Look => ({ label, css: (s) => each(s, selectors, rules) + more(s) });
/** A section look dresses the block itself, so what is inside lets it show through. */
const backdrop = (label: string, rules: string): Look => ({
  label,
  css: (s) => {
    const own = s.trim() || '.sec';
    return `${own}{${rules}}${s.trim() ? `${own}>*{background:transparent}` : ''}`;
  },
});

export const LOOK_NAMES: Record<LookKind, string> = {
  button: 'Buttons', heading: 'Headings', text: 'Text', label: 'Small labels', card: 'Cards', product: 'Product cards', category: 'Categories',
  image: 'Pictures', gallery: 'Galleries and sliders', review: 'Reviews', price: 'Price packages', faq: 'Questions (FAQ)', stat: 'Big numbers',
  steps: 'Steps', list: 'Price and hours lists', team: 'Team', marquee: 'Moving words', divider: 'Divider lines', section: 'Section background',
  form: 'Forms and search', header: 'Header', footer: 'Footer',
};

const on = (s: string, selectors: string, rules: string) => each(s, selectors, rules);
/** A sideways row that is swiped through; the browser does it without any script. */
const slider = (label: string, box: string, width: string): Look =>
  look(label, box, `display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:18px;padding-bottom:12px`, (s) => on(s, `${box}>*`, `flex:0 0 ${width};scroll-snap-align:start`));

export const LOOKS: Record<LookKind, Record<string, Look>> = {
  button: {
    pill: look('Pill', BTN, 'border-radius:99px'),
    square: look('Square', BTN, 'border-radius:0'),
    outline: look('Outline', BTN, 'background:transparent;color:var(--primary);border:2px solid var(--primary)'),
    raised: look('Raised', BTN, 'box-shadow:0 5px 0 rgba(0,0,0,.28)', (s) => each(s, '.btn:active', 'transform:translateY(3px);box-shadow:0 2px 0 rgba(0,0,0,.28)')),
    gradient: look('Gradient', BTN, 'background:linear-gradient(120deg,var(--primary),var(--accent));border-color:transparent;color:#fff'),
    glow: look('Glow', BTN, 'box-shadow:0 8px 28px color-mix(in srgb,var(--primary) 55%,transparent)'),
    link: look('Underlined', BTN, 'background:transparent;border-color:transparent;color:var(--primary);text-decoration:underline;text-underline-offset:6px;padding-inline:2px'),
    caps: look('Capitals', BTN, 'text-transform:uppercase;letter-spacing:.14em;font-size:.82rem'),

    soft: look('Soft tint', BTN, 'background:color-mix(in srgb,var(--primary) 14%,transparent);color:var(--primary);border-color:transparent'),
    ghost: look('Plain words', BTN, 'background:transparent;border-color:transparent;color:var(--ink)', (s) => on(s, '.btn:hover', 'background:var(--alt)')),
    black: look('Black', BTN, 'background:#111;color:#fff;border-color:#111'),
    white: look('White', BTN, 'background:#fff;color:#111;border:1px solid rgba(0,0,0,.14);box-shadow:0 2px 6px rgba(0,0,0,.08)'),
    accent: look('Accent colour', BTN, 'background:var(--accent);border-color:var(--accent);color:#fff'),
    offset: look('Offset shadow', BTN, 'border:2px solid var(--ink);box-shadow:5px 5px 0 var(--ink);border-radius:0'),
    double: look('Double line', BTN, 'border:4px double currentColor'),
    dashed: look('Dashed', BTN, 'background:transparent;color:var(--primary);border:2px dashed var(--primary)'),
    bottom: look('Thick base', BTN, 'border-bottom:5px solid rgba(0,0,0,.3)'),
    leaf: look('Leaf shape', BTN, 'border-radius:22px 4px'),
    arrow: look('With arrow', BTN, 'padding-right:1.4em', (s) => on(s, '.btn::after', 'content:"→";margin-left:.6em')),
    big: look('Extra large', BTN, 'padding:18px 40px;font-size:1.15rem'),
    small: look('Small', BTN, 'padding:7px 16px;font-size:.85rem'),
    wide: look('Full width', BTN, 'width:100%;justify-content:center;text-align:center'),
    lift: look('Lifts on hover', BTN, 'transition:transform .2s,box-shadow .2s', (s) => on(s, '.btn:hover', 'transform:translateY(-4px);box-shadow:0 12px 24px rgba(0,0,0,.22)')),
    invert: look('Fills on hover', BTN, 'background:transparent;color:var(--ink);border:2px solid var(--ink);transition:background .2s,color .2s', (s) => on(s, '.btn:hover', 'background:var(--ink);color:var(--bg)')),
    stamp: look('Typewriter', BTN, 'font-family:ui-monospace,Consolas,monospace;text-transform:uppercase;letter-spacing:.08em;border-radius:2px'),
    serif: look('Elegant italic', BTN, 'font-family:var(--serif);font-style:italic;font-size:1.1rem;border-radius:99px'),
  },
  heading: {
    underline: look('Underline', HEAD, 'text-decoration:underline;text-decoration-color:var(--accent);text-decoration-thickness:4px;text-underline-offset:10px'),
    caps: look('Capitals', HEAD, 'text-transform:uppercase;letter-spacing:.1em'),
    gradient: look('Gradient', HEAD, 'background:linear-gradient(90deg,var(--primary),var(--accent));-webkit-background-clip:text;background-clip:text;color:transparent'),
    marker: look('Highlighter', HEAD, 'background:linear-gradient(transparent 62%,color-mix(in srgb,var(--accent) 35%,transparent) 0);width:fit-content;margin-inline:auto;max-width:100%'),
    italic: look('Italic', HEAD, 'font-style:italic;font-weight:500'),
    huge: look('Extra large', HEAD, 'font-size:clamp(2.4rem,6vw,4.6rem);letter-spacing:-.02em'),

    serif: look('Classic serif', HEAD, 'font-family:Georgia,"Times New Roman",serif;font-weight:400'),
    modern: look('Modern heavy', HEAD, 'font-family:system-ui,sans-serif;font-weight:900;letter-spacing:-.035em'),
    light: look('Thin', HEAD, 'font-weight:200;letter-spacing:.02em'),
    outline: look('Outlined letters', HEAD, '-webkit-text-stroke:1.5px currentColor;color:transparent'),
    shadow: look('Layered shadow', HEAD, 'text-shadow:3px 3px 0 color-mix(in srgb,var(--accent) 55%,transparent)'),
    bar: look('Side bar', HEAD, 'border-left:8px solid var(--accent);padding-left:16px;text-align:left'),
    dash: look('Short line under', HEAD, 'text-decoration:none', (s) => on(s, 'h2::after', 'content:"";display:block;width:64px;height:4px;margin:14px auto 0;background:var(--accent)')),
    boxed: look('Boxed', HEAD, 'border:2px solid currentColor;padding:8px 20px;width:fit-content;max-width:100%;margin-inline:auto'),
    spaced: look('Wide spaced', HEAD, 'text-transform:uppercase;letter-spacing:.34em;font-weight:400;font-size:clamp(1.2rem,2.6vw,1.9rem)'),
  },
  card: {
    flat: look('Flat', CARD, 'box-shadow:none;border:0;background:var(--alt);color:var(--ink)'),
    bordered: look('Bordered', CARD, 'box-shadow:none;border:2px solid var(--ink)'),
    floating: look('Floating', CARD, 'border:0;box-shadow:0 18px 44px rgba(0,0,0,.14)'),
    sharp: look('Sharp', CARD, 'border-radius:0'),
    rounded: look('Extra round', CARD, 'border-radius:32px;overflow:hidden'),
    stripe: look('Top stripe', CARD, 'border-top:6px solid var(--accent)'),

    none: look('No box', CARD, 'box-shadow:none;border:0;background:transparent;padding-inline:0'),
    tint: look('Tinted', CARD, 'border:0;color:var(--ink);background:color-mix(in srgb,var(--accent) 14%,var(--surface))'),
    dark: look('Dark', CARD, 'border:0;background:var(--dark);color:#fff', (s) => on(s, '.benefit h3,.benefit p,.quote blockquote,.quote strong', 'color:#fff')),
    offset: look('Offset shadow', CARD, 'border:2px solid var(--ink);box-shadow:8px 8px 0 var(--ink);border-radius:0'),
    side: look('Side stripe', CARD, 'border-left:6px solid var(--accent)'),
    dashed: look('Dashed', CARD, 'box-shadow:none;border:2px dashed var(--accent)'),
    lined: look('Lines only', CARD, 'box-shadow:none;background:transparent;border:0;border-top:1px solid var(--ink);border-radius:0;padding-inline:0'),
    centred: look('Centred', CARD, 'text-align:center'),
    lift: look('Lifts on hover', CARD, 'transition:transform .2s,box-shadow .2s', (s) => on(s, '.card:hover,.benefit:hover,.quote:hover', 'transform:translateY(-6px);box-shadow:0 20px 40px rgba(0,0,0,.16)')),
    arch: look('Arched top', CARD, 'border-radius:999px 999px 18px 18px;padding-top:56px;text-align:center'),
    glass: look('Frosted', CARD, 'background:color-mix(in srgb,var(--surface) 60%,transparent);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.5)'),
  },
  image: {
    square: look('Square corners', IMG, 'border-radius:0'),
    round: look('Very round', IMG, 'border-radius:36px'),
    arch: look('Arch', IMG, 'border-radius:999px 999px 16px 16px'),
    frame: look('Photo frame', IMG, 'border:10px solid #fff;box-shadow:0 12px 30px rgba(0,0,0,.18)'),
    shadow: look('Deep shadow', IMG, 'box-shadow:0 28px 60px rgba(0,0,0,.3)'),
    mono: look('Black and white', IMG, 'filter:grayscale(1)'),

    soft: look('Soft corners', IMG, 'border-radius:18px'),
    circle: look('Circle', IMG, 'border-radius:50%;aspect-ratio:1;object-fit:cover'),
    leaf: look('Leaf shape', IMG, 'border-radius:80px 8px'),
    tilt: look('Tilted', IMG, 'transform:rotate(-2deg)'),
    polaroid: look('Instant photo', IMG, 'border:10px solid #fff;border-bottom-width:44px;box-shadow:0 14px 30px rgba(0,0,0,.2);border-radius:2px'),
    offset: look('Colour block behind', IMG, 'box-shadow:14px 14px 0 var(--accent)'),
    ring: look('Outline ring', IMG, 'outline:2px solid var(--accent);outline-offset:8px'),
    sepia: look('Old photo', IMG, 'filter:sepia(.75)'),
    vivid: look('Bright colour', IMG, 'filter:saturate(1.5) contrast(1.05)'),
    zoom: look('Grows on hover', IMG, 'transition:transform .3s', (s) => on(s, '.b-img:hover,.b-collage img:hover,.b-team img:hover', 'transform:scale(1.05)')),
    colour: look('Colour on hover', IMG, 'filter:grayscale(1);transition:filter .3s', (s) => on(s, '.b-img:hover,.b-collage img:hover,.b-team img:hover', 'filter:none')),
  },
  section: {
    dots: backdrop('Dots', 'background-color:var(--bg);background-image:radial-gradient(color-mix(in srgb,var(--accent) 45%,transparent) 1.5px,transparent 1.5px);background-size:22px 22px'),
    stripes: backdrop('Stripes', 'background:repeating-linear-gradient(135deg,var(--bg),var(--bg) 18px,var(--alt) 18px,var(--alt) 36px)'),
    glow: backdrop('Soft glow', 'background:radial-gradient(900px 420px at 50% 0,color-mix(in srgb,var(--accent) 28%,transparent),transparent),var(--bg)'),
    fade: backdrop('Fade down', 'background:linear-gradient(var(--alt),var(--bg))'),
    framed: backdrop('Framed', 'background:var(--bg);box-shadow:inset 0 0 0 12px var(--bg),inset 0 0 0 14px var(--accent);padding-block:14px'),
    rules: backdrop('Lines above and below', 'border-block:3px double var(--accent)'),

    grid: backdrop('Grid paper', 'background-color:var(--bg);background-image:linear-gradient(var(--line) 1px,transparent 1px),linear-gradient(90deg,var(--line) 1px,transparent 1px);background-size:32px 32px'),
    lined: backdrop('Ruled lines', 'background:repeating-linear-gradient(var(--bg),var(--bg) 31px,var(--line) 32px)'),
    spot: backdrop('Two glows', 'background:radial-gradient(600px 360px at 0 0,color-mix(in srgb,var(--primary) 20%,transparent),transparent),radial-gradient(600px 360px at 100% 100%,color-mix(in srgb,var(--accent) 24%,transparent),transparent),var(--bg)'),
    sunset: backdrop('Warm blend', 'background:linear-gradient(120deg,color-mix(in srgb,var(--accent) 30%,var(--bg)),color-mix(in srgb,var(--primary) 18%,var(--bg)))'),
    half: backdrop('Split in two', 'background:linear-gradient(var(--alt) 50%,var(--bg) 50%)'),
    slant: backdrop('Slanted', 'background:linear-gradient(172deg,var(--alt) 62%,var(--bg) 62.2%)'),
    checks: backdrop('Checked', 'background:conic-gradient(var(--alt) 25%,var(--bg) 0 50%,var(--alt) 0 75%,var(--bg) 0);background-size:40px 40px'),
    panel: backdrop('Floating panel', 'background:var(--surface);margin:24px;border-radius:28px;box-shadow:0 24px 60px rgba(0,0,0,.12)'),
    rounded: backdrop('Rounded band', 'background:var(--alt);margin-inline:12px;border-radius:40px'),
    edge: backdrop('Side stripe', 'background:var(--bg);box-shadow:inset 14px 0 0 var(--accent)'),
  },
  text: {
    large: look('Larger', '.b-text,.lead', 'font-size:1.25rem;line-height:1.7'),
    small: look('Smaller', '.b-text,.lead', 'font-size:.9rem'),
    serif: look('Serif', '.b-text,.lead', 'font-family:var(--serif)'),
    italic: look('Italic', '.b-text,.lead', 'font-style:italic'),
    airy: look('Airy lines', '.b-text,.lead', 'line-height:2.1'),
    columns: look('Two columns', '.b-text', 'columns:2 240px;column-gap:40px;text-align:left'),
    dropcap: look('Large first letter', '.b-text,.lead', 'overflow:hidden', (s) => on(s, '.b-text::first-letter,.lead::first-letter', 'float:left;font:700 3.2em/.9 var(--serif);padding-right:8px;color:var(--accent)')),
    boxed: look('In a box', '.b-text,.lead', 'border:1px solid var(--line);border-radius:12px;padding:18px 22px;background:var(--surface);color:var(--ink)'),
    note: look('Side note', '.b-text,.lead', 'border-left:4px solid var(--accent);padding-left:16px;text-align:left'),
  },
  label: {
    pill: look('Pill', '.eyebrow,.pill', 'display:inline-block;border-radius:99px;padding:4px 14px;background:var(--alt);color:var(--ink)'),
    solid: look('Solid tag', '.eyebrow,.pill', 'display:inline-block;padding:4px 12px;background:var(--accent);color:#fff;border-radius:4px'),
    ring: look('Outlined', '.eyebrow,.pill', 'display:inline-block;padding:3px 12px;border:1px solid currentColor;border-radius:99px;background:transparent'),
    caps: look('Spaced capitals', '.eyebrow,.pill', 'text-transform:uppercase;letter-spacing:.3em;font-size:.72rem;font-style:normal;background:transparent'),
    script: look('Flowing italic', '.eyebrow,.pill', 'font-family:var(--serif);font-style:italic;font-size:1.3rem;text-transform:none;letter-spacing:0;background:transparent'),
    lines: look('Between lines', '.eyebrow,.pill', 'background:transparent', (s) => on(s, '.eyebrow::before,.eyebrow::after,.pill::before,.pill::after', 'content:"";display:inline-block;width:28px;height:1px;margin:0 10px;vertical-align:middle;background:currentColor')),
  },
  product: {
    flat: look('Flat', '.card', 'box-shadow:none;border:0;background:transparent'),
    framed: look('Framed', '.card', 'border:1px solid var(--ink);border-radius:0;box-shadow:none;padding:8px'),
    floating: look('Floating', '.card', 'border:0;box-shadow:0 18px 40px rgba(0,0,0,.14)'),
    round: look('Very round', '.card', 'border-radius:28px;overflow:hidden'),
    centred: look('Centred', '.card', 'text-align:center'),
    circle: look('Round photo', '.card-media', 'border-radius:50%;margin:12px;overflow:hidden'),
    tall: look('Tall photo', '.card-media', 'aspect-ratio:3/4'),
    lift: look('Lifts on hover', '.card', 'transition:transform .2s', (s) => on(s, '.card:hover', 'transform:translateY(-8px)')),
    slider: slider('Slider', '.grid', 'min(260px,75%)'),
  },
  category: {
    square: look('Square', '.cat-tile', 'border-radius:0;aspect-ratio:1'),
    tall: look('Tall', '.cat-tile', 'aspect-ratio:3/4'),
    round: look('Round', '.cat-tile', 'border-radius:50%;aspect-ratio:1;text-align:center'),
    arch: look('Arch', '.cat-tile', 'border-radius:999px 999px 14px 14px;aspect-ratio:3/4'),
    soft: look('Very round', '.cat-tile', 'border-radius:32px'),
    frame: look('Framed', '.cat-tile', 'border:8px solid #fff;box-shadow:0 10px 26px rgba(0,0,0,.16)'),
    slider: slider('Slider', '.cat-grid', 'min(240px,70%)'),
  },
  gallery: {
    slider: slider('Slider', '.b-collage', 'min(320px,80%)'),
    wide: slider('One at a time', '.b-collage', '100%'),
    polaroid: look('Instant photos', '.b-collage img', 'border:8px solid #fff;border-bottom-width:32px;box-shadow:0 10px 24px rgba(0,0,0,.18);border-radius:2px'),
    circles: look('Circles', '.b-collage img', 'border-radius:50%;aspect-ratio:1'),
    arches: look('Arches', '.b-collage img', 'border-radius:999px 999px 8px 8px;aspect-ratio:3/4'),
    masonry: look('Staggered', '.b-collage img:nth-child(even)', 'transform:translateY(22px)'),
    tilted: look('Scattered', '.b-collage img:nth-child(odd)', 'transform:rotate(-2.5deg)', (s) => on(s, '.b-collage img:nth-child(even)', 'transform:rotate(2deg)')),
    mono: look('Black and white', '.b-collage img', 'filter:grayscale(1)'),
  },
  review: {
    big: look('Large words', '.quote blockquote', 'font:italic 1.35rem/1.5 var(--serif)'),
    marks: look('Quote marks', '.quote', 'position:relative', (s) => on(s, '.quote::before', 'content:"“";display:block;font:700 4rem/.8 Georgia,serif;color:var(--accent)')),
    centred: look('Centred', '.quote', 'text-align:center;display:grid;justify-items:center'),
    bubble: look('Speech bubble', '.quote blockquote', 'background:var(--alt);color:var(--ink);padding:18px;border-radius:18px 18px 18px 4px'),
    plain: look('No box', '.quote', 'background:transparent;box-shadow:none;border:0;padding-inline:0'),
    line: look('Accent line', '.quote', 'border-left:5px solid var(--accent);border-radius:0;box-shadow:none'),
    dark: look('Dark', '.quote', 'background:var(--dark);color:#fff;border:0', (s) => on(s, '.quote blockquote,.quote strong', 'color:#fff')),
    slider: slider('Slider', '.quote-grid', 'min(340px,85%)'),
  },
  price: {
    flat: look('Flat', '.b-plans article', 'border:0;background:var(--alt)'),
    bold: look('Bold border', '.b-plans article', 'border:3px solid var(--ink);border-radius:0'),
    shadow: look('Floating', '.b-plans article', 'border:0;box-shadow:0 22px 50px rgba(0,0,0,.14)'),
    top: look('Top stripe', '.b-plans article', 'border-top:8px solid var(--accent)'),
    centred: look('Centred', '.b-plans article', 'text-align:center;align-items:center', (s) => on(s, '.b-plans .btn', 'align-self:center')),
    featured: look('Highlight middle', '.b-plans article:nth-child(2)', 'background:var(--primary);color:#fff;transform:scale(1.04)', (s) => on(s, '.b-plans article:nth-child(2) .btn', 'background:#fff;color:#111;border-color:#fff')),
    dark: look('Dark', '.b-plans article', 'background:var(--dark);color:#fff;border:0', (s) => on(s, '.b-plans .btn', 'background:#fff;color:#111;border-color:#fff')),
    rows: look('Stacked rows', '.b-plans', 'grid-template-columns:1fr;max-width:640px;margin-inline:auto'),
    slider: slider('Slider', '.b-plans', 'min(280px,80%)'),
  },
  faq: {
    boxes: look('Boxes', '.b-faq details', 'border:1px solid var(--line);border-radius:12px;padding:14px 18px;margin-bottom:10px;background:var(--surface);color:var(--ink)'),
    tint: look('Tinted', '.b-faq details', 'border:0;background:var(--alt);color:var(--ink);border-radius:12px;padding:14px 18px;margin-bottom:8px'),
    plus: look('Plus and minus', '.b-faq summary', 'list-style:none', (s) => on(s, '.b-faq summary::after', 'content:"+";float:right;font-size:1.4em;line-height:1') + on(s, '.b-faq details[open] summary::after', 'content:"−"')),
    lines: look('Bold lines', '.b-faq details', 'border-bottom:2px solid var(--ink)'),
    serif: look('Serif questions', '.b-faq summary', 'font:italic 600 1.2rem var(--serif)'),
    stripe: look('Side stripe', '.b-faq details', 'border-bottom:0;border-left:5px solid var(--accent);padding-left:16px;margin-bottom:10px'),
    grid: look('Two columns', '.b-faq', 'max-width:980px;display:grid;gap:0 32px;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));align-items:start'),
  },
  stat: {
    boxes: look('Boxes', '.b-stats li', 'border:1px solid var(--line);border-radius:var(--radius);padding:22px;background:var(--surface);color:var(--ink)'),
    circles: look('Circles', '.b-stats li', 'border:3px solid var(--accent);border-radius:50%;aspect-ratio:1;display:grid;align-content:center;max-width:180px;width:100%;margin-inline:auto;padding:12px'),
    accent: look('Accent numbers', '.b-stats strong', 'color:var(--accent)'),
    huge: look('Huge numbers', '.b-stats strong', 'font-size:clamp(3rem,8vw,5.5rem)'),
    outline: look('Outlined numbers', '.b-stats strong', '-webkit-text-stroke:1.5px currentColor;color:transparent'),
    divided: look('Divided', '.b-stats li', 'border-left:2px solid var(--line);padding-inline:14px'),
    solid: look('Colour blocks', '.b-stats li', 'background:var(--primary);color:#fff;padding:24px;border-radius:var(--radius)'),
  },
  steps: {
    boxes: look('Cards', '.b-steps li', 'border:1px solid var(--line);border-radius:var(--radius);padding:22px;background:var(--surface);color:var(--ink)'),
    circles: look('Numbered circles', '.b-steps li', 'border-top:0;text-align:center', (s) => on(s, '.b-steps li::before', 'display:grid;place-items:center;width:54px;height:54px;margin:0 auto 12px;border-radius:50%;background:var(--primary);color:#fff;font-style:normal;font-size:1.1rem;opacity:1')),
    big: look('Big numbers', '.b-steps li', 'border-top:0', (s) => on(s, '.b-steps li::before', 'display:block;font-size:4rem;line-height:1;color:var(--accent);opacity:1')),
    side: look('Down a line', '.b-steps', 'grid-template-columns:1fr;max-width:620px;margin-inline:auto', (s) => on(s, '.b-steps li', 'border-top:0;border-left:3px solid var(--accent);padding:0 0 4px 20px')),
    tint: look('Tinted', '.b-steps li', 'border-top:0;background:var(--alt);color:var(--ink);border-radius:18px;padding:22px'),
    centred: look('Centred', '.b-steps li', 'text-align:center'),
  },
  list: {
    dotted: look('Dotted lines', '.b-rows li', 'border-bottom:2px dotted var(--line)'),
    striped: look('Striped', '.b-rows li', 'border:0;padding-inline:14px', (s) => on(s, '.b-rows li:nth-child(odd)', 'background:var(--alt);color:var(--ink)')),
    boxes: look('Separate boxes', '.b-rows li', 'border:1px solid var(--line);border-radius:10px;padding:14px 18px;margin-bottom:8px;background:var(--surface);color:var(--ink)'),
    bold: look('Bold lines', '.b-rows li', 'border-bottom:2px solid var(--ink)'),
    large: look('Large', '.b-rows li', 'font-size:1.25rem;padding-block:18px'),
    two: look('Two columns', '.b-rows', 'max-width:940px;display:grid;gap:0 40px;grid-template-columns:repeat(auto-fit,minmax(280px,1fr))'),
    panel: look('One panel', '.b-rows', 'background:var(--surface);color:var(--ink);border-radius:18px;padding:12px 26px;box-shadow:0 16px 40px rgba(0,0,0,.1)'),
  },
  team: {
    square: look('Square photos', '.b-team img,.b-initial', 'border-radius:12px'),
    arch: look('Arched photos', '.b-team img,.b-initial', 'border-radius:999px 999px 12px 12px;height:180px'),
    large: look('Large photos', '.b-team img,.b-initial', 'width:200px;height:200px'),
    cards: look('Cards', '.b-team figure', 'border:1px solid var(--line);border-radius:var(--radius);padding:22px 12px;background:var(--surface);color:var(--ink)'),
    ring: look('Ringed', '.b-team img,.b-initial', 'outline:3px solid var(--accent);outline-offset:5px'),
    mono: look('Black and white', '.b-team img', 'filter:grayscale(1)'),
    slider: slider('Slider', '.b-team', 'min(200px,60%)'),
  },
  marquee: {
    dark: look('Dark', '.b-marquee', 'background:var(--dark);color:#fff;border:0'),
    brand: look('Brand colour', '.b-marquee', 'background:var(--primary);color:#fff;border:0'),
    big: look('Large', '.b-marquee li', 'font-size:2.4rem'),
    outline: look('Outlined words', '.b-marquee li', '-webkit-text-stroke:1px currentColor;color:transparent;font-size:2.2rem'),
    caps: look('Capitals', '.b-marquee li', 'text-transform:uppercase;letter-spacing:.2em;font-size:.95rem'),
    tilt: look('Tilted ribbon', '.b-marquee', 'transform:rotate(-1.5deg) scale(1.03);background:var(--accent);color:#fff;border:0'),
    slow: look('Slow', '.b-marquee>div', 'animation-duration:60s'),
  },
  divider: {
    bold: look('Bold', '.b-rule', 'border-top:4px solid var(--ink)'),
    short: look('Short', '.b-rule', 'width:80px;margin-inline:auto;border-top:4px solid var(--accent)'),
    double: look('Double', '.b-rule', 'border-top:4px double var(--ink)'),
    dashed: look('Dashed', '.b-rule', 'border-top:2px dashed var(--accent)'),
    dots: look('Dots', '.b-rule', 'border-top:6px dotted var(--accent)'),
    fade: look('Fading', '.b-rule', 'border:0;height:2px;background:linear-gradient(90deg,transparent,var(--accent),transparent)'),
    symbol: look('With a star', '.b-rule', 'border:0;text-align:center;overflow:visible', (s) => on(s, '.b-rule::after', 'content:"✦ ✦ ✦";letter-spacing:.6em;color:var(--accent)')),
  },
  form: {
    round: look('Rounded', FIELD, 'border-radius:99px;padding-inline:18px'),
    square: look('Square', FIELD, 'border-radius:0'),
    underline: look('Underline only', FIELD, 'border:0;border-bottom:2px solid var(--ink);border-radius:0;background:transparent'),
    filled: look('Filled', FIELD, 'border:0;background:var(--alt);color:var(--ink)'),
    bold: look('Bold border', FIELD, 'border:2px solid var(--ink)'),
    shadow: look('Soft shadow', FIELD, 'border:1px solid var(--line);box-shadow:0 6px 18px rgba(0,0,0,.08)'),
    large: look('Large', FIELD, 'padding:16px;font-size:1.1rem'),
  },
  header: {
    centred: look('Centred', '.site-header .wrap', 'flex-wrap:wrap;justify-content:center;row-gap:6px;padding-block:8px'),
    filled: look('Brand colour', '.site-header', 'background:var(--primary);color:#fff', (s) => each(s, '.site-header a,.site-header .icon-btn,.site-header .nav a[aria-current]', 'color:#fff')),
    dark: look('Dark', '.site-header', 'background:var(--dark);color:#fff', (s) => each(s, '.site-header a,.site-header .icon-btn,.site-header .nav a[aria-current]', 'color:#fff')),
    shadow: look('Shadow', '.site-header', 'border:0;box-shadow:0 6px 24px rgba(0,0,0,.12)'),
    floating: look('Floating', '.site-header', 'top:10px;margin:10px 16px;border-radius:99px;box-shadow:0 8px 28px rgba(0,0,0,.16)'),
    caps: look('Capital menu', '.site-header .nav a', 'text-transform:uppercase;letter-spacing:.14em;font-size:.8rem'),

    underline: look('Accent line', '.site-header', 'border-bottom:4px solid var(--accent)'),
    pills: look('Pill menu', '.site-header .nav a', 'border-radius:99px;padding:6px 14px;background:var(--alt);color:var(--ink)'),
    serif: look('Serif name', '.site-header .brand', 'font-family:var(--serif);font-style:italic;font-size:1.5rem'),
    tall: look('Tall', '.site-header .wrap', 'padding-block:18px'),
  },
  footer: {
    light: look('Light', '.site-footer', 'background:var(--alt);color:var(--ink)', (s) => each(s, '.site-footer a,.site-footer h2,.site-footer p,.site-footer li', 'color:var(--ink)')),
    brand: look('Brand colour', '.site-footer', 'background:var(--primary);color:#fff', (s) => each(s, '.site-footer a,.site-footer h2,.site-footer p,.site-footer li', 'color:#fff')),
    centred: look('Centred', '.site-footer .wrap', 'text-align:center;justify-items:center;justify-content:center'),
    topline: look('Accent line', '.site-footer', 'border-top:6px solid var(--accent)'),

    dark: look('Black', '.site-footer', 'background:#111;color:#fff', (s) => on(s, '.site-footer a,.site-footer h2,.site-footer p,.site-footer li', 'color:#fff')),
    roomy: look('Roomy', '.site-footer', 'padding-block:80px'),
    rounded: look('Rounded top', '.site-footer', 'border-radius:36px 36px 0 0'),
  },
};

/** CSS for the chosen looks. Anything that is not a known kind and key is ignored. */
export function looksCss(chosen: unknown, scope = ''): string {
  if (!chosen || typeof chosen !== 'object') return '';
  return (Object.keys(LOOKS) as LookKind[])
    .map((kind) => {
      const key = (chosen as Record<string, unknown>)[kind];
      return typeof key === 'string' && Object.prototype.hasOwnProperty.call(LOOKS[kind], key) ? LOOKS[kind][key]!.css(scope) : '';
    })
    .join('');
}
