-- Theo's Bible plan builder: owner-only admin dashboard (/admin) and privacy-friendly usage counts.
-- Run once in Supabase > SQL Editor > New query > Run. Safe to run again.
--
-- Then make yourself the admin (one time, with the email you sign in with):
--   insert into public.app_admins (user_id) select id from auth.users where email = 'you@example.com' on conflict do nothing;
--
-- What is stored for the dashboard:
--   usage_daily  one row per day and feature with a count. No user ids, no IP addresses, nothing per person.
--   active_days  for signed-in readers only: the days they opened the planner (user id + date), so the
--                dashboard can show daily active and returning readers. Deleted with the account, and rows
--                older than about 13 months are removed automatically.
-- The owner's own use is not counted. Nobody can read these tables through the website; only
-- admin_stats() reads them, and it answers only accounts listed in app_admins.

-- ---------- who is an admin ----------
create table if not exists public.app_admins (
  user_id  uuid primary key references auth.users(id) on delete cascade,
  added_at timestamptz not null default now()
);
alter table public.app_admins enable row level security;     -- no policies: not readable or writable from the website
revoke all on public.app_admins from anon, authenticated;

create or replace function public.is_app_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.app_admins a where a.user_id = auth.uid());
$$;

-- ---------- usage counts ----------
create table if not exists public.usage_daily (
  day     date not null,
  feature text not null constraint usage_daily_feature_check check (feature ~ '^[a-z][a-z0-9_]{1,47}$'),
  n       integer not null default 0,
  primary key (day, feature)
);
-- names may hold digits and be up to 48 letters long (plan, button and setting counts)
alter table public.usage_daily drop constraint if exists usage_daily_feature_check;
alter table public.usage_daily add constraint usage_daily_feature_check check (feature ~ '^[a-z][a-z0-9_]{1,47}$');
create table if not exists public.active_days (
  user_id uuid not null references auth.users(id) on delete cascade,
  day     date not null,
  primary key (user_id, day)
);
alter table public.usage_daily enable row level security;    -- no policies: only the functions below touch them
alter table public.active_days enable row level security;
revoke all on public.usage_daily, public.active_days from anon, authenticated;

-- The website calls this at most once per feature per day and browser.
create or replace function public.log_use(p_features text[]) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare
  d date := (now() at time zone 'utc')::date;
  f text;
  allowed constant text[] := array[
    'visit','visit_guest','visit_de',
    'page_plan','page_new','page_plans','page_together','page_account','page_about','page_aboutapp','page_contact','page_read',
    'plan_create','plan_quick','plan_story','plan_edit','tick','skip_day','catch_up','calendar',
    'print','export_plan','backup_download','backup_restore',
    'group_create','group_join','partner_invite','partner_accept',
    'feedback_send','theme_change','speed_test','angel_tap','book_info','share_app',
    'signup','story_full','story_join',
    'give_open','give_prompt','give_link','give_iban','give_never',
    'angel_verse','angel_hide','angel_back','progress_pics','invite_send','ask_open','ask_theora'];
begin
  if p_features is null or cardinality(p_features) > 40 then return; end if;
  if auth.uid() is not null and exists (select 1 from public.app_admins a where a.user_id = auth.uid()) then return; end if;
  if auth.uid() is not null then
    insert into public.active_days (user_id, day) values (auth.uid(), d) on conflict do nothing;
  end if;
  for f in select distinct case when x = 'visit' and auth.uid() is null then 'visit_guest' else x end from unnest(p_features) as x loop
    -- named features, or a plan / button / setting name in a fixed shape (see source/admin.js);
    -- at most 600 different names a day, so junk names can't fill the table
    if f = any(allowed) or (f ~ '^(b|o|pq|pt|pf|ps|pl|pp|pv|pb|po)_[a-z0-9_]{1,44}$'
        and (exists (select 1 from public.usage_daily u where u.day = d and u.feature = f)
             or (select count(*) from public.usage_daily u where u.day = d) < 600)) then
      insert into public.usage_daily (day, feature, n) values (d, f, 1)
      on conflict (day, feature) do update set n = public.usage_daily.n + 1;
    end if;
  end loop;
  if random() < 0.02 then delete from public.active_days where day < d - 400; end if;
end $$;

-- ---------- the numbers for /admin ----------
create or replace function public.admin_stats() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  today int := current_date - date '1970-01-01';   -- the app counts days since 1 Jan 1970
  d0 date := current_date;
