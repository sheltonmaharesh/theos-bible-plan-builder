// "Why I built this" / About us: visitors see a short About me without family names or photo;
// signed-in readers get the full story and photo from the database (table members_content).
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect, open, startAsGuest } from './fixtures.mjs';

const root = new URL('..', import.meta.url).pathname;
// A family member named next to "wife"/"son" (English) or "Frau"/"Sohn" (German), e.g. "my wife, Anna".
const NAMED_FAMILY = /\b(wife|son|Frau|Sohn),? (?!and\b|und\b|in\b|Gottes\b|of\b)[A-Z][a-z]+/;

/** The website files that anyone can open (the whole repository is served, except the test tools). */
function publicFiles(dir = root) {
  const out = [];
  for (const name of readdirSync(dir)) {
    if (['.git', 'node_modules', 'tests', '.github'].includes(name)) continue;
    if (dir === root && name === 'bible') continue; // public-domain Bible text (KJV, Luther 1912) for Ask Theora, made by source/tools/build_bible_text.py
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...publicFiles(p));
    else if (/\.(html|js|json|txt|md|sql|py)$/.test(name)) out.push(p);
  }
  return out;
}

test.describe('About me for visitors', () => {
  test('S-01 a visitor sees About me with a dedication but no family names and no photo', async ({ page }) => {
    await open(page, '/story');
    await expect(page.locator('#aboutView h1')).toHaveText('About me');
    await expect(page.locator('#abPublic .dedic')).toHaveText('Dedicated to my wife, our son and my whole family, and to all my brothers and sisters in Christ.');
    await expect(page.locator('#aboutView img')).toHaveCount(0);
    await expect(page.locator('#abMember')).toBeHidden();
    const text = await page.locator('#aboutView').innerText();
    expect(text).not.toMatch(NAMED_FAMILY);
    await expect(page.locator('#aboutView .three > div')).toHaveCount(3);
    await expect(page.locator('#aboutView .nm')).toBeVisible(); // the name Theora
  });

  test('S-02 a visitor is told that signed-in readers get the full story, and can go and sign in', async ({ page }) => {
    await open(page, '/story');
    await expect(page.locator('#abJoinP')).toBeVisible();
    await page.locator('#abJoin').click();
    await expect(page.locator('#auth')).toBeVisible();
  });

  test('S-03 a guest (no account) also gets only the short version', async ({ page }) => {
    await startAsGuest(page);
    await page.locator('#moreBtn').click();
    await page.locator('#mmStory').click();
    await expect(page.locator('#aboutView h1')).toHaveText('About me');
    await expect(page.locator('#aboutView img')).toHaveCount(0);
    await page.locator('#abJoin').click();
    await expect(page.locator('#auth')).toBeVisible();
  });

  test('S-04 nothing is asked from the database for visitors', async ({ page }) => {
    const asked = [];
    page.on('request', (r) => { if (r.url().includes('members_content')) asked.push(r.url()); });
    await open(page, '/story');
    await page.waitForTimeout(300);
    expect(asked).toEqual([]);
  });

  test('S-05 the old family photo addresses are gone', async ({ request }) => {
    for (const f of ['/family.jpg', '/family-800.webp', '/family-1400.webp']) {
      expect((await request.get(f)).status(), f).toBe(404);
    }
  });

  test('S-06 About the app names no family members', async ({ page }) => {
    await open(page, '/about');
    expect(await page.locator('#appView').innerText()).not.toMatch(NAMED_FAMILY);
  });
});

test.describe('About me for visitors, in German', () => {
  test.use({ lang: 'de' });
  test('S-07 German visitors see "Über mich" with the dedication and no untranslated text', async ({ page }) => {
    await open(page, '/story');
    await expect(page.locator('#aboutView h1')).toHaveText('Über mich');
    await expect(page.locator('#abPublic .dedic')).toContainText('Gewidmet meiner Frau, unserem Sohn');
    expect(await page.locator('#aboutView').innerText()).not.toMatch(NAMED_FAMILY);
    expect(await page.evaluate(() => [...(window.__i18nMiss || [])])).toEqual([]);
  });
});

test.describe('No family names in the public files', () => {
  test('S-08 no website file names a family member', async ({}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'runs once');
    const hits = [];
    for (const f of publicFiles()) {
      const lines = readFileSync(f, 'utf8').split('\n');
      lines.forEach((l, i) => { const m = l.match(NAMED_FAMILY); if (m) hits.push(`${f.slice(root.length)}:${i + 1} "${m[0]}"`); });
    }
    expect(hits).toEqual([]);
  });
});

