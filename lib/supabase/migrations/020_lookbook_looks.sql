-- ============================================================
-- Lookbook ("Designed to make an entrance.") - Supabase Migration
-- Five fixed card slots (1 = far left ... 5 = far right).
-- A slot with no row falls back to the bundled /lookbook/0N.png image.
-- Run in Supabase SQL Editor. Safe to re-run.
-- ============================================================

create table if not exists public.lookbook_looks (
  slot integer primary key check (slot between 1 and 5),
  image_url text not null default '',
  alt text not null default '',
  updated_at timestamptz not null default now()
);

alter table public.lookbook_looks enable row level security;

drop policy if exists lookbook_looks_read on public.lookbook_looks;
drop policy if exists lookbook_looks_write on public.lookbook_looks;

create policy lookbook_looks_read
  on public.lookbook_looks for select using (true);
create policy lookbook_looks_write
  on public.lookbook_looks for all
  to authenticated using (true) with check (true);
