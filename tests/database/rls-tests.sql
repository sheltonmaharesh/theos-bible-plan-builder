-- Privacy rules (Row Level Security) and invite functions of supabase/schema.sql, checked on a real Postgres.
-- Run by run.sh after supabase-shim.sql and the project's SQL files. Each check has an ID (DB-xx)
-- that matches tests/TEST-CASES.md. Readers: Ann and Ben (partners later), Cy (a stranger).
\set ON_ERROR_STOP on
\o /dev/null
\set ann '''aaaaaaaa-0000-4000-8000-000000000001'''
\set ben '''bbbbbbbb-0000-4000-8000-000000000002'''
\set cy  '''cccccccc-0000-4000-8000-000000000003'''

-- ---------- test helpers ----------
create schema t;
create table t.results (n serial, id text, ok boolean, what text);
create table t.vars (k text primary key, v text);
grant usage on schema t to public;
grant insert, select on t.results to public;
grant usage on sequence t.results_n_seq to public;
grant select, insert, update on t.vars to public;
create function t.ok(id text, cond boolean, what text) returns void language sql as
  $$ insert into t.results (id, ok, what) values (id, coalesce(cond, false), what) $$;
create function t.n(q text) returns bigint language plpgsql as
  $$ declare r bigint; begin execute 'select count(*) from (' || q || ') x' into r; return r; end $$;
-- passes when the statement fails with a message matching `pat`
create function t.throws(id text, stmt text, pat text, what text) returns void language plpgsql as $$
begin
  begin execute stmt;
  exception when others then
    perform t.ok(id, sqlerrm ~* pat, what || ' [' || sqlerrm || ']'); return;
  end;
  perform t.ok(id, false, what || ' [it was allowed]');
end $$;
-- number of rows a statement changed (0 when the rules hide the rows)
create function t.changed(stmt text) returns bigint language plpgsql as
  $$ declare r bigint; begin execute stmt; get diagnostics r = row_count; return r; end $$;
grant execute on all functions in schema t to public;

insert into auth.users (id, email, raw_user_meta_data) values
  (:ann, 'ann@example.com', '{"first_name":"Ann"}'), (:ben, 'ben@example.com', '{"first_name":"Ben"}'), (:cy, 'cy@example.com', '{}');

-- ---------- plans ----------
select set_config('request.jwt.claim.sub', :ann, false); set role authenticated;
insert into public.plans (user_id, id, data) values (:ann, 'p1', '{"id":"p1","name":"Ann plan"}');
insert into public.plans (id, data) values ('p2', '{"id":"p2"}');   -- user_id filled in from the sign-in
select t.ok('DB-01', t.n('select * from public.plans') = 2, 'a reader can save plans and sees them');
select t.throws('DB-02', format('insert into public.plans (user_id, id, data) values (%L, ''x'', ''{}'')', :ben), 'row-level security', 'a reader cannot save a plan under someone else''s account');
reset role;

select set_config('request.jwt.claim.sub', :ben, false); set role authenticated;
insert into public.plans (id, data) values ('b1', '{"id":"b1"}');
select t.ok('DB-03', t.n('select * from public.plans') = 1, 'another reader sees only their own plan, not Ann''s');
select t.ok('DB-03', t.changed(format('update public.plans set data = ''{}'' where user_id = %L', :ann)) = 0, 'another reader cannot change Ann''s plans');
select t.ok('DB-03', t.changed(format('delete from public.plans where user_id = %L', :ann)) = 0, 'another reader cannot delete Ann''s plans');
select t.throws('DB-03', format('update public.plans set user_id = %L where id = ''b1''', :ann), 'row-level security', 'a reader cannot hand a plan to someone else');
reset role;

select set_config('request.jwt.claim.sub', '', false); set role anon;
select t.throws('DB-04', 'select * from public.plans', 'permission denied', 'visitors who are not signed in cannot read plans');
select t.throws('DB-04', 'insert into public.plans (user_id, id, data) values (gen_random_uuid(), ''x'', ''{}'')', 'permission denied', 'visitors cannot save plans');
reset role;

