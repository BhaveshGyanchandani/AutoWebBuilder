import { CallToAction, DESIGN_COUNT, DesignCard, GROUPS, PageHead } from '../../../components/site/parts';

export const metadata = { title: 'Designs · Website Platform', description: 'Ready-made online shop designs with live demos.' };

export default function DesignsPage() {
  return (
    <>
      <PageHead title="Designs" text={`${DESIGN_COUNT} of them. Every one opens as a working site with made-up products or services. Yours replace them.`} />
      <nav className="mk-wrap mk-tabs" aria-label="Kinds of business">
        {GROUPS.map((g) => <a key={g.id} href={`#${g.id}`}>{g.name}</a>)}
      </nav>
      {GROUPS.map((g) => (
        <section className="mk-sec tight" id={g.id} key={g.id}>
          <div className="mk-wrap">
            <h2>{g.name}</h2>
            <div className="mk-designs">
              {g.kinds.flatMap((k) => k.designs.map((d, i) => <div key={d.id} id={i ? undefined : k.id} className="mk-kind"><p className="mk-small">{k.label}</p><DesignCard {...d} /></div>))}
            </div>
          </div>
        </section>
      ))}
      <CallToAction />
    </>
  );
}
