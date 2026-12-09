-- ============================================================
-- Showcase Gallery Image Management - Supabase Migration
-- Run this in Supabase SQL Editor AFTER 001_init.sql & 002_gallery.sql
-- ============================================================

-- ============================================================
-- STEP 1 -- Table
-- ============================================================

create table if not exists public.showcase_images (
  id uuid primary key default gen_random_uuid(),
  title text not null default '',
  category text not null default '',
  location text not null default '',
  image_url text not null default '',
  thumbnail_url text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_showcase_images_sort_order
  on public.showcase_images (sort_order, created_at);

-- ============================================================
-- STEP 2 -- Row Level Security
-- ============================================================

alter table public.showcase_images enable row level security;

drop policy if exists showcase_image_read on public.showcase_images;
drop policy if exists showcase_image_write on public.showcase_images;

create policy showcase_image_read
  on public.showcase_images for select using (true);
create policy showcase_image_write
  on public.showcase_images for all
  to authenticated using (true) with check (true);

-- ============================================================
-- STEP 3 -- Storage
-- Uploads reuse the existing 'project-images' bucket and its
-- policies created in 001_init.sql (files go under showcase/).
-- ============================================================

-- ============================================================
-- STEP 4 -- Seed fashion design dummy data
-- (mirrors SHOWCASE_RING in data/showcase.ts)
-- ============================================================


