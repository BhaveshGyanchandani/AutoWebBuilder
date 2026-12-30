/**
 * Live demo shops for the public website: every design built with sample products, exactly as the
 * publisher builds a customer's site. Nothing here is read from or written to the database.
 */
import { Controller, Get, NotFoundException, Param, Res } from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import { TEMPLATE_DEFINITIONS, VERTICALS, buildSite, type SiteData, type SiteFile } from '@website-platform/templates';
import type { Response } from 'express';
import { Public } from '../common/decorators/public.decorator';

const SHOPS: Record<string, { company: string; categories: string[]; products: Array<[string, number]> }> = {
  bakery: {
    company: 'Golden Crust',
    categories: ['Breads', 'Cakes', 'Pastries'],
    products: [['Country sourdough', 220], ['Chocolate truffle cake', 850], ['Butter croissant', 120], ['Rye loaf', 240], ['Vanilla cupcakes', 320], ['Cinnamon bun', 140], ['Focaccia', 260], ['Fruit tart', 380], ['Choco chip cookies', 180]],
  },
  instruments: {
    company: 'Resonance',
    categories: ['Strings', 'Keys & drums', 'Studio'],
    products: [['Acoustic guitar', 8500], ['Digital piano', 32000], ['Snare drum', 6400], ['Studio microphone', 5200], ['Practice amp', 7800], ['Violin outfit', 9800], ['Headphones', 3400], ['Student flute', 6900], ['Bass guitar', 14500]],
  },
  cafe: { company: 'Corner Table', categories: ['Coffee', 'Plates', 'To take home'], products: [['Flat white', 180], ['Cold brew', 220], ['Masala toast', 160], ['House granola', 420], ['Espresso beans', 650], ['Banana bread', 140]] },
  fashion: { company: 'Thread & Form', categories: ['Tops', 'Bottoms', 'Layers'], products: [['Linen shirt', 2200], ['Cotton tee', 900], ['Pleated trousers', 2600], ['Wool overshirt', 3800], ['Denim jacket', 4200], ['Knit cardigan', 3100]] },
  flowers: { company: 'Petal & Stem', categories: ['Bouquets', 'Plants', 'Gifts'], products: [['Rose bouquet', 850], ['Lily arrangement', 1100], ['Peace lily', 650], ['Succulent trio', 540], ['Dried flower wreath', 1400], ['Gift hamper', 1900]] },
  grocery: { company: 'Daily Basket', categories: ['Staples', 'Fresh', 'Snacks'], products: [['Basmati rice 5kg', 620], ['Cold pressed oil', 390], ['Seasonal fruit box', 450], ['Farm eggs', 110], ['Trail mix', 280], ['Jaggery', 120]] },
  custom: { company: 'Your Business', categories: ['First group', 'Second group'], products: [['Sample item one', 500], ['Sample item two', 750], ['Sample item three', 900], ['Sample item four', 1200]] },
  salon: { company: 'Still Water', categories: ['Hair', 'Skin', 'Products'], products: [['Cut and finish', 700], ['Full colour', 2400], ['Head massage', 500], ['Facial', 1500], ['Hair oil', 450], ['Gift voucher', 1000]] },
  jewellery: { company: 'Lumen', categories: ['Rings', 'Chains', 'Earrings'], products: [['Plain band', 3200], ['Stone ring', 5400], ['Fine chain', 4100], ['Pendant', 2800], ['Small hoops', 1900], ['Drop earrings', 2600]] },
  books: { company: 'Paper Lantern', categories: ['Fiction', 'Ideas', 'Stationery'], products: [['A quiet novel', 399], ['Short stories', 299], ['History of places', 550], ['On making things', 450], ['Ruled notebook', 180], ['Ink pen', 320]] },
  decor: { company: 'Hearthstone', categories: ['Light', 'Linen', 'Table'], products: [['Table lamp', 2400], ['Floor lamp', 4800], ['Linen throw', 1800], ['Cushion pair', 1100], ['Stoneware set', 2200], ['Wooden tray', 750]] },
  sweets: { company: 'Mithai Junction', categories: ['Mithai', 'Namkeen', 'Boxes'], products: [['Kaju katli 500g', 520], ['Besan ladoo 500g', 360], ['Masala mix', 180], ['Banana chips', 160], ['Festival box', 1100], ['Wedding box', 2400]] },
  portfolio: { company: 'Northlight', categories: ['Sessions', 'Prints', 'Kits'], products: [['Half day session', 6000], ['Full day session', 11000], ['Framed print', 2500], ['Poster set', 900], ['Starter kit', 1500], ['Gift card', 1000]] },
  general: {
    company: 'Everyday Store',
    categories: ['Home', 'Gifts', 'Essentials'],
    products: [['Ceramic mug', 450], ['Linen tote', 650], ['Scented candle', 520], ['Desk lamp', 1850], ['Notebook set', 380], ['Water bottle', 720], ['Cushion cover', 560], ['Wall clock', 1450], ['Gift box', 990]],
  },
};

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function demoSite(templateId: string): SiteData | null {
  const vertical = VERTICALS.find((v) => (v.templates as readonly string[]).includes(templateId));
  if (!vertical || !TEMPLATE_DEFINITIONS.some((t) => t.metadata.id === templateId)) return null;
  const shop = SHOPS[vertical.id]!;
  const categories = shop.categories.map((name, i) => ({ id: `c${i}`, name, slug: slug(name), description: null, count: 0 }));
  const products = shop.products.map(([name, price], i) => {
    const category = categories[i % categories.length]!;
    category.count += 1;
    return {
      id: `p${i}`, slug: slug(name), name, description: `${name} from ${shop.company}. This is a sample product.`, sku: `DEMO-${i}`,
      price: price.toFixed(2), discountPrice: null, image: null, images: [], category, attributes: null, inStock: true, stock: 'in' as const,
      createdAt: new Date(Date.UTC(2026, 0, 30 - i)).toISOString(),
    };
  });
  return { websiteId: 'demo', apiUrl: '', products, categories, config: { templateId, companyName: shop.company, businessType: vertical.label, currency: 'INR', theme: {}, content: {} } };
}

