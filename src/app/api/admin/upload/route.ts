import { NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { isAdmin } from '@/lib/adminSession';
import { MEDIA_TYPES, saveMedia } from '@/lib/media';

export const runtime = 'nodejs';

const MAX_BYTES = 5 * 1024 * 1024;

/** Detect the real image type from the file's first bytes (not its name). */
function sniffImage(buf: Buffer): 'jpg' | 'png' | 'webp' | null {
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  if (buf.length >= 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (buf.length >= 12 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return 'webp';
  return null;
}

export async function POST(req: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let file: FormDataEntryValue | null;
  try {
    file = (await req.formData()).get('file');
  } catch {
    return NextResponse.json({ error: 'Could not read the upload.' }, { status: 400 });
  }
  if (!file || typeof file === 'string') {
    return NextResponse.json({ error: 'No file was sent.' }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: 'Image is too large (max 5 MB).' }, { status: 413 });
  }

  const buf = Buffer.from(await file.arrayBuffer());
  const ext = sniffImage(buf);
  if (!ext) {
    return NextResponse.json({ error: 'Only JPG, PNG or WebP images are allowed.' }, { status: 415 });
  }

  const name = `${randomUUID()}.${ext}`;
  try {
    await saveMedia(name, buf, MEDIA_TYPES[ext]);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Could not save the photo. Please try again.' }, { status: 500 });
  }

  return NextResponse.json({ url: `/media/${name}` });
}
