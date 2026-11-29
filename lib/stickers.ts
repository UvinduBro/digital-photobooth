export interface StickerAsset {
  id: string;
  src: string;
  name: string;
}
export interface StickerPack {
  id: string;
  name: string;
  items: () => StickerAsset[];
}

const svgUrl = (svg: string) => `data:image/svg+xml;base64,${btoa(svg)}`;
const wrap = (inner: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">${inner}</svg>`;

const SVGS: Record<string, string> = {
  bow: wrap(`<path d="M100 100 C70 55 20 50 22 100 C20 150 70 145 100 100Z" fill="#ff6fb5" stroke="#d6307f" stroke-width="6" stroke-linejoin="round"/><path d="M100 100 C130 55 180 50 178 100 C180 150 130 145 100 100Z" fill="#ff6fb5" stroke="#d6307f" stroke-width="6" stroke-linejoin="round"/><path d="M100 100 L60 165 L82 160 L98 130Z M100 100 L140 165 L118 160 L102 130Z" fill="#ff93c8" stroke="#d6307f" stroke-width="5" stroke-linejoin="round"/><rect x="82" y="82" width="36" height="36" rx="14" fill="#ff4fa3" stroke="#d6307f" stroke-width="6"/>`),
  heart: wrap(`<path d="M100 172 C30 120 14 80 40 54 C62 32 90 44 100 66 C110 44 138 32 160 54 C186 80 170 120 100 172Z" fill="#ff5fa8" stroke="#fff" stroke-width="10" stroke-linejoin="round" paint-order="stroke"/><path d="M60 64 C48 70 44 82 48 92" stroke="#fff" stroke-width="9" stroke-linecap="round" fill="none" opacity=".7"/>`),
  sparkle: wrap(`<path d="M100 14 C106 70 130 94 186 100 C130 106 106 130 100 186 C94 130 70 106 14 100 C70 94 94 70 100 14Z" fill="#ffe66d" stroke="#fff" stroke-width="10" stroke-linejoin="round" paint-order="stroke"/>`),
  flower: wrap(`<g fill="#ffd1ea" stroke="#ff6fb5" stroke-width="5"><circle cx="100" cy="46" r="32"/><circle cx="154" cy="86" r="32"/><circle cx="134" cy="150" r="32"/><circle cx="66" cy="150" r="32"/><circle cx="46" cy="86" r="32"/></g><circle cx="100" cy="100" r="28" fill="#ffe66d" stroke="#ffb400" stroke-width="5"/>`),
  star: wrap(`<path d="M100 18 L123 74 L184 78 L137 117 L152 176 L100 144 L48 176 L63 117 L16 78 L77 74Z" fill="#c9b6ff" stroke="#fff" stroke-width="10" stroke-linejoin="round" paint-order="stroke"/>`),
  cherry: wrap(`<path d="M100 20 C95 60 70 90 52 128 M100 20 C108 60 130 92 148 130" stroke="#3d8a3a" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M100 20 C130 10 150 22 164 40 C140 44 118 36 100 20Z" fill="#59b552" stroke="#3d8a3a" stroke-width="4"/><circle cx="52" cy="144" r="34" fill="#e0204d" stroke="#fff" stroke-width="8" paint-order="stroke"/><circle cx="148" cy="146" r="34" fill="#e0204d" stroke="#fff" stroke-width="8" paint-order="stroke"/><circle cx="40" cy="132" r="7" fill="#fff" opacity=".7"/><circle cx="136" cy="134" r="7" fill="#fff" opacity=".7"/>`),
  butterfly: wrap(`<path d="M100 100 C60 20 14 40 24 90 C30 118 70 118 100 100Z M100 100 C140 20 186 40 176 90 C170 118 130 118 100 100Z" fill="#b8a2ff" stroke="#7c5cff" stroke-width="5" stroke-linejoin="round"/><path d="M100 100 C64 118 40 160 70 172 C92 178 100 140 100 100Z M100 100 C136 118 160 160 130 172 C108 178 100 140 100 100Z" fill="#ffb3de" stroke="#ff6fb5" stroke-width="5" stroke-linejoin="round"/><rect x="94" y="62" width="12" height="82" rx="6" fill="#4a3a8a"/>`),
  crown: wrap(`<path d="M30 150 L22 62 L70 100 L100 44 L130 100 L178 62 L170 150Z" fill="#ffd54a" stroke="#fff" stroke-width="10" stroke-linejoin="round" paint-order="stroke"/><circle cx="22" cy="60" r="9" fill="#ff6fb5"/><circle cx="100" cy="42" r="9" fill="#ff6fb5"/><circle cx="178" cy="60" r="9" fill="#ff6fb5"/>`),
};

const emojiCache = new Map<string, string>();
export function emojiToDataUrl(emoji: string): string {
  const hit = emojiCache.get(emoji);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '190px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  ctx.fillText(emoji, 128, 140);
  const url = c.toDataURL('image/png');
  emojiCache.set(emoji, url);
  return url;
}

const emojiPack = (id: string, name: string, list: string[]): StickerPack => ({
  id,
  name,
  items: () => list.map(e => ({ id: `${id}-${e}`, src: emojiToDataUrl(e), name: e })),
});

const png = (folder: string, files: string[], label: string) =>
  files.map((f, i) => ({ id: `${folder}-${f}`, src: `/stickers/${folder}/${f}.png`, name: `${label} ${i + 1}` }));

export const STICKER_PACKS: StickerPack[] = [
  {
    id: 'girly',
    name: 'Girly ♥',
    items: () =>
      Object.entries(SVGS).map(([k, svg]) => ({ id: `girly-${k}`, src: svgUrl(svg), name: k[0].toUpperCase() + k.slice(1) })),
  },
  emojiPack('cute', 'Cute', ['🎀', '💖', '✨', '🌸', '🦋', '🍒', '💅', '🧸', '🫧', '💌', '⭐', '🌷', '🍓', '☁️', '🐰']),
  emojiPack('fun', 'Fun', ['😎', '🔥', '💯', '🎉', '🕶️', '👑', '💫', '🌈', '🍕', '📸', '🎧', '🪩', '🤙', '💥', '🥳']),
  { id: 'blue', name: 'Blue paper', items: () => png('blue', ['tape', 's1', 's2', 's3', 's4'], 'Blue cutout') },
  { id: 'yellow', name: 'Yellow paper', items: () => png('yellow', ['s1', 's2', 's3', 's4', 's5'], 'Yellow cutout') },
];
