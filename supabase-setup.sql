-- ===== 001_init.sql =====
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

-- ===== 002_gallery.sql =====
-- ============================================================
-- Gallery Image Management - Supabase Migration
-- Run this in Supabase SQL Editor AFTER 001_init.sql
-- ============================================================

-- ============================================================
-- STEP 1 -- Tables
-- ============================================================

create table if not exists public.gallery_folders (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.gallery_images (
  id uuid primary key default gen_random_uuid(),
  folder_id uuid not null references public.gallery_folders (id) on delete cascade,
  title text not null default '',
  image_url text not null default '',
  date date,
  created_at timestamptz not null default now()
);

create index if not exists idx_gallery_images_folder_id
  on public.gallery_images (folder_id);

-- ============================================================
-- STEP 2 -- Row Level Security
-- ============================================================

alter table public.gallery_folders enable row level security;
alter table public.gallery_images enable row level security;

drop policy if exists gal_folder_read on public.gallery_folders;
drop policy if exists gal_folder_write on public.gallery_folders;
drop policy if exists gal_image_read on public.gallery_images;
drop policy if exists gal_image_write on public.gallery_images;

create policy gal_folder_read
  on public.gallery_folders for select using (true);
create policy gal_folder_write
  on public.gallery_folders for all
  to authenticated using (true) with check (true);

create policy gal_image_read
  on public.gallery_images for select using (true);
create policy gal_image_write
  on public.gallery_images for all
  to authenticated using (true) with check (true);

-- ============================================================
-- STEP 3 -- Seed folders
-- ============================================================

insert into public.gallery_folders (id, slug, name)
values
  ('aaaaaaaa-0000-0000-0000-000000000001', 'studio', 'Studio Collection'),
  ('aaaaaaaa-0000-0000-0000-000000000002', 'holiday', 'Holiday Vibes'),
  ('aaaaaaaa-0000-0000-0000-000000000003', 'draping', 'Draping Process')
on conflict (slug) do nothing;

-- ============================================================
-- STEP 4 -- Seed images (from existing data/gallery.ts)
-- ============================================================

-- ===== 003_showcase.sql =====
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

-- ===== 004_profile.sql =====
-- ============================================================
-- Profile Management - Supabase Migration
-- Run this in Supabase SQL Editor AFTER 001/002/003 migrations
-- ============================================================

-- Single-row key/value store: the whole profile lives in one jsonb doc.
create table if not exists public.profile_settings (
  key text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.profile_settings enable row level security;

drop policy if exists profile_settings_read on public.profile_settings;
drop policy if exists profile_settings_write on public.profile_settings;

create policy profile_settings_read
  on public.profile_settings for select using (true);
create policy profile_settings_write
  on public.profile_settings for all
  to authenticated using (true) with check (true);

-- No seed needed: the app falls back to DEFAULT_PROFILE in data/profile.ts
-- until you save from Dashboard > Profile Management.

-- ===== 005_certificates.sql =====
-- ============================================================
-- Certificate Management - Supabase Migration
-- Run this in Supabase SQL Editor AFTER 001_init.sql
-- ============================================================

-- ============================================================
-- STEP 1 -- Table
-- ============================================================

create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  title text not null default '',
  description text not null default '',
  file_url text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_certificates_sort_order
  on public.certificates (sort_order, created_at);

-- ============================================================
-- STEP 2 -- Row Level Security
-- ============================================================

alter table public.certificates enable row level security;

drop policy if exists certificate_read on public.certificates;
drop policy if exists certificate_write on public.certificates;

create policy certificate_read
  on public.certificates for select using (true);
create policy certificate_write
  on public.certificates for all
  to authenticated using (true) with check (true);

-- ============================================================
-- STEP 3 -- Storage
-- Image files (jpg/png) upload to the 'project-images' bucket
-- under certificates/. PDFs upload to the 'project-pdfs' bucket
-- under certificates/. Both buckets + policies come from
-- 001_init.sql — no extra storage setup needed.
-- ============================================================

-- ===== 006_cv.sql =====
-- ============================================================
-- CV Management - Supabase Migration
-- Run this in Supabase SQL Editor AFTER 001_init.sql
-- ============================================================

-- ============================================================
-- STEP 1 -- Table
-- ============================================================

create table if not exists public.cv_documents (
  id uuid primary key default gen_random_uuid(),
  title text not null default '',
  file_url text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_cv_documents_sort_order
  on public.cv_documents (sort_order, created_at);

-- ============================================================
-- STEP 2 -- Row Level Security
-- ============================================================

alter table public.cv_documents enable row level security;

drop policy if exists cv_read on public.cv_documents;
drop policy if exists cv_write on public.cv_documents;

create policy cv_read
  on public.cv_documents for select using (true);
create policy cv_write
  on public.cv_documents for all
  to authenticated using (true) with check (true);

-- ============================================================
-- STEP 3 -- Storage
-- CV PDFs upload to the 'project-pdfs' bucket under cv/.
-- The bucket + policies come from 001_init.sql.
-- The viewer at /about/cv shows the first CV (lowest sort_order).
-- ============================================================

-- ===== 007_clo3d.sql =====
-- ============================================================
-- CLO 3D Video Management - Supabase Migration
-- Run this in Supabase SQL Editor AFTER 001_init.sql
-- ============================================================

-- ============================================================
-- STEP 1 -- Video bucket + storage policies
-- ============================================================

insert into storage.buckets (id, name, public)
values ('project-videos', 'project-videos', true)
on conflict (id) do nothing;

drop policy if exists stg_portfolio_read on storage.objects;
drop policy if exists stg_portfolio_insert on storage.objects;
drop policy if exists stg_portfolio_update on storage.objects;
drop policy if exists stg_portfolio_delete on storage.objects;

create policy stg_portfolio_read
  on storage.objects for select
  using (bucket_id in ('project-covers', 'project-images', 'project-pdfs', 'project-videos'));

create policy stg_portfolio_insert
  on storage.objects for insert to authenticated
  with check (bucket_id in ('project-covers', 'project-images', 'project-pdfs', 'project-videos'));

create policy stg_portfolio_update
  on storage.objects for update to authenticated
  using (bucket_id in ('project-covers', 'project-images', 'project-pdfs', 'project-videos'));

create policy stg_portfolio_delete
  on storage.objects for delete to authenticated
  using (bucket_id in ('project-covers', 'project-images', 'project-pdfs', 'project-videos'));

-- ============================================================
-- STEP 2 -- Tables
-- ============================================================

create table if not exists public.clo3d_folders (
  id uuid primary key default gen_random_uuid(),
  name text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.clo3d_videos (
  id uuid primary key default gen_random_uuid(),
  title text not null default '',
  video_url text not null default '',
  folder_id uuid references public.clo3d_folders (id) on delete set null,
  video_date date not null default current_date,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_clo3d_videos_folder_id
  on public.clo3d_videos (folder_id);

-- ============================================================
-- STEP 3 -- Row Level Security
-- ============================================================

alter table public.clo3d_folders enable row level security;
alter table public.clo3d_videos enable row level security;

drop policy if exists clo3d_folder_read on public.clo3d_folders;
drop policy if exists clo3d_folder_write on public.clo3d_folders;
drop policy if exists clo3d_video_read on public.clo3d_videos;
drop policy if exists clo3d_video_write on public.clo3d_videos;

create policy clo3d_folder_read
  on public.clo3d_folders for select using (true);
create policy clo3d_folder_write
  on public.clo3d_folders for all
  to authenticated using (true) with check (true);

create policy clo3d_video_read
  on public.clo3d_videos for select using (true);
create policy clo3d_video_write
  on public.clo3d_videos for all
  to authenticated using (true) with check (true);

-- ===== 008_about_cards.sql =====
-- ============================================================
-- About Cards Management - Supabase Migration
-- Run this in Supabase SQL Editor AFTER 001_init.sql
-- ============================================================

-- ============================================================
-- STEP 1 -- Table
-- ============================================================

create table if not exists public.about_cards (
  id text primary key,
  slug text not null unique,
  title text not null default '',
  cover text not null default '',
  description text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_about_cards_sort_order
  on public.about_cards (sort_order, created_at);

-- ============================================================
-- STEP 2 -- Row Level Security
-- ============================================================

alter table public.about_cards enable row level security;

drop policy if exists about_cards_read on public.about_cards;
drop policy if exists about_cards_write on public.about_cards;

create policy about_cards_read
  on public.about_cards for select using (true);
create policy about_cards_write
  on public.about_cards for all
  to authenticated using (true) with check (true);

-- ============================================================
-- STEP 3 -- Seed (idempotent - existing rows are kept)
-- ============================================================

insert into public.about_cards (id, slug, title, cover, description, sort_order) values
  ('profile', 'profile', 'Profile', '/media/portrait.jpg', 'About me and my background.', 0),
  ('cv', 'cv', 'CV', '/media/hero-poster.jpg', 'CV / resume download link.', 1)
on conflict (id) do nothing;

-- ============================================================
-- STEP 4 -- Storage
-- Cover images upload to the 'project-covers' bucket under about/.
-- The bucket + policies come from 001_init.sql.
-- The cards at /about read from this table; if the table is
-- missing the site falls back to the static defaults in
-- data/about.ts.
-- ============================================================

-- ===== 009_showcase_video.sql =====
-- ============================================================
-- Showcase Video - Supabase Migration
-- Run this in Supabase SQL Editor AFTER 003_showcase.sql
-- ============================================================

-- Each showcase card on the homepage can play a looping
-- background video. Empty video_url = the card shows only
-- its image (previous behaviour).

alter table public.showcase_images
  add column if not exists video_url text not null default '';

-- ============================================================
-- Storage
-- Showcase videos upload to the 'project-videos' bucket under
-- showcase/. The bucket + policies come from 001_init.sql.
-- ============================================================

-- ===== 010_video_management.sql =====
-- ============================================================
-- Video Management Hub - Supabase Migration
-- Run this in Supabase SQL Editor AFTER 001_init.sql
-- (and 009_showcase_video.sql for showcase videos)
-- ============================================================

-- ============================================================
-- STEP 1 -- Tables
-- ============================================================

-- /video page-er cards: Final Collection, Drapping, Studio Collection
create table if not exists public.page_videos (
  id text primary key,
  slug text not null unique,
  title text not null default '',
  cover text not null default '',
  video_url text not null default '',
  description text not null default '',
  mode text not null default 'autoplay',
  created_at timestamptz not null default now()
);

-- /video/additional-work gallery
create table if not exists public.additional_work_videos (
  id uuid primary key default gen_random_uuid(),
  title text not null default '',
  video_url text not null default '',
  video_date text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_additional_work_videos_sort_order
  on public.additional_work_videos (sort_order, created_at);

-- ============================================================
-- STEP 2 -- Row Level Security
-- ============================================================

alter table public.page_videos enable row level security;
alter table public.additional_work_videos enable row level security;

drop policy if exists page_video_read on public.page_videos;
drop policy if exists page_video_write on public.page_videos;
drop policy if exists aw_video_read on public.additional_work_videos;
drop policy if exists aw_video_write on public.additional_work_videos;

create policy page_video_read
  on public.page_videos for select using (true);
create policy page_video_write
  on public.page_videos for all
  to authenticated using (true) with check (true);

create policy aw_video_read
  on public.additional_work_videos for select using (true);
create policy aw_video_write
  on public.additional_work_videos for all
  to authenticated using (true) with check (true);

-- ============================================================
-- STEP 3 -- Storage
-- Page videos upload to the 'project-videos' bucket (page-videos/),
-- additional work videos to the same bucket (additional-work/),
-- covers to 'project-images' (page-videos/). Buckets + policies
-- come from 001_init.sql.
-- ============================================================

-- ============================================================
-- STEP 4 -- Seed (idempotent — mirrors VIDEO_ITEMS in data/video.ts)
-- ============================================================

-- ===== 011_showcase_videos.sql =====
-- ============================================================
-- Showcase Video Cards (home page PixelWarpGallery) - Supabase
-- Run this in Supabase SQL Editor AFTER 001_init.sql
-- ============================================================

-- The home "Showcase" section: each card plays a looping
-- background video.

create table if not exists public.showcase_videos (
  id uuid primary key default gen_random_uuid(),
  label text not null default '',
  video_url text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_showcase_videos_sort_order
  on public.showcase_videos (sort_order, created_at);

alter table public.showcase_videos enable row level security;

drop policy if exists showcase_video_read on public.showcase_videos;
drop policy if exists showcase_video_write on public.showcase_videos;

create policy showcase_video_read
  on public.showcase_videos for select using (true);
create policy showcase_video_write
  on public.showcase_videos for all
  to authenticated using (true) with check (true);

-- Storage: videos upload to the 'project-videos' bucket (showcase/).
-- Bucket + policies come from 001_init.sql.

-- Seed (idempotent — mirrors the previous DEFAULT_ITEMS)

-- ===== 012_showcase_thumbnail.sql =====
-- ============================================================
-- Showcase Gallery Thumbnail - Supabase Migration
-- Run this in Supabase SQL Editor AFTER 003_showcase.sql / 009
-- ============================================================

-- Each showcase ring card can show a separate thumbnail image
-- (a chosen crop of the full image) instead of auto-cropping
-- the full image. Empty thumbnail_url = card uses image_url.

alter table public.showcase_images
  add column if not exists thumbnail_url text not null default '';

-- ============================================================
-- Storage
-- Thumbnails upload to the existing 'project-images' bucket
-- under showcase/thumbnails/. Reuses 001_init.sql policies.
-- ============================================================

-- ===== 013_showcase_crop.sql =====
-- ============================================================
-- Showcase Gallery Card Crop - Supabase Migration
-- Run this in Supabase SQL Editor AFTER 012_showcase_thumbnail.sql
-- ============================================================

-- Each showcase ring card image can be panned/zoomed freely
-- to choose which area is displayed, instead of auto-cropping.

alter table public.showcase_images
  add column if not exists card_offset_x real not null default 50;

alter table public.showcase_images
  add column if not exists card_offset_y real not null default 50;

alter table public.showcase_images
  add column if not exists card_scale real not null default 1;

-- The first version of this feature used 0 as the default offset.
-- Switch existing untouched rows to the centred position.
update public.showcase_images
  set card_offset_x = 50
  where card_offset_x = 0;

update public.showcase_images
  set card_offset_y = 50
  where card_offset_y = 0;

-- ===== 014_projects_sort_order.sql =====
-- Add sort_order to projects so dashboard reordering can persist.
alter table public.projects
  add column if not exists sort_order integer not null default 0;

-- Backfill existing rows per category by created_at.
with ranked as (
  select id, row_number() over (partition by category_id order by created_at asc) - 1 as rn
  from public.projects
)
update public.projects p
set sort_order = r.rn
from ranked r
where p.id = r.id;

create index if not exists idx_projects_sort_order
  on public.projects (category_id, sort_order);

-- ===== 015_likes_reviews.sql =====
-- ============================================================
-- 015 — Per-image likes + project reviews
-- Run in Supabase SQL Editor. Idempotent: safe to run twice.
-- ============================================================

-- ============================================================
-- STEP 1 — Per-image like counters
-- One row per liked image. Counts are readable ONLY by the
-- signed-in admin; anonymous visitors write through the
-- security-definer function below.
-- ============================================================

create table if not exists public.project_image_likes (
  image_id uuid primary key references public.project_images (id) on delete cascade,
  like_count integer not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.project_image_likes enable row level security;

drop policy if exists pil_read on public.project_image_likes;
create policy pil_read
  on public.project_image_likes for select
  to authenticated using (true);

-- No insert/update/delete policies on purpose: only the function writes.
create or replace function public.increment_image_like(p_image_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if exists (select 1 from public.project_images where id = p_image_id) then
    insert into public.project_image_likes (image_id, like_count)
    values (p_image_id, 1)
    on conflict (image_id) do update
      set like_count = public.project_image_likes.like_count + 1,
          updated_at = now();
  end if;
end;
$$;

revoke all on function public.increment_image_like(uuid) from public;
grant execute on function public.increment_image_like(uuid) to anon, authenticated;

-- ============================================================
-- STEP 2 — Project reviews
-- Public read + public insert (a name, 1–5 stars, a note).
-- Edit/delete stay admin-only.
-- ============================================================

create table if not exists public.project_reviews (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  name text not null,
  rating integer not null check (rating between 1 and 5),
  comment text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_project_reviews_project
  on public.project_reviews (project_id, created_at desc);

alter table public.project_reviews enable row level security;

drop policy if exists pr_read on public.project_reviews;
drop policy if exists pr_insert on public.project_reviews;
drop policy if exists pr_update on public.project_reviews;
drop policy if exists pr_delete on public.project_reviews;

create policy pr_read
  on public.project_reviews for select using (true);

create policy pr_insert
  on public.project_reviews for insert
  to anon, authenticated
  with check (
    rating between 1 and 5
    and char_length(btrim(name)) between 1 and 80
    and char_length(btrim(comment)) between 1 and 2000
  );

create policy pr_update
  on public.project_reviews for update
  to authenticated using (true) with check (true);

create policy pr_delete
  on public.project_reviews for delete
  to authenticated using (true);

drop trigger if exists on_project_reviews_set_updated_at on public.project_reviews;
create trigger on_project_reviews_set_updated_at
  before update on public.project_reviews
  for each row
  execute function public.set_updated_at();

-- ===== 016_standalone_reviews.sql =====
-- ============================================================
-- 016 — Standalone (home page) reviews
-- Reviews can now be left without a project and the comment is
-- optional (name + star rating stay required).
-- Run in Supabase SQL Editor. Idempotent: safe to run twice.
-- ============================================================

alter table public.project_reviews
  alter column project_id drop not null;

alter table public.project_reviews
  alter column comment drop not null,
  alter column comment set default '';

drop policy if exists pr_insert on public.project_reviews;
create policy pr_insert
  on public.project_reviews for insert
  to anon, authenticated
  with check (
    rating between 1 and 5
    and char_length(btrim(name)) between 1 and 80
    and char_length(btrim(comment)) <= 2000
  );

-- ===== 017_video_projects.sql =====
-- ============================================================
-- Video Projects - dynamic video galleries (like Project Management)
-- Run this in Supabase SQL Editor
-- ============================================================

-- ============================================================
-- STEP 1 -- Tables
-- ============================================================

create table if not exists public.video_projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.video_project_videos (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.video_projects(id) on delete cascade,
  title text not null default '',
  video_url text not null default '',
  video_date text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_video_project_videos_project
  on public.video_project_videos (project_id, sort_order, created_at);

-- ============================================================
-- STEP 2 -- Row Level Security
-- ============================================================

alter table public.video_projects enable row level security;
alter table public.video_project_videos enable row level security;

drop policy if exists vp_read on public.video_projects;
drop policy if exists vp_write on public.video_projects;
drop policy if exists vpv_read on public.video_project_videos;
drop policy if exists vpv_write on public.video_project_videos;

create policy vp_read
  on public.video_projects for select using (true);
create policy vp_write
  on public.video_projects for all
  to authenticated using (true) with check (true);

create policy vpv_read
  on public.video_project_videos for select using (true);
create policy vpv_write
  on public.video_project_videos for all
  to authenticated using (true) with check (true);

-- ===== 018_video_projects_cover.sql =====
-- Add cover image column to video_projects
alter table public.video_projects
  add column if not exists cover text not null default '';


-- ===== 019_runway_looks.sql =====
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


-- ===== 020_lookbook_looks.sql =====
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


-- ===== 021_hero_content.sql =====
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
