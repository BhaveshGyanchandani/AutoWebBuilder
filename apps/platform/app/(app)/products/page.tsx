'use client';

import { allowPicture } from '../../../lib/pictures';
import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { api } from '../../../lib/api';
import { errorText, money, useApi, useCurrency } from '../../../lib/hooks';

interface Product {
  id: string; name: string; sku: string; description: string | null; price: string; discountPrice: string | null;
  status: string; categoryId: string | null;
  stock: { quantity: number; available: number; lowStockThreshold: number } | null;
  images: Array<{ id: string; url: string; altText: string | null }>;
}
interface Page<T> { items: T[]; total: number; page: number; pageSize: number }
interface Category { id: string; name: string; productCount?: number }

export default function ProductsPage() {
  const currency = useCurrency();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const qs = new URLSearchParams({ page: String(page), pageSize: '20', ...(search ? { search } : {}), ...(status ? { status } : {}) });
  const products = useApi<Page<Product>>(`/products?${qs}`);
  const categories = useApi<Category[]>('/categories');
  const [editing, setEditing] = useState<Product | 'new' | null>(null);
  const [error, setError] = useState('');

  async function remove(p: Product) {
    if (!confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    try {
      await api(`/products/${p.id}`, { method: 'DELETE' });
      await products.reload();
    } catch (e) {
      setError(errorText(e));
    }
  }

  const pages = products.data ? Math.max(1, Math.ceil(products.data.total / products.data.pageSize)) : 1;

  return (
    <>
      <div className="row spread">
        <div><h1>Products</h1><p className="sub">{products.data?.total ?? 0} products</p></div>
        <div className="row">
          <Link className="btn ghost" href="/products/import">Bulk import</Link>
          <button className="btn" onClick={() => setEditing('new')}>Add product</button>
        </div>
      </div>

      <div className="row" style={{ marginBottom: 12 }}>
        <input placeholder="Search name or SKU" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} aria-label="Search products" style={{ maxWidth: 280 }} />
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} aria-label="Filter by status" style={{ width: 'auto' }}>
          <option value="">All statuses</option><option>ACTIVE</option><option>DRAFT</option><option>ARCHIVED</option>
        </select>
      </div>
      {(error || products.error) && <p className="err">{error || products.error}</p>}

      <div className="card" style={{ padding: 0, overflowX: 'auto' }}>
        <table>
          <thead><tr><th /><th>Name</th><th>SKU</th><th>Price</th><th>Stock</th><th>Status</th><th /></tr></thead>
          <tbody>
            {products.data?.items.map((p) => (
              <tr key={p.id}>
                <td>{p.images[0] ? <img src={p.images[0].url} alt="" width={40} height={40} style={{ objectFit: 'cover', borderRadius: 6 }} /> : null}</td>
                <td>{p.name}</td>
                <td>{p.sku}</td>
                <td>{p.discountPrice ? <><s className="muted">{money(p.price, currency)}</s> {money(p.discountPrice, currency)}</> : money(p.price, currency)}</td>
                <td>{p.stock ? <span className={`badge ${p.stock.available <= p.stock.lowStockThreshold ? 'warn' : 'ok'}`}>{p.stock.available}</span> : '—'}</td>
                <td><span className={`badge ${p.status === 'ACTIVE' ? 'ok' : ''}`}>{p.status}</span></td>
                <td className="row" style={{ justifyContent: 'flex-end' }}>
                  <button className="btn ghost small" onClick={() => setEditing(p)}>Edit</button>
                  <button className="btn danger small" onClick={() => remove(p)}>Delete</button>
                </td>
              </tr>
            ))}
            {products.data?.items.length === 0 && <tr><td colSpan={7} className="muted">No products yet. Add one, or import a spreadsheet.</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="row" style={{ marginTop: 12 }}>
        <button className="btn ghost small" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
        <span className="muted">Page {page} of {pages}</span>
        <button className="btn ghost small" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</button>
      </div>

      {editing && (
        <ProductModal
          product={editing === 'new' ? null : editing}
          categories={categories.data ?? []}
          onCategoriesChanged={() => categories.reload()}
          onClose={() => setEditing(null)}
          onSaved={async () => { await products.reload(); }}
        />
      )}
    </>
  );
}

