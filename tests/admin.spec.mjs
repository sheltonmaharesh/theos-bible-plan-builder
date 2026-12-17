// Owner dashboard (/admin) and the privacy-friendly usage counts.
// The real protection is in the database (admin_stats() answers only accounts in app_admins);
// these tests check what the page does with each answer, and that usage counts carry no personal data.
import { test, expect, open, startAsGuest } from './fixtures.mjs';
import { readFileSync } from 'node:fs';

const USER = { id: '00000000-0000-4000-8000-000000000001', aud: 'authenticated', role: 'authenticated', email: 'owner@example.com',
  user_metadata: { first_name: 'Test', last_name: 'Owner' }, app_metadata: { provider: 'email' }, created_at: '2026-01-01T00:00:00Z' };
const SESSION = { access_token: 'test-token', token_type: 'bearer', expires_in: 3600, expires_at: 4102444800, refresh_token: 'test-refresh', user: USER };

const day = (n) => new Date(Date.UTC(2026, 1, 1 + n)).toISOString().slice(0, 10);
const STATS = {
  generated_at: '2026-03-02T09:00:00Z',
  tracking_since: day(25),
  users: { total: 42, confirmed: 40, new_7d: 5, new_30d: 12, with_plan: 30, plans: 37 },
  new_per_week: Array.from({ length: 12 }, (_, i) => ({ week: day(i * 7 - 50), n: i % 4 })),
  together: { groups: 3, users_in_groups: 11, avg_group_size: 3.7, partner_pairs: 4, users_with_partner: 8, users_together: 16, sharing_progress: 14 },
  activity: { readers_today: 9, readers_7d: 18, readers_30d: 25, opened_today: 7, opened_7d: 15, opened_30d: 22,
    repeat_readers: 24, repeat_readers_30d: 19, regular_readers_30d: 10, returning_30d: 13, ticks_total: 1234 },
  daily: Array.from({ length: 30 }, (_, i) => ({ day: day(i), readers: (i * 7) % 11, opened: i >= 25 ? 6 : 0, guests: i >= 25 ? 3 : 0 })),
  pace: { on_track: 12, a_bit_behind: 6, behind: 8, finished: 2, not_started: 2 },
  features_30d: { tick: 60, visit: 40, page_read: 9, group_join: 2 },
  features_all: { tick: 60, visit: 40, page_read: 9, group_join: 2, print: 1 },
};

/** Signs a stand-in reader in and answers the database calls. `admin` decides what the database says. */
async function signIn(page, { admin = true, stats = STATS } = {}) {
  const rpc = [];
  await page.addInitScript((s) => localStorage.setItem('sb-zexpezpcexmlfkikbyjl-auth-token', JSON.stringify(s)), SESSION);
  await page.route(/supabase\.co/, async (route) => {
    const req = route.request(), url = new URL(req.url());
    if (url.pathname === '/auth/v1/user') return route.fulfill({ json: USER });
    if (url.pathname === '/auth/v1/token') return route.fulfill({ json: SESSION });
    if (url.pathname.startsWith('/rest/v1/rpc/')) {
      const name = url.pathname.split('/').pop();
      rpc.push({ name, body: req.postDataJSON(), auth: req.headers().authorization });
      if (name === 'is_app_admin') return route.fulfill({ json: admin });
      if (name === 'admin_stats') return admin ? route.fulfill({ json: stats })
        : route.fulfill({ status: 403, json: { code: '42501', message: 'admins only', details: null, hint: null } });
      return route.fulfill({ status: 204, body: '' });
    }
    if (url.pathname.startsWith('/rest/v1/')) return route.fulfill({ status: req.method() === 'GET' ? 200 : 201, json: [] });
    return route.fulfill({ json: {} });
  });
  return rpc;
}

