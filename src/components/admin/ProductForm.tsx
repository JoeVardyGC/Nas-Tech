'use client';

import React, { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import type { Product } from '@/types';
import { removeProduct, saveProduct } from '@/app/admin/actions';
import { PRODUCT_CATEGORIES, PRODUCT_CONDITIONS, SPEC_FIELDS, FieldErrors } from '@/lib/catalog/validate';
import { Field, FormActions, GalleryInput, ImageInput, Section, inputBorder, inputClass } from './fields';

type FormState = {
  id: string;
  name: string;
  category: Product['category'];
  brand: string;
  condition: Product['condition'];
  priceGHS: string;
  originalPriceGHS: string;
  stockCount: string;
  rating: string;
  reviewsCount: string;
  badge: string;
  swapEligible: boolean;
  image: string;
  gallery: string[];
  specs: Record<string, string>;
  description: string;
};

function toForm(p?: Product): FormState {
  return {
    id: p?.id ?? '',
    name: p?.name ?? '',
    category: p?.category ?? 'consoles',
    brand: p?.brand ?? '',
    condition: p?.condition ?? 'Brand New',
    priceGHS: p ? String(p.priceGHS) : '',
    originalPriceGHS: p?.originalPriceGHS != null ? String(p.originalPriceGHS) : '',
    stockCount: p ? String(p.stockCount) : '1',
    rating: p ? String(p.rating) : '5',
    reviewsCount: p ? String(p.reviewsCount) : '0',
    badge: p?.badge ?? '',
    swapEligible: p?.swapEligible ?? false,
    image: p?.image ?? '',
    // Gallery identical to [image] is the default; show it as empty.
    gallery: p && !(p.gallery.length === 1 && p.gallery[0] === p.image) ? p.gallery : [],
    specs: Object.fromEntries(SPEC_FIELDS.map(({ key }) => [key, p?.specs[key] ?? ''])),
    description: p?.description ?? '',
  };
}

export default function ProductForm({ product }: { product?: Product }) {
  const router = useRouter();
  const mode = product ? 'update' : 'create';
  const [form, setForm] = useState<FormState>(() => toForm(product));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saving, startSaving] = useTransition();
  const [deleting, startDeleting] = useTransition();

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm((f) => ({ ...f, [key]: value }));
  const text = (key: keyof FormState) => ({
    value: form[key] as string,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      set(key, e.target.value as never),
  });

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startSaving(async () => {
      const res = await saveProduct({ ...form }, mode);
      if (!res.ok) {
        setErrors(res.errors);
        const first = document.querySelector('[data-has-error="true"]');
        first?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      router.push('/admin/products');
      router.refresh();
    });
  };

  const onDelete = () => {
    if (!product || !confirm(`Delete “${product.name}”? This can't be undone.`)) return;
    startDeleting(async () => {
      await removeProduct(product.id);
      router.push('/admin/products');
      router.refresh();
    });
  };

  const err = (k: string) => errors[k];
  const errAttr = (k: string) => ({ 'data-has-error': Boolean(errors[k]) });

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <Section title="Basics">
        <Field label="Product name" error={err('name')} className="sm:col-span-2">
          {(id) => <input id={id} {...text('name')} {...errAttr('name')} className={`${inputClass} ${inputBorder(err('name'))}`} placeholder="e.g. PlayStation 5 Slim 1TB Disc Edition" />}
        </Field>
        <Field label="Category" error={err('category')}>
          {(id) => (
            <select id={id} {...text('category')} className={`${inputClass} ${inputBorder(err('category'))}`}>
              {PRODUCT_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          )}
        </Field>
        <Field label="Brand" error={err('brand')}>
          {(id) => <input id={id} {...text('brand')} {...errAttr('brand')} className={`${inputClass} ${inputBorder(err('brand'))}`} placeholder="PlayStation, Xbox, HP…" />}
        </Field>
        <Field label="Condition" error={err('condition')}>
          {(id) => (
            <select id={id} {...text('condition')} className={`${inputClass} ${inputBorder(err('condition'))}`}>
              {PRODUCT_CONDITIONS.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          )}
        </Field>
        <Field label="Badge" error={err('badge')} hint="Optional label on the photo, e.g. Best Seller.">
          {(id) => <input id={id} {...text('badge')} className={`${inputClass} ${inputBorder(err('badge'))}`} />}
        </Field>
        <Field label="Description" error={err('description')} className="sm:col-span-2">
          {(id) => (
            <textarea
              id={id}
              rows={4}
              {...text('description')}
              {...errAttr('description')}
              className={`${inputClass} h-auto py-2.5 ${inputBorder(err('description'))}`}
            />
          )}
        </Field>
      </Section>

      <Section title="Price & stock" description="Products with 0 in stock show as “Sold out”.">
        <Field label="Price (GH₵)" error={err('priceGHS')}>
          {(id) => <input id={id} inputMode="decimal" {...text('priceGHS')} {...errAttr('priceGHS')} className={`${inputClass} ${inputBorder(err('priceGHS'))}`} />}
        </Field>
        <Field label="Original price (GH₵)" error={err('originalPriceGHS')} hint="Optional. Shown crossed out when higher than the price.">
          {(id) => <input id={id} inputMode="decimal" {...text('originalPriceGHS')} {...errAttr('originalPriceGHS')} className={`${inputClass} ${inputBorder(err('originalPriceGHS'))}`} />}
        </Field>
        <Field label="In stock (units)" error={err('stockCount')}>
          {(id) => <input id={id} inputMode="numeric" {...text('stockCount')} {...errAttr('stockCount')} className={`${inputClass} ${inputBorder(err('stockCount'))}`} />}
        </Field>
        <div className="flex items-end pb-2">
          <label className="inline-flex items-center gap-2.5 text-sm font-semibold text-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={form.swapEligible}
              onChange={(e) => set('swapEligible', e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
            />
            Eligible for swap / trade-in
          </label>
        </div>
        <Field label="Rating (0–5)" error={err('rating')}>
          {(id) => <input id={id} inputMode="decimal" {...text('rating')} className={`${inputClass} ${inputBorder(err('rating'))}`} />}
        </Field>
        <Field label="Number of reviews" error={err('reviewsCount')}>
          {(id) => <input id={id} inputMode="numeric" {...text('reviewsCount')} className={`${inputClass} ${inputBorder(err('reviewsCount'))}`} />}
        </Field>
      </Section>

      <Section title="Photos">
        <div className="sm:col-span-2" {...errAttr('image')}>
          <ImageInput label="Main image" value={form.image} onChange={(v) => set('image', v)} error={err('image')} hint="JPG, PNG or WebP, up to 5 MB." />
        </div>
        <GalleryInput value={form.gallery} onChange={(v) => set('gallery', v)} error={err('gallery')} />
      </Section>

      <Section title="Specs" description="Optional. Only filled-in specs are shown.">
        {SPEC_FIELDS.map(({ key, label }) => (
          <Field key={key} label={label} error={err(`specs.${key}`)}>
            {(id) => (
              <input
                id={id}
                value={form.specs[key]}
                onChange={(e) => set('specs', { ...form.specs, [key]: e.target.value })}
                className={`${inputClass} ${inputBorder(err(`specs.${key}`))}`}
              />
            )}
          </Field>
        ))}
      </Section>

      <FormActions
        saving={saving}
        deleting={deleting}
        onCancel={() => router.push('/admin/products')}
        onDelete={product ? onDelete : undefined}
        formError={errors._form ?? (Object.keys(errors).length ? 'Please fix the highlighted fields.' : undefined)}
      />
    </form>
  );
}
