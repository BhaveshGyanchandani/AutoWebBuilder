/**
 * The second tier of each kind of business. Every entry takes the other tier's design for that kind, keeps
 * what is true of the trade (its lists, steps, hours and pages) and changes the name, opening words,
 * colours, type, frame and the order and shape of the home page.
 *
 * Luxury: pictures only where there is a photograph, much space, the story and details before the stock.
 * Normal: bright, compact, what is on sale and what it costs first.
 */
import type { BlockData } from '../builder/blocks';
import { studioTemplate, type StudioDesign } from '../studio-kit/design';
import type { Composer } from '../studio-kit/home';
import type { TemplateModule } from '../types';
import { cafe01 } from '../cafe-01';
import { grocery01 } from '../grocery-01';
import { sweets01 } from '../sweets-01';
import { kitchen01 } from '../kitchen-01';
import { organic01 } from '../organic-01';
import { icecream01 } from '../icecream-01';
import { spices01 } from '../spices-01';
import { footwear01 } from '../footwear-01';
import { barber01 } from '../barber-01';
import { optical01 } from '../optical-01';
import { decor01 } from '../decor-01';
import { nursery01 } from '../nursery-01';
import { crafts01 } from '../crafts-01';
import { hardware01 } from '../hardware-01';
import { repair01 } from '../repair-01';
import { removals01 } from '../removals-01';
import { gym01 } from '../gym-01';
import { yoga01 } from '../yoga-01';
import { clinic01 } from '../clinic-01';
import { pharmacy01 } from '../pharmacy-01';
import { sports01 } from '../sports-01';
import { instrument01 } from '../instrument-01';
import { flowers01 } from '../flowers-01';
import { books01 } from '../books-01';
import { ecommerce03 } from '../ecommerce-03';
import { electronics01 } from '../electronics-01';
import { toys01 } from '../toys-01';
import { pets01 } from '../pets-01';
import { stationery01 } from '../stationery-01';
import { auto01 } from '../auto-01';
import { studio01 } from '../studio-01';
import { education01 } from '../education-01';
import { driving01 } from '../driving-01';
import { events01 } from '../events-01';
import { consulting01 } from '../consulting-01';
import { realestate01 } from '../realestate-01';
import { travel01 } from '../travel-01';
import { tasting01 } from '../tasting-01';
import { restaurant02 } from '../restaurant-02';
import { fashion01 } from '../fashion-01';
import { salon01 } from '../salon-01';
import { jewel01 } from '../jewel-01';
import { atelier01 } from '../atelier-01';
import { architect01 } from '../architect-01';
import { ethnic01 } from '../ethnic-01';
import { beauty01 } from '../beauty-01';
import { furniture01 } from '../furniture-01';
import { interior01 } from '../interior-01';
import { photography01 } from '../photography-01';
import { hotel01 } from '../hotel-01';

type Look = Pick<StudioDesign, 'id' | 'name' | 'description' | 'theme' | 'accentInk' | 'night' | 'head' | 'body' | 'header' | 'footer' | 'card'> & { title: string; text: string };
type Base = TemplateModule & { design: StudioDesign };

const LUXURY_ORDER = ['ImageText', 'Showcase', 'PriceList', 'Plans', 'Steps', 'Products', 'Hours', 'Team', 'Cards', 'Categories', 'Stats', 'Collage', 'Visit', 'Reviews', 'Faq'];
const NORMAL_ORDER = ['Categories', 'Products', 'PriceList', 'Plans', 'Hours', 'Steps', 'Showcase', 'ImageText', 'Cards', 'Team', 'Stats', 'Collage', 'Visit', 'Reviews', 'Faq', 'Banner'];

/** The base design's blocks, in the tier's order. Extras go only while the page stays long enough. */
function arrange(blocks: Array<BlockData | null>, order: string[], unwanted: string[]): BlockData[] {
  const [hero, ...rest] = blocks.filter((b): b is BlockData => b !== null);
  const kept = [...rest];
  for (const type of unwanted) {
    for (let i = kept.length - 1; i >= 0 && kept.length > 9; i--) if (kept[i]!.type === type) kept.splice(i, 1);
  }
  const rank = (b: BlockData) => { const i = order.indexOf(b.type); return i < 0 ? order.length : i; };
  return [hero!, ...kept.sort((a, b) => rank(a) - rank(b))];
}

const set = (b: BlockData, props: Record<string, unknown>): BlockData => ({ ...b, props: { ...b.props, ...props } });

function edition(base: Base, look: Look, home: (h: Composer) => BlockData[], extra: Partial<StudioDesign>): TemplateModule {
  const { title, text, ...style } = look;
  const d = base.design;
  return studioTemplate({
    ...d,
    ...style,
    ...extra,
    version: '1.0.0',
    copy: { ...d.copy, hero: { ...d.copy.hero, eyebrow: '', title, text } },
    // A base that opens with plain text gets a real opening, so that this edition's headline is used.
    home: (h) => home(h).map((b, i) => (i === 0 && b.type !== 'Hero' ? h.hero('plate') : b)).map((b) => {
      if (b.type !== 'Hero') return b;
      // This edition's own opening words, and a photograph where the layout expects a picture.
      const layout = String(b.props.layout);
      const rows = layout === 'brief' || layout === 'plate';
      const picture = b.props.image || (rows ? '' : d.assets?.[0] ? `/${d.assets[0].path}` : '');
      return set(b, { title, text, image: picture, points: rows ? b.props.points : String(b.props.points ?? '').replace(/\|/g, ': ') });
    }),
  });
}

