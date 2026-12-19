// The reading streak ("Daily manna" on Today, the top "reading streak" figure and the streak shared with groups/partners).
// All tests run on Wednesday 20 Jan 2027, with a plan that started four weeks earlier.
import { test, expect, createQuickPlan } from './fixtures.mjs';

const ALL = [1, 1, 1, 1, 1, 1, 1], WEEKDAYS = [0, 1, 1, 1, 1, 1, 0];

/** Sets the reading days (Sun..Sat), skipped and pushed-back days, and ticks one reading on each of `ticked` (days before today). */
async function setUp(page, { ticked = [], dow = ALL, skipped = [], rest = [] }) {
  await page.evaluate(({ ticked, dow, skipped, rest }) => {
    const ps = JSON.parse(localStorage.getItem('brp.plans')), t = Math.floor(Date.UTC(2027, 0, 20) / 864e5);
    for (const id in ps) {
      const p = ps[id]; p.s.start = t - 28; p.s.dow = dow.map(Boolean); p.skipped = skipped.map(o => t - o); p.rest = rest.map(o => t - o);
      p.portions.forEach(q => { q.x = q.x.map(() => 0); q.d -= 28; });
      ticked.forEach((o, k) => { const q = p.portions[k]; q.x = q.x.map(() => t - o); });
    }
    localStorage.setItem('brp.plans', JSON.stringify(ps));
  }, { ticked, dow, skipped, rest });
  await page.reload();
  await expect(page.locator('.lamp')).toBeVisible();
}
const lamp = page => page.locator('.lamp h3');
const figure = page => page.locator('#tFigs > div').nth(3);

test.describe('Reading streak', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(new Date('2027-01-20T10:00:00'));
    await createQuickPlan(page, 'Bible in a year');
  });

  test('ST-01 days in a row count, and today stays open until it is over', async ({ page }) => {
    await setUp(page, { ticked: [1, 2, 3, 4, 5] });
    await expect(lamp(page)).toHaveText('5-day reading streak');
    await expect(figure(page)).toContainText('5 days');
    await expect(page.locator('.lweek .ld')).toHaveCount(7);
    await expect(page.locator('.lweek .ld').last()).toHaveClass(/open/);
  });

  test('ST-02 days off don\'t break the streak, and Daily manna shows one slot per reading day', async ({ page }) => {
    await setUp(page, { ticked: [1, 2, 5, 6, 7, 8, 9], dow: WEEKDAYS });
    await expect(lamp(page)).toHaveText('7-day reading streak');
    await expect(figure(page)).toContainText('7 days');
    await expect(page.locator('.lweek .ld')).toHaveCount(5);
    await expect(page.locator('.lweek .ld b')).toHaveText(['Th', 'Fr', 'Mo', 'Tu', 'We']);
  });

  test('ST-03 a missed reading day starts the streak again (no grace day)', async ({ page }) => {
    await setUp(page, { ticked: [0, 1, 3, 4, 5] });
    await expect(lamp(page)).toHaveText('2-day reading streak');
    await expect(figure(page)).toContainText('2 days');
    await expect(page.locator('.lweek .ld.miss')).toHaveCount(2); // 2 days ago and 6 days ago
    await expect(page.locator('.lweek .ld.grace')).toHaveCount(0);
    await expect(page.locator('.lnote')).toContainText('Best: 3 days');
  });

  test('ST-04 a skipped day starts the streak again, and the best streak shows only when higher', async ({ page }) => {
    await setUp(page, { ticked: [0, 1, 3, 4, 5], skipped: [2] });
    await expect(lamp(page)).toHaveText('2-day reading streak');
    await expect(figure(page)).toContainText('2 days');
    await expect(page.locator('.lnote')).toHaveText('Best: 3 days');
    await setUp(page, { ticked: [0, 1, 2] });
    await expect(page.locator('.lnote')).toHaveCount(0);
  });

  test('ST-05 "Restart from today" moves the readings but doesn\'t save the streak', async ({ page }) => {
    await setUp(page, { ticked: [3, 4, 5] });
    await expect(lamp(page)).toHaveText('Gather your manna again today');
    await page.locator('#restartBtn').click();
    await expect(lamp(page)).toHaveText('Gather your manna again today');
  });

  test('ST-07 the basket fills with manna as the streak grows', async ({ page }) => {
    await setUp(page, {});
    await expect(page.locator('.lamp .lk')).toHaveText('Daily manna');
    await expect(lamp(page)).toHaveText('Gather today’s manna');
    await expect(page.locator('.lamp .lpic ellipse.mn')).toHaveCount(0);
    await setUp(page, { ticked: [1, 2, 3, 4, 5, 6, 7] });
    expect(await page.locator('.lamp .lpic ellipse.mn').count()).toBe(10);
    // a boy gathers the manna
    await expect(page.locator('.lamp .lpic .boy')).toHaveCount(1);
  });

  test('ST-06 several readings on one day count as one day', async ({ page }) => {
    await setUp(page, { ticked: [0, 0, 0] });
    await expect(lamp(page)).toHaveText('1-day reading streak');
    await expect(figure(page)).toContainText('1 day');
  });
});
