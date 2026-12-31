'use client';

import type { LookKind } from '@website-platform/templates/dist/builder/looks';
import type { Config, Field } from '@puckeditor/core';
import { BLOCKS, SLOTS, type BlockData, type BuilderEnv } from '@website-platform/templates/dist/builder/blocks';
import { designClass, designCss, type Design } from '@website-platform/templates/dist/builder/design';
import { KIND_LABELS, SCENE_NAMES } from '@website-platform/templates/dist/storefront-kit/scenes';
import { composed } from '@website-platform/templates/dist/builder/presets';
import { DesignField, SplitField } from './DesignField';
import { SaveSectionField } from './Gallery';
import { ToneField } from './ToneField';
import { ImageField, PhotosField, type Photo } from './ImageField';

type Fields = Record<string, Field>;

const text = (label: string): Field => ({ type: 'text', label });
const area = (label: string): Field => ({ type: 'textarea', label });
// A few choices show as buttons; a long list stays a dropdown.
const options = (label: string, list: Array<[string, string]>): Field => ({ type: list.length <= 4 ? 'radio' : 'select', label, options: list.map(([value, l]) => ({ value, label: l })) });
const link = (label: string): Field => text(`${label} (web address, or a page such as /contact/)`);
const image: Field = { type: 'custom', label: 'Picture', render: ({ value, onChange }) => <ImageField value={value as string} onChange={onChange} /> };

const align = options('Alignment', [['left', 'Left'], ['center', 'Centre'], ['right', 'Right']]);
const tone: Field = { type: 'custom', label: 'Colour style', render: ({ value, onChange }) => <ToneField value={value as string} onChange={onChange} /> };
const art = options('Drawing to use when there is no picture', [...Object.entries(KIND_LABELS).sort(([, a], [, b]) => a.localeCompare(b)), ['none', 'None']]);
const SCENE_LABELS: Record<string, string> = { hero: 'Large picture 1', story: 'Large picture 2', detail: 'Large picture 3' };
const scene = options('Which drawing', [['', 'The usual one'], ...SCENE_NAMES.map((n): [string, string] => [n, SCENE_LABELS[n] ?? `Close-up ${Number(n.slice(4)) + 1}`])]);
const icon = options('Icon', ['', 'star', 'heart', 'check', 'clock', 'calendar', 'gift', 'truck', 'shield', 'refresh', 'leaf', 'coffee', 'cake', 'bread', 'mail', 'phone', 'pin'].map((i) => [i, i || 'none']));
const items = (label: string, arrayFields: Fields, defaultItemProps: Record<string, string>): Field => ({
  type: 'array',
  label,
  arrayFields,
  defaultItemProps,
  max: 12,
  getItemSummary: (item: Record<string, unknown>) => String(item.title || item.name || item.question || item.day || item.label || 'New item'),
});

interface Spec {
  label: string;
  fields: Fields;
  defaults: Record<string, unknown>;
}

