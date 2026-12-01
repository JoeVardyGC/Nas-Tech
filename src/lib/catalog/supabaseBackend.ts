/**
 * Supabase (Postgres) catalog backend. Tables are defined in
 * `supabase/schema.sql`; columns are snake_case, the app uses camelCase.
 */
import type { PostgrestError } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import type { Product } from '@/types';
import type { InstallableGame, GamePlatformCategory } from '@/data/servicesData';
import { CatalogBackend, CatalogError } from './types';

/* ------------------------------ Row mapping ----------------------------- */

type Row = Record<string, unknown>;

const num = (v: unknown) => Number(v);
const optNum = (v: unknown) => (v === null || v === undefined ? undefined : Number(v));
const optStr = (v: unknown) => (v === null || v === undefined || v === '' ? undefined : String(v));

/** Drop undefined keys so objects match what the forms produce. */
function compact<T extends object>(o: T): T {
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as T;
}

export function productFromRow(r: Row): Product {
  return compact({
    id: r.id as string,
    name: r.name as string,
    category: r.category as Product['category'],
    brand: r.brand as string,
    condition: r.condition as Product['condition'],
    priceGHS: num(r.price_ghs),
    originalPriceGHS: optNum(r.original_price_ghs),
    rating: num(r.rating),
    reviewsCount: num(r.reviews_count),
    stockCount: num(r.stock_count),
    inStock: r.in_stock as boolean,
    badge: optStr(r.badge),
    swapEligible: r.swap_eligible as boolean,
    image: r.image as string,
    gallery: (r.gallery as string[]) ?? [],
    specs: (r.specs as Product['specs']) ?? {},
    description: r.description as string,
    kind: (r.kind as Product['kind']) ?? undefined,
    installMeta: (r.install_meta as Product['installMeta']) ?? undefined,
  });
}

/** Everything except id/position/in_stock (generated) and timestamps. */
export function productToRow(p: Product): Row {
  return {
    name: p.name,
    category: p.category,
    brand: p.brand ?? '',
    condition: p.condition,
    price_ghs: p.priceGHS,
    original_price_ghs: p.originalPriceGHS ?? null,
    rating: p.rating ?? 0,
    reviews_count: p.reviewsCount ?? 0,
    stock_count: Math.max(0, Math.floor(p.stockCount ?? 0)),
    badge: p.badge || null,
    swap_eligible: Boolean(p.swapEligible),
    image: p.image ?? '',
    gallery: p.gallery ?? [],
    specs: p.specs ?? {},
    description: p.description ?? '',
    kind: p.kind ?? null,
    install_meta: p.installMeta ?? null,
  };
}

export function gameFromRow(r: Row): InstallableGame {
  return compact({
    id: r.id as string,
    title: r.title as string,
    platformCategory: r.platform_category as GamePlatformCategory,
    platforms: (r.platforms as string[]) ?? [],
    category: r.category as string,
    installPriceGHS: num(r.install_price_ghs),
    originalPriceGHS: optNum(r.original_price_ghs),
    sizeGB: num(r.size_gb),
    coverImage: (r.cover_image as string) ?? '',
    rating: num(r.rating),
    badge: optStr(r.badge),
    details: r.details as string,
    systemRequirements: r.system_requirements as InstallableGame['systemRequirements'],
  });
}

export function gameToRow(g: InstallableGame): Row {
  return {
    title: g.title,
    platform_category: g.platformCategory,
    platforms: g.platforms ?? [],
    category: g.category ?? '',
    install_price_ghs: g.installPriceGHS,
    original_price_ghs: g.originalPriceGHS ?? null,
    size_gb: g.sizeGB ?? 0,
    cover_image: g.coverImage ?? '',
    rating: g.rating ?? 0,
    badge: g.badge || null,
    details: g.details ?? '',
    system_requirements: g.systemRequirements ?? {},
  };
}

/* -------------------------------- Helpers ------------------------------- */

function check(error: PostgrestError | null, what: string): void {
  if (error) throw new Error(`Database error while ${what}: ${error.message}`);
}

/** Position that puts a new row before every existing one. */
async function frontPosition(table: 'products' | 'games'): Promise<number> {
  const { data, error } = await supabase()
    .from(table)
    .select('position')
    .order('position', { ascending: true })
    .limit(1);
  check(error, `reading ${table}`);
  return data && data.length ? Number(data[0].position) - 1 : 0;
}

async function insert(table: 'products' | 'games', id: string, row: Row, label: string) {
  const position = await frontPosition(table);
  const { error } = await supabase().from(table).insert({ id, position, ...row });
  if (error?.code === '23505') throw new CatalogError(`A ${label} with id "${id}" already exists.`);
  check(error, `adding a ${label}`);
}

async function update(table: 'products' | 'games', id: string, row: Row, label: string) {
  const { data, error } = await supabase().from(table).update(row).eq('id', id).select('id');
  check(error, `saving a ${label}`);
  if (!data?.length) throw new CatalogError(`That ${label} no longer exists.`);
}

async function remove(table: 'products' | 'games', id: string, label: string) {
  const { error } = await supabase().from(table).delete().eq('id', id);
  check(error, `deleting a ${label}`);
}

/* -------------------------------- Backend ------------------------------- */

export const supabaseBackend: CatalogBackend = {
  async getProducts() {
    const { data, error } = await supabase().from('products').select('*').order('position');
    check(error, 'loading products');
    return (data ?? []).map(productFromRow);
  },
  async getProduct(id) {
    const { data, error } = await supabase().from('products').select('*').eq('id', id).maybeSingle();
    check(error, 'loading a product');
    return data ? productFromRow(data) : undefined;
  },
  async getGames() {
    const { data, error } = await supabase().from('games').select('*').order('position');
    check(error, 'loading games');
    return (data ?? []).map(gameFromRow);
  },
  async getGame(id) {
    const { data, error } = await supabase().from('games').select('*').eq('id', id).maybeSingle();
    check(error, 'loading a game');
    return data ? gameFromRow(data) : undefined;
  },

  createProduct: (p) => insert('products', p.id, productToRow(p), 'product'),
  updateProduct: (p) => update('products', p.id, productToRow(p), 'product'),
  deleteProduct: (id) => remove('products', id, 'product'),

  async setProductStock(id, stockCount) {
    // Single UPDATE, so two quick taps can't overwrite each other's read.
    const { data, error } = await supabase()
      .from('products')
      .update({ stock_count: stockCount })
      .eq('id', id)
      .select('*')
      .maybeSingle();
    check(error, 'updating stock');
    if (!data) throw new CatalogError('That product no longer exists.');
    return productFromRow(data);
  },

  createGame: (g) => insert('games', g.id, gameToRow(g), 'game'),
  updateGame: (g) => update('games', g.id, gameToRow(g), 'game'),
  deleteGame: (id) => remove('games', id, 'game'),

  async idsInUse(kind) {
    const { data, error } = await supabase().from(kind === 'product' ? 'products' : 'games').select('id');
    check(error, 'checking ids');
    return (data ?? []).map((r) => r.id as string);
  },
};
