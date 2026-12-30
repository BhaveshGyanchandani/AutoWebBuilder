'use client';

/** Pictures already uploaded to this shop, to use again without uploading. */
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { api } from '../../lib/api';
import { errorText } from '../../lib/hooks';

interface Picture {
  id: string;
  url: string;
  altText: string | null;
}

export function MediaPicker({ label = 'Choose from my pictures', onPick }: { label?: string; onPick: (url: string) => void }) {
  const [open, setOpen] = useState(false);
  const [pictures, setPictures] = useState<Picture[] | null>(null);
  const [error, setError] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!open) return;
    if (!dialog.current?.open) dialog.current?.showModal();
    api<Picture[]>('/uploads').then(setPictures).catch((e) => setError(errorText(e)));
  }, [open]);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>{label}</button>
      {open && createPortal(
        <dialog ref={dialog} className="picture-editor gallery" onClose={(e) => { e.stopPropagation(); setOpen(false); }}>
          <div className="gallery-head">
            <h3>My pictures</h3>
            <button type="button" onClick={() => setOpen(false)}>Close</button>
          </div>
          {error && <p className="err" role="alert">{error}</p>}
          {!pictures && !error && <p>Loading…</p>}
          {pictures?.length === 0 && <p>No pictures yet. Upload one and it appears here.</p>}
          <div className="media-grid">
            {pictures?.map((p) => (
              <button key={p.id} type="button" aria-label={p.altText || 'Use this picture'} onClick={() => { onPick(p.url); setOpen(false); }}>
                <img src={p.url} alt="" loading="lazy" />
              </button>
            ))}
          </div>
        </dialog>,
        document.body,
      )}
    </>
  );
}
