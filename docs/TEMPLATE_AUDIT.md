# Template audit (before batch 1)

The 55 templates on `page-builder` at 44a5590, each built from its sample content. Every page type was
screenshotted at 390 and 1280 px, checked for horizontal overflow at 360, 768, 1280 and 1920 px, and
run through axe-core. Lighthouse (mobile, simulated, localhost with gzip) was run on each home page, so
its figures are lab figures; INP was not measured.

## Across the collection

- Overflow: none at any of the four widths.
- Lighthouse: performance 99 to 100, accessibility 94 to 100, largest LCP 1660 ms, largest CLS 0.037.
- axe: `region` on every page comes from the preview-only banner. The rest is in the table.
- Almost every picture is a flat vector drawing. This is the largest single reason the sites look generated,
  and it hurts most where buyers expect photographs (hotel, restaurant, property, travel, portfolio work).
- Repeated patterns: hero with two buttons, card grid, reason cards with line icons, FAQ, promo band,
  four-column footer; category chips with icons; moving word bands.
- Shared CSS carries radial gradients, a `.blob` rule, gradient placeholders, a gradient page head and a
  translucent blurred header.
- The page builder's ready-made sections contain invented figures ("4.8 average rating", "2,000 orders
  sent", "10+ years"). These can reach a published site and should be replaced with marked placeholders.
- No template had privacy or terms pages, or a dedicated prices or questions page.
- Sample reviews are correctly hidden from published sites.
- Contact details are obvious placeholders (12 Sample Street, hello@example.com, +91 00000 00000).
- The contact form did nothing when sent empty, and Escape did not close the phone menu (both fixed in batch 1).

## Image, icon and font sources

| Source | Where | Licence | Status |
|---|---|---|---|
| Vector drawings | `storefront-kit/art*.ts`, `scenes.tsx` | written in this repository | authorship rests on the file comments; no separate record |
| Fonts | `theme/fonts/*.ts` | SIL OFL 1.1 (`theme/fonts/LICENSES.txt`) | recorded; files not re-downloaded to compare |
| Line icons | `storefront-kit/icons.tsx` | **none recorded** | **unverified**: several paths resemble Feather/Lucide (MIT/ISC), whose notice would then be required |
| Photographs (atelier-01, new) | `atelier-01/photos.ts` | CC0 | recorded in `atelier-01/LICENCES.md` |

## Verdicts

refine: 27, keep: 15, rebuild: 8, refined in batch 1: 2, propose removal: 3. Nothing has been removed.

