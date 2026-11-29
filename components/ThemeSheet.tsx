'use client';
import { THEMES } from '@/lib/themes';

interface Props {
  current: string;
  onPick: (id: string) => void;
  onClose: () => void;
}

export default function ThemeSheet({ current, onPick, onClose }: Props) {
  const groups = [
    { title: 'Girly ♥', items: THEMES.filter(t => t.girly) },
    { title: 'Classic', items: THEMES.filter(t => !t.girly) },
  ];
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label="Choose a theme" onClick={onClose}>
      <div className="sheet" onClick={e => e.stopPropagation()}>
        <div className="sheet-head">
          <div>
            <h2>Pick your vibe</h2>
            <p>Themes restyle the whole booth — and set matching filters &amp; borders.</p>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close">✕</button>
        </div>
        {groups.map(g => (
          <section key={g.title}>
            <h3 className="group-title">{g.title}</h3>
            <div className="theme-grid">
              {g.items.map(t => (
                <button
                  key={t.id}
                  className="theme-card"
                  aria-pressed={current === t.id}
                  onClick={() => { onPick(t.id); onClose(); }}
                >
                  <span className="theme-swatch" style={{ background: `linear-gradient(135deg, ${t.swatch[0]}, ${t.swatch[1]})` }}>
                    <span>{t.decor[0]}</span>
                  </span>
                  <span className="theme-name">{t.name}</span>
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
