// Together: groups and accountability partners, with two readers on two devices meeting through
// an invite link. Everything runs against a stand-in for Supabase (fake-supabase.mjs).
import { test, expect, open, openSignIn, signInWithForm, startAsGuest, newDevice } from './fixtures.mjs';
import { FakeSupabase } from './fake-supabase.mjs';

const PW = 'correct horse 7';

/** Two readers, each with a plan. Alex is on `page`, Sam on a second device. */
async function twoReaders(page, browser, testInfo) {
  const db = new FakeSupabase();
  const alex = db.addUser('alex@example.com', PW, { first_name: 'Alex', last_name: 'Lee' });
  const sam = db.addUser('sam@example.com', PW, { first_name: 'Sam', last_name: 'Fox' });
  await db.attach(page);
  await db.signInPage(page, alex);
  await open(page, '/');
  await makePlan(page);
  const other = await newDevice(browser, testInfo);
  await db.attach(other.ctx);
  return { db, alex, sam, other };
}

async function makePlan(page, name = 'Gospels in 30 days') {
  await expect(page.locator('#builder')).toBeVisible();
  await page.locator('#quick .pc', { hasText: name }).first().click();
  await page.locator('#createBtn').click();
  await expect(page.locator('#tracker')).toBeVisible();
}

async function goTogether(page) {
  await page.locator('[data-nav="together"]').first().click();
  await expect(page.locator('#groupsView')).toBeVisible();
}

/** Creates a group from the Together page and returns its invite link. */
async function createGroup(page, name) {
  await goTogether(page);
  await page.locator('#newGroup').click();
  await page.locator('#askIn').fill(name);
  await page.locator('#askYes').click();
  await expect(page.locator('#linkBox')).toBeVisible();
  const url = await page.locator('#lnkUrl').inputValue();
  const code = (await page.locator('#lnkCode').innerText()).trim();
  await page.locator('#lnkClose').click();
  return { url, code };
}

/** Sam opens a link while signed out, signs in, and is asked about it. */
async function openLinkAndSignIn(other, url, email) {
  await other.page.goto(url.replace(/^https?:\/\/[^/]+/, ''));
  await expect(other.page.locator('#authForm')).toBeVisible();
  await signInWithForm(other.page, email, PW);
  await expect(other.page.locator('#askBox')).toBeVisible();
}

/** Ticks the first reading (today’s) on the plan page. */
async function tickToday(page) {
  await page.locator('[data-nav="today"]').first().click();
  await page.locator('#list input[data-p="0"]').first().check();
}

test.describe('Together without an account', () => {
  test('TG-01 a guest is asked to make a free account first', async ({ page }) => {
    await startAsGuest(page);
    await page.locator('[data-nav="together"]').first().click();
    await expect(page.locator('#tgBody')).toContainText('Groups and accountability partners need a free account');
    await page.locator('#toAuth').click();
    await expect(page.locator('#authForm')).toBeVisible();
  });

  test('TG-02 a signed-out visitor who opens an invite link is asked to sign in to join', async ({ page }) => {
    const db = new FakeSupabase();
    await db.attach(page);
    await openSignIn(page, '/?join=ABCD2345');
    await expect(page.locator('#aMsg')).toHaveText('Sign in or create a free account to join the group.');
    expect(page.url()).not.toContain('join='); // the code is taken off the address bar
  });
});

