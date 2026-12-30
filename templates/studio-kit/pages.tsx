/** The pages behind the home page: about, contact and gallery, each in several arrangements. */
import type { BlockData } from '../builder/blocks';
import type { StoreData } from '../storefront-kit/build';
import type { Ctx } from '../storefront-kit/context';
import { Icon } from '../storefront-kit/icons';
import { SCENE_NAMES, Scene, type SceneName, type ShopKind } from '../storefront-kit/scenes';
import { composer } from './home';

const str = (v: unknown) => (typeof v === 'string' ? v : '');
/** Line breaks survive minifying only as elements. */
export const lines = (text: string) => text.split('\n').map((l, i) => <span key={i}>{i > 0 && <br />}{l}</span>);
const safeUrl = (v: unknown) => (/^(https?:\/\/|\/(?!\/))\S+$/i.test(str(v)) ? str(v) : '');

export type AboutStyle = 'half' | 'poster' | 'letter' | 'arch' | 'wide' | 'strip';

/** Drawn with the same blocks as the home page, so it always belongs to the design. */
export function aboutBlocks(ctx: Ctx, kind: ShopKind, look: AboutStyle): BlockData[] {
  const h = composer(ctx, kind);
  const t = (section: string, field: string) => ctx.text('about', section, field);
  const image = ctx.media('about', 'hero', 'image')?.url ?? '';
  const layout = { half: 'half', poster: 'poster', letter: 'editorial', arch: 'arch', wide: 'card', strip: 'strip' }[look];
  const hero = h.b('Hero', { title: t('hero', 'title'), text: t('hero', 'description'), image, art: kind, scene: 'story', layout, tone: 'plain' });
  const story = h.b('ImageText', { title: t('story', 'title'), text: t('story', 'description'), image: '', art: kind, scene: 'detail', imageSide: look === 'half' || look === 'arch' ? 'left' : 'right', layout: { half: 'overlap', poster: 'wide', letter: 'side', arch: 'side', wide: 'panel', strip: 'wide' }[look], tone: look === 'wide' ? 'soft' : 'plain' });
  const values = h.b('Cards', { title: t('values', 'title'), layout: { half: 'split', poster: 'rows', letter: 'rows', arch: 'split', wide: 'grid', strip: 'bento' }[look], tone: look === 'poster' ? 'dark' : look === 'letter' || look === 'strip' ? 'plain' : 'soft', items: ctx.list('about', 'values', 'items').map((v) => ({ icon: '', title: str(v.title), text: str(v.description) })) });
  const rest = look === 'letter' || look === 'arch' ? [h.reviews('single', 'plain')] : [h.pictures(look === 'poster' ? 'strip' : 'bento')];
  return [hero, story, values, ...rest.filter((b) => b !== null), h.promo('strip')];
}

export type ContactStyle = 'split' | 'panel' | 'poster' | 'cards' | 'picture';

