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
drop policy if exists "read own plans" on public.plans;
create policy "read own plans"   on public.plans for select to authenticated using (auth.uid() = user_id);
drop policy if exists "add own plans" on public.plans;
create policy "add own plans"    on public.plans for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "change own plans" on public.plans;
create policy "change own plans" on public.plans for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "delete own plans" on public.plans;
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
drop policy if exists "anyone can send feedback" on public.feedback;
create policy "anyone can send feedback" on public.feedback for insert to anon, authenticated
  with check (user_id is null or user_id = auth.uid());
revoke all on public.feedback from anon, authenticated;
grant insert on public.feedback to anon, authenticated;

-- =====================================================================
-- Groups and accountability partners
-- People keep their own plans. Each person publishes a small progress
-- summary (no readings, no ticks) that only their group members and
-- accountability partners can read.
-- =====================================================================

create table if not exists public.progress (
  user_id      uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 60),
  plan_name    text check (char_length(plan_name) <= 80),
  data         jsonb not null,          -- totals + last ~120 days of due/done counts
  updated_at   timestamptz not null default now()
);

create table if not exists public.groups (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(name) between 1 and 60),
  code       text not null unique check (code ~ '^[A-Z2-9]{8}$'),
  owner      uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.group_members (
  group_id  uuid not null references public.groups(id) on delete cascade,
  user_id   uuid not null references auth.users(id) on delete cascade,
  role      text not null default 'member' check (role in ('leader','member')),
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);

create table if not exists public.partners (          -- one row per pair, a < b
  a          uuid not null references auth.users(id) on delete cascade,
  b          uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (a, b),
  check (a < b)
);

create table if not exists public.partner_invites (
  code       text primary key check (code ~ '^[A-Z2-9]{8}$'),
  owner      uuid not null default auth.uid() references auth.users(id) on delete cascade,
  expires_at timestamptz not null default now() + interval '14 days'
);

