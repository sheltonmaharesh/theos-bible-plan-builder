// The daily-reading layout and the quick fixes from the December 2026 UX review:
// today's reading first, a compact header, one pop-up at a time, a quieter Theora, one name.
import { readFileSync } from 'node:fs';
import { test, expect, open, createQuickPlan, startAsGuest, isPhone } from './fixtures.mjs';

const root = new URL('..', import.meta.url).pathname;

test.describe('Today first', () => {
  test('UX-01 the plan page opens with the plan and its progress on top, and today’s reading right below', async ({ page }) => {
    await createQuickPlan(page, 'Gospels in 30 days');
    const card = page.locator('#todayBox .tcard');
    await expect(card).toContainText('Today’s reading');
    await expect(card).toContainText('Day 1 of 30');
    await expect(card).toContainText('Matthew 1');
    await expect(page.locator('#todayOpen')).toHaveAttribute('href', /biblegateway\.com.*Matthew/);
    const progY = (await page.locator('#progSec').boundingBox()).y;
    const todayY = (await page.locator('#todaySec').boundingBox()).y;
    expect(progY).toBeLessThan(todayY);
    expect(await page.evaluate(() => document.getElementById('progSec').nextElementSibling.id)).toBe('todaySec');
  });

  test('UX-02 “Mark as read” ticks today’s reading, and the streak says “1-day reading streak”', async ({ page }) => {
    await createQuickPlan(page, 'Gospels in 30 days');
    await page.locator('#todayDone').click();
    await expect(page.locator('#todayBox .tdone')).toHaveText('All read for today. Well done!');
    await expect(page.locator('#todayBox .trd input[type=checkbox]').first()).toBeChecked();
    await expect(page.locator('#todayBox .lamp h3')).toHaveText('1-day reading streak');
    await expect(page.locator('#todayBox .lnote')).toHaveCount(0); // best = current, so no separate "Best" line
  });

  test('UX-03 Ask Theora sits once in today’s card, as a button', async ({ page }) => {
    await createQuickPlan(page, 'Gospels in 30 days');
    await expect(page.locator('#todayBox .askq')).toHaveCount(1);
    await page.locator('#todayAsk').click();
    await expect(page.locator('#qaBox')).toBeVisible();
    await expect(page.locator('#qaAbout')).toContainText('Matthew 1');
  });

  test('UX-14 each number shows once on the plan page: % read, finish date and streak are not repeated', async ({ page }) => {
    await createQuickPlan(page, 'Gospels in 30 days');
    await page.locator('#todayDone').click();
    await expect(page.locator('#todayBox .lamp h3')).toHaveText('1-day reading streak');
    await expect(page.locator('#tlbar, #tlax, #todayBox .tstat')).toHaveCount(0); // old timeline bar and today's number cards
    await expect(page.locator('#tFigs')).not.toContainText('streak');
    await expect(page.locator('#pjour .jstats')).not.toContainText('You’ve read');
    await expect(page.locator('#pjour .jstats')).toContainText('Target for today');
    const pct = (await page.locator('#tPct').textContent()).trim();
    // the % read appears once (the Journey's own "Target for today" % is a different number that can match on day 1)
    const text = await page.locator('#tracker').evaluate(el => { const c = el.cloneNode(true); c.querySelectorAll('.jstats').forEach(j => j.remove()); return c.innerText || c.textContent; });
    expect(text.split(pct).length - 1).toBe(1);
  });

  test('UX-04 the % says what it measures', async ({ page }) => {
    await createQuickPlan(page, 'Gospels in 30 days');
    await expect(page.locator('#tPctSub')).toHaveText('of the plan’s text read · 0 of 30 days done');
    await expect(page.locator('#tPctSub')).toHaveAttribute('title', /length of the readings/);
  });
});

