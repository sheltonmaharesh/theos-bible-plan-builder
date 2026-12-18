// The How to read the Bible page, and the author/summary info for each book
// (hover tooltip on computers, tap pop-up on phones).
import { test, expect, open, startAsGuest, openAdvanced, isPhone } from './fixtures.mjs';

/**
 * Rest the mouse on a book. The tooltip hides itself whenever the page scrolls (as it should),
 * so first bring the book into view and wait until the page has stopped scrolling, as a person would.
 */
async function hoverBook(page, locator) {
  await locator.scrollIntoViewIfNeeded();
  await page.waitForFunction(() => new Promise((ok) => {
    const y = scrollY;
    requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => ok(scrollY === y), 120)));
  }));
  await locator.hover();
}

test.describe('How to read the Bible', () => {
  test('HR-01 opens on "I’m new to faith in Jesus" with the exploring path hidden', async ({ page }) => {
    await open(page, '/how-to-read');
    await expect(page.locator('[data-rtrack=new]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#rdNew')).toBeVisible();
    await expect(page.locator('#rdExplore')).toBeHidden();
  });

  test('HR-02 "I’m exploring" switches the path', async ({ page }) => {
    await open(page, '/how-to-read');
    await page.locator('[data-rtrack=explore]').click();
    await expect(page.locator('[data-rtrack=explore]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-rtrack=new]')).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('#rdExplore')).toBeVisible();
    await expect(page.locator('#rdNew')).toBeHidden();
  });

  test('HR-03 "Ways to study" scrolls to the study methods', async ({ page }) => {
    await open(page, '/how-to-read');
    await page.locator('#readView a[href="#rdMethods"]').click();
    await expect(page.locator('#rdMethods')).toBeInViewport();
  });

  test('HR-04 study method tabs show one method at a time', async ({ page }) => {
    await open(page, '/how-to-read');
    for (const k of ['reap', '5w', 'map', 'soap']) {
      await page.locator(`#mt-${k}`).click();
      await expect(page.locator(`#mt-${k}`)).toHaveAttribute('aria-selected', 'true');
      await expect(page.locator(`#mp-${k}`)).toBeVisible();
      for (const o of ['soap', 'reap', '5w', 'map'].filter((x) => x !== k)) await expect(page.locator(`#mp-${o}`)).toBeHidden();
    }
  });

  test('HR-05 study method tabs work with the arrow keys', async ({ page }) => {
    await open(page, '/how-to-read');
    await page.locator('#mt-soap').focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('#mt-reap')).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('#mt-reap')).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowLeft');
    await expect(page.locator('#mt-map')).toHaveAttribute('aria-selected', 'true');
  });

  test('HR-06 Bible references link to BibleGateway (BSB) and open in a new tab', async ({ page }) => {
    await open(page, '/how-to-read');
    const links = page.locator('#readView a.ref');
    expect(await links.count()).toBeGreaterThan(5);
    for (const a of await links.all()) {
      await expect(a).toHaveAttribute('href', /^https:\/\/www\.biblegateway\.com\/passage\/\?search=.+&version=BSB$/);
      await expect(a).toHaveAttribute('target', '_blank');
    }
  });

  test('HR-07 the bookshelf has 66 books', async ({ page }) => {
    await open(page, '/how-to-read');
    await page.locator('[data-rtrack=explore]').click();
    await expect(page.locator('.shelf .sp button')).toHaveCount(66);
  });

  test('HR-08 Back returns to the start page when signed out', async ({ page }) => {
    await open(page, '/');
    await page.locator('#topRead').click();
    await page.locator('#rdBack').click();
    await expect(page.locator('#auth')).toBeVisible();
  });

  test('HR-09 all illustrations on the page load', async ({ page }) => {
    await open(page, '/how-to-read');
    const broken = await page.locator('#readView img').evaluateAll((imgs) => imgs.filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src));
    expect(broken).toEqual([]);
  });
});

