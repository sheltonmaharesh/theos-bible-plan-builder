-- Theo's Bible plan builder: owner queries
-- Run in Supabase > SQL Editor. The SQL Editor runs as the database owner, so it sees all accounts.
-- Plans and messages hold personal (and religious) data: use these only to run and support the service.

-- 3. Totals only (no names)
with readings as (
  select p.user_id,
         (rd.reading->>1)::int as words,
         coalesce((po.portion->'x'->>(rd.n::int - 1))::int, 0) as ticked_day
  from public.plans p
  cross join lateral jsonb_array_elements(p.data->'portions') as po(portion)
  cross join lateral jsonb_array_elements(po.portion->'r') with ordinality as rd(reading, n)
)
select
  (select count(*) from auth.users)                                   as accounts,
  (select count(*) from public.plans)                                 as plans,
  count(distinct user_id) filter (where ticked_day >= current_date - date '1970-01-01' - 7) as active_last_7_days,
  count(*) filter (where ticked_day > 0)                              as readings_ticked_in_total
from readings;

-- 1. Who has signed up
select
  u.raw_user_meta_data->>'first_name'  as first_name,
  u.raw_user_meta_data->>'last_name'   as last_name,
  u.email,
  u.created_at::date                   as signed_up,
  u.email_confirmed_at is not null     as email_confirmed,
  u.last_sign_in_at::date              as last_sign_in
from auth.users u
order by u.created_at desc;

-- 2. Each person's plans and how far they are
with readings as (
  select p.user_id, p.id as plan_id, p.data->>'name' as plan_name, p.updated_at,
         (po.portion->>'d')::int                                   as due_day,
         (rd.reading->>1)::int                                     as words,
         coalesce((po.portion->'x'->>(rd.n::int - 1))::int, 0)     as ticked_day
  from public.plans p
  cross join lateral jsonb_array_elements(p.data->'portions') as po(portion)
  cross join lateral jsonb_array_elements(po.portion->'r') with ordinality as rd(reading, n)
)
select
  u.raw_user_meta_data->>'first_name' || coalesce(' ' || nullif(u.raw_user_meta_data->>'last_name',''), '') as name,
  u.email,
  r.plan_name                                                         as plan,
  round(100.0 * sum(words) filter (where ticked_day > 0) / nullif(sum(words),0), 1) as percent_read,
  count(*) filter (where ticked_day > 0)                              as readings_done,
  count(*)                                                            as readings_total,
  count(*) filter (where ticked_day = 0 and due_day < current_date - date '1970-01-01') as readings_overdue,
  date '1970-01-01' + max(ticked_day) filter (where ticked_day > 0)   as last_ticked,
  date '1970-01-01' + max(due_day)                                    as finishes,
  max(r.updated_at)::date                                             as last_saved
from readings r
join auth.users u on u.id = r.user_id
group by u.id, u.email, name, r.plan_id, r.plan_name
order by last_saved desc;

-- 4. Contact & feedback messages, newest first
select created_at::timestamp(0) as sent, topic, name, email, message
from public.feedback
order by created_at desc;
