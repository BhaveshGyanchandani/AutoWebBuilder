import { CallToAction, PageHead } from '../../../components/site/parts';

export const metadata = { title: 'Features · Website Platform', description: 'What you can do with your website and shop.' };

const GROUPS = [
  { title: 'Design your pages', text: 'A visual editor for your home page and any pages you add.', items: ['Drag, drop, copy and remove sections', 'Ready-made section and whole-page designs', 'Looks for buttons, headings, cards, pictures, header and footer', 'Colours, fonts, corners and spacing for the whole shop', 'Picture cropping, collages and your own uploads', 'CSS editing for those who want it'] },
  { title: 'Run your shop', text: 'The dashboard keeps the business side together.', items: ['Products, categories and stock', 'Import products from a spreadsheet', 'Cart, checkout and order tracking', 'A list of your customers', 'Enquiries from your contact page', 'WhatsApp button'] },
  { title: 'Publishing', text: 'Look before you go live, and go back if you need to.', items: ['Private preview before publishing', 'Version history you can restore from', 'Page titles and descriptions for search engines', 'Layouts for phone, tablet and computer', 'Your own menu and extra pages', 'Each business sees only its own data'] },
];

export default function FeaturesPage() {
  return (
    <>
      <PageHead title="What it does" text="Change how your site looks and manage what it sells, from one sign-in." />
      {GROUPS.map((g) => (
        <section className={"mk-sec tight"} key={g.title}>
          <div className="mk-wrap mk-split">
            <div><h2>{g.title}</h2><p>{g.text}</p></div>
            <ul className="mk-list">{g.items.map((item) => <li key={item}>{item}</li>)}</ul>
          </div>
        </section>
      ))}
      <CallToAction />
    </>
  );
}
