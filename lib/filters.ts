export interface FilterDef {
  id: string;
  name: string;
  /** CSS filter approximating the effect for the live camera preview */
  css: string;
  swatch: [string, string];
  apply: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
}

const clamp = (v: number) => (v < 0 ? 0 : v > 255 ? 255 : v);

function softGlow(ctx: CanvasRenderingContext2D, w: number, h: number, alpha: number) {
  const small = document.createElement('canvas');
  small.width = Math.max(1, Math.round(w / 14));
  small.height = Math.max(1, Math.round(h / 14));
  const sctx = small.getContext('2d')!;
  sctx.imageSmoothingQuality = 'high';
  sctx.drawImage(ctx.canvas, 0, 0, small.width, small.height);
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.globalAlpha = alpha;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(small, 0, 0, w, h);
  ctx.restore();
}

function grain(d: Uint8ClampedArray, amount: number) {
  for (let i = 0; i < d.length; i += 4) {
    const n = (Math.random() - 0.5) * amount;
    d[i] = clamp(d[i] + n);
    d[i + 1] = clamp(d[i + 1] + n);
    d[i + 2] = clamp(d[i + 2] + n);
  }
}

function vignette(d: Uint8ClampedArray, w: number, h: number, strength: number) {
  const cx = w / 2, cy = h / 2, max = Math.hypot(cx, cy);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const v = 1 - Math.pow(Math.hypot((x - cx) / max, (y - cy) / max), 2.2) * strength;
      d[i] = clamp(d[i] * v);
      d[i + 1] = clamp(d[i + 1] * v);
      d[i + 2] = clamp(d[i + 2] * v);
    }
  }
}

function blueHalftone(ctx: CanvasRenderingContext2D, W: number, H: number) {
  const img = ctx.getImageData(0, 0, W, H);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    let lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    lum = Math.max(0, Math.min(255, (lum - 128) * 1.5 + 128));
    const t = lum / 255;
    d[i] = Math.round(26 + t * (192 - 26));
    d[i + 1] = Math.round(31 + t * (202 - 31));
    d[i + 2] = Math.round(110 + t * (255 - 110));
  }
  const sp = Math.max(4, Math.round(W / 90));
  const c = sp / 2;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const gx = x % sp, gy = y % sp;
      const dist = Math.sqrt((gx - c) ** 2 + (gy - c) ** 2);
      const i = (y * W + x) * 4;
      const lum = (d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114) / 255;
      if (dist < (1 - lum) * c * 1.15) {
        d[i] = Math.round(d[i] * 0.3);
        d[i + 1] = Math.round(d[i + 1] * 0.3);
        d[i + 2] = Math.round(d[i + 2] * 0.5);
      }
    }
  }
  ctx.putImageData(img, 0, 0);
}

function warmGold(ctx: CanvasRenderingContext2D, W: number, H: number) {
  const img = ctx.getImageData(0, 0, W, H);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2];
    const wr = ((r - 128) * 1.22 + 128) * 1.16 + 18;
    const wg = ((g - 128) * 1.22 + 128) * 1.08 + 12;
    const wb = ((b - 128) * 1.22 + 128) * 0.62 - 12;
    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    const gr = lum < 0.5 ? 22 + lum * 2 * 173 : 195 + (lum - 0.5) * 2 * 60;
    const gg = lum < 0.5 ? 18 + lum * 2 * 147 : 165 + (lum - 0.5) * 2 * 77;
    const gb = lum < 0.5 ? 8 + lum * 2 * 67 : 75 + (lum - 0.5) * 2 * 110;
    d[i] = clamp(wr * 0.55 + gr * 0.45);
    d[i + 1] = clamp(wg * 0.55 + gg * 0.45);
    d[i + 2] = clamp(wb * 0.55 + gb * 0.45);
  }
  vignette(d, W, H, 0.4);
  grain(d, 16);
  ctx.putImageData(img, 0, 0);
}

function bubblegum(ctx: CanvasRenderingContext2D, W: number, H: number) {
  const img = ctx.getImageData(0, 0, W, H);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    // soft contrast, lifted shadows, pink cast
    const r = (d[i] - 128) * 0.95 + 138;
    const g = (d[i + 1] - 128) * 0.92 + 128;
    const b = (d[i + 2] - 128) * 0.95 + 140;
    d[i] = clamp(r * 1.06 + 20);
    d[i + 1] = clamp(g * 0.94 + 10);
    d[i + 2] = clamp(b * 1.02 + 26);
  }
  ctx.putImageData(img, 0, 0);
  softGlow(ctx, W, H, 0.45);
}

