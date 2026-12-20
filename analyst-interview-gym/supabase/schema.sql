-- Analyst Interview Gym: progress tables with row level security.
-- Run once in the Supabase SQL editor. Safe to re-run.

create table if not exists public.attempts (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references auth.users(id) on delete cascade default auth.uid(),
  topic       text not null check (topic in ('sql','stat','py','bi','beh')),
  question_id text,
  correct     boolean not null,
  src         text not null default 'drill' check (src in ('drill','speed','match','order','migrated')),
  at          timestamptz not null default now()
);
create index if not exists attempts_user_at on public.attempts (user_id, at desc);

create table if not exists public.checklist (
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  item_id text not null,
  done_at timestamptz not null default now(),
  primary key (user_id, item_id)
);

create table if not exists public.sessions (
  id      bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  kind    text not null check (kind in ('sql','stat','py','bi','beh','case','mock')),
  score   smallint check (score between 1 and 5),
  note    text check (char_length(note) <= 2000),
  at      timestamptz not null default now()
);
create index if not exists sessions_user_at on public.sessions (user_id, at desc);

create table if not exists public.weekly_reviews (
  user_id    uuid not null references auth.users(id) on delete cascade default auth.uid(),
  week_start date not null,
  wins       text check (char_length(wins) <= 2000),
  fix        text check (char_length(fix) <= 2000),
  if_then    text check (char_length(if_then) <= 1000),
  updated_at timestamptz not null default now(),
  primary key (user_id, week_start)
);

create table if not exists public.settings (
  user_id     uuid primary key references auth.users(id) on delete cascade default auth.uid(),
  weekly_goal smallint not null default 5 check (weekly_goal between 1 and 7)
);

-- Row level security: each person can only touch their own rows.
do $$
declare t text;
begin
  foreach t in array array['attempts','checklist','sessions','weekly_reviews','settings'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "own rows" on public.%I', t);
    execute format('create policy "own rows" on public.%I for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id)', t);
  end loop;
end $$;

-- Let a signed-in user delete their own account and every row tied to it.
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  delete from auth.users where id = auth.uid();
end $$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
