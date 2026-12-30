/**
 * Large original illustrations used where a shop has not uploaded photos yet. Inline SVG, coloured by
 * classes so the owner's brand colours apply (the page CSP forbids style attributes).
 */

import type { ReactElement } from 'react';

export type ShopKind = 'bakery' | 'instrument' | 'general' | 'cafe' | 'fashion' | 'flowers';
export type SceneName = 'hero' | 'story';

const WOOD = '#a86b3c';
const WOOD_DARK = '#7c4a26';
const CRUST = '#d99a52';
const CRUST_DARK = '#a9672c';
const DOUGH = '#f3cf8f';
const CREAM = '#fff4e2';
const STEEL = '#cfd3da';

const Loaf = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 40C-6 12 24-4 60-4s66 16 60 44v16c0 5-4 8-8 8H8c-4 0-8-3-8-8z" fill={CRUST} />
    <path d="M28 6l10 26M56 0l10 28M84 6l10 26" stroke={DOUGH} strokeWidth="9" strokeLinecap="round" fill="none" />
    <path d="M0 50h120v6c0 5-4 8-8 8H8c-4 0-8-3-8-8z" fill={CRUST_DARK} />
  </g>
);
const Croissant = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 40c10-10 22-6 28 2C32 12 48-4 66-4s34 16 38 46c6-8 18-12 28-2-8 18-20 20-32 12-8 14-20 18-34 18S40 66 32 52C20 60 8 58 0 40z" fill={CRUST} />
    <path d="M44 6L36 62M88 6l8 56M66-2v72" stroke={CRUST_DARK} strokeWidth="5" strokeLinecap="round" fill="none" />
  </g>
);
const Cupcake = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M10 40l10 46h40l10-46z" className="sc-a" />
    <path d="M24 44l5 40M40 44v40M56 44l-5 40" stroke={CREAM} strokeWidth="4" opacity=".7" />
    <path d="M2 42c-4-16 10-24 18-20 0-22 40-22 40 0 8-4 22 4 18 20z" fill={CREAM} />
    <circle cx="40" cy="2" r="9" className="sc-p" />
  </g>
);

const BakeryHero = () => (
  <>
    <path d="M110 600V250C110 90 240 20 400 20s290 70 290 230v350z" className="sc-s" />
    <path d="M150 600V262C150 130 262 62 400 62s250 68 250 200v338z" className="sc-t" />
    <rect x="180" y="200" width="440" height="16" rx="6" fill={WOOD} />
    <Loaf x={196} y={132} /><Loaf x={336} y={140} s={0.9} /><Croissant x={462} y={130} />
    <rect x="180" y="320" width="440" height="16" rx="6" fill={WOOD} />
    <Cupcake x={200} y={232} /><Cupcake x={292} y={232} /><Loaf x={390} y={256} s={0.95} /><Cupcake x={522} y={232} />
    <rect x="40" y="440" width="720" height="34" rx="10" fill={WOOD} />
    <rect x="70" y="474" width="660" height="126" fill={WOOD_DARK} />
    <path d="M180 474v126M290 474v126M400 474v126M510 474v126M620 474v126" stroke={WOOD} strokeWidth="6" />
    <path d="M150 440l18-34h24l18 34z" fill={STEEL} />
    <rect x="92" y="394" width="176" height="14" rx="7" fill={STEEL} />
    <rect x="112" y="330" width="136" height="64" rx="10" className="sc-a" />
    <path d="M112 352c17 0 17 14 34 14s17-14 34-14 17 14 34 14 17-14 34-14v-12c0-6-4-10-10-10H122c-6 0-10 4-10 10z" fill={CREAM} />
    <path d="M180 330v-22" stroke={CREAM} strokeWidth="8" strokeLinecap="round" /><circle cx="180" cy="300" r="7" className="sc-p" />
    <Croissant x={310} y={368} /><Croissant x={420} y={376} s={0.85} />
    <path d="M560 440c-6-60 14-92 70-92s76 32 70 92z" fill={CRUST} />
    <path d="M594 368l14 34M630 360v36M666 368l-14 34" stroke={DOUGH} strokeWidth="11" strokeLinecap="round" />
  </>
);
const BakeryStory = () => (
  <>
    <rect x="80" y="40" width="640" height="560" rx="28" className="sc-s" />
    <path d="M200 500V250c0-110 90-180 200-180s200 70 200 180v250z" fill="#b4533a" />
    <path d="M250 500V262c0-82 67-132 150-132s150 50 150 132v238z" fill="#3b2419" />
    <path d="M300 460c-20-40 20-60 10-100 40 30 30 50 44 62 4-40 40-60 40-110 50 50 20 80 50 112 8-16 10-30 30-44-4 40 30 50 10 80z" className="sc-a" />
    <path d="M350 462c-8-30 30-40 34-78 40 36 0 54 36 78z" fill={DOUGH} />
    <rect x="150" y="500" width="500" height="28" rx="8" fill={WOOD} />
    <path d="M110 420l260 40" stroke={WOOD} strokeWidth="16" strokeLinecap="round" />
    <Loaf x={360} y={430} />
    <Loaf x={160} y={532} s={0.9} /><Croissant x={520} y={536} s={0.8} />
  </>
);

