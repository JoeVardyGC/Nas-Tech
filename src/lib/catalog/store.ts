/**
 * Catalog storage (server-only).
 *
 * Today this is a JSON file on disk (`data/catalog.json`), seeded from the
 * original hard-coded lists in `src/data`. Every read/write in the app goes
 * through the functions exported here, so swapping this file for a Supabase
 * implementation later does not require touching the admin UI or the site.
 *
 * NOTE: a file store only works where the server has a writable disk
 * (local dev, `next start` on a VPS). Serverless hosts like Vercel need the
 * database backend instead.
 */
import { promises as fs } from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';
import { PRODUCTS } from '@/data/products';
import { INSTALLABLE_GAMES, InstallableGame, generatedGameCover } from '@/data/servicesData';
import type { Product } from '@/types';

export interface Catalog {
  products: Product[];
  games: InstallableGame[];
  updatedAt: string;
}

const DATA_DIR = process.env.NAS_DATA_DIR || path.join(process.cwd(), 'data');
const CATALOG_FILE = path.join(DATA_DIR, 'catalog.json');
export const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');

function seedCatalog(): Catalog {
  return {
    products: structuredClone(PRODUCTS),
    // Generated SVG covers are derived at read time, so store an empty cover instead.
    games: INSTALLABLE_GAMES.map((g) => ({
      ...structuredClone(g),
      coverImage: g.coverImage.startsWith('data:') ? '' : g.coverImage,
    })),
    updatedAt: new Date().toISOString(),
  };
}

async function writeCatalog(catalog: Catalog): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  // Write to a temp file then rename, so a crash never leaves a half-written catalog.
  const tmp = `${CATALOG_FILE}.${randomUUID()}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(catalog, null, 2), 'utf8');
  await fs.rename(tmp, CATALOG_FILE);
}

async function readCatalog(): Promise<Catalog> {
  try {
    return JSON.parse(await fs.readFile(CATALOG_FILE, 'utf8')) as Catalog;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code !== 'ENOENT') throw err;
    const seeded = seedCatalog();
    await writeCatalog(seeded).catch(() => {
      /* read-only disk: still serve the seed data */
    });
    return seeded;
  }
}

// Serialise writes so two quick admin edits can't overwrite each other.
let writeQueue: Promise<unknown> = Promise.resolve();

async function mutate<T>(fn: (catalog: Catalog) => T): Promise<T> {
  const run = writeQueue.then(async () => {
    const catalog = await readCatalog();
    const result = fn(catalog);
    catalog.updatedAt = new Date().toISOString();
    await writeCatalog(catalog);
    return result;
  });
  writeQueue = run.catch(() => undefined);
  return run;
}

export class CatalogError extends Error {}

/* ----------------------------- Public reads ----------------------------- */

/** Catalog as the storefront should see it (generated covers filled in). */
export async function getPublicCatalog(): Promise<Pick<Catalog, 'products' | 'games'>> {
  const { products, games } = await readCatalog();
  return {
    products,
    games: games.map((g) => ({ ...g, coverImage: g.coverImage || generatedGameCover(g) })),
  };
}

export async function getProducts(): Promise<Product[]> {
  return (await readCatalog()).products;
}

export async function getProduct(id: string): Promise<Product | undefined> {
  return (await readCatalog()).products.find((p) => p.id === id);
}

export async function getGames(): Promise<InstallableGame[]> {
  return (await readCatalog()).games;
}

export async function getGame(id: string): Promise<InstallableGame | undefined> {
  return (await readCatalog()).games.find((g) => g.id === id);
}

/* -------------------------------- Writes -------------------------------- */

export async function createProduct(product: Product): Promise<void> {
  await mutate((c) => {
    if (c.products.some((p) => p.id === product.id)) {
      throw new CatalogError(`A product with id "${product.id}" already exists.`);
    }
    c.products.unshift(product);
  });
}

export async function updateProduct(product: Product): Promise<void> {
  await mutate((c) => {
    const i = c.products.findIndex((p) => p.id === product.id);
    if (i === -1) throw new CatalogError('That product no longer exists.');
    c.products[i] = product;
  });
}

export async function deleteProduct(id: string): Promise<void> {
  await mutate((c) => {
    c.products = c.products.filter((p) => p.id !== id);
  });
}

export async function setProductStock(id: string, stockCount: number): Promise<Product> {
  return mutate((c) => {
    const p = c.products.find((x) => x.id === id);
    if (!p) throw new CatalogError('That product no longer exists.');
    p.stockCount = Math.max(0, Math.floor(stockCount));
    p.inStock = p.stockCount > 0;
    return p;
  });
}

export async function createGame(game: InstallableGame): Promise<void> {
  await mutate((c) => {
    if (c.games.some((g) => g.id === game.id)) {
      throw new CatalogError(`A game with id "${game.id}" already exists.`);
    }
    c.games.unshift(game);
  });
}

export async function updateGame(game: InstallableGame): Promise<void> {
  await mutate((c) => {
    const i = c.games.findIndex((g) => g.id === game.id);
    if (i === -1) throw new CatalogError('That game no longer exists.');
    c.games[i] = game;
  });
}

export async function deleteGame(id: string): Promise<void> {
  await mutate((c) => {
    c.games = c.games.filter((g) => g.id !== id);
  });
}

/** Returns `base`, or `base-2`, `base-3`… if taken. */
export async function uniqueId(kind: 'product' | 'game', base: string): Promise<string> {
  const c = await readCatalog();
  const taken = new Set((kind === 'product' ? c.products : c.games).map((x) => x.id));
  if (!taken.has(base)) return base;
  let n = 2;
  while (taken.has(`${base}-${n}`)) n++;
  return `${base}-${n}`;
}
