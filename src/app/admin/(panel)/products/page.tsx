import Link from 'next/link';
import { Plus } from 'lucide-react';
import { getProducts } from '@/lib/catalog/store';
import ProductsTable from '@/components/admin/ProductsTable';

export default async function AdminProductsPage() {
  const products = await getProducts();
  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-950">Products</h1>
          <p className="text-sm text-slate-500 mt-1">Consoles, laptops, discs and accessories.</p>
        </div>
        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shrink-0"
        >
          <Plus className="w-4 h-4" /> New product
        </Link>
      </div>
      <ProductsTable products={products} />
    </div>
  );
}
