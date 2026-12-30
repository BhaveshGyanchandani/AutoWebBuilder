import Link from 'next/link';
import { DESIGN_COUNT, design, GROUPS, KIND_NAMES } from '../../components/site/catalogue';
import { FaqList } from '../../components/site/FaqList';
import { HowTo } from '../../components/site/HowTo';
import { CallToAction, Frame, SectionHead } from '../../components/site/parts';
import { QUESTIONS } from '../../components/site/questions';
import { Showcase } from '../../components/site/Showcase';

/** A varied handful for the front page. The rest are one click away. */
const SHOWN = ['restaurant-02', 'footwear-01', 'yoga-01', 'furniture-01', 'electronics-01', 'hotel-01', 'gym-01', 'photography-01'];

const BENTO = [
  ['wide', 'Drag-and-drop pages', 'Move sections, copy them, remove them. Click a line to rewrite it.'],
  ['', 'Looks in your colours', 'Buttons, cards, headings, header and footer each come in several styles.'],
  ['', 'Pictures made easy', 'Crop, upload or make a collage without another app.'],
  ['dark', 'Products and stock', 'Add one at a time or import a spreadsheet. Stock is tracked for you.'],
  ['', 'Cart and orders', 'Customers order on your site; you confirm and agree how they pay.'],
  ['lime', 'Undo anything', 'Undo while you edit, or bring back an earlier save from History.'],
  ['wide', 'Enquiries in one place', 'Messages from your contact page are collected for you, and you can add a WhatsApp button.'],
] as const;

export default function HomePage() {
  return (
    <>
      <section className="mk-hero">
        <div className="mk-wrap mk-hero-copy">
          <p className="mk-pill"><span />{DESIGN_COUNT} designs for {KIND_NAMES.length} kinds of business</p>
          <h1>Your business, <em>beautifully</em> online.</h1>
          <p className="mk-lead">Pick a finished design for your shop, restaurant, clinic or studio. Put in your products and words, move things around, and publish.</p>
          <div className="mk-actions">
            <Link className="mk-btn" href="/create">Start your website</Link>
            <Link className="mk-btn ghost" href="/designs">Explore the designs</Link>
          </div>
        </div>
        <div className="mk-wrap mk-stack">
          <div className="left"><Frame id="flowers-01" title="Florist design" /></div>
          <div className="mid"><Frame id="bakery-01" title="Bakery design" /></div>
          <div className="right"><Frame id="gym-01" title="Gym design" /></div>
          <div className="pocket"><Frame id="restaurant-02" title="Restaurant design on a phone" device="phone" /></div>
        </div>
      </section>

      <div className="mk-marquee" aria-label="Kinds of business">
        <ul>{KIND_NAMES.map((k) => <li key={k}>{k}</li>)}</ul>
        <ul aria-hidden="true">{KIND_NAMES.map((k) => <li key={k}>{k}</li>)}</ul>
      </div>

      <section className="mk-sec">
        <div className="mk-wrap">
          <SectionHead eyebrow="The designs" title="Each one looks like its own business" text="Not one layout in many colours. Try them on a computer and a phone." />
          <Showcase designs={SHOWN.map(design)} />
          <div className="mk-groups">
            {GROUPS.map((g) => (
              <Link key={g.id} href={`/designs?group=${g.id}`} data-reveal><strong>{g.name}</strong><span>{g.count} {g.count === 1 ? 'design' : 'designs'} →</span></Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mk-sec tint">
        <div className="mk-wrap">
          <SectionHead eyebrow="How to use it" title="From sign-in to published in five steps" text="Stop whenever you like and carry on later." center />
          <HowTo />
        </div>
      </section>

      <section className="mk-sec">
        <div className="mk-wrap">
          <SectionHead eyebrow="What you get" title="The website, and the shop behind it" text="One sign-in for both." />
          <div className="mk-bento">
            {BENTO.map(([tone, title, text]) => <article key={title} className={tone} data-reveal><h3>{title}</h3><p>{text}</p></article>)}
          </div>
        </div>
      </section>

      <section className="mk-sec tint">
        <div className="mk-wrap mk-split">
          <SectionHead eyebrow="Questions" title="Before you start">
            <Link className="mk-link" href="/faq">All questions</Link>
          </SectionHead>
          <FaqList questions={QUESTIONS.slice(0, 4)} />
        </div>
      </section>

      <CallToAction />
    </>
  );
}