test.describe('Compact header', () => {
  test('UX-05 the main tabs are Today, My plans, Progress, Together and Account, on one row', async ({ page }, testInfo) => {
    await createQuickPlan(page, 'Gospels in 30 days');
    const tabs = page.locator('#tabs button');
    await expect(tabs).toHaveText([/Today/, /My plans/, /Progress/, /Together/, /Sign in|Account/]);
    if (!isPhone(testInfo)) {
      const ys = await tabs.evaluateAll((bs) => bs.map((b) => Math.round(b.getBoundingClientRect().top)));
      const brandY = await page.locator('header.top .brand').evaluate((b) => b.getBoundingClientRect().top);
      expect(new Set(ys).size).toBe(1);
      expect(Math.abs(ys[0] - brandY)).toBeLessThan(30); // same row as the name
    }
    await expect(page.locator('#moreBtn')).toBeVisible();
  });

  test('UX-06 Today jumps to today’s reading; Progress goes back to the top', async ({ page }) => {
    await createQuickPlan(page, 'Gospels in 30 days');
    await page.locator('#tabs [data-nav="today"]').click();
    await expect(page.locator('#todayBox .tcard')).toBeInViewport();
    await page.locator('#tabs [data-nav="progress"]').click();
    await expect(page.locator('#tabs [data-nav="progress"]')).toHaveAttribute('aria-current', 'page');
    await expect(page.locator('#progSec')).toBeInViewport();
  });

  test('UX-07 the More menu switches the language', async ({ page }) => {
    await startAsGuest(page);
    await page.locator('#moreBtn').click();
    await page.locator('#mmLang').click();
    await expect(page.locator('#moreBtn')).toBeVisible();
    await page.locator('#moreBtn').click();
    await expect(page.locator('#mmLang')).toHaveText('English');
    await expect(page.locator('#mmRead')).toHaveText('Wie man die Bibel liest');
  });

  test('UX-08 the More menu closes with Escape and gives focus back', async ({ page }) => {
    await startAsGuest(page);
    await page.locator('#moreBtn').focus();
    await page.keyboard.press('ArrowDown');
    await expect(page.locator('#mmRead')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.locator('#moreMenu')).toBeHidden();
    await expect(page.locator('#moreBtn')).toBeFocused();
  });
});

test.describe('Pop-ups and Theora', () => {
  test('UX-09 only one pop-up is open at a time', async ({ page }) => {
    await createQuickPlan(page, 'Gospels in 30 days');
    await page.locator('#todayAsk').click();
    await expect(page.locator('#qaBox')).toBeVisible();
    await page.evaluate(() => openGive(false));
    await expect(page.locator('#giveBox')).toBeVisible();
    await expect(page.locator('#qaBox')).toBeHidden();
    expect(await page.locator('.ov:not([hidden])').count()).toBe(1);
  });

  test('UX-10 Theora does not speak up over an open pop-up, and steps aside when one opens', async ({ page }) => {
    await createQuickPlan(page, 'Gospels in 30 days');
    await page.locator('#agBody').click();
    await expect(page.locator('#agBub')).toBeVisible();
    await page.locator('#todayAsk').click();
    await expect(page.locator('#agBub')).toBeHidden();
    await page.evaluate(() => angelSay({ auto: 1, msg: 'Hello' }));
    await expect(page.locator('#agBub')).toBeHidden();
  });

  test('UX-11 a message Theora starts herself folds away; one you open stays', async ({ page }, testInfo) => {
    test.skip(isPhone(testInfo), 'timing is the same on both; runs once');
    test.setTimeout(60_000);
    await createQuickPlan(page, 'Gospels in 30 days');
    await page.evaluate(() => angelSay({ auto: 1, msg: 'Hello' }));
    await expect(page.locator('#agBub')).toBeVisible();
    await page.mouse.move(5, 5);
    await expect(page.locator('#agBub')).toBeHidden({ timeout: 15_000 });
    await page.locator('#agBody').click();
    await expect(page.locator('#agBub')).toBeVisible();
    await page.mouse.move(5, 5);
    await page.waitForTimeout(11_000);
    await expect(page.locator('#agBub')).toBeVisible();
  });
});

