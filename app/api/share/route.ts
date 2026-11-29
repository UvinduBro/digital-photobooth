import { put } from '@vercel/blob';
import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

const MAX_BYTES = 4 * 1024 * 1024; // Vercel function body limit is ~4.5MB
const ALLOWED = new Set(['image/png', 'image/jpeg']);

/** Whether the Share-link feature is available (a Blob store is connected). */
export async function GET() {
  return NextResponse.json({ enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN) });
}

export async function POST(request: Request) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return NextResponse.json({ error: 'Sharing is not configured on this deployment.' }, { status: 501 });
  }

  const form = await request.formData().catch(() => null);
  const file = form?.get('image');
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'Missing image.' }, { status: 400 });
  }
  if (!ALLOWED.has(file.type)) {
    return NextResponse.json({ error: 'Only PNG or JPEG images are allowed.' }, { status: 415 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: 'Image is too large to share.' }, { status: 413 });
  }

  const ext = file.type === 'image/png' ? 'png' : 'jpg';
  const blob = await put(`strips/photobooth.${ext}`, file, {
    access: 'public',
    addRandomSuffix: true,
    contentType: file.type,
  });
  return NextResponse.json({ url: blob.url });
}
