import { promises as fs } from 'fs';
import path from 'path';
import { UPLOAD_DIR } from '@/lib/catalog/store';

export const runtime = 'nodejs';

const NAME_RE = /^[0-9a-f-]{36}\.(jpg|png|webp)$/;
const TYPES: Record<string, string> = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };

/** Serves images uploaded from the admin panel. */
export async function GET(_req: Request, { params }: { params: { name: string } }) {
  const match = NAME_RE.exec(params.name);
  if (!match) return new Response('Not found', { status: 404 });
  try {
    const data = await fs.readFile(path.join(UPLOAD_DIR, params.name));
    return new Response(data, {
      headers: {
        'Content-Type': TYPES[match[1]],
        // File names are random and never reused, so they can be cached forever.
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}
