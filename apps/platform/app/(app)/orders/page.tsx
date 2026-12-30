'use client';

import { Fragment, useState } from 'react';
import { api } from '../../../lib/api';
import { downloadCsv } from '../../../lib/csv';
import { errorText, money, useApi } from '../../../lib/hooks';

interface Order {
  id: string; status: string; total: string; currency: string; createdAt: string; notes: string | null;
  customer: { name: string; email: string };
  items: Array<{ id: string; productName: string; quantity: number; unitPrice: string }>;
  shippingAddress: { line1?: string; city?: string; postalCode?: string; country?: string } | null;
}

const NEXT: Record<string, string[]> = {
  PENDING: ['CONFIRMED', 'CANCELLED'], CONFIRMED: ['PROCESSING', 'CANCELLED'], PROCESSING: ['SHIPPED', 'CANCELLED'], SHIPPED: ['DELIVERED'], DELIVERED: [], CANCELLED: [],
};
const tone = (s: string) => (s === 'DELIVERED' ? 'ok' : s === 'CANCELLED' ? 'bad' : s === 'PENDING' ? 'warn' : 'info');

export default function OrdersPage() {
  const [status, setStatus] = useState('');
  const orders = useApi<{ items: Order[]; total: number }>(`/orders?pageSize=50${status ? `&status=${status}` : ''}`);
  const [open, setOpen] = useState<string | null>(null);
  const [error, setError] = useState('');

  async function move(o: Order, to: string) {
    try {
      await api(`/orders/${o.id}/status`, { method: 'PATCH', body: { status: to } });
      setError('');
      await orders.reload();
    } catch (e) {
      setError(errorText(e));
    }
  }

  /** Every order matching the filter, not just the ones on screen. */
  async function download() {
    try {
      const all: Order[] = [];
      for (let page = 1; page <= 100; page++) {
        const next = await api<{ items: Order[]; total: number }>(`/orders?pageSize=100&page=${page}${status ? `&status=${status}` : ''}`);
        all.push(...next.items);
        if (!next.items.length || all.length >= next.total) break;
      }
      downloadCsv('orders', ['Order', 'Date', 'Customer', 'Email', 'Items', 'Total', 'Currency', 'Status'], all.map((o) => [o.id, new Date(o.createdAt).toLocaleString(), o.customer.name, o.customer.email, o.items.map((i) => `${i.quantity} x ${i.productName}`).join('; '), Number(o.total), o.currency, o.status]));
      setError('');
    } catch (e) {
      setError(errorText(e));
    }
  }

  return (
    <>
      <h1>Orders</h1>
      <p className="sub">{orders.data?.total ?? 0} orders</p>
      <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status" style={{ width: 'auto', marginBottom: 12 }}>
        <option value="">All statuses</option>{Object.keys(NEXT).map((s) => <option key={s}>{s}</option>)}
      </select>
      <button className="btn ghost small" type="button" style={{ marginLeft: 8 }} disabled={!orders.data?.total} onClick={() => void download()}>Download spreadsheet</button>
      {(error || orders.error) && <p className="err">{error || orders.error}</p>}
      <div className="card" style={{ padding: 0, overflowX: 'auto' }}>
        <table>
          <thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th><th>Date</th><th /></tr></thead>
          <tbody>
            {orders.data?.items.map((o) => (
              <Fragment key={o.id}>
                <tr>
                  <td><button className="btn ghost small" onClick={() => setOpen(open === o.id ? null : o.id)}>{o.id.slice(-8)}</button></td>
                  <td>{o.customer.name}<br /><span className="muted">{o.customer.email}</span></td>
                  <td>{money(o.total, o.currency)}</td>
                  <td><span className={`badge ${tone(o.status)}`}>{o.status}</span></td>
                  <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                  <td className="row">{NEXT[o.status]?.map((to) => <button key={to} className={`btn small ${to === 'CANCELLED' ? 'danger' : 'ghost'}`} onClick={() => move(o, to)}>{to === 'CANCELLED' ? 'Cancel' : `Mark ${to.toLowerCase()}`}</button>)}</td>
                </tr>
                {open === o.id && (
                  <tr><td colSpan={6}>
                    <ul>{o.items.map((i) => <li key={i.id}>{i.quantity} × {i.productName} @ {money(i.unitPrice, o.currency)}</li>)}</ul>
                    {o.shippingAddress && <p className="muted">Ship to: {[o.shippingAddress.line1, o.shippingAddress.city, o.shippingAddress.postalCode, o.shippingAddress.country].filter(Boolean).join(', ')}</p>}
                    {o.notes && <p className="muted">Note: {o.notes}</p>}
                  </td></tr>
                )}
              </Fragment>
            ))}
            {orders.data?.items.length === 0 && <tr><td colSpan={6} className="muted">No orders yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