// A design's demo only changes when the code does, so it is built once per server.
const built = new Map<string, Map<string, SiteFile>>();

function demoFiles(templateId: string) {
  let files = built.get(templateId);
  if (!files) {
    const site = demoSite(templateId);
    if (!site) return null;
    files = new Map(buildSite(site, { mode: 'preview', basePath: `/demos/${templateId}` }).map((f) => [f.path, f]));
    built.set(templateId, files);
  }
  return files;
}

/** Served to visitors at /demos/... (the dashboard forwards that address here). */
@Public()
@SkipThrottle()
@Controller('demos')
export class DemosController {
  @Get([':templateId', ':templateId/*path'])
  serve(@Param('templateId') templateId: string, @Param('path') rest: string[] | string | undefined, @Res() res: Response) {
    const files = demoFiles(templateId);
    const path = (Array.isArray(rest) ? rest.join('/') : (rest ?? '')).replace(/\/+$/, '');
    const file = files?.get(path) ?? files?.get(path ? `${path}/index.html` : 'index.html');
    if (!file) throw new NotFoundException();
    const type = file.path.endsWith('.html') ? 'text/html' : file.path.endsWith('.css') ? 'text/css' : file.path.endsWith('.js') ? 'text/javascript' : file.path.endsWith('.xml') ? 'application/xml' : 'text/plain';
    const content = type === 'text/html' ? String(file.content).replace('Preview: this site is not published yet', 'Demo shop with sample products · checkout is switched off') : file.content;
    res.set({ 'Content-Type': `${type}; charset=utf-8`, 'X-Robots-Tag': 'noindex' }).send(content);
  }
}