const SPECS: Record<string, Spec> = {
  Section: { label: 'Section', fields: { content: { type: 'slot' }, tone, padding: options('Space above and below', [['none', 'None'], ['small', 'Small'], ['large', 'Large']]) }, defaults: { content: [], tone: 'plain', padding: 'large' } },
  Columns: {
    label: 'Columns',
    fields: { columns: options('Number of columns', [['2', 'Two'], ['3', 'Three']]), valign: options('Line up', [['top', 'At the top'], ['center', 'In the middle']]), first: { type: 'slot' }, second: { type: 'slot' }, third: { type: 'slot' } },
    defaults: { columns: '2', valign: 'top', first: [], second: [], third: [] },
  },
  Heading: { label: 'Heading', fields: { subtitle: text('Small line above'), title: text('Heading'), size: options('Size', [['hero', 'Page headline'], ['large', 'Large'], ['medium', 'Medium']]), align }, defaults: { title: 'Your heading', subtitle: '', size: 'large', align: 'left' } },
  Text: { label: 'Description', fields: { text: area('Text (empty line: new paragraph; in a list, one item per line)'), format: options('Format', [['paragraph', 'Paragraph'], ['quote', 'Quote'], ['list', 'Bullet list']]), size: options('Size', [['normal', 'Normal'], ['large', 'Large']]), align }, defaults: { text: 'Tell your customers more here.', format: 'paragraph', size: 'normal', align: 'left' } },
  Button: { label: 'Button', fields: { label: text('Words on the button'), link: link('Opens'), variant: options('Style', [['solid', 'Filled'], ['outline', 'Outline'], ['light', 'Light']]), align }, defaults: { label: 'Contact us', link: '/contact/', secondLabel: '', secondLink: '', variant: 'solid', align: 'left' } },
  ButtonRow: { label: 'Row of buttons', fields: { content: { type: 'slot' }, align }, defaults: { content: [], align: 'left' } },
  Image: {
    label: 'Single picture',
    fields: { image, art, scene, alt: text('Describe the picture'), caption: text('Caption'), shape: options('Shape', [['natural', 'Original'], ['wide', 'Wide'], ['square', 'Square'], ['tall', 'Tall'], ['circle', 'Circle']]), width: options('Width', [['small', 'Small'], ['medium', 'Medium'], ['full', 'Full width']]), align },
    defaults: { image: '', art: 'general', alt: '', caption: '', shape: 'natural', width: 'full', align: 'center' },
  },
  Collage: {
    label: 'Picture collage',
    fields: {
      title: text('Heading'),
      items: { type: 'custom', label: 'Pictures', render: ({ value, onChange }) => <PhotosField value={value as Photo[]} onChange={onChange} /> },
      layout: options('Arrangement', [['grid', 'Even grid'], ['feature', 'One large, others around'], ['strip', 'Side-scrolling row'], ['bento', 'Bento']]),
      columns: options('Pictures across', [['2', 'Two'], ['3', 'Three'], ['4', 'Four']]),
      art,
      shape: options('Shape of each picture', [['square', 'Square'], ['wide', 'Wide'], ['tall', 'Tall']]),
      gap: options('Space between', [['none', 'None'], ['small', 'Small'], ['medium', 'Medium']]),
    },
    defaults: { title: '', items: [], art: 'none', layout: 'grid', columns: '3', shape: 'square', gap: 'small' },
  },
  Hero: {
    label: 'Big banner with picture',
    fields: { eyebrow: text('Small line above'), title: text('Headline'), text: area('Description'), image, art, scene, layout: options('Layout', [['split', 'Words beside picture'], ['centered', 'Centred'], ['full', 'Picture behind the words'], ['poster', 'Very large headline'], ['editorial', 'Magazine page'], ['bento', 'Boxes'], ['card', 'Words on a card over the picture'], ['shelf', 'With products underneath'], ['arch', 'Arched picture'], ['stage', 'Centred, picture below'], ['half', 'Half words, half picture'], ['strip', 'Row of tall pictures'], ['finder', 'With a search box'], ['brief', 'Words beside key facts'], ['quote', 'Words beside a short form'], ['plate', 'One large photograph']]), points: area('Short points (one per line, up to four)'), tone, buttonText: text('Button'), buttonLink: link('Button opens'), secondText: text('Second button'), secondLink: link('Second button opens') },
    defaults: { eyebrow: '', title: 'Your headline', text: '', image: '', art: 'general', scene: '', points: '', layout: 'split', tone: 'plain', buttonText: '', buttonLink: '', secondText: '', secondLink: '' },
  },
  ImageText: {
    label: 'Picture with text',
    fields: { subtitle: text('Small line above'), title: text('Heading'), text: area('Description'), image, art, scene, layout: options('Layout', [['side', 'Side by side'], ['overlap', 'Words over the picture edge'], ['wide', 'Wide picture, words below'], ['panel', 'Picture to the edge']]), imageSide: options('Picture on the', [['left', 'Left'], ['right', 'Right']]), tone, buttonText: text('Button'), buttonLink: link('Button opens') },
    defaults: { subtitle: '', title: 'Your story', text: '', image: '', art: 'general', scene: '', layout: 'side', imageSide: 'left', tone: 'plain', buttonText: '', buttonLink: '' },
  },
  Cards: { label: 'Feature cards', fields: { subtitle: text('Small line above'), title: text('Heading'), layout: options('Layout', [['grid', 'Columns'], ['rows', 'Rows'], ['bento', 'Boxes'], ['split', 'Heading beside']]), tone, items: items('Cards', { icon, title: text('Title'), text: area('Description') }, { icon: 'star', title: 'New card', text: '' }) }, defaults: { subtitle: '', title: 'Why choose us', layout: 'grid', tone: 'plain', items: [{ icon: 'star', title: 'First reason', text: '' }] } },
  Reviews: { label: 'Customer reviews', fields: { title: text('Heading'), layout: options('Layout', [['grid', 'Columns'], ['single', 'One at a time'], ['wall', 'Wall']]), tone, items: items('Reviews', { name: text('Name'), quote: area('What they said') }, { name: 'Customer', quote: '' }) }, defaults: { title: 'What customers say', layout: 'grid', tone: 'soft', items: [] } },
  Products: { label: 'Products', fields: { subtitle: text('Small line above'), title: text('Heading'), text: area('Description'), view: options('Shown as', [['grid', 'Grid'], ['slider', 'Side-scrolling row'], ['feature', 'One large, others around'], ['list', 'Compact list']]), more: text('Words on the link to everything'), count: { type: 'number', label: 'How many to show', min: 1, max: 24 }, tone }, defaults: { subtitle: '', title: 'Popular now', text: '', view: 'grid', more: '', count: 8, tone: 'plain' } },
  Categories: { label: 'Product categories', fields: { subtitle: text('Small line above'), title: text('Heading'), text: area('Description'), view: options('Shown as', [['tiles', 'Picture tiles'], ['circles', 'Circles'], ['menu', 'Price menu'], ['mosaic', 'One large, others around'], ['index', 'Large list'], ['strip', 'Row of buttons']]), tone }, defaults: { subtitle: '', title: 'Shop by category', text: '', view: 'tiles', tone: 'plain' } },
  Faq: { label: 'Questions and answers', fields: { subtitle: text('Small line above'), title: text('Heading'), layout: options('Layout', [['centre', 'Centred'], ['split', 'Heading beside']]), tone, items: items('Questions', { question: text('Question'), answer: area('Answer') }, { question: 'New question', answer: '' }) }, defaults: { subtitle: '', title: 'Common questions', layout: 'centre', tone: 'plain', items: [{ question: 'Do you deliver?', answer: 'Yes, within a few kilometres.' }] } },
  PriceList: { label: 'Price list', fields: { subtitle: text('Small line above'), title: text('Heading'), layout: options('Layout', [['rows', 'List'], ['board', 'Two-column board'], ['split', 'Heading beside list']]), tone, items: items('Prices', { name: text('Item'), note: text('Note'), price: text('Price') }, { name: 'New item', note: '', price: '' }) }, defaults: { subtitle: '', title: 'Our prices', layout: 'rows', tone: 'plain', items: [{ name: 'First item', note: 'A short note', price: '180' }] } },
  Hours: { label: 'Opening hours', fields: { subtitle: text('Small line above'), title: text('Heading'), layout: options('Layout', [['rows', 'List'], ['board', 'Two-column board'], ['split', 'Heading beside list']]), tone, items: items('Days', { day: text('Day'), time: text('Hours') }, { day: 'New day', time: '' }) }, defaults: { subtitle: '', title: 'Opening hours', layout: 'rows', tone: 'plain', items: [{ day: 'Monday to Saturday', time: '7am to 7pm' }, { day: 'Sunday', time: 'Closed' }] } },
  Team: { label: 'Team', fields: { subtitle: text('Small line above'), title: text('Heading'), layout: options('Layout', [['circles', 'Round pictures'], ['cards', 'Tall cards'], ['rows', 'Rows']]), tone, items: items('People', { name: text('Name'), role: text('What they do'), image }, { name: 'New person', role: '', image: '' }) }, defaults: { subtitle: '', title: 'Meet the team', layout: 'circles', tone: 'plain', items: [{ name: 'Your name', role: 'Owner', image: '' }] } },
  Stats: { label: 'Big numbers', fields: { subtitle: text('Small line above'), title: text('Heading'), layout: options('Layout', [['row', 'Row'], ['ledger', 'Boxes'], ['giant', 'Very large']]), tone, items: items('Numbers', { value: text('Number'), label: text('What it counts') }, { value: '10+', label: 'New number' }) }, defaults: { subtitle: '', title: '', layout: 'row', tone: 'plain', items: [{ value: '10+', label: 'years here' }, { value: '500', label: 'happy customers' }, { value: '4.8', label: 'average rating' }] } },
  Steps: { label: 'Numbered steps', fields: { subtitle: text('Small line above'), title: text('Heading'), layout: options('Layout', [['grid', 'Columns'], ['path', 'Path'], ['cards', 'Cards']]), tone, items: items('Steps', { title: text('Title'), text: area('Description') }, { title: 'New step', text: '' }) }, defaults: { subtitle: '', title: 'How it works', layout: 'grid', tone: 'plain', items: [{ title: 'Choose', text: 'Pick what you like.' }, { title: 'Order', text: 'Tell us when you want it.' }, { title: 'Collect', text: 'It is ready and waiting.' }] } },
  Plans: { label: 'Packages and prices', fields: { subtitle: text('Small line above'), title: text('Heading'), layout: options('Layout', [['cards', 'Cards'], ['spotlight', 'Middle one stands out'], ['rows', 'Rows']]), tone, items: items('Packages', { name: text('Name'), price: text('Price'), features: area('What is included (one per line)'), buttonText: text('Button'), buttonLink: link('Button opens') }, { name: 'New package', price: '', features: '', buttonText: 'Choose', buttonLink: '/contact/' }) }, defaults: { subtitle: '', title: 'Pick a package', layout: 'cards', tone: 'plain', items: [{ name: 'Small', price: '499', features: 'First thing\nSecond thing', buttonText: 'Choose', buttonLink: '/contact/' }, { name: 'Large', price: '999', features: 'Everything in Small\nAnd more', buttonText: 'Choose', buttonLink: '/contact/' }] } },
  Marquee: { label: 'Moving words', fields: { tone, items: items('Words', { title: text('Words') }, { title: 'New words' }) }, defaults: { tone: 'plain', items: [{ title: 'Fresh every day' }, { title: 'Made with care' }, { title: 'Order ahead' }] } },
  Banner: { label: 'Offer strip', fields: { title: text('Heading'), text: area('Description'), layout: options('Layout', [['strip', 'Strip'], ['picture', 'With a picture'], ['ticket', 'Ticket'], ['giant', 'Very large words']]), image, art, scene, buttonText: text('Button'), buttonLink: link('Button opens') }, defaults: { title: 'Ready to order?', text: '', layout: 'strip', image: '', art: 'general', scene: '', buttonText: 'Contact us', buttonLink: '/contact/' } },
  Showcase: {
    label: 'Pictures with words',
    fields: { subtitle: text('Small line above'), title: text('Heading'), layout: options('Layout', [['grid', 'Columns'], ['mosaic', 'Mosaic'], ['rows', 'Rows'], ['slider', 'Side-scrolling row'], ['overlay', 'Words on the picture']]), tone, art, items: items('Pictures', { image, scene, title: text('Title'), text: area('Description'), note: text('Small line'), link: link('Opens') }, { image: '', scene: '', title: 'New picture', text: '', note: '', link: '' }) },
    defaults: { subtitle: '', title: 'A closer look', layout: 'mosaic', tone: 'plain', art: 'general', items: [{ image: '', scene: 'item0', title: 'First thing', text: 'A few words about it.', note: '', link: '' }, { image: '', scene: 'item1', title: 'Second thing', text: 'A few words about it.', note: '', link: '' }, { image: '', scene: 'item2', title: 'Third thing', text: 'A few words about it.', note: '', link: '' }] },
  },
  Visit: {
    label: 'Come and visit',
    fields: { subtitle: text('Small line above'), title: text('Heading'), text: area('Description'), tone, image, art, scene, items: items('Facts', { label: text('What'), value: text('Answer') }, { label: 'New fact', value: '' }), buttonText: text('Button'), buttonLink: link('Button opens') },
    defaults: { subtitle: '', title: 'Come and see us', text: '', tone: 'plain', image: '', art: 'general', scene: '', items: [{ label: 'Parking', value: 'In front of the shop' }, { label: 'Open', value: 'Monday to Saturday' }], buttonText: 'Contact us', buttonLink: '/contact/' },
  },
  Spacer: { label: 'Empty space', fields: { size: options('Height', [['small', 'Small'], ['medium', 'Medium'], ['large', 'Large']]) }, defaults: { size: 'medium' } },
  Divider: { label: 'Dividing line', fields: {}, defaults: {} },
};

