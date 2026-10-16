'use client';

import { useState } from 'react';
import { api } from '../../../lib/api';
import { errorText, useApi } from '../../../lib/hooks';

interface Row { productId: string; name: string; sku: string; quantity: number; reservedQuantity: number; available: number; lowStockThreshold: number; low: boolean }

export default function InventoryPage() {
  const [lowOnly, setLowOnly] = useState(false);
  const inv = useApi<{ items: Row[]; total: number }>(`/inventory?pageSize=100&lowStockOnly=${lowOnly}`);
  const [error, setError] = useState('');

  async function adjust(r: Row) {
    const raw = prompt(`Adjust stock for ${r.name}.\nEnter +N / -N to change, or a plain number to set the total.`, '');
    if (!raw) return;
    const t = raw.trim();
    const n = Number(t);
    if (!Number.isInteger(n)) { setError('Enter a whole number, like +10, -3 or 25'); return; }
    try {
      await api(`/inventory/${r.productId}`, { method: 'PATCH', body: /^[+-]/.test(t) ? { adjust: n } : { set: n } });
      setError('');
      await inv.reload();
    } catch (e) {
      setError(errorText(e));
    }
  }

  return (
    <>
      <h1>Inventory</h1>
      <p className="sub">Available = in stock − reserved by open orders.</p>
      <label className="row" style={{ marginBottom: 12 }}><input type="checkbox" checked={lowOnly} onChange={(e) => setLowOnly(e.target.checked)} style={{ width: 'auto' }} /> Low stock only</label>
      {(error || inv.error) && <p className="err">{error || inv.error}</p>}
      <div className="card" style={{ padding: 0, overflowX: 'auto' }}>
        <table>
          <thead><tr><th>Product</th><th>SKU</th><th>In stock</th><th>Reserved</th><th>Available</th><th>Alert at</th><th /></tr></thead>
          <tbody>
            {inv.data?.items.map((r) => (
              <tr key={r.productId}>
                <td>{r.name}</td><td>{r.sku}</td><td>{r.quantity}</td><td>{r.reservedQuantity}</td>
                <td><span className={`badge ${r.low ? 'warn' : 'ok'}`}>{r.available}</span></td>
                <td>{r.lowStockThreshold}</td>
                <td><button className="btn ghost small" onClick={() => adjust(r)}>Adjust</button></td>
              </tr>
            ))}
            {inv.data?.items.length === 0 && <tr><td colSpan={7} className="muted">Nothing to show.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