function lavenderHaze(ctx: CanvasRenderingContext2D, W: number, H: number) {
  const img = ctx.getImageData(0, 0, W, H);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const lum = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255;
    const r = d[i] * 0.92 + 26 + lum * 14;
    const g = d[i + 1] * 0.86 + 20;
    const b = d[i + 2] * 1.04 + 46;
    d[i] = clamp(r);
    d[i + 1] = clamp(g);
    d[i + 2] = clamp(b);
  }
  grain(d, 8);
  ctx.putImageData(img, 0, 0);
  softGlow(ctx, W, H, 0.35);
}

function noir(ctx: CanvasRenderingContext2D, W: number, H: number) {
  const img = ctx.getImageData(0, 0, W, H);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    const v = clamp((lum - 128) * 1.3 + 132);
    d[i] = d[i + 1] = d[i + 2] = v;
  }
  vignette(d, W, H, 0.35);
  grain(d, 20);
  ctx.putImageData(img, 0, 0);
}

function dreamyGlow(ctx: CanvasRenderingContext2D, W: number, H: number) {
  const img = ctx.getImageData(0, 0, W, H);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    d[i] = clamp(d[i] * 1.05 + 14);
    d[i + 1] = clamp(d[i + 1] * 1.02 + 10);
    d[i + 2] = clamp(d[i + 2] * 1.0 + 12);
  }
  ctx.putImageData(img, 0, 0);
  softGlow(ctx, W, H, 0.6);
}

function filmFade(ctx: CanvasRenderingContext2D, W: number, H: number) {
  const img = ctx.getImageData(0, 0, W, H);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const lum = (d[i] + d[i + 1] + d[i + 2]) / 3;
    d[i] = clamp(d[i] * 0.88 + 34 + (lum > 128 ? 6 : 0));
    d[i + 1] = clamp(d[i + 1] * 0.86 + 30);
    d[i + 2] = clamp(d[i + 2] * 0.8 + 34);
  }
  vignette(d, W, H, 0.3);
  grain(d, 18);
  ctx.putImageData(img, 0, 0);
}

function coolCrush(ctx: CanvasRenderingContext2D, W: number, H: number) {
  const img = ctx.getImageData(0, 0, W, H);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    d[i] = clamp((d[i] - 128) * 1.1 + 120);
    d[i + 1] = clamp((d[i + 1] - 128) * 1.1 + 134);
    d[i + 2] = clamp((d[i + 2] - 128) * 1.1 + 150 + 14);
  }
  grain(d, 8);
  ctx.putImageData(img, 0, 0);
  softGlow(ctx, W, H, 0.25);
}

export const FILTERS: FilterDef[] = [
  { id: 'natural', name: 'Natural', css: 'none', swatch: ['#e8e8e8', '#9a9a9a'], apply: () => {} },
  { id: 'bubblegum', name: 'Bubblegum', css: 'saturate(1.15) brightness(1.08) sepia(.25) hue-rotate(-32deg) contrast(.96)', swatch: ['#ffd1ea', '#ff6fb5'], apply: bubblegum },
  { id: 'lavender', name: 'Lavender', css: 'saturate(1.05) brightness(1.06) sepia(.2) hue-rotate(228deg)', swatch: ['#e3d6ff', '#9b7bf5'], apply: lavenderHaze },
  { id: 'glow', name: 'Soft glow', css: 'brightness(1.1) contrast(.92) saturate(1.1)', swatch: ['#fff3e8', '#ffc2a8'], apply: dreamyGlow },
  { id: 'film', name: 'Film fade', css: 'sepia(.25) saturate(.85) contrast(.92) brightness(1.06)', swatch: ['#f1e2cf', '#a98c6e'], apply: filmFade },
  { id: 'cool', name: 'Cool crush', css: 'saturate(1.05) hue-rotate(160deg) brightness(1.05) contrast(1.05) sepia(.15)', swatch: ['#cfe9ff', '#5b8fd6'], apply: coolCrush },
  { id: 'blue', name: 'Blue halftone', css: 'grayscale(1) contrast(1.25) sepia(1) hue-rotate(185deg) saturate(3.2)', swatch: ['#c0caff', '#1a1f6e'], apply: blueHalftone },
  { id: 'gold', name: 'Warm gold', css: 'sepia(.7) saturate(1.7) contrast(1.1)', swatch: ['#ffe9a8', '#c98a00'], apply: warmGold },
  { id: 'noir', name: 'Noir', css: 'grayscale(1) contrast(1.3)', swatch: ['#d9d9d9', '#1a1a1a'], apply: noir },
];

export const getFilter = (id: string) => FILTERS.find(f => f.id === id) ?? FILTERS[0];
