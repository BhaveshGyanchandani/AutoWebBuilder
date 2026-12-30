/**
 * Typefaces a design can bring with it, so that it looks the same on every phone and computer. They are
 * open-licensed (LICENSES.txt), Latin letters only, and travel inside the shop's own stylesheet: no
 * request to anybody else, and the page's security policy already allows it.
 *
 * Server side only: these are large, so nothing that runs in the dashboard's browser may import this file.
 */
import { instrumentSerif } from './instrument-serif';
import { bowlbyOne } from './bowlby-one';
import { youngSerif } from './young-serif';
import { shrikhand } from './shrikhand';
import { rozhaOne } from './rozha-one';
import { yatraOne } from './yatra-one';
import { alfaSlabOne } from './alfa-slab-one';
import { anton } from './anton';
import { marcellus } from './marcellus';
import { italiana } from './italiana';
import { limelight } from './limelight';
import { dmSerifDisplay } from './dm-serif-display';
import { gloock } from './gloock';
import { lilitaOne } from './lilita-one';
import { courierPrime } from './courier-prime';
import { bricolageGrotesque } from './bricolage-grotesque';
import { unbounded } from './unbounded';
import { fredoka } from './fredoka';
import { baloo2 } from './baloo-2';
import { bigShouldersDisplay } from './big-shoulders-display';
import { syne } from './syne';
import { cormorant } from './cormorant';
import { fraunces } from './fraunces';
import { archivo } from './archivo';
import { figtree } from './figtree';
import { outfit } from './outfit';
import { bodoniModa } from './bodoni-moda';
import { redHatDisplay } from './red-hat-display';

export interface WebFont {
  family: string;
  weight: string;
  /** Which system letters stand in until it is ready, and for letters it does not have. */
  like: 'sans' | 'serif' | 'narrow' | 'mono';
  data: string;
}

export const WEB_FONTS = { instrumentSerif, bowlbyOne, youngSerif, shrikhand, rozhaOne, yatraOne, alfaSlabOne, anton, marcellus, italiana, limelight, dmSerifDisplay, gloock, lilitaOne, courierPrime, bricolageGrotesque, unbounded, fredoka, baloo2, bigShouldersDisplay, syne, cormorant, fraunces, archivo, figtree, outfit, bodoniModa, redHatDisplay } satisfies Record<string, WebFont>;
export type WebFontName = keyof typeof WEB_FONTS;

const LIKE: Record<WebFont['like'], string> = {
  sans: 'ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif',
  serif: 'Georgia,Cambria,"Times New Roman",serif',
  narrow: '"Avenir Next Condensed","Roboto Condensed","Arial Narrow",Impact,sans-serif',
  mono: 'ui-monospace,"Cascadia Mono",Consolas,"Courier New",monospace',
};

export const fontStack = (name: WebFontName) => `"${WEB_FONTS[name].family}",${LIKE[WEB_FONTS[name].like]}`;
export const fontFace = (name: WebFontName) => {
  const f: WebFont = WEB_FONTS[name];
  return `@font-face{font-family:"${f.family}";font-weight:${f.weight};font-style:normal;font-display:swap;src:url("data:font/woff2;base64,${f.data}") format("woff2")}`;
};
