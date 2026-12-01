/**
 * JSON-file catalog backend: `data/catalog.json`, seeded from the original
 * hard-coded lists in `src/data`. Used when Supabase is not configured
 * (local development). Needs a writable disk, so it won't work on Vercel.
 */
import { promises as fs } from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';
import { PRODUCTS } from '@/data/products';
import { INSTALLABLE_GAMES, InstallableGame } from '@/data/servicesData';
import type { Product } from '@/types';
import { Catalog, CatalogBackend, CatalogError } from './types';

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

export const fileBackend: CatalogBackend = {
  getProducts: async () => (await readCatalog()).products,
  getProduct: async (id) => (await readCatalog()).products.find((p) => p.id === id),
  getGames: async () => (await readCatalog()).games,
  getGame: async (id) => (await readCatalog()).games.find((g) => g.id === id),

  createProduct: (product) =>
    mutate((c) => {
      if (c.products.some((p) => p.id === product.id)) {
        throw new CatalogError(`A product with id "${product.id}" already exists.`);
      }
      c.products.unshift(product);
    }),
  updateProduct: (product) =>
    mutate((c) => {
      const i = c.products.findIndex((p) => p.id === product.id);
      if (i === -1) throw new CatalogError('That product no longer exists.');
      c.products[i] = product;
    }),
  deleteProduct: (id) =>
    mutate((c) => {
      c.products = c.products.filter((p) => p.id !== id);
    }),
  setProductStock: (id, stockCount) =>
    mutate((c) => {
      const p = c.products.find((x) => x.id === id);
      if (!p) throw new CatalogError('That product no longer exists.');
      p.stockCount = stockCount;
      p.inStock = stockCount > 0;
      return p;
    }),

  createGame: (game) =>
    mutate((c) => {
      if (c.games.some((g) => g.id === game.id)) {
        throw new CatalogError(`A game with id "${game.id}" already exists.`);
      }
      c.games.unshift(game);
    }),
  updateGame: (game) =>
    mutate((c) => {
      const i = c.games.findIndex((g) => g.id === game.id);
      if (i === -1) throw new CatalogError('That game no longer exists.');
      c.games[i] = game;
    }),
  deleteGame: (id) =>
    mutate((c) => {
      c.games = c.games.filter((g) => g.id !== id);
    }),

  idsInUse: async (kind) => {
    const c = await readCatalog();
    return (kind === 'product' ? c.products : c.games).map((x) => x.id);
  },
};