test.describe('Groups', () => {
  test('TG-03 a reader creates a group and gets an invite link and an 8-letter code', async ({ page, browser }, testInfo) => {
    const { db, alex, other } = await twoReaders(page, browser, testInfo);
    const { url, code } = await createGroup(page, 'Tuesday Bible study');
    expect(code).toMatch(/^[A-HJ-NP-Z2-9]{8}$/);
    expect(url).toMatch(new RegExp(`/\\?join=${code}$`));
    await expect(page.locator('#tgBody h1')).toHaveText('Tuesday Bible study');
    await expect(page.locator('#tgBody')).toContainText('1 member · you lead this group');
    expect(db.rows('group_members')).toEqual([{ group_id: db.t.groups[0].id, user_id: alex.id, role: 'leader' }]);
    await other.done();
  });

  test('TG-04 a second reader joins through the link and both see two members', async ({ page, browser }, testInfo) => {
    const { db, sam, other } = await twoReaders(page, browser, testInfo);
    const { url } = await createGroup(page, 'Tuesday Bible study');
    await openLinkAndSignIn(other, url, sam.email);
    await expect(other.page.locator('#askT')).toHaveText('Join “Tuesday Bible study”?');
    await expect(other.page.locator('#askX')).toContainText('1 member so far');
    await other.page.locator('#askYes').click();
    await expect(other.page.locator('#toast')).toHaveText('You joined Tuesday Bible study');
    await expect(other.page.locator('#tgBody')).toContainText('2 members · you are a member');
    await expect(other.page.locator('#tgBody .mchips')).toContainText('Alex L');
    expect(db.rows('group_members').length).toBe(2);
    // Alex sees Sam
    await page.locator('[data-nav="plans"]').first().click();
    await goTogether(page);
    await page.locator('[data-gopen]').first().click();
    await expect(page.locator('#tgBody')).toContainText('2 members · you lead this group');
    await expect(page.locator('#tgBody .mchips')).toContainText('Sam F');
    await other.done();
  });

  test('TG-05 Join with a code: a wrong code and a too-short code are refused', async ({ page }) => {
    const db = new FakeSupabase();
    const u = db.addUser('alex@example.com', PW);
    await db.attach(page);
    await db.signInPage(page, u);
    await open(page, '/together');
    await page.locator('#joinCode').click();
    await page.locator('#askIn').fill('abc');
    await page.locator('#askYes').click();
    await expect(page.locator('#toast')).toContainText('A group code has 8 letters');
    await page.locator('#joinCode').click();
    await page.locator('#askIn').fill('WK5C3PBW');
    await page.locator('#askYes').click();
    await expect(page.locator('#toast')).toHaveText('There’s no group with that code.');
    expect(db.rows('group_members')).toEqual([]);
  });

  test('TG-06 group progress shows when a member reads today', async ({ page, browser }, testInfo) => {
    const { db, sam, other } = await twoReaders(page, browser, testInfo);
    const { code } = await createGroup(page, 'Family');
    await joinWithCode(other, sam, code);
    await other.page.locator('[data-nav="today"]').first().click();
    await tickToday(other.page);
    // Sam's summary is published a moment after the tick
    await expect.poll(() => db.rows('progress', { user_id: sam.id })[0]?.data?.dw || 0).toBeGreaterThan(0);
    await goTogether(page);
    await page.locator('[data-gopen]').first().click();
    await expect(page.locator('#tgBody .kpis')).toContainText('Read today');
    await expect(page.locator('#tgBody .kpis > div').nth(2)).toContainText('1 of 2');
    await expect(page.locator('#tgBody .kpis > div').first()).not.toContainText(' 0%');
    await other.done();
  });

  test('TG-07 the leader can remove a member (two taps); the member can leave', async ({ page, browser }, testInfo) => {
    const { db, sam, other } = await twoReaders(page, browser, testInfo);
    const { code } = await createGroup(page, 'Family');
    await joinWithCode(other, sam, code);
    // Sam leaves
    await other.page.locator('[data-leave]').click();
    await expect(other.page.locator('[data-leave]')).toHaveText('Tap again to confirm');
    await other.page.locator('[data-leave]').click();
    await expect(other.page.locator('#tgBody')).toContainText('You’re not in a group yet');
    expect(db.rows('group_members').length).toBe(1);
    // Sam joins again and Alex removes Sam
    await joinWithCode(other, sam, code);
    await page.reload();
    await goTogether(page);
    await page.locator('[data-gopen]').first().click();
    await page.locator('[data-kick]').click();
    await expect(page.locator('[data-kick]')).toHaveText('Remove?');
    await page.locator('[data-kick]').click();
    await expect(page.locator('#tgBody')).toContainText('1 member · you lead this group');
    expect(db.rows('group_members').map((m) => m.role)).toEqual(['leader']);
    await other.done();
  });

  test('TG-08 the leader can delete the group (two taps) and it is gone for everyone', async ({ page, browser }, testInfo) => {
    const { db, sam, other } = await twoReaders(page, browser, testInfo);
    const { code } = await createGroup(page, 'Family');
    await joinWithCode(other, sam, code);
    await page.locator('[data-gdel]').click();
    await page.locator('[data-gdel]').click();
    await expect(page.locator('#tgBody')).toContainText('You’re not in a group yet');
    expect(db.t.groups).toEqual([]);
    expect(db.t.group_members).toEqual([]);
    await other.page.reload();
    await expect(other.page.locator('#tgBody')).toContainText('You’re not in a group yet');
    await other.done();
  });
});

