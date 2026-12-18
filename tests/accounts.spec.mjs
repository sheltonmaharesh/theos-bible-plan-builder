// Accounts and saving: create an account, confirm, sign in, forgot password, plans saved online and
// shared between devices, offline saving, moving guest plans in, the Account page, download and delete.
// Everything runs against a stand-in for Supabase (fake-supabase.mjs): the real database is never used.
import { test, expect, open, openSignIn, signInWithForm, startAsGuest, createQuickPlan, newDevice } from './fixtures.mjs';
import { FakeSupabase } from './fake-supabase.mjs';

const PW = 'correct horse 7';

/** Fills the "Create account" form. */
async function fillSignUp(page, { first = 'Jo', last = 'Reader', email = 'jo@example.com', pw = PW, agree = true } = {}) {
  await page.locator('[data-atab="up"]').click();
  await page.locator('#aFn').fill(first);
  await page.locator('#aLn').fill(last);
  await page.locator('#aEmail').fill(email);
  await page.locator('#aPw').fill(pw);
  if (agree) await page.locator('#aOk').check();
}

/** Builds "Gospels in 30 days" while signed in. Ends on the plan page. */
async function createPlanSignedIn(page, name = 'Gospels in 30 days') {
  await expect(page.locator('#builder')).toBeVisible();
  await page.locator('#quick .pc', { hasText: name }).first().click();
  await page.locator('#createBtn').click();
  await expect(page.locator('#tracker')).toBeVisible();
}

test.describe('Create an account', () => {
  test('AC-01 a new reader creates an account, confirms the email and signs in', async ({ page }) => {
    const db = new FakeSupabase({ confirmEmail: true });
    await db.attach(page);
    await openSignIn(page);
    await fillSignUp(page);
    await page.locator('#aGo').click();
    await expect(page.locator('#aMsg')).toContainText('we sent you an email');
    const u = db.userByEmail('jo@example.com');
    expect(u.user_metadata.first_name).toBe('Jo');
    expect(u.user_metadata.last_name).toBe('Reader');
    expect(u.user_metadata.privacy_accepted).toBeTruthy(); // when they agreed to the privacy notice
    expect(db.emails).toEqual([{ to: 'jo@example.com', kind: 'confirm' }]);

    // before clicking the link in the email
    await signInWithForm(page, 'jo@example.com', PW);
    await expect(page.locator('#aMsg')).toContainText('Please confirm your email first');
    // after clicking it
    db.confirm('jo@example.com');
    await signInWithForm(page, 'jo@example.com', PW);
    await expect(page.locator('#builder')).toBeVisible();
    await expect(page.locator('#greetB')).toContainText('Jo');
  });

  test('AC-02 the form checks email, password length, first name and the privacy box before sending anything', async ({ page }) => {
    const db = new FakeSupabase();
    await db.attach(page);
    await openSignIn(page);
    await fillSignUp(page, { email: 'not-an-email' });
    await page.locator('#aGo').click();
    await expect(page.locator('#aMsg')).toHaveText('Please enter a valid email address.');
    await fillSignUp(page, { pw: 'short' });
    await page.locator('#aGo').click();
    await expect(page.locator('#aMsg')).toHaveText('The password needs at least 8 characters.');
    await fillSignUp(page, { first: '' });
    await page.locator('#aGo').click();
    await expect(page.locator('#aMsg')).toHaveText('Please enter your first name.');
    await fillSignUp(page, { agree: false });
    await page.locator('#aOk').uncheck();
    await page.locator('#aGo').click();
    await expect(page.locator('#aMsg')).toHaveText('Please agree to the privacy notice to create an account.');
    expect(db.calls.filter((c) => c.path.startsWith('/auth/v1/signup'))).toEqual([]);
  });

  test('AC-03 signing up with an email that already has an account says so', async ({ page }) => {
    const db = new FakeSupabase();
    db.addUser('jo@example.com', PW);
    await db.attach(page);
    await openSignIn(page);
    await fillSignUp(page);
    await page.locator('#aGo').click();
    await expect(page.locator('#aMsg')).toHaveText('There is already an account with this email. Try signing in.');
  });

  test('AC-04 without email confirmation switched on, a new account is signed in straight away', async ({ page }) => {
    const db = new FakeSupabase();
    await db.attach(page);
    await openSignIn(page);
    await fillSignUp(page, { first: 'Sam' });
    await page.locator('#aGo').click();
    await expect(page.locator('#builder')).toBeVisible();
    await expect(page.locator('#greetB')).toContainText('Sam');
  });
});

