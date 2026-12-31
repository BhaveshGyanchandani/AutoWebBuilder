import type { TemplateFile } from '../types';

/**
 * Floor plans for the sample homes, drawn here from room rectangles so that no picture is borrowed.
 * Units are feet. A buyer replaces them with the measured plan of each property.
 */
type Room = [x: number, y: number, w: number, h: number, label: string];

const PLANS: Record<string, { w: number; h: number; rooms: Room[] }> = {
  apartment: { w: 46, h: 32, rooms: [[0, 0, 20, 18, 'Living'], [20, 0, 12, 12, 'Kitchen'], [32, 0, 14, 14, 'Bed 1'], [0, 18, 14, 14, 'Bed 2'], [14, 18, 12, 14, 'Bed 3'], [26, 12, 6, 20, 'Hall'], [32, 14, 14, 8, 'Bath'], [32, 22, 14, 10, 'Balcony'], [20, 12, 6, 6, 'Util.']] },
  flat: { w: 36, h: 28, rooms: [[0, 0, 18, 16, 'Living'], [18, 0, 10, 12, 'Kitchen'], [28, 0, 8, 12, 'Balcony'], [0, 16, 14, 12, 'Bed 1'], [14, 16, 6, 12, 'Bath'], [20, 12, 16, 16, 'Bed 2'], [18, 12, 2, 4, '']] },
  plot: { w: 36, h: 60, rooms: [[0, 0, 36, 60, 'Plot, 36 ft × 60 ft']] },
  villa: { w: 52, h: 40, rooms: [[0, 0, 24, 20, 'Living'], [24, 0, 14, 14, 'Dining'], [38, 0, 14, 14, 'Kitchen'], [0, 20, 16, 20, 'Bed 1'], [16, 20, 14, 20, 'Bed 2'], [30, 14, 8, 26, 'Hall'], [38, 14, 14, 13, 'Bed 3'], [38, 27, 14, 13, 'Bed 4'], [24, 14, 6, 6, 'Bath']] },
  rowhouse: { w: 26, h: 46, rooms: [[0, 0, 26, 14, 'Parking and yard'], [0, 14, 26, 14, 'Living'], [0, 28, 14, 10, 'Kitchen'], [14, 28, 12, 10, 'Bath'], [0, 38, 26, 8, 'Rear court']] },
  office: { w: 60, h: 30, rooms: [[0, 0, 40, 30, 'Open floor'], [40, 0, 20, 12, 'Meeting'], [40, 12, 20, 10, 'Cabin'], [40, 22, 10, 8, 'Pantry'], [50, 22, 10, 8, 'Toilets']] },
  studio: { w: 24, h: 22, rooms: [[0, 0, 16, 22, 'Room'], [16, 0, 8, 12, 'Kitchen'], [16, 12, 8, 10, 'Bath']] },
};

/** A 4:3 drawing, so every plan sits alike in a row. */
function draw({ w, h, rooms }: (typeof PLANS)[string]) {
  const s = Math.min(720 / w, 520 / h);
  const ox = (800 - w * s) / 2;
  const oy = (600 - h * s) / 2;
  const n = (v: number) => Math.round(v * 10) / 10;
  const body = rooms.map(([x, y, rw, rh, label]) => `<rect x="${n(ox + x * s)}" y="${n(oy + y * s)}" width="${n(rw * s)}" height="${n(rh * s)}"/>${label ? `<text x="${n(ox + (x + rw / 2) * s)}" y="${n(oy + (y + rh / 2) * s + 8)}">${label}</text>` : ''}`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600"><rect width="800" height="600" fill="#eef0f2"/><style>rect+rect,g rect{fill:#fff;stroke:#1b2229;stroke-width:4}text{font:500 22px system-ui,sans-serif;fill:#1b2229;stroke:none;text-anchor:middle}</style><g>${body}</g></svg>`;
}

export const planAssets: TemplateFile[] = Object.entries(PLANS).map(([name, plan]) => ({ path: `assets/plans/${name}.svg`, kind: 'data', content: draw(plan) }));
