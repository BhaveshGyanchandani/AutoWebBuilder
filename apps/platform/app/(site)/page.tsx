import Link from 'next/link';
import { CallToAction, DESIGN_COUNT, DesignCard, Frame, KINDS } from '../../components/site/parts';

/** A varied handful for the front page. The rest are one click away. */
const SHOWN = ['restaurant-02', 'footwear-01', 'yoga-01', 'furniture-01', 'electronics-01', 'hotel-01', 'sweets-01', 'gym-01', 'photography-01'];

const WORK = [
  ['Pages', 'Drag sections where you want them. Click a line to rewrite it. Pictures can be cropped or made into a collage.'],
  ['Looks', 'Buttons, cards, headings, header and footer each come in several styles, previewed in your own colours.'],
  ['Products', 'Add them one at a time or bring in a spreadsheet. Stock is tracked for you.'],
  ['Orders', 'Customers fill a cart and place the order. You confirm it and agree how they pay.'],
  ['Mistakes', 'Undo while you edit, or bring back any earlier save from History.'],
  ['Customers', 'Enquiries from your contact page are collected for you, and you can add a WhatsApp button.'],
] as const;

/** The home page: what it is, what it looks like, and the way in. */
export default function HomePage() {
  return (
    <>
      <section className="mk-hero">
        <div className="mk-wrap">
          <h1>A website for your shop that you can <em>change yourself.</em></h1>
          <div className="mk-hero-row">
            <div>
              <p className="mk-lead">Pick a finished design for your shop, restaurant, clinic or studio. Put in your products and words, move things around, and publish.</p>
              <div className="mk-actions">
                <Link className="mk-btn" href="/create">Start your website</Link>
                <Link className="mk-link" href="/designs">Look at the {DESIGN_COUNT} designs</Link>
              </div>
            </div>
            <figure>
              <Frame id="bakery-01" title="Example bakery shop" />
              <figcaption>Golden Crust, one of the bakery designs. <a href="/demos/bakery-01" target="_blank" rel="noreferrer">Click through it</a>.</figcaption>
            </figure>
          </div>
        </div>
      </section>

      <section className="mk-sec">
        <div className="mk-wrap mk-split">
          <div>
            <h2>The website, and the shop behind it</h2>
            <p>One sign-in for both.</p>
            <Link className="mk-link" href="/features">Everything it does</Link>
          </div>
          <dl className="mk-index">
            {WORK.map(([term, text]) => (
              <div key={term}><dt>{term}</dt><dd>{text}</dd></div>
            ))}
          </dl>
        </div>
      </section>

      <section className="mk-sec">
        <div className="mk-wrap">
          <div className="mk-row">
            <h2>Start close to what you sell</h2>
            <Link className="mk-link" href="/designs">All {DESIGN_COUNT} designs</Link>
          </div>
          <div className="mk-designs">
            {KINDS.flatMap((k) => k.designs).filter((d) => SHOWN.includes(d.id)).sort((a, b) => SHOWN.indexOf(a.id) - SHOWN.indexOf(b.id)).map((d) => <DesignCard key={d.id} {...d} />)}
          </div>
        </div>
      </section>

      <section className="mk-sec">
        <div className="mk-wrap">
          <h2>How it goes</h2>
          <ol className="mk-steps">
            <li><h3>Choose a design</h3><p>Say what kind of shop you run and pick from the designs made for it.</p></li>
            <li><h3>Make it yours</h3><p>Your name, your products, your photos, your colours.</p></li>
            <li><h3>Publish</h3><p>Check the private preview first. Change anything later and publish again.</p></li>
          </ol>
        </div>
      </section>

      <CallToAction />
    </>
  );
}