function ProductModal({ product, categories, onClose, onSaved, onCategoriesChanged }: {
  product: Product | null; categories: Category[]; onClose: () => void; onSaved: () => Promise<void>; onCategoriesChanged: () => void;
}) {
  const [current, setCurrent] = useState<Product | null>(product);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const t = (k: string) => String(f.get(k) ?? '').trim();
    const body: Record<string, unknown> = {
      name: t('name'), sku: t('sku'), description: t('description') || null, price: t('price'),
      discountPrice: t('discountPrice') || null, categoryId: t('categoryId') || null, status: t('status'),
    };
    if (!current) { body.stock = Number(t('stock') || 0); body.lowStockThreshold = Number(t('lowStockThreshold') || 5); }
    setBusy(true);
    setError('');
    try {
      const saved = current
        ? await api<Product>(`/products/${current.id}`, { method: 'PATCH', body })
        : await api<Product>('/products', { method: 'POST', body });
      setCurrent(saved);
      await onSaved();
      if (!current) return; // stay open so images can be added right away
      onClose();
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  async function addImage(file: File) {
    if (!current) return;
    setBusy(true);
    setError('');
    try {
      const form = new FormData();
      form.append('file', file);
      form.append('productId', current.id);
      form.append('altText', current.name);
      await api('/uploads', { method: 'POST', form });
      setCurrent(await api<Product>(`/products/${current.id}`));
      await onSaved();
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  async function removeImage(id: string) {
    if (!current) return;
    await api(`/uploads/${id}`, { method: 'DELETE' });
    setCurrent(await api<Product>(`/products/${current.id}`));
    await onSaved();
  }

  async function newCategory() {
    const name = prompt('New category name');
    if (!name) return;
    try { await api('/categories', { method: 'POST', body: { name } }); onCategoriesChanged(); } catch (e) { setError(errorText(e)); }
  }

  return (
    <div className="modal-bg" role="dialog" aria-modal="true" aria-label={current ? 'Edit product' : 'Add product'}>
      <div className="modal">
        <h2>{current ? 'Edit product' : 'Add product'}</h2>
        <form onSubmit={submit}>
          <div className="grid2">
            <div className="field"><label htmlFor="name">Name *</label><input id="name" name="name" required maxLength={200} defaultValue={current?.name} /></div>
            <div className="field"><label htmlFor="sku">SKU *</label><input id="sku" name="sku" required maxLength={64} defaultValue={current?.sku} /></div>
            <div className="field"><label htmlFor="price">Price *</label><input id="price" name="price" required inputMode="decimal" defaultValue={current?.price} /></div>
            <div className="field"><label htmlFor="discountPrice">Discount price</label><input id="discountPrice" name="discountPrice" inputMode="decimal" defaultValue={current?.discountPrice ?? ''} /></div>
            {!current && <>
              <div className="field"><label htmlFor="stock">Initial stock</label><input id="stock" name="stock" type="number" min={0} defaultValue={0} /></div>
              <div className="field"><label htmlFor="lowStockThreshold">Low-stock alert at</label><input id="lowStockThreshold" name="lowStockThreshold" type="number" min={0} defaultValue={5} /></div>
            </>}
            <div className="field">
              <label htmlFor="categoryId">Category</label>
              <div className="row">
                <select id="categoryId" name="categoryId" defaultValue={current?.categoryId ?? ''} className="grow"><option value="">None</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
                <button type="button" className="btn ghost small" onClick={newCategory}>New</button>
              </div>
            </div>
            <div className="field"><label htmlFor="status">Status</label><select id="status" name="status" defaultValue={current?.status ?? 'ACTIVE'}><option value="ACTIVE">On sale</option><option value="DRAFT">Hidden (draft)</option><option value="ARCHIVED">Archived</option></select></div>
          </div>
          <div className="field"><label htmlFor="description">Description</label><textarea id="description" name="description" maxLength={5000} defaultValue={current?.description ?? ''} /></div>
          {error && <p className="err" role="alert">{error}</p>}
          <div className="row">
            <button className="btn" disabled={busy}>{current ? 'Save changes' : 'Create product'}</button>
            <button type="button" className="btn ghost" onClick={onClose}>{current ? 'Close' : 'Cancel'}</button>
          </div>
        </form>

        {current && (
          <div style={{ marginTop: 18 }}>
            <h3>Images</h3>
            <div className="thumbs">
              {current.images.map((i) => (
                <div key={i.id}><img src={i.url} alt={i.altText ?? ''} /><button type="button" className="btn ghost small" onClick={() => removeImage(i.id)}>Remove</button></div>
              ))}
            </div>
            <input type="file" aria-label="Add image" accept="image/png,image/jpeg,image/webp,image/gif" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f && allowPicture(f)) void addImage(f); }} disabled={busy} style={{ marginTop: 8 }} />
          </div>
        )}
      </div>
    </div>
  );
}