const uid = () => Math.random().toString(36).slice(2, 10);
const SPLITTABLE: Record<string, 'hero' | 'imageText' | 'cta'> = { Hero: 'hero', ImageText: 'imageText', Banner: 'cta' };

/** Library entries that are a block with different starting settings. Saved pages hold the base type. */
const VARIANTS: Record<string, { base: string; label: string; defaults: () => Record<string, unknown> }> = {
  TextLead: { base: 'Text', label: 'Large intro text', defaults: () => ({ size: 'large' }) },
  TextQuote: { base: 'Text', label: 'Quote', defaults: () => ({ format: 'quote', text: 'The best shop in town.' }) },
  TextList: { base: 'Text', label: 'Bullet list', defaults: () => ({ format: 'list', text: 'First point\nSecond point\nThird point' }) },
  ButtonOutline: { base: 'Button', label: 'Outline button', defaults: () => ({ variant: 'outline' }) },
  ButtonPair: {
    base: 'ButtonRow',
    label: 'Two buttons',
    defaults: () => ({ content: [['Contact us', '/contact/', 'solid'], ['See products', '/product/', 'outline']].map(([label, to, variant]) => ({ type: 'Button', props: { id: `Button-${uid()}`, label, link: to, variant, align: 'left', secondLabel: '', secondLink: '' } })) }),
  },
  ImageCircle: { base: 'Image', label: 'Round picture', defaults: () => ({ shape: 'circle', width: 'small' }) },
  ImageWide: { base: 'Image', label: 'Wide picture', defaults: () => ({ shape: 'wide' }) },
  CollageBento: { base: 'Collage', label: 'Bento', defaults: () => ({ layout: 'bento' }) },
  CollageFeature: { base: 'Collage', label: 'One large, others around', defaults: () => ({ layout: 'feature' }) },
  CollageStrip: { base: 'Collage', label: 'Scrolling row', defaults: () => ({ layout: 'strip' }) },
  BuildHero: { base: 'Section', label: 'Headline and picture', defaults: () => preset('hero', { eyebrow: 'Welcome', title: 'Your headline', text: 'A few words about your shop.', buttonText: 'Shop now', buttonLink: '/product/', art: 'bakery' }) },
  BuildImageText: { base: 'Section', label: 'Picture and words', defaults: () => preset('imageText', { title: 'Your story', text: 'How it all began.', buttonText: 'Contact us', buttonLink: '/contact/', art: 'bakery' }) },
  BuildCards: { base: 'Section', label: 'Three columns', defaults: () => preset('cards', { title: 'Why choose us' }) },
  BuildCta: { base: 'Section', label: 'Call to action', defaults: () => preset('cta', { title: 'Ready to order?', text: 'We would love to hear from you.', buttonText: 'Contact us', buttonLink: '/contact/' }) },
};

