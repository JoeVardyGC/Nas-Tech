'use client';

import React, { useId, useRef, useState } from 'react';
import { ImagePlus, Loader2, Trash2, X } from 'lucide-react';

export const inputClass =
  'w-full h-10 px-3 rounded-xl border bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 disabled:bg-slate-50';

export function inputBorder(error?: string) {
  return error ? 'border-rose-400' : 'border-slate-300';
}

export function Field({
  label,
  error,
  hint,
  className = '',
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  className?: string;
  children: (id: string) => React.ReactNode;
}) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-xs font-bold text-slate-700 mb-1.5">
        {label}
      </label>
      {children(id)}
      {error ? (
        <p className="mt-1 text-xs font-semibold text-rose-600">{error}</p>
      ) : hint ? (
        <p className="mt-1 text-xs text-slate-500">{hint}</p>
      ) : null}
    </div>
  );
}

export function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-6">
      <h2 className="font-extrabold text-slate-950">{title}</h2>
      {description && <p className="text-xs text-slate-500 mt-0.5">{description}</p>}
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">{children}</div>
    </section>
  );
}

async function uploadFile(file: File): Promise<string> {
  const body = new FormData();
  body.append('file', file);
  const res = await fetch('/api/admin/upload', { method: 'POST', body });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || 'Upload failed.');
  return json.url as string;
}

/** Image path field with an upload button and preview. */
export function ImageInput({
  label,
  value,
  onChange,
  error,
  hint,
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  error?: string;
  hint?: string;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const onPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    setUploadError(null);
    try {
      onChange(await uploadFile(file));
    } catch (err) {
      setUploadError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Field label={label} error={uploadError ?? error} hint={hint} className="sm:col-span-2">
      {(id) => (
        <div className="flex gap-3 items-start">
          <div className="w-20 h-20 shrink-0 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center">
            {value ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={value} alt="" className="w-full h-full object-cover" />
            ) : (
              <ImagePlus className="w-6 h-6 text-slate-400" />
            )}
          </div>
          <div className="flex-1 min-w-0 space-y-2">
            <input
              id={id}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="/media/… or /assets/…"
              className={`${inputClass} ${inputBorder(error)}`}
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={busy}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-bold"
              >
                {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ImagePlus className="w-3.5 h-3.5" />}
                {busy ? 'Uploading…' : 'Upload photo'}
              </button>
              {value && (
                <button
                  type="button"
                  onClick={() => onChange('')}
                  className="inline-flex items-center gap-1 h-9 px-3 rounded-xl border border-slate-300 text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  <X className="w-3.5 h-3.5" /> Clear
                </button>
              )}
            </div>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={onPick} className="hidden" />
          </div>
        </div>
      )}
    </Field>
  );
}

/** A list of extra images (gallery). */
export function GalleryInput({
  value,
  onChange,
  error,
}: {
  value: string[];
  onChange: (urls: string[]) => void;
  error?: string;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const onPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (!files.length) return;
    setBusy(true);
    setUploadError(null);
    try {
      const urls: string[] = [];
      for (const f of files) urls.push(await uploadFile(f));
      onChange([...value, ...urls]);
    } catch (err) {
      setUploadError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Field
      label="Gallery"
      error={uploadError ?? error}
      hint="Extra photos shown on the product page. Leave empty to use the main image."
      className="sm:col-span-2"
    >
      {() => (
        <div className="flex flex-wrap gap-2">
          {value.map((url, i) => (
            <div key={`${url}-${i}`} className="relative w-20 h-20 rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt="" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => onChange(value.filter((_, j) => j !== i))}
                aria-label={`Remove gallery image ${i + 1}`}
                className="absolute top-1 right-1 w-6 h-6 rounded-lg bg-white/90 text-rose-600 flex items-center justify-center shadow"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={busy || value.length >= 12}
            className="w-20 h-20 rounded-xl border-2 border-dashed border-slate-300 text-slate-500 hover:border-blue-500 hover:text-blue-600 disabled:opacity-50 flex flex-col items-center justify-center gap-1 text-[11px] font-bold"
          >
            {busy ? <Loader2 className="w-5 h-5 animate-spin" /> : <ImagePlus className="w-5 h-5" />}
            {busy ? 'Uploading' : 'Add'}
          </button>
          <input
            ref={fileRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            onChange={onPick}
            className="hidden"
          />
        </div>
      )}
    </Field>
  );
}

export function FormActions({
  saving,
  onCancel,
  onDelete,
  deleting,
  formError,
}: {
  saving: boolean;
  onCancel: () => void;
  onDelete?: () => void;
  deleting?: boolean;
  formError?: string;
}) {
  return (
    <div className="sticky bottom-0 -mx-4 sm:mx-0 px-4 sm:px-0 py-3 bg-slate-50/95 backdrop-blur border-t border-slate-200 sm:border-0 sm:bg-transparent">
      {formError && <p className="mb-2 text-sm font-semibold text-rose-600">{formError}</p>}
      <div className="flex items-center gap-2">
        {onDelete && (
          <button
            type="button"
            onClick={onDelete}
            disabled={deleting || saving}
            className="inline-flex items-center gap-1.5 h-10 px-3 rounded-xl text-sm font-bold text-rose-600 hover:bg-rose-50 disabled:opacity-60"
          >
            {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
            Delete
          </button>
        )}
        <span className="flex-1" />
        <button
          type="button"
          onClick={onCancel}
          className="h-10 px-4 rounded-xl border border-slate-300 bg-white text-sm font-bold text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 h-10 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-bold"
        >
          {saving && <Loader2 className="w-4 h-4 animate-spin" />}
          Save
        </button>
      </div>
    </div>
  );
}