const Guitar = ({ x, y, s = 1, body = 'sc-a' }: { x: number; y: number; s?: number; body?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x="48" y="0" width="24" height="200" rx="6" fill={WOOD_DARK} />
    <rect x="40" y="-34" width="40" height="46" rx="10" fill={WOOD_DARK} />
    <path d="M60 150c-44 0-62 30-52 62 6 20-14 30-14 70 0 48 30 76 66 76s66-28 66-76c0-40-20-50-14-70 10-32-8-62-52-62z" className={body} />
    <circle cx="60" cy="232" r="24" fill="#241610" />
    <rect x="34" y="292" width="52" height="14" rx="4" fill={WOOD_DARK} />
    <path d="M52 -20v316M60 -20v316M68 -20v316" stroke={CREAM} strokeWidth="1.5" />
  </g>
);

const InstrumentHero = () => (
  <>
    <rect x="40" y="30" width="720" height="580" rx="32" className="sc-ink" />
    <path d="M190 30L60 480h260z M610 30L480 480h260z" fill="#fff" opacity=".08" />
    <circle cx="190" cy="44" r="16" fill={DOUGH} /><circle cx="610" cy="44" r="16" fill={DOUGH} />
    <rect x="40" y="480" width="720" height="130" fill={WOOD_DARK} />
    <path d="M40 520h720M40 562h720" stroke={WOOD} strokeWidth="4" />
    <Guitar x={96} y={170} />
    {/* drum kit */}
    <path d="M300 300l-20 190M520 300l20 190" stroke={STEEL} strokeWidth="6" />
    <ellipse cx="292" cy="296" rx="62" ry="10" fill={DOUGH} /><ellipse cx="528" cy="296" rx="62" ry="10" fill={DOUGH} />
    <rect x="322" y="330" width="70" height="56" rx="8" className="sc-p" /><rect x="428" y="330" width="70" height="56" rx="8" className="sc-p" />
    <circle cx="410" cy="432" r="90" className="sc-p" /><circle cx="410" cy="432" r="68" fill={CREAM} /><circle cx="410" cy="432" r="26" className="sc-a" />
    {/* amp */}
    <rect x="560" y="360" width="164" height="150" rx="14" fill="#15161c" />
    <rect x="574" y="398" width="136" height="98" rx="8" fill="#2a2c36" />
    <circle cx="642" cy="447" r="40" fill="#15161c" /><circle cx="642" cy="447" r="14" fill={STEEL} />
    <circle cx="592" cy="378" r="7" fill={STEEL} /><circle cx="618" cy="378" r="7" fill={STEEL} /><circle cx="644" cy="378" r="7" className="sc-a" />
    {/* notes */}
    <g className="sc-a"><ellipse cx="280" cy="166" rx="16" ry="12" /><ellipse cx="340" cy="152" rx="16" ry="12" /><path d="M290 166V100l60-14v66h-8V98l-44 10v58z" /></g>
    <g fill={CREAM}><ellipse cx="514" cy="172" rx="13" ry="10" /><path d="M522 172v-60c18 6 26 18 20 32-2-12-10-16-14-16v44z" /></g>
  </>
);
const InstrumentStory = () => (
  <>
    <rect x="80" y="40" width="640" height="560" rx="28" className="sc-s" />
    <rect x="120" y="420" width="560" height="22" rx="8" fill={WOOD} />
    <rect x="160" y="442" width="16" height="140" fill={WOOD_DARK} /><rect x="624" y="442" width="16" height="140" fill={WOOD_DARK} />
    <Guitar x={140} y={110} s={0.85} body="sc-p" /><Guitar x={290} y={90} s={0.9} />
    <rect x="450" y="340" width="220" height="80" rx="10" fill="#1d1e26" />
    <path d="M462 366h196v42H462z" fill={CREAM} />
    <path d="M490 366v42M518 366v42M546 366v42M574 366v42M602 366v42M630 366v42" stroke="#1d1e26" strokeWidth="2" />
    <path d="M482 366h12v24h-12zM512 366h12v24h-12zM566 366h12v24h-12zM594 366h12v24h-12zM624 366h12v24h-12z" fill="#1d1e26" />
    <path d="M492 250c0-90 136-90 136 0" fill="none" className="sc-line" strokeWidth="14" />
    <rect x="478" y="236" width="32" height="62" rx="14" className="sc-a" /><rect x="610" y="236" width="32" height="62" rx="14" className="sc-a" />
  </>
);

const GeneralHero = () => (
  <>
    <circle cx="420" cy="300" r="270" className="sc-s" />
    <rect x="130" y="200" width="540" height="16" rx="6" fill={WOOD} />
    <path d="M178 200c-30-20-26-70 2-86v-24h36v24c28 16 32 66 2 86z" className="sc-p" />
    <path d="M198 90c-6-40-30-50-44-52 4 30 20 46 44 52zm0 0c8-46 34-56 50-58-2 32-24 52-50 58z" fill="#5c8a5a" />
    <rect x="270" y="120" width="96" height="80" rx="8" className="sc-a" /><path d="M318 120v80M270 148h96" stroke={CREAM} strokeWidth="9" />
    <path d="M430 200l34-96h60l34 96z" fill={DOUGH} /><rect x="486" y="60" width="16" height="44" fill={WOOD_DARK} /><path d="M452 60h84l-14-44h-56z" className="sc-p" />
    <rect x="590" y="150" width="54" height="50" rx="10" fill={CREAM} />
    <rect x="60" y="470" width="690" height="24" rx="10" fill={WOOD} />
    <path d="M130 494v106M680 494v106" stroke={WOOD_DARK} strokeWidth="20" />
    <path d="M150 470l20-170h150l20 170z" className="sc-p" /><path d="M205 316c0-66 80-66 80 0" fill="none" stroke={CREAM} strokeWidth="10" />
    <rect x="370" y="360" width="150" height="110" rx="10" className="sc-a" /><rect x="360" y="336" width="170" height="36" rx="8" className="sc-ink" /><path d="M445 336v134" stroke={CREAM} strokeWidth="14" />
    <path d="M445 336c-40-6-56-44-28-46 18 0 28 26 28 46zm0 0c40-6 56-44 28-46-18 0-28 26-28 46z" fill={CREAM} />
    <path d="M560 470c-26-20-24-92 14-112h30c38 20 40 92 14 112z" fill={CREAM} /><path d="M556 404h66" className="sc-line" strokeWidth="14" />
  </>
);
const GeneralStory = () => (
  <>
    <rect x="80" y="40" width="640" height="560" rx="28" className="sc-s" />
    <path d="M230 260l170-80 170 80v200l-170 80-170-80z" fill={CRUST} />
    <path d="M230 260l170 80 170-80-170-80z" fill={DOUGH} /><path d="M400 340v200l170-80V260z" fill={CRUST_DARK} />
    <path d="M300 227l170 80v70l-34 16v-70l-170-80z" className="sc-a" />
    <path d="M400 130c-40-60-120-10 0 70 120-80 40-130 0-70z" className="sc-p" />
  </>
);

const CafeScene = () => (
  <g>
    <rect className="sc-s" x="80" y="60" width="640" height="500" rx="12" />
    <rect x="100" y="440" width="600" height="28" rx="6" fill={WOOD} />
    <path d="M250 260h220v110c0 50-40 70-110 70s-110-20-110-70z" className="sc-p" />
    <path d="M470 280c80-10 80 100 0 90" fill="none" className="sc-line" strokeWidth="22" />
    <ellipse cx="360" cy="262" rx="110" ry="20" fill={WOOD_DARK} />
    <path d="M320 225c-30-40 30-55 0-100M370 230c-30-40 30-55 0-100M420 225c-30-40 30-55 0-100" fill="none" stroke={STEEL} strokeWidth="10" strokeLinecap="round" />
    <path d="M530 440c-5-55 25-80 75-80s80 25 75 80z" fill={CRUST} />
  </g>
);
const FashionScene = () => (
  <g>
    <rect className="sc-s" x="80" y="60" width="640" height="500" rx="12" />
    <path d="M130 130h540" className="sc-line" strokeWidth="12" fill="none" />
    <path d="M230 130v40M400 130v40M570 130v40" className="sc-line" strokeWidth="6" fill="none" />
    <path d="M200 170h60l50 50-30 30-15-15v220h-70V235l-15 15-30-30z" className="sc-p" />
    <path d="M375 170h50l20 90-15 10 45 200H325l45-200-15-10z" className="sc-a" />
    <path d="M540 170h60l40 40v120h-25v-80 230h-32V350h-6v130h-32V250v80h-25V210z" className="sc-ink" />
    <rect x="100" y="510" width="600" height="14" rx="4" fill={WOOD} />
  </g>
);
const FlowerScene = () => (
  <g>
    <rect className="sc-s" x="80" y="60" width="640" height="500" rx="12" />
    <path d="M400 420C380 320 300 280 270 200M400 420C405 310 400 250 400 160M400 420C420 320 500 290 530 210M400 420C370 360 310 350 250 340M400 420c30-60 90-60 150-90" fill="none" stroke="#4f7a4a" strokeWidth="9" strokeLinecap="round" />
    {[[270, 195], [400, 155], [532, 205], [248, 338], [552, 328]].map(([x, y], i) => (
      <g key={i} transform={`translate(${x} ${y})`}>
        {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} className={i % 2 ? 'sc-p' : 'sc-a'} cx="0" cy="-30" rx="21" ry="30" transform={`rotate(${a})`} />)}
        <circle r="17" fill="#f2c14e" />
      </g>
    ))}
    <path d="M320 410h160l-22 130H342z" className="sc-ink" />
  </g>
);

