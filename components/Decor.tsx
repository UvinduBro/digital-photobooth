'use client';
import { useEffect, useState } from 'react';

/** Floating background glyphs. Rendered after mount so SSR and client markup match. */
export default function Decor({ glyphs }: { glyphs: string[] }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  return (
    <div className="decor" aria-hidden="true">
      {Array.from({ length: 14 }, (_, i) => (
        <span
          key={i}
          style={{
            left: `${(i * 37 + 8) % 96}%`,
            fontSize: `${16 + ((i * 13) % 26)}px`,
            animationDuration: `${14 + ((i * 7) % 12)}s`,
            animationDelay: `${-((i * 5) % 14)}s`,
          }}
        >
          {glyphs[i % glyphs.length]}
        </span>
      ))}
    </div>
  );
}
