// Shared set-up for every test.
// - The date is fixed (Monday 2 March 2026, 10:00) so plans and dates are the same on every run.
// - The online database (Supabase) is blocked: the tests use the app without an account.
// - Any JavaScript error on the page fails the test.
// - `lang` picks English or German before the page loads.
import { test as base, expect } from '@playwright/test';

export const TODAY = new Date('2026-03-02T10:00:00');

export const test = base.extend({
  lang: ['en', { option: true }],
  page: async ({ page, lang }, use, testInfo) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route(/supabase\.co/, (r) => r.abort());
    // The Cloudflare Turnstile script loads from an external host and rejects the
    // localhost test origin; block it so it never loads (prod serves it normally).
    await page.route(/challenges\.cloudflare\.com/, (r) => r.abort());
    await page.clock.setFixedTime(TODAY);
    // Only the first load gets the language; a later switch with the EN/DE button must stick.
    await page.addInitScript((l) => {
      if (!localStorage.getItem('brp.lang')) localStorage.setItem('brp.lang', JSON.stringify(l));
      // the "Support it" pop-up must not cover what a test is doing
      localStorage.setItem('brp.giveNever', '1');
      // most tests were written for the List view; the Calendar default has its own tests (K-06)
      if (!localStorage.getItem('brp.view') && !sessionStorage.getItem('calDefault')) localStorage.setItem('brp.view', JSON.stringify('list'));
    }, lang);
    await use(page);
    expect(errors, `JavaScript errors on the page in "${testInfo.title}"`).toEqual([]);
  },
});
export { expect };

export const isPhone = (testInfo) => testInfo.project.name === 'phone';

/** The ids of the <main> views that are showing. */
export async function visibleViews(page) {
  return page.evaluate(() => [...document.querySelectorAll('main')].filter((m) => !m.hidden).map((m) => m.id));
}

/** Open the app and wait until it has loaded the Bible index. */
export async function open(page, path = '/') {
  await page.goto(path);
  await expect(page.locator('#loading')).toBeHidden({ timeout: 20_000 });
}

/** Open the app and choose "Try it without an account". Ends on the plan builder. */
export async function startAsGuest(page) {
  await open(page, '/');
  await page.locator('#aGuest').click();
  await expect(page.locator('#builder')).toBeVisible();
}

/** Build a ready-made plan by the name on its card, as a guest. Ends on the plan page. */
export async function createQuickPlan(page, name) {
  await startAsGuest(page);
  await page.locator('#quick .pc', { hasText: name }).first().click();
  await page.locator('#createBtn').click();
  await expect(page.locator('#tracker')).toBeVisible();
}

/** Stays on the page until the sign-in form is showing (start page, signed out). */
export async function openSignIn(page, path = '/') {
  await open(page, path);
  await expect(page.locator('#authForm')).toBeVisible();
}

/** Signs in through the form, as a reader would. */
export async function signInWithForm(page, email, password) {
  await page.locator('[data-atab="in"]').click();
  await page.locator('#aEmail').fill(email);
  await page.locator('#aPw').fill(password);
  await page.locator('#aGo').click();
}

/**
 * A second phone or computer: its own browser storage, the same fixed date and screen as the test,
 * and the same check for JavaScript errors. Call `done()` at the end of the test.
 */
export async function newDevice(browser, testInfo, lang = 'en') {
  const u = testInfo.project.use;
  const ctx = await browser.newContext({ baseURL: u.baseURL, viewport: u.viewport, userAgent: u.userAgent,
    deviceScaleFactor: u.deviceScaleFactor, isMobile: u.isMobile, hasTouch: u.hasTouch });
  await ctx.route(/supabase\.co/, (r) => r.abort());
  await ctx.route(/challenges\.cloudflare\.com/, (r) => r.abort());
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.clock.setFixedTime(TODAY);
  await page.addInitScript((l) => {
    if (!localStorage.getItem('brp.lang')) localStorage.setItem('brp.lang', JSON.stringify(l));
    localStorage.setItem('brp.giveNever', '1');
    if (!localStorage.getItem('brp.view')) localStorage.setItem('brp.view', JSON.stringify('list'));
  }, lang);
  return { page, ctx, done: async () => { await ctx.close(); expect(errors, 'JavaScript errors on the second device').toEqual([]); } };
}

/** Opens "Advanced settings" in the plan builder (books, reading order, pace and translation). */
export async function openAdvanced(page) {
  const adv = page.locator('#advBox');
  if (!(await adv.evaluate((d) => d.open))) await adv.locator('summary').click();
  await expect(page.locator('#books')).toBeVisible();
}