test.describe('One name', () => {
  test('UX-12 the app is called Theora everywhere: header, footer, tab title and public files', async ({ page }) => {
    await createQuickPlan(page, 'Gospels in 30 days');
    await expect(page.locator('header.top .brand')).toHaveText('Theora');
    await expect(page.locator('#siteFoot .fbrand')).toContainText('Theora');
    await expect(page).toHaveTitle(/Theora/);
    for (const f of ['index.html', 'privacy.html', 'site.webmanifest']) {
      expect(readFileSync(root + f, 'utf8'), f).not.toMatch(/Theo[’']s Bible/);
    }
  });
});

test.describe('German', () => {
  test.use({ lang: 'de' });
  test('UX-13 today’s card and the More menu are in German', async ({ page }) => {
    await startAsGuest(page);
    await page.locator('#quick .pc').first().click();
    await page.locator('#createBtn').click();
    await expect(page.locator('#todayBox .tcard')).toContainText('Heutige Lesung');
    await expect(page.locator('#todayBox .tcard')).toContainText('Tag 1 von');
    await expect(page.locator('#todayDone')).toHaveText('Als gelesen markieren');
    await expect(page.locator('#todayOpen')).toHaveText('Heutigen Bibeltext lesen');
    await page.locator('#moreBtn').click();
    await expect(page.locator('#mmLang')).toHaveText('English');
    expect(await page.evaluate(() => [...new Set(window.__i18nMiss || [])])).toEqual([]);
  });
});

test.describe('Start page', () => {
  test('LP-01 the start page leads with “Start reading for free”; signing in is a small header button', async ({ page }) => {
    await open(page, '/');
    await expect(page.locator('#auth h1')).toHaveText('Deeper in Scripture. Closer to God.');
    await expect(page.locator('#aStart')).toHaveText('Start reading for free');
    await expect(page.locator('#aStart')).toBeInViewport();
    await expect(page.locator('#auth .noacct')).toContainText('No account needed');
    await expect(page.locator('#topSignIn')).toBeVisible();
    await expect(page.locator('#authForm')).not.toBeInViewport(); // the form is further down, not on the first screen
  });

  test('LP-02 “Start reading for free” opens the plan builder as a guest', async ({ page }) => {
    await open(page, '/');
    await page.locator('#aStart').click();
    await expect(page.locator('#builder')).toBeVisible();
    await expect(page.locator('#topSignIn')).toBeHidden();
    expect(await page.evaluate(() => localStorage.getItem('brp.guest'))).toBe('1');
  });

  test('LP-03 the three plan doors start that plan straight away', async ({ page }) => {
    await open(page, '/');
    await expect(page.locator('#fTiles .ftile')).toHaveCount(3);
    await page.locator('#fTiles .ftile', { hasText: 'New believers' }).click();
    await expect(page.locator('#builder')).toBeVisible();
    await expect(page.locator('#quick .pc[aria-pressed=true]').first()).toContainText('Gospels in 30 days');
  });

  test('LP-04 the header Sign in button takes you to the sign-in form', async ({ page }) => {
    await open(page, '/');
    await page.locator('#topSignIn').click();
    await expect(page.locator('#aEmail')).toBeFocused();
    await expect(page.locator('#authForm')).toBeInViewport();
    await expect(page.locator('#aH')).toHaveText('Welcome back');
  });
});

test.describe('Start page in German', () => {
  test.use({ lang: 'de' });
  test('LP-05 the start page is in German, with no untranslated text', async ({ page }) => {
    await open(page, '/');
    await expect(page.locator('#aStart')).toHaveText('Kostenlos mit dem Lesen beginnen');
    await expect(page.locator('#topSignIn')).toHaveText('Anmelden');
    await page.locator('#topSignIn').click();
    expect(await page.evaluate(() => [...new Set(window.__i18nMiss || [])])).toEqual([]);
  });
});

test.describe('Plan builder in four steps', () => {
  test('BS-01 the builder shows four steps, with the finer choices folded under Advanced', async ({ page }) => {
    await startAsGuest(page);
    await expect(page.locator('#builder h2:has(> i)')).toHaveText([/What would you like to read\?/, /How much time do you have\?/, /When would you like to read\?/, /Review and start/]);
    await expect(page.locator('#advBox')).not.toHaveAttribute('open', '');
    await expect(page.locator('#books')).toBeHidden();
    await expect(page.locator('#styles')).toBeHidden();
    await expect(page.locator('#ver')).toBeHidden();
    await expect(page.locator('#start')).toBeVisible();
    await expect(page.locator('#pname')).toBeVisible();
    await page.locator('#advBox summary').click();
    await expect(page.locator('#books')).toBeVisible();
    await expect(page.locator('#styles')).toBeVisible();
    await expect(page.locator('#ver')).toBeVisible();
  });

  test('BS-02 Build your own opens Advanced settings', async ({ page }) => {
    await startAsGuest(page);
    await page.locator('#quick .byo').click();
    await expect(page.locator('#advBox')).toHaveAttribute('open', '');
    await expect(page.locator('#books')).toBeVisible();
  });

  test('BS-03 “5, 10, 15 or 20 minutes” sets minutes a day', async ({ page }) => {
    await startAsGuest(page);
    await page.locator('#paceMin').click();
    await page.locator('#minChips [data-mins="10"]').click();
    await expect(page.locator('#minChips [data-mins="10"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#minWk')).toHaveValue('10');
    await expect(page.locator('#minWe')).toHaveValue('10');
    await page.locator('#createBtn').click();
    await expect(page.locator('#tracker')).toBeVisible();
  });
});

test.describe('Plan builder in German', () => {
  test.use({ lang: 'de' });
  test('BS-04 the four steps and Advanced settings are in German', async ({ page }) => {
    await startAsGuest(page);
    await expect(page.locator('#builder h2:has(> i)').first()).toContainText('Was möchtest du lesen?');
    await expect(page.locator('#advBox summary')).toContainText('Erweiterte Einstellungen');
    await page.locator('#advBox summary').click();
    expect(await page.evaluate(() => [...new Set(window.__i18nMiss || [])])).toEqual([]);
  });
});
