-- Theo's Bible plan builder: daily limits for "Ask Theora".
-- Run once in Supabase > SQL Editor > New query > Run. Safe to run again.
--
-- The website's /api/ask (functions/api/ask.js) calls ask_take() with the reader's own sign-in
-- before every question. It answers {"ok":true,"left":n} or {"ok":false,"reason":"signin|limit|site"}.
--   per_user  questions a signed-in reader may ask per day (UTC)          -> change below
--   per_site  questions the whole site may ask per day, so Cloudflare's
--             free Workers AI allowance (10,000 neurons a day) is never passed
-- Admins (app_admins) get 50 a day. Only counts are stored (reader + day + number), never the questions.

create table if not exists public.ask_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  day     date not null,
  n       integer not null default 0,
  primary key (user_id, day)
);
alter table public.ask_usage enable row level security;      -- no policies: only ask_take() touches it
revoke all on public.ask_usage from anon, authenticated;

create or replace function public.ask_take() returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare
  per_user constant int := 10;
  per_site constant int := 300;
  d date := (now() at time zone 'utc')::date;
  lim int := per_user;
  used int;
  total int;
begin
  if auth.uid() is null then return jsonb_build_object('ok', false, 'reason', 'signin'); end if;
  if exists (select 1 from public.app_admins a where a.user_id = auth.uid()) then lim := 50; end if;
  -- one question is counted at a time, so two quick clicks can't both slip past the limit
  perform pg_advisory_xact_lock(hashtext('ask_take'));
  select coalesce(sum(n), 0) into total from public.ask_usage where day = d;
  if total >= per_site then return jsonb_build_object('ok', false, 'reason', 'site'); end if;
  select n into used from public.ask_usage where user_id = auth.uid() and day = d;
  if coalesce(used, 0) >= lim then return jsonb_build_object('ok', false, 'reason', 'limit', 'left', 0); end if;
  insert into public.ask_usage (user_id, day, n) values (auth.uid(), d, 1)
  on conflict (user_id, day) do update set n = public.ask_usage.n + 1;
  if random() < 0.02 then delete from public.ask_usage where day < d - 40; end if;
  return jsonb_build_object('ok', true, 'left', lim - coalesce(used, 0) - 1);
end $$;

-- How many questions the reader has left today (for the page; changes nothing).
create or replace function public.ask_left() returns int
language sql stable security definer set search_path = '' as $$
  select case when auth.uid() is null then 0 else
    (case when exists (select 1 from public.app_admins a where a.user_id = auth.uid()) then 50 else 10 end)
    - coalesce((select n from public.ask_usage where user_id = auth.uid() and day = (now() at time zone 'utc')::date), 0) end;
$$;

revoke all on function public.ask_take(), public.ask_left() from public, anon;
grant execute on function public.ask_take(), public.ask_left() to authenticated;