/** Sam (signed in on `other`) joins with a code from the Together page. Ends on the group page. */
async function joinWithCode(other, sam, code) {
  if (!(await other.page.locator('#tabs').isVisible().catch(() => false))) {
    await openSignIn(other.page);
    await signInWithForm(other.page, sam.email, PW);
    await makePlan(other.page);
  }
  await goTogether(other.page);
  if (await other.page.locator('[data-gback]').isVisible()) await other.page.locator('[data-gback]').click();
  await other.page.locator('#joinCode').click();
  await other.page.locator('#askIn').fill(code);
  await other.page.locator('#askYes').click();
  await other.page.locator('#askYes').click(); // "Join group"
  await expect(other.page.locator('#tgBody')).toContainText('you are a member');
}

test.describe('Accountability partners', () => {
  /** Alex makes a partner link; Sam opens it, signs in and accepts. */
  async function pair(page, other, sam) {
    await goTogether(page);
    await page.locator('[data-tgtab="partners"]').click();
    await page.locator('#addPartner').click();
    await expect(page.locator('#linkBox')).toBeVisible();
    const url = await page.locator('#lnkUrl').inputValue();
    await page.locator('#lnkClose').click();
    await openLinkAndSignIn(other, url, sam.email);
    return url;
  }

  test('TG-09 a partner link is accepted and both see each other’s progress', async ({ page, browser }, testInfo) => {
    const { db, sam, other } = await twoReaders(page, browser, testInfo);
    const url = await pair(page, other, sam);
    expect(url).toMatch(/\/\?partner=[A-HJ-NP-Z2-9]{8}$/);
    await expect(other.page.locator('#askT')).toHaveText('Alex L invited you');
    await other.page.locator('#askYes').click();
    await expect(other.page.locator('#toast')).toHaveText('You and Alex L are now accountability partners');
    await expect(other.page.locator('#tgBody .tcard')).toContainText('Alex L');
    await expect(other.page.locator('#tgBody .tcard')).toContainText('Gospels in 30 days');
    expect(db.t.partners.length).toBe(1);
    expect(db.t.partner_invites).toEqual([]); // a link works once
    // Sam has no plan yet, so Alex sees that nothing is shared
    await page.reload();
    await goTogether(page);
    await page.locator('[data-tgtab="partners"]').click();
    await expect(page.locator('#tgBody .tcard')).toContainText('Sam F');
    await other.done();
  });

  test('TG-10 a partner sees today, this week and overall once the other reads', async ({ page, browser }, testInfo) => {
    const { sam, other } = await twoReaders(page, browser, testInfo);
    await pair(page, other, sam);
    await other.page.locator('#askYes').click();
    await tickToday(page); // Alex reads today
    await page.waitForTimeout(2000);
    await other.page.reload();
    await goTogether(other.page);
    await other.page.locator('[data-tgtab="partners"]').click();
    const card = other.page.locator('#tgBody .tcard').first();
    await expect(card.locator('.tstats')).toContainText('Today');
    await expect(card.locator('.tstats > div').first()).toContainText('1 of 1');
    await expect(card).toContainText('last ticked today');
    await expect(card.locator('.cal4 i.now')).toHaveClass(/full/);
    await other.done();
  });

  test('TG-11 opening your own partner link, or a used one, gives a clear message', async ({ page, browser }, testInfo) => {
    const { sam, other, db } = await twoReaders(page, browser, testInfo);
    await goTogether(page);
    await page.locator('[data-tgtab="partners"]').click();
    await page.locator('#addPartner').click();
    await expect(page.locator('#linkBox')).toBeVisible(); // the link exists only once the database answered
    const url = await page.locator('#lnkUrl').inputValue();
    await page.locator('#lnkClose').click();
    await page.goto(url.replace(/^https?:\/\/[^/]+/, ''));
    await page.locator('#askYes').click();
    await expect(page.locator('#toast')).toHaveText('That’s your own invitation link. Send it to your partner instead.');
    // Sam accepts it, then a third person tries the same link
    await openLinkAndSignIn(other, url, sam.email);
    await other.page.locator('#askYes').click();
    await expect.poll(() => db.t.partners.length).toBe(1);
    const third = await newDevice(browser, testInfo);
    await db.attach(third.ctx);
    const kim = db.addUser('kim@example.com', PW);
    await third.page.goto(url.replace(/^https?:\/\/[^/]+/, ''));
    await signInWithForm(third.page, kim.email, PW);
    await expect(third.page.locator('#toast')).toHaveText('That partner link has expired or was already used.');
    await third.done();
    await other.done();
  });

  test('TG-12 a waiting partner link can be cancelled, and a partner removed with two taps', async ({ page, browser }, testInfo) => {
    const { db, sam, other } = await twoReaders(page, browser, testInfo);
    await goTogether(page);
    await page.locator('[data-tgtab="partners"]').click();
    await page.locator('#addPartner').click();
    await page.locator('#lnkClose').click();
    await expect(page.locator('.invrow')).toContainText('Partner link waiting, valid until');
    await page.locator('[data-pcancel]').click();
    await expect(page.locator('.invrow')).toHaveCount(0);
    expect(db.t.partner_invites).toEqual([]);
    // pair up, then remove
    await pair(page, other, sam);
    await other.page.locator('#askYes').click();
    await expect.poll(() => db.t.partners.length).toBe(1);
    await other.page.locator('[data-unpartner]').click();
    await expect(other.page.locator('[data-unpartner]')).toHaveText('Tap again to confirm');
    await other.page.locator('[data-unpartner]').click();
    await expect(other.page.locator('#tgBody')).toContainText('No partners yet');
    expect(db.t.partners).toEqual([]);
    await other.done();
  });
});