test.describe('Owner dashboard', () => {
  test('A-01 the owner sees the dashboard with numbers and charts', async ({ page }) => {
    const rpc = await signIn(page);
    await open(page, '/admin');
    await expect(page.locator('#adminView')).toBeVisible();
    await expect(page.locator('#adminView h1')).toHaveText('Dashboard');
    await expect(page.locator('#adminView .adt', { hasText: 'Accounts' }).first().locator('b')).toHaveText('42');
    await expect(page.locator('#adminView .adt', { hasText: 'Keeping up' }).locator('b')).toHaveText('50%'); // (12+2)/28
    await expect(page.locator('#adminView .adt', { hasText: 'With a partner' }).first().locator('b')).toHaveText('8');
    await expect(page.locator('#adminView svg.adsvg')).toHaveCount(2);
    await expect(page.locator('#adminView .adbars tr').first()).toContainText('Ticked a reading');
    await page.locator('[data-admr=all]').click();
    await expect(page.locator('#adminView .adbars tr')).toHaveCount(5);
    const asked = rpc.find((r) => r.name === 'admin_stats');
    expect(asked.auth).toBe('Bearer test-token');
    await expect(page).toHaveTitle(/Dashboard/);
  });

  test('A-02 someone else signed in gets “only for the site owner” and no numbers', async ({ page }) => {
    await signIn(page, { admin: false });
    await open(page, '/admin');
    await expect(page.locator('#adminView')).toContainText('only for the site owner');
    await expect(page.locator('#adminView .adt')).toHaveCount(0);
    await page.goto('/account');
    await expect(page.locator('#acctView')).toBeVisible();
    await expect(page.locator('#admLinkP')).toBeHidden();
  });

  test('AM-08 the Account menu shows the dashboard only to the owner', async ({ page }) => {
    await signIn(page);
    await open(page, '/');
    await page.locator('#navAcct').click();
    await expect(page.getByRole('menuitem')).toHaveText(['Account settings', 'Dashboard (only you see this)', 'Download all my data', 'Contact & feedback', 'Sign out']);
    await page.locator('#amAdmin').click();
    await expect(page.locator('#adminView')).toBeVisible();
  });

  test('AM-09 someone else signed in has no dashboard item in the Account menu', async ({ page }) => {
    await signIn(page, { admin: false });
    await open(page, '/');
    await page.locator('#navAcct').click();
    await expect(page.locator('#amAdmin')).toBeHidden();
    await expect(page.getByRole('menuitem')).toHaveCount(4);
  });

  test('A-03 the Account page links to the dashboard only for the owner', async ({ page }) => {
    await signIn(page);
    await open(page, '/account');
    await expect(page.locator('#admLinkP a')).toBeVisible();
    await page.locator('#admLinkP a').click();
    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.locator('#adminView')).toBeVisible();
  });

  test('A-04 a visitor who is not signed in never sees the dashboard', async ({ page }) => {
    await open(page, '/admin');
    await expect(page.locator('#adminView')).toBeHidden();
    await expect(page.locator('#auth')).toBeVisible();
  });
});

