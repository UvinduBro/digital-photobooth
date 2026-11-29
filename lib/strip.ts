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

export type PatternId = 'none' | 'hearts' | 'stars' | 'dots';

export interface StripOptions {
  photos: string[];
  layout: LayoutDef;
  border: string;
  pattern: PatternId;
  caption: string;
  showDate: boolean;
  stickers: PlacedSticker[];
  scale?: number;
}

const PATTERN_GLYPH: Record<Exclude<PatternId, 'none'>, string> = { hearts: '♥', stars: '✦', dots: '●' };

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
  const { photos, layout, border, pattern, caption, showDate, stickers } = opts;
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
  ctx.fillStyle = border;
  ctx.fillRect(0, 0, w, h);

  const dark = luminance(border) < 0.5;
  const ink = dark ? '#ffffff' : '#2a2030';

  if (pattern !== 'none') {
    ctx.save();
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = dark ? '#ffffff' : '#ff4fa3';
    if (!dark && pattern !== 'hearts') ctx.fillStyle = '#7a6a90';
    ctx.font = '26px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const step = 46;
    for (let y = 22, row = 0; y < h; y += step, row++) {
      for (let x = (row % 2 ? 0 : step / 2); x < w + step; x += step) {
        ctx.fillText(PATTERN_GLYPH[pattern], x, y);
      }
    }
    ctx.restore();
  }

  const imgs = await Promise.all(photos.slice(0, layout.count).map(loadImage));
  imgs.forEach((img, i) => {
    const col = i % layout.cols;
    const row = Math.floor(i / layout.cols);
    const x = layout.pad + col * (layout.cellW + layout.gap);
    const y = layout.pad + row * (layout.cellH + layout.gap);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, layout.cellW, layout.cellH, 8);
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