test.describe('My sharing', () => {
  test('TG-13 the shared name and plan can be changed, or sharing switched off', async ({ page, browser }, testInfo) => {
    const { db, alex, sam, other } = await twoReaders(page, browser, testInfo);
    await goTogether(page);
    await page.locator('[data-tgtab="sharing"]').click();
    await expect(page.locator('#shName')).toHaveValue('Alex L');
    await page.locator('#shName').fill('Pastor Alex');
    await page.locator('#shName').blur();
    await expect(page.locator('#toast')).toHaveText('Name saved');
    await expect.poll(() => db.rows('progress', { user_id: alex.id })[0]?.display_name).toBe('Pastor Alex');
    await page.locator('#shPlan').selectOption('none');
    await expect(page.locator('#toast')).toHaveText('You no longer share progress');
    await expect.poll(() => db.rows('progress', { user_id: alex.id })[0]?.data).toEqual({ v: 1, none: true });
    await other.done();
  });

  test('TG-14 the shared summary holds only numbers: no readings, no email, no other plans', async ({ page, browser }, testInfo) => {
    const { db, alex, other } = await twoReaders(page, browser, testInfo);
    await createGroup(page, 'Family');
    await tickToday(page);
    await expect.poll(() => db.rows('progress', { user_id: alex.id })[0]?.data?.dw || 0).toBeGreaterThan(0);
    const row = db.rows('progress', { user_id: alex.id })[0];
    expect(Object.keys(row).sort()).toEqual(['data', 'display_name', 'plan_name', 'updated_at', 'user_id']);
    expect(Object.keys(row.data).sort()).toEqual(['due', 'dueDone', 'dw', 'end', 'last', 'series', 'start', 'streak', 'tw', 'upd', 'v']);
    const text = JSON.stringify(row);
    expect(text).not.toContain('alex@example.com');
    expect(text).not.toMatch(/Matthew|Mark|Luke|John/);
    await other.done();
  });
});
