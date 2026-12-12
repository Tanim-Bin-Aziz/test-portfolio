-- ============================================================
-- Home page hero texts - Supabase Migration
-- One row (id = 'home') holding every editable hero text as JSON.
-- Run in Supabase SQL Editor. Safe to re-run.
-- ============================================================

create table if not exists public.hero_content (
  id text primary key,
  content jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.hero_content enable row level security;

drop policy if exists hero_content_read on public.hero_content;
drop policy if exists hero_content_write on public.hero_content;

create policy hero_content_read
  on public.hero_content for select using (true);
create policy hero_content_write
  on public.hero_content for all
  to authenticated using (true) with check (true);