-- ---------- contact messages ----------
set role anon;
insert into public.feedback (topic, message, page) values ('idea', 'Hello there', 'contact');
select t.ok('DB-05', true, 'a visitor can send a message');
select t.throws('DB-05', 'select * from public.feedback', 'permission denied', 'a visitor cannot read messages');
select t.throws('DB-06', 'insert into public.feedback (message) values (''hi'')', 'check constraint', 'a message needs at least 3 characters');
select t.throws('DB-06', 'insert into public.feedback (topic, message) values (''spam'', ''hello'')', 'check constraint', 'only the known topics are accepted');
select t.throws('DB-06', 'insert into public.feedback (message, attachments) values (''hello'', ''{a,b,c,d}'')', 'check constraint', 'at most 3 attachments');
select t.throws('DB-06', format('insert into public.feedback (message, user_id) values (''hello'', %L)', :ann), 'row-level security|foreign key', 'a visitor cannot send a message in someone else''s name');
reset role;
select set_config('request.jwt.claim.sub', :ann, false); set role authenticated;
insert into public.feedback (message) values ('From Ann''s account');
select t.throws('DB-05', 'select * from public.feedback', 'permission denied', 'a signed-in reader cannot read messages either');
reset role;
select t.ok('DB-05', (select user_id from public.feedback where message = 'From Ann''s account') = :ann::uuid, 'a signed-in reader''s message is linked to their account');

-- ---------- files sent with messages ----------
set role anon;
insert into storage.objects (bucket_id, name) values ('feedback', 'abc/1.png');
select t.ok('DB-07', true, 'a visitor can upload a screenshot into the feedback folder');
select t.ok('DB-07', t.n('select * from storage.objects') = 0, 'nobody can list or read uploaded files through the website');
select t.throws('DB-07', 'insert into storage.objects (bucket_id, name) values (''other'', ''x.png'')', 'row-level security', 'uploads go only into the feedback folder');
reset role;
select t.ok('DB-07', (select not public and file_size_limit = 5242880 from storage.buckets where id = 'feedback'), 'the feedback folder is private and takes files up to 5 MB');

-- ---------- groups ----------
select set_config('request.jwt.claim.sub', :ann, false); set role authenticated;
insert into public.progress (display_name, plan_name, data) values ('Ann', 'Gospels in 30 days', '{"v":1,"tw":100,"dw":10}');
select t.throws('DB-08', 'insert into public.groups (name, code, owner) values (''Mine'', ''ABCDEFGH'', auth.uid())', 'permission denied|row-level security', 'groups can only be made through create_group()');
insert into t.vars select 'g', id::text from public.create_group('  Church group  ');
insert into t.vars select 'code', code from public.groups;
select t.ok('DB-08', (select name = 'Church group' and code ~ '^[A-HJ-NP-Z2-9]{8}$' from public.groups), 'create_group() makes a group with a trimmed name and an 8-letter code without look-alike letters');
select t.ok('DB-08', (select role from public.group_members where user_id = auth.uid()) = 'leader', 'the maker of a group is its leader');
reset role;

select set_config('request.jwt.claim.sub', :ben, false); set role authenticated;
insert into public.progress (display_name, plan_name, data) values ('Ben', 'NT in 90 days', '{"v":1,"tw":100,"dw":50}');
select t.ok('DB-09', t.n('select * from public.groups') = 0, 'a group is invisible to people who are not in it');
select t.ok('DB-09', (select name = 'Church group' and members = 1 from public.peek_group((select lower(v) from t.vars where k = 'code'))), 'peek_group() shows the name and size for a valid code (any letter case)');
select t.ok('DB-09', t.n('select * from public.peek_group(''ZZZZZZZZ'')') = 0, 'peek_group() shows nothing for a wrong code');
select t.throws('DB-09', 'select public.join_group(''ZZZZZZZZ'')', 'no group with that code', 'join_group() refuses a wrong code');
select t.throws('DB-09', format('insert into public.group_members (group_id, user_id) values (%L, auth.uid())', (select v from t.vars where k = 'g')), 'permission denied|row-level security', 'nobody can add themselves to a group without the code');
select public.join_group((select v from t.vars where k = 'code'));
select public.join_group((select v from t.vars where k = 'code'));   -- twice does no harm
select t.ok('DB-09', t.n('select * from public.group_members') = 2, 'after joining, a member sees both members (joining twice adds no duplicate)');
select t.ok('DB-10', t.n(format('select * from public.progress where user_id = %L', :ann)) = 1, 'group members see each other''s progress summary');
select t.ok('DB-10', t.n(format('select * from public.plans where user_id = %L', :ann)) = 0, 'group members never see each other''s plans');
select t.ok('DB-11', t.changed(format('delete from public.group_members where user_id = %L', :ann)) = 0, 'a member cannot remove the leader');
select t.ok('DB-11', t.changed(format('update public.groups set name = ''Taken'' where id = %L', (select v from t.vars where k = 'g'))) = 0, 'a member cannot rename the group');
select t.ok('DB-11', t.changed(format('delete from public.groups where id = %L', (select v from t.vars where k = 'g'))) = 0, 'a member cannot delete the group');
reset role;