function preset(kind: Parameters<typeof composed>[0], props: Record<string, unknown>): Record<string, unknown> {
  const { id: _id, ...rest } = composed(kind, props, uid).props;
  return rest;
}

/** The saved form of the editor's content: variants become their base block. */
export function toSaved(blocks: unknown): BlockData[] {
  return (Array.isArray(blocks) ? (blocks as BlockData[]) : []).map((b) => {
    const type = VARIANTS[b.type]?.base ?? b.type;
    const props: Record<string, unknown> = { ...b.props, id: b.props.id ?? `${type}-${uid()}` };
    for (const slot of SLOTS[type] ?? []) if (props[slot]) props[slot] = toSaved(props[slot]);
    return { type, props };
  });
}

/** Which parts of each block have ready-made styles. Containers reach everything inside them. */
export const EVERY_LOOK: LookKind[] = ['section', 'button', 'heading', 'text', 'label', 'card', 'product', 'category', 'image', 'gallery', 'review', 'price', 'faq', 'stat', 'steps', 'list', 'team', 'marquee', 'divider'];
export const LOOKS_FOR: Record<string, LookKind[]> = {
  Hero: ['button', 'heading', 'label', 'text', 'image', 'section'], ImageText: ['button', 'heading', 'label', 'text', 'image', 'section'],
  Heading: ['heading', 'label', 'section'], Text: ['text', 'section'], ButtonRow: ['button', 'section'], Button: ['button', 'section'], Image: ['image', 'section'],
  Collage: ['gallery', 'image', 'heading', 'section'], Spacer: ['section'], Divider: ['divider'],
  Cards: ['card', 'heading', 'label', 'section'], Reviews: ['review', 'card', 'heading', 'section'], Faq: ['faq', 'heading', 'label', 'section'],
  PriceList: ['list', 'heading', 'label', 'section'], Hours: ['list', 'heading', 'label', 'section'], Team: ['team', 'image', 'heading', 'section'],
  Banner: ['button', 'heading', 'section'], Showcase: ['heading', 'label', 'section'], Visit: ['button', 'heading', 'label', 'section'], Stats: ['stat', 'heading', 'section'], Steps: ['steps', 'heading', 'label', 'section'],
  Plans: ['price', 'button', 'heading', 'section'], Marquee: ['marquee', 'section'],
  Products: ['product', 'card', 'image', 'button', 'heading', 'section'], Categories: ['category', 'image', 'heading', 'section'],
};

