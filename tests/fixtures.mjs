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
    await page.clock.setFixedTime(TODAY);
    // Only the first load gets the language; a later switch with the EN/DE button must stick.
    await page.addInitScript((l) => {
      if (!localStorage.getItem('brp.lang')) localStorage.setItem('brp.lang', JSON.stringify(l));
      // the "Support it" pop-up must not cover what a test is doing
      localStorage.setItem('brp.giveNever', '1');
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
