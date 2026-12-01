/**
 * Catalog storage (server-only). Every read/write in the app goes through
 * the functions exported here.
 *
 * Backend: Supabase when SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY are set
 * (production), otherwise the JSON file in `data/` (local development).
 */
import 'server-only';
import { generatedGameCover, type InstallableGame } from '@/data/servicesData';
import type { Product } from '@/types';
import { isSupabaseConfigured } from '@/lib/supabase';
import { fileBackend } from './fileBackend';
import { supabaseBackend } from './supabaseBackend';
import type { CatalogBackend } from './types';

export { CatalogError } from './types';
export type { Catalog } from './types';

function backend(): CatalogBackend {
  return isSupabaseConfigured() ? supabaseBackend : fileBackend;
}

/* ----------------------------- Public reads ----------------------------- */

/** Catalog as the storefront should see it (generated covers filled in). */
export async function getPublicCatalog(): Promise<{ products: Product[]; games: InstallableGame[] }> {
  const [products, games] = await Promise.all([backend().getProducts(), backend().getGames()]);
  return {
    products,
    games: games.map((g) => ({ ...g, coverImage: g.coverImage || generatedGameCover(g) })),
  };
}

export const getProducts = () => backend().getProducts();
export const getProduct = (id: string) => backend().getProduct(id);
export const getGames = () => backend().getGames();
export const getGame = (id: string) => backend().getGame(id);

/* -------------------------------- Writes -------------------------------- */

export const createProduct = (p: Product) => backend().createProduct(p);
export const updateProduct = (p: Product) => backend().updateProduct(p);
export const deleteProduct = (id: string) => backend().deleteProduct(id);
export const setProductStock = (id: string, stockCount: number) =>
  backend().setProductStock(id, Math.max(0, Math.floor(stockCount)));

export const createGame = (g: InstallableGame) => backend().createGame(g);
export const updateGame = (g: InstallableGame) => backend().updateGame(g);
export const deleteGame = (id: string) => backend().deleteGame(id);

/** Returns `base`, or `base-2`, `base-3`… if taken. */
export async function uniqueId(kind: 'product' | 'game', base: string): Promise<string> {
  const taken = new Set(await backend().idsInUse(kind));
  if (!taken.has(base)) return base;
  let n = 2;
  while (taken.has(`${base}-${n}`)) n++;
  return `${base}-${n}`;
}