select set_config('request.jwt.claim.sub', :cy, false); set role authenticated;
select t.ok('DB-10', t.n('select * from public.progress') = 0, 'a stranger sees nobody''s progress');
select t.ok('DB-10', t.changed(format('update public.progress set display_name = ''x'' where user_id = %L', :ann)) = 0, 'nobody can change someone else''s progress summary');
reset role;

select set_config('request.jwt.claim.sub', :ann, false); set role authenticated;
select t.ok('DB-11', t.changed(format('delete from public.group_members where user_id = %L', :ben)) = 1, 'the leader can remove a member');
reset role;
select set_config('request.jwt.claim.sub', :ben, false); set role authenticated;
select t.ok('DB-10', t.n(format('select * from public.progress where user_id = %L', :ann)) = 0, 'after leaving a group, its members'' progress is hidden again');
select public.join_group((select v from t.vars where k = 'code'));
select t.ok('DB-11', t.changed(format('delete from public.group_members where user_id = %L', :ben)) = 1, 'a member can leave');
select public.join_group((select v from t.vars where k = 'code'));
reset role;
select set_config('request.jwt.claim.sub', :ann, false); set role authenticated;
select t.ok('DB-12', t.changed(format('delete from public.groups where id = %L', (select v from t.vars where k = 'g'))) = 1, 'the owner can delete the group');
reset role;
select t.ok('DB-12', (select count(*) from public.group_members) = 0, 'deleting a group removes all its members');

-- ---------- accountability partners ----------
select set_config('request.jwt.claim.sub', :ann, false); set role authenticated;
insert into t.vars values ('inv', public.create_partner_invite());
select t.ok('DB-13', (select v ~ '^[A-HJ-NP-Z2-9]{8}$' from t.vars where k = 'inv'), 'create_partner_invite() returns an 8-letter code');
select t.ok('DB-13', (select expires_at between now() + interval '13 days 23 hours' and now() + interval '14 days 1 hour' from public.partner_invites), 'a partner link is valid for 14 days');
select t.throws('DB-13', format('select public.accept_partner_invite(%L)', (select v from t.vars where k = 'inv')), 'your own invitation', 'you cannot accept your own partner link');
reset role;
select set_config('request.jwt.claim.sub', :ben, false); set role authenticated;
select t.ok('DB-13', t.n('select * from public.partner_invites') = 0, 'nobody else can list someone''s partner links');
select t.ok('DB-13', public.peek_partner((select v from t.vars where k = 'inv')) = 'Ann', 'peek_partner() shows who sent the link');
select t.ok('DB-13', public.accept_partner_invite((select v from t.vars where k = 'inv')) = 'Ann', 'accepting returns the partner''s name');
select t.ok('DB-13', t.n(format('select * from public.progress where user_id = %L', :ann)) = 1, 'partners see each other''s progress');
reset role;
select t.ok('DB-13', (select count(*) from public.partner_invites) = 0, 'a partner link works only once');
select t.ok('DB-13', (select a < b from public.partners), 'one row per pair, stored in order');
select set_config('request.jwt.claim.sub', :cy, false); set role authenticated;
select t.throws('DB-14', format('select public.accept_partner_invite(%L)', (select v from t.vars where k = 'inv')), 'expired or was already used', 'a used partner link is refused');
select t.ok('DB-14', t.n('select * from public.partners') = 0, 'strangers cannot see partnerships');
select t.ok('DB-14', t.changed('delete from public.partners') = 0, 'strangers cannot end a partnership');
select t.throws('DB-14', format('insert into public.partners (a, b) values (%L, %L)', :ann, :cy), 'permission denied|row-level security', 'nobody can make themselves a partner without a link');
reset role;
update public.partner_invites set expires_at = now() - interval '1 minute';
select set_config('request.jwt.claim.sub', :ann, false); set role authenticated;
insert into t.vars values ('old', public.create_partner_invite());
reset role;
update public.partner_invites set expires_at = now() - interval '1 minute' where code = (select v from t.vars where k = 'old');
select set_config('request.jwt.claim.sub', :cy, false); set role authenticated;
select t.ok('DB-14', public.peek_partner((select v from t.vars where k = 'old')) is null, 'an expired partner link shows nothing');
select t.throws('DB-14', format('select public.accept_partner_invite(%L)', (select v from t.vars where k = 'old')), 'expired', 'an expired partner link is refused');
reset role;
select set_config('request.jwt.claim.sub', :ben, false); set role authenticated;
select t.ok('DB-14', t.changed('delete from public.partners') = 1, 'either partner can end the partnership');
reset role;

