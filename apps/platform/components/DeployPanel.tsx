'use client';

import { useEffect, useRef, useState } from 'react';
import { api } from '../lib/api';
import { errorText, useApi } from '../lib/hooks';

interface Deployment { id: string; status: string; url: string | null; errorMessage: string | null; createdAt: string; provider: string }

const ACTIVE = ['PENDING', 'VALIDATING', 'PREPARING', 'BUILDING', 'DEPLOYING'];
const tone = (s: string) => (s === 'LIVE' ? 'ok' : s === 'FAILED' || s === 'CANCELLED' ? 'bad' : 'warn');

/** Deploy / redeploy, with live status polling (the job runs asynchronously on the server). */
export function DeployPanel({ site, onChanged }: { site: { id: string; status: string }; onChanged: () => void }) {
  const list = useApi<Deployment[]>(`/websites/${site.id}/deployments`);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const { reload } = list;
  const current = list.data?.[0];
  const live = list.data?.find((d) => d.status === 'LIVE');
  const running = !!current && ACTIVE.includes(current.status);

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => void reload(), 1500);
    return () => clearInterval(t);
  }, [running, reload]);

  // Tell the parent only when a running deployment becomes LIVE (never on mount: that would loop).
  const prev = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (prev.current && ACTIVE.includes(prev.current) && current?.status === 'LIVE') onChanged();
    prev.current = current?.status;
  }, [current?.status, onChanged]);

  async function deploy() {
    setBusy(true);
    setError('');
    try {
      await api(`/websites/${site.id}/deploy`, { method: 'POST' });
      await list.reload();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <section className="card">
        <div className="row spread">
          <div>
            <h2>{live ? 'Your website is live' : 'Publish your website'}</h2>
            {live?.url && <p><a href={live.url} target="_blank" rel="noreferrer">{live.url}</a></p>}
            {!live && <p className="muted">Publishing puts your shop online at its own address. It shows your products as they are now, so publish again after changing them.</p>}
          </div>
          <button className="btn" onClick={deploy} disabled={busy || running}>{running ? 'Publishing…' : live ? 'Publish changes' : 'Publish'}</button>
        </div>
        {error && <p className="err" role="alert">{error}</p>}
        {current && (
          <p>
            Latest: <span className={`badge ${tone(current.status)}`}>{current.status}</span>
            {current.status === 'FAILED' && live && <span className="muted"> — your previous version is still live.</span>}
          </p>
        )}
        {current?.errorMessage && <p className="err">{current.errorMessage}</p>}
      </section>

      <section className="card">
        <h2>History</h2>
        {list.data?.length ? (
          <table>
            <thead><tr><th>When</th><th>Status</th><th>Provider</th></tr></thead>
            <tbody>
              {list.data.map((d) => (
                <tr key={d.id}>
                  <td>{new Date(d.createdAt).toLocaleString()}</td>
                  <td><span className={`badge ${tone(d.status)}`}>{d.status}</span></td>
                  <td>{d.provider}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <p className="muted">Not published yet.</p>}
      </section>
    </>
  );
}
