import { drawCover, loadImage } from './image';
import { LayoutDef } from './layouts';

export interface PlacedSticker {
  id: number;
  src: string;
  name: string;
  /** centre position as a fraction of strip width / height */
  x: number;
  y: number;
  /** width as a fraction of strip width */
  w: number;
  rotation: number;
}

export type PatternId = 'none' | 'hearts' | 'stars' | 'sparkle' | 'flowers' | 'dots' | 'gingham' | 'checker' | 'stripes' | 'film';
export type PhotoStyle = 'square' | 'soft' | 'round';

export const GRADIENTS: { id: string; name: string; stops: string[]; dark?: boolean }[] = [
  { id: 'g:candy', name: 'Candy', stops: ['#ffd1ea', '#d7c6ff'] },
  { id: 'g:sunset', name: 'Sunset', stops: ['#ffd0a8', '#ff8fc0'] },
  { id: 'g:ocean', name: 'Ocean', stops: ['#c7e6ff', '#9aa8ff'] },
  { id: 'g:peachy', name: 'Peachy', stops: ['#fff0dc', '#ffb9c9'] },
  { id: 'g:holo', name: 'Holo', stops: ['#ffc2f1', '#b8f1ff', '#e6d6ff'] },
  { id: 'g:night', name: 'Night', stops: ['#3a2680', '#120d2e'], dark: true },
];

export interface StripOptions {
  photos: string[];
  layout: LayoutDef;
  border: string;
  pattern: PatternId;
  photoStyle: PhotoStyle;
  matte: boolean;
  caption: string;
  showDate: boolean;
  stickers: PlacedSticker[];
  scale?: number;
}

const GLYPHS: Partial<Record<PatternId, string>> = { hearts: '♥', stars: '✦', sparkle: '✧', flowers: '✿', dots: '●' };
const RADIUS: Record<PhotoStyle, number> = { square: 0, soft: 12, round: 40 };

export function isDarkBorder(border: string) {
  const g = GRADIENTS.find(x => x.id === border);
  return g ? Boolean(g.dark) : luminance(border) < 0.5;
}

export function luminance(hex: string) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) return 1;
  const n = parseInt(m[1], 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

export function stripSize(layout: LayoutDef, hasFooter: boolean) {
  const footer = Math.max(layout.footer, hasFooter ? 96 : 0);
  const w = layout.pad * 2 + layout.cols * layout.cellW + (layout.cols - 1) * layout.gap;
  const h = layout.pad * 2 + layout.rows * layout.cellH + (layout.rows - 1) * layout.gap + footer;
  return { w, h, footer };
}

export async function buildStrip(opts: StripOptions): Promise<HTMLCanvasElement> {
  const { photos, layout, border, pattern, caption, showDate, stickers, photoStyle, matte } = opts;
  const scale = opts.scale ?? 1;
  const hasFooter = Boolean(caption.trim()) || showDate;
  const { w, h, footer } = stripSize(layout, hasFooter);

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  const ctx = canvas.getContext('2d')!;
  ctx.scale(scale, scale);

  ctx.beginPath();
  ctx.roundRect(0, 0, w, h, 16);
  ctx.clip();
  const grad = GRADIENTS.find(x => x.id === border);
  if (grad) {
    const g = ctx.createLinearGradient(0, 0, w * 0.5, h);
    grad.stops.forEach((c, i) => g.addColorStop(i / (grad.stops.length - 1), c));
    ctx.fillStyle = g;
  } else ctx.fillStyle = border;
  ctx.fillRect(0, 0, w, h);

  const dark = isDarkBorder(border);
  const ink = dark ? '#ffffff' : '#2a2030';

  if (pattern !== 'none') drawPattern(ctx, pattern, w, h, dark, layout);

  const imgs = await Promise.all(photos.slice(0, layout.count).map(loadImage));
  imgs.forEach((img, i) => {
    const col = i % layout.cols;
    const row = Math.floor(i / layout.cols);
    const x = layout.pad + col * (layout.cellW + layout.gap);
    const y = layout.pad + row * (layout.cellH + layout.gap);
    const r = RADIUS[photoStyle];
    if (matte) {
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,.18)';
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 4;
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.roundRect(x - 9, y - 9, layout.cellW + 18, layout.cellH + 18, r + 6);
      ctx.fill();
      ctx.restore();
    }
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, layout.cellW, layout.cellH, r);
    ctx.clip();
    drawCover(ctx, img, img.naturalWidth, img.naturalHeight, x, y, layout.cellW, layout.cellH);
    ctx.restore();
  });

  if (footer > 0) {
    const top = layout.pad + layout.rows * layout.cellH + (layout.rows - 1) * layout.gap;
    const both = caption.trim() && showDate;
    const mid = top + (h - top) / 2 - (both ? 19 : 0);
    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    let cy = mid;
    if (caption.trim()) {
      let size = 40;
      ctx.font = `italic 700 ${size}px Georgia, 'Times New Roman', serif`;
      while (ctx.measureText(caption).width > w - layout.pad * 2 && size > 18) {
        size -= 2;
        ctx.font = `italic 700 ${size}px Georgia, 'Times New Roman', serif`;
      }
      ctx.fillText(caption.trim(), w / 2, cy);
      cy += 38;
    }
    if (showDate) {
      ctx.globalAlpha = 0.7;
      ctx.font = '600 22px system-ui, sans-serif';
      const d = new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
      ctx.fillText(d.toUpperCase(), w / 2, cy);
      ctx.globalAlpha = 1;
    }
  }

  await Promise.all(
    stickers.map(async s => {
      const img = await loadImage(s.src);
      const sw = s.w * w;
      const sh = (sw * img.naturalHeight) / img.naturalWidth;
      ctx.save();
      ctx.translate(s.x * w, s.y * h);
      ctx.rotate((s.rotation * Math.PI) / 180);
      ctx.drawImage(img, -sw / 2, -sh / 2, sw, sh);
      ctx.restore();
    }),
  );
  return canvas;
}

