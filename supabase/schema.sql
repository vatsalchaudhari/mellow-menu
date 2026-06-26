-- ============================================================================
-- Mellow Menu — Supabase Database Schema (reference copy)
--
-- Canonical migration for GitHub/Supabase integration:
--   supabase/migrations/20250626000000_initial_schema.sql
--
-- You can also run this file manually in the Supabase SQL Editor.
-- ============================================================================

-- Extensions
create extension if not exists "uuid-ossp";
create extension if not exists "pg_trgm"; -- for fast ILIKE / text search

-- ─── Restaurants ─────────────────────────────────────────────────────────────
-- Merged table: Google Places discovery data + our curated content.
-- Linked by place_id (Google Place ID).

create table if not exists restaurants (
  id                    uuid primary key default uuid_generate_v4(),
  place_id              text unique not null,        -- Google Place ID
  name                  text not null,
  address               text not null,
  lat                   float8 not null,
  lng                   float8 not null,
  cuisine_type          text not null default 'Restaurant',
  google_rating         float4,
  user_ratings_total    int,
  price_level           smallint check (price_level between 1 and 4),
  photo_reference       text,                        -- Google Places photo ref
  plant_friendly_rating text not null default 'limited_options'
                          check (plant_friendly_rating in (
                            'fully_vegan',
                            'vegan_menu',
                            'modifiable_options',
                            'limited_options'
                          )),
  has_modifications     boolean not null default false,
  is_operational        boolean not null default true,
  last_verified_at      date,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

-- Geospatial index for "near me" queries (requires PostGIS if using geography type,
-- but for MVP a simple btree on lat/lng is sufficient with bounding box queries)
create index if not exists idx_restaurants_lat_lng on restaurants (lat, lng);
create index if not exists idx_restaurants_name_trgm on restaurants using gin (name gin_trgm_ops);
create index if not exists idx_restaurants_operational on restaurants (is_operational) where is_operational = true;
create index if not exists idx_restaurants_has_mods on restaurants (has_modifications) where has_modifications = true;

-- ─── Menu Items ───────────────────────────────────────────────────────────────

create table if not exists menu_items (
  id                uuid primary key default uuid_generate_v4(),
  restaurant_id     uuid not null references restaurants (id) on delete cascade,
  name              text not null,
  description       text not null default '',
  price             numeric(8, 2),
  section           text not null default 'Main',
  dietary_tags      text[] not null default '{}',
  is_available      boolean not null default true,
  last_verified_at  date,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

-- Constraint: dietary_tags must only contain known values
-- (Postgres doesn't support array element check constraints natively without a function)
create or replace function check_dietary_tags(tags text[]) returns boolean as $$
  select not exists (
    select 1 from unnest(tags) t
    where t not in ('VEGAN','VEGETARIAN','VEGAN_MODIFIABLE','VEGETARIAN_MODIFIABLE','NONE')
  );
$$ language sql immutable;

alter table menu_items
  drop constraint if exists menu_items_dietary_tags_check;
alter table menu_items
  add constraint menu_items_dietary_tags_check
  check (check_dietary_tags(dietary_tags));

create index if not exists idx_menu_items_restaurant on menu_items (restaurant_id);
create index if not exists idx_menu_items_tags on menu_items using gin (dietary_tags);
create index if not exists idx_menu_items_available on menu_items (is_available) where is_available = true;

-- ─── Modifications ────────────────────────────────────────────────────────────

create table if not exists modifications (
  id            uuid primary key default uuid_generate_v4(),
  menu_item_id  uuid not null references menu_items (id) on delete cascade,
  instructions  text not null,
  omit          text[] not null default '{}',
  substitute    text[] not null default '{}',
  confidence    text not null default 'suggested'
                  check (confidence in ('confirmed', 'suggested')),
  source        text not null default 'ai_generated'
                  check (source in ('curator', 'ai_generated')),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists idx_modifications_menu_item on modifications (menu_item_id);

-- ─── Restaurant Requests (from "Request this restaurant" CTA) ────────────────

create table if not exists restaurant_requests (
  id          uuid primary key default uuid_generate_v4(),
  place_id    text,               -- populated if user found it in Google Places
  name        text not null,
  address     text,
  notes       text,
  device_id   text,               -- anonymous device ID for dedup
  created_at  timestamptz not null default now()
);

-- ─── Auto-update updated_at ───────────────────────────────────────────────────

create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create or replace trigger trg_restaurants_updated_at
  before update on restaurants
  for each row execute function set_updated_at();

create or replace trigger trg_menu_items_updated_at
  before update on menu_items
  for each row execute function set_updated_at();

create or replace trigger trg_modifications_updated_at
  before update on modifications
  for each row execute function set_updated_at();

-- ─── Auto-update has_modifications flag on restaurants ───────────────────────
-- When a modification is inserted/deleted, keep restaurants.has_modifications in sync.

create or replace function sync_has_modifications()
returns trigger as $$
declare
  v_restaurant_id uuid;
begin
  -- Get the restaurant_id from the affected menu item
  select restaurant_id into v_restaurant_id
  from menu_items
  where id = coalesce(new.menu_item_id, old.menu_item_id);

  -- Recompute has_modifications for that restaurant
  update restaurants
  set has_modifications = exists (
    select 1
    from menu_items mi
    join modifications m on m.menu_item_id = mi.id
    where mi.restaurant_id = v_restaurant_id
  )
  where id = v_restaurant_id;

  return null;
end;
$$ language plpgsql;

create or replace trigger trg_sync_has_modifications
  after insert or delete on modifications
  for each row execute function sync_has_modifications();

-- ─── Row Level Security ───────────────────────────────────────────────────────
-- Public read access. No writes from the client (all writes go through the
-- Supabase dashboard or a future admin API).

alter table restaurants enable row level security;
alter table menu_items enable row level security;
alter table modifications enable row level security;
alter table restaurant_requests enable row level security;

-- Anyone can read restaurants, menu items, and modifications
create policy "public_read_restaurants" on restaurants
  for select using (true);

create policy "public_read_menu_items" on menu_items
  for select using (true);

create policy "public_read_modifications" on modifications
  for select using (true);

-- Anyone can insert a restaurant request (no auth needed)
create policy "public_insert_requests" on restaurant_requests
  for insert with check (true);

-- ─── Seed data: SF bounding box convenience view ─────────────────────────────

create or replace view sf_restaurants as
  select *
  from restaurants
  where
    is_operational = true
    and lat between 37.6398 and 37.8324
    and lng between -122.5278 and -122.3272;

comment on view sf_restaurants is 'All operational restaurants within the SF bounding box';
