-- ============================================================
-- Runway Showcase (home page) - Supabase Migration
-- Each look = 1 big display image + 3 detail pieces for the right column.
-- Run in Supabase SQL Editor. Safe to re-run.
-- ============================================================

create table if not exists public.runway_looks (
  id uuid primary key default gen_random_uuid(),
  title text not null default '',
  main_image_url text not null default '',
  piece1_url text not null default '',
  piece1_name text not null default '',
  piece1_price text not null default '',
  piece2_url text not null default '',
  piece2_name text not null default '',
  piece2_price text not null default '',
  piece3_url text not null default '',
  piece3_name text not null default '',
  piece3_price text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_runway_looks_sort_order
  on public.runway_looks (sort_order, created_at);

alter table public.runway_looks enable row level security;

drop policy if exists runway_looks_read on public.runway_looks;
drop policy if exists runway_looks_write on public.runway_looks;

create policy runway_looks_read
  on public.runway_looks for select using (true);
create policy runway_looks_write
  on public.runway_looks for all
  to authenticated using (true) with check (true);
