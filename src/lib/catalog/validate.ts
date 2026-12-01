import type { Product, ProductCondition } from '@/types';
import type { GamePlatformCategory, InstallableGame } from '@/data/servicesData';

export const PRODUCT_CATEGORIES: { value: Product['category']; label: string }[] = [
  { value: 'consoles', label: 'Consoles' },
  { value: 'laptops', label: 'Laptops' },
  { value: 'discs', label: 'Game discs' },
  { value: 'parts_accessories', label: 'Parts & accessories' },
];

export const PRODUCT_CONDITIONS: ProductCondition[] = [
  'Brand New',
  'Foreign Used',
  'Pre-Owned (Refurbished)',
];

export const GAME_PLATFORM_CATEGORIES: GamePlatformCategory[] = [
  'PS Games',
  'Xbox Games',
  'PC Games',
  'Mobile Phone Games',
  'Console Classics',
];

export const SPEC_FIELDS: { key: keyof Product['specs']; label: string }[] = [
  { key: 'storage', label: 'Storage' },
  { key: 'ram', label: 'RAM' },
  { key: 'processor', label: 'Processor' },
  { key: 'gpu', label: 'GPU' },
  { key: 'display', label: 'Display' },
  { key: 'edition', label: 'Edition' },
  { key: 'compatibility', label: 'Compatibility' },
];

export type FieldErrors = Record<string, string>;
export type ValidationResult<T> = { ok: true; value: T } | { ok: false; errors: FieldErrors };

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

const ID_RE = /^[a-z0-9][a-z0-9-]{1,90}$/;

class Checker {
  errors: FieldErrors = {};
  constructor(private raw: Record<string, unknown>) {}

  private get(field: string): unknown {
    return field.split('.').reduce<unknown>(
      (obj, key) => (obj && typeof obj === 'object' ? (obj as Record<string, unknown>)[key] : undefined),
      this.raw
    );
  }

  str(field: string, label: string, opts: { required?: boolean; max?: number } = {}): string {
    const v = this.get(field);
    const s = typeof v === 'string' ? v.trim() : '';
    if (opts.required && !s) this.errors[field] = `${label} is required.`;
    else if (opts.max && s.length > opts.max) this.errors[field] = `${label} must be ${opts.max} characters or fewer.`;
    return s;
  }

  num(field: string, label: string, opts: { min?: number; max?: number; int?: boolean; optional?: boolean } = {}): number | undefined {
    const v = this.get(field);
    if (opts.optional && (v === '' || v === null || v === undefined)) return undefined;
    const n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' ? Number(v) : NaN;
    if (!Number.isFinite(n)) {
      this.errors[field] = `${label} must be a number.`;
      return undefined;
    }
    if (opts.int && !Number.isInteger(n)) this.errors[field] = `${label} must be a whole number.`;
    else if (opts.min !== undefined && n < opts.min) this.errors[field] = `${label} must be at least ${opts.min}.`;
    else if (opts.max !== undefined && n > opts.max) this.errors[field] = `${label} must be at most ${opts.max}.`;
    return n;
  }

  oneOf<T extends string>(field: string, label: string, allowed: readonly T[]): T {
    const v = this.get(field);
    if (typeof v !== 'string' || !allowed.includes(v as T)) {
      this.errors[field] = `Choose a ${label.toLowerCase()}.`;
      return allowed[0];
    }
    return v as T;
  }

  bool(field: string): boolean {
    return this.get(field) === true;
  }

  /** Images must be site-local paths (uploads or existing /assets). */
  image(field: string, label: string, required: boolean): string {
    const s = this.str(field, label, { required, max: 300 });
    if (s && (!s.startsWith('/') || s.startsWith('//') || /\s/.test(s))) {
      this.errors[field] = `${label} must be an uploaded image or a path starting with "/".`;
    }
    return s;
  }

  stringList(field: string, label: string, opts: { required?: boolean; max?: number } = {}): string[] {
    const v = this.get(field);
    const list = (Array.isArray(v) ? v : typeof v === 'string' ? v.split(',') : [])
      .map((x) => (typeof x === 'string' ? x.trim() : ''))
      .filter(Boolean);
    if (opts.required && list.length === 0) this.errors[field] = `Add at least one ${label.toLowerCase()}.`;
    if (opts.max && list.length > opts.max) this.errors[field] = `At most ${opts.max} ${label.toLowerCase()} allowed.`;
    return list;
  }

  id(field: string): string {
    const s = this.str(field, 'ID', { required: true });
    if (s && !ID_RE.test(s)) this.errors[field] = 'ID may only use lowercase letters, numbers and dashes.';
    return s;
  }
}

