/**
 * Ready-made sections made of separate blocks, so every heading, picture and button inside can be
 * moved, edited or removed. Also used to split a one-piece banner into its parts. Browser-safe.
 */
import type { BlockData } from './blocks';

type Props = Record<string, unknown>;
const s = (v: unknown) => (typeof v === 'string' ? v : '');

/**
 * A button block holding two buttons becomes a row of two separate ones, so that each can be selected
 * and changed by itself. Everything else is returned as it was.
 */
export function unpair(blocks: BlockData[], id: () => string): BlockData[] {
  return blocks.map((block) => {
    const p = block.props as Props;
    if (block.type === 'Button' && s(p.secondLabel)) {
      const one = (label: string, link: string, variant: string): BlockData => ({ type: 'Button', props: { id: `Button-${id()}`, label, link, variant, align: 'left', secondLabel: '', secondLink: '' } });
      return {
        type: 'ButtonRow',
        props: { id: s(p.id), align: s(p.align) || 'left', ...(p.design ? { design: p.design } : {}), content: [one(s(p.label), s(p.link), s(p.variant) || 'solid'), one(s(p.secondLabel), s(p.secondLink), 'outline')] },
      };
    }
    const props: Props = { ...p };
    for (const [key, value] of Object.entries(props)) {
      if (Array.isArray(value) && typeof (value[0] as BlockData | undefined)?.type === 'string') props[key] = unpair(value as BlockData[], id);
    }
    return { type: block.type, props };
  });
}

export function composed(kind: 'hero' | 'imageText' | 'cta' | 'cards', p: Props, id: () => string): BlockData {
  const block = (type: string, props: Props): BlockData => ({ type, props: { id: `${type}-${id()}`, ...props } });
  const heading = (size: string, align = 'left') => block('Heading', { title: s(p.title), subtitle: s(p.eyebrow) || s(p.subtitle), size, align });
  const text = (align = 'left') => block('Text', { text: s(p.text), size: 'large', format: 'paragraph', align });
  const button = (label: unknown, link: unknown, variant: string, align = 'left', secondLabel?: unknown, secondLink?: unknown) =>
    s(label) ? unpair([block('Button', { label: s(label), link: s(link), secondLabel: s(secondLabel), secondLink: s(secondLink), variant, align })], id) : [];
  const picture = () => block('Image', { image: s(p.image), art: s(p.art) || 'general', alt: s(p.title), caption: '', shape: 'natural', width: 'full', align: 'center' });
  const columns = (first: BlockData[], second: BlockData[], third: BlockData[] = []) =>
    block('Columns', { columns: third.length ? '3' : '2', valign: third.length ? 'top' : 'center', first, second, third });
  const section = (content: BlockData[], tone = s(p.tone) || 'plain') => block('Section', { tone, padding: 'large', content });

  if (kind === 'cta') return section([heading('large', 'center'), text('center'), ...button(p.buttonText, p.buttonLink, 'light', 'center')], 'brand');
  if (kind === 'cards') {
    const card = (title: string) => [block('Heading', { title, subtitle: '', size: 'medium', align: 'center' }), block('Text', { text: 'Say why this matters to your customers.', size: 'normal', format: 'paragraph', align: 'center' })];
    return section([heading('large', 'center'), columns(card('First reason'), card('Second reason'), card('Third reason'))]);
  }
  const words = [heading(kind === 'hero' ? 'hero' : 'large'), text(), ...button(p.buttonText, p.buttonLink, kind === 'hero' ? 'solid' : 'outline', 'left', p.secondText, p.secondLink)];
  const flipped = kind === 'imageText' && p.imageSide !== 'right';
  return section([flipped ? columns([picture()], words) : columns(words, [picture()])]);
}
