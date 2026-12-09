-- ============================================================
-- Portfolio Project Management - Supabase Init Migration
-- Run these sections ONE AT A TIME in Supabase SQL Editor
-- If any section errors, run it again — everything uses
-- idempotent "if not exists" / "if exists" / "on conflict".
-- ============================================================

-- ============================================================
-- STEP 1 — Tables
-- Run this block first.
-- ============================================================

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  cover text not null default '',
  description text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  category_id uuid not null references public.categories (id) on delete cascade,
  title text not null,
  cover text not null default '',
  project_type text not null default '',
  "date" text not null default '',
  location text not null default '',
  description text not null default '',
  pdf_url text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.project_images (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  image_url text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_projects_category_id
  on public.projects (category_id);
create index if not exists idx_project_images_project_id
  on public.project_images (project_id);

-- ============================================================
-- STEP 2 — updated_at trigger
-- Run after Step 1.
-- ============================================================

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists on_projects_set_updated_at on public.projects;
create trigger on_projects_set_updated_at
  before update on public.projects
  for each row
  execute function public.set_updated_at();

-- ============================================================
-- STEP 3 — Row Level Security
-- Run after Step 1.
-- ============================================================

alter table public.categories        enable row level security;
alter table public.projects          enable row level security;
alter table public.project_images    enable row level security;

drop policy if exists cat_read on public.categories;
drop policy if exists cat_write on public.categories;
drop policy if exists proj_read on public.projects;
drop policy if exists proj_write on public.projects;
drop policy if exists pimg_read on public.project_images;
drop policy if exists pimg_write on public.project_images;

create policy cat_read
  on public.categories for select using (true);
create policy cat_write
  on public.categories for all
  to authenticated using (true) with check (true);

create policy proj_read
  on public.projects for select using (true);
create policy proj_write
  on public.projects for all
  to authenticated using (true) with check (true);

create policy pimg_read
  on public.project_images for select using (true);
create policy pimg_write
  on public.project_images for all
  to authenticated using (true) with check (true);

-- ============================================================
-- STEP 4 — Storage buckets
-- Run after Step 3.
-- NOTE: if this fails with a permission error, create the
-- buckets manually in Supabase Dashboard > Storage > New bucket:
--   project-covers  (public)
--   project-images  (public)
--   project-pdfs    (public)
-- ============================================================

insert into storage.buckets (id, name, public)
values
  ('project-covers', 'project-covers', true),
  ('project-images', 'project-images', true),
  ('project-pdfs', 'project-pdfs', true)
on conflict (id) do nothing;

drop policy if exists stg_portfolio_read on storage.objects;
drop policy if exists stg_portfolio_insert on storage.objects;
drop policy if exists stg_portfolio_update on storage.objects;
drop policy if exists stg_portfolio_delete on storage.objects;

create policy stg_portfolio_read
  on storage.objects for select
  using (bucket_id in ('project-covers', 'project-images', 'project-pdfs'));

create policy stg_portfolio_insert
  on storage.objects for insert to authenticated
  with check (bucket_id in ('project-covers', 'project-images', 'project-pdfs'));

create policy stg_portfolio_update
  on storage.objects for update to authenticated
  using (bucket_id in ('project-covers', 'project-images', 'project-pdfs'));

create policy stg_portfolio_delete
  on storage.objects for delete to authenticated
  using (bucket_id in ('project-covers', 'project-images', 'project-pdfs'));

-- ============================================================
-- STEP 5 — Seed categories
-- Run after Steps 1 + 2.
-- ============================================================

insert into public.categories (id, slug, title, cover, description)
values
  (
    '11111111-1111-1111-1111-111111111111',
    'academic-hons',
    'Academic (Hons)',
    '',
    ''
  ),
  (
    '22222222-2222-2222-2222-222222222222',
    'professional',
    'Professional',
    '',
    ''
  ),
  (
    '33333333-3333-3333-3333-333333333333',
    'additional-work',
    'Additional Work',
    '',
    ''
  ),
  (
    '44444444-4444-4444-4444-444444444444',
    'gallery',
    'Gallery',
    '',
    ''
  )
on conflict (slug) do nothing;

-- ============================================================
-- STEP 6 -- Seed projects
-- Run after Step 5.
-- ============================================================

