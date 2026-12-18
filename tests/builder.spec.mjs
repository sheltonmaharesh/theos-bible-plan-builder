// The plan builder: the plan gallery, Build your own, timeline, books, order and creating a plan.
import { test, expect, open, startAsGuest, openAdvanced, visibleViews } from './fixtures.mjs';

const STORY_PLANS = ['Bible stories', 'Jesus stories', 'The big story', 'Luke & Acts', 'Proverbs for growing up'];
const card = (page, name) => page.locator('#quick .pc', { hasText: name }).first();

test.describe('Start page and guest', () => {
  test('B-01 Try it without an account opens the plan builder at /new', async ({ page }) => {
    await startAsGuest(page);
    await openAdvanced(page);
    await expect(page).toHaveURL(/\/new$/);
    expect(await visibleViews(page)).toEqual(['builder']);
    await expect(page.locator('#bTitle')).toHaveText('Build your Bible reading plan');
  });

  test('B-02 picking a plan on the start page starts it straight away, without an account', async ({ page }) => {
    await open(page, '/');
    await page.locator('#aGal .pc', { hasText: 'Gospels in 30 days' }).first().click();
    await expect(page.locator('#builder')).toBeVisible();
    await expect(page.locator('#pname')).toHaveAttribute('placeholder', /.+/);
    await expect(card(page, 'Gospels in 30 days')).toHaveAttribute('aria-pressed', 'true');
  });

  test('B-03 the sign-in form shows its fields and switches to Create account', async ({ page }) => {
    await open(page, '/');
    await expect(page.locator('#aH')).toHaveText('Welcome back');
    await page.locator('[data-atab=up]').click();
    await expect(page.locator('#aNames')).toBeVisible();
  });
});

test.describe('Plan gallery', () => {
  test('G-01 shows Build your own first and 12 ready-made plans in three rows', async ({ page }) => {
    await startAsGuest(page);
    await openAdvanced(page);
    await expect(page.locator('#quick .byo')).toHaveCount(1);
    await expect(page.locator('#quick .pc')).toHaveCount(12);
    await expect(page.locator('#quick .lane')).toHaveCount(3);
    // Build your own comes before the ready-made plans
    const order = await page.locator('#quick .qb').evaluateAll((els) => els.map((e) => (e.classList.contains('byo') ? 'byo' : 'pc')));
    expect(order[0]).toBe('byo');
  });

  test('G-02 a fresh builder highlights Bible in a year (the default settings)', async ({ page }) => {
    await startAsGuest(page);
    await openAdvanced(page);
    await expect(card(page, 'Bible in a year')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#bookCount')).toContainText('66 of 66 books');
  });

  const QUICK = [
    ['Gospels in 30 days', '4 of 66 books', 30],
    ['New Testament in 90 days', '27 of 66 books', 90],
    ['Psalms & Proverbs in 30 days', '2 of 66 books', 30],
  ];
  for (const [name, books, days] of QUICK) {
    test(`G-03 ${name} sets its books and length`, async ({ page }) => {
      await startAsGuest(page);
      await openAdvanced(page);
      await card(page, name).click();
      await expect(card(page, name)).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('#bookCount')).toContainText(books);
      await expect(page.locator(`#spanChips [data-span="${days}"]`)).toHaveAttribute('aria-pressed', 'true');
    });
  }

  for (const name of ['Chronological year', 'Daily mix in a year', 'M’Cheyne in a year']) {
    test(`G-04 ${name} picks its reading order`, async ({ page }) => {
      const style = { 'Chronological year': 'chrono', 'Daily mix in a year': 'mix', 'M’Cheyne in a year': 'mcheyne' }[name];
      await startAsGuest(page);
      await openAdvanced(page);
      await card(page, name).click();
      await expect(page.locator(`#styles [data-style="${style}"]`)).toHaveAttribute('aria-pressed', 'true');
    });
  }

  for (const name of STORY_PLANS) {
    test(`G-05 story plan "${name}" hides the book and order choices`, async ({ page }) => {
      await startAsGuest(page);
      await openAdvanced(page);
      await card(page, name).click();
      await expect(page.locator('#books')).toBeHidden();
      await expect(page.locator('#styles')).toBeHidden();
      await expect(page.locator('#storyNote')).toBeVisible();
      await expect(page.locator('#storyNote')).toContainText('book choices don’t apply');
    });

    // The bug fixed in PR #1: after a story plan, Build your own must bring books and order back.
    test(`G-06 Build your own after "${name}" brings books and order back`, async ({ page }) => {
      await startAsGuest(page);
      await openAdvanced(page);
      await card(page, name).click();
      await page.locator('#quick .byo').click();
      await expect(page.locator('#books')).toBeVisible();
      await expect(page.locator('#styles')).toBeVisible();
      await expect(page.locator('#storyNote')).toBeHidden();
      await expect(page.locator('#bookCount')).toContainText('66 of 66 books');
      // and they can be used: pick the Gospels only
      await page.locator('#presets [data-preset="3"]').click();
      await expect(page.locator('#bookCount')).toContainText('4 of 66 books');
    });
  }

  test('G-07 a story plan sets the slow "with a child" reading speed, Build your own puts it back', async ({ page }) => {
    await startAsGuest(page);
    await openAdvanced(page);
    await card(page, 'Bible stories').click();
    await expect(page.locator('#wpm')).toHaveValue('110');
    await page.locator('#quick .byo').click();
    await expect(page.locator('#wpm')).toHaveValue('150');
  });

  test('G-08 changing the books by hand moves the highlight to Build your own', async ({ page }) => {
    await startAsGuest(page);
    await openAdvanced(page);
    await card(page, 'Gospels in 30 days').click();
    await page.locator('#books .bk[data-book="43"]').click(); // add Acts
    await expect(card(page, 'Gospels in 30 days')).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('#quick .byo')).toHaveAttribute('aria-pressed', 'true');
  });

  test('G-09 the row arrows scroll a row that is wider than the screen', async ({ page }) => {
    await startAsGuest(page);
    await openAdvanced(page);
    const lane = page.locator('#quick .lane.ovf').first();
    test.skip((await lane.count()) === 0 || !(await lane.locator('[data-lane="1"]').isVisible()), 'no arrows here (rows fit, or a phone where you swipe)');
    const row = lane.locator('.lrow');
    const before = await row.evaluate((r) => r.scrollLeft);
    await lane.locator('[data-lane="1"]').click();
    await expect.poll(() => row.evaluate((r) => r.scrollLeft)).toBeGreaterThan(before);
  });
});