const SCENES: Record<ShopKind, Record<SceneName, () => ReactElement>> = {
  bakery: { hero: BakeryHero, story: BakeryStory },
  instrument: { hero: InstrumentHero, story: InstrumentStory },
  general: { hero: GeneralHero, story: GeneralStory },
  cafe: { hero: CafeScene, story: CafeScene },
  fashion: { hero: FashionScene, story: FashionScene },
  flowers: { hero: FlowerScene, story: FlowerScene },
};

export function Scene({ kind, name, label }: { kind: ShopKind; name: SceneName; label: string }) {
  const Art = SCENES[kind][name];
  return (
    <svg className={`scene scene-${name}`} viewBox="0 0 800 640" role="img" aria-label={label} preserveAspectRatio="xMidYMid meet">
      <Art />
    </svg>
  );
}

export const sceneCss = `
.scene{display:block;width:100%;height:auto;filter:drop-shadow(0 24px 40px rgba(20,12,6,.18))}
.sc-p{fill:var(--primary)}.sc-a{fill:var(--accent)}.sc-ink{fill:var(--dark)}.sc-s{fill:color-mix(in srgb,var(--accent) 18%,var(--surface))}.sc-t{fill:color-mix(in srgb,var(--primary) 12%,var(--surface))}.sc-line{stroke:var(--primary);stroke-linecap:round}
/* big home page */
.hero-xl{padding:64px 0 88px}.hero-xl h1{font-size:clamp(2.5rem,4.8vw,4rem);line-height:1.08}
.hero-xl .hero-grid{gap:40px}@media(min-width:960px){.hero-xl .hero-grid{grid-template-columns:.9fr 1.1fr;min-height:560px}}
.hero-xl .hero-photo{max-width:none;aspect-ratio:5/4}
.trust{background:var(--surface);border-block:1px solid var(--line)}
.trust ul{display:grid;gap:18px;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));padding-block:26px}.trust li{display:flex;gap:14px;align-items:center}.trust strong{display:block;line-height:1.3}.trust small{color:var(--muted);display:block;line-height:1.4}
`;