export function builderConfig(env: BuilderEnv): Config {
  // Starting drawings follow the kind of shop.
  const suited = (props: Record<string, unknown>) => (props.art === 'bakery' || props.art === 'general' ? { ...props, art: env.kind ?? 'general' } : props);
  const component = (type: string, spec: Spec) => {
    const Block = BLOCKS[type]!;
    const split = SPLITTABLE[type];
    const fields: Fields = {
      ...(split ? { split: { type: 'custom', label: 'Pieces', render: () => <SplitField build={(props) => composed(split, props, uid)} /> } } : {}),
      ...spec.fields,
      design: { type: 'custom', label: 'Design', render: ({ value, onChange }) => <DesignField value={value as Design} onChange={onChange} looks={LOOKS_FOR[type] ?? EVERY_LOOK} /> },
      keep: { type: 'custom', label: 'Reuse', render: () => <SaveSectionField /> },
    };
    return {
      label: spec.label,
      fields,
      defaultProps: suited(spec.defaults),
      render: (props: Record<string, unknown>) => {
        const block =
          type === 'Collage' && (props.art ?? 'none') === 'none' && !(props.items as Photo[] | undefined)?.length ? (
            <p className="b-block wrap empty-note">Add pictures to your collage in the panel on the right.</p>
          ) : (
            <Block {...props} env={env} {...(type === 'Hero' || (type === 'Heading' && props.size === 'hero') ? { primary: true } : {})} />
          );
        const css = designCss(props.id, props.design);
        return css ? (
          <div className={designClass(props.id)}>
            <style>{css}</style>
            {block}
          </div>
        ) : (
          block
        );
      },
    };
  };
  const components = Object.fromEntries(Object.entries(SPECS).map(([type, spec]) => [type, component(type, spec)]));
  for (const [key, v] of Object.entries(VARIANTS)) {
    const base = SPECS[v.base]!;
    const item = component(v.base, { ...base, label: v.label });
    // Sections arrive already filled; everything else is the base settings with a few changed.
    components[key] = { ...item, defaultProps: suited({ ...base.defaults, ...v.defaults() }) };
  }
  return {
    categories: {
      layout: { defaultExpanded: false, title: 'Layout', components: ['Section', 'Columns', 'Spacer', 'Divider'] },
      words: { defaultExpanded: false, title: 'Text', components: ['Heading', 'Text', 'TextLead', 'TextQuote', 'TextList'] },
      buttons: { defaultExpanded: false, title: 'Buttons', components: ['Button', 'ButtonOutline', 'ButtonPair'] },
      images: { defaultExpanded: false, title: 'Images', components: ['Image', 'ImageWide', 'ImageCircle', 'Collage', 'CollageBento', 'CollageFeature', 'CollageStrip'] },
      editable: { title: 'Sections you can rearrange', components: ['BuildHero', 'BuildImageText', 'BuildCards', 'BuildCta'] },
      ready: { defaultExpanded: false, title: 'One-piece sections', components: ['Hero', 'ImageText', 'Showcase', 'Cards', 'Reviews', 'Faq', 'PriceList', 'Hours', 'Team', 'Visit', 'Banner'] },
      shop: { title: 'Your shop', components: ['Products', 'Categories'] },
    },
    components,
    // What the right-hand panel says while nothing is selected.
    root: {
      fields: {
        hint: {
          type: 'custom',
          render: () => (
            <div className="builder-image select-hint">
              <strong>Please select a part of the page to start editing</strong>
              <p>Click any heading, picture or section on the page. To add something new, open “Add new” in the panel on the left.</p>
            </div>
          ),
        },
      },
    },
  } as Config;
}