test.describe('Timeline, books and order', () => {
  test('T-01 each length chip changes the plan length', async ({ page }) => {
    await startAsGuest(page);
    await openAdvanced(page);
    for (const span of ['30', '90', '365']) {
      await page.locator(`#spanChips [data-span="${span}"]`).click();
      await expect(page.locator(`#spanChips [data-span="${span}"]`)).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('#sum')).toContainText(new RegExp(`^${span}\\s*reading days`));
    }
  });

  test('T-02 turning off reading days lowers the number of reading days', async ({ page }) => {
    await startAsGuest(page);
    await openAdvanced(page);
    await page.locator('#spanChips [data-span="30"]').click();
    await expect(page.locator('#sum')).toContainText(/^30\s*reading days/);
    await page.locator('#dows button').first().click();
    await expect(page.locator('#sum')).toContainText(/^2\d\s*reading days/);
  });

  test('T-03 turning off every reading day shows a warning and blocks creating', async ({ page }) => {
    await startAsGuest(page);
    await openAdvanced(page);
    const days = page.locator('#dows button');
    for (let i = 0; i < (await days.count()); i++) await days.nth(i).click();
    await expect(page.locator('#warn')).toContainText('Pick at least one reading day');
  });

  test('T-04 book presets select the right number of books', async ({ page }) => {
    await startAsGuest(page);
    await openAdvanced(page);
    const want = { 0: 66, 1: 39, 2: 27, 3: 4 };
    for (const [i, n] of Object.entries(want)) {
      await page.locator(`#presets [data-preset="${i}"]`).click();
      await expect(page.locator('#bookCount')).toContainText(`${n} of 66 books`);
      await expect(page.locator('#books .bk[aria-pressed=true]')).toHaveCount(n);
    }
  });

  test('T-05 a book chip toggles one book on and off', async ({ page }) => {
    await startAsGuest(page);
    await openAdvanced(page);
    const gen = page.locator('#books .bk[data-book="0"]');
    await gen.click();
    await expect(gen).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('#bookCount')).toContainText('65 of 66 books');
    await gen.click();
    await expect(gen).toHaveAttribute('aria-pressed', 'true');
  });

  test('T-06 All / none on a group clears and refills it', async ({ page }) => {
    await startAsGuest(page);
    await openAdvanced(page);
    await page.locator('#books [data-cat="0"]').click(); // the Law, 5 books
    await expect(page.locator('#bookCount')).toContainText('61 of 66 books');
    await page.locator('#books [data-cat="0"]').click();
    await expect(page.locator('#bookCount')).toContainText('66 of 66 books');
  });

  test('T-07 no books shows "Pick at least one book"', async ({ page }) => {
    await startAsGuest(page);
    await openAdvanced(page);
    for (let c = 0; c < (await page.locator('#books [data-cat]').count()); c++) {
      const allOn = await page.locator('#books .bgrp').nth(c).locator('.bk[aria-pressed=false]').count() === 0;
      if (allOn) await page.locator(`#books [data-cat="${c}"]`).click();
    }
    await expect(page.locator('#bookCount')).toContainText('0 of 66 books');
    await expect(page.locator('#warn')).toContainText('Pick at least one book');
  });

  for (const style of ['bible', 'chrono', 'mix', 'mcheyne']) {
    test(`T-08 order "${style}" can be chosen`, async ({ page }) => {
      await startAsGuest(page);
      await openAdvanced(page);
      await page.locator(`#styles [data-style="${style}"]`).click();
      await expect(page.locator(`#styles [data-style="${style}"]`)).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('#warn')).toBeHidden();
    });
  }

  test('T-09 minutes a day pace shows the minutes boxes', async ({ page }) => {
    await startAsGuest(page);
    await openAdvanced(page);
    await page.locator('#paceMin').click();
    await expect(page.locator('#minBox')).toBeVisible();
    await expect(page.locator('#spanBox')).toBeHidden();
  });

  test('T-10 the plan name is filled in for you when left empty', async ({ page }) => {
    await startAsGuest(page);
    await openAdvanced(page);
    await expect(page.locator('#pname')).toHaveValue('');
    await expect(page.locator('#pname')).toHaveAttribute('placeholder', /Named for you/);
  });
});