-- ---------- functions are for signed-in readers only ----------
select set_config('request.jwt.claim.sub', '', false); set role anon;
select t.throws('DB-15', 'select public.create_group(''x'')', 'permission denied', 'visitors cannot make groups');
select t.throws('DB-15', 'select public.join_group(''ABCDEFGH'')', 'permission denied', 'visitors cannot join groups');
select t.throws('DB-15', 'select public.create_partner_invite()', 'permission denied', 'visitors cannot make partner links');
select t.throws('DB-15', 'select * from public.peek_group(''ABCDEFGH'')', 'permission denied', 'visitors cannot look up group codes');
select t.throws('DB-15', 'select public.delete_my_account()', 'permission denied', 'visitors cannot call delete_my_account()');
select t.throws('DB-15', 'select * from public.progress', 'permission denied', 'visitors cannot read progress');
reset role;

-- ---------- story for signed-in readers ----------
insert into public.members_content (key, body) values ('story.en', '<p>story</p>');
set role anon;
select t.throws('DB-16', 'select * from public.members_content', 'permission denied', 'visitors cannot read the members-only story');
reset role;
select set_config('request.jwt.claim.sub', :cy, false); set role authenticated;
select t.ok('DB-16', t.n('select * from public.members_content') = 1, 'signed-in readers can read the members-only story');
select t.ok('DB-16', t.changed('delete from public.members_content') = 0, 'signed-in readers cannot change it');
reset role;

-- ---------- keep-alive ----------
set role anon;
select t.ok('DB-17', public.keep_alive() is not null, 'the daily keep-alive call works without signing in');
select t.ok('DB-17', t.n('select * from public.heartbeat') = 0, 'the heartbeat table itself is not readable');
reset role;

-- ---------- owner dashboard and usage counts (supabase/admin-dashboard.sql) ----------
insert into public.app_admins (user_id) values (:ben);
set role anon; select set_config('request.jwt.claim.sub', '', false);
select t.throws('DB-19', 'select public.admin_stats()', 'permission denied', 'visitors cannot get the dashboard numbers');
select t.throws('DB-19', 'select * from public.usage_daily', 'permission denied', 'visitors cannot read the usage counts');
select t.throws('DB-19', 'select * from public.app_admins', 'permission denied', 'visitors cannot see who is admin');
select public.log_use(array['visit','page_read','not_a_feature']);
reset role;
select set_config('request.jwt.claim.sub', :cy, false); set role authenticated;
select t.ok('DB-19', public.is_app_admin() = false, 'a reader who is not the owner is not admin');
select t.throws('DB-19', 'select public.admin_stats()', 'admins only', 'a signed-in reader who is not the owner gets no numbers');
select t.throws('DB-19', 'select * from public.active_days', 'permission denied', 'readers cannot read the active-day records');
select t.throws('DB-19', format('insert into public.app_admins (user_id) values (%L)', :cy), 'permission denied', 'readers cannot make themselves admin');
select t.throws('DB-19', 'insert into public.usage_daily (day, feature, n) values (current_date, ''tick'', 999)', 'permission denied', 'readers cannot write counts directly');
select public.log_use(array['visit','tick','tick','pq_gospels','b_create_btn','zz_junk','b_Bad','pv_sch2000']);
reset role;
select set_config('request.jwt.claim.sub', :ann, false); set role authenticated;
select public.log_use(array['visit']);
reset role;
select set_config('request.jwt.claim.sub', :ben, false); set role authenticated;
select t.ok('DB-19', public.is_app_admin(), 'the owner is admin');
select public.log_use(array['visit','print']);
select t.ok('DB-19', (public.admin_stats()->'users'->>'total')::int = 3, 'the owner gets the numbers');
reset role;
select t.ok('DB-19', (select n from public.usage_daily where feature = 'visit_guest') = 1 and (select n from public.usage_daily where feature = 'visit') = 2
  and (select n from public.usage_daily where feature = 'tick') = 1, 'counts are daily totals: guest and signed-in visits apart, a repeated name counted once');
