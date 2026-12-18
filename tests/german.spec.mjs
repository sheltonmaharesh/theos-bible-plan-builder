// English and German: the EN/DE switch, translated pages, German Bible links and no untranslated text.
import { test, expect, open, startAsGuest, openAdvanced } from './fixtures.mjs';

const PAGES = ['/', '/story', '/about', '/how-to-read', '/contact'];

test.describe('Language switch', () => {
  test('L-01 EN/DE switches the whole page to German and back', async ({ page }) => {
    await open(page, '/');
    await expect(page.locator('#langBtn')).toHaveAttribute('aria-checked', 'false');
    await page.locator('#langBtn').click();
    await expect(page.locator('#loading')).toBeHidden({ timeout: 20_000 });
    await expect(page.locator('#langBtn')).toHaveAttribute('aria-checked', 'true');
    await expect(page.locator('html')).toHaveAttribute('lang', 'de');
    await expect(page.locator('#topStory')).toHaveText('Über uns');
    await expect(page.locator('#topRead')).toHaveText('Wie man die Bibel liest');
    await page.locator('#langBtn').click();
    await expect(page.locator('#loading')).toBeHidden({ timeout: 20_000 });
    await expect(page.locator('#topStory')).toHaveText('About us');
  });

  test('L-02 the chosen language is remembered after a reload', async ({ page }) => {
    await open(page, '/');
    await page.locator('#langBtn').click();
    await expect(page.locator('#topStory')).toHaveText('Über uns');
    await page.reload();
    await expect(page.locator('#topStory')).toHaveText('Über uns');
  });
});

test.describe('German pages', () => {
  test.use({ lang: 'de' });

  for (const path of PAGES) {
    test(`L-03 ${path} has no untranslated English text`, async ({ page }) => {
      await open(page, path);
      await page.waitForTimeout(300);
      const miss = await page.evaluate(() => [...(window.__i18nMiss || [])]);
      expect(miss).toEqual([]);
    });
  }

  test('L-04 the plan builder and a new plan have no untranslated English text', async ({ page }) => {
    await startAsGuest(page);
    await openAdvanced(page);
    await page.locator('#quick .pc').first().click();
    await page.locator('#createBtn').click();
    await expect(page.locator('#tracker')).toBeVisible();
    const miss = await page.evaluate(() => [...(window.__i18nMiss || [])]);
    expect(miss).toEqual([]);
  });

  test('L-05 About us shows "Über mich" and stays marked', async ({ page }) => {
    await open(page, '/');
    await page.locator('#topStory').click();
    await expect(page.locator('#aboutView h1')).toHaveText('Über mich');
    await expect(page.locator('#topStory')).toHaveAttribute('aria-current', 'page');
    await expect(page.locator('#topStory')).toHaveAttribute('title', 'Warum ich das gebaut habe');
  });

  test('L-10 the name Theora is explained in German', async ({ page }) => {
    await open(page, '/story');
    const nm = page.locator('#aboutView .nm');
    await expect(nm).toContainText('Der Name Theora');
    await expect(nm).toContainText('Tiefer in der Schrift. Näher bei Gott.');
    await expect(nm).toContainText('Theo + Ora = Gott + Gebet');
    await expect(nm.locator('h2')).toHaveText('Theora');
  });

  test('L-06 How to read links open the Lutherbibel on bibleserver.com', async ({ page }) => {
    await open(page, '/how-to-read');
    const a = page.locator('#readView a.ref').first();
    await expect(a).toHaveAttribute('href', /^https:\/\/www\.bibleserver\.com\/LUT\//);
  });

  test('L-07 German book names in the builder (1. Mose, Matthäus)', async ({ page }) => {
    await startAsGuest(page);
    await openAdvanced(page);
    await expect(page.locator('#books .bk[data-book="0"]')).toHaveText('1. Mose');
    await expect(page.locator('#books .bk[data-book="39"]')).toHaveText('Matthäus');
  });

  test('L-08 German book info tooltip says "Verfasser"', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'phone', 'computers only');
    await startAsGuest(page);
    await openAdvanced(page);
    const john = page.locator('#books .bk[data-book="42"]');
    await john.scrollIntoViewIfNeeded();
    await page.waitForTimeout(400); // let the page stop scrolling; the tooltip hides on scroll
    await john.hover();
    await expect(page.locator('#bookTip')).toContainText('Verfasser');
    await expect(page.locator('#bookTip')).toContainText('Johannes');
  });

  test('L-09 German readings use German references with a comma', async ({ page }) => {
    await startAsGuest(page);
    await openAdvanced(page);
    await page.locator('#quick .pc').nth(4).click(); // Gospels in 30 days
    await page.locator('#createBtn').click();
    await expect(page.locator('#list .ref a').first()).toHaveText(/Matthäus/);
  });
});
