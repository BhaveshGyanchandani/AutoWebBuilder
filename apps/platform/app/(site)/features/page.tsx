import { CallToAction, Frame, PageHead } from '../../../components/site/parts';

export const metadata = { title: 'Features · Website Platform', description: 'What you can do with your website and shop.' };

const GROUPS = [
  { title: 'Design your pages', text: 'A visual editor for your home page and any pages you add.', demo: 'furniture-01', items: ['Drag, drop, copy and remove sections', 'Ready-made section and whole-page designs', 'Looks for buttons, headings, cards, pictures, header and footer', 'Colours, fonts, corners and spacing for the whole shop', 'Picture cropping, collages and your own uploads', 'CSS editing for those who want it'] },
  { title: 'Run your shop', text: 'The dashboard keeps the business side together.', demo: 'electronics-01', items: ['Products, categories and stock', 'Import products from a spreadsheet', 'Cart, checkout and order tracking', 'A list of your customers', 'Enquiries from your contact page', 'WhatsApp button'] },
  { title: 'Publish with confidence', text: 'Look before you go live, and go back if you need to.', demo: 'hotel-01', items: ['Private preview before publishing', 'Version history you can restore from', 'Page titles and descriptions for search engines', 'Layouts for phone, tablet and computer', 'Your own menu and extra pages', 'Each business sees only its own data'] },
];

export default function FeaturesPage() {
  return (
    <>
      <PageHead eyebrow="Features" title={<>Everything behind a <em>good</em> website</>} text="Change how your site looks and manage what it sells, from one sign-in." />
      {GROUPS.map((g, i) => (
        <section className={`mk-sec${i % 2 ? ' tint' : ''}`} key={g.title}>
          <div className={`mk-wrap mk-feature${i % 2 ? ' flip' : ''}`}>
            <div data-reveal>
              <h2>{g.title}</h2>
              <p>{g.text}</p>
              <ul className="mk-ticks">{g.items.map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
            <div data-reveal><Frame id={g.demo} title={`${g.title}: example design`} /></div>
          </div>
        </section>
      ))}
      <CallToAction />
    </>
  );
}
