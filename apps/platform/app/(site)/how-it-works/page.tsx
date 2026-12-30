import Link from 'next/link';
import { HowTo } from '../../../components/site/HowTo';
import { CallToAction, PageHead, SectionHead } from '../../../components/site/parts';

export const metadata = { title: 'How to use it · Website Platform', description: 'From sign-in to a published shop.' };

const DETAIL = [
  ['Sign in', 'Use your Google account or an email and password. Your shop and its data are kept under your sign-in.'],
  ['Choose your kind of shop', 'Bakery, clinic, clothing or any other. You only see designs that suit it.'],
  ['Pick a design', 'Open the live demos first if you want to click around.'],
  ['Name your business', 'The design fills in with your name, ready for your own words.'],
  ['Add products and photos', 'One at a time, or all together from a spreadsheet.'],
  ['Arrange your pages', 'Drag sections where you want them and choose your colours and looks.'],
  ['Preview and publish', 'Check it privately, then put it online. Later changes go live when you publish again.'],
] as const;

export default function HowItWorksPage() {
  return (
    <>
      <PageHead eyebrow="How to use it" title={<>No code. Just <em>choose, type and drag</em></>} text="Tap a step to see what it looks like.">
        <div className="mk-actions"><Link className="mk-btn" href="/create">Start your website</Link></div>
      </PageHead>
      <section className="mk-sec"><div className="mk-wrap"><HowTo /></div></section>
      <section className="mk-sec tint">
        <div className="mk-wrap mk-split">
          <SectionHead eyebrow="In detail" title="The whole journey" />
          <ol className="mk-timeline">{DETAIL.map(([title, text]) => <li key={title} data-reveal><h3>{title}</h3><p>{text}</p></li>)}</ol>
        </div>
      </section>
      <CallToAction />
    </>
  );
}
