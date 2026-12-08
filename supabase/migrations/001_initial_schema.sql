-- PSVWOOD initial schema
-- Run only after creating a Supabase project and configuring Auth.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'PSVWOOD',
  tagline text not null default 'My Life. My Work. My Ideas. My Legacy.',
  bio text not null default '',
  location text not null default '',
  email text not null default '',
  website text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists public.content_items (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  type text not null check (type in ('Project','Achievement','Idea','Learning','Interest','Experience','Journal')),
  title text not null,
  slug text not null,
  description text not null default '',
  body text not null default '',
  content_date date,
  tags text[] not null default '{}',
  status text not null default 'Draft' check (status in ('Published','Draft','Archived')),
  visibility text not null default 'Private' check (visibility in ('Public','Private','Unlisted')),
  external_url text,
  share_token_hash text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(owner_id, slug)
);

create table if not exists public.file_assets (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  content_id uuid references public.content_items(id) on delete set null,
  original_name text not null,
  storage_path text not null unique,
  mime_type text,
  file_size bigint not null default 0,
  visibility text not null default 'Private' check (visibility in ('Public','Private','Unlisted')),
  created_at timestamptz not null default now()
);

create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  action text not null,
  content_id uuid references public.content_items(id) on delete set null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  setting_key text not null,
  setting_value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  unique(owner_id, setting_key)
);

create index if not exists content_items_public_idx
  on public.content_items(status, visibility, content_date desc);
create index if not exists content_items_owner_idx
  on public.content_items(owner_id, updated_at desc);
create index if not exists file_assets_owner_idx
  on public.file_assets(owner_id, created_at desc);

alter table public.profiles enable row level security;
alter table public.content_items enable row level security;
alter table public.file_assets enable row level security;
alter table public.activity_logs enable row level security;
alter table public.site_settings enable row level security;

-- Profiles: public can read profile fields; only owner can change them.
create policy "Public can read profiles" on public.profiles
  for select using (true);
create policy "Owner manages own profile" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

-- Public archive content is readable only when published AND explicitly public.
create policy "Public reads published public content" on public.content_items
  for select using (status = 'Published' and visibility = 'Public');
create policy "Owner manages own content" on public.content_items
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- Files are private by default. Public file delivery should use a separate
-- carefully designed public bucket/policy or short-lived signed URLs.
create policy "Owner manages own file metadata" on public.file_assets
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create policy "Owner reads own activity" on public.activity_logs
  for select using (auth.uid() = owner_id);
create policy "Owner inserts own activity" on public.activity_logs
  for insert with check (auth.uid() = owner_id);

create policy "Owner manages own settings" on public.site_settings
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- IMPORTANT: Do not create a public storage bucket for all uploads.
-- Create a private bucket named "psvwood-files" in Supabase Storage.
-- Add storage.objects policies scoped to the authenticated user's folder.
