'use client';

import Link from 'next/link';
import { money, useApi } from '../../../lib/hooks';

interface Summary {
  revenue: { total: string; currency: string };
  orders: { total: number; byStatus: Record<string, number> };
  products: { total: number; active: number };
  lowStock: number;
  recentOrders: Array<{ id: string; status: string; total: string; currency: string; createdAt: string; customer: { name: string } }>;
  website: { id: string; name: string; status: string; templateId: string; subdomain: string | null } | null;
  deployment: { id: string; status: string; errorMessage: string | null; liveUrl: string | null } | null;
}

const tone = (s: string) => (['LIVE', 'DELIVERED', 'PUBLISHED'].includes(s) ? 'ok' : ['FAILED', 'CANCELLED'].includes(s) ? 'bad' : 'warn');

export default function Dashboard() {
  const { data, error, loading } = useApi<Summary>('/dashboard/summary');
  if (loading) return <p className="muted">Loading…</p>;
  if (error || !data) return <p className="err">{error}</p>;

  const live = data.deployment?.liveUrl ?? null;
  const pending = data.orders.byStatus.PENDING ?? 0;
  const steps: Array<[boolean, string, string, string]> = [
    [!!data.website, 'Create your website', '/website', 'Pick a design and name your shop.'],
    [data.products.active > 0, 'Add products', '/products', 'Add photos too: they sell far better than drawings.'],
    [!!live, 'Publish your site', '/website', 'Then share the link with customers.'],
    [data.orders.total > 0, 'Get your first order', '/orders', 'Orders from your site land here.'],
  ];
  const done = steps.filter(([ok]) => ok).length;

  return (
    <>
      <section className="banner">
        <div>
          <p className="banner-eyebrow">{live ? 'Your shop is live' : data.website ? 'Your shop is not published yet' : 'Welcome'}</p>
          <h1>{data.website?.name ?? 'Let’s build your shop'}</h1>
          {live && <p><a href={live} target="_blank" rel="noreferrer">{live}</a></p>}
          {data.deployment?.errorMessage && <p>Last publish failed: {data.deployment.errorMessage}</p>}
        </div>
        <div className="row">
          {live && <a className="btn light" href={live} target="_blank" rel="noreferrer">View shop</a>}
          <Link className="btn light" href="/website">{data.website ? 'Edit website' : 'Create website'}</Link>
        </div>
      </section>

      <div className="cards">
        <Link className="stat" href="/orders"><div className="n">{money(data.revenue.total, data.revenue.currency)}</div><div className="l">Sales from confirmed orders</div></Link>
        <Link className="stat" href="/orders"><div className="n">{pending}</div><div className="l">Orders waiting for you · {data.orders.total} in total</div></Link>
        <Link className="stat" href="/products"><div className="n">{data.products.active}</div><div className="l">Products on sale · {data.products.total} in total</div></Link>
        <Link className="stat" href="/inventory"><div className="n">{data.lowStock}</div><div className="l">Running low on stock</div></Link>
      </div>

      <div className="grid2 gap">
        <section className="card">
          <h2>{done === steps.length ? 'You are all set' : `Finish setting up · ${done} of ${steps.length}`}</h2>
          <progress value={done} max={steps.length} aria-label="Setup progress" />
          <ul className="checklist">
            {steps.map(([ok, title, href, hint]) => (
              <li key={title} className={ok ? 'done' : ''}>
                <span aria-hidden="true">{ok ? '✓' : ''}</span>
                <div><Link href={href}>{title}</Link><small>{hint}</small></div>
              </li>
            ))}
          </ul>
        </section>

        <section className="card">
          <h2>Recent orders</h2>
          {data.recentOrders.length === 0 ? (
            <p className="muted">No orders yet.</p>
          ) : (
            <table>
              <tbody>
                {data.recentOrders.map((o) => (
                  <tr key={o.id}>
                    <td>{o.customer.name}</td>
                    <td>{money(o.total, o.currency)}</td>
                    <td><span className={`badge ${tone(o.status)}`}>{o.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <p><Link href="/orders">All orders →</Link></p>
        </section>
      </div>
    </>
  );
}
