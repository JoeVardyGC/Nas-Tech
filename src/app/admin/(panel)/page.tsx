import Link from 'next/link';
import { AlertTriangle, Gamepad2, Package, PackageX, Plus, Wallet } from 'lucide-react';
import { getGames, getProducts } from '@/lib/catalog/store';
import { ghs } from '@/lib/format';

const LOW_STOCK = 2;

export default async function AdminOverviewPage() {
  const [products, games] = await Promise.all([getProducts(), getGames()]);

  const soldOut = products.filter((p) => p.stockCount <= 0);
  const lowStock = products.filter((p) => p.stockCount > 0 && p.stockCount <= LOW_STOCK);
  const unitsInShop = products.reduce((sum, p) => sum + Math.max(0, p.stockCount), 0);
  const stockValue = products.reduce((sum, p) => sum + Math.max(0, p.stockCount) * p.priceGHS, 0);

  const stats = [
    { label: 'Products', value: products.length.toString(), sub: `${unitsInShop} units in shop`, icon: Package },
    { label: 'Stock value', value: ghs(stockValue), sub: 'at current prices', icon: Wallet },
    { label: 'Sold out', value: soldOut.length.toString(), sub: 'shown as “Sold out” on the site', icon: PackageX },
    { label: 'Games', value: games.length.toString(), sub: 'available to install', icon: Gamepad2 },
  ];

  const attention = [...soldOut, ...lowStock];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-950">Overview</h1>
          <p className="text-sm text-slate-500 mt-1">What&apos;s in the shop right now.</p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/admin/products/new"
            className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold"
          >
            <Plus className="w-4 h-4" /> Product
          </Link>
          <Link
            href="/admin/games/new"
            className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-900 text-sm font-bold"
          >
            <Plus className="w-4 h-4" /> Game
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {stats.map(({ label, value, sub, icon: Icon }) => (
          <div key={label} className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5">
            <div className="flex items-center gap-2 text-slate-500">
              <Icon className="w-4 h-4" />
              <span className="text-xs font-bold uppercase tracking-wider">{label}</span>
            </div>
            <p className="mt-2 text-xl sm:text-2xl font-extrabold text-slate-950 tabular-nums truncate">{value}</p>
            <p className="text-xs text-slate-500 mt-0.5">{sub}</p>
          </div>
        ))}
      </div>

      <section className="rounded-2xl bg-white border border-slate-200">
        <div className="flex items-center gap-2 px-5 py-4 border-b border-slate-100">
          <AlertTriangle className="w-4 h-4 text-amber-500" />
          <h2 className="font-extrabold text-slate-950">Needs restocking</h2>
          <span className="text-xs text-slate-500">(sold out or {LOW_STOCK} or fewer left)</span>
        </div>
        {attention.length === 0 ? (
          <p className="px-5 py-6 text-sm text-slate-500">Everything is well stocked.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {attention.map((p) => (
              <li key={p.id}>
                <Link href={`/admin/products/${p.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50">
                  <img src={p.image} alt="" className="w-10 h-10 rounded-lg object-cover bg-slate-100 shrink-0" />
                  <span className="flex-1 min-w-0 text-sm font-semibold text-slate-900 truncate">{p.name}</span>
                  <span
                    className={`shrink-0 text-xs font-bold px-2 py-1 rounded-lg ${
                      p.stockCount <= 0 ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-800'
                    }`}
                  >
                    {p.stockCount <= 0 ? 'Sold out' : `${p.stockCount} left`}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