test.describe('Sign in and out', () => {
  test('AC-05 a wrong password is refused with a clear message', async ({ page }) => {
    const db = new FakeSupabase();
    db.addUser('jo@example.com', PW);
    await db.attach(page);
    await openSignIn(page);
    await signInWithForm(page, 'jo@example.com', 'wrong password');
    await expect(page.locator('#aMsg')).toHaveText('That email and password don’t match.');
    await expect(page.locator('#builder')).toBeHidden();
  });

  test('AC-06 Forgot your password sends a reset link without saying whether the account exists', async ({ page }) => {
    const db = new FakeSupabase();
    db.addUser('jo@example.com', PW);
    await db.attach(page);
    await openSignIn(page);
    await page.locator('#aForgot').click();
    await expect(page.locator('#aPw')).toBeHidden();
    await expect(page.locator('#aGo')).toHaveText('Send reset link');
    for (const email of ['jo@example.com', 'nobody@example.com']) {
      await page.locator('#aEmail').fill(email);
      await page.locator('#aGo').click();
      await expect(page.locator('#aMsg')).toHaveText('If an account exists for that email, a reset link is on its way.');
    }
    expect(db.emails).toEqual([{ to: 'jo@example.com', kind: 'reset' }]);
  });

  test('AC-07 Sign out returns to the start page and leaves no plans on screen', async ({ page }) => {
    const db = new FakeSupabase();
    const u = db.addUser('jo@example.com', PW, { first_name: 'Jo' });
    await db.attach(page);
    await openSignIn(page);
    await signInWithForm(page, u.email, PW);
    await createPlanSignedIn(page);
    await page.locator('#navAcct').click();
    await page.locator('#amOut').click();
    await expect(page.locator('#authForm')).toBeVisible();
    await expect(page.locator('#tracker')).toBeHidden();
    await expect(page.locator('#tabs')).toBeHidden();
  });

  test('AC-08 a reader who is still signed in from last time goes straight to their plan', async ({ page }) => {
    const db = new FakeSupabase();
    const u = db.addUser('jo@example.com', PW, { first_name: 'Jo' });
    await db.attach(page);
    await db.signInPage(page, u);
    await open(page, '/');
    await expect(page.locator('#builder')).toBeVisible(); // no plan yet: the builder
    await expect(page.locator('#greetB')).toContainText('Jo');
  });
  test('AC-18 the reset link from the email lets the reader choose a new password', async ({ page }) => {
    const db = new FakeSupabase();
    const u = db.addUser('jo@example.com', PW);
    await db.attach(page);
    // the link in the reset email brings the reader back signed in for a moment, marked as a recovery
    await open(page, `/#access_token=tok-${u.id}&refresh_token=ref-${u.id}&expires_in=3600&expires_at=4102444800&token_type=bearer&type=recovery`);
    await expect(page.locator('#pwBox')).toBeVisible();
    await page.locator('#nPw').fill('short');
    await page.locator('#nGo').click();
    await expect(page.locator('#nMsg')).toHaveText('At least 8 characters, please.');
    await page.locator('#nPw').fill('a brand new password');
    await page.locator('#nGo').click();
    await expect(page.locator('#toast')).toHaveText('Password changed');
    await expect(page.locator('#pwBox')).toBeHidden();
    expect(db.userByEmail('jo@example.com').password).toBe('a brand new password');
  });
});