test.describe('Usage counts', () => {
  test('A-05 counts are sent once per feature per day, as names only', async ({ page }) => {
    const rpc = await signIn(page, { admin: false });
    await open(page, '/');
    await page.goto('/how-to-read');
    await page.goto('/how-to-read');
    await expect(page.locator('#readView')).toBeVisible();
    await expect.poll(() => rpc.filter((r) => r.name === 'log_use').flatMap((r) => r.body.p_features)).toContain('page_read');
    const sent = rpc.filter((r) => r.name === 'log_use').flatMap((r) => r.body.p_features);
    expect(sent.filter((f) => f === 'page_read')).toHaveLength(1);
    expect(sent.filter((f) => f === 'visit')).toHaveLength(1);
    for (const r of rpc.filter((x) => x.name === 'log_use')) {
      expect(Object.keys(r.body)).toEqual(['p_features']);
      for (const f of r.body.p_features) expect(f).toMatch(/^[a-z][a-z0-9_]{1,47}$/);
    }
  });

  test('A-07 the About me page, Give and Theora are counted', async ({ page }) => {
    const rpc = await signIn(page, { admin: false });
    await open(page, '/story');
    await expect(page.locator('#aboutView')).toBeVisible();
    await page.locator('#abGive').click();
    await expect(page.locator('#giveBox')).toBeVisible();
    await page.locator('#gClose').click();
    await page.goto('/account');
    await page.locator('#angelTog').uncheck();
    const sent = () => rpc.filter((r) => r.name === 'log_use').flatMap((r) => r.body.p_features);
    for (const f of ['page_about', 'give_open', 'angel_hide']) await expect.poll(sent).toContain(f);
  });

  test('A-08 every counted feature is allowed by the database and named on the dashboard', async () => {
    const src = (f) => readFileSync(new URL('../source/' + f, import.meta.url), 'utf8');
    const app = src('app.js'), admin = src('admin.js');
    const sql = readFileSync(new URL('../supabase/admin-dashboard.sql', import.meta.url), 'utf8');
    const allowed = new Set(sql.match(/allowed constant text\[\] := array\[([^\]]*)\]/)[1].match(/'([a-z_]+)'/g).map((x) => x.slice(1, -1)));
    const named = new Set([...admin.match(/const ADM_FEAT=\{([\s\S]*?)\n\};/)[1].matchAll(/([a-z_]+):'/g)].map((m) => m[1]));
    const used = new Set([...app.matchAll(/track\((?:[^)]*?\?)?'([a-z_]+)'(?::'([a-z_]+)')?\)/g)].flatMap((m) => m.slice(1).filter(Boolean)));
    for (const v of Object.keys(JSON.parse('{' + app.match(/const PATHS=\{([^}]*)\}/)[1].replace(/(\w+):/g, '"$1":').replace(/'/g, '"') + '}'))) if (v !== 'admin') used.add('page_' + v);
    used.add('visit_guest');
    expect(used.size).toBeGreaterThan(40);
    for (const f of used) { expect(allowed, `${f} is not in the log_use() allowlist`).toContain(f); expect(named, `${f} has no dashboard label`).toContain(f); }
  });

  test('A-09 plans and buttons are counted: which plan, how it is set up, reading in it', async ({ page }) => {
    const rpc = await signIn(page, { admin: false });
    await open(page, '/new');
    await page.locator('#quick .pc', { hasText: 'Gospels in 30 days' }).first().click();
    await page.locator('#createBtn').click();
    await expect(page.locator('#tracker')).toBeVisible();
    await page.locator('#tracker input[data-p]').first().check();
    const sent = () => rpc.filter((r) => r.name === 'log_use').flatMap((r) => r.body.p_features);
    for (const f of ['b_quick_gospels', 'b_create_btn', 'pq_gospels', 'ps_bible', 'pl_month', 'pb_chosen', 'pp_days', 'pt_gospels', 'tick'])
      await expect.poll(sent).toContain(f);
    // names only: never a typed value, a plan name or an id
    const all = sent();
    expect(all.some((f) => /gospels_in|[0-9a-f]{8}/.test(f))).toBe(false);
  });

  test('A-10 the dashboard shows plans, plan set-up, buttons and settings with readable names', async ({ page }) => {
    const features = { tick: 60, visit: 40, pq_gospels: 7, pq_custom: 3, pt_gospels: 5, pf_gospels: 1, ps_bible: 9, pl_month: 6, pv_nkjv: 4,
      po_daily_psalm: 2, b_create_btn: 8, b_quick_gospels: 7, b_d_nav_plans: 3, o_ver: 2 };
    await signIn(page, { stats: { ...STATS, features_30d: features } });
    await open(page, '/admin');
    const card = (h) => page.locator('#adminView .adcard', { has: page.getByRole('heading', { level: 2, name: h, exact: true }) });
    await expect(card('Most used features').locator('.adbars tr')).toHaveCount(2);
    await expect(card('Plans').locator('.adbars').first()).toContainText('Gospels in 30 days');
    await expect(card('Plans')).toContainText('Built their own');
    await expect(card('How new plans are set up')).toContainText('Up to a month');
    await expect(card('How new plans are set up')).toContainText('Bible version: NKJV');
    await expect(card('Buttons and settings')).toContainText('Plan card: Gospels in 30 days');
    await expect(card('Buttons and settings')).toContainText('(create_btn)');
  });

  test('A-06 the planner works as normal when counting is not possible', async ({ page }) => {
    await startAsGuest(page); // the database is switched off here, so every count fails quietly
    await page.locator('#quick .pc').first().click();
    await page.locator('#createBtn').click();
    await expect(page.locator('#tracker')).toBeVisible();
  });
});
