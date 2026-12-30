import { FaqList } from '../../../components/site/FaqList';
import { CallToAction, PageHead } from '../../../components/site/parts';
import { QUESTIONS } from '../../../components/site/questions';

export const metadata = { title: 'FAQ · Website Platform', description: 'Common questions about building your shop.' };

export default function FaqPage() {
  return (
    <>
      <PageHead eyebrow="Help" title="Questions, answered" text="If yours is not here, ask us from the contact page." />
      <section className="mk-sec"><div className="mk-wrap narrow"><FaqList questions={QUESTIONS} search /></div></section>
      <CallToAction />
    </>
  );
}