-- Helper checks (run with owner rights so the rules below don't loop)
create or replace function public.is_group_member(g uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.group_members m where m.group_id = g and m.user_id = auth.uid());
$$;
create or replace function public.is_group_leader(g uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.group_members m where m.group_id = g and m.user_id = auth.uid() and m.role = 'leader');
$$;
create or replace function public.can_see_progress(u uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select u = auth.uid()
      or exists (select 1 from public.partners p where (p.a = auth.uid() and p.b = u) or (p.b = auth.uid() and p.a = u))
      or exists (select 1 from public.group_members m1 join public.group_members m2 on m1.group_id = m2.group_id
                 where m1.user_id = auth.uid() and m2.user_id = u);
$$;

alter table public.progress        enable row level security;
alter table public.groups          enable row level security;
alter table public.group_members   enable row level security;
alter table public.partners        enable row level security;
alter table public.partner_invites enable row level security;

drop policy if exists "see own, group and partner progress" on public.progress;
create policy "see own, group and partner progress" on public.progress for select to authenticated using (public.can_see_progress(user_id));
drop policy if exists "write own progress" on public.progress;
create policy "write own progress"  on public.progress for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "update own progress" on public.progress;
create policy "update own progress" on public.progress for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "delete own progress" on public.progress;
create policy "delete own progress" on public.progress for delete to authenticated using (user_id = auth.uid());

drop policy if exists "members see their groups" on public.groups;
create policy "members see their groups"   on public.groups for select to authenticated using (public.is_group_member(id));
drop policy if exists "owner renames group" on public.groups;
create policy "owner renames group"        on public.groups for update to authenticated using (owner = auth.uid()) with check (owner = auth.uid());
drop policy if exists "owner deletes group" on public.groups;
create policy "owner deletes group"        on public.groups for delete to authenticated using (owner = auth.uid());

drop policy if exists "members see members" on public.group_members;
create policy "members see members"        on public.group_members for select to authenticated using (public.is_group_member(group_id));
drop policy if exists "leave or leader removes" on public.group_members;
create policy "leave or leader removes"    on public.group_members for delete to authenticated using (user_id = auth.uid() or public.is_group_leader(group_id));

drop policy if exists "see own partners" on public.partners;
create policy "see own partners"           on public.partners for select to authenticated using (auth.uid() in (a, b));
drop policy if exists "end a partnership" on public.partners;
create policy "end a partnership"          on public.partners for delete to authenticated using (auth.uid() in (a, b));

drop policy if exists "see own partner invites" on public.partner_invites;
create policy "see own partner invites"    on public.partner_invites for select to authenticated using (owner = auth.uid());
drop policy if exists "cancel own partner invites" on public.partner_invites;
create policy "cancel own partner invites" on public.partner_invites for delete to authenticated using (owner = auth.uid());

revoke all on public.progress, public.groups, public.group_members, public.partners, public.partner_invites from anon;
grant select, insert, update, delete on public.progress to authenticated;
grant select, update, delete on public.groups to authenticated;
grant select, delete on public.group_members, public.partners, public.partner_invites to authenticated;

-- Invite codes: 8 letters/digits without look-alikes (no 0/O, 1/I)
create or replace function public.new_code() returns text
language plpgsql volatile set search_path = '' as $$
declare alphabet text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; b bytea := decode(replace(gen_random_uuid()::text, '-', ''), 'hex'); r text := '';
begin
  for i in 0..7 loop r := r || substr(alphabet, (get_byte(b, i) % 32) + 1, 1); end loop;
  return r;
end $$;

create or replace function public.create_group(p_name text) returns table (id uuid, code text)
language plpgsql security definer set search_path = '' as $$
declare g uuid; c text;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  loop c := public.new_code(); exit when not exists (select 1 from public.groups x where x.code = c); end loop;
  insert into public.groups (name, code, owner) values (left(trim(p_name), 60), c, auth.uid()) returning groups.id into g;
  insert into public.group_members (group_id, user_id, role) values (g, auth.uid(), 'leader');
  return query select g, c;
end $$;

create or replace function public.peek_group(p_code text) returns table (name text, members int)
language sql stable security definer set search_path = '' as $$
  select g.name, (select count(*)::int from public.group_members m where m.group_id = g.id)
  from public.groups g where g.code = upper(trim(p_code));
$$;

create or replace function public.join_group(p_code text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare g uuid;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select x.id into g from public.groups x where x.code = upper(trim(p_code));
  if g is null then raise exception 'no group with that code'; end if;
  insert into public.group_members (group_id, user_id, role) values (g, auth.uid(), 'member') on conflict do nothing;
  return g;
end $$;

create or replace function public.create_partner_invite() returns text
language plpgsql security definer set search_path = '' as $$
declare c text;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  delete from public.partner_invites where expires_at < now();
  loop c := public.new_code(); exit when not exists (select 1 from public.partner_invites x where x.code = c); end loop;
  insert into public.partner_invites (code, owner) values (c, auth.uid());
  return c;
end $$;

create or replace function public.peek_partner(p_code text) returns text
language sql stable security definer set search_path = '' as $$
  select coalesce((select pr.display_name from public.progress pr where pr.user_id = i.owner), 'Someone')
  from public.partner_invites i where i.code = upper(trim(p_code)) and i.expires_at > now();
$$;

create or replace function public.accept_partner_invite(p_code text) returns text
language plpgsql security definer set search_path = '' as $$
declare o uuid;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select i.owner into o from public.partner_invites i where i.code = upper(trim(p_code)) and i.expires_at > now();
  if o is null then raise exception 'this invitation has expired or was already used'; end if;
  if o = auth.uid() then raise exception 'this is your own invitation'; end if;
  insert into public.partners (a, b) values (least(o, auth.uid()), greatest(o, auth.uid())) on conflict do nothing;
  delete from public.partner_invites where code = upper(trim(p_code));
  return coalesce((select pr.display_name from public.progress pr where pr.user_id = o), 'Your partner');
end $$;

revoke all on function public.new_code(), public.create_group(text), public.peek_group(text), public.join_group(text),
  public.create_partner_invite(), public.peek_partner(text), public.accept_partner_invite(text),
  public.is_group_member(uuid), public.is_group_leader(uuid), public.can_see_progress(uuid) from public, anon;
grant execute on function public.create_group(text), public.peek_group(text), public.join_group(text),
  public.create_partner_invite(), public.peek_partner(text), public.accept_partner_invite(text),
  public.is_group_member(uuid), public.is_group_leader(uuid), public.can_see_progress(uuid) to authenticated;

-- Tell the website's data service to pick up the new tables and functions right away
notify pgrst, 'reload schema';

-- ===================== Screenshots and files with feedback =====================
-- Up to 3 attachment paths per message
alter table public.feedback add column if not exists attachments text[] not null default '{}';
alter table public.feedback drop constraint if exists feedback_attachments_max3;
alter table public.feedback add constraint feedback_attachments_max3 check (cardinality(attachments) <= 3);

-- A private storage bucket: images and PDFs up to 5 MB
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('feedback', 'feedback', false, 5242880,
        array['image/png','image/jpeg','image/webp','image/gif','image/heic','image/heif','application/pdf'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- Anyone can upload into it; nobody can list or read files through the website.
-- The owner sees them in Supabase > Storage > feedback.
drop policy if exists "anyone can upload feedback files" on storage.objects;
create policy "anyone can upload feedback files" on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'feedback');

-- ============================================================
-- Keep-alive: stops the free project pausing after a quiet week
-- (called daily by .github/workflows/keep-alive.yml)
-- ============================================================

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
