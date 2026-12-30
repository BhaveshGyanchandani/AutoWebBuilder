import { CallToAction, PageHead } from '../../../components/site/parts';

export const metadata = { title: 'FAQ · Website Platform', description: 'Common questions about building your shop.' };

const QUESTIONS = [
  ['Do I need to know how to code?', 'No. You change the site by typing, dragging and choosing. CSS editing is there only if you want it.'],
  ['How are payments taken?', 'Customers place their order on your site without paying online. You confirm it and share how to pay.'],
  ['Can I change the design later?', 'You can change colours, fonts, looks, sections and pages at any time.'],
  ['Which pages can I drag and drop?', 'Your home page and the pages you add. Standard pages such as Products and Contact have forms for their words and pictures.'],
  ['What if I make a mistake?', 'Use Undo while editing, or restore an earlier saved version from History.'],
  ['Are my changes live at once?', 'No. Customers see them after you publish.'],
  ['What does it cost?', 'Send us an enquiry with what you need and we will reply with the details.'],
] as const;

export default function FaqPage() {
  return (
    <>
      <PageHead title="Questions" text="If yours is not here, ask us from the contact page." />
      <section className="mk-sec tight">
        <div className="mk-wrap mk-faq">
          {QUESTIONS.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        </div>
      </section>
      <CallToAction />
    </>
  );
}
