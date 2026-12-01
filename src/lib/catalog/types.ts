import type { Product } from '@/types';
import type { InstallableGame } from '@/data/servicesData';

export interface Catalog {
  products: Product[];
  games: InstallableGame[];
  updatedAt: string;
}

/** Thrown for problems the admin should see (duplicate id, item gone). */
export class CatalogError extends Error {}

/** Everything the app needs from a storage backend. */
export interface CatalogBackend {
  getProducts(): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  getGames(): Promise<InstallableGame[]>;
  getGame(id: string): Promise<InstallableGame | undefined>;
  /** New items go to the front of the list. */
  createProduct(product: Product): Promise<void>;
  updateProduct(product: Product): Promise<void>;
  deleteProduct(id: string): Promise<void>;
  setProductStock(id: string, stockCount: number): Promise<Product>;
  createGame(game: InstallableGame): Promise<void>;
  updateGame(game: InstallableGame): Promise<void>;
  deleteGame(id: string): Promise<void>;
  idsInUse(kind: 'product' | 'game'): Promise<string[]>;
}
