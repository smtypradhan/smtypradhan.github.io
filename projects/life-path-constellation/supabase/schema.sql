-- Lifepath Constellation: Supabase setup
-- Run once in the Supabase dashboard: SQL Editor > New query > paste > Run.
-- Safe to run again: it creates what is missing and resets the policies.

-- 1. Profiles: one row per account, made automatically at sign-up
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text check (char_length(display_name) <= 80),
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, left(coalesce(new.raw_user_meta_data ->> 'display_name', ''), 80))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. Life maps: each person's goals, virtues, weekly focus and check-ins
create table if not exists public.life_maps (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  data jsonb not null check (jsonb_typeof(data) = 'object' and pg_column_size(data) < 1000000),
  updated_at timestamptz not null default now()
);

-- 3. Files: a record for every upload, tied to a goal if you like
create table if not exists public.user_files (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  path text not null unique,
  name text not null check (char_length(name) <= 200),
  size bigint not null default 0,
  mime text,
  goal_id text check (char_length(goal_id) <= 80),
  note text check (char_length(note) <= 300),
  created_at timestamptz not null default now()
);
create index if not exists user_files_user_idx on public.user_files (user_id, created_at desc);

-- 4. Row-level security: every person sees and changes only their own rows
alter table public.profiles   enable row level security;
alter table public.life_maps  enable row level security;
alter table public.user_files enable row level security;

drop policy if exists "own profile: read"   on public.profiles;
drop policy if exists "own profile: update" on public.profiles;
create policy "own profile: read"   on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "own profile: update" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

drop policy if exists "own map" on public.life_maps;
create policy "own map" on public.life_maps for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "own files" on public.user_files;
create policy "own files" on public.user_files for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- New Supabase projects no longer expose tables to the API by default, so grant access to signed-in users only
revoke all on public.profiles, public.life_maps, public.user_files from anon;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.life_maps, public.user_files to authenticated;

-- 5. Storage: a private bucket; each person's files live in a folder named by their user id
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('lifepath-files', 'lifepath-files', false, 10485760,
        array['image/*', 'application/pdf', 'text/plain', 'text/markdown', 'audio/*'])
on conflict (id) do update
  set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "lifepath files: read own"   on storage.objects;
drop policy if exists "lifepath files: add own"    on storage.objects;
drop policy if exists "lifepath files: update own" on storage.objects;
drop policy if exists "lifepath files: delete own" on storage.objects;
create policy "lifepath files: read own" on storage.objects for select to authenticated
  using (bucket_id = 'lifepath-files' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "lifepath files: add own" on storage.objects for insert to authenticated
  with check (bucket_id = 'lifepath-files' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "lifepath files: update own" on storage.objects for update to authenticated
  using (bucket_id = 'lifepath-files' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "lifepath files: delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'lifepath-files' and (storage.foldername(name))[1] = (select auth.uid())::text);