| Template | Industry | Pages | Problems and generated-looking patterns | axe rules | Lighthouse perf/a11y, LCP | Near-duplicate | Verdict |
|---|---|---|---|---|---|---|---|
| ecommerce-01 (Atelier Commerce) | Other shop | home, list, item, about, contact, cart, checkout, 404 | Letter-monogram gradient blocks instead of products; stock order hero, icon strip, tiles, grid; one console 404 | none | 100/100, 907 ms | instrument-01/02 | **refine** |
| ecommerce-02 (Everyday Market) | Other shop | home, list, item, about, contact, cart, checkout, 404 | Centred headline, search and two buttons; decorative drawing fills the first screen | landmark-unique, heading-order | 100/100, 1359 ms | none seen | **keep** |
| ecommerce-03 (Minimal Shop) | Other shop | home, list, item, about, contact, cart, checkout, 404 | Strong index layout; drawings repeat | heading-order, scrollable-region-focusable | 100/100, 1209 ms | none seen | **keep** |
| bakery-01 (Golden Crust Bakery) | Bakery | home, list, item, gallery, contact, cart, checkout, 404 | Line-icon category tiles; gradient product placeholders; low-contrast pill | color-contrast | 100/96, 1004 ms | bakery-02 | **refine** |
| bakery-02 (Sugar Bloom Patisserie) | Bakery | home, list, item, gallery, contact, cart, checkout, 404 | Slogan copy ("Life is short"); centred hero on solid magenta; icon circles | color-contrast | 100/100, 908 ms | bakery-01 | **refine** |
| bakery-03 (Hearth & Rye Sourdough) | Bakery | home, list, item, gallery, contact, cart, checkout, 404 | Three icon reason columns; drawing adds little | none | 100/100, 906 ms | none seen | **refine** |
| instrument-01 (Resonance Music House) | Music instruments | home, list, item, about, contact, cart, checkout, 404 | Same structure as ecommerce-01; icon placeholders as products | color-contrast | 100/96, 1006 ms | instrument-02, ecommerce-01 | **refine** |
| instrument-02 (Backbeat Studio Gear) | Music instruments | home, list, item, about, contact, cart, checkout, 404 | A recolour of instrument-01 | color-contrast | 100/96, 906 ms | instrument-01 | **rebuild** |
| cafe-01 (Corner Table Café) | Café | home, list, item, about, contact, cart, checkout, 404 | Moving word band; arched cards | heading-order, scrollable-region-focusable | 100/100, 1361 ms | none seen | **keep** |
| fashion-01 (Thread & Form) | Clothing | home, list, item, about, contact, cart, checkout, 404 | Clothes shown as flat drawings, which a buyer cannot judge | scrollable-region-focusable, heading-order | 100/100, 1360 ms | none seen | **refine** |
| flowers-01 (Petal & Stem) | Florist | home, list, item, about, contact, cart, checkout, 404 | Circle category icons; drawing-led | scrollable-region-focusable, heading-order | 100/100, 1361 ms | none seen | **keep** |
| grocery-01 (Daily Basket) | Grocery | home, list, item, about, contact, cart, checkout, 404 | Mosaic of decorative shapes | heading-order | 100/100, 1210 ms | electronics-01, pets-01 | **refine** |
| custom-01 (Blank Canvas) | Build your own | home, list, item, about, contact, cart, checkout, 404 | Blank on purpose | none | 100/100, 907 ms | none seen | **keep** |
| salon-01 (Still Water Salon) | Salon and spa | home, list, item, about, contact, cart, checkout, 404 | Tilted cards beside a centred headline; decoration over content | scrollable-region-focusable, heading-order | 100/100, 1361 ms | sweets-01, toys-01 | **refine** |
| jewel-01 (Lumen Atelier) | Jewellery | home, list, item, about, contact, cart, checkout, 404 | Luxury trade shown with drawings; centred hero with two buttons | scrollable-region-focusable, heading-order | 100/100, 1210 ms | atelier-01 covers the same trade | **rebuild** |
| books-01 (Paper Lantern Books) | Bookshop | home, list, item, about, contact, cart, checkout, 404 | Clear contents-page idea; books are identical drawings | heading-order, scrollable-region-focusable | 100/98, 1214 ms | none seen | **keep** |
| decor-01 (Hearthstone Home) | Home and decor | home, list, item, about, contact, cart, checkout, 404 | Card overlapping a drawing | color-contrast, heading-order | 100/100, 1360 ms | kitchen-01, travel-01 | **refine** |
| sweets-01 (Mithai Junction) | Sweet shop | home, list, item, about, contact, cart, checkout, 404 | Tilted cards, moving band, everything centred | heading-order, scrollable-region-focusable | 100/100, 1208 ms | salon-01, toys-01 | **refine** |
| studio-01 (Northlight Studio) | Services and studios | home, list, item, about, contact, cart, checkout, 404 | Portfolio with no real work to show | heading-order, scrollable-region-focusable | 99/100, 1660 ms | none seen | **refine** |
| restaurant-02 (Copper Pot) | Restaurant | home, list, item, about, gallery, contact, cart, checkout, 404 | Gradient over a drawing where food photography is expected | scrollable-region-focusable, heading-order | 100/100, 1210 ms | hotel-01, photography-01 | **rebuild** |
| kitchen-01 (Tiffin Theory) | Takeaway and tiffin | home, list, item, about, contact, cart, checkout, 404 | Decorative mosaic; small category labels | target-size, heading-order | 100/96, 1362 ms | decor-01 | **refine** |
| organic-01 (Low Meadow) | Farm and organic | home, list, item, about, gallery, contact, cart, checkout, 404 | Plain and readable; drawing-led | scrollable-region-focusable, heading-order | 100/100, 1360 ms | none seen | **keep** |
| icecream-01 (Slow Scoop) | Ice cream | home, list, item, about, contact, cart, checkout, 404 | Moving band and arched cards | heading-order, scrollable-region-focusable | 100/100, 1210 ms | cafe-01 | **keep** |
| spices-01 (Pepper & Palm) | Spices and tea | home, list, item, about, contact, cart, checkout, 404 | Low contrast on the yellow page | scrollable-region-focusable, heading-order, color-contrast | 100/100, 1058 ms | none seen | **refine** |
| footwear-01 (Ninefold) | Shoes | home, list, item, about, contact, cart, checkout, 404 | Shoes as drawings; low contrast on orange | color-contrast, heading-order, scrollable-region-focusable | 100/96, 1360 ms | none seen | **refine** |
| ethnic-01 (Neelkamal Weaves) | Sarees and ethnic wear | home, list, item, about, contact, cart, checkout, 404 | Fabric cannot be sold from drawings; small targets | scrollable-region-focusable, target-size, heading-order | 100/100, 1360 ms | none seen | **refine** |
| beauty-01 (Dew & Clay) | Beauty and skincare | home, list, item, about, contact, cart, checkout, 404 | Small targets; drawing-led | scrollable-region-focusable, target-size, heading-order | 100/96, 1211 ms | organic-01, flowers-01 (stacked header) | **refine** |
| barber-01 (Straight Razor Social) | Barber shop | home, list, item, about, gallery, contact, 404 | Price board is useful; icon reason boxes | heading-order | 100/100, 1362 ms | none seen | **keep** |
| optical-01 (Second Glance) | Opticians | home, list, item, about, contact, cart, checkout, 404 | Eye chart drawing fills the first screen | heading-order | 100/100, 1360 ms | none seen | **refine** |
| furniture-01 (Plain Joinery) | Furniture | home, list, item, about, gallery, contact, cart, checkout, 404 | Furniture as drawings | scrollable-region-focusable, heading-order | 100/100, 1358 ms | none seen | **refine** |
| nursery-01 (Understory) | Plant nursery | home, list, item, about, gallery, contact, cart, checkout, 404 | Good question-led sorting; rounded cards everywhere | heading-order, scrollable-region-focusable | 100/98, 1510 ms | none seen | **keep** |
| crafts-01 (Loom & Kiln) | Handicrafts | home, list, item, about, gallery, contact, cart, checkout, 404 | Side column layout is distinct; drawings | scrollable-region-focusable, heading-order | 100/100, 1210 ms | interior-01 | **keep** |
| hardware-01 (Spanner Yard) | Hardware and tools | home, list, item, about, contact, cart, checkout, 404 | Search-first suits the trade; very loud colour | landmark-unique, heading-order | 100/100, 1366 ms | none seen | **keep** |
| repair-01 (Fixed by Friday) | Home repairs | home, list, item, about, contact, 404 | Generic drawing, joke copy, prices hard to compare | heading-order | 100/100, 1361 ms | none seen | **refined in batch 1** |
| interior-01 (Room Tone) | Interior design | home, list, item, about, gallery, contact, 404 | Design studio with no photographs of rooms | scrollable-region-focusable, heading-order | 100/100, 1209 ms | crafts-01 | **rebuild** |
| gym-01 (Ironline) | Gym and fitness | home, list, item, about, contact, 404 | Very large display type; small targets; moving band | target-size, heading-order, scrollable-region-focusable | 100/96, 1212 ms | none seen | **keep** |
| yoga-01 (Slow Mornings) | Yoga studio | home, list, item, about, gallery, contact, 404 | Moving band; icon reasons; cream-and-serif look | scrollable-region-focusable, heading-order | 100/100, 1211 ms | none seen | **refine** |
| clinic-01 (Banyan Family Clinic) | Clinic | home, list, item, about, contact, 404 | Decorative building drawing; icon chips; hours and fees buried | heading-order | 100/100, 1059 ms | none seen | **refined in batch 1** |
| pharmacy-01 (Neem Street Pharmacy) | Pharmacy | home, list, item, about, contact, cart, checkout, 404 | Search-first; low contrast in places | color-contrast, landmark-unique, heading-order | 100/100, 1362 ms | realestate-01, hardware-01 | **keep** |
| sports-01 (Long Off Sports) | Sports shop | home, list, item, about, contact, cart, checkout, 404 | Gradient over drawing | heading-order, scrollable-region-focusable | 100/100, 1362 ms | none seen | **refine** |
| electronics-01 (Kilohertz) | Electronics | home, list, item, about, contact, cart, checkout, 404 | Mosaic tiles carrying three short phrases | heading-order | 100/100, 1209 ms | grocery-01, pets-01 | **refine** |
| toys-01 (Tumble Street) | Toy shop | home, list, item, about, contact, cart, checkout, 404 | Tilted cards, moving band | color-contrast, heading-order | 100/100, 1214 ms | salon-01, sweets-01 | **refine** |
| pets-01 (Wag & Whisker) | Pet shop | home, list, item, about, contact, cart, checkout, 404 | Mosaic tiles; circle icons | heading-order | 100/100, 1209 ms | grocery-01, electronics-01 | **refine** |
| stationery-01 (Margin Notes) | Stationery | home, list, item, about, contact, cart, checkout, 404 | Ruled-paper idea is its own | heading-order, scrollable-region-focusable | 100/100, 1362 ms | none seen | **keep** |
| auto-01 (Redline Garage Supply) | Car and bike | home, list, item, about, contact, cart, checkout, 404 | Road drawing says nothing about parts | heading-order | 100/100, 1513 ms | none seen | **refine** |
| education-01 (Second Bell Academy) | Coaching and tuition | home, list, item, about, contact, 404 | Mosaic tiles; no timetable near the top | heading-order | 100/100, 1362 ms | none seen | **refine** |
| photography-01 (Quiet Shutter) | Photography | home, list, item, about, gallery, contact, 404 | A photographer site with no photographs | scrollable-region-focusable, heading-order | 100/100, 1059 ms | restaurant-02, hotel-01 | **rebuild** |
| events-01 (Marigold & Mic) | Event planner | home, list, item, about, gallery, contact, 404 | Moving band; curtain drawing | heading-order, scrollable-region-focusable | 100/100, 1367 ms | none seen | **refine** |
| consulting-01 (Clear Column) | Accounts and consulting | home, list, item, about, contact, 404 | Skyline drawing; deadlines list is useful | heading-order, scrollable-region-focusable | 100/100, 1362 ms | organic-01 (stacked header) | **refine** |
| realestate-01 (Keyturn Homes) | Property | home, list, item, about, contact, 404 | Homes shown as icons, not photographs | heading-order | 100/100, 1361 ms | none seen | **rebuild** |
| hotel-01 (Lakewell House) | Homestay and hotel | home, list, item, about, gallery, contact, 404 | A hotel with no photographs; gradient over drawing | scrollable-region-focusable, heading-order | 100/100, 1215 ms | restaurant-02 | **rebuild** |
| travel-01 (Offbeat Atlas) | Travel and tours | home, list, item, about, gallery, contact, 404 | Destinations as drawings | scrollable-region-focusable, heading-order | 100/100, 1364 ms | decor-01 | **rebuild** |
| business-01 (Corporate Clean) | not offered | home | Skeleton page: three boxes, vague copy, no navigation on phones; not offered to users | color-contrast | 100/94, 755 ms | restaurant-01, portfolio-01 | **propose removal** |
| restaurant-01 (Table & Fork) | not offered | home | Skeleton page with empty menu and hours; not offered to users | color-contrast | 100/94, 755 ms | business-01 | **propose removal** |
| portfolio-01 (Folio) | not offered | home | Skeleton page with no work shown; not offered to users | none | 100/100, 754 ms | business-01 | **propose removal** |
