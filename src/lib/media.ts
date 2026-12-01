/**
 * Storage for admin-uploaded photos. Photos are always referenced on the site
 * as `/media/<uuid>.<ext>`; this module decides where the bytes live:
 * the Supabase `media` bucket when configured, else `data/uploads/` on disk.
 */
import 'server-only';
import { promises as fs } from 'fs';
import path from 'path';
import { isSupabaseConfigured, mediaPublicUrl, supabase, MEDIA_BUCKET } from '@/lib/supabase';
import { UPLOAD_DIR } from '@/lib/catalog/fileBackend';

export const MEDIA_NAME_RE = /^[0-9a-f-]{36}\.(jpg|png|webp)$/;
export const MEDIA_TYPES: Record<string, string> = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };

export async function saveMedia(name: string, data: Buffer, contentType: string): Promise<void> {
  if (isSupabaseConfigured()) {
    const { error } = await supabase()
      .storage.from(MEDIA_BUCKET)
      .upload(name, data, { contentType, cacheControl: '31536000', upsert: false });
    if (error) throw new Error(`Photo upload failed: ${error.message}`);
    return;
  }
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, name), data);
}

/** Where to fetch a stored photo: a public URL (Supabase) or file bytes (disk). */
export async function locateMedia(name: string): Promise<{ url: string } | { data: Buffer } | null> {
  if (isSupabaseConfigured()) return { url: mediaPublicUrl(name) };
  try {
    return { data: await fs.readFile(path.join(UPLOAD_DIR, name)) };
  } catch {
    return null;
  }
}
