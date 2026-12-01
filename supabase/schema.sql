-- Nas Tech catalog schema. Safe to run more than once.
-- Applied by `npm run db:setup` (scripts/db-setup.mjs).

create table if not exists public.products (
  id                 text primary key,
  position           integer      not null default 0,  -- display order, lowest first
  name               text         not null,
  category           text         not null check (category in ('consoles', 'laptops', 'discs', 'parts_accessories')),
  brand              text         not null default '',
  condition          text         not null,
  price_ghs          numeric(12,2) not null check (price_ghs >= 0),
  original_price_ghs numeric(12,2) check (original_price_ghs >= 0),
  rating             numeric(3,1) not null default 0,
  reviews_count      integer      not null default 0,
  stock_count        integer      not null default 0 check (stock_count >= 0),
  in_stock           boolean      generated always as (stock_count > 0) stored,
  badge              text,
  swap_eligible      boolean      not null default false,
  image              text         not null default '',
  gallery            text[]       not null default '{}',
  specs              jsonb        not null default '{}',
  description        text         not null default '',
  kind               text,
  install_meta       jsonb,
  created_at         timestamptz  not null default now(),
  updated_at         timestamptz  not null default now()
);

create table if not exists public.games (
  id                  text primary key,
  position            integer      not null default 0,
  title               text         not null,
  platform_category   text         not null,
  platforms           text[]       not null default '{}',
  category            text         not null default '',
  install_price_ghs   numeric(12,2) not null check (install_price_ghs >= 0),
  original_price_ghs  numeric(12,2) check (original_price_ghs >= 0),
  size_gb             numeric(8,1) not null default 0,
  cover_image         text         not null default '',  -- empty = generated cover
  rating              numeric(3,1) not null default 0,
  badge               text,
  details             text         not null default '',
  system_requirements jsonb        not null default '{}',
  created_at          timestamptz  not null default now(),
  updated_at          timestamptz  not null default now()
);

create index if not exists products_position_idx on public.products (position);
create index if not exists games_position_idx on public.games (position);

create or replace function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists products_touch on public.products;
create trigger products_touch before update on public.products
  for each row execute function public.touch_updated_at();

drop trigger if exists games_touch on public.games;
create trigger games_touch before update on public.games
  for each row execute function public.touch_updated_at();

-- Only the site's server (secret key) may read or write. With RLS on and no
-- policies, the public anon key gets nothing.
alter table public.products enable row level security;
alter table public.games    enable row level security;

-- Table access for the server's secret key only. The public roles get none.
grant usage on schema public to service_role;
grant select, insert, update, delete on public.products, public.games to service_role;
revoke all on public.products, public.games from anon, authenticated;

-- Public bucket for admin-uploaded photos (5 MB, images only).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;
