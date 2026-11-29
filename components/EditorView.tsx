'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { FILTERS, getFilter } from '@/lib/filters';
import { applyFilterToPhoto } from '@/lib/image';
import { LAYOUTS, LayoutDef } from '@/lib/layouts';
import { buildStrip, GRADIENTS, PatternId, PhotoStyle, PlacedSticker } from '@/lib/strip';
import { StickerAsset, STICKER_PACKS } from '@/lib/stickers';
import { saveStrip } from '@/lib/storage';
import { BORDER_COLORS, Design, PRESETS } from '@/lib/types';

interface Props {
  raw: string[];
  layout: LayoutDef;
  filterId: string;
  design: Design;
  defaultPack: string;
  onDesign: (patch: Partial<Design>) => void;
  onLayout: (id: string) => void;
  onFilter: (id: string) => void;
  onRetake: (index: number) => void;
  onRestart: () => void;
  toast: (msg: string) => void;
}

type Tab = 'stickers' | 'style' | 'photos';
const PATTERNS: { id: PatternId; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'hearts', label: '♥ Hearts' },
  { id: 'sparkle', label: '✧ Sparkle' },
  { id: 'stars', label: '✦ Stars' },
  { id: 'flowers', label: '✿ Flowers' },
  { id: 'dots', label: '● Dots' },
  { id: 'gingham', label: 'Gingham' },
  { id: 'checker', label: 'Checker' },
  { id: 'stripes', label: 'Stripes' },
  { id: 'film', label: 'Film' },
];
const SHAPES: { id: PhotoStyle; label: string }[] = [
  { id: 'square', label: 'Square' },
  { id: 'soft', label: 'Soft' },
  { id: 'round', label: 'Round' },
];

let nextId = 1;

