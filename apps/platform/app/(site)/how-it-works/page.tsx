import Link from 'next/link';
import { CallToAction, Frame, PageHead } from '../../../components/site/parts';

export const metadata = { title: 'How it works · Website Platform', description: 'From sign-in to a published shop.' };

const STEPS = [
  ['Sign in', 'Use your Google account or an email and password. Your shop and its data are kept under your sign-in.'],
  ['Choose your kind of shop', 'Bakery, music instruments or any other store. You only see designs that suit it.'],
  ['Pick a design', 'Open the live demos first if you want to click around.'],
  ['Name your business', 'The design fills in with your name, ready for your own words.'],
  ['Add products and photos', 'One at a time, or all together from a spreadsheet.'],
  ['Arrange your pages', 'Drag sections where you want them and choose your colours and looks.'],
  ['Preview and publish', 'Check it privately, then put it online. Later changes go live when you publish again.'],
] as const;

export default function HowItWorksPage() {
  return (
    <>
      <PageHead title="How it works" text="Seven steps from signing in to a published shop. Stop whenever you like and carry on later." />
      <section className="mk-sec tight">
        <div className="mk-wrap mk-split">
          <ol className="mk-timeline">{STEPS.map(([title, text]) => <li key={title}><h2>{title}</h2><p>{text}</p></li>)}</ol>
          <div className="mk-sticky">
            <Frame id="instrument-01" title="Example music shop" />
            <p className="mk-small"><Link className="mk-link" href="/designs">See every design</Link></p>
          </div>
        </div>
      </section>
      <CallToAction />
    </>
  );
}
