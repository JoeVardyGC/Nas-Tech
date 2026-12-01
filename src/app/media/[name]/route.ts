import { locateMedia, MEDIA_NAME_RE, MEDIA_TYPES } from '@/lib/media';

export const runtime = 'nodejs';

// File names are random and never reused, so responses can be cached forever.
const IMMUTABLE = 'public, max-age=31536000, immutable';

/** Serves images uploaded from the admin panel. */
export async function GET(_req: Request, { params }: { params: { name: string } }) {
  const match = MEDIA_NAME_RE.exec(params.name);
  if (!match) return new Response('Not found', { status: 404 });

  const found = await locateMedia(params.name);
  if (!found) return new Response('Not found', { status: 404 });

  if ('url' in found) {
    // Stored in Supabase: send the browser straight to the public file.
    return new Response(null, { status: 308, headers: { Location: found.url, 'Cache-Control': IMMUTABLE } });
  }
  return new Response(new Uint8Array(found.data), {
    headers: {
      'Content-Type': MEDIA_TYPES[match[1]],
      'Cache-Control': IMMUTABLE,
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
