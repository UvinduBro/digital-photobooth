export interface StickerAsset { id: string; src: string; name: string }
export interface StickerPack { id: string; name: string; items: () => StickerAsset[] }

const b64 = (svg: string) => `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svg)))}`;
const NS = 'xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"';

/** Wraps art in a white die-cut outline, like a real sticker. */
function die(inner: string, defs = '', outline = 9): string {
  const under = inner.replace(/\s(fill|stroke|stroke-width|opacity|stroke-linecap|stroke-dasharray)="[^"]*"/g, '');
  return `<svg ${NS}><defs>${defs}</defs><g fill="#fff" stroke="#fff" stroke-width="${outline * 2}" stroke-linejoin="round" stroke-linecap="round">${under}</g>${inner}</svg>`;
}

const bow = (c: string, d: string) => die(
  `<path d="M100 98 C80 56 36 54 38 98 C36 142 80 140 100 98Z" fill="${c}" stroke="${d}" stroke-width="5"/>
   <path d="M100 98 C120 56 164 54 162 98 C164 142 120 140 100 98Z" fill="${c}" stroke="${d}" stroke-width="5"/>
   <path d="M96 106 L64 156 L90 150 L100 128Z M104 106 L136 156 L110 150 L100 128Z" fill="${c}" stroke="${d}" stroke-width="5"/>
   <path d="M58 84 C52 92 52 104 58 112 M142 84 C148 92 148 104 142 112" fill="none" stroke="#fff" stroke-width="5" opacity=".6"/>
   <rect x="84" y="82" width="32" height="32" rx="13" fill="${c}" stroke="${d}" stroke-width="5"/>`);

const heart = (c: string, d: string) => die(
  `<path d="M100 164 C34 116 24 78 48 56 C70 38 92 50 100 70 C108 50 130 38 152 56 C176 78 166 116 100 164Z" fill="${c}" stroke="${d}" stroke-width="5"/>
   <path d="M56 70 C48 76 46 88 52 98" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".65"/>`);

const sparkle = (c: string, d: string) => die(
  `<path d="M100 22 C104 70 130 96 178 100 C130 104 104 130 100 178 C96 130 70 104 22 100 C70 96 96 70 100 22Z" fill="${c}" stroke="${d}" stroke-width="4"/>
   <path d="M156 28 C157 44 164 50 178 52 C164 54 157 60 156 76 C155 60 148 54 134 52 C148 50 155 44 156 28Z" fill="${c}" stroke="${d}" stroke-width="3"/>`);

const star = (c: string, d: string) => die(
  `<path d="M100 24 L122 76 L178 80 L135 116 L149 170 L100 141 L51 170 L65 116 L22 80 L78 76Z" fill="${c}" stroke="${d}" stroke-width="6" stroke-linejoin="round"/>
   <path d="M80 70 L100 44" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/>`);

const flower = (c: string, c2: string, ctr: string) => die(
  `<g fill="${c}" stroke="${c2}" stroke-width="4">${[0, 72, 144, 216, 288].map(a => `<circle cx="100" cy="52" r="32" transform="rotate(${a} 100 100)"/>`).join('')}</g>
   <circle cx="100" cy="100" r="26" fill="${ctr}" stroke="#e9a100" stroke-width="4"/>`);

const daisy = () => die(
  `<g fill="#fff" stroke="#d9d4e6" stroke-width="3">${Array.from({ length: 10 }, (_, i) => `<ellipse cx="100" cy="50" rx="15" ry="34" transform="rotate(${i * 36} 100 100)"/>`).join('')}</g>
   <circle cx="100" cy="100" r="24" fill="#ffd54a" stroke="#f0a800" stroke-width="4"/>`);

const cherry = () => die(
  `<path d="M104 24 C98 66 74 96 56 132 M104 24 C112 66 136 98 150 134" fill="none" stroke="#3f8f3b" stroke-width="7" stroke-linecap="round"/>
   <path d="M104 24 C134 10 158 22 170 44 C144 50 120 42 104 24Z" fill="#62bf5a" stroke="#3f8f3b" stroke-width="4"/>
   <circle cx="56" cy="146" r="32" fill="#e8264f" stroke="#b5163a" stroke-width="4"/><circle cx="150" cy="148" r="32" fill="#e8264f" stroke="#b5163a" stroke-width="4"/>
   <circle cx="44" cy="134" r="7" fill="#fff" opacity=".7"/><circle cx="138" cy="136" r="7" fill="#fff" opacity=".7"/>`);

