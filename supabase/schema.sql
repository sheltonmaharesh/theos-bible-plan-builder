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

-- Contact & feedback messages.
-- Anyone (signed in or not) can send a message; nobody can read messages
-- through the website. The owner reads them in Supabase > Table Editor > feedback.
create table if not exists public.feedback (
  id         uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id    uuid default auth.uid() references auth.users(id) on delete set null,
  name       text check (char_length(name) <= 80),
  email      text check (char_length(email) <= 120),
  topic      text not null default 'feedback' check (topic in ('feedback','idea','problem','question','other')),
  message    text not null check (char_length(message) between 3 and 2000),
  page       text check (char_length(page) <= 40)
);
alter table public.feedback enable row level security;
create policy "anyone can send feedback" on public.feedback for insert to anon, authenticated
  with check (user_id is null or user_id = auth.uid());
revoke all on public.feedback from anon, authenticated;
grant insert on public.feedback to anon, authenticated;
