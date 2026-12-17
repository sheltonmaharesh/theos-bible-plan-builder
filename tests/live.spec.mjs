// Read-only checks of the published site (https://theorabible.com) and its real database.
// They only run when LIVE_URL is set:  LIVE_URL=https://theorabible.com npx playwright test live --project=desktop
// Nothing is written: no account is made, no message sent, no plan saved online. A guest plan is made
// only in the test browser's own storage.
import { test as base, expect } from '@playwright/test';

const LIVE = process.env.LIVE_URL;
const SB = 'https://zexpezpcexmlfkikbyjl.supabase.co';
const KEY = 'sb_publishable_19wO-fPOGZYB_mT85PXbGQ_9jCTFwL2';
const test = base.extend({});
test.skip(!LIVE, 'set LIVE_URL to check the published site');
test.use({ baseURL: LIVE });

test.describe('Live site', () => {
  test('LV-01 every page address opens the app', async ({ request }) => {
    for (const p of ['/', '/story', '/about', '/how-to-read', '/contact', '/new', '/plans', '/together', '/account']) {
      const r = await request.get(p);
      expect(r.status(), p).toBe(200);
      expect(await r.text(), p).toContain('Theo’s Bible plan builder');
    }
    expect((await request.get('/privacy.html')).status()).toBe(200);
    expect((await request.get('/bible-data.json')).headers()['cache-control']).toContain('max-age=86400');
  });

  test('LV-02 the security headers are sent', async ({ request }) => {
    const h = (await request.get('/')).headers();
    expect(h['x-frame-options']).toBe('DENY');
    expect(h['x-content-type-options']).toBe('nosniff');
    expect(h['referrer-policy']).toBe('strict-origin-when-cross-origin');
  });

  test('LV-03 the old pages.dev address forwards to theorabible.com, keeping the page and query', async ({ request }) => {
    const r = await request.get('https://theos-bible-plan.pages.dev/how-to-read?x=1', { maxRedirects: 0 });
    expect([301, 302, 308]).toContain(r.status());
    expect(r.headers().location).toBe('https://theorabible.com/how-to-read?x=1');
  });

  test('LV-04 a visitor can build a guest plan and tick a reading', async ({ page }) => {
    await page.goto('/');
    await page.locator('#aGuest').click();
    await page.locator('#quick .pc', { hasText: 'Gospels in 30 days' }).first().click();
    await page.locator('#createBtn').click();
    await expect(page.locator('#tracker')).toBeVisible();
    await page.locator('#list input[data-p="0"]').first().check();
    await expect(page.locator('#tPct')).not.toHaveText('0%');
  });

  test('LV-05 signing in with a wrong password reaches the real sign-in service and is refused', async ({ page }) => {
    await page.goto('/');
    await page.locator('#aEmail').fill('nobody-test@example.com');
    await page.locator('#aPw').fill('wrong-password-123');
    await page.locator('#aGo').click();
    await expect(page.locator('#aMsg')).toHaveText('That email and password don’t match.');
  });

  test('LV-06 the real database refuses visitors who are not signed in', async ({ request }) => {
    const headers = { apikey: KEY };
    for (const t of ['plans', 'feedback', 'progress', 'groups', 'group_members', 'partners', 'partner_invites']) {
      const r = await request.get(`${SB}/rest/v1/${t}?select=*&limit=1`, { headers });
      expect(r.status(), t).toBe(401); // permission denied (a 404 would mean the table is missing)
    }
    for (const f of ['create_group', 'join_group', 'peek_group', 'create_partner_invite', 'delete_my_account']) {
      const r = await request.post(`${SB}/rest/v1/rpc/${f}`, { headers, data: {} });
      expect(r.status(), f).toBe(401);
    }
  });

  test('LV-07 the members-only story table exists', async ({ request }) => {
    const r = await request.get(`${SB}/rest/v1/members_content?select=key&limit=1`, { headers: { apikey: KEY } });
    expect(r.status(), await r.text()).not.toBe(404);
  });
});