test.describe('Plans saved to the account', () => {
  test('AC-09 a new plan and every tick are saved online under the reader’s own account', async ({ page }) => {
    const db = new FakeSupabase();
    const u = db.addUser('jo@example.com', PW);
    await db.attach(page);
    await db.signInPage(page, u);
    await open(page, '/');
    await createPlanSignedIn(page);
    await expect.poll(() => db.rows('plans', { user_id: u.id }).length).toBe(1);
    await expect(page.locator('#saveNote')).toContainText('Saved to your account');
    await page.locator('#list input[data-p="0"]').first().check();
    await expect.poll(() => db.rows('plans')[0].data.portions[0].x[0]).toBeGreaterThan(0);
  });

  test('AC-10 the plan and its ticks appear on a second device after signing in there', async ({ page, browser }, testInfo) => {
    const db = new FakeSupabase();
    const u = db.addUser('jo@example.com', PW);
    await db.attach(page);
    await db.signInPage(page, u);
    await open(page, '/');
    await createPlanSignedIn(page);
    await page.locator('#list input[data-p="0"]').first().check();
    await expect.poll(() => db.rows('plans')[0]?.data.portions[0].x[0]).toBeGreaterThan(0);
    const pct = await page.locator('#tPct').innerText();

    const other = await newDevice(browser, testInfo);
    await db.attach(other.ctx);
    await openSignIn(other.page);
    await signInWithForm(other.page, u.email, PW);
    await expect(other.page.locator('#tracker')).toBeVisible();
    await expect(other.page.locator('#tName')).toHaveText('Gospels in 30 days');
    await expect(other.page.locator('#list input[data-p="0"]').first()).toBeChecked();
    await expect(other.page.locator('#tPct')).toHaveText(pct);
    await other.done();
  });

  test('AC-11 a plan deleted on one device is gone from the other after a reload', async ({ page, browser }, testInfo) => {
    const db = new FakeSupabase();
    const u = db.addUser('jo@example.com', PW);
    await db.attach(page);
    await db.signInPage(page, u);
    await open(page, '/');
    await createPlanSignedIn(page);
    await expect.poll(() => db.rows('plans').length).toBe(1);

    const other = await newDevice(browser, testInfo);
    await db.attach(other.ctx);
    await db.signInPage(other.page, u);
    await open(other.page, '/');
    await expect(other.page.locator('#tracker')).toBeVisible();

    await page.locator('#delBtn').click();
    await page.locator('#delBtn').click();
    await expect.poll(() => db.rows('plans').length).toBe(0);
    await other.page.reload();
    await expect(other.page.locator('#builder')).toBeVisible(); // no plans left: the builder
    await other.done();
  });

  test('AC-12 without a connection, changes are kept on the device and saved once it is back', async ({ page }) => {
    const db = new FakeSupabase();
    const u = db.addUser('jo@example.com', PW);
    await db.attach(page);
    await db.signInPage(page, u);
    await open(page, '/');
    await createPlanSignedIn(page);
    await expect.poll(() => db.rows('plans').length).toBe(1);
    db.down = true;
    await page.locator('#list input[data-p="0"]').first().check();
    await expect(page.locator('#saveNote')).toContainText('Your changes are kept on this device');
    expect(db.rows('plans')[0].data.portions[0].x[0]).toBeFalsy();
    db.down = false;
    await page.reload(); // or wait: it also retries every 20 seconds and when the phone is back online
    await expect(page.locator('#list input[data-p="0"]').first()).toBeChecked();
    await expect.poll(() => db.rows('plans')[0].data.portions[0].x[0]).toBeGreaterThan(0);
  });

  test('AC-13 plans made as a guest can be moved into a new account', async ({ page }) => {
    const db = new FakeSupabase();
    const u = db.addUser('jo@example.com', PW);
    await db.attach(page);
    await createQuickPlan(page, 'Gospels in 30 days'); // as a guest
    await page.locator('[data-nav="account"]').first().click();
    await page.locator('#toAuth').click();
    await signInWithForm(page, u.email, PW);
    await expect(page.locator('#moveBox')).toBeVisible();
    await expect(page.locator('#moveTxt')).toHaveText('This browser has 1 plan made without an account.');
    await page.locator('#moveGo').click();
    await expect.poll(() => db.rows('plans', { user_id: u.id }).length).toBe(1);
    await expect(page.locator('#moveBox')).toBeHidden();
  });
});

