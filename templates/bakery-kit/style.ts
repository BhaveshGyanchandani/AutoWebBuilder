/**
 * Bakery artwork and the styles the three bakery templates share. Products and gallery tiles without a
 * photo show a hand-drawn SVG (bread, croissant, cupcake, ...) instead of a letter. It is pure CSS, so
 * the server pages and the browser script both get it without any extra markup or requests.
 */

const DRAWINGS = [
  // loaf
  "M14 62c-8-22 12-36 36-36s44 14 36 36v20c0 3-2 5-5 5H19c-3 0-5-2-5-5zM34 34l6 16M50 32l6 18M66 34l6 16",
  // croissant
  "M8 66c6-6 14-4 18 2 2-20 12-32 24-32s22 12 24 32c4-6 12-8 18-2-4 12-12 14-20 8-4 8-12 12-22 12s-18-4-22-12c-8 6-16 4-20-8zM38 42l-4 40M62 42l4 40",
  // cupcake
  "M28 56l7 32h30l7-32M22 56c-2-12 8-18 14-16 0-14 28-14 28 0 6-2 16 4 14 16zM50 28v-9M42 62l3 24M58 62l-3 24",
  // layer cake
  "M16 84h68V52H16zM16 66c9 0 9 7 17 7s8-7 17-7 9 7 17 7 8-7 17-7M24 52V40h52v12M50 40V28M50 20v-4",
  // doughnut
  "M50 86a34 34 0 1 0 0-68 34 34 0 0 0 0 68zM50 62a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM30 38l5 3M66 30l-3 5M72 58h-6M34 70l5-3M52 76v-5",
  // cookie
  "M50 84a32 32 0 1 0 0-64 32 32 0 0 0 0 64zM38 38h.5M60 34h.5M48 52h.5M66 56h.5M36 62h.5M56 70h.5",
  // pretzel
  "M50 80C24 74 12 58 18 42s28-16 32 6c4-22 26-22 32-6s-6 32-32 38zM36 72c10-10 22-22 24-34M64 72C54 62 42 50 40 38",
  // pie
  "M12 58h76l-8 22H20zM16 58c4-20 18-28 34-28s30 8 34 28M36 44l6 8M50 40l2 10M64 44l-6 8",
];

export function artCss(gradients: Array<[string, string]>, stroke: string, drawings: string[] = DRAWINGS): string {
  return gradients
    .map(([a, b], i) => {
      const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' fill='none' stroke='${stroke}' stroke-width='2.6' stroke-linecap='round' stroke-linejoin='round'><path d='${drawings[i]}'/></svg>`;
      return `.ph-${i}{background:url("data:image/svg+xml,${encodeURIComponent(svg).replace(/'/g, '%27')}") center/66% no-repeat,linear-gradient(135deg,${a},${b})}`;
    })
    .join('');
}

export const bakeryBaseCss = `
.ph span{display:none}
.highlights .benefit{text-align:center}
@media(min-width:900px){.split-hero.art{grid-template-columns:1.2fr .8fr}}
.story-grid{display:grid;gap:44px;align-items:center}@media(min-width:900px){.story-grid{grid-template-columns:1fr 1fr}}
.story-art img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:var(--radius)}
.service-grid{display:grid;gap:22px;grid-template-columns:repeat(auto-fit,minmax(280px,1fr))}
.service{display:flex;flex-direction:column;align-items:flex-start;gap:8px;background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);padding:28px}
.service h3{margin:8px 0 0}.service p{margin:0;color:var(--muted)}.service .service-price{font-weight:700;color:var(--accent);margin-top:auto}
.steps{list-style:none;display:grid;gap:22px;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));margin:0;padding:0;text-align:center}
.step-n{display:inline-grid;place-items:center;width:52px;height:52px;border-radius:50%;background:var(--primary);color:var(--on-primary,#fff);font:700 1.2rem var(--serif);margin-bottom:12px}
.steps p{color:var(--muted)}
.gallery-grid{display:grid;gap:18px;grid-template-columns:repeat(auto-fill,minmax(240px,1fr))}
.gallery-grid figure{margin:0}.gallery-grid .shot{display:block;width:100%;padding:0;border:0;background:none;cursor:zoom-in;border-radius:var(--radius);overflow:hidden}
.gallery-grid img,.gallery-grid .ph{width:100%;aspect-ratio:1;object-fit:cover;border-radius:var(--radius);transition:transform .5s var(--ease)}.gallery-grid .shot:hover img{transform:scale(1.05)}
.gallery-grid figcaption{padding:10px 2px;font-weight:600;font-size:.95rem}.gallery-grid figcaption a{text-decoration:none}
.lightbox{position:fixed;inset:0;z-index:100;display:grid;place-items:center;padding:24px;background:rgba(12,8,5,.88)}
.lightbox img{max-width:min(960px,100%);max-height:86vh;border-radius:12px}
.lb-close{position:absolute;top:14px;right:18px;width:44px;height:44px;border:0;border-radius:50%;background:#fff;color:#17140f;font-size:1.6rem;line-height:1;cursor:pointer}
`;