export function validateProduct(raw: unknown): ValidationResult<Product> {
  if (!raw || typeof raw !== 'object') return { ok: false, errors: { _form: 'Invalid data.' } };
  const c = new Checker(raw as Record<string, unknown>);

  const priceGHS = c.num('priceGHS', 'Price', { min: 0, max: 10_000_000 }) ?? 0;
  const originalPriceGHS = c.num('originalPriceGHS', 'Original price', { min: 0, max: 10_000_000, optional: true });
  if (originalPriceGHS !== undefined && originalPriceGHS <= priceGHS && !c.errors.priceGHS) {
    c.errors.originalPriceGHS = 'Original price should be higher than the price (or leave it empty).';
  }
  const stockCount = c.num('stockCount', 'Stock', { min: 0, max: 100_000, int: true }) ?? 0;

  const image = c.image('image', 'Main image', true);
  const gallery = c.stringList('gallery', 'Gallery images', { max: 12 });
  gallery.forEach((g, i) => {
    if (!g.startsWith('/') || g.startsWith('//')) c.errors.gallery = `Gallery image ${i + 1} must be a site path.`;
  });

  const specs: Product['specs'] = {};
  for (const { key, label } of SPEC_FIELDS) {
    const s = c.str(`specs.${key}`, label, { max: 160 });
    if (s) specs[key] = s;
  }

  const value: Product = {
    id: c.id('id'),
    name: c.str('name', 'Name', { required: true, max: 160 }),
    category: c.oneOf('category', 'Category', PRODUCT_CATEGORIES.map((x) => x.value)),
    brand: c.str('brand', 'Brand', { required: true, max: 60 }),
    condition: c.oneOf('condition', 'Condition', PRODUCT_CONDITIONS),
    priceGHS,
    originalPriceGHS,
    rating: c.num('rating', 'Rating', { min: 0, max: 5 }) ?? 0,
    reviewsCount: c.num('reviewsCount', 'Reviews', { min: 0, max: 1_000_000, int: true }) ?? 0,
    stockCount,
    inStock: stockCount > 0,
    badge: c.str('badge', 'Badge', { max: 30 }) || undefined,
    swapEligible: c.bool('swapEligible'),
    image,
    gallery: gallery.length ? gallery : image ? [image] : [],
    specs,
    description: c.str('description', 'Description', { required: true, max: 2000 }),
  };

  return Object.keys(c.errors).length ? { ok: false, errors: c.errors } : { ok: true, value };
}

export function validateGame(raw: unknown): ValidationResult<InstallableGame> {
  if (!raw || typeof raw !== 'object') return { ok: false, errors: { _form: 'Invalid data.' } };
  const c = new Checker(raw as Record<string, unknown>);

  const installPriceGHS = c.num('installPriceGHS', 'Install price', { min: 0, max: 100_000 }) ?? 0;
  const originalPriceGHS = c.num('originalPriceGHS', 'Original price', { min: 0, max: 100_000, optional: true });
  if (originalPriceGHS !== undefined && originalPriceGHS <= installPriceGHS && !c.errors.installPriceGHS) {
    c.errors.originalPriceGHS = 'Original price should be higher than the install price (or leave it empty).';
  }
  const additionalNotes = c.str('systemRequirements.additionalNotes', 'Notes', { max: 300 });

  const value: InstallableGame = {
    id: c.id('id'),
    title: c.str('title', 'Title', { required: true, max: 120 }),
    platformCategory: c.oneOf('platformCategory', 'Platform group', GAME_PLATFORM_CATEGORIES),
    platforms: c.stringList('platforms', 'Platform', { required: true, max: 10 }),
    category: c.str('category', 'Genre', { required: true, max: 40 }),
    installPriceGHS,
    originalPriceGHS,
    sizeGB: c.num('sizeGB', 'Size', { min: 0.1, max: 2000 }) ?? 0,
    coverImage: c.image('coverImage', 'Cover image', false),
    rating: c.num('rating', 'Rating', { min: 0, max: 5 }) ?? 0,
    badge: c.str('badge', 'Badge', { max: 30 }) || undefined,
    details: c.str('details', 'Description', { required: true, max: 2000 }),
    systemRequirements: {
      os: c.str('systemRequirements.os', 'OS / firmware', { required: true, max: 120 }),
      storage: c.str('systemRequirements.storage', 'Storage', { required: true, max: 120 }),
      ram: c.str('systemRequirements.ram', 'RAM', { required: true, max: 120 }),
      gpuOrProcessor: c.str('systemRequirements.gpuOrProcessor', 'GPU / CPU', { required: true, max: 160 }),
      ...(additionalNotes ? { additionalNotes } : {}),
    },
  };

  return Object.keys(c.errors).length ? { ok: false, errors: c.errors } : { ok: true, value };
}