const strawberry = () => die(
  `<path d="M100 172 C48 150 30 100 44 76 C58 56 84 62 100 70 C116 62 142 56 156 76 C170 100 152 150 100 172Z" fill="#ff5d7d" stroke="#d63757" stroke-width="5"/>
   <path d="M64 66 L84 52 L100 70 L116 52 L136 66 L120 78 L100 72 L80 78Z" fill="#62bf5a" stroke="#3f8f3b" stroke-width="4" stroke-linejoin="round"/>
   <g fill="#fff3a8"><ellipse cx="78" cy="102" rx="4" ry="6"/><ellipse cx="104" cy="96" rx="4" ry="6"/><ellipse cx="126" cy="112" rx="4" ry="6"/><ellipse cx="92" cy="128" rx="4" ry="6"/><ellipse cx="116" cy="140" rx="4" ry="6"/><ellipse cx="72" cy="128" rx="4" ry="6"/></g>`);

const butterfly = (a: string, b: string, d: string) => die(
  `<path d="M100 98 C60 16 12 38 24 90 C30 118 72 118 100 98Z M100 98 C140 16 188 38 176 90 C170 118 128 118 100 98Z" fill="${a}" stroke="${d}" stroke-width="5"/>
   <path d="M100 100 C66 120 42 162 72 174 C94 180 100 142 100 100Z M100 100 C134 120 158 162 128 174 C106 180 100 142 100 100Z" fill="${b}" stroke="${d}" stroke-width="5"/>
   <rect x="94" y="60" width="12" height="88" rx="6" fill="${d}"/>
   <path d="M98 62 C90 44 80 38 72 40 M102 62 C110 44 120 38 128 40" fill="none" stroke="${d}" stroke-width="4" stroke-linecap="round"/>`);

const cloud = () => die(
  `<path d="M54 142 C24 142 20 106 48 100 C46 70 92 60 106 88 C126 70 160 88 152 116 C182 116 182 142 152 142Z" fill="#dff0ff" stroke="#9cc8f5" stroke-width="5"/>
   <path d="M60 116 C66 104 78 98 90 100" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".9"/>`);

const moon = () => die(
  `<path d="M124 28 A74 74 0 1 0 172 126 A60 60 0 1 1 124 28Z" fill="#ffe27a" stroke="#f2b705" stroke-width="5"/>
   <circle cx="86" cy="118" r="8" fill="#f9cf4a"/><circle cx="108" cy="146" r="5" fill="#f9cf4a"/>`);

const rainbow = () => die(
  `<g fill="none" stroke-linecap="round" stroke-width="16"><path d="M26 150 A74 74 0 0 1 174 150" stroke="#ff7aa8"/><path d="M44 150 A56 56 0 0 1 156 150" stroke="#ffc46b"/><path d="M62 150 A38 38 0 0 1 138 150" stroke="#8fe0b1"/><path d="M80 150 A20 20 0 0 1 120 150" stroke="#8ec5ff"/></g>`);

const crown = () => die(
  `<path d="M34 148 L24 68 L70 104 L100 50 L130 104 L176 68 L166 148Z" fill="#ffd54a" stroke="#e5a800" stroke-width="5" stroke-linejoin="round"/>
   <rect x="34" y="136" width="132" height="16" rx="6" fill="#ffc21f" stroke="#e5a800" stroke-width="4"/>
   <circle cx="24" cy="66" r="9" fill="#ff6fb5"/><circle cx="100" cy="48" r="9" fill="#ff6fb5"/><circle cx="176" cy="66" r="9" fill="#ff6fb5"/>`);

const lollipop = () => die(
  `<rect x="94" y="110" width="12" height="70" rx="6" fill="#fff" stroke="#e7d9ee" stroke-width="4"/>
   <circle cx="100" cy="76" r="52" fill="#ff8fc4" stroke="#e0488f" stroke-width="5"/>
   <path d="M100 76 m0 -8 a8 8 0 1 1 -8 8 a18 18 0 1 1 18 18 a28 28 0 1 1 -28 -28" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`);

const smiley = () => die(
  `<circle cx="100" cy="100" r="68" fill="#ffe66d" stroke="#f2b705" stroke-width="5"/>
   <ellipse cx="78" cy="88" rx="8" ry="12" fill="#5a3b00"/><ellipse cx="122" cy="88" rx="8" ry="12" fill="#5a3b00"/>
   <path d="M64 114 C76 148 124 148 136 114" fill="none" stroke="#5a3b00" stroke-width="8" stroke-linecap="round"/>
   <circle cx="58" cy="116" r="9" fill="#ff9db6" opacity=".7"/><circle cx="142" cy="116" r="9" fill="#ff9db6" opacity=".7"/>`);

const cd = () => die(
  `<circle cx="100" cy="100" r="70" fill="url(#g)" stroke="#c9b6ff" stroke-width="4"/>
   <circle cx="100" cy="100" r="26" fill="#fff" stroke="#d9d0f5" stroke-width="3"/><circle cx="100" cy="100" r="9" fill="#dcd4f2"/>
   <path d="M46 70 A62 62 0 0 1 90 40" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".8"/>`,
  `<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffc2f1"/><stop offset=".5" stop-color="#b8f1ff"/><stop offset="1" stop-color="#e6d0ff"/></linearGradient>`);

