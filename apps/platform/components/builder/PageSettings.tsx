'use client';

/** How this page appears in search results and shared links, and the shop's WhatsApp button. */
import { useEffect, useRef, useState } from 'react';
import { api } from '../../lib/api';
import { errorText } from '../../lib/hooks';

export interface SiteSettings {
  whatsapp?: string;
  seo?: Record<string, { title?: string; description?: string }>;
}

export function PageSettings({ websiteId, page, value, onSaved, onClose }: {
  websiteId: string;
  page: string;
  value: SiteSettings;
  onSaved: (next: SiteSettings) => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [title, setTitle] = useState(value.seo?.[page]?.title ?? '');
  const [description, setDescription] = useState(value.seo?.[page]?.description ?? '');
  const [whatsapp, setWhatsapp] = useState(value.whatsapp ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);

  async function save() {
    setBusy(true);
    setError('');
    try {
      const { settings } = await api<{ settings: SiteSettings }>(`/websites/${websiteId}/layout/settings?page=${page}`, { method: 'PUT', body: { title, description, whatsapp } });
      onSaved(settings);
    } catch (e) {
      setError(errorText(e));
      setBusy(false);
    }
  }

  return (
    <dialog ref={dialog} className="picture-editor page-settings" onClose={onClose}>
      <h3>Page settings</h3>
      <p>What search engines and shared links show for this page. Leave empty to have it written for you.</p>
      <label>Search title<input type="text" maxLength={70} value={title} onChange={(e) => setTitle(e.target.value)} /></label>
      <label>Description<textarea rows={3} maxLength={160} value={description} onChange={(e) => setDescription(e.target.value)} /></label>
      <h3>WhatsApp button</h3>
      <p>A button on every page of your shop that starts a chat. Include the country code, digits only.</p>
      <label>Number<input type="text" inputMode="numeric" maxLength={15} placeholder="919876543210" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value.replace(/\D/g, ''))} /></label>
      {error && <p className="err" role="alert">{error}</p>}
      <div className="picture-actions">
        <button type="button" onClick={onClose} disabled={busy}>Cancel</button>
        <button type="button" className="primary" onClick={() => void save()} disabled={busy}>{busy ? 'Saving…' : 'Save settings'}</button>
      </div>
    </dialog>
  );
}
