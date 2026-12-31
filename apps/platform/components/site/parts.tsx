import Link from 'next/link';
import { tierOf } from '../../lib/tiers';
import type { CSSProperties, ReactNode } from 'react';
import type { Design } from './catalogue';

/** A live miniature of a demo shop inside a browser or phone. */
export function Frame({ id, title, device = 'desktop' }: { id: string; title: string; device?: 'desktop' | 'phone' }) {
  return (
    <div className={`mk-frame ${device}`}>
      <div className="mk-frame-bar" aria-hidden="true"><i /><i /><i /></div>
      <div className="mk-frame-view"><iframe src={`/demos/${id}`} title={title} loading="lazy" tabIndex={-1} sandbox="allow-same-origin" scrolling="no" /></div>
    </div>
  );
}

export function DesignCard({ id, name, description, kind, style, onPreview }: Pick<Design, 'id' | 'name' | 'description' | 'kind'> & { style?: CSSProperties; onPreview?(design: { id: string; name: string }): void }) {
  return (
    <article className="mk-design" style={style}>
      <div className="mk-design-shot">
        <Frame id={id} title={`${name} preview`} />
        <div className="mk-design-over">
          {onPreview ? (
            <button type="button" className="mk-btn light" onClick={() => onPreview({ id, name })}>Preview pages<span className="mk-sr"> of {name}</span></button>
          ) : (
            <a className="mk-btn light" href={`/demos/${id}`} target="_blank" rel="noreferrer">Live demo<span className="mk-sr"> of {name}</span></a>
          )}
          <Link className="mk-btn" href={`/create?design=${id}`}>Use design<span className="mk-sr"> {name}</span></Link>
        </div>
      </div>
      <p className="mk-tag">{kind} <span className={`mk-tier ${tierOf(id).toLowerCase()}`}>{tierOf(id)}</span></p>
      <h3>{name}</h3>
      <p className="mk-clamp">{description}</p>
    </article>
  );
}

export function SectionHead({ eyebrow, title, text, center, children }: { eyebrow: string; title: ReactNode; text?: string; center?: boolean; children?: ReactNode }) {
  return (
    <div className={`mk-sechead${center ? ' center' : ''}`} data-reveal>
      <p className="mk-eyebrow">{eyebrow}</p>
      <h2>{title}</h2>
      {text && <p>{text}</p>}
      {children}
    </div>
  );
}

export function PageHead({ eyebrow, title, text, children }: { eyebrow: string; title: ReactNode; text: string; children?: ReactNode }) {
  return (
    <section className="mk-head">
      <div className="mk-wrap">
        <p className="mk-eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="mk-lead">{text}</p>
        {children}
      </div>
    </section>
  );
}

export function CallToAction() {
  return (
    <section className="mk-cta">
      <div className="mk-wrap" data-reveal>
        <h2>Your shop could be <em>online</em> with your own words on it.</h2>
        <p>Pick a design, add what you sell, check the private preview and publish.</p>
        <div className="mk-actions">
          <Link className="mk-btn lime" href="/create">Start your website</Link>
          <Link className="mk-btn ghost" href="/enquire">Ask us a question</Link>
        </div>
      </div>
    </section>
  );
}
