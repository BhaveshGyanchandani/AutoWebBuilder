/** Sample photographs as files of a design: each WebP is wrapped in an SVG so it can ship as text. */
import type { TemplateFile } from '../types';

type Photo = { w: number; h: number; data: string };

export function photoSet<N extends string>(all: Record<string, Photo>, names: N[]): { assets: TemplateFile[]; photo(name: N): string } {
  return {
    assets: names.map((name) => {
      const p = all[name]!;
      return { path: `assets/photos/${name}.svg`, kind: 'data' as const, content: `<svg xmlns="http://www.w3.org/2000/svg" width="${p.w}" height="${p.h}" viewBox="0 0 ${p.w} ${p.h}"><image width="${p.w}" height="${p.h}" href="data:image/webp;base64,${p.data}"/></svg>` };
    }),
    photo: (name) => `/assets/photos/${name}.svg`,
  };
}
