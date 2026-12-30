import { DESIGN_COUNT, DESIGNS, GROUPS } from '../../../components/site/catalogue';
import { DesignBrowser } from '../../../components/site/DesignBrowser';
import { CallToAction, PageHead } from '../../../components/site/parts';

export const metadata = { title: 'Designs · Website Platform', description: 'Ready-made website and shop designs with live demos.' };

export default function DesignsPage() {
  return (
    <>
      <PageHead eyebrow="Templates" title={<>Find the one that <em>feels like you</em></>} text={`${DESIGN_COUNT} designs. Every one opens as a working site with made-up products or services. Yours replace them.`} />
      <DesignBrowser designs={DESIGNS} groups={GROUPS} />
      <CallToAction />
    </>
  );
}
