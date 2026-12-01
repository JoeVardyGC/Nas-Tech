'use client';

import React, { useMemo, useState, useTransition } from 'react';
import Link from 'next/link';
import { Loader2, Minus, Pencil, Plus, Search } from 'lucide-react';
import type { Product } from '@/types';
import { changeStock } from '@/app/admin/actions';
import { PRODUCT_CATEGORIES } from '@/lib/catalog/validate';
import { ghs } from '@/lib/format';

function StockStepper({ product }: { product: Product }) {
  const [stock, setStock] = useState(product.stockCount);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const update = (next: number) => {
    if (next < 0) return;
    const previous = stock;
    setStock(next);
    setError(null);
    startTransition(async () => {
      const res = await changeStock(product.id, next);
      if ('error' in res) {
        setStock(previous);
        setError(res.error);
      } else {
        setStock(res.stockCount);
      }
    });
  };

  return (
    <div className="flex flex-col items-end">
      <div className="inline-flex items-center rounded-xl border border-slate-300 bg-white overflow-hidden">
        <button
          type="button"
          onClick={() => update(stock - 1)}
          disabled={stock <= 0}
          aria-label={`One less ${product.name}`}
          className="w-9 h-9 flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-40"
        >
          <Minus className="w-4 h-4" />
        </button>
        <span
          className={`w-10 text-center text-sm font-extrabold tabular-nums ${stock <= 0 ? 'text-rose-600' : 'text-slate-900'}`}
          aria-live="polite"
        >
          {pending ? <Loader2 className="w-3.5 h-3.5 animate-spin inline" /> : stock}
        </span>
        <button
          type="button"
          onClick={() => update(stock + 1)}
          aria-label={`One more ${product.name}`}
          className="w-9 h-9 flex items-center justify-center text-slate-600 hover:bg-slate-100"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
      {error && <span className="text-[11px] text-rose-600 mt-1">{error}</span>}
    </div>
  );
}

export default function ProductsTable({ products }: { products: Product[] }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('all');

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter(
      (p) =>
        (category === 'all' || p.category === category) &&
        (!q || p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q))
    );
  }, [products, query, category]);

  const label = (value: string) => PRODUCT_CATEGORIES.find((c) => c.value === value)?.label ?? value;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products…"
            aria-label="Search products"
            className="w-full h-10 pl-9 pr-3 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
        <div className="flex gap-1.5 overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
          {[{ value: 'all', label: 'All' }, ...PRODUCT_CATEGORIES].map((c) => (
            <button
              key={c.value}
              type="button"
              onClick={() => setCategory(c.value)}
              className={`shrink-0 h-10 px-3 rounded-xl text-xs font-bold border ${
                category === c.value ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
        {visible.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-slate-500">No products match.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {visible.map((p) => (
              <li key={p.id} className="flex items-center gap-3 px-3 sm:px-5 py-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.image} alt="" className="w-12 h-12 rounded-xl object-cover bg-slate-100 shrink-0" />
                <div className="flex-1 min-w-0">
                  <Link href={`/admin/products/${p.id}`} className="block text-sm font-bold text-slate-900 hover:text-blue-600 line-clamp-2 leading-snug">
                    {p.name}
                  </Link>
                  <p className="text-xs text-slate-500 truncate">
                    <span className="font-extrabold text-slate-900">{ghs(p.priceGHS)}</span>
                    <span className="hidden sm:inline"> · {label(p.category)} · {p.condition}</span>
                  </p>
                </div>
                <StockStepper product={p} />
                <Link
                  href={`/admin/products/${p.id}`}
                  aria-label={`Edit ${p.name}`}
                  className="w-9 h-9 shrink-0 rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                >
                  <Pencil className="w-4 h-4" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
      <p className="text-xs text-slate-500">
        Showing {visible.length} of {products.length}. Use − / + to update stock as you sell or restock; it saves straight away.
      </p>
    </div>
  );
}
