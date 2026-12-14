-- Theo's Bible plan builder: keep the free Supabase project awake.
-- Free projects pause after about a week with too little activity. A scheduled job
-- (.github/workflows/keep-alive.yml) calls keep_alive() every day, which writes one row.
-- Run once in Supabase > SQL Editor > New query > Run. (Also included in schema.sql.)

create table if not exists public.heartbeat (
  id int primary key default 1 check (id = 1),
  beat_at timestamptz not null default now(),
  beats bigint not null default 0
);
alter table public.heartbeat enable row level security;
-- No policies: nobody reads or writes the table directly, only through keep_alive().

create or replace function public.keep_alive()
returns timestamptz
language sql
security definer
set search_path = public
as $$
  insert into public.heartbeat (id, beat_at, beats) values (1, now(), 1)
  on conflict (id) do update set beat_at = now(), beats = public.heartbeat.beats + 1
  returning beat_at;
$$;
revoke all on function public.keep_alive() from public;
grant execute on function public.keep_alive() to anon, authenticated;

notify pgrst, 'reload schema';
