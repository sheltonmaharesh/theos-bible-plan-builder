// Header buttons, page addresses, back buttons and the footer.
import { test, expect, open, startAsGuest, visibleViews, isPhone } from './fixtures.mjs';

const PAGES = [
  { path: '/story', view: 'aboutView', h1: 'About me', title: /^Why I built this · / },
  { path: '/about', view: 'appView', h1: 'About the app', title: /^About the app · / },
  { path: '/how-to-read', view: 'readView', h1: /How to read/, title: /^How to read the Bible · / },
  { path: '/contact', view: 'contactView', h1: /Contact/, title: /^Contact & feedback · / },
];

test.describe('Header', () => {
  test('H-01 shows the name, About us, How to read the Bible and EN/DE on the start page', async ({ page }) => {
    await open(page, '/');
    await expect(page.locator('header.top .brand')).toHaveText(/Theora/);
    await expect(page.locator('#topStory')).toBeVisible();
    await expect(page.locator('#topStory')).toHaveText('About us');
    await expect(page.locator('#topStory')).toHaveAttribute('href', '/story');
    await expect(page.locator('#topRead')).toBeVisible();
    await expect(page.locator('#langBtn')).toBeVisible();
  });

  test('H-02 About us opens the About me page and turns gold', async ({ page }) => {
    await open(page, '/');
    await page.locator('#topStory').click();
    await expect(page).toHaveURL(/\/story$/);
    await expect(page.locator('#aboutView h1')).toHaveText('About me');
    await expect(page.locator('#topStory')).toHaveAttribute('aria-current', 'page');
    await expect(page.locator('#topRead')).toHaveAttribute('aria-current', 'false');
  });

  test('H-03 How to read the Bible opens its page and only that button is marked', async ({ page }) => {
    await open(page, '/');
    await page.locator('#topRead').click();
    await expect(page).toHaveURL(/\/how-to-read$/);
    await expect(page.locator('#readView')).toBeVisible();
    await expect(page.locator('#topRead')).toHaveAttribute('aria-current', 'page');
    await expect(page.locator('#topStory')).toHaveAttribute('aria-current', 'false');
  });

  test('H-04 in the app, About us, How to read and the language move into the More menu', async ({ page }) => {
    await startAsGuest(page);
    await expect(page.locator('#topStory')).toBeHidden();
    await expect(page.locator('#topRead')).toBeHidden();
    await expect(page.locator('#langBtn')).toBeHidden();
    await page.locator('#moreBtn').click();
    await expect(page.locator('#moreBtn')).toHaveAttribute('aria-expanded', 'true');
    for (const id of ['#mmRead', '#mmApp', '#mmStory', '#mmContact', '#mmLang']) await expect(page.locator(id)).toBeVisible();
    await expect(page.locator('#mmLang')).toHaveText('Deutsch');
    await page.locator('#mmStory').click();
    await expect(page.locator('#aboutView')).toBeVisible();
    await expect(page.locator('#moreMenu')).toBeHidden();
  });

  test('H-05 header buttons fit the screen without sideways scrolling', async ({ page }) => {
    await open(page, '/story');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    for (const id of ['#topStory', '#topRead', '#langBtn']) {
      const box = await page.locator(id).boundingBox();
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(page.viewportSize().width);
      expect(box.height).toBeGreaterThanOrEqual(32); // big enough to tap
    }
  });

  test('H-06 the name in the header also opens Why I built this', async ({ page }) => {
    await open(page, '/');
    await page.locator('header.top .brand').click();
    await expect(page).toHaveURL(/\/story$/);
    await expect(page.locator('#aboutView')).toBeVisible();
  });
});

test.describe('Page addresses', () => {
  for (const p of PAGES) {
    test(`R-01 ${p.path} opens directly (shared link or refresh)`, async ({ page }) => {
      await open(page, p.path);
      expect(await visibleViews(page)).toEqual([p.view]);
      await expect(page.locator(`#${p.view} h1`).first()).toHaveText(p.h1);
      await expect(page).toHaveTitle(p.title);
    });
  }

  test('R-02 browser Back and Forward move between pages', async ({ page }) => {
    await open(page, '/');
    await page.locator('#topStory').click();
    await expect(page).toHaveURL(/\/story$/);
    await page.locator('#topRead').click();
    await expect(page).toHaveURL(/\/how-to-read$/);
    await page.goBack();
    await expect(page.locator('#aboutView')).toBeVisible();
    await page.goForward();
    await expect(page.locator('#readView')).toBeVisible();
  });

  test('R-03 an unknown address falls back to the start page', async ({ page }) => {
    await open(page, '/nothing-here');
    expect(await visibleViews(page)).toEqual(['auth']);
  });

  test('R-04 /new and /plans need you to be in; signed out you get the start page', async ({ page }) => {
    await open(page, '/new');
    expect(await visibleViews(page)).toEqual(['auth']);
  });

  test('R-05 privacy notice opens', async ({ page }) => {
    await page.goto('/privacy.html');
    await expect(page.locator('h1').first()).toBeVisible();
  });
});

