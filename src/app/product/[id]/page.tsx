import React from 'react';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { getProduct } from '@/lib/catalog/store';
import ProductDetailPage from '@/components/ProductDetailPage';

interface PageProps {
  params: {
    id: string;
  };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const product = await getProduct(params.id);
  if (!product) {
    return {
      title: 'Product Not Found | Nas Tech',
    };
  }

  return {
    title: `${product.name} | Nas Tech Ghana (Kumasi)`,
    description: `${product.description} Available now at Nas Tech Kumasi showroom in Sawaba near St. Patrick Hotel. GH₵ ${product.priceGHS}.`,
    openGraph: {
      title: `${product.name} | Nas Tech Ghana`,
      description: product.description,
      images: [product.image],
    },
  };
}

export default async function Page({ params }: PageProps) {
  const product = await getProduct(params.id);

  if (!product) {
    notFound();
  }

  return <ProductDetailPage product={product} />;
}
