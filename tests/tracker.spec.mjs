// The plan page: ticking readings, progress, skipping, list/calendar, edit, several plans, delete, print.
import { test, expect, createQuickPlan, startAsGuest } from './fixtures.mjs';

test.describe('Plan page', () => {
  test('K-01 ticking a reading raises the progress and survives a reload', async ({ page }) => {
    await createQuickPlan(page, 'Gospels in 30 days');
    const first = page.locator('#list input[data-p="0"]').first();
    await first.check();
    await expect(page.locator('#list input[data-p="0"]').first()).toBeChecked();
    await expect(page.locator('#tPct')).not.toHaveText('0%');
    const pct = await page.locator('#tPct').innerText();
    await page.reload();
    await expect(page.locator('#list input[data-p="0"]').first()).toBeChecked();
    await expect(page.locator('#tPct')).toHaveText(pct);
  });

  test('K-02 unticking a reading takes the progress back to 0%', async ({ page }) => {
    await createQuickPlan(page, 'Gospels in 30 days');
    const first = page.locator('#list input[data-p="0"]').first();
    await first.check();
    await expect(page.locator('#tPct')).not.toHaveText('0%');
    await page.locator('#list input[data-p="0"]').first().uncheck();
    await expect(page.locator('#tPct')).toHaveText('0%');
  });

  test('K-03 ticking every reading reaches 100%', async ({ page }) => {
    await createQuickPlan(page, 'Psalms & Proverbs in 30 days');
    const n = await page.locator('#list input[type=checkbox]').count();
    for (let i = 0; i < n; i++) {
      // Theora (the angel) floats over the list after a tick, as she should; click the box directly
      await page.locator('#list input[type=checkbox]:not(:checked)').first().dispatchEvent('click');
    }
    await expect(page.locator('#tPct')).toHaveText('100%');
  });

  test('K-04 reading links open BibleGateway in a new tab', async ({ page }) => {
    await createQuickPlan(page, 'Gospels in 30 days');
    const a = page.locator('#list .ref a').first();
    await expect(a).toHaveAttribute('href', /biblegateway\.com\/passage\/\?search=Matthew/);
    await expect(a).toHaveAttribute('target', '_blank');
  });

  test('K-05 Skip today moves the reading on by one day (push plan back)', async ({ page }) => {
    await createQuickPlan(page, 'Gospels in 30 days');
    const skip = page.locator('[data-skip]').first();
    await expect(skip).toBeVisible();
    const firstDate = await page.locator('#row0 .dt b').innerText();
    await skip.click();
    await expect(page.locator('#row0 .dt b')).not.toHaveText(firstDate);
  });

  test('K-06 the list can be switched to a calendar and back', async ({ page }) => {
    await createQuickPlan(page, 'Gospels in 30 days');
    await page.locator('#view').selectOption('cal');
    await expect(page.locator('#calBox')).toBeVisible();
    await expect(page.locator('#calBox input[data-day]').first()).toBeVisible();
    await page.locator('#view').selectOption('list');
    await expect(page.locator('#list')).toBeVisible();
  });

  test('K-06b a new visitor sees the calendar with a month progress bar, and it stays after a refresh', async ({ page }) => {
    // undo the fixture's List preference (it runs first on the first load only)
    await page.addInitScript(() => {
      sessionStorage.setItem('calDefault', '1');
      if (!sessionStorage.getItem('cleared')) { sessionStorage.setItem('cleared', '1'); localStorage.removeItem('brp.view'); }
    });
    await createQuickPlan(page, 'Gospels in 30 days');
    await expect(page.locator('#view')).toHaveValue('cal');
    await expect(page.locator('#calBox')).toBeVisible();
    await expect(page.locator('#list')).toBeHidden();
    await expect(page.locator('#calBox .calprog .mcount')).toHaveText(/^0 of \d+ days read$/);
    await page.locator('#calBox input[data-day]').first().check();
    await expect(page.locator('#calBox .calprog .mcount')).toHaveText(/^1 of \d+ days read$/);
    await page.reload();
    await expect(page.locator('#calBox')).toBeVisible();
    await page.locator('#view').selectOption('list');
    await page.reload();
    await expect(page.locator('#view')).toHaveValue('list');
    await expect(page.locator('#list')).toBeVisible();
  });

  test('K-07 "Still to read" hides finished days', async ({ page }) => {
    await createQuickPlan(page, 'Gospels in 30 days');
    await page.locator('#list input[data-p="0"]').first().check();
    await page.locator('#filter').selectOption('open');
    await expect(page.locator('#row0')).toHaveCount(0);
    await expect(page.locator('#row1')).toBeVisible();
  });

  test('K-08 Edit plan keeps ticked readings', async ({ page }) => {
    await createQuickPlan(page, 'Gospels in 30 days');
    await page.locator('#list input[data-p="0"]').first().check();
    await page.locator('#editPlan').click();
    await expect(page.locator('#bTitle')).toHaveText('Edit your plan');
    await expect(page.locator('#editNote')).toContainText('You have read 1 of');
    await page.locator('#spanChips [data-span="50"]').click();
    await page.locator('#createBtn').click();
    await expect(page.locator('#tracker')).toBeVisible();
    await expect(page.locator('#list input[data-p="0"]').first()).toBeChecked();
  });

  test('K-09 Cancel on Edit plan changes nothing', async ({ page }) => {
    await createQuickPlan(page, 'Gospels in 30 days');
    await page.locator('#editPlan').click();
    await page.locator('#editCancel').click();
    await expect(page.locator('#tracker')).toBeVisible();
    await expect(page.locator('#tName')).toHaveText('Gospels in 30 days');
  });

  test('K-10 two plans can be kept and switched between', async ({ page }) => {
    await createQuickPlan(page, 'Gospels in 30 days');
    await page.goto('/new');
    await page.locator('#quick .pc', { hasText: 'New Testament in 90 days' }).first().click();
    await page.locator('#createBtn').click();
    await expect(page.locator('#tName')).toHaveText('New Testament in 90 days');
    await expect(page.locator('#switchPlan')).toBeVisible();
    const other = await page.locator('#switchPlan option', { hasText: 'Gospels in 30 days' }).getAttribute('value');
    await page.locator('#switchPlan').selectOption(other);
    await expect(page.locator('#tName')).toHaveText('Gospels in 30 days');
  });

  test('K-11 Delete this plan needs two taps', async ({ page }) => {
    await createQuickPlan(page, 'Gospels in 30 days');
    const del = page.locator('#delBtn');
    await del.click();
    await expect(del).toHaveText('Tap again to delete for good');
    await del.click();
    await expect(page.locator('#builder')).toBeVisible();
    expect(await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('brp.plans') || '{}')).length)).toBe(0);
  });

  test('K-12 My plans lists the plan', async ({ page }) => {
    await createQuickPlan(page, 'Gospels in 30 days');
    await page.goto('/plans');
    await expect(page.locator('#plansView')).toBeVisible();
    await expect(page.locator('#plansView')).toContainText('Gospels in 30 days');
  });

  test('K-13 Print opens a printable plan with a tick box for every reading', async ({ page }) => {
    await createQuickPlan(page, 'Gospels in 30 days');
    await page.evaluate(() => { window.print = () => { window.__printed = true; }; });
    await page.locator('#printBtn').click();
    await expect(page.locator('#printBox')).toBeVisible();
    await page.locator('#printGo').click();
    await expect.poll(() => page.evaluate(() => !!window.__printed)).toBe(true);
    await expect(page.locator('#printDoc')).toContainText('Matthew');
  });

  test('K-14 a 1-year plan has a reading on every day, shown month by month', async ({ page }) => {
    await createQuickPlan(page, 'Bible in a year');
    const days = await page.evaluate(() => Object.values(JSON.parse(localStorage.getItem('brp.plans')))[0].portions.length);
    expect(days).toBe(365);
    await expect(page.locator('#list details.mo')).toHaveCount(13); // 2 March 2026 to 1 March 2027
    // a closed month opens to show its days
    const may = page.locator('#list details.mo').nth(2);
    await may.locator('summary').click();
    await expect(may.locator('.row').first()).toBeVisible();
  });
});

test.describe('Signed-out guards', () => {
  test('K-15 a guest who wipes the browser storage is back on the start page', async ({ page }) => {
    await startAsGuest(page);
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await expect(page.locator('#auth')).toBeVisible();
  });
});