test.describe('Book info on a computer (hover)', () => {
  test.beforeEach(({}, testInfo) => test.skip(isPhone(testInfo), 'computers only'));

  test('BI-01 resting the pointer on a book chip shows its author and summary', async ({ page }) => {
    await startAsGuest(page);
    await openAdvanced(page);
    await hoverBook(page, page.locator('#books .bk[data-book="42"]')); // John
    const tip = page.locator('#bookTip');
    await expect(tip).toBeVisible();
    await expect(tip).toContainText('John');
    await expect(tip).toContainText('Author:');
    await expect(tip).toContainText('New Testament');
  });

  test('BI-02 moving the pointer away hides the tooltip', async ({ page }) => {
    await startAsGuest(page);
    await openAdvanced(page);
    await hoverBook(page, page.locator('#books .bk[data-book="0"]'));
    await expect(page.locator('#bookTip')).toBeVisible();
    await page.locator('#bTitle').hover();
    await expect(page.locator('#bookTip')).toBeHidden();
  });

  test('BI-03 hovering a book does not change the selection', async ({ page }) => {
    await startAsGuest(page);
    await openAdvanced(page);
    await hoverBook(page, page.locator('#books .bk[data-book="0"]'));
    await expect(page.locator('#bookTip')).toBeVisible();
    await expect(page.locator('#bookCount')).toContainText('66 of 66 books');
  });

  test('BI-04 the tooltip stays inside the window, also for the last book', async ({ page }) => {
    await startAsGuest(page);
    await openAdvanced(page);
    for (const b of ['0', '65']) {
      await hoverBook(page, page.locator(`#books .bk[data-book="${b}"]`));
      const tip = page.locator('#bookTip');
      await expect(tip).toBeVisible();
      const box = await tip.boundingBox();
      const vp = page.viewportSize();
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(vp.width);
      expect(box.y).toBeGreaterThanOrEqual(0);
      expect(box.y + box.height).toBeLessThanOrEqual(vp.height);
      await page.locator('#bTitle').hover();
    }
  });

  test('BI-05 hovering a spine on the bookshelf shows that book', async ({ page }) => {
    await open(page, '/how-to-read');
    await page.locator('[data-rtrack=explore]').click();
    const spine = page.locator('.shelf .sp button').nth(18); // Psalms
    await hoverBook(page, spine);
    await expect(page.locator('#bookTip')).toBeVisible();
    await expect(page.locator('#bookTip')).toContainText('Psalms');
  });

  test('BI-06 the small i buttons are hidden on computers and clicking a book opens no pop-up', async ({ page }) => {
    await startAsGuest(page);
    await openAdvanced(page);
    await expect(page.locator('#books .bki[data-binfo="42"]')).toBeHidden();
    await page.locator('#books .bk[data-book="42"]').click();
    await expect(page.locator('#books .bk[data-book="42"]')).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('#bookBox')).toBeHidden();
  });

  test('BI-07 keyboard focus on a book shows the tooltip', async ({ page }) => {
    await startAsGuest(page);
    await openAdvanced(page);
    await page.locator('#books .bk[data-book="1"]').focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    await expect(page.locator('#bookTip')).toBeVisible();
  });
});

test.describe('Book info on a phone (tap)', () => {
  test.beforeEach(({}, testInfo) => test.skip(!isPhone(testInfo), 'phones only'));

  test('BI-08 tapping the i next to a book opens the pop-up; the close button closes it', async ({ page }) => {
    await startAsGuest(page);
    await openAdvanced(page);
    await page.locator('#books .bki[data-binfo="42"]').tap();
    await expect(page.locator('#bookBox')).toBeVisible();
    await expect(page.locator('#bxT')).toHaveText('John');
    await expect(page.locator('#bxAu')).not.toBeEmpty();
    await expect(page.locator('#bxSu')).not.toBeEmpty();
    await page.locator('#bxX').tap();
    await expect(page.locator('#bookBox')).toBeHidden();
  });

  test('BI-09 tapping a book name still selects or unselects it (no pop-up)', async ({ page }) => {
    await startAsGuest(page);
    await openAdvanced(page);
    await page.locator('#books .bk[data-book="0"]').tap();
    await expect(page.locator('#books .bk[data-book="0"]')).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('#bookBox')).toBeHidden();
  });

  test('BI-10 tapping a spine on the bookshelf opens that book', async ({ page }) => {
    await open(page, '/how-to-read');
    await page.locator('[data-rtrack=explore]').tap();
    const spine = page.locator('.shelf .sp button').nth(39); // Matthew
    await spine.scrollIntoViewIfNeeded();
    await spine.tap();
    await expect(page.locator('#bookBox')).toBeVisible();
    await expect(page.locator('#bxT')).toHaveText('Matthew');
  });

  test('BI-11 tapping outside the pop-up closes it', async ({ page }) => {
    await startAsGuest(page);
    await openAdvanced(page);
    await page.locator('#books .bki[data-binfo="0"]').tap();
    await expect(page.locator('#bookBox')).toBeVisible();
    await page.locator('#bookBox').tap({ position: { x: 5, y: 5 } });
    await expect(page.locator('#bookBox')).toBeHidden();
  });

  test('BI-12 no hover tooltip appears on a phone', async ({ page }) => {
    await startAsGuest(page);
    await openAdvanced(page);
    await page.locator('#books .bk[data-book="0"]').tap();
    await expect(page.locator('#bookTip')).toBeHidden();
  });
});
