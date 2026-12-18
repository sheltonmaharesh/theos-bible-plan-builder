// Account quick menu: when signed in, the Account tab opens a small menu with the reader's name,
// Account settings, Download all my data, Contact & feedback and a clear Sign out.
// Runs against the stand-in database (fake-supabase.mjs): the real database is never used.
import { test, expect, open, startAsGuest, isPhone } from './fixtures.mjs';
import { FakeSupabase } from './fake-supabase.mjs';

const PW = 'correct horse 7';

/** Signs Jo Reader in (already signed in from last time) and opens the app. */
async function signedIn(page) {
  const db = new FakeSupabase();
  const u = db.addUser('jo@example.com', PW, { first_name: 'Jo', last_name: 'Reader' });
  await db.attach(page);
  await db.signInPage(page, u);
  await open(page, '/');
  await expect(page.locator('#builder')).toBeVisible();
  return db;
}

test.describe('Account quick menu', () => {
  test('AM-01 Account opens a menu with the name, email and a prominent Sign out', async ({ page }) => {
    await signedIn(page);
    const btn = page.locator('#navAcct');
    await expect(btn).toHaveAttribute('aria-haspopup', 'menu');
    await expect(btn).toHaveAttribute('aria-expanded', 'false');
    await btn.click();
    const menu = page.locator('#acctMenu');
    await expect(menu).toBeVisible();
    await expect(btn).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#amName')).toHaveText('Jo Reader');
    await expect(page.locator('#amEmail')).toHaveText('jo@example.com');
    await expect(page.getByRole('menuitem')).toHaveText(['Account settings', 'Download all my data', 'Contact & feedback', 'Sign out']);
    await expect(page.locator('#amOut')).toBeInViewport({ ratio: 1 });
    await expect(page.locator('#amSettings')).toBeFocused();
    // the page underneath has not changed
    await expect(page.locator('#builder')).toBeVisible();
    await expect(page.locator('#acctView')).toBeHidden();
    // clicking Account again closes it
    await btn.click();
    await expect(menu).toBeHidden();
    await expect(btn).toHaveAttribute('aria-expanded', 'false');
  });

  test('AM-02 Sign out in the menu signs the reader out', async ({ page }) => {
    await signedIn(page);
    await page.locator('#navAcct').click();
    await page.locator('#amOut').click();
    await expect(page.locator('#authForm')).toBeVisible();
    await expect(page.locator('#acctMenu')).toBeHidden();
    await expect(page.locator('#tabs')).toBeHidden();
  });

  test('AM-03 Account settings and Contact & feedback open their pages, Download saves the file', async ({ page }) => {
    await signedIn(page);
    await page.locator('#navAcct').click();
    await page.locator('#amSettings').click();
    await expect(page.locator('#acctView')).toBeVisible();
    await expect(page.locator('#acctMenu')).toBeHidden();
    await page.locator('#navAcct').click();
    const [dl] = await Promise.all([page.waitForEvent('download'), page.locator('#amExport').click()]);
    expect(dl.suggestedFilename()).toBe('Theora Bible plans 2026-03-02.json');
    await page.locator('#navAcct').click();
    await page.locator('#amContact').click();
    await expect(page.locator('#contactView')).toBeVisible();
  });

  test('AM-04 the menu works with the keyboard and closes on Escape or a click outside', async ({ page }) => {
    await signedIn(page);
    const btn = page.locator('#navAcct');
    await btn.focus();
    await page.keyboard.press('ArrowDown');
    await expect(page.locator('#acctMenu')).toBeVisible();
    await expect(page.locator('#amSettings')).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(page.locator('#amExport')).toBeFocused();
    await page.keyboard.press('End');
    await expect(page.locator('#amOut')).toBeFocused();
    await page.keyboard.press('ArrowDown'); // wraps round
    await expect(page.locator('#amSettings')).toBeFocused();
    await page.keyboard.press('ArrowUp');
    await expect(page.locator('#amOut')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.locator('#acctMenu')).toBeHidden();
    await expect(btn).toBeFocused();
    // Enter opens it too; a click elsewhere closes it
    await page.keyboard.press('Enter');
    await expect(page.locator('#acctMenu')).toBeVisible();
    await page.locator('#builder h1, #builder h2').first().click();
    await expect(page.locator('#acctMenu')).toBeHidden();
  });

  test('AM-05 the menu sits next to the Account tab and stays on screen', async ({ page }, testInfo) => {
    await signedIn(page);
    await page.locator('#navAcct').click();
    const m = await page.locator('#acctMenu').boundingBox();
    const b = await page.locator('#navAcct').boundingBox();
    const vw = page.viewportSize().width;
    expect(m.x).toBeGreaterThanOrEqual(0);
    expect(m.x + m.width).toBeLessThanOrEqual(vw);
    if (isPhone(testInfo)) expect(m.y + m.height).toBeLessThanOrEqual(b.y); // opens upwards from the bottom bar
    else expect(m.y).toBeGreaterThanOrEqual(b.y + b.height); // drops down from the header
  });

  test('AM-06 guests have no menu: the tab still goes straight to the page', async ({ page }) => {
    await startAsGuest(page);
    const btn = page.locator('#navAcct');
    await expect(btn).not.toHaveAttribute('aria-haspopup', /.*/);
    await btn.click();
    await expect(page.locator('#acctMenu')).toBeHidden();
    await expect(page.locator('#acctView')).toBeVisible();
  });
});

test.describe('Account quick menu in German', () => {
  test.use({ lang: 'de' });
  test('AM-07 the menu is fully in German', async ({ page }) => {
    await signedIn(page);
    await page.locator('#navAcct').click();
    await expect(page.getByRole('menuitem')).toHaveText(['Kontoeinstellungen', 'Alle meine Daten herunterladen', 'Kontakt & Feedback', 'Abmelden']);
    const miss = await page.evaluate(() => [...(window.__i18nMiss || [])]);
    expect(miss).toEqual([]);
  });
});
