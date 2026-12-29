'use client';

import { useApi } from '../../../lib/hooks';

interface Customer { id: string; name: string; email: string; phone: string | null; orderCount: number; createdAt: string }

/** The shop's buyers, built from the orders placed on the live site. */
export default function CustomersPage() {
  const list = useApi<{ items: Customer[]; total: number }>('/customers?pageSize=50');
  return (
    <>
      <h1>Customers</h1>
      <p className="sub">{list.data?.total ?? 0} people have ordered from you.</p>
      {list.error && <p className="err">{list.error}</p>}
      {list.data?.items.length === 0 ? (
        <div className="card empty"><h2>No customers yet</h2><p className="muted">People appear here after their first order. Publish your site and share the link.</p></div>
      ) : (
        <div className="card table-card">
          <table>
            <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Orders</th><th>Since</th></tr></thead>
            <tbody>
              {list.data?.items.map((c) => (
                <tr key={c.id}>
                  <td>{c.name}</td>
                  <td><a href={`mailto:${c.email}`}>{c.email}</a></td>
                  <td>{c.phone ?? '—'}</td>
                  <td>{c.orderCount}</td>
                  <td>{new Date(c.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
