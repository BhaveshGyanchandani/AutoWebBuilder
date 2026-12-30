import { CallToAction, DesignCard, KINDS, PageHead } from '../../../components/site/parts';

export const metadata = { title: 'Designs · Website Platform', description: 'Ready-made online shop designs with live demos.' };

export default function DesignsPage() {
  return (
    <>
      <PageHead title="Designs" text="Every one opens as a working shop with made-up products. Yours replace them." />
      <nav className="mk-wrap mk-tabs" aria-label="Kinds of shop">
        {KINDS.map((k) => <a key={k.id} href={`#${k.id}`}>{k.label}</a>)}
      </nav>
      {KINDS.map((k) => (
        <section className="mk-sec tight" id={k.id} key={k.id}>
          <div className="mk-wrap">
            <h2>{k.label}</h2>
            <p>{k.description}</p>
            <div className="mk-designs">{k.designs.map((d) => <DesignCard key={d.id} {...d} />)}</div>
          </div>
        </section>
      ))}
      <CallToAction />
    </>
  );
}
