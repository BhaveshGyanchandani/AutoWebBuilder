'use client';

import Link from 'next/link';
import { useState } from 'react';
import { api } from '../../../../lib/api';
import { errorText } from '../../../../lib/hooks';

const FIELDS = [
  ['name', 'Name', true], ['sku', 'SKU', true], ['price', 'Price', true], ['discountPrice', 'Discount price', false],
  ['description', 'Description', false], ['category', 'Category', false], ['stock', 'Stock', false],
  ['lowStockThreshold', 'Low-stock threshold', false], ['status', 'Status', false],
] as const;

interface Job { id: string; status: string; totalRows: number; successfulRows: number; failedRows: number }
interface RowError { row: number; field?: string; message: string }

/** Upload -> Column mapping -> Validation -> Preview -> Import -> Results (docs/ADMIN.md). */
export default function ImportPage() {
  const [step, setStep] = useState<'upload' | 'map' | 'preview' | 'done'>('upload');
  const [job, setJob] = useState<Job | null>(null);
  const [headers, setHeaders] = useState<string[]>([]);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [sample, setSample] = useState<string[][]>([]);
  const [preview, setPreview] = useState<{ job: Job; preview: Array<{ row: number; name: string; sku: string; price: string }>; errors: RowError[]; totalErrors: number } | null>(null);
  const [errors, setErrors] = useState<RowError[]>([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError('');
    try { await fn(); } catch (e) { setError(errorText(e)); } finally { setBusy(false); }
  };

  const upload = (file: File) => run(async () => {
    const form = new FormData();
    form.append('file', file);
    const r = await api<{ job: Job; headers: string[]; suggestedMapping: Record<string, string>; sample: string[][] }>('/products/import', { method: 'POST', form });
    setJob(r.job); setHeaders(r.headers); setMapping(r.suggestedMapping); setSample(r.sample); setStep('map');
  });

  const validate = () => run(async () => {
    const clean = Object.fromEntries(Object.entries(mapping).filter(([, v]) => v));
    setPreview(await api(`/imports/${job!.id}/validate`, { method: 'POST', body: { mapping: clean } }));
    setStep('preview');
  });

  const confirmImport = () => run(async () => {
    const done = await api<Job>(`/imports/${job!.id}/confirm`, { method: 'POST' });
    setJob(done);
    setErrors((await api<{ items: RowError[] }>(`/imports/${job!.id}/errors?pageSize=100`)).items);
    setStep('done');
  });

  return (
    <>
      <h1>Bulk import</h1>
      <p className="sub">Upload a .csv or .xlsx file (max 5 MB, 5,000 rows). Existing SKUs are updated.</p>
      {error && <p className="err" role="alert">{error}</p>}

      {step === 'upload' && (
        <div className="card">
          <label htmlFor="file">Spreadsheet</label>
          <input id="file" type="file" accept=".csv,.xlsx" disabled={busy} onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
          <p className="muted">Columns we recognise: name, sku, price, discount price, description, category, stock, status.</p>
        </div>
      )}

      {step === 'map' && (
        <div className="card">
          <h2>Match your columns</h2>
          <div className="grid2">
            {FIELDS.map(([key, label, required]) => (
              <div className="field" key={key}>
                <label htmlFor={`m-${key}`}>{label}{required ? ' *' : ''}</label>
                <select id={`m-${key}`} value={mapping[key] ?? ''} onChange={(e) => setMapping((m) => ({ ...m, [key]: e.target.value }))}>
                  <option value="">{required ? 'Choose column…' : '— not in file —'}</option>
                  {headers.map((h) => <option key={h} value={h}>{h}</option>)}
                </select>
              </div>
            ))}
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table><thead><tr>{headers.map((h) => <th key={h}>{h}</th>)}</tr></thead>
              <tbody>{sample.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody></table>
          </div>
          <div className="row" style={{ marginTop: 12 }}>
            <button className="btn" disabled={busy || !mapping.name || !mapping.sku || !mapping.price} onClick={validate}>Validate</button>
            <button className="btn ghost" onClick={() => setStep('upload')}>Start over</button>
          </div>
        </div>
      )}

      {step === 'preview' && preview && (
        <div className="card">
          <h2>Review</h2>
          <p><span className="badge ok">{preview.job.successfulRows} ready to import</span> <span className={`badge ${preview.totalErrors ? 'bad' : ''}`}>{preview.job.failedRows} rows with problems (skipped)</span></p>
          {preview.preview.length > 0 && (
            <table><thead><tr><th>Row</th><th>Name</th><th>SKU</th><th>Price</th></tr></thead>
              <tbody>{preview.preview.map((r) => <tr key={r.row}><td>{r.row}</td><td>{r.name}</td><td>{r.sku}</td><td>{r.price}</td></tr>)}</tbody></table>
          )}
          {preview.errors.length > 0 && (
            <>
              <h3 style={{ marginTop: 16 }}>Problems</h3>
              <ul>{preview.errors.map((e, i) => <li key={i}>Row {e.row}{e.field ? ` · ${e.field}` : ''}: {e.message}</li>)}</ul>
              {preview.totalErrors > preview.errors.length && <p className="muted">…and {preview.totalErrors - preview.errors.length} more.</p>}
            </>
          )}
          <div className="row">
            <button className="btn" disabled={busy || preview.job.successfulRows === 0} onClick={confirmImport}>Import {preview.job.successfulRows} products</button>
            <button className="btn ghost" onClick={() => setStep('map')}>Back</button>
          </div>
        </div>
      )}

      {step === 'done' && job && (
        <div className="card">
          <h2>Import {job.status === 'COMPLETED' ? 'complete' : job.status.toLowerCase()}</h2>
          <p><span className="badge ok">{job.successfulRows} imported</span> <span className={`badge ${job.failedRows ? 'bad' : ''}`}>{job.failedRows} failed</span></p>
          {errors.length > 0 && <ul>{errors.map((e, i) => <li key={i}>Row {e.row}{e.field ? ` · ${e.field}` : ''}: {e.message}</li>)}</ul>}
          <Link className="btn" href="/products">View products</Link>
        </div>
      )}
    </>
  );
}