export default function EditorView(p: Props) {
  const { design } = p;
  const [tab, setTab] = useState<Tab>('stickers');
  const [packId, setPackId] = useState(p.defaultPack);
  const [selected, setSelected] = useState<number | null>(null);
  const [filtered, setFiltered] = useState<string[] | null>(null);
  const [preview, setPreview] = useState('');
  const [busy, setBusy] = useState(false);
  const [shareOk, setShareOk] = useState(false);
  const layerRef = useRef<HTMLDivElement>(null);

  // 1. Apply the chosen filter to the raw photos.
  useEffect(() => {
    let stale = false;
    const f = getFilter(p.filterId);
    Promise.all(p.raw.map(src => (p.filterId === 'natural' ? Promise.resolve(src) : applyFilterToPhoto(src, f.apply)))).then(r => {
      if (!stale) setFiltered(r);
    });
    return () => { stale = true; };
  }, [p.raw, p.filterId]);

  // 2. Render the strip (without stickers) for the on-screen preview.
  useEffect(() => {
    if (!filtered) return;
    let stale = false;
    const t = setTimeout(async () => {
      const c = await buildStrip({
        photos: filtered, layout: p.layout, border: design.border, pattern: design.pattern, photoStyle: design.photoStyle, matte: design.matte,
        caption: design.caption, showDate: design.showDate, stickers: [],
      });
      if (!stale) setPreview(c.toDataURL('image/png'));
    }, 60);
    return () => { stale = true; clearTimeout(t); };
  }, [filtered, p.layout, design.border, design.pattern, design.photoStyle, design.matte, design.caption, design.showDate]);

  useEffect(() => {
    fetch('/api/share').then(r => r.json()).then(j => setShareOk(Boolean(j.enabled))).catch(() => {});
  }, []);

  const pack = STICKER_PACKS.find(x => x.id === packId) ?? STICKER_PACKS[0];
  const [assets, setAssets] = useState<StickerAsset[]>([]);
  useEffect(() => { setAssets(pack.items()); }, [pack]);

  const sel = design.stickers.find(s => s.id === selected) ?? null;
  const setStickers = (stickers: PlacedSticker[]) => p.onDesign({ stickers });
  const patchSel = (patch: Partial<PlacedSticker>) =>
    setStickers(design.stickers.map(s => (s.id === selected ? { ...s, ...patch } : s)));

  function add(a: StickerAsset) {
    const s: PlacedSticker = {
      id: nextId++, src: a.src, name: a.name,
      x: 0.5 + (Math.random() - 0.5) * 0.3, y: 0.3 + Math.random() * 0.4,
      w: 0.22, rotation: Math.round((Math.random() - 0.5) * 24),
    };
    setStickers([...design.stickers, s]);
    setSelected(s.id);
  }
  const remove = () => { setStickers(design.stickers.filter(s => s.id !== selected)); setSelected(null); };
  const duplicate = () => {
    if (!sel) return;
    const c = { ...sel, id: nextId++, x: Math.min(0.95, sel.x + 0.06), y: Math.min(0.95, sel.y + 0.04) };
    setStickers([...design.stickers, c]);
    setSelected(c.id);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if ((e.key === 'Delete' || e.key === 'Backspace') && selected !== null) remove();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  function beginDrag(e: React.PointerEvent, s: PlacedSticker) {
    e.preventDefault();
    e.stopPropagation();
    setSelected(s.id);
    const layer = layerRef.current;
    if (!layer) return;
    const rect = layer.getBoundingClientRect();
    const sx = e.clientX, sy = e.clientY, ox = s.x, oy = s.y;
    const el = e.currentTarget as HTMLElement;
    el.setPointerCapture(e.pointerId);
    let nx = ox, ny = oy;
    const move = (ev: PointerEvent) => {
      nx = Math.max(0, Math.min(1, ox + (ev.clientX - sx) / rect.width));
      ny = Math.max(0, Math.min(1, oy + (ev.clientY - sy) / rect.height));
      el.style.left = `${nx * 100}%`;
      el.style.top = `${ny * 100}%`;
    };
    const up = () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      setStickers(design.stickers.map(t => (t.id === s.id ? { ...t, x: nx, y: ny } : t)));
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
  }

  const full = (scale = 2) =>
    buildStrip({
      photos: filtered ?? p.raw, layout: p.layout, border: design.border, pattern: design.pattern, photoStyle: design.photoStyle, matte: design.matte,
      caption: design.caption, showDate: design.showDate, stickers: design.stickers, scale,
    });
  const toBlob = (c: HTMLCanvasElement, type = 'image/png', q?: number) =>
    new Promise<Blob>((res, rej) => c.toBlob(b => (b ? res(b) : rej(new Error('blob'))), type, q));

  async function guard(fn: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    try { await fn(); } catch { p.toast('Something went wrong. Please try again.'); } finally { setBusy(false); }
  }
  const download = (href: string, name: string) => {
    const a = document.createElement('a');
    a.href = href; a.download = name; a.click();
  };

  const savePNG = () => guard(async () => {
    const blob = await toBlob(await full());
    const url = URL.createObjectURL(blob);
    download(url, `photobooth-${Date.now()}.png`);
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    p.toast('Saved as PNG ✓');
  });
  const savePDF = () => guard(async () => {
    const c = await full();
    const { jsPDF } = await import('jspdf');
    const mm = 0.264583 / 2;
    const pdf = new jsPDF({ unit: 'mm', format: [c.width * mm, c.height * mm], orientation: c.width > c.height ? 'l' : 'p' });
    pdf.addImage(c.toDataURL('image/png'), 'PNG', 0, 0, c.width * mm, c.height * mm);
    pdf.save(`photobooth-${Date.now()}.pdf`);
    p.toast('Saved as PDF ✓');
  });
  const saveGallery = () => guard(async () => {
    const c = await full(1);
    const blob = await toBlob(await full());
    const t = document.createElement('canvas');
    const r = 360 / c.height;
    t.width = Math.round(c.width * r); t.height = 360;
    t.getContext('2d')!.drawImage(c, 0, 0, t.width, t.height);
    await saveStrip(blob, t.toDataURL('image/png'));
    p.toast('Saved to your gallery ♥');
  });
  const share = () => guard(async () => {
    const c = await full(1.5);
    const blob = await toBlob(c, 'image/jpeg', 0.9);
    const file = new File([blob], 'photobooth.jpg', { type: 'image/jpeg' });
    if (navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file], title: 'My photobooth strip' }); return; }
      catch (e) { if ((e as Error).name === 'AbortError') return; }
    }
    if (!shareOk) return p.toast('Sharing needs a connected Blob store — use Save instead.');
    const body = new FormData();
    body.append('image', file);
    const res = await fetch('/api/share', { method: 'POST', body });
    const j = await res.json();
    if (!res.ok) throw new Error(j.error);
    await navigator.clipboard?.writeText(j.url).catch(() => {});
    p.toast('Link copied to clipboard ✓');
  });

  const sameCount = useMemo(() => LAYOUTS.filter(l => l.count === p.layout.count), [p.layout.count]);

  return (
    <main className="editor">
      <section className="stage-col" aria-label="Preview">
        <div className="stage" onClick={() => setSelected(null)}>
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="strip-img" src={preview} alt="Your photo strip" draggable={false} />
          ) : (
            <div className="strip-skeleton" aria-busy="true" />
          )}
          <div className="sticker-layer" ref={layerRef}>
            {design.stickers.map(s => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={s.id}
                src={s.src}
                alt={s.name}
                draggable={false}
                className={`placed${s.id === selected ? ' selected' : ''}`}
                style={{ left: `${s.x * 100}%`, top: `${s.y * 100}%`, width: `${s.w * 100}%`, transform: `translate(-50%,-50%) rotate(${s.rotation}deg)` }}
                onPointerDown={e => beginDrag(e, s)}
                onClick={e => e.stopPropagation()}
              />
            ))}
          </div>
        </div>
      </section>

      <aside className="panel editor-panel" aria-label="Editor">
        <div className="editor-head">
          <h2>Make it <em>yours</em></h2>
          <p>Stickers, styles &amp; finishing touches.</p>
        </div>
        <div className="tabs" role="tablist">
          {(['stickers', 'style', 'photos'] as Tab[]).map(t => (
            <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}>
              {t === 'stickers' ? '✦ Stickers' : t === 'style' ? '🎨 Style' : '📷 Photos'}
            </button>
          ))}
        </div>

        {tab === 'stickers' && (
          <div className="tab-body">
            <div className="chips scroll">
              {STICKER_PACKS.map(k => (
                <button key={k.id} className="chip small" aria-pressed={k.id === packId} onClick={() => setPackId(k.id)}>{k.name}</button>
              ))}
            </div>
            <div className="sticker-grid">
              {assets.map(a => (
                <button key={a.id} className="sticker-choice" onClick={() => add(a)} aria-label={`Add ${a.name}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={a.src} alt="" loading="lazy" />
                </button>
              ))}
            </div>
            <div className={`sel-tools${sel ? '' : ' off'}`}>
              <label>Size
                <input type="range" min={0.08} max={0.7} step={0.01} value={sel?.w ?? 0.22} disabled={!sel} onChange={e => patchSel({ w: +e.target.value })} />
              </label>
              <label>Rotate
                <input type="range" min={-180} max={180} step={1} value={sel?.rotation ?? 0} disabled={!sel} onChange={e => patchSel({ rotation: +e.target.value })} />
              </label>
              <div className="row">
                <button className="btn ghost sm" disabled={!sel} onClick={duplicate}>Duplicate</button>
                <button className="btn ghost sm danger" disabled={!sel} onClick={remove}>Remove</button>
              </div>
            </div>
            <p className="hint">{sel ? 'Drag on the strip to move it.' : 'Tap a sticker to add it, then drag it into place.'}</p>
          </div>
        )}

        {tab === 'style' && (
          <div className="tab-body">
            <h3>Quick styles</h3>
            <div className="chips scroll">
              {PRESETS.map(x => (
                <button key={x.name} className="chip small" onClick={() => p.onDesign(x.patch)}>{x.emoji} {x.name}</button>
              ))}
            </div>
            <h3>Border</h3>
            <div className="swatches">
              {GRADIENTS.map(g => (
                <button key={g.id} className="swatch" title={g.name} aria-label={g.name}
                  style={{ background: `linear-gradient(135deg, ${g.stops.join(',')})` }}
                  aria-pressed={design.border === g.id} onClick={() => p.onDesign({ border: g.id })} />
              ))}
              {BORDER_COLORS.map(c => (
                <button key={c.value} className="swatch" style={{ background: c.value }} aria-label={c.name} title={c.name}
                  aria-pressed={design.border.toLowerCase() === c.value} onClick={() => p.onDesign({ border: c.value })} />
              ))}
              <label className="swatch custom" title="Custom colour">
                <input type="color" value={design.border.startsWith('#') ? design.border : '#ffffff'} onChange={e => p.onDesign({ border: e.target.value })} aria-label="Custom border colour" />+
              </label>
            </div>
            <h3>Pattern</h3>
            <div className="chips">
              {PATTERNS.map(x => (
                <button key={x.id} className="chip small" aria-pressed={design.pattern === x.id} onClick={() => p.onDesign({ pattern: x.id })}>{x.label}</button>
              ))}
            </div>
            <h3>Photo shape</h3>
            <div className="segmented" role="group" aria-label="Photo shape">
              {SHAPES.map(x => (
                <button key={x.id} aria-pressed={design.photoStyle === x.id} onClick={() => p.onDesign({ photoStyle: x.id })}>{x.label}</button>
              ))}
            </div>
            <label className="check"><input type="checkbox" checked={design.matte} onChange={e => p.onDesign({ matte: e.target.checked })} /> White photo frame</label>
            <h3>Caption</h3>
            <input className="text-input" placeholder="Add a caption…" maxLength={32} value={design.caption} onChange={e => p.onDesign({ caption: e.target.value })} />
            <label className="check"><input type="checkbox" checked={design.showDate} onChange={e => p.onDesign({ showDate: e.target.checked })} /> Show today’s date</label>
            {sameCount.length > 1 && (
              <>
                <h3>Layout</h3>
                <div className="chips">
                  {sameCount.map(l => (
                    <button key={l.id} className="chip small" aria-pressed={l.id === p.layout.id} onClick={() => p.onLayout(l.id)}>{l.name}</button>
                  ))}
                </div>
              </>
            )}
            <h3>Filter</h3>
            <div className="filters">
              {FILTERS.map(f => (
                <button key={f.id} className="filter-tile" aria-pressed={f.id === p.filterId} onClick={() => p.onFilter(f.id)}>
                  <span className="filter-dot" style={{ background: `linear-gradient(135deg, ${f.swatch[0]}, ${f.swatch[1]})` }} />
                  <span>{f.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {tab === 'photos' && (
          <div className="tab-body">
            <p className="hint">Not happy with a shot? Retake just that one.</p>
            <div className="thumbs">
              {p.raw.map((src, i) => (
                <div key={i} className="thumb">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={filtered?.[i] ?? src} alt={`Photo ${i + 1}`} />
                  <button className="btn ghost sm" onClick={() => p.onRetake(i)}>Retake {i + 1}</button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="actions">
          <button className="btn primary" onClick={savePNG} disabled={busy || !filtered}>⬇ Save PNG</button>
          <button className="btn soft" onClick={saveGallery} disabled={busy || !filtered}>♥ Gallery</button>
          <button className="btn soft" onClick={savePDF} disabled={busy || !filtered}>PDF</button>
          <button className="btn soft" onClick={share} disabled={busy || !filtered}>Share</button>
          <button className="btn ghost" onClick={p.onRestart}>↩ Start over</button>
        </div>
      </aside>
    </main>
  );
}
