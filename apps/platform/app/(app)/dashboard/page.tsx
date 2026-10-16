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

  return (
    <>
      <h1>Dashboard</h1>
      <p className="sub">Live numbers for your business.</p>

      <div className="cards">
        <div className="stat"><div className="n">{money(data.revenue.total, data.revenue.currency)}</div><div className="l">Revenue (confirmed orders)</div></div>
        <div className="stat"><div className="n">{data.orders.total}</div><div className="l">Orders · {data.orders.byStatus.PENDING ?? 0} pending</div></div>
        <div className="stat"><div className="n">{data.products.total}</div><div className="l">Products · {data.products.active} active</div></div>
        <div className="stat"><div className="n">{data.lowStock}</div><div className="l">Low-stock products</div></div>
      </div>

      <div className="grid2">
        <section className="card">
          <h2>Website</h2>
          {data.website ? (
            <>
              <p><strong>{data.website.name}</strong> <span className={`badge ${tone(data.website.status)}`}>{data.website.status}</span></p>
              <p className="muted">Template {data.website.templateId}</p>
              {data.deployment && (
                <p>
                  Last deployment: <span className={`badge ${tone(data.deployment.status)}`}>{data.deployment.status}</span>
                  {data.deployment.errorMessage && <span className="err"> {data.deployment.errorMessage}</span>}
                </p>
              )}
              {data.deployment?.liveUrl && <p><a href={data.deployment.liveUrl} target="_blank" rel="noreferrer">{data.deployment.liveUrl}</a></p>}
              <Link className="btn" href="/website">Manage website</Link>
            </>
          ) : (
            <>
              <p className="muted">You have not created a website yet.</p>
              <Link className="btn" href="/website">Create your website</Link>
            </>
          )}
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