function drawPattern(ctx: CanvasRenderingContext2D, pattern: PatternId, w: number, h: number, dark: boolean, layout: LayoutDef) {
  ctx.save();
  const tint = dark ? '#ffffff' : '#c4286f';
  const glyph = GLYPHS[pattern];
  if (glyph) {
    ctx.globalAlpha = dark ? 0.22 : 0.3;
    ctx.fillStyle = tint;
    ctx.font = '26px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const step = 46;
    for (let y = 22, row = 0; y < h + step; y += step, row++)
      for (let x = row % 2 ? 0 : step / 2; x < w + step; x += step) ctx.fillText(glyph, x, y);
  } else if (pattern === 'gingham') {
    const c = 30;
    ctx.fillStyle = dark ? '#fff' : '#d4457f';
    ctx.globalAlpha = 0.16;
    for (let y = 0; y < h; y += c * 2) ctx.fillRect(0, y, w, c);
    for (let x = 0; x < w; x += c * 2) ctx.fillRect(x, 0, c, h);
  } else if (pattern === 'checker') {
    const c = 34;
    ctx.fillStyle = dark ? '#fff' : '#2a2030';
    ctx.globalAlpha = 0.14;
    for (let y = 0; y < h; y += c) for (let x = 0; x < w; x += c) if (((x + y) / c) % 2 === 0) ctx.fillRect(x, y, c, c);
  } else if (pattern === 'stripes') {
    ctx.strokeStyle = dark ? '#fff' : '#d4457f';
    ctx.globalAlpha = 0.18;
    ctx.lineWidth = 12;
    for (let k = -h; k < w + h; k += 34) { ctx.beginPath(); ctx.moveTo(k, 0); ctx.lineTo(k + h, h); ctx.stroke(); }
  } else if (pattern === 'film') {
    ctx.fillStyle = dark ? '#ffffff' : '#111';
    ctx.globalAlpha = 0.9;
    const hx = [Math.max(10, (layout.pad - 16) / 2), w - Math.max(10, (layout.pad - 16) / 2) - 16];
    for (let y = 16; y < h - 16; y += 42) hx.forEach(x => { ctx.beginPath(); ctx.roundRect(x, y, 16, 22, 4); ctx.fill(); });
  }
  ctx.restore();
}
