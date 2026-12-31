/** An About page made of words only, for designs with no drawings: who, the story, then what is held to. */
import type { StudioDesign } from './design';

export const textAbout = (button: string): NonNullable<StudioDesign['aboutPage']> => (h, ctx) => [
  h.b('Hero', { title: ctx.text('about', 'hero', 'title'), text: ctx.text('about', 'hero', 'description'), art: 'none', layout: 'brief', tone: 'plain', points: '', buttonText: button, buttonLink: '/contact/', secondText: '', secondLink: '' }),
  h.words(ctx.text('about', 'story', 'description'), 'soft'),
  h.b('Cards', { title: ctx.text('about', 'values', 'title'), layout: 'grid', tone: 'plain', items: ctx.list('about', 'values', 'items').map((v) => ({ icon: '', title: String(v.title ?? ''), text: String(v.description ?? '') })) }),
];
