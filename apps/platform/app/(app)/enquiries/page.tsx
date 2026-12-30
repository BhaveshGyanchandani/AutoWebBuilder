'use client';

import { downloadCsv } from '../../../lib/csv';
import { useApi } from '../../../lib/hooks';

interface Enquiry { id: string; name: string; email: string; phone: string | null; vertical: string | null; message: string; createdAt: string }

/** People who used "Enquire" on the platform's home page. For the platform owner only (the API enforces it). */
export default function EnquiriesPage() {
  const list = useApi<Enquiry[]>('/enquiries');
  const rows = list.data ?? [];
  return (
    <>
      <div className="row spread">
        <div>
          <h1>Enquiries</h1>
          <p className="sub">{list.data ? `${rows.length} messages from your home page.` : "Messages from your home page."}</p>
        </div>
        <button className="btn ghost" type="button" disabled={!rows.length} onClick={() => downloadCsv('enquiries', ['Date', 'Name', 'Email', 'Phone', 'Shop type', 'Message'], rows.map((e) => [new Date(e.createdAt).toLocaleString(), e.name, e.email, e.phone, e.vertical, e.message]))}>Download spreadsheet</button>
      </div>
      {list.error && <p className="err">{list.error}</p>}
      {!list.data ? null : list.data.length === 0 ? (
        <div className="card empty"><h2>No enquiries yet</h2><p className="muted">Messages sent from the Enquire page appear here.</p></div>
      ) : (
        <div className="card table-card">
          <table>
            <thead><tr><th>Date</th><th>From</th><th>Phone</th><th>Shop type</th><th>Message</th></tr></thead>
            <tbody>
              {rows.map((e) => (
                <tr key={e.id}>
                  <td>{new Date(e.createdAt).toLocaleDateString()}</td>
                  <td>{e.name}<br /><a href={`mailto:${e.email}`}>{e.email}</a></td>
                  <td>{e.phone ?? '—'}</td>
                  <td>{e.vertical ?? '—'}</td>
                  <td style={{ whiteSpace: 'pre-wrap' }}>{e.message}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
