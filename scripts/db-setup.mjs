#!/usr/bin/env node
/**
 * One-time Supabase setup:  npm run db:setup
 *
 *  1. Applies supabase/schema.sql (tables, security, `media` photo bucket).
 *  2. With `--seed` only: copies data/catalog.json into the tables, and only
 *     if they are empty. `--reseed` deletes everything first, then copies.
 *     Without either flag no data is touched, so it is always safe to re-run.
 *  3. Uploads any photos in data/uploads/ to the bucket.
 *
 * Reads SUPABASE_DB_URL, SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY from .env.local.
 */
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import pg from 'pg';
import { createClient } from '@supabase/supabase-js';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const reseed = process.argv.includes('--reseed');
const seed = reseed || process.argv.includes('--seed');

for (const k of ['SUPABASE_DB_URL', 'SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY']) {
  if (!process.env[k]) {
    console.error(`Missing ${k}. Add it to .env.local (see README).`);
    process.exit(1);
  }
}

const productRow = (p, position) => ({
  id: p.id,
  position,
  name: p.name,
  category: p.category,
  brand: p.brand ?? '',
  condition: p.condition,
  price_ghs: p.priceGHS,
  original_price_ghs: p.originalPriceGHS ?? null,
  rating: p.rating ?? 0,
  reviews_count: p.reviewsCount ?? 0,
  stock_count: Math.max(0, Math.floor(p.stockCount ?? 0)),
  badge: p.badge || null,
  swap_eligible: Boolean(p.swapEligible),
  image: p.image ?? '',
  gallery: p.gallery ?? [],
  specs: JSON.stringify(p.specs ?? {}),
  description: p.description ?? '',
  kind: p.kind ?? null,
  install_meta: p.installMeta ? JSON.stringify(p.installMeta) : null,
});

const gameRow = (g, position) => ({
  id: g.id,
  position,
  title: g.title,
  platform_category: g.platformCategory,
  platforms: g.platforms ?? [],
  category: g.category ?? '',
  install_price_ghs: g.installPriceGHS,
  original_price_ghs: g.originalPriceGHS ?? null,
  size_gb: g.sizeGB ?? 0,
  cover_image: g.coverImage?.startsWith('data:') ? '' : (g.coverImage ?? ''),
  rating: g.rating ?? 0,
  badge: g.badge || null,
  details: g.details ?? '',
  system_requirements: JSON.stringify(g.systemRequirements ?? {}),
});

async function insertRows(db, table, rows) {
  for (const row of rows) {
    const cols = Object.keys(row);
    const sql = `insert into public.${table} (${cols.join(', ')}) values (${cols.map((_, i) => `$${i + 1}`).join(', ')})`;
    await db.query(sql, Object.values(row));
  }
}

const db = new pg.Client({ connectionString: process.env.SUPABASE_DB_URL, ssl: { rejectUnauthorized: false } });
await db.connect();

try {
  console.log('Applying schema…');
  await db.query(await readFile(path.join(root, 'supabase/schema.sql'), 'utf8'));

  const catalog = JSON.parse(await readFile(path.join(root, 'data/catalog.json'), 'utf8'));
  const { rows: [{ n }] } = await db.query(
    'select (select count(*) from public.products) + (select count(*) from public.games) as n',
  );

  if (!seed) {
    console.log(`Schema up to date. Tables hold ${n} rows; data not touched (use --seed to copy data/catalog.json).`);
  } else if (Number(n) > 0 && !reseed) {
    console.log(`Tables already have ${n} rows; not copying data (use --reseed to replace).`);
  } else {
    await db.query('begin');
    await db.query('delete from public.products; delete from public.games;');
    await insertRows(db, 'products', catalog.products.map(productRow));
    await insertRows(db, 'games', catalog.games.map(gameRow));
    await db.query('commit');
    console.log(`Copied ${catalog.products.length} products and ${catalog.games.length} games.`);
  }
} catch (err) {
  await db.query('rollback').catch(() => {});
  throw err;
} finally {
  await db.end();
}

// Photos uploaded while running on the local file store.
const uploadsDir = path.join(root, 'data/uploads');
const files = (await readdir(uploadsDir).catch(() => [])).filter((f) => /^[0-9a-f-]{36}\.(jpg|png|webp)$/.test(f));
if (files.length) {
  const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false },
  });
  const types = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };
  let uploaded = 0;
  for (const f of files) {
    const { error } = await sb.storage.from('media').upload(f, await readFile(path.join(uploadsDir, f)), {
      contentType: types[f.split('.').pop()],
      cacheControl: '31536000',
      upsert: true,
    });
    if (error) console.warn(`  ${f}: ${error.message}`);
    else uploaded++;
  }
  console.log(`Uploaded ${uploaded}/${files.length} photos.`);
}

console.log('Done.');
