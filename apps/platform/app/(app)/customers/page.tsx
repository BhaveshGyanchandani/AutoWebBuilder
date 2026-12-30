'use client';

import { useState } from 'react';
import { api } from '../../../lib/api';
import { downloadCsv } from '../../../lib/csv';
import { errorText, useApi } from '../../../lib/hooks';

interface Customer { id: string; name: string; email: string; phone: string | null; orderCount: number; createdAt: string }

/** The shop's buyers, built from the orders placed on the live site. */
export default function CustomersPage() {
  const list = useApi<{ items: Customer[]; total: number }>('/customers?pageSize=50');
  const [error, setError] = useState('');

  async function download() {
    try {
      const all: Customer[] = [];
      for (let page = 1; page <= 100; page++) {
        const next = await api<{ items: Customer[]; total: number }>(`/customers?pageSize=100&page=${page}`);
        all.push(...next.items);
        if (!next.items.length || all.length >= next.total) break;
      }
      downloadCsv('customers', ['Name', 'Email', 'Phone', 'Orders', 'Since'], all.map((c) => [c.name, c.email, c.phone, c.orderCount, new Date(c.createdAt).toLocaleDateString()]));
      setError('');
    } catch (e) {
      setError(errorText(e));
    }
  }

  return (
    <>
      <h1>Customers</h1>
      <p className="sub">{list.data?.total ?? 0} people have ordered from you.</p>
      {!!list.data?.total && <p><button className="btn ghost small" type="button" onClick={() => void download()}>Download spreadsheet</button></p>}
      {(error || list.error) && <p className="err">{error || list.error}</p>}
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
