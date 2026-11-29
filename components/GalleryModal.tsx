'use client';
import { useEffect, useState } from 'react';
import { deleteStrip, listStrips, SavedStrip } from '@/lib/storage';

export default function GalleryModal({ onClose }: { onClose: () => void }) {
  const [items, setItems] = useState<SavedStrip[] | null>(null);
  const [open, setOpen] = useState<{ item: SavedStrip; url: string } | null>(null);

  useEffect(() => {
    listStrips().then(setItems).catch(() => setItems([]));
  }, []);
  useEffect(() => () => { if (open) URL.revokeObjectURL(open.url); }, [open]);

  const remove = async (id: string) => {
    await deleteStrip(id);
    setItems(prev => (prev ?? []).filter(i => i.id !== id));
    setOpen(null);
  };

  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label="Your gallery" onClick={onClose}>
      <div className="sheet" onClick={e => e.stopPropagation()}>
        <div className="sheet-head">
          <div>
            <h2>Your gallery</h2>
            <p>Saved privately in this browser only.</p>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close">✕</button>
        </div>
        {items === null && <p className="muted">Loading…</p>}
        {items?.length === 0 && <p className="empty">No strips yet — save one from the editor with “♥ Save to gallery”.</p>}
        {open ? (
          <div className="gallery-open">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={open.url} alt="Saved photo strip" />
            <div className="row">
              <a className="btn primary" href={open.url} download={`photobooth-${open.item.createdAt}.png`}>⬇ Download</a>
              <button className="btn ghost" onClick={() => remove(open.item.id)}>Delete</button>
              <button className="btn ghost" onClick={() => setOpen(null)}>Back</button>
            </div>
          </div>
        ) : (
          <div className="gallery-grid">
            {items?.map(item => (
              <button
                key={item.id}
                className="gallery-item"
                onClick={() => setOpen({ item, url: URL.createObjectURL(item.blob) })}
                aria-label={`Open strip from ${new Date(item.createdAt).toLocaleString()}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.thumb} alt="" />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
