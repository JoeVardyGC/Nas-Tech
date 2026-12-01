import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { getProduct } from '@/lib/catalog/store';
import ProductForm from '@/components/admin/ProductForm';

export default async function EditProductPage({ params }: { params: { id: string } }) {
  const product = await getProduct(params.id);
  if (!product) notFound();

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <Link href="/admin/products" className="inline-flex items-center gap-1 text-sm font-semibold text-slate-500 hover:text-slate-900">
          <ArrowLeft className="w-4 h-4" /> Products
        </Link>
        <div className="flex items-start justify-between gap-4 mt-2">
          <h1 className="text-2xl font-extrabold text-slate-950">Edit product</h1>
          <Link
            href={`/product/${product.id}`}
            target="_blank"
            className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:underline shrink-0 mt-1.5"
          >
            View on site <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
      <ProductForm product={product} />
    </div>
  );
}
