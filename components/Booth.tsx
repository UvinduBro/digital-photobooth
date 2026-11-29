'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Decor from './Decor';
import EditorView from './EditorView';
import GalleryModal from './GalleryModal';
import ShootView from './ShootView';
import ThemeSheet from './ThemeSheet';
import { getLayout } from '@/lib/layouts';
import { getTheme } from '@/lib/themes';
import { Design } from '@/lib/types';

const blankDesign = (border: string): Design => ({ border, pattern: 'none', caption: '', showDate: false, stickers: [] });

export default function Booth() {
  const [themeId, setThemeId] = useState('bubblegum');
  const [layoutId, setLayoutId] = useState('strip4');
  const [filterId, setFilterId] = useState('bubblegum');
  const [timer, setTimer] = useState(3);
  const [raw, setRaw] = useState<string[] | null>(null);
  const [retake, setRetake] = useState<number | null>(null);
  const [design, setDesign] = useState<Design>(() => blankDesign('#ffb3d9'));
  const [themeOpen, setThemeOpen] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const theme = getTheme(themeId);
  const layout = getLayout(layoutId);

  const toast = useCallback((m: string) => {
    setToastMsg(m);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(''), 2600);
  }, []);

  // Restore saved preferences once on the client.
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('pb-prefs') ?? '{}');
      if (saved.themeId) {
        const t = getTheme(saved.themeId);
        setThemeId(t.id);
        setFilterId(saved.filterId ?? t.defaultFilter);
        setDesign(d => ({ ...d, border: saved.border ?? t.defaultBorder }));
      }
      if (saved.layoutId) setLayoutId(saved.layoutId);
      if (saved.timer) setTimer(saved.timer);
    } catch { /* ignore */ }
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = themeId;
    try { localStorage.setItem('pb-prefs', JSON.stringify({ themeId, layoutId, filterId, timer, border: design.border })); } catch { /* ignore */ }
  }, [themeId, layoutId, filterId, timer, design.border]);

  const pickTheme = (id: string) => {
    const t = getTheme(id);
    setThemeId(id);
    setFilterId(t.defaultFilter);
    setDesign(d => ({ ...d, border: t.defaultBorder }));
  };

  const patchDesign = (patch: Partial<Design>) => setDesign(d => ({ ...d, ...patch }));

  const restart = () => {
    setRaw(null);
    setRetake(null);
    setDesign(blankDesign(theme.defaultBorder));
  };

  const inEditor = raw !== null && retake === null;

  return (
    <div className="app">
      <Decor glyphs={theme.decor} />
      <header className="topbar">
        <div className="brand">
          <span className="logo" aria-hidden="true">{theme.girly ? '♥' : '◉'}</span>
          <span>photobooth</span>
        </div>
        <nav className="top-actions">
          <button className="pill" onClick={() => setThemeOpen(true)}>
            <span className="dot" style={{ background: `linear-gradient(135deg, ${theme.swatch[0]}, ${theme.swatch[1]})` }} />
            <span className="pill-label">{theme.name}</span>
          </button>
          <button className="pill" onClick={() => setGalleryOpen(true)}>🖼<span className="pill-label"> Gallery</span></button>
        </nav>
      </header>

      {inEditor ? (
        <EditorView
          raw={raw}
          layout={layout}
          filterId={filterId}
          design={design}
          defaultPack={theme.defaultPack}
          onDesign={patchDesign}
          onLayout={setLayoutId}
          onFilter={setFilterId}
          onRetake={setRetake}
          onRestart={restart}
          toast={toast}
        />
      ) : (
        <ShootView
          layout={layout}
          filterId={filterId}
          timer={timer}
          retakeIndex={retake}
          onLayout={setLayoutId}
          onFilter={setFilterId}
          onTimer={setTimer}
          onComplete={photos => { setRaw(photos); setDesign(d => ({ ...d, stickers: [] })); }}
          onRetake={photo => { setRaw(r => (r ? r.map((x, i) => (i === retake ? photo : x)) : r)); setRetake(null); }}
          onCancelRetake={() => setRetake(null)}
          toast={toast}
        />
      )}

      {themeOpen && <ThemeSheet current={themeId} onPick={pickTheme} onClose={() => setThemeOpen(false)} />}
      {galleryOpen && <GalleryModal onClose={() => setGalleryOpen(false)} />}
      <div className={`toast${toastMsg ? ' show' : ''}`} role="status">{toastMsg}</div>
    </div>
  );
}
