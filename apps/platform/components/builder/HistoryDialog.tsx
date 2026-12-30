'use client';

/** Earlier versions of the pages, menu and style, any of which can be brought back. */
import { useEffect, useRef, useState } from 'react';
import { api } from '../../lib/api';
import { errorText } from '../../lib/hooks';

interface Version {
  id: string;
  at: string;
  label: string;
}

export function HistoryDialog({ websiteId, hasUnsaved, onClose, onRestored }: {
  websiteId: string;
  hasUnsaved: () => boolean;
  onClose: () => void;
  onRestored: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [versions, setVersions] = useState<Version[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
    api<Version[]>(`/websites/${websiteId}/layout/history`).then(setVersions).catch((e) => setError(errorText(e)));
  }, [websiteId]);

  async function restore(v: Version) {
    const unsaved = hasUnsaved() ? ' Changes you have not saved will be lost.' : '';
    if (!window.confirm(`Go back to the version from ${new Date(v.at).toLocaleString()}? Your pages, menu and style all change.${unsaved}`)) return;
    setBusy(true);
    setError('');
    try {
      await api(`/websites/${websiteId}/layout/history/${v.id}/restore`, { method: 'POST' });
      onRestored();
    } catch (e) {
      setError(errorText(e));
      setBusy(false);
    }
  }

  return (
    <dialog ref={dialog} className="picture-editor" onClose={onClose}>
      <h3>Version history</h3>
      <p>The last 20 versions are kept. Restoring one can itself be undone.</p>
      {versions?.length === 0 && <p>No earlier versions yet. One is kept each time you save.</p>}
      {!versions && !error && <p>Loading…</p>}
      {versions?.map((v) => (
        <div className="menu-row" key={v.id}>
          <span style={{ flex: 1 }}><strong>{new Date(v.at).toLocaleString()}</strong><br />{v.label}</span>
          <button type="button" disabled={busy} onClick={() => void restore(v)}>Restore</button>
        </div>
      ))}
      {error && <p className="err" role="alert">{error}</p>}
      <div className="picture-actions">
        <button type="button" onClick={onClose} disabled={busy}>Close</button>
      </div>
    </dialog>
  );
}