export function ContactPage({ ctx, kind, look }: { ctx: Ctx; kind: ShopKind; look: ContactStyle }) {
  const detail = (field: string) => ctx.text('contact', 'details', field) || ctx.text('global', 'footer', field);
  const [email, phone, address] = ['email', 'phone', 'address'].map(detail) as [string, string, string];
  const hours = ctx.text('contact', 'details', 'hours');
  const faq = ctx.list('home', 'faq', 'items').slice(0, 4);
  const rows = [
    phone && { icon: 'phone', label: 'Call', body: <a href={`tel:${phone.replace(/[^\d+]/g, '')}`}>{phone}</a> },
    email && { icon: 'mail', label: 'Write', body: <a href={`mailto:${email}`}>{email}</a> },
    address && { icon: 'pin', label: 'Visit', body: address },
    hours && { icon: 'clock', label: 'Open', body: lines(hours) },
  ].filter((r) => !!r);
  const nothing = !email && !phone && !address;
  return (
    <>
      <section className={`ct ct-${look}`}>
        <div className="wrap ct-in">
          <div className="ct-head">
            <h1>{ctx.text('contact', 'header', 'title')}</h1>
            <p className="lead">{ctx.text('contact', 'header', 'description')}</p>
          </div>
          <dl className="ct-list">
            {rows.map((r) => <div key={r.label}><dt><Icon name={r.icon} size={18} /> {r.label}</dt><dd>{r.body}</dd></div>)}
          </dl>
          {email ? (
            <form className="contact-form" id="contact-form" data-to={email} noValidate>
              <div className="field"><label htmlFor="c-name">Your name</label><input id="c-name" name="name" maxLength={120} autoComplete="name" required /></div>
              <div className="field"><label htmlFor="c-subject">What is it about?</label><input id="c-subject" name="subject" maxLength={150} /></div>
              <div className="field"><label htmlFor="c-msg">{ctx.enquire ? 'Tell us what you need, and when' : 'Your message'}</label><textarea id="c-msg" name="message" rows={6} maxLength={3000} required /></div>
              <button className="btn lg" type="submit">{ctx.enquire ?? 'Send message'}</button>
              <p className="muted small">This opens your email app with your message ready to send.</p>
            </form>
          ) : (
            <p className="empty-note">{ctx.build.mode === 'preview' && nothing ? 'Add your email, phone and address in the dashboard (Content, then Contact) to show them here. Your email also switches on the message form.' : phone ? 'Give us a call and we will help straight away.' : 'Our contact details will be here soon.'}</p>
          )}
          <div className="ct-art"><Scene kind={kind} name="detail" label="" /></div>
        </div>
      </section>
      {faq.length > 0 && (
        <section className="sec alt fq-split">
          <div className="wrap">
            <header className="sec-head"><h2>{ctx.text('home', 'faq', 'title')}</h2></header>
            <div className="b-faq">{faq.map((f, i) => <details key={i}><summary>{str(f.question)}</summary><p>{str(f.answer)}</p></details>)}</div>
          </div>
        </section>
      )}
    </>
  );
}

export type GalleryStyle = 'masonry' | 'grid' | 'frames' | 'wide';

/** The owner's own pictures, then photos of what they sell. Until there are any, drawings hold the places. */
export function GalleryPage({ ctx, data, kind, look }: { ctx: Ctx; data: StoreData; kind: ShopKind; look: GalleryStyle }) {
  const own = ctx.list('gallery', 'photos', 'items').map((p) => ({ title: str(p.title), url: safeUrl(p.url), href: '' }));
  const sold = data.products.filter((p) => p.images[0]).slice(0, 12).map((p) => ({ title: p.name, url: p.images[0]!.url, href: ctx.productHref(p) }));
  const real = [...own.filter((p) => p.url), ...sold];
  const shown = real.length ? real : own;
  // A drawing that suits each place: scenes first, single things after.
  const order: SceneName[] = ['hero', 'item1', 'story', 'item3', 'detail', 'item0', 'item4', 'item2', 'item6', 'item5', 'item7'];
  return (
    <>
      <section className="page-head gl-head"><div className="wrap"><h1>{ctx.text('gallery', 'header', 'title')}</h1><p className="lead">{ctx.text('gallery', 'header', 'description')}</p></div></section>
      <section className="sec tight">
        <div className="wrap">
          <ul className={`gl gl-${look}`}>
            {shown.map((p, i) => (
              <li key={i}><figure>
                {p.url ? (
                  <button type="button" className="shot" data-lightbox={p.url} data-caption={p.title} aria-label={`Enlarge ${p.title || 'photo'}`}><img src={p.url} alt={p.title} width={800} height={800} /></button>
                ) : (
                  <span className="shot"><Scene kind={kind} name={order[i % order.length] ?? SCENE_NAMES[0]} label={p.title} /></span>
                )}
                {p.title && <figcaption>{p.href ? <a href={p.href}>{p.title}</a> : p.title}</figcaption>}
              </figure></li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