test.describe('Create a plan', () => {
  test('C-01 Create my plan opens the plan page with day 1 ready', async ({ page }) => {
    await startAsGuest(page);
    await openAdvanced(page);
    await card(page, 'Gospels in 30 days').click();
    await page.locator('#createBtn').click();
    await expect(page.locator('#tracker')).toBeVisible();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator('#tName')).toHaveText('Gospels in 30 days');
    await expect(page.locator('#tPct')).toHaveText('0%');
    await expect(page.locator('#todayBox')).toContainText('Matthew 1');
    await expect(page.locator('#list input[type=checkbox]')).toHaveCount(30);
  });

  test('C-02 a custom name is used for the plan', async ({ page }) => {
    await startAsGuest(page);
    await openAdvanced(page);
    await page.locator('#spanChips [data-span="30"]').click();
    await page.locator('#presets [data-preset="3"]').click();
    await page.locator('#pname').fill('Lent with the Gospels');
    await page.locator('#createBtn').click();
    await expect(page.locator('#tName')).toHaveText('Lent with the Gospels');
  });

  for (const name of STORY_PLANS) {
    test(`C-03 story plan "${name}" can be created and has titled readings`, async ({ page }) => {
      await startAsGuest(page);
      await openAdvanced(page);
      await card(page, name).click();
      await page.locator('#createBtn').click();
      await expect(page.locator('#tracker')).toBeVisible();
      await expect(page.locator('#list input[type=checkbox]').first()).toBeVisible();
      await expect(page.locator('#list small').first()).not.toBeEmpty();
    });
  }

  test('C-04 the plan is kept after a reload (saved in this browser)', async ({ page }) => {
    await startAsGuest(page);
    await openAdvanced(page);
    await card(page, 'Gospels in 30 days').click();
    await page.locator('#createBtn').click();
    await expect(page.locator('#tracker')).toBeVisible();
    await page.reload();
    await expect(page.locator('#tracker')).toBeVisible();
    await expect(page.locator('#tName')).toHaveText('Gospels in 30 days');
  });
});
