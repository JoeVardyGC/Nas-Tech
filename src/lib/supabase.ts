import 'server-only';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export const MEDIA_BUCKET = 'media';

export function isSupabaseConfigured(): boolean {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

let client: SupabaseClient | null = null;

/** Server-only client using the secret key (bypasses row-level security). */
export function supabase(): SupabaseClient {
  if (!client) {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) throw new Error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set.');
    client = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      // Never let Next.js cache catalog reads: prices and stock must be live.
      global: { fetch: (input, init) => fetch(input, { ...init, cache: 'no-store' }) },
    });
  }
  return client;
}

export function mediaPublicUrl(name: string): string {
  return `${process.env.SUPABASE_URL}/storage/v1/object/public/${MEDIA_BUCKET}/${name}`;
}