begin
  if not exists (select 1 from public.app_admins a where a.user_id = auth.uid()) then
    raise exception 'admins only' using errcode = '42501';
  end if;
  return (
    with
    ticks as (     -- every reading ticked: who and on which day (kept inside each plan)
      select distinct p.user_id, x.v::int as day
      from public.plans p
      cross join lateral jsonb_array_elements(coalesce(p.data->'portions','[]'::jsonb)) as po(portion)
      cross join lateral jsonb_array_elements_text(coalesce(po.portion->'x','[]'::jsonb)) as x(v)
      where x.v ~ '^[0-9]+$' and x.v::int > 0
    ),
    latest as (    -- each reader's most recently changed plan
      select distinct on (user_id) user_id, data from public.plans order by user_id, updated_at desc
    ),
    pace as (
      select l.user_id,
             count(*) filter (where (po.portion->>'d')::int < today) as due,          -- due before today
             count(*) filter (where (po.portion->>'d')::int < today and coalesce(po.portion->'x'->>(rd.n::int - 1), '0') not in ('0','null')) as due_done,
             count(*) as total,
             count(*) filter (where coalesce(po.portion->'x'->>(rd.n::int - 1), '0') not in ('0','null')) as done
      from latest l
      cross join lateral jsonb_array_elements(coalesce(l.data->'portions','[]'::jsonb)) as po(portion)
      cross join lateral jsonb_array_elements(coalesce(po.portion->'r','[]'::jsonb)) with ordinality as rd(reading, n)
      group by l.user_id
    ),
    pace_b as (
      select case when total > 0 and done = total then 'finished'
                  when due = 0 then 'not_started'
                  when due_done::numeric / due >= 0.9 then 'on_track'
                  when due_done::numeric / due >= 0.6 then 'a_bit_behind'
                  else 'behind' end as bucket
      from pace
    ),
    per_user_days as (
      select user_id, count(*) as days, count(*) filter (where day > today - 30) as days30 from ticks group by user_id
    ),
    gm as (select distinct user_id from public.group_members),
    pu as (select a as u from public.partners union select b from public.partners)
    select jsonb_build_object(
      'generated_at', now(),
      'tracking_since', (select min(day) from public.usage_daily),
      'users', jsonb_build_object(
        'total',      (select count(*) from auth.users),
        'confirmed',  (select count(*) from auth.users where email_confirmed_at is not null),
        'new_7d',     (select count(*) from auth.users where created_at > now() - interval '7 days'),
        'new_30d',    (select count(*) from auth.users where created_at > now() - interval '30 days'),
        'with_plan',  (select count(distinct user_id) from public.plans),
        'plans',      (select count(*) from public.plans)),
      'new_per_week', (
        select coalesce(jsonb_agg(jsonb_build_object('week', w::date, 'n',
                 (select count(*) from auth.users u where u.created_at >= w and u.created_at < w + interval '7 days')) order by w), '[]'::jsonb)
        from generate_series(date_trunc('week', now()) - interval '11 weeks', date_trunc('week', now()), interval '1 week') as w),
      'together', jsonb_build_object(
        'groups',          (select count(*) from public.groups),
        'users_in_groups', (select count(*) from gm),
        'avg_group_size',  (select round(avg(c), 1) from (select count(*) c from public.group_members group by group_id) s),
        'partner_pairs',   (select count(*) from public.partners),
        'users_with_partner', (select count(*) from pu),
        'users_together',  (select count(*) from (select user_id from gm union select u from pu) s),
        'sharing_progress',(select count(*) from public.progress where not (data ? 'none'))),
      'activity', jsonb_build_object(
        'readers_today', (select count(distinct user_id) from ticks where day = today),
        'readers_7d',    (select count(distinct user_id) from ticks where day > today - 7),
        'readers_30d',   (select count(distinct user_id) from ticks where day > today - 30),
        'opened_today',  (select count(*) from public.active_days where day = d0),
        'opened_7d',     (select count(distinct user_id) from public.active_days where day > d0 - 7),
        'opened_30d',    (select count(distinct user_id) from public.active_days where day > d0 - 30),
        'repeat_readers',     (select count(*) from per_user_days where days >= 2),
        'repeat_readers_30d', (select count(*) from per_user_days where days30 >= 2),
        'regular_readers_30d',(select count(*) from per_user_days where days30 >= 8),
        'returning_30d', (select count(*) from (select user_id from public.active_days where day > d0 - 30 group by user_id having count(*) >= 2) s),
        'ticks_total',   (select count(*) from public.plans p
                            cross join lateral jsonb_array_elements(coalesce(p.data->'portions','[]'::jsonb)) as po(portion)
                            cross join lateral jsonb_array_elements_text(coalesce(po.portion->'x','[]'::jsonb)) as x(v)
                            where x.v ~ '^[0-9]+$' and x.v::int > 0)),
      'daily', (
        select jsonb_agg(jsonb_build_object(
                 'day', g::date,
                 'readers', (select count(distinct user_id) from ticks t where t.day = g::date - date '1970-01-01'),
                 'opened',  (select count(*) from public.active_days a where a.day = g::date),
                 'guests',  coalesce((select n from public.usage_daily u where u.day = g::date and u.feature = 'visit_guest'), 0)) order by g)
        from generate_series(d0 - 29, d0, interval '1 day') as g),
      'pace', (select coalesce(jsonb_object_agg(bucket, c), '{}'::jsonb) from (select bucket, count(*) c from pace_b group by bucket) s),
      'features_30d', (select coalesce(jsonb_object_agg(feature, n), '{}'::jsonb)
                         from (select feature, sum(n) n from public.usage_daily where day > d0 - 30 group by feature) s),
      'features_all', (select coalesce(jsonb_object_agg(feature, n), '{}'::jsonb)
                         from (select feature, sum(n) n from public.usage_daily group by feature) s)
    )
  );
end $$;

revoke all on function public.is_app_admin(), public.log_use(text[]), public.admin_stats() from public, anon;
grant execute on function public.log_use(text[]) to anon, authenticated;
grant execute on function public.is_app_admin(), public.admin_stats() to authenticated;

notify pgrst, 'reload schema';
