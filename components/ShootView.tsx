'use client';
import { useEffect, useRef, useState } from 'react';
import { FILTERS, getFilter } from '@/lib/filters';
import { LAYOUTS, LayoutDef } from '@/lib/layouts';
import { captureFromVideo, fileToPhoto, wait } from '@/lib/image';

interface Props {
  layout: LayoutDef;
  filterId: string;
  timer: number;
  /** when set we are re-shooting a single photo (1-based label) */
  retakeIndex: number | null;
  onLayout: (id: string) => void;
  onFilter: (id: string) => void;
  onTimer: (n: number) => void;
  onComplete: (photos: string[]) => void;
  onRetake: (photo: string) => void;
  onCancelRetake: () => void;
  toast: (msg: string) => void;
}

type Cam = 'loading' | 'ready' | 'denied' | 'unsupported';

function LayoutIcon({ l }: { l: LayoutDef }) {
  return (
    <span className="layout-icon" style={{ gridTemplateColumns: `repeat(${l.cols}, 1fr)` }} aria-hidden="true">
      {Array.from({ length: l.count }, (_, i) => <i key={i} />)}
    </span>
  );
}

export default function ShootView(p: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const runRef = useRef(0);
  const [facing, setFacing] = useState<'user' | 'environment'>('user');
  const [cam, setCam] = useState<Cam>('loading');
  const [multi, setMulti] = useState(false);
  const [running, setRunning] = useState(false);
  const [count, setCount] = useState<number | null>(null);
  const [taken, setTaken] = useState(0);
  const [active, setActive] = useState(-1);
  const [flash, setFlash] = useState(false);
  const [status, setStatus] = useState('');

  const need = p.retakeIndex !== null ? 1 : p.layout.count;
  const mirror = facing === 'user';
  const filter = getFilter(p.filterId);

  useEffect(() => {
    let stream: MediaStream | undefined;
    let cancelled = false;
    (async () => {
      if (!navigator.mediaDevices?.getUserMedia) return setCam('unsupported');
      setCam('loading');
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 1600 } },
          audio: false,
        });
        if (cancelled) return stream.getTracks().forEach(t => t.stop());
        const v = videoRef.current;
        if (v) { v.srcObject = stream; await v.play().catch(() => {}); }
        setCam('ready');
        const devices = await navigator.mediaDevices.enumerateDevices();
        setMulti(devices.filter(d => d.kind === 'videoinput').length > 1);
      } catch {
        if (!cancelled) setCam('denied');
      }
    })();
    return () => {
      cancelled = true;
      stream?.getTracks().forEach(t => t.stop());
    };
  }, [facing]);

  const cancel = () => {
    runRef.current++;
    setRunning(false);
    setCount(null);
    setTaken(0);
    setActive(-1);
    setStatus('');
  };
  useEffect(() => { cancel(); }, [p.layout.id, p.retakeIndex]);
  useEffect(() => () => { runRef.current++; }, []);

  async function start() {
    const video = videoRef.current;
    if (cam !== 'ready' || running || !video) return;
    const run = ++runRef.current;
    setRunning(true);
    setTaken(0);
    const shots: string[] = [];
    for (let i = 0; i < need; i++) {
      setActive(i);
      for (let n = p.timer; n >= 1; n--) {
        if (runRef.current !== run) return;
        setCount(n);
        setStatus(need > 1 ? `Photo ${i + 1} of ${need} — smile!` : 'Smile!');
        await wait(1000);
      }
      if (runRef.current !== run) return;
      setCount(null);
      setFlash(true);
      shots.push(captureFromVideo(video, mirror));
      setTaken(shots.length);
      await wait(120);
      setFlash(false);
      await wait(450);
    }
    if (runRef.current !== run) return;
    setRunning(false);
    setActive(-1);
    setStatus('');
    if (p.retakeIndex !== null) p.onRetake(shots[0]);
    else p.onComplete(shots);
  }

  async function onFiles(files: FileList | null) {
    const list = files ? [...files] : [];
    if (fileRef.current) fileRef.current.value = '';
    if (list.length < need) return p.toast(`Please choose ${need} photo${need > 1 ? 's' : ''}.`);
    setStatus('Preparing photos…');
    try {
      const photos = await Promise.all(list.slice(0, need).map(fileToPhoto));
      setStatus('');
      if (p.retakeIndex !== null) p.onRetake(photos[0]);
      else p.onComplete(photos);
    } catch {
      setStatus('');
      p.toast('Could not read those photos. Try different files.');
    }
  }

  return (
    <main className="shoot">
      <header className="hero">
        <p className="eyebrow">Digital photobooth</p>
        <h1>
          Strike a <em>pose</em>.
        </h1>
        <p className="muted">Pick a layout and a look, then hit the shutter — we’ll count you in.</p>
      </header>
      <section className="camera-col" aria-label="Camera">
        <div className="camera-card">
          <div className="camera-frame" data-facing={facing}>
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              style={{ filter: filter.css, transform: mirror ? 'scaleX(-1)' : undefined }}
            />
            {cam !== 'ready' && (
              <div className="camera-msg">
                {cam === 'loading' && <p>Starting camera…</p>}
                {cam === 'denied' && (
                  <>
                    <strong>Camera blocked</strong>
                    <p>Allow camera access in your browser, or upload photos instead.</p>
                    <button className="btn ghost" onClick={() => setFacing(f => f)}>Try again</button>
                  </>
                )}
                {cam === 'unsupported' && (
                  <>
                    <strong>No camera available</strong>
                    <p>This browser can’t open a camera (it needs HTTPS). You can still upload photos.</p>
                  </>
                )}
              </div>
            )}
            {cam === 'ready' && <span className="live"><i />LIVE</span>}
            <span className="layout-tag">{p.retakeIndex !== null ? `Retake ${p.retakeIndex + 1}` : p.layout.name}</span>
            <div className="corner tl" /><div className="corner tr" /><div className="corner bl" /><div className="corner br" />
            {count !== null && <div className="countdown" key={`${active}-${count}`}>{count}</div>}
            {flash && <div className="flash" />}
            {multi && (
              <button className="flip-btn" onClick={() => setFacing(f => (f === 'user' ? 'environment' : 'user'))} aria-label="Switch camera" disabled={running}>
                ⟲
              </button>
            )}
          </div>

          <div className="progress" aria-label="Photo progress">
            {Array.from({ length: need }, (_, i) => (
              <span key={i} className={`pip${i < taken ? ' done' : ''}${i === active && count !== null ? ' now' : ''}`} />
            ))}
          </div>
          <p className="status" aria-live="polite">
            {status || (p.retakeIndex !== null ? `Retaking photo ${p.retakeIndex + 1}` : `Ready when you are · ${need} photo${need > 1 ? 's' : ''}`)}
          </p>

          <div className="shutter-row">
            <button className="btn ghost" onClick={() => fileRef.current?.click()} disabled={running}>↑ Upload</button>
            <button className="shutter" onClick={start} disabled={cam !== 'ready' || running} aria-label="Start photo session">
              <span />
            </button>
            {running ? (
              <button className="btn ghost" onClick={cancel}>Cancel</button>
            ) : p.retakeIndex !== null ? (
              <button className="btn ghost" onClick={p.onCancelRetake}>Back</button>
            ) : (
              <span className="shutter-spacer" />
            )}
            <input ref={fileRef} type="file" accept="image/*" multiple={need > 1} hidden onChange={e => onFiles(e.target.files)} />
          </div>
        </div>
      </section>

      <aside className="panel" aria-label="Booth settings">
        {p.retakeIndex === null && (
          <div className="card">
            <h3>Layout</h3>
            <div className="chips layouts">
              {LAYOUTS.map(l => (
                <button key={l.id} className="chip" aria-pressed={l.id === p.layout.id} onClick={() => p.onLayout(l.id)} disabled={running}>
                  <LayoutIcon l={l} />
                  <span>{l.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="card">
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

        <div className="card">
          <h3>Countdown</h3>
          <div className="segmented" role="group" aria-label="Countdown seconds">
            {[3, 5, 8].map(n => (
              <button key={n} aria-pressed={p.timer === n} onClick={() => p.onTimer(n)} disabled={running}>{n}s</button>
            ))}
          </div>
        </div>
      </aside>
    </main>
  );
}