const lightning = () => die(
  `<path d="M116 20 L48 112 L92 112 L80 180 L152 82 L106 82Z" fill="#ffe66d" stroke="#f2a900" stroke-width="6" stroke-linejoin="round"/>`);

const bubble = () => die(
  `<circle cx="100" cy="100" r="66" fill="url(#g)" stroke="#a9d8f5" stroke-width="4"/><path d="M60 80 A44 44 0 0 1 96 56" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".9"/>`,
  `<radialGradient id="g" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#ffffff" stop-opacity=".95"/><stop offset=".6" stop-color="#ffd9f2"/><stop offset="1" stop-color="#bfe8ff"/></radialGradient>`);

const chromeHeart = () => die(
  `<path d="M100 164 C34 116 24 78 48 56 C70 38 92 50 100 70 C108 50 130 38 152 56 C176 78 166 116 100 164Z" fill="url(#g)" stroke="#8a78c8" stroke-width="5"/>
   <path d="M56 70 C48 76 46 88 52 98" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".85"/>`,
  `<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#ffb8ec"/><stop offset=".65" stop-color="#b8a2ff"/><stop offset="1" stop-color="#7fd8ff"/></linearGradient>`);

const camera = () => die(
  `<rect x="26" y="62" width="148" height="100" rx="20" fill="#ffb3d9" stroke="#e0488f" stroke-width="5"/>
   <path d="M70 62 L82 42 H118 L130 62Z" fill="#ff8fc4" stroke="#e0488f" stroke-width="5" stroke-linejoin="round"/>
   <circle cx="100" cy="112" r="36" fill="#fff" stroke="#e0488f" stroke-width="5"/><circle cx="100" cy="112" r="22" fill="#8ec5ff" stroke="#4a8ad6" stroke-width="4"/><circle cx="92" cy="104" r="6" fill="#fff"/>
   <circle cx="150" cy="80" r="6" fill="#fff"/>`);

const pill = (text: string, bg: string, fg: string) => {
  const len = Math.min(152, Math.max(60, text.length * 24));
  const fs = text.length > 9 ? 30 : 40;
  return die(
    `<rect x="12" y="62" width="176" height="76" rx="38" fill="${bg}" stroke="${fg}" stroke-width="3"/>
     <text x="100" y="${100 + fs * 0.34}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-weight="700" font-size="${fs}" textLength="${len}" lengthAdjust="spacingAndGlyphs" fill="${fg}">${text}</text>`);
};

function tape(c1: string, c2: string, kind: 'stripe' | 'dot' | 'plain' | 'check') {
  const zig = (x: number, dir: 1 | -1) => Array.from({ length: 7 }, (_, i) => `L${x + (i % 2 ? 0 : 8 * dir)} ${62 + (i + 1) * 11}`).join(' ');
  const shape = `M18 62 ${zig(18, 1)} L182 128 ${Array.from({ length: 7 }, (_, i) => `L${182 - (i % 2 ? 0 : 8)} ${128 - (i + 1) * 11}`).join(' ')} Z`;
  const pat = {
    stripe: `<pattern id="p" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="18" fill="${c2}"/></pattern>`,
    dot: `<pattern id="p" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="11" cy="11" r="4" fill="${c2}"/></pattern>`,
    check: `<pattern id="p" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="${c2}"/><rect x="12" y="12" width="12" height="12" fill="${c2}"/></pattern>`,
    plain: `<pattern id="p" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="none"/></pattern>`,
  }[kind];
  return `<svg ${NS}><defs>${pat}<filter id="s" x="-10%" y="-30%" width="120%" height="160%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-opacity=".22"/></filter></defs>
    <g filter="url(#s)"><path d="${shape}" fill="${c1}" opacity=".92"/><path d="${shape}" fill="url(#p)" opacity=".75"/><path d="${shape}" fill="#fff" opacity=".12"/></g></svg>`;
}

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

const svgPack = (id: string, name: string, list: [string, () => string][]): StickerPack => ({
  id, name, items: () => list.map(([n, f]) => ({ id: `${id}-${n}`, name: n, src: b64(f()) })),
});
const emojiPack = (id: string, name: string, list: string[]): StickerPack => ({
  id, name, items: () => list.map(e => ({ id: `${id}-${e}`, src: emojiToDataUrl(e), name: e })),
});
const png = (folder: string, files: string[], label: string) =>
  files.map((f, i) => ({ id: `${folder}-${f}`, src: `/stickers/${folder}/${f}.png`, name: `${label} ${i + 1}` }));

