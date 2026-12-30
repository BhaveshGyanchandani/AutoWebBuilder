'use client';

/** Crop, zoom, reposition and resize a picture with the browser's own canvas, before it is uploaded. */
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { api } from '../../lib/api';

const SHAPES = [['Original', 0], ['Wide 16:9', 16 / 9], ['Landscape 4:3', 4 / 3], ['Square', 1], ['Portrait 3:4', 3 / 4]] as const;
const SIZES = [['Small (800px)', 800], ['Medium (1400px)', 1400], ['Large (2000px)', 2000]] as const;

export async function uploadPicture(file: Blob, name: string): Promise<string> {
  const form = new FormData();
  form.append('file', file, name);
  return (await api<{ url: string }>('/uploads', { method: 'POST', form })).url;
}

/**
 * Where to read a picture's pixels from. Our own uploads are read through the dashboard's origin,
 * because a canvas cannot export pixels loaded from another origin.
 */
function readable(url: string): string {
  if (!/^https?:/i.test(url)) return url;
  const { pathname } = new URL(url);
  return pathname.startsWith('/api/files/') ? pathname : url;
}

export function PictureEditor({ source, onDone, onClose }: { source: File | string; onDone: (url: string) => void; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [ratio, setRatio] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [focus, setFocus] = useState({ x: 0.5, y: 0.5 });
  const [size, setSize] = useState(1400);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
    const src = typeof source === 'string' ? readable(source) : URL.createObjectURL(source);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => setImage(img);
    img.onerror = () => setError('This picture cannot be edited here. Upload it from your computer instead.');
    img.src = src;
    return () => {
      img.onload = img.onerror = null;
      if (typeof source !== 'string') URL.revokeObjectURL(src);
    };
  }, [source]);

  /** The part of the original that will be kept. */
  function crop(img: HTMLImageElement) {
    const r = ratio || img.naturalWidth / img.naturalHeight;
    const w = Math.min(img.naturalWidth, img.naturalHeight * r) / zoom;
    const h = w / r;
    return { x: (img.naturalWidth - w) * focus.x, y: (img.naturalHeight - h) * focus.y, w, h };
  }

  function draw(target: HTMLCanvasElement, img: HTMLImageElement, width: number) {
    const c = crop(img);
    target.width = Math.max(1, Math.round(width));
    target.height = Math.max(1, Math.round((width * c.h) / c.w));
    const context = target.getContext('2d')!;
    context.imageSmoothingQuality = 'high';
    context.drawImage(img, c.x, c.y, c.w, c.h, 0, 0, target.width, target.height);
  }

  useEffect(() => {
    if (image && canvas.current) draw(canvas.current, image, 640);
  });

  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!drag.current || !image) return;
    const c = crop(image);
    const scale = c.w / e.currentTarget.clientWidth;
    const dx = (e.clientX - drag.current.x) * scale;
    const dy = (e.clientY - drag.current.y) * scale;
    drag.current = { x: e.clientX, y: e.clientY };
    const clamp = (v: number) => Math.min(1, Math.max(0, v));
    setFocus((f) => ({
      x: image.naturalWidth > c.w ? clamp(f.x - dx / (image.naturalWidth - c.w)) : f.x,
      y: image.naturalHeight > c.h ? clamp(f.y - dy / (image.naturalHeight - c.h)) : f.y,
    }));
  };

  async function finish(original: boolean) {
    if (!image) return;
    setBusy(true);
    setError('');
    try {
      if (original && typeof source !== 'string') {
        onDone(await uploadPicture(source, source.name));
      } else {
        const out = document.createElement('canvas');
        draw(out, image, Math.min(size, crop(image).w));
        const blob = await new Promise<Blob | null>((resolve) => out.toBlob(resolve, 'image/webp', 0.86));
        if (!blob) throw new Error('Could not save the picture');
        onDone(await uploadPicture(blob, blob.type === 'image/webp' ? 'picture.webp' : 'picture.png'));
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save the picture');
      setBusy(false);
    }
  }

  // On <body>, because a dialog inside a hidden side panel would open with no size.
  return createPortal(
    <dialog ref={dialog} className="picture-editor" onClose={onClose} onKeyDown={(e) => e.stopPropagation()}>
      <h3>Adjust picture</h3>
      {image ? (
        <>
          <canvas
            ref={canvas}
            aria-label="Picture preview. Drag to choose which part to keep."
            onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture(e.pointerId); }}
            onPointerMove={move}
            onPointerUp={() => (drag.current = null)}
          />
          <p>Drag the picture to choose which part to keep.</p>
          <div className="picture-options">
            {SHAPES.map(([name, value]) => (
              <button key={name} type="button" aria-pressed={ratio === value} onClick={() => setRatio(value)}>{name}</button>
            ))}
          </div>
          <label>Zoom<input type="range" min={1} max={4} step={0.05} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} /></label>
          <label>Left / right<input type="range" min={0} max={1} step={0.01} value={focus.x} onChange={(e) => setFocus((f) => ({ ...f, x: Number(e.target.value) }))} /></label>
          <label>Up / down<input type="range" min={0} max={1} step={0.01} value={focus.y} onChange={(e) => setFocus((f) => ({ ...f, y: Number(e.target.value) }))} /></label>
          <label>
            Largest width
            <select value={size} onChange={(e) => setSize(Number(e.target.value))}>
              {SIZES.map(([name, value]) => <option key={value} value={value}>{name}</option>)}
            </select>
          </label>
        </>
      ) : (
        !error && <p>Loading picture…</p>
      )}
      {error && <p className="err" role="alert">{error}</p>}
      <div className="picture-actions">
        <button type="button" onClick={onClose} disabled={busy}>Cancel</button>
        {typeof source !== 'string' && <button type="button" onClick={() => void finish(true)} disabled={busy || !image}>Use as it is</button>}
        <button type="button" className="primary" onClick={() => void finish(false)} disabled={busy || !image}>{busy ? 'Saving…' : 'Apply'}</button>
      </div>
    </dialog>,
    document.body,
  );
}