test.describe('About me page (Why I built this)', () => {
  test('P-01 shows the short story, the three pillars and the signature', async ({ page }) => {
    await open(page, '/story');
    const v = page.locator('#aboutView');
    await expect(v.locator('.by')).toHaveText('A note from Shelly');
    await expect(v.locator('#abPublic .story p').first()).toContainText('For years I wondered');
    await expect(v.locator('.three > div')).toHaveCount(3);
    await expect(v.locator('.three')).toContainText('Structure');
    await expect(v.locator('.three')).toContainText('Flexibility');
    await expect(v.locator('.three')).toContainText('Discipline, together');
    await expect(v.locator('.sign')).toContainText('Shelton Sundersingh');
  });

  test('P-02 Back on Why I built this returns to where you were', async ({ page }) => {
    await startAsGuest(page);
    await page.locator('#moreBtn').click();
    await page.locator('#mmStory').click();
    await page.locator('#abBack').click();
    await expect(page.locator('#builder')).toBeVisible();
  });

  test('P-07 explains the name Theora: Theo (God) + Ora (pray)', async ({ page }) => {
    await open(page, '/story');
    const nm = page.locator('#aboutView .nm');
    await expect(nm.locator('h2')).toHaveText('Theora');
    await expect(nm).toContainText('Deeper in Scripture. Closer to God.');
    await expect(nm).toContainText('Theo + Ora = God + Prayer');
    await expect(nm).toContainText('Θεός');
    await expect(nm).toContainText('Latin for “pray”');
    await expect(nm.locator('a')).toHaveCount(0); // no outside links
    // it sits after the story and before "Will you stand with me?"
    const order = await page.locator('#aboutView .story, #aboutView .nm, #aboutView .ask').evaluateAll((els) => els.map((e) => e.className));
    expect(order.indexOf('nm')).toBe(order.indexOf('ask') - 1);
  });

  test('P-03 Write to me opens the contact page', async ({ page }) => {
    await open(page, '/story');
    await page.locator('#abContact').click();
    await expect(page.locator('#contactView')).toBeVisible();
    await expect(page).toHaveURL(/\/contact$/);
  });
});

test.describe('Other pages', () => {
  test('P-04 About the app explains the features, and Back returns to the start page', async ({ page }) => {
    await open(page, '/about');
    for (const t of ['Build', 'Read and tick', 'Miss a day? No problem', 'Read together', 'Kids and preteens'])
      await expect(page.locator('#appView')).toContainText(t);
    await page.locator('#apBack').click();
    await expect(page.locator('#auth')).toBeVisible();
  });

  test('P-05 contact form has name, email, topic and message and checks for an empty message', async ({ page }) => {
    await open(page, '/contact');
    for (const id of ['#cName', '#cEmail', '#cTopic', '#cMsg']) await expect(page.locator(id)).toBeVisible();
    // the spam trap is off screen, so people never fill it in
    const hp = await page.locator('#cHp').boundingBox();
    expect(hp.x + hp.width).toBeLessThan(0);
    await page.locator('#cGo').click();
    // nothing is sent with an empty form: the page stays on the form
    await expect(page.locator('#cForm')).toBeVisible();
  });

  test('P-06 start page links open the three information pages', async ({ page }) => {
    for (const [btn, view] of [['#authAbout', 'aboutView'], ['#authApp', 'appView'], ['#authRead', 'readView']]) {
      await open(page, '/');
      await page.locator(btn).click();
      await expect(page.locator(`#${view}`)).toBeVisible();
    }
  });
});

test.describe('Footer', () => {
  test('F-01 footer links open each page once you are in', async ({ page }) => {
    await startAsGuest(page);
    const foot = page.locator('#siteFoot');
    await expect(foot).toBeVisible();
    for (const [btn, view] of [['#footRead', 'readView'], ['#footApp', 'appView'], ['#footAbout', 'aboutView'], ['#footContact', 'contactView']]) {
      await foot.locator(btn).click();
      await expect(page.locator(`#${view}`)).toBeVisible();
    }
    await expect(foot.locator('a[href="/privacy.html"]')).toBeVisible();
  });
});

test.describe('Phone layout', () => {
  test('M-01 on a phone the start page has no sideways scrolling', async ({ page }, testInfo) => {
    test.skip(!isPhone(testInfo), 'phone only');
    for (const path of ['/', '/story', '/about', '/how-to-read', '/contact']) {
      await open(page, path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, path).toBeLessThanOrEqual(0);
    }
  });
});

test.describe('Start-up', () => {
  test('H-07 the "Loading the Bible text" note stays hidden on a normal start and only shows when loading is slow', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#loadMsg')).toBeHidden();
    await expect(page.locator('#loading')).toBeHidden({ timeout: 20_000 });
    await expect(page.locator('#loadMsg')).not.toContainText('KB');
    // Slow connection: the Bible data takes 4 seconds, so the note appears after about 2 seconds.
    await page.route('**/bible-data.json', async (route) => { await new Promise((r) => setTimeout(r, 4000)); await route.continue(); });
    await page.goto('/');
    await expect(page.locator('#loadMsg')).toBeHidden();
    await expect(page.locator('#loadMsg')).toBeVisible({ timeout: 3500 });
    await expect(page.locator('#loadMsg')).toHaveText('Loading the Bible text…');
    await expect(page.locator('#loading')).toBeHidden({ timeout: 20_000 });
  });
});
