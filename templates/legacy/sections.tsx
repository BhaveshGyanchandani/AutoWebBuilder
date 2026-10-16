import type { ReactNode } from 'react';
import type { PublicProduct } from '../types';

type Fields = Record<string, unknown>;

const str = (v: unknown): string => (typeof v === 'string' ? v : '');
const items = (v: unknown): Array<Record<string, unknown>> =>
  Array.isArray(v) ? v.filter((i): i is Record<string, unknown> => !!i && typeof i === 'object') : [];
const media = (v: unknown): { url: string; alt: string } | null => {
  if (!v || typeof v !== 'object') return null;
  const m = v as { url?: unknown; alt?: unknown };
  return typeof m.url === 'string' && /^(https?:\/\/|\/(?!\/))/i.test(m.url) ? { url: m.url, alt: str(m.alt) } : null;
};

export const formatPrice = (amount: string, currency: string) => {
  try {
    return new Intl.NumberFormat('en', { style: 'currency', currency }).format(Number(amount));
  } catch {
    return `${currency} ${amount}`;
  }
};

const Heading = ({ f }: { f: Fields }) => (
  <>
    {str(f.title) && <h2>{str(f.title)}</h2>}
    {str(f.description) && <p className="lead">{str(f.description)}</p>}
  </>
);

export function Hero({ f, next }: { f: Fields; next: string }) {
  const img = media(f.image);
  return (
    <section id="hero" className="hero">
      <div className="container hero-grid">
        <div>
          <h1>{str(f.title)}</h1>
          <p className="lead">{str(f.description)}</p>
          {str(f.buttonText) && (
            <a className="btn" href={`#${next}`}>
              {str(f.buttonText)}
            </a>
          )}
        </div>
        {img && <img className="hero-img" src={img.url} alt={img.alt} />}
      </div>
    </section>
  );
}

function CardList({ list }: { list: Array<Record<string, unknown>> }) {
  if (!list.length) return null;
  return (
    <div className="cards">
      {list.map((it, i) => (
        <article className="card" key={i}>
          {str(it.title) && <h3>{str(it.title)}</h3>}
          {str(it.description) && <p>{str(it.description)}</p>}
          {str(it.price) && <p className="muted">{str(it.price)}</p>}
        </article>
      ))}
    </div>
  );
}

export function ListSection({ id, f }: { id: string; f: Fields }) {
  return (
    <section id={id}>
      <div className="container">
        <Heading f={f} />
        <CardList list={items(f.items)} />
      </div>
    </section>
  );
}

export function TextSection({ id, f }: { id: string; f: Fields }) {
  const img = media(f.image);
  return (
    <section id={id} className="alt">
      <div className="container split">
        <div>
          <Heading f={f} />
        </div>
        {img && <img className="side-img" src={img.url} alt={img.alt} />}
      </div>
    </section>
  );
}

export function Contact({ f }: { f: Fields }) {
  return (
    <section id="contact" className="alt">
      <div className="container center">
        <Heading f={f} />
        {str(f.buttonText) && <span className="btn">{str(f.buttonText)}</span>}
      </div>
    </section>
  );
}

export function Products({ f, products, currency, canBuy }: { f: Fields; products: PublicProduct[]; currency: string; canBuy: boolean }) {
  return (
    <section id="products">
      <div className="container">
        <Heading f={f} />
        {products.length === 0 ? (
          <p className="muted">Products will appear here once they are published.</p>
        ) : (
          <div className="grid products">
            {products.map((p) => (
              <article className="product" key={p.id} data-product={p.id}>
                {p.image ? <img src={p.image.url} alt={p.image.alt ?? p.name} loading="lazy" /> : <div className="ph" aria-hidden="true" />}
                <h3>{p.name}</h3>
                <p className="price">
                  {p.discountPrice ? (
                    <>
                      <s>{formatPrice(p.price, currency)}</s> <strong>{formatPrice(p.discountPrice, currency)}</strong>
                    </>
                  ) : (
                    <strong>{formatPrice(p.price, currency)}</strong>
                  )}
                </p>
                {canBuy && (
                  <button className="btn small" type="button" data-add={p.id} disabled={!p.inStock}>
                    {p.inStock ? 'Add to cart' : 'Sold out'}
                  </button>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export function Cart() {
  return (
    <section id="cart" hidden>
      <div className="container">
        <h2>Your cart</h2>
        <ul id="cart-items" className="cart-items" />
        <p>
          Total: <strong id="cart-total" />
        </p>
        <form id="checkout" className="checkout" noValidate>
          <input name="name" placeholder="Full name" required maxLength={120} autoComplete="name" />
          <input name="email" type="email" placeholder="Email" required maxLength={254} autoComplete="email" />
          <input name="phone" placeholder="Phone (optional)" maxLength={30} autoComplete="tel" />
          <input name="line1" placeholder="Address" required maxLength={200} autoComplete="address-line1" />
          <input name="city" placeholder="City" required maxLength={100} autoComplete="address-level2" />
          <input name="postalCode" placeholder="Postal code" required maxLength={20} autoComplete="postal-code" />
          <input name="country" placeholder="Country" required maxLength={100} autoComplete="country-name" />
          <button className="btn" type="submit">
            Place order
          </button>
          <p id="checkout-msg" role="status" />
        </form>
      </div>
    </section>
  );
}

export function Section({ k, f, products, currency, canBuy, next }: { k: string; f: Fields; products: PublicProduct[]; currency: string; canBuy: boolean; next: string }): ReactNode {
  switch (k) {
    case 'hero':
      return <Hero f={f} next={next} />;
    case 'featuredProducts':
      return <Products f={f} products={products} currency={currency} canBuy={canBuy} />;
    case 'contact':
      return <Contact f={f} />;
    case 'about':
      return <TextSection id="about" f={f} />;
    default:
      return Array.isArray(f.items) ? <ListSection id={k} f={f} /> : <TextSection id={k} f={f} />;
  }
}