test.describe('Account page', () => {
  test('AC-14 the reader can change their name and the greeting follows', async ({ page }) => {
    const db = new FakeSupabase();
    const u = db.addUser('jo@example.com', PW, { first_name: 'Jo' });
    await db.attach(page);
    await db.signInPage(page, u);
    await open(page, '/account');
    await expect(page.locator('#acctBody')).toContainText('Signed in as jo@example.com');
    await page.locator('#fn').fill('Joanna');
    await page.locator('#nameForm button[type=submit], #nameForm .btn').first().click();
    await expect(page.locator('#toast')).toHaveText('Thanks, Joanna!');
    expect(db.userByEmail('jo@example.com').user_metadata.first_name).toBe('Joanna');
    await expect(page.locator('#greetP')).toContainText('Joanna');
  });

  test('AC-15 Download all my data saves one file with the name, email and every plan', async ({ page }) => {
    const db = new FakeSupabase();
    const u = db.addUser('jo@example.com', PW, { first_name: 'Jo', last_name: 'Reader' });
    await db.attach(page);
    await db.signInPage(page, u);
    await open(page, '/');
    await createPlanSignedIn(page);
    await page.locator('#navAcct').click();
    await page.locator('#amSettings').click();
    const [dl] = await Promise.all([page.waitForEvent('download'), page.locator('#exportAll').click()]);
    expect(dl.suggestedFilename()).toBe('Theora Bible plans 2026-03-02.json');
    const data = JSON.parse(await (await dl.createReadStream()).toArray().then((b) => Buffer.concat(b).toString()));
    expect(data.account).toEqual({ email: 'jo@example.com', first_name: 'Jo', last_name: 'Reader' });
    expect(data.plans.map((p) => p.name)).toEqual(['Gospels in 30 days']);
  });

  test('AC-16 Delete my account needs two taps and removes the account and every plan', async ({ page }) => {
    const db = new FakeSupabase();
    const u = db.addUser('jo@example.com', PW);
    await db.attach(page);
    await db.signInPage(page, u);
    await open(page, '/');
    await createPlanSignedIn(page);
    await expect.poll(() => db.rows('plans').length).toBe(1);
    await page.locator('#navAcct').click();
    await page.locator('#amSettings').click();
    await page.locator('#delAcct').click();
    await expect(page.locator('#delAcct')).toContainText('Tap again');
    expect(db.users.length).toBe(1);
    await page.locator('#delAcct').click();
    await expect(page.locator('#authForm')).toBeVisible();
    expect(db.users).toEqual([]);
    expect(db.rows('plans')).toEqual([]);
    expect(await page.evaluate((id) => Object.keys(localStorage).filter((k) => k.startsWith('brp.u.' + id)), u.id)).toEqual([]);
  });
});

test.describe('Signed out', () => {
  test('AC-17 guests never call the database for plans', async ({ page }) => {
    const db = new FakeSupabase();
    await db.attach(page);
    await startAsGuest(page);
    await page.locator('#quick .pc', { hasText: 'Gospels in 30 days' }).first().click();
    await page.locator('#createBtn').click();
    await expect(page.locator('#tracker')).toBeVisible();
    await page.locator('#list input[data-p="0"]').first().check();
    await page.waitForTimeout(800);
    // the only call allowed is the anonymous usage count (feature names only, see admin.spec.mjs)
    const counts = db.calls.filter((c) => c.path === '/rest/v1/rpc/log_use');
    for (const c of counts) expect(Object.keys(c.body)).toEqual(['p_features']);
    expect(db.calls.filter((c) => c.path.startsWith('/rest/') && c.path !== '/rest/v1/rpc/log_use')).toEqual([]);
  });
});