function lux(base: Base, look: Look, n: number): TemplateModule {
  const photos = !!base.design.assets;
  const hero = (photos ? ['editorial', 'half', 'split'] : ['brief', 'plate'])[n % (photos ? 3 : 2)]!;
  const whole = (h: Composer) => {
    const blocks = arrange(base.design.home(h), LUXURY_ORDER, ['Marquee', 'Banner', 'Stats']);
    // A short page gains the shop's own story after the opening.
    return blocks.length < 9 ? [blocks[0]!, h.story('side'), ...blocks.slice(1)] : blocks;
  };
  return edition(base, look, (h) => whole(h).map((b) => {
    if (b.type === 'Hero') return set(b, { layout: hero });
    if (b.type === 'Cards') return set(b, { layout: 'rows', tone: 'plain' });
    if (b.type === 'Products') return set(b, { view: 'list', tone: 'plain' });
    if (b.type === 'Categories') return set(b, { view: n % 2 ? 'index' : 'menu' });
    return b;
  }), {
    plain: true,
    view: 'list',
    about: (['letter', 'half', 'wide'] as const)[n % 3]!,
    contact: (['split', 'poster'] as const)[n % 2]!,
    css: `h1,h2,h3{font-weight:400;letter-spacing:-.015em}:root{--fs-hero:clamp(2.8rem,6vw,5.6rem);--lh-hero:1;--fs-h2:clamp(2rem,3.8vw,3.4rem);--sec:clamp(76px,9vw,140px)}.btn{border-radius:0;text-transform:uppercase;letter-spacing:.14em;font-size:.78rem}.card-title{font:400 1.3rem/1.25 var(--serif)}`,
  });
}

function normal(base: Base, look: Look, n: number): TemplateModule {
  const hero = (['split', 'card', 'half', 'stage', 'strip'] as const)[n % 5]!;
  return edition(base, look, (h) => arrange(base.design.home(h), NORMAL_ORDER, ['Marquee']).map((b) => {
    if (b.type === 'Hero') return set(b, { layout: hero });
    if (b.type === 'Cards') return set(b, { layout: 'grid', tone: 'soft' });
    if (b.type === 'Products') return set(b, { view: 'grid' });
    if (b.type === 'Categories') return set(b, { view: n % 2 ? 'circles' : 'tiles' });
    return b;
  }), {
    view: 'grid',
    about: (['half', 'strip', 'arch'] as const)[n % 3]!,
    contact: (['cards', 'panel'] as const)[n % 2]!,
    css: `h1,h2,h3{font-weight:800;letter-spacing:-.03em}:root{--fs-hero:clamp(2.5rem,5.4vw,4.8rem);--lh-hero:1.02;--fs-h2:clamp(1.8rem,3.2vw,2.7rem);--sec:clamp(48px,6vw,84px)}.btn{border-radius:999px}.card-title{font-weight:700}`,
  });
}