select t.ok('DB-19', not exists (select 1 from public.usage_daily where feature in ('not_a_feature','print')), 'unknown names and the owner''s own use are not counted');
select t.ok('DB-19', (select count(*) from public.usage_daily where feature in ('pq_gospels','b_create_btn','pv_sch2000')) = 3
  and not exists (select 1 from public.usage_daily where feature in ('zz_junk','b_Bad')), 'plan, button and setting names are counted only in their fixed shape');
set role anon; select set_config('request.jwt.claim.sub', '', false);
select public.log_use(array(select 'b_junk_' || (k * 40 + g) from generate_series(1, 40) g)) from generate_series(0, 19) k;
reset role;
select t.ok('DB-19', (select count(*) from public.usage_daily where day = (now() at time zone 'utc')::date) = 600, 'at most 600 different names are kept a day');
select t.ok('DB-19', (select count(*) from public.active_days) = 2 and not exists (select 1 from public.active_days where user_id = :ben), 'active days are noted for signed-in readers only, not for the owner');

-- ---------- Ask Theora daily limits ----------
set role anon;
select t.throws('DB-20', 'select public.ask_take()', 'permission denied', 'visitors cannot ask Theora');
select t.throws('DB-20', 'select * from public.ask_usage', 'permission denied', 'visitors cannot read the question counts');
reset role;
select set_config('request.jwt.claim.sub', :cy, false); set role authenticated;
select t.ok('DB-20', public.ask_left() = 10, 'a reader starts the day with 10 questions');
select t.ok('DB-20', (public.ask_take()->>'left')::int = 9, 'the first question leaves 9');
select public.ask_take() from generate_series(1, 8);
select t.ok('DB-20', public.ask_take() = '{"ok": true, "left": 0}'::jsonb, 'the 10th question is still allowed');
select t.ok('DB-20', public.ask_left() = 0, 'then none are left');
select t.ok('DB-20', public.ask_take() = '{"ok": false, "left": 0, "reason": "limit"}'::jsonb, 'the 11th question that day is refused');
select t.throws('DB-20', 'select * from public.ask_usage', 'permission denied', 'readers cannot read the counts');
select t.throws('DB-20', format('insert into public.ask_usage (user_id, day, n) values (%L, current_date, -50)', :cy), 'permission denied', 'readers cannot reset their own count');
reset role;
select set_config('request.jwt.claim.sub', :ben, false); set role authenticated;
select t.ok('DB-20', (public.ask_take()->>'left')::int = 49, 'the owner gets 50 questions a day');
reset role;
insert into public.ask_usage (user_id, day, n) values (:ann, (now() at time zone 'utc')::date, 289);
select set_config('request.jwt.claim.sub', :ann, false); set role authenticated;
select t.ok('DB-20', public.ask_take() = '{"ok": false, "reason": "site"}'::jsonb, 'once the whole site has asked 300 questions today, nobody can ask more');
reset role;
select t.ok('DB-20', (select n from public.ask_usage where user_id = :cy) = 10, 'only a count per reader and day is stored');

-- ---------- delete my account ----------
select set_config('request.jwt.claim.sub', :ann, false); set role authenticated;
select public.create_group('Ann group');
reset role;
select set_config('request.jwt.claim.sub', :ann, false); set role authenticated;
select public.delete_my_account();
reset role;
select t.ok('DB-18', (select count(*) from auth.users where id = :ann) = 0, 'delete_my_account() removes the account');
select t.ok('DB-18', (select count(*) from public.plans where user_id = :ann) = 0, 'and every plan');
select t.ok('DB-18', (select count(*) from public.progress where user_id = :ann) = 0, 'and the progress summary');
select t.ok('DB-18', (select count(*) from public.groups) = 0, 'and groups the reader owned');
select t.ok('DB-18', (select count(*) from public.partner_invites) = 0, 'and partner links');
select t.ok('DB-18', (select user_id is null from public.feedback where message = 'From Ann''s account'), 'messages stay, without the link to the account');
select t.ok('DB-18', (select count(*) from public.active_days where user_id = :ann) = 0, 'and the days the reader opened the planner');
select t.ok('DB-18', (select count(*) from public.ask_usage where user_id = :ann) = 0, 'and the reader''s question counts');
select t.ok('DB-18', (select count(*) from public.plans where user_id = :ben) = 1, 'other readers'' plans are untouched');

-- ---------- report ----------
\o
\pset footer off
select id, case when ok then 'ok' else 'FAILED' end as result, what from t.results order by n;
select count(*) filter (where ok) as passed, count(*) filter (where not ok) as failed from t.results;
do $$ begin if exists (select 1 from t.results where not ok) then raise exception 'database tests failed'; end if; end $$;
