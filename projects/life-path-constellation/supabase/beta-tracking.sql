-- Lifepath Constellation: beta tracking
-- Run once in the Supabase dashboard: SQL Editor > New query > paste > Run. Safe to run again.
-- Run schema.sql first.
--
-- Creates three read-only views in a private "beta" schema:
--   beta.members            every account: email, name, sign-up source, dates, how far they got
--   beta.signups_by_day     new accounts per day, and how many confirmed and got started
--   beta.signups_by_source  the same per source (?src= on the sign-up link, e.g. hackathon)
--
-- Only you see them. The "beta" schema is not exposed through the API (it is not in
-- Project Settings > API > Exposed schemas), and the grants below shut out visitors and
-- signed-in app users. Open them in Table Editor (pick the "beta" schema at the top left)
-- or query them in the SQL Editor, for example:  select * from beta.members;

create schema if not exists beta;
revoke all on schema beta from public, anon, authenticated;

-- Every account, newest first.
-- stage, furthest step reached:
--   signed_up   email not confirmed yet
--   confirmed   confirmed, never opened the app
--   logged_in   opened the app (a map is saved on first sign-in) but has not ticked a goal or journaled
--   active      ticked off a goal or wrote a journal entry
--   checked_in  saved at least one weekly check-in
create or replace view beta.members as
with maps as (
  select
    m.user_id,
    m.updated_at,
    jsonb_array_length(jsonb_path_query_array(m.data, '$.goals.*.*[*]'))                  as goals,
    jsonb_array_length(jsonb_path_query_array(m.data, '$.goals.*.*[*] ? (@.done == true)')) as goals_done,
    case when jsonb_typeof(m.data -> 'checkins') = 'array' then jsonb_array_length(m.data -> 'checkins') else 0 end as checkins,
    case when jsonb_typeof(m.data -> 'journal')  = 'array' then jsonb_array_length(m.data -> 'journal')  else 0 end as journal_entries
  from public.life_maps m
),
files as (
  select user_id, count(*) as files from public.user_files group by user_id
)
select
  u.email,
  nullif(u.raw_user_meta_data ->> 'display_name', '')                    as name,
  coalesce(nullif(u.raw_user_meta_data ->> 'signup_source', ''), 'direct') as source,
  u.created_at                                                          as joined_at,
  u.email_confirmed_at is not null                                      as confirmed,
  u.last_sign_in_at                                                     as last_sign_in,
  maps.updated_at                                                       as last_saved,
  case
    when u.email_confirmed_at is null then 'signed_up'
    when coalesce(maps.checkins, 0) > 0 then 'checked_in'
    when coalesce(maps.goals_done, 0) > 0 or coalesce(maps.journal_entries, 0) > 0 then 'active'
    when maps.user_id is not null then 'logged_in'
    else 'confirmed'
  end                                                                   as stage,
  coalesce(maps.goals, 0)           as goals,
  coalesce(maps.goals_done, 0)      as goals_done,
  coalesce(maps.checkins, 0)        as checkins,
  coalesce(maps.journal_entries, 0) as journal_entries,
  coalesce(files.files, 0)          as files,
  u.id                              as user_id
from auth.users u
left join maps  on maps.user_id  = u.id
left join files on files.user_id = u.id
order by u.created_at desc;

-- New accounts per day (in UTC).
create or replace view beta.signups_by_day as
select
  (joined_at at time zone 'utc')::date                         as day,
  count(*)                                                     as signups,
  count(*) filter (where confirmed)                            as confirmed,
  count(*) filter (where stage in ('logged_in', 'active', 'checked_in')) as logged_in,
  count(*) filter (where stage in ('active', 'checked_in'))   as active,
  count(*) filter (where stage = 'checked_in')                 as checked_in
from beta.members
group by 1
order by 1 desc;

-- Accounts per sign-up source, with how many went on to use the app.
create or replace view beta.signups_by_source as
select
  source,
  count(*)                                                     as signups,
  count(*) filter (where confirmed)                            as confirmed,
  count(*) filter (where stage in ('logged_in', 'active', 'checked_in')) as logged_in,
  count(*) filter (where stage in ('active', 'checked_in'))   as active,
  count(*) filter (where stage = 'checked_in')                 as checked_in,
  round(100.0 * count(*) filter (where confirmed) / count(*))  as pct_confirmed,
  round(100.0 * count(*) filter (where stage in ('active', 'checked_in')) / count(*)) as pct_active,
  round(100.0 * count(*) filter (where stage = 'checked_in') / count(*)) as pct_checked_in,
  min(joined_at)                                               as first_signup,
  max(joined_at)                                               as last_signup
from beta.members
group by source
order by signups desc;

revoke all on all tables in schema beta from public, anon, authenticated;
