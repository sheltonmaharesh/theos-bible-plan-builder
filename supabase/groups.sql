-- Theo's Bible plan builder: add Groups and accountability partners to an existing setup.
-- Run once in Supabase > SQL Editor > New query > Run. (Already included in schema.sql for new setups.)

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
