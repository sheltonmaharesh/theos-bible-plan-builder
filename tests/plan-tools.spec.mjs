// More of the plan page and settings: catching up when behind, backups and restore, CSV,
// light/dark and colour themes, Theora the angel and the progress picture switch. As a guest.
import { test, expect, open, createQuickPlan, newDevice, TODAY } from './fixtures.mjs';

const DAY = 86400e3;

/** Makes a plan today, then moves the clock on `days` days without reading. */
async function fallBehind(page, days) {
  await createQuickPlan(page, 'Gospels in 30 days');
  await page.clock.setFixedTime(new Date(TODAY.getTime() + days * DAY));
  await page.reload();
  await expect(page.locator('#tracker')).toBeVisible();
}

async function download(page, button) {
  const [dl] = await Promise.all([page.waitForEvent('download'), page.locator(button).click()]);
  const text = Buffer.concat(await (await dl.createReadStream()).toArray()).toString();
  return { name: dl.suggestedFilename(), text };
}

test.describe('Catching up', () => {
  test('X-01 after missed days, Restart from today moves the open readings to start today', async ({ page }) => {
    await fallBehind(page, 5);
    await expect(page.locator('.notice')).toContainText('5 readings from earlier days are still open');
    await page.locator('#restartBtn').click();
    await expect(page.locator('#toast')).toContainText('Open readings now start today');
    await expect(page.locator('.notice')).toHaveCount(0);
    await expect(page.locator('#todayBox, #tracker').first()).toContainText('Matthew 1');
  });

  test('X-02 Spread over the days left keeps the finish date', async ({ page }) => {
    await fallBehind(page, 5);
    await page.locator('#spreadBtn').click();
    await expect(page.locator('#toast')).toContainText('You still finish Mar 31, 2026');
    await expect(page.locator('.notice')).toHaveCount(0);
  });
});

test.describe('Backups and export', () => {
  test('X-03 a downloaded backup restores the plan and its ticks on another device', async ({ page, browser }, testInfo) => {
    await createQuickPlan(page, 'Gospels in 30 days');
    await page.locator('#list input[data-p="0"]').first().check();
    const b = await download(page, '#dlBackup');
    expect(b.name).toBe('Gospels in 30 days backup 2026-03-02.json');
    const other = await newDevice(browser, testInfo);
    await open(other.page, '/');
    await other.page.locator('#aGuest').click();
    await other.page.evaluate(() => document.getElementById('restoreBox').hidden = false);
    await other.page.locator('#restoreFile').setInputFiles({ name: 'backup.json', mimeType: 'application/json', buffer: Buffer.from(b.text) });
    await expect(other.page.locator('#toast')).toHaveText('Plan restored');
    await expect(other.page.locator('#tName')).toHaveText('Gospels in 30 days');
    await expect(other.page.locator('#list input[data-p="0"]').first()).toBeChecked();
    await other.done();
  });

  test('X-04 restoring text that is not a backup explains what to do', async ({ page }) => {
    await createQuickPlan(page, 'Gospels in 30 days');
    await page.evaluate(() => document.getElementById('restoreBox').hidden = false);
    await page.locator('#restoreTxt').fill('hello');
    await page.locator('#restoreGo').click();
    await expect(page.locator('#restoreErr')).toContainText('That doesn’t look like a backup from this planner');
  });

  test('X-05 Download CSV gives one row per reading day, ready for a spreadsheet', async ({ page }) => {
    await createQuickPlan(page, 'Gospels in 30 days');
    const c = await download(page, '#csvBtn');
    expect(c.name).toBe('Gospels in 30 days.csv');
    const lines = c.text.replace(/^\ufeff/, '').trim().split('\n');
    expect(lines[0]).toBe('"Date","Day","Readings","Minutes","Done"');
    expect(lines.length).toBe(31);
    expect(lines[1]).toContain('"2026-03-02","1","Matthew 1');
  });
});

test.describe('Settings', () => {
  test('X-06 dark mode and a colour theme are applied at once and kept after a reload', async ({ page }) => {
    await createQuickPlan(page, 'Gospels in 30 days');
    await page.locator('[data-nav="account"]').first().click();
    await page.locator('[data-mode="dark"]').click();
    await page.locator('.sw[data-pal="forest"]').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.locator('html')).toHaveAttribute('data-pal', 'forest');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.locator('html')).toHaveAttribute('data-pal', 'forest');
  });

  test('X-07 Theora can be hidden to a small halo and brought back', async ({ page }) => {
    await createQuickPlan(page, 'Gospels in 30 days');
    await page.locator('#agBody').click();
    await expect(page.locator('#agBub')).toBeVisible();
    await page.locator('#agHide').click();
    await expect(page.locator('#agBody')).toBeHidden();
    await expect(page.locator('#agMini')).toBeVisible();
    await page.locator('#agMini').click();
    await expect(page.locator('#agBody')).toBeVisible();
  });

  test('X-08 progress pictures can be switched off', async ({ page }) => {
    await createQuickPlan(page, 'Gospels in 30 days');
    await expect(page.locator('#buildSec')).toBeVisible();
    await page.locator('[data-nav="account"]').first().click();
    await page.locator('#progSel').selectOption('off');
    await page.locator('[data-nav="today"]').first().click();
    await expect(page.locator('#buildSec')).toBeHidden();
  });
});
