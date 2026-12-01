'use client';

import React, { createContext, useContext } from 'react';
import type { Product } from '@/types';
import type { InstallableGame } from '@/data/servicesData';

interface CatalogContextType {
  products: Product[];
  games: InstallableGame[];
}

const CatalogContext = createContext<CatalogContextType | undefined>(undefined);

/** Supplies the live catalog (loaded on the server per request) to client components. */
export function CatalogProvider({
  products,
  games,
  children,
}: CatalogContextType & { children: React.ReactNode }) {
  return <CatalogContext.Provider value={{ products, games }}>{children}</CatalogContext.Provider>;
}

export function useCatalog(): CatalogContextType {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error('useCatalog must be used inside <CatalogProvider>');
  return ctx;
}
