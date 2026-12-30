'use client';

import type { Config, Field } from '@puckeditor/core';
import { BLOCKS, SLOTS, type BuilderEnv } from '@website-platform/templates/dist/builder/blocks';
import { ImageField, PhotosField, type Photo } from './ImageField';

type Fields = Record<string, Field>;

const text = (label: string): Field => ({ type: 'text', label });
const area = (label: string): Field => ({ type: 'textarea', label });
const options = (label: string, list: Array<[string, string]>): Field => ({ type: 'select', label, options: list.map(([value, l]) => ({ value, label: l })) });
const link = (label: string): Field => text(`${label} (web address, or a page such as /contact/)`);
const image: Field = { type: 'custom', label: 'Picture', render: ({ value, onChange }) => <ImageField value={value as string} onChange={onChange} /> };

const align = options('Alignment', [['left', 'Left'], ['center', 'Centre'], ['right', 'Right']]);
const tone = options('Background', [['plain', 'Plain'], ['soft', 'Soft'], ['brand', 'Brand colour'], ['dark', 'Dark']]);
const art = options('Drawing to use when there is no picture', [['bakery', 'Bakery'], ['instrument', 'Music'], ['general', 'General'], ['none', 'None']]);
const icon = options('Icon', ['wheat', 'clock', 'gift', 'truck', 'shield', 'leaf', 'heart', 'star'].map((i) => [i, i]));
const items = (label: string, arrayFields: Fields, defaultItemProps: Record<string, string>): Field => ({
  type: 'array',
  label,
  arrayFields,
  defaultItemProps,
  max: 12,
  getItemSummary: (item: Record<string, unknown>) => String(item.title || item.name || 'New item'),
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
  Heading: { label: 'Heading', fields: { subtitle: text('Small line above'), title: text('Heading'), size: options('Size', [['large', 'Large'], ['medium', 'Medium']]), align }, defaults: { title: 'Your heading', subtitle: '', size: 'large', align: 'left' } },
  Text: { label: 'Description', fields: { text: area('Text (leave an empty line between paragraphs)'), size: options('Size', [['normal', 'Normal'], ['large', 'Large']]), align }, defaults: { text: 'Tell your customers more here.', size: 'normal', align: 'left' } },
  Button: { label: 'Button', fields: { label: text('Words on the button'), link: link('Opens'), variant: options('Style', [['solid', 'Filled'], ['outline', 'Outline'], ['light', 'Light']]), align }, defaults: { label: 'Contact us', link: '/contact/', variant: 'solid', align: 'left' } },
  Image: {
    label: 'Picture',
    fields: { image, art, alt: text('Describe the picture'), caption: text('Caption'), shape: options('Shape', [['natural', 'Original'], ['wide', 'Wide'], ['square', 'Square'], ['tall', 'Tall'], ['circle', 'Circle']]), width: options('Width', [['small', 'Small'], ['medium', 'Medium'], ['full', 'Full width']]), align },
    defaults: { image: '', art: 'general', alt: '', caption: '', shape: 'natural', width: 'full', align: 'center' },
  },
  Collage: {
    label: 'Picture collage',
    fields: {
      title: text('Heading'),
      items: { type: 'custom', label: 'Pictures', render: ({ value, onChange }) => <PhotosField value={value as Photo[]} onChange={onChange} /> },
      layout: options('Arrangement', [['grid', 'Even grid'], ['feature', 'One large, others around'], ['strip', 'Side-scrolling row']]),
      columns: options('Pictures across', [['2', 'Two'], ['3', 'Three'], ['4', 'Four']]),
      shape: options('Shape of each picture', [['square', 'Square'], ['wide', 'Wide'], ['tall', 'Tall']]),
      gap: options('Space between', [['none', 'None'], ['small', 'Small'], ['medium', 'Medium']]),
    },
    defaults: { title: '', items: [], layout: 'grid', columns: '3', shape: 'square', gap: 'small' },
  },
  Hero: {
    label: 'Big banner with picture',
    fields: { eyebrow: text('Small line above'), title: text('Headline'), text: area('Description'), image, art, layout: options('Layout', [['split', 'Words beside picture'], ['centered', 'Centred']]), tone, buttonText: text('Button'), buttonLink: link('Button opens'), secondText: text('Second button'), secondLink: link('Second button opens') },
    defaults: { eyebrow: '', title: 'Your headline', text: '', image: '', art: 'general', layout: 'split', tone: 'plain', buttonText: '', buttonLink: '', secondText: '', secondLink: '' },
  },
  ImageText: {
    label: 'Picture with text',
    fields: { subtitle: text('Small line above'), title: text('Heading'), text: area('Description'), image, art, imageSide: options('Picture on the', [['left', 'Left'], ['right', 'Right']]), tone, buttonText: text('Button'), buttonLink: link('Button opens') },
    defaults: { subtitle: '', title: 'Your story', text: '', image: '', art: 'general', imageSide: 'left', tone: 'plain', buttonText: '', buttonLink: '' },
  },
  Cards: { label: 'Feature cards', fields: { subtitle: text('Small line above'), title: text('Heading'), tone, items: items('Cards', { icon, title: text('Title'), text: area('Description') }, { icon: 'star', title: 'New card', text: '' }) }, defaults: { subtitle: '', title: 'Why choose us', tone: 'plain', items: [{ icon: 'star', title: 'First reason', text: '' }] } },
  Reviews: { label: 'Customer reviews', fields: { title: text('Heading'), tone, items: items('Reviews', { name: text('Name'), quote: area('What they said') }, { name: 'Customer', quote: '' }) }, defaults: { title: 'What customers say', tone: 'soft', items: [] } },
  Products: { label: 'Products', fields: { title: text('Heading'), text: area('Description'), count: { type: 'number', label: 'How many to show', min: 1, max: 24 }, tone }, defaults: { title: 'Popular now', text: '', count: 8, tone: 'plain' } },
  Categories: { label: 'Product categories', fields: { title: text('Heading'), text: area('Description'), tone }, defaults: { title: 'Shop by category', text: '', tone: 'plain' } },
  Banner: { label: 'Offer strip', fields: { title: text('Heading'), text: area('Description'), buttonText: text('Button'), buttonLink: link('Button opens') }, defaults: { title: 'Ready to order?', text: '', buttonText: 'Contact us', buttonLink: '/contact/' } },
  Spacer: { label: 'Empty space', fields: { size: options('Height', [['small', 'Small'], ['medium', 'Medium'], ['large', 'Large']]) }, defaults: { size: 'medium' } },
  Divider: { label: 'Dividing line', fields: {}, defaults: {} },
};

export function builderConfig(env: BuilderEnv): Config {
  const components = Object.fromEntries(
    Object.entries(SPECS).map(([type, spec]) => {
      const Block = BLOCKS[type]!;
      return [type, {
        label: spec.label,
        fields: spec.fields,
        defaultProps: spec.defaults,
        render: (props: Record<string, unknown>) =>
          type === 'Collage' && !(props.items as Photo[] | undefined)?.length ? (
            <p className="b-block wrap empty-note">Add pictures to your collage in the panel on the right.</p>
          ) : (
            <Block {...props} env={env} {...(type === 'Hero' ? { primary: true } : {})} />
          ),
      }];
    }),
  );
  return {
    categories: {
      layout: { title: 'Layout', components: ['Section', 'Columns', 'Spacer', 'Divider'] },
      basic: { title: 'Words and pictures', components: ['Heading', 'Text', 'Button', 'Image', 'Collage'] },
      ready: { title: 'Ready-made sections', components: ['Hero', 'ImageText', 'Cards', 'Reviews', 'Banner'] },
      shop: { title: 'Your shop', components: ['Products', 'Categories'] },
    },
    components,
    root: { fields: {} },
  } as Config;
}

export { SLOTS };