export const STICKER_PACKS: StickerPack[] = [
  svgPack('soft', 'Soft ♡', [
    ['Pink bow', () => bow('#ff9ccb', '#e0488f')], ['Lilac bow', () => bow('#c9b6ff', '#7c5cff')], ['Cherry bow', () => bow('#e8264f', '#9b1236')], ['Blue bow', () => bow('#a9d4ff', '#4a8ad6')],
    ['Pink heart', () => heart('#ff7eb6', '#e0488f')], ['Red heart', () => heart('#ff4d6d', '#c0213b')], ['Lilac heart', () => heart('#c9b6ff', '#7c5cff')], ['Peach heart', () => heart('#ffc2a6', '#f0714a')],
    ['Gold sparkle', () => sparkle('#ffe66d', '#f2b705')], ['Pink sparkle', () => sparkle('#ffc2e2', '#ff6fb5')], ['Ice sparkle', () => sparkle('#cdeaff', '#7bb8f0')],
    ['Star', () => star('#ffe27a', '#f2b705')], ['Lilac star', () => star('#d6c8ff', '#8b6cff')],
    ['Rose', () => flower('#ffc2dd', '#ff6fb5', '#ffe27a')], ['Lilac flower', () => flower('#e0d4ff', '#8b6cff', '#fff3a8')], ['Daisy', daisy],
    ['Cherries', cherry], ['Strawberry', strawberry], ['Butterfly', () => butterfly('#c9b6ff', '#ffb8de', '#6b4fc9')],
    ['Cloud', cloud], ['Moon', moon], ['Rainbow', rainbow], ['Crown', crown], ['Lollipop', lollipop], ['Camera', camera],
  ]),
  svgPack('words', 'Words', [
    ['xoxo', () => pill('xoxo', '#ffd1e8', '#c4286f')], ['bestie', () => pill('bestie', '#e4dbff', '#6b4fc9')], ['cute', () => pill('cute', '#fff1b8', '#a86a00')],
    ['slay', () => pill('slay', '#1f1633', '#ffb8ec')], ['love you', () => pill('love you', '#ffd9d9', '#c0213b')], ['main character', () => pill('main character', '#d3f1e1', '#2f7d57')],
    ['baddie', () => pill('baddie', '#111', '#ff8fc4')], ['angel', () => pill('angel', '#dff0ff', '#3f78b8')], ['sweet', () => pill('sweet', '#ffe0cc', '#c4552a')], ['besties', () => pill('besties', '#ffc2e2', '#a3185c')],
    ['mood', () => pill('mood', '#ece6ff', '#5b3fc0')], ['us', () => pill('us ♡', '#fff', '#e0488f')],
  ]),
  svgPack('tape', 'Washi tape', [
    ['Pink stripe', () => tape('#ffc2dd', '#ffffff', 'stripe')], ['Lilac dots', () => tape('#d9ccff', '#ffffff', 'dot')], ['Mint check', () => tape('#bfe8d2', '#ffffff', 'check')],
    ['Butter', () => tape('#fff0a8', '#ffe066', 'stripe')], ['Sky dots', () => tape('#bfe0ff', '#ffffff', 'dot')], ['Peach', () => tape('#ffd3bd', '#ffb08a', 'plain')],
    ['Rose check', () => tape('#ffd1d9', '#ff9db6', 'check')], ['Lilac stripe', () => tape('#e4dbff', '#b59dff', 'stripe')],
  ]),
  svgPack('y2k', 'Y2K', [
    ['Chrome heart', chromeHeart], ['CD', cd], ['Bubble', bubble], ['Smiley', smiley], ['Lightning', lightning],
    ['Holo butterfly', () => butterfly('#b8f1ff', '#ffb8ec', '#6b82d6')], ['Holo star', () => star('#d6c8ff', '#7c5cff')], ['Chrome sparkle', () => sparkle('#e6d6ff', '#8b6cff')],
  ]),
  emojiPack('cute', 'Cute emoji', ['🎀', '💖', '✨', '🌸', '🦋', '🍒', '💅', '🧸', '🫧', '💌', '⭐', '🌷', '🍓', '☁️', '🐰', '🪽', '🍰', '🧁']),
  emojiPack('fun', 'Fun emoji', ['😎', '🔥', '💯', '🎉', '🕶️', '👑', '💫', '🌈', '🍕', '📸', '🎧', '🪩', '🤙', '💥', '🥳', '🫶']),
  { id: 'blue', name: 'Blue paper', items: () => png('blue', ['tape', 's1', 's2', 's3', 's4'], 'Blue cutout') },
  { id: 'yellow', name: 'Yellow paper', items: () => png('yellow', ['s1', 's2', 's3', 's4', 's5'], 'Yellow cutout') },
];
