import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import ProductForm from '@/components/admin/ProductForm';

export default function NewProductPage() {
  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <Link href="/admin/products" className="inline-flex items-center gap-1 text-sm font-semibold text-slate-500 hover:text-slate-900">
          <ArrowLeft className="w-4 h-4" /> Products
        </Link>
        <h1 className="text-2xl font-extrabold text-slate-950 mt-2">New product</h1>
      </div>
      <ProductForm />
    </div>
  );
}
