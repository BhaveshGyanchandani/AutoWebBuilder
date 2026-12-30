'use client';

import { useState } from 'react';
import { allowPicture } from '../../lib/pictures';
import { MediaPicker } from './MediaPicker';
import { PictureEditor } from './PictureEditor';

const TYPES = 'image/png,image/jpeg,image/webp,image/gif';

/** One picture: upload (then crop and resize), adjust again, or remove. */
export function ImageField({ value, onChange }: { value?: string; onChange: (url: string) => void }) {
  const [editing, setEditing] = useState<File | string | null>(null);

  return (
    <div className="builder-image">
      <span>Picture</span>
      {value ? <img src={value} alt="" /> : <p>No picture yet</p>}
      <input type="file" aria-label="Upload a picture" accept={TYPES} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f && allowPicture(f)) setEditing(f); }} />
      <MediaPicker onPick={onChange} />
      {value && (
        <div className="builder-row">
          <button type="button" onClick={() => setEditing(value)}>Crop and resize</button>
          <button type="button" onClick={() => onChange('')}>Remove picture</button>
        </div>
      )}
      {editing && <PictureEditor source={editing} onClose={() => setEditing(null)} onDone={(url) => { setEditing(null); onChange(url); }} />}
    </div>
  );
}

export interface Photo {
  image: string;
  alt: string;
}

const MAX_PHOTOS = 12;

/** The pictures of a collage: add several at once, then reorder, crop or remove each. */
export function PhotosField({ value, onChange }: { value?: Photo[]; onChange: (photos: Photo[]) => void }) {
  const photos = value ?? [];
  // Pictures waiting to be cropped, one after another.
  const [queue, setQueue] = useState<File[]>([]);
  const [editing, setEditing] = useState<number | null>(null);

  const move = (from: number, by: number) => {
    const next = [...photos];
    const [photo] = next.splice(from, 1);
    next.splice(from + by, 0, photo!);
    onChange(next);
  };

  return (
    <div className="builder-image">
      <span>Pictures ({photos.length} of {MAX_PHOTOS})</span>
      <input type="file" multiple aria-label="Add pictures" accept={TYPES} disabled={photos.length >= MAX_PHOTOS} onChange={(e) => { setQueue([...(e.target.files ?? [])].filter(allowPicture).slice(0, MAX_PHOTOS - photos.length)); e.target.value = ''; }} />
      {photos.length < MAX_PHOTOS && <MediaPicker onPick={(image) => onChange([...photos, { image, alt: '' }])} />}
      {photos.map((p, i) => (
        <div className="builder-photo" key={`${p.image}-${i}`}>
          <img src={p.image} alt="" />
          <input aria-label={`Describe picture ${i + 1}`} placeholder="Describe this picture" maxLength={300} value={p.alt} onChange={(e) => onChange(photos.map((q, n) => (n === i ? { ...q, alt: e.target.value } : q)))} />
          <div className="builder-row">
            <button type="button" aria-label={`Move picture ${i + 1} earlier`} disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
            <button type="button" aria-label={`Move picture ${i + 1} later`} disabled={i === photos.length - 1} onClick={() => move(i, 1)}>↓</button>
            <button type="button" onClick={() => setEditing(i)}>Crop</button>
            <button type="button" onClick={() => onChange(photos.filter((_, n) => n !== i))}>Remove</button>
          </div>
        </div>
      ))}
      {queue[0] && (
        <PictureEditor
          key={`${queue.length}-${queue[0].name}`}
          source={queue[0]}
          onClose={() => setQueue((q) => q.slice(1))}
          onDone={(image) => { onChange([...photos, { image, alt: '' }]); setQueue((q) => q.slice(1)); }}
        />
      )}
      {editing !== null && photos[editing] && (
        <PictureEditor
          source={photos[editing].image}
          onClose={() => setEditing(null)}
          onDone={(image) => { onChange(photos.map((q, n) => (n === editing ? { ...q, image } : q))); setEditing(null); }}
        />
      )}
    </div>
  );
}
