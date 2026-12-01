'use client';

import React, { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import type { InstallableGame } from '@/data/servicesData';
import { removeGame, saveGame } from '@/app/admin/actions';
import { FieldErrors, GAME_PLATFORM_CATEGORIES } from '@/lib/catalog/validate';
import { Field, FormActions, ImageInput, Section, inputBorder, inputClass } from './fields';

type FormState = {
  id: string;
  title: string;
  platformCategory: InstallableGame['platformCategory'];
  platforms: string;
  category: string;
  installPriceGHS: string;
  originalPriceGHS: string;
  sizeGB: string;
  coverImage: string;
  rating: string;
  badge: string;
  details: string;
  os: string;
  storage: string;
  ram: string;
  gpuOrProcessor: string;
  additionalNotes: string;
};

function toForm(g?: InstallableGame): FormState {
  return {
    id: g?.id ?? '',
    title: g?.title ?? '',
    platformCategory: g?.platformCategory ?? 'PS Games',
    platforms: g?.platforms.join(', ') ?? '',
    category: g?.category ?? '',
    installPriceGHS: g ? String(g.installPriceGHS) : '',
    originalPriceGHS: g?.originalPriceGHS != null ? String(g.originalPriceGHS) : '',
    sizeGB: g ? String(g.sizeGB) : '',
    coverImage: g?.coverImage ?? '',
    rating: g ? String(g.rating) : '5',
    badge: g?.badge ?? '',
    details: g?.details ?? '',
    os: g?.systemRequirements.os ?? '',
    storage: g?.systemRequirements.storage ?? '',
    ram: g?.systemRequirements.ram ?? '',
    gpuOrProcessor: g?.systemRequirements.gpuOrProcessor ?? '',
    additionalNotes: g?.systemRequirements.additionalNotes ?? '',
  };
}

const REQ_KEYS = ['os', 'storage', 'ram', 'gpuOrProcessor', 'additionalNotes'] as const;

export default function GameForm({ game }: { game?: InstallableGame }) {
  const router = useRouter();
  const mode = game ? 'update' : 'create';
  const [form, setForm] = useState<FormState>(() => toForm(game));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saving, startSaving] = useTransition();
  const [deleting, startDeleting] = useTransition();

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm((f) => ({ ...f, [key]: value }));
  const text = (key: keyof FormState) => ({
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      set(key, e.target.value as never),
  });
  // Requirement errors come back keyed as "systemRequirements.<field>".
  const err = (k: string) => errors[(REQ_KEYS as readonly string[]).includes(k) ? `systemRequirements.${k}` : k];

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const { os, storage, ram, gpuOrProcessor, additionalNotes, ...rest } = form;
    startSaving(async () => {
      const res = await saveGame(
        { ...rest, systemRequirements: { os, storage, ram, gpuOrProcessor, additionalNotes } },
        mode
      );
      if (!res.ok) {
        setErrors(res.errors);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      router.push('/admin/games');
      router.refresh();
    });
  };

  const onDelete = () => {
    if (!game || !confirm(`Delete “${game.title}”? This can't be undone.`)) return;
    startDeleting(async () => {
      await removeGame(game.id);
      router.push('/admin/games');
      router.refresh();
    });
  };

  const input = (key: keyof FormState, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (id: string) => (
    <input id={id} {...text(key)} {...extra} className={`${inputClass} ${inputBorder(err(key))}`} />
  );

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <Section title="Game">
        <Field label="Title" error={err('title')} className="sm:col-span-2">
          {input('title', { placeholder: 'e.g. EA Sports FC 25' })}
        </Field>
        <Field label="Platform group" error={err('platformCategory')}>
          {(id) => (
            <select id={id} {...text('platformCategory')} className={`${inputClass} ${inputBorder(err('platformCategory'))}`}>
              {GAME_PLATFORM_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          )}
        </Field>
        <Field label="Platforms" error={err('platforms')} hint="Separate with commas, e.g. PS5, PS4">
          {input('platforms')}
        </Field>
        <Field label="Genre" error={err('category')}>
          {input('category', { placeholder: 'Action, Sports, Racing…' })}
        </Field>
        <Field label="Badge" error={err('badge')} hint="Optional, e.g. Hot Weekly Pick.">
          {input('badge')}
        </Field>
        <Field label="Description" error={err('details')} className="sm:col-span-2">
          {(id) => (
            <textarea id={id} rows={4} {...text('details')} className={`${inputClass} h-auto py-2.5 ${inputBorder(err('details'))}`} />
          )}
        </Field>
      </Section>

      <Section title="Price & size">
        <Field label="Install price (GH₵)" error={err('installPriceGHS')}>
          {input('installPriceGHS', { inputMode: 'decimal' })}
        </Field>
        <Field label="Original price (GH₵)" error={err('originalPriceGHS')} hint="Optional. Shown crossed out.">
          {input('originalPriceGHS', { inputMode: 'decimal' })}
        </Field>
        <Field label="Download size (GB)" error={err('sizeGB')}>
          {input('sizeGB', { inputMode: 'decimal' })}
        </Field>
        <Field label="Rating (0–5)" error={err('rating')}>
          {input('rating', { inputMode: 'decimal' })}
        </Field>
      </Section>

      <Section title="Cover">
        <ImageInput
          label="Cover image"
          value={form.coverImage}
          onChange={(v) => set('coverImage', v)}
          error={err('coverImage')}
          hint="Optional. Without one, the site draws a coloured cover with the title."
        />
      </Section>

      <Section title="System requirements">
        <Field label="OS / firmware" error={err('os')}>{input('os')}</Field>
        <Field label="Storage" error={err('storage')}>{input('storage')}</Field>
        <Field label="RAM" error={err('ram')}>{input('ram')}</Field>
        <Field label="GPU / CPU" error={err('gpuOrProcessor')}>{input('gpuOrProcessor')}</Field>
        <Field label="Notes" error={err('additionalNotes')} hint="Optional." className="sm:col-span-2">
          {input('additionalNotes')}
        </Field>
      </Section>

      <FormActions
        saving={saving}
        deleting={deleting}
        onCancel={() => router.push('/admin/games')}
        onDelete={game ? onDelete : undefined}
        formError={errors._form ?? (Object.keys(errors).length ? 'Please fix the highlighted fields.' : undefined)}
      />
    </form>
  );
}
