import { TEMPLATE_DEFINITIONS } from '@website-platform/templates/dist/registry';
import { VERTICALS } from '@website-platform/templates/dist/verticals';
import Link from 'next/link';

/** Every design on offer, grouped by kind of shop, from the same list the sign-up flow uses. */
export const KINDS = VERTICALS.map((v) => ({
  id: v.id,
  label: v.label,
  group: v.group,
  description: v.description,
  designs: v.templates.flatMap((id) => TEMPLATE_DEFINITIONS.filter((t) => t.metadata.id === id).map((t) => ({ id, name: t.metadata.name, description: t.metadata.description }))),
}));
/** Kinds under their headings, in the order of the list. */
export const GROUPS = [...new Set(KINDS.map((k) => k.group))].map((name) => ({ name, id: name.toLowerCase().replace(/[^a-z]+/g, '-'), kinds: KINDS.filter((k) => k.group === name) }));
export const DESIGN_COUNT = KINDS.reduce((n, k) => n + k.designs.length, 0);

/** A live miniature of a demo shop inside a browser frame. */
export function Frame({ id, title }: { id: string; title: string }) {
  return (
    <div className="mk-frame">
      <div className="mk-frame-bar" aria-hidden="true"><i /><i /><i /></div>
      <div className="mk-frame-view"><iframe src={`/demos/${id}`} title={title} loading="lazy" tabIndex={-1} sandbox="allow-same-origin" scrolling="no" /></div>
    </div>
  );
}

export function DesignCard({ id, name, description }: { id: string; name: string; description: string }) {
  return (
    <article className="mk-design">
      <Frame id={id} title={`${name} preview`} />
      <h3>{name}</h3>
      <p>{description}</p>
      <div className="mk-actions">
        <a className="mk-link" href={`/demos/${id}`} target="_blank" rel="noreferrer">Open demo<span className="mk-sr"> of {name}</span></a>
        <Link className="mk-link" href={`/create?design=${id}`}>Use this design</Link>
      </div>
    </article>
  );
}

export function PageHead({ title, text }: { title: string; text: string }) {
  return (
    <section className="mk-head">
      <div className="mk-wrap">
        <h1>{title}</h1>
        <p className="mk-lead">{text}</p>
      </div>
    </section>
  );
}

export function CallToAction() {
  return (
    <section className="mk-cta">
      <div className="mk-wrap">
        <h2>Have a look, then make it yours.</h2>
        <div className="mk-actions">
          <Link className="mk-btn" href="/create">Start your website</Link>
          <Link className="mk-link" href="/enquire">Or ask us a question</Link>
        </div>
      </div>
    </section>
  );
}
