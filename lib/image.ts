export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export const PHOTO_W = 800;
export const PHOTO_H = 1000;

/** Draw any source into a 4:5 canvas using "cover" cropping. */
export function drawCover(
  ctx: CanvasRenderingContext2D,
  source: CanvasImageSource,
  sw: number,
  sh: number,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
) {
  const target = dw / dh;
  let sx = 0, sy = 0, cw = sw, ch = sh;
  if (sw / sh > target) {
    cw = sh * target;
    sx = (sw - cw) / 2;
  } else {
    ch = sw / target;
    sy = (sh - ch) / 2;
  }
  ctx.drawImage(source, sx, sy, cw, ch, dx, dy, dw, dh);
}

export function captureFromVideo(video: HTMLVideoElement, mirror: boolean): string {
  const c = document.createElement('canvas');
  c.width = PHOTO_W;
  c.height = PHOTO_H;
  const ctx = c.getContext('2d')!;
  if (mirror) {
    ctx.translate(PHOTO_W, 0);
    ctx.scale(-1, 1);
  }
  drawCover(ctx, video, video.videoWidth || 640, video.videoHeight || 480, 0, 0, PHOTO_W, PHOTO_H);
  return c.toDataURL('image/jpeg', 0.92);
}

export async function fileToPhoto(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    const c = document.createElement('canvas');
    c.width = PHOTO_W;
    c.height = PHOTO_H;
    drawCover(c.getContext('2d')!, img, img.naturalWidth, img.naturalHeight, 0, 0, PHOTO_W, PHOTO_H);
    return c.toDataURL('image/jpeg', 0.92);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function applyFilterToPhoto(src: string, apply: (ctx: CanvasRenderingContext2D, w: number, h: number) => void): Promise<string> {
  const img = await loadImage(src);
  const c = document.createElement('canvas');
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0);
  apply(ctx, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.92);
}

export const wait = (ms: number) => new Promise<void>(r => setTimeout(r, ms));