export const EDITIONS: TemplateModule[] = [
  lux(cafe01, { id: 'cafe-02', name: 'The Morning Room', title: 'Coffee, poured without hurry.', text: 'Single-origin beans, a short menu and a table that stays yours.', description: 'A quiet, type-led design: single-origin beans, a short menu and a table that stays yours.', theme: { primary: '#1d1b18', accent: '#7d5f3b', bg: '#faf8f4', surface: '#ffffff', alt: '#f0ece4', ink: '#1d1b18', muted: '#5b554c', line: '#ddd6c9', dark: '#1d1b18', radius: '0px' }, accentInk: '#6b5030', night: false, head: 'instrumentSerif', body: 'figtree', header: 'stack', footer: 'colophon', card: 'line' }, 0),
  lux(grocery01, { id: 'grocery-02', name: 'The Larder', title: 'Fewer things, chosen well.', text: 'A provisions shop that tastes everything before it reaches the shelf.', description: 'A quiet, type-led design: a provisions shop that tastes everything before it reaches the shelf.', theme: { primary: '#d9bd8a', accent: '#d9bd8a', bg: '#14130f', surface: '#1d1b16', alt: '#191813', ink: '#f2ede2', muted: '#b4ad9d', line: '#38342b', dark: '#0c0b08', radius: '0px' }, accentInk: '#d9bd8a', night: true, head: 'bodoniModa', body: 'figtree', header: 'index', footer: 'centre', card: 'plain' }, 1),
  lux(sweets01, { id: 'sweets-02', name: 'Kesar & Co.', title: 'Sweets worth unwrapping slowly.', text: 'Small batches in pure ghee, boxed by hand on the day they are made.', description: 'A quiet, type-led design: small batches in pure ghee, boxed by hand on the day they are made.', theme: { primary: '#20322b', accent: '#8a6a2f', bg: '#f4f5f0', surface: '#ffffff', alt: '#e7eae1', ink: '#18211d', muted: '#4f5a53', line: '#cfd5ca', dark: '#18211d', radius: '0px' }, accentInk: '#6d5220', night: false, head: 'cormorant', body: 'outfit', header: 'split', footer: 'light', card: 'square' }, 2),
  lux(kitchen01, { id: 'kitchen-02', name: 'Home Table', title: 'A home meal, properly served.', text: 'Seasonal lunches and dinners cooked the same morning and delivered with care.', description: 'A quiet, type-led design: seasonal lunches and dinners cooked the same morning and delivered with care.', theme: { primary: '#e3b7a0', accent: '#e3b7a0', bg: '#201418', surface: '#2a1b21', alt: '#26181d', ink: '#f6ece8', muted: '#bfa9ab', line: '#45303a', dark: '#150c0f', radius: '0px' }, accentInk: '#e3b7a0', night: true, head: 'marcellus', body: 'outfit', header: 'bar', footer: 'slim', card: 'frame' }, 3),
  lux(organic01, { id: 'organic-02', name: 'Orchard Lane', title: 'From one field to your table.', text: 'Weekly produce from named farms, picked to order and packed by hand.', description: 'A quiet, type-led design: weekly produce from named farms, picked to order and packed by hand.', theme: { primary: '#1f2a44', accent: '#8a5a3c', bg: '#f7f6f3', surface: '#ffffff', alt: '#eceae4', ink: '#151c2e', muted: '#50566a', line: '#d8d5cc', dark: '#151c2e', radius: '0px' }, accentInk: '#704527', night: false, head: 'gloock', body: 'figtree', header: 'stack', footer: 'colophon', card: 'line' }, 4),
  lux(icecream01, { id: 'icecream-02', name: 'Cold Room', title: 'Ice cream, made in small churns.', text: 'Few flavours at a time, each from ingredients we can name.', description: 'A quiet, type-led design: few flavours at a time, each from ingredients we can name.', theme: { primary: '#1d1b18', accent: '#7d5f3b', bg: '#faf8f4', surface: '#ffffff', alt: '#f0ece4', ink: '#1d1b18', muted: '#5b554c', line: '#ddd6c9', dark: '#1d1b18', radius: '0px' }, accentInk: '#6b5030', night: false, head: 'dmSerifDisplay', body: 'archivo', header: 'stack', footer: 'centre', card: 'plain' }, 5),
  lux(spices01, { id: 'spices-02', name: 'The Spice Cabinet', title: 'Single farm. Single harvest.', text: 'Whole spices and leaf tea, dated, sealed and sent in small lots.', description: 'A quiet, type-led design: whole spices and leaf tea, dated, sealed and sent in small lots.', theme: { primary: '#d9bd8a', accent: '#d9bd8a', bg: '#14130f', surface: '#1d1b16', alt: '#191813', ink: '#f2ede2', muted: '#b4ad9d', line: '#38342b', dark: '#0c0b08', radius: '0px' }, accentInk: '#d9bd8a', night: true, head: 'italiana', body: 'figtree', header: 'index', footer: 'light', card: 'square' }, 6),
  lux(footwear01, { id: 'footwear-02', name: 'Last & Welt', title: 'Made to be resoled.', text: 'A small range of well-built pairs, fitted properly and repaired for years.', description: 'A quiet, type-led design: a small range of well-built pairs, fitted properly and repaired for years.', theme: { primary: '#20322b', accent: '#8a6a2f', bg: '#f4f5f0', surface: '#ffffff', alt: '#e7eae1', ink: '#18211d', muted: '#4f5a53', line: '#cfd5ca', dark: '#18211d', radius: '0px' }, accentInk: '#6d5220', night: false, head: 'instrumentSerif', body: 'figtree', header: 'split', footer: 'slim', card: 'frame' }, 7),
  lux(barber01, { id: 'barber-02', name: 'The Gentlemen\'s Chair', title: 'A cut without the queue.', text: 'One barber, one chair, hot towels and the time to do it well.', description: 'A quiet, type-led design: one barber, one chair, hot towels and the time to do it well.', theme: { primary: '#e3b7a0', accent: '#e3b7a0', bg: '#201418', surface: '#2a1b21', alt: '#26181d', ink: '#f6ece8', muted: '#bfa9ab', line: '#45303a', dark: '#150c0f', radius: '0px' }, accentInk: '#e3b7a0', night: true, head: 'bodoniModa', body: 'figtree', header: 'bar', footer: 'colophon', card: 'line' }, 8),
  lux(optical01, { id: 'optical-02', name: 'Maison Lens', title: 'Frames chosen with you.', text: 'Private fittings, careful measurements and lenses finished to your numbers.', description: 'A quiet, type-led design: private fittings, careful measurements and lenses finished to your numbers.', theme: { primary: '#1f2a44', accent: '#8a5a3c', bg: '#f7f6f3', surface: '#ffffff', alt: '#eceae4', ink: '#151c2e', muted: '#50566a', line: '#d8d5cc', dark: '#151c2e', radius: '0px' }, accentInk: '#704527', night: false, head: 'cormorant', body: 'outfit', header: 'stack', footer: 'centre', card: 'plain' }, 9),
  lux(decor01, { id: 'decor-02', name: 'Stillness Home', title: 'Objects that earn their place.', text: 'A small edit of lamps, linen and ceramics for quieter rooms.', description: 'A quiet, type-led design: a small edit of lamps, linen and ceramics for quieter rooms.', theme: { primary: '#1d1b18', accent: '#7d5f3b', bg: '#faf8f4', surface: '#ffffff', alt: '#f0ece4', ink: '#1d1b18', muted: '#5b554c', line: '#ddd6c9', dark: '#1d1b18', radius: '0px' }, accentInk: '#6b5030', night: false, head: 'marcellus', body: 'outfit', header: 'stack', footer: 'light', card: 'square' }, 10),
  lux(nursery01, { id: 'nursery-02', name: 'The Glasshouse', title: 'Plants with room to breathe.', text: 'Specimen plants, hand-thrown pots and honest advice on keeping them.', description: 'A quiet, type-led design: specimen plants, hand-thrown pots and honest advice on keeping them.', theme: { primary: '#d9bd8a', accent: '#d9bd8a', bg: '#14130f', surface: '#1d1b16', alt: '#191813', ink: '#f2ede2', muted: '#b4ad9d', line: '#38342b', dark: '#0c0b08', radius: '0px' }, accentInk: '#d9bd8a', night: true, head: 'gloock', body: 'figtree', header: 'index', footer: 'slim', card: 'frame' }, 11),
  lux(crafts01, { id: 'crafts-02', name: 'Maker\'s Mark', title: 'Signed by the hands that made it.', text: 'Limited pieces in clay, cloth, wood and brass, each with its maker named.', description: 'A quiet, type-led design: limited pieces in clay, cloth, wood and brass, each with its maker named.', theme: { primary: '#20322b', accent: '#8a6a2f', bg: '#f4f5f0', surface: '#ffffff', alt: '#e7eae1', ink: '#18211d', muted: '#4f5a53', line: '#cfd5ca', dark: '#18211d', radius: '0px' }, accentInk: '#6d5220', night: false, head: 'dmSerifDisplay', body: 'archivo', header: 'split', footer: 'colophon', card: 'line' }, 12),
  lux(hardware01, { id: 'hardware-02', name: 'Joiner\'s Supply', title: 'Tools you keep for life.', text: 'A considered range of hand tools and fittings for people who care how work is done.', description: 'A quiet, type-led design: a considered range of hand tools and fittings for people who care how work is done.', theme: { primary: '#e3b7a0', accent: '#e3b7a0', bg: '#201418', surface: '#2a1b21', alt: '#26181d', ink: '#f6ece8', muted: '#bfa9ab', line: '#45303a', dark: '#150c0f', radius: '0px' }, accentInk: '#e3b7a0', night: true, head: 'italiana', body: 'figtree', header: 'bar', footer: 'centre', card: 'plain' }, 13),
  lux(repair01, { id: 'repair-02', name: 'House Steward', title: 'Your home, quietly looked after.', text: 'Planned visits, tidy work and a written report after each one.', description: 'A quiet, type-led design: planned visits, tidy work and a written report after each one.', theme: { primary: '#1f2a44', accent: '#8a5a3c', bg: '#f7f6f3', surface: '#ffffff', alt: '#eceae4', ink: '#151c2e', muted: '#50566a', line: '#d8d5cc', dark: '#151c2e', radius: '0px' }, accentInk: '#704527', night: false, head: 'instrumentSerif', body: 'figtree', header: 'stack', footer: 'light', card: 'square' }, 14),
  lux(removals01, { id: 'removals-02', name: 'White Glove Moves', title: 'Moved as if it were ours.', text: 'Packing, transport and placing, with one person in charge from start to finish.', description: 'A quiet, type-led design: packing, transport and placing, with one person in charge from start to finish.', theme: { primary: '#1d1b18', accent: '#7d5f3b', bg: '#faf8f4', surface: '#ffffff', alt: '#f0ece4', ink: '#1d1b18', muted: '#5b554c', line: '#ddd6c9', dark: '#1d1b18', radius: '0px' }, accentInk: '#6b5030', night: false, head: 'bodoniModa', body: 'figtree', header: 'stack', footer: 'slim', card: 'frame' }, 15),
  lux(gym01, { id: 'gym-02', name: 'The Strength Room', title: 'Coaching, not crowds.', text: 'Small sessions, a written programme and a coach who knows your lifts.', description: 'A quiet, type-led design: small sessions, a written programme and a coach who knows your lifts.', theme: { primary: '#d9bd8a', accent: '#d9bd8a', bg: '#14130f', surface: '#1d1b16', alt: '#191813', ink: '#f2ede2', muted: '#b4ad9d', line: '#38342b', dark: '#0c0b08', radius: '0px' }, accentInk: '#d9bd8a', night: true, head: 'cormorant', body: 'outfit', header: 'index', footer: 'colophon', card: 'line' }, 16),
  lux(yoga01, { id: 'yoga-02', name: 'Stillwater Practice', title: 'A quieter hour.', text: 'Eight mats, long holds and teaching that adjusts to the person in front of it.', description: 'A quiet, type-led design: eight mats, long holds and teaching that adjusts to the person in front of it.', theme: { primary: '#20322b', accent: '#8a6a2f', bg: '#f4f5f0', surface: '#ffffff', alt: '#e7eae1', ink: '#18211d', muted: '#4f5a53', line: '#cfd5ca', dark: '#18211d', radius: '0px' }, accentInk: '#6d5220', night: false, head: 'marcellus', body: 'outfit', header: 'split', footer: 'centre', card: 'plain' }, 17),
  lux(clinic01, { id: 'clinic-02', name: 'Aster Private Practice', title: 'Time to be listened to.', text: 'Longer appointments, one doctor who knows your history and clear fees.', description: 'A quiet, type-led design: longer appointments, one doctor who knows your history and clear fees.', theme: { primary: '#e3b7a0', accent: '#e3b7a0', bg: '#201418', surface: '#2a1b21', alt: '#26181d', ink: '#f6ece8', muted: '#bfa9ab', line: '#45303a', dark: '#150c0f', radius: '0px' }, accentInk: '#e3b7a0', night: true, head: 'gloock', body: 'figtree', header: 'bar', footer: 'light', card: 'square' }, 18),
  lux(pharmacy01, { id: 'pharmacy-02', name: 'Apothecary Row', title: 'Careful advice, discreetly given.', text: 'Prescriptions checked by a pharmacist, with time to ask your questions.', description: 'A quiet, type-led design: prescriptions checked by a pharmacist, with time to ask your questions.', theme: { primary: '#1f2a44', accent: '#8a5a3c', bg: '#f7f6f3', surface: '#ffffff', alt: '#eceae4', ink: '#151c2e', muted: '#50566a', line: '#d8d5cc', dark: '#151c2e', radius: '0px' }, accentInk: '#704527', night: false, head: 'dmSerifDisplay', body: 'archivo', header: 'stack', footer: 'slim', card: 'frame' }, 19),
  lux(sports01, { id: 'sports-02', name: 'The Members\' Pro Shop', title: 'Fitted to the way you play.', text: 'Bats and rackets chosen, weighed and strung with you.', description: 'A quiet, type-led design: bats and rackets chosen, weighed and strung with you.', theme: { primary: '#1d1b18', accent: '#7d5f3b', bg: '#faf8f4', surface: '#ffffff', alt: '#f0ece4', ink: '#1d1b18', muted: '#5b554c', line: '#ddd6c9', dark: '#1d1b18', radius: '0px' }, accentInk: '#6b5030', night: false, head: 'italiana', body: 'figtree', header: 'stack', footer: 'colophon', card: 'line' }, 20),
  lux(instrument01, { id: 'instrument-03', name: 'The Luthier\'s Room', title: 'Instruments with a voice.', text: 'A small collection of hand-finished instruments, each set up and played before sale.', description: 'A quiet, type-led design: a small collection of hand-finished instruments, each set up and played before sale.', theme: { primary: '#d9bd8a', accent: '#d9bd8a', bg: '#14130f', surface: '#1d1b16', alt: '#191813', ink: '#f2ede2', muted: '#b4ad9d', line: '#38342b', dark: '#0c0b08', radius: '0px' }, accentInk: '#d9bd8a', night: true, head: 'instrumentSerif', body: 'figtree', header: 'index', footer: 'centre', card: 'plain' }, 21),
  lux(flowers01, { id: 'flowers-02', name: 'Atelier Flora', title: 'Flowers, composed.', text: 'Seasonal stems arranged for one table, one occasion at a time.', description: 'A quiet, type-led design: seasonal stems arranged for one table, one occasion at a time.', theme: { primary: '#20322b', accent: '#8a6a2f', bg: '#f4f5f0', surface: '#ffffff', alt: '#e7eae1', ink: '#18211d', muted: '#4f5a53', line: '#cfd5ca', dark: '#18211d', radius: '0px' }, accentInk: '#6d5220', night: false, head: 'bodoniModa', body: 'figtree', header: 'split', footer: 'light', card: 'square' }, 22),
  lux(books01, { id: 'books-02', name: 'The Reading Room', title: 'Books chosen one at a time.', text: 'First editions, fine bindings and a monthly parcel picked for you.', description: 'A quiet, type-led design: first editions, fine bindings and a monthly parcel picked for you.', theme: { primary: '#e3b7a0', accent: '#e3b7a0', bg: '#201418', surface: '#2a1b21', alt: '#26181d', ink: '#f6ece8', muted: '#bfa9ab', line: '#45303a', dark: '#150c0f', radius: '0px' }, accentInk: '#e3b7a0', night: true, head: 'cormorant', body: 'outfit', header: 'bar', footer: 'slim', card: 'frame' }, 23),
  lux(ecommerce03, { id: 'ecommerce-04', name: 'Maison Edit', title: 'A short list of good things.', text: 'A few products, each tried for a season before it is offered.', description: 'A quiet, type-led design: a few products, each tried for a season before it is offered.', theme: { primary: '#1f2a44', accent: '#8a5a3c', bg: '#f7f6f3', surface: '#ffffff', alt: '#eceae4', ink: '#151c2e', muted: '#50566a', line: '#d8d5cc', dark: '#151c2e', radius: '0px' }, accentInk: '#704527', night: false, head: 'marcellus', body: 'outfit', header: 'stack', footer: 'colophon', card: 'line' }, 24),
  lux(electronics01, { id: 'electronics-02', name: 'Signal Atelier', title: 'Listening rooms, not shelves.', text: 'Audio and desk equipment demonstrated properly and installed for you.', description: 'A quiet, type-led design: audio and desk equipment demonstrated properly and installed for you.', theme: { primary: '#1d1b18', accent: '#7d5f3b', bg: '#faf8f4', surface: '#ffffff', alt: '#f0ece4', ink: '#1d1b18', muted: '#5b554c', line: '#ddd6c9', dark: '#1d1b18', radius: '0px' }, accentInk: '#6b5030', night: false, head: 'gloock', body: 'figtree', header: 'stack', footer: 'centre', card: 'plain' }, 25),
  lux(toys01, { id: 'toys-02', name: 'The Wooden Nursery', title: 'Toys to be handed down.', text: 'Solid wood, natural finishes and very little that needs a battery.', description: 'A quiet, type-led design: solid wood, natural finishes and very little that needs a battery.', theme: { primary: '#d9bd8a', accent: '#d9bd8a', bg: '#14130f', surface: '#1d1b16', alt: '#191813', ink: '#f2ede2', muted: '#b4ad9d', line: '#38342b', dark: '#0c0b08', radius: '0px' }, accentInk: '#d9bd8a', night: true, head: 'dmSerifDisplay', body: 'archivo', header: 'index', footer: 'light', card: 'square' }, 26),
  lux(pets01, { id: 'pets-02', name: 'Companion House', title: 'Considered care for them.', text: 'Named-source food, well-made beds and grooming by appointment.', description: 'A quiet, type-led design: named-source food, well-made beds and grooming by appointment.', theme: { primary: '#20322b', accent: '#8a6a2f', bg: '#f4f5f0', surface: '#ffffff', alt: '#e7eae1', ink: '#18211d', muted: '#4f5a53', line: '#cfd5ca', dark: '#18211d', radius: '0px' }, accentInk: '#6d5220', night: false, head: 'italiana', body: 'figtree', header: 'split', footer: 'slim', card: 'frame' }, 27),
  lux(stationery01, { id: 'stationery-02', name: 'Paper Atelier', title: 'Write it properly.', text: 'Cotton paper, fine pens and engraving done by hand.', description: 'A quiet, type-led design: cotton paper, fine pens and engraving done by hand.', theme: { primary: '#e3b7a0', accent: '#e3b7a0', bg: '#201418', surface: '#2a1b21', alt: '#26181d', ink: '#f6ece8', muted: '#bfa9ab', line: '#45303a', dark: '#150c0f', radius: '0px' }, accentInk: '#e3b7a0', night: true, head: 'instrumentSerif', body: 'figtree', header: 'bar', footer: 'colophon', card: 'line' }, 28),
  lux(auto01, { id: 'auto-02', name: 'Concours Care', title: 'Kept the way it left the factory.', text: 'Detailing, genuine parts and fitting by appointment.', description: 'A quiet, type-led design: detailing, genuine parts and fitting by appointment.', theme: { primary: '#1f2a44', accent: '#8a5a3c', bg: '#f7f6f3', surface: '#ffffff', alt: '#eceae4', ink: '#151c2e', muted: '#50566a', line: '#d8d5cc', dark: '#151c2e', radius: '0px' }, accentInk: '#704527', night: false, head: 'bodoniModa', body: 'figtree', header: 'stack', footer: 'centre', card: 'plain' }, 29),
  lux(studio01, { id: 'studio-02', name: 'Atelier Practice', title: 'Fewer projects, finished well.', text: 'Design and making for a handful of clients each year.', description: 'A quiet, type-led design: design and making for a handful of clients each year.', theme: { primary: '#1d1b18', accent: '#7d5f3b', bg: '#faf8f4', surface: '#ffffff', alt: '#f0ece4', ink: '#1d1b18', muted: '#5b554c', line: '#ddd6c9', dark: '#1d1b18', radius: '0px' }, accentInk: '#6b5030', night: false, head: 'cormorant', body: 'outfit', header: 'stack', footer: 'light', card: 'square' }, 30),
  lux(education01, { id: 'education-02', name: 'The Tutorial Rooms', title: 'Teaching in very small groups.', text: 'Six students to a tutor, written feedback and a plan for each one.', description: 'A quiet, type-led design: six students to a tutor, written feedback and a plan for each one.', theme: { primary: '#d9bd8a', accent: '#d9bd8a', bg: '#14130f', surface: '#1d1b16', alt: '#191813', ink: '#f2ede2', muted: '#b4ad9d', line: '#38342b', dark: '#0c0b08', radius: '0px' }, accentInk: '#d9bd8a', night: true, head: 'marcellus', body: 'outfit', header: 'index', footer: 'slim', card: 'frame' }, 31),
  lux(driving01, { id: 'driving-02', name: 'Premier Driving Tuition', title: 'One instructor, start to finish.', text: 'Private lessons in a quiet car, at your door and at your pace.', description: 'A quiet, type-led design: private lessons in a quiet car, at your door and at your pace.', theme: { primary: '#20322b', accent: '#8a6a2f', bg: '#f4f5f0', surface: '#ffffff', alt: '#e7eae1', ink: '#18211d', muted: '#4f5a53', line: '#cfd5ca', dark: '#18211d', radius: '0px' }, accentInk: '#6d5220', night: false, head: 'gloock', body: 'figtree', header: 'split', footer: 'colophon', card: 'line' }, 32),
  lux(events01, { id: 'events-02', name: 'Maison Soirée', title: 'Evenings that feel effortless.', text: 'Private celebrations planned by one person who is there on the night.', description: 'A quiet, type-led design: private celebrations planned by one person who is there on the night.', theme: { primary: '#e3b7a0', accent: '#e3b7a0', bg: '#201418', surface: '#2a1b21', alt: '#26181d', ink: '#f6ece8', muted: '#bfa9ab', line: '#45303a', dark: '#150c0f', radius: '0px' }, accentInk: '#e3b7a0', night: true, head: 'dmSerifDisplay', body: 'archivo', header: 'bar', footer: 'centre', card: 'plain' }, 33),
  lux(consulting01, { id: 'consulting-02', name: 'Harbour Counsel', title: 'Advice, not paperwork.', text: 'A partner who knows your accounts and answers the phone.', description: 'A quiet, type-led design: a partner who knows your accounts and answers the phone.', theme: { primary: '#1f2a44', accent: '#8a5a3c', bg: '#f7f6f3', surface: '#ffffff', alt: '#eceae4', ink: '#151c2e', muted: '#50566a', line: '#d8d5cc', dark: '#151c2e', radius: '0px' }, accentInk: '#704527', night: false, head: 'italiana', body: 'figtree', header: 'stack', footer: 'light', card: 'square' }, 34),
  lux(realestate01, { id: 'realestate-02', name: 'Private Estates', title: 'Homes shown one at a time.', text: 'Private viewings of a small number of houses, with every fault stated.', description: 'A quiet, type-led design: private viewings of a small number of houses, with every fault stated.', theme: { primary: '#1d1b18', accent: '#7d5f3b', bg: '#faf8f4', surface: '#ffffff', alt: '#f0ece4', ink: '#1d1b18', muted: '#5b554c', line: '#ddd6c9', dark: '#1d1b18', radius: '0px' }, accentInk: '#6b5030', night: false, head: 'instrumentSerif', body: 'figtree', header: 'stack', footer: 'slim', card: 'frame' }, 35),
  lux(travel01, { id: 'travel-02', name: 'The Slow Itinerary', title: 'Journeys built around you.', text: 'Private trips with good rooms, unhurried days and one point of contact.', description: 'A quiet, type-led design: private trips with good rooms, unhurried days and one point of contact.', theme: { primary: '#d9bd8a', accent: '#d9bd8a', bg: '#14130f', surface: '#1d1b16', alt: '#191813', ink: '#f2ede2', muted: '#b4ad9d', line: '#38342b', dark: '#0c0b08', radius: '0px' }, accentInk: '#d9bd8a', night: true, head: 'bodoniModa', body: 'figtree', header: 'index', footer: 'colophon', card: 'line' }, 36),
  normal(tasting01, { id: 'tasting-02', name: 'Family Table', title: 'A set meal everyone can share.', text: 'One price, plenty of food and a table booked in a minute.', description: 'A bright, practical design: one price, plenty of food and a table booked in a minute.', theme: { primary: '#0b6b4f', accent: '#c2410c', bg: '#ffffff', surface: '#ffffff', alt: '#eef6f2', ink: '#10261f', muted: '#46584f', line: '#d5e5dd', dark: '#0f3b2e', radius: '12px' }, accentInk: '#9a3412', night: false, head: 'baloo2', body: 'figtree', header: 'bar', footer: 'columns', card: 'boxed' }, 0),
  normal(restaurant02, { id: 'restaurant-03', name: 'Curry Corner', title: 'Good food, served quick.', text: 'A friendly neighbourhood kitchen for dining in, takeaway and delivery.', description: 'A bright, practical design: a friendly neighbourhood kitchen for dining in, takeaway and delivery.', theme: { primary: '#1d4ed8', accent: '#b45309', bg: '#ffffff', surface: '#ffffff', alt: '#eef2fd', ink: '#111a33', muted: '#47506b', line: '#d6def5', dark: '#172554', radius: '12px' }, accentInk: '#92400e', night: false, head: 'archivo', body: 'archivo', header: 'tabs', footer: 'panel', card: 'pop' }, 1),
  normal(fashion01, { id: 'fashion-02', name: 'Everyday Wardrobe', title: 'Clothes for the whole week.', text: 'Comfortable fits, fair prices and easy exchanges.', description: 'A bright, practical design: comfortable fits, fair prices and easy exchanges.', theme: { primary: '#b91c5c', accent: '#0f766e', bg: '#fffafc', surface: '#ffffff', alt: '#fdeef4', ink: '#2b1020', muted: '#66485a', line: '#f1d5e2', dark: '#4a0d29', radius: '12px' }, accentInk: '#0f6b63', night: false, head: 'outfit', body: 'outfit', header: 'desk', footer: 'sheet', card: 'line' }, 2),
  normal(salon01, { id: 'salon-02', name: 'Snip & Shine', title: 'Look sharp this week.', text: 'Walk in or book: cuts, colour and care for the whole family.', description: 'A bright, practical design: walk in or book: cuts, colour and care for the whole family.', theme: { primary: '#9a3412', accent: '#1d4ed8', bg: '#fffdf8', surface: '#ffffff', alt: '#fdf2e3', ink: '#2a1a0e', muted: '#63513f', line: '#ecdcc3', dark: '#3b1f0c', radius: '12px' }, accentInk: '#1e40af', night: false, head: 'fredoka', body: 'fredoka', header: 'block', footer: 'ledger', card: 'square' }, 3),
  normal(jewel01, { id: 'jewel-02', name: 'Bright Bazaar Jewellers', title: 'Jewellery for every day.', text: 'Lightweight pieces, clear prices and free cleaning.', description: 'A bright, practical design: lightweight pieces, clear prices and free cleaning.', theme: { primary: '#5b21b6', accent: '#b45309', bg: '#ffffff', surface: '#ffffff', alt: '#f3effd', ink: '#1c1236', muted: '#534a6b', line: '#ded5f5', dark: '#2e1065', radius: '12px' }, accentInk: '#92400e', night: false, head: 'redHatDisplay', body: 'redHatDisplay', header: 'float', footer: 'columns', card: 'boxed' }, 4),
  normal(atelier01, { id: 'atelier-02', name: 'The Repair Bench', title: 'Fixed, resized, made new.', text: 'Jewellery repairs and simple custom work with prices up front.', description: 'A bright, practical design: jewellery repairs and simple custom work with prices up front.', theme: { primary: '#0b6b4f', accent: '#c2410c', bg: '#ffffff', surface: '#ffffff', alt: '#eef6f2', ink: '#10261f', muted: '#46584f', line: '#d5e5dd', dark: '#0f3b2e', radius: '12px' }, accentInk: '#9a3412', night: false, head: 'baloo2', body: 'figtree', header: 'call', footer: 'panel', card: 'pop' }, 5),
  normal(architect01, { id: 'architect-02', name: 'BuildRight Plans', title: 'House plans made simple.', text: 'Drawings, approvals and site help for homes and small shops.', description: 'A bright, practical design: drawings, approvals and site help for homes and small shops.', theme: { primary: '#1d4ed8', accent: '#b45309', bg: '#ffffff', surface: '#ffffff', alt: '#eef2fd', ink: '#111a33', muted: '#47506b', line: '#d6def5', dark: '#172554', radius: '12px' }, accentInk: '#92400e', night: false, head: 'archivo', body: 'archivo', header: 'bar', footer: 'sheet', card: 'line' }, 6),
  normal(ethnic01, { id: 'ethnic-02', name: 'Festive Corner', title: 'Dressed for the occasion.', text: 'Sarees, kurtas and sets for weddings, festivals and office days.', description: 'A bright, practical design: sarees, kurtas and sets for weddings, festivals and office days.', theme: { primary: '#b91c5c', accent: '#0f766e', bg: '#fffafc', surface: '#ffffff', alt: '#fdeef4', ink: '#2b1020', muted: '#66485a', line: '#f1d5e2', dark: '#4a0d29', radius: '12px' }, accentInk: '#0f6b63', night: false, head: 'outfit', body: 'outfit', header: 'tabs', footer: 'ledger', card: 'square' }, 7),
  normal(beauty01, { id: 'beauty-02', name: 'Glow Store', title: 'Your daily routine, sorted.', text: 'Trusted skin, hair and colour products at friendly prices.', description: 'A bright, practical design: trusted skin, hair and colour products at friendly prices.', theme: { primary: '#9a3412', accent: '#1d4ed8', bg: '#fffdf8', surface: '#ffffff', alt: '#fdf2e3', ink: '#2a1a0e', muted: '#63513f', line: '#ecdcc3', dark: '#3b1f0c', radius: '12px' }, accentInk: '#1e40af', night: false, head: 'fredoka', body: 'fredoka', header: 'desk', footer: 'columns', card: 'boxed' }, 8),
  normal(furniture01, { id: 'furniture-02', name: 'HomeFit Furniture', title: 'Furniture that fits your room.', text: 'Sturdy sofas, beds and tables, delivered and assembled.', description: 'A bright, practical design: sturdy sofas, beds and tables, delivered and assembled.', theme: { primary: '#5b21b6', accent: '#b45309', bg: '#ffffff', surface: '#ffffff', alt: '#f3effd', ink: '#1c1236', muted: '#534a6b', line: '#ded5f5', dark: '#2e1065', radius: '12px' }, accentInk: '#92400e', night: false, head: 'redHatDisplay', body: 'redHatDisplay', header: 'block', footer: 'panel', card: 'pop' }, 9),
  normal(interior01, { id: 'interior-02', name: 'Room Makers', title: 'Your room, redone.', text: 'Packages for kitchens, bedrooms and shops with a fixed quote.', description: 'A bright, practical design: packages for kitchens, bedrooms and shops with a fixed quote.', theme: { primary: '#0b6b4f', accent: '#c2410c', bg: '#ffffff', surface: '#ffffff', alt: '#eef6f2', ink: '#10261f', muted: '#46584f', line: '#d5e5dd', dark: '#0f3b2e', radius: '12px' }, accentInk: '#9a3412', night: false, head: 'baloo2', body: 'figtree', header: 'float', footer: 'sheet', card: 'line' }, 10),
  normal(photography01, { id: 'photography-02', name: 'Click Point Studio', title: 'Photos for every occasion.', text: 'Family, passport, events and products, with quick delivery.', description: 'A bright, practical design: family, passport, events and products, with quick delivery.', theme: { primary: '#1d4ed8', accent: '#b45309', bg: '#ffffff', surface: '#ffffff', alt: '#eef2fd', ink: '#111a33', muted: '#47506b', line: '#d6def5', dark: '#172554', radius: '12px' }, accentInk: '#92400e', night: false, head: 'archivo', body: 'archivo', header: 'call', footer: 'ledger', card: 'square' }, 11),
  normal(hotel01, { id: 'hotel-02', name: 'Traveller\'s Rest', title: 'A clean room and a warm breakfast.', text: 'Simple rooms near the sights, with rates shown up front.', description: 'A bright, practical design: simple rooms near the sights, with rates shown up front.', theme: { primary: '#b91c5c', accent: '#0f766e', bg: '#fffafc', surface: '#ffffff', alt: '#fdeef4', ink: '#2b1020', muted: '#66485a', line: '#f1d5e2', dark: '#4a0d29', radius: '12px' }, accentInk: '#0f6b63', night: false, head: 'outfit', body: 'outfit', header: 'bar', footer: 'columns', card: 'boxed' }, 12),
];
