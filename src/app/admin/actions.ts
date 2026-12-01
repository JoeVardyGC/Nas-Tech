'use server';

import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import {
  ADMIN_COOKIE,
  SESSION_MAX_AGE_SECONDS,
  checkPassword,
  createSessionToken,
  isAdminConfigured,
} from '@/lib/auth';
import { requireAdmin } from '@/lib/adminSession';
import * as store from '@/lib/catalog/store';
import { FieldErrors, slugify, validateGame, validateProduct } from '@/lib/catalog/validate';

export type SaveResult = { ok: true; id: string } | { ok: false; errors: FieldErrors };

/* --------------------------------- Auth --------------------------------- */

const attempts = new Map<string, { count: number; resetAt: number }>();
const MAX_ATTEMPTS = 8;
const WINDOW_MS = 15 * 60 * 1000;

function clientIp(): string {
  const h = headers();
  return h.get('x-forwarded-for')?.split(',')[0].trim() || h.get('x-real-ip') || 'local';
}

function safeNext(next: string | undefined): string {
  return next && /^\/admin(\/[A-Za-z0-9/_-]*)?$/.test(next) ? next : '/admin';
}

export async function login(password: string, next?: string): Promise<{ error: string }> {
  if (!isAdminConfigured()) {
    return { error: 'Admin is not set up yet. Add ADMIN_PASSWORD and ADMIN_SESSION_SECRET to .env.local.' };
  }

  const ip = clientIp();
  const now = Date.now();
  const entry = attempts.get(ip);
  if (entry && entry.resetAt > now && entry.count >= MAX_ATTEMPTS) {
    const mins = Math.ceil((entry.resetAt - now) / 60000);
    return { error: `Too many attempts. Try again in ${mins} minute${mins === 1 ? '' : 's'}.` };
  }

  if (typeof password !== 'string' || !(await checkPassword(password))) {
    const fresh = !entry || entry.resetAt <= now;
    attempts.set(ip, { count: fresh ? 1 : entry!.count + 1, resetAt: fresh ? now + WINDOW_MS : entry!.resetAt });
    return { error: 'Wrong password.' };
  }

  attempts.delete(ip);
  cookies().set(ADMIN_COOKIE, await createSessionToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
  redirect(safeNext(next));
}

export async function logout(): Promise<void> {
  cookies().delete(ADMIN_COOKIE);
  redirect('/admin/login');
}

/* ------------------------------- Helpers -------------------------------- */

function refreshSite() {
  revalidatePath('/', 'layout');
}

function failure(err: unknown): SaveResult {
  if (err instanceof store.CatalogError) return { ok: false, errors: { _form: err.message } };
  console.error(err);
  return { ok: false, errors: { _form: 'Could not save. Check the server log and try again.' } };
}

/* ------------------------------- Products ------------------------------- */

export async function saveProduct(raw: Record<string, unknown>, mode: 'create' | 'update'): Promise<SaveResult> {
  await requireAdmin();
  const input = { ...raw };
  if (mode === 'create') {
    const base = `prod-${slugify(String(input.name ?? ''))}`;
    input.id = base.length > 5 ? await store.uniqueId('product', base) : '';
  }
  const result = validateProduct(input);
  if (!result.ok) return result;
  try {
    if (mode === 'create') await store.createProduct(result.value);
    else await store.updateProduct(result.value);
  } catch (err) {
    return failure(err);
  }
  refreshSite();
  return { ok: true, id: result.value.id };
}

export async function removeProduct(id: string): Promise<void> {
  await requireAdmin();
  await store.deleteProduct(id);
  refreshSite();
}

export async function changeStock(id: string, stockCount: number): Promise<{ stockCount: number } | { error: string }> {
  await requireAdmin();
  if (!Number.isFinite(stockCount)) return { error: 'Invalid stock number.' };
  try {
    const p = await store.setProductStock(id, stockCount);
    refreshSite();
    return { stockCount: p.stockCount };
  } catch (err) {
    return { error: err instanceof store.CatalogError ? err.message : 'Could not update stock.' };
  }
}

/* --------------------------------- Games -------------------------------- */

export async function saveGame(raw: Record<string, unknown>, mode: 'create' | 'update'): Promise<SaveResult> {
  await requireAdmin();
  const input = { ...raw };
  if (mode === 'create') {
    const base = `game-${slugify(String(input.title ?? ''))}`;
    input.id = base.length > 5 ? await store.uniqueId('game', base) : '';
  }
  const result = validateGame(input);
  if (!result.ok) return result;
  try {
    if (mode === 'create') await store.createGame(result.value);
    else await store.updateGame(result.value);
  } catch (err) {
    return failure(err);
  }
  refreshSite();
  return { ok: true, id: result.value.id };
}

export async function removeGame(id: string): Promise<void> {
  await requireAdmin();
  await store.deleteGame(id);
  refreshSite();
}