// ---------- signed in: a stand-in for Supabase ----------
const SB = 'https://zexpezpcexmlfkikbyjl.supabase.co';
const USER = { id: '00000000-0000-4000-8000-000000000001', aud: 'authenticated', role: 'authenticated', email: 'reader@example.com',
  user_metadata: { first_name: 'Test', last_name: 'Reader' }, app_metadata: { provider: 'email' }, created_at: '2026-01-01T00:00:00Z' };
const SESSION = { access_token: 'test-token', token_type: 'bearer', expires_in: 3600, expires_at: 4102444800, refresh_token: 'test-refresh', user: USER };
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const STORY = {
  'story.en': '<h1>Why I built this</h1><p class="by">A note from Shelly</p><p class="dedic">Member-only story text</p><figure class="fam"><img data-photo width="1100" height="828" alt="Our family photo"><figcaption>Our family</figcaption></figure><div class="story"><p>The full story.</p></div>',
  'story.de': '<h1>Warum ich das gebaut habe</h1><p class="dedic">Nur für Angemeldete</p><figure class="fam"><img data-photo alt="Familienfoto"></figure>',
  'family-photo': PNG,
};

/** Signs a stand-in reader in and answers the database calls the app makes. */
async function signIn(page, { content = STORY } = {}) {
  const asked = [];
  await page.addInitScript((s) => localStorage.setItem('sb-zexpezpcexmlfkikbyjl-auth-token', JSON.stringify(s)), SESSION);
  await page.route(/supabase\.co/, async (route) => {
    const req = route.request(), url = new URL(req.url());
    if (url.pathname === '/auth/v1/user') return route.fulfill({ json: USER });
    if (url.pathname === '/auth/v1/token') return route.fulfill({ json: SESSION });
    if (url.pathname.startsWith('/rest/v1/members_content')) {
      asked.push({ url: req.url(), auth: req.headers().authorization });
      const keys = (url.searchParams.get('key') || '').replace(/^in\.\(|\)$/g, '').split(',').map((k) => k.replace(/"/g, ''));
      return route.fulfill({ json: Object.entries(content).filter(([k]) => keys.includes(k)).map(([key, body]) => ({ key, body })) });
    }
    if (url.pathname.startsWith('/rest/v1/rpc/')) return route.fulfill({ json: null });
    if (url.pathname.startsWith('/rest/v1/')) return route.fulfill({ status: req.method() === 'GET' ? 200 : 201, json: [] });
    return route.fulfill({ json: {} });
  });
  return asked;
}

test.describe('Full story for signed-in readers', () => {
  test('S-09 a signed-in reader sees the full story and the photo from the database', async ({ page }) => {
    const asked = await signIn(page);
    await open(page, '/story');
    await expect(page.locator('#abMember')).toBeVisible();
    await expect(page.locator('#abPublic')).toBeHidden();
    await expect(page.locator('#aboutView h1:visible')).toHaveText('Why I built this');
    await expect(page.locator('#abMember .dedic')).toHaveText('Member-only story text');
    await expect(page.locator('#abMember img')).toHaveAttribute('src', PNG);
    await expect(page.locator('#abJoinP')).toBeHidden();
    await expect(page.locator('#aboutView .nm')).toBeVisible();
    expect(asked.length).toBeGreaterThan(0);
    expect(asked[0].auth).toBe('Bearer test-token'); // asked as the signed-in reader, not as a visitor
    expect(asked[0].url).toContain('story.en');
  });

  test('S-10 if the database has no story yet, a signed-in reader still sees About me', async ({ page }) => {
    await signIn(page, { content: {} });
    await open(page, '/story');
    await expect(page.locator('#abPublic')).toBeVisible();
    await expect(page.locator('#aboutView h1:visible')).toHaveText('About me');
    await expect(page.locator('#abJoinP')).toBeHidden();
  });

  test('S-11 a story without a photo shows no broken picture', async ({ page }) => {
    await signIn(page, { content: { 'story.en': STORY['story.en'] } });
    await open(page, '/story');
    await expect(page.locator('#abMember')).toBeVisible();
    await expect(page.locator('#abMember img')).toHaveCount(0);
  });
});

test.describe('Full story for signed-in readers, in German', () => {
  test.use({ lang: 'de' });
  test('S-12 a German signed-in reader gets the German story', async ({ page }) => {
    const asked = await signIn(page);
    await open(page, '/story');
    await expect(page.locator('#abMember .dedic')).toHaveText('Nur für Angemeldete');
    expect(asked[0].url).toContain('story.de');
  });
});
