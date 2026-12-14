-- Theo's Bible plan builder: database setup for Supabase
-- Run once in Supabase > SQL Editor > New query > Run.

-- One row per reading plan, owned by the person who made it.
-- "data" holds the whole plan as JSON: settings, every day's readings,
-- which readings are ticked (and when), skipped days and the planned curve.
create table if not exists public.plans (
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id         text not null,
  data       jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

-- Row Level Security: each person can only see and change their own plans.
alter table public.plans enable row level security;
create policy "read own plans"   on public.plans for select to authenticated using (auth.uid() = user_id);
create policy "add own plans"    on public.plans for insert to authenticated with check (auth.uid() = user_id);
create policy "change own plans" on public.plans for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "delete own plans" on public.plans for delete to authenticated using (auth.uid() = user_id);
revoke all on public.plans from anon;
grant select, insert, update, delete on public.plans to authenticated;

-- "Delete my account" button: removes the signed-in person and, through the
-- foreign key above, all their plans.
create or replace function public.delete_my_account() returns void
language sql security definer set search_path = '' as $$
  delete from auth.users where id = auth.uid();
$$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
