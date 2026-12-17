// Contact & feedback form (with screenshots) and the giving pop-up.
// Messages go to a stand-in for Supabase (fake-supabase.mjs), never to the real database.
import { test, expect, open, createQuickPlan, newDevice } from './fixtures.mjs';
import { FakeSupabase } from './fake-supabase.mjs';

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');

async function openContact(page) {
  const db = new FakeSupabase();
  await db.attach(page);
  await open(page, '/contact');
  await expect(page.locator('#contactView')).toBeVisible();
  return db;
}

test.describe('Contact & feedback', () => {
  test('CF-01 a visitor sends a message and it is stored with its topic and page', async ({ page }) => {
    const db = await openContact(page);
    await page.locator('#cName').fill('Jo');
    await page.locator('#cEmail').fill('jo@example.com');
    await page.locator('#cTopic').selectOption('idea');
    await page.locator('#cMsg').fill('Please add a Psalms-only plan.');
    await page.locator('#cGo').click();
    await expect(page.locator('#cOut')).toHaveText('Thank you! Your message has been sent. We may reply to jo@example.com.');
    await expect(page.locator('#cMsg')).toHaveValue('');
    expect(db.t.feedback.length).toBe(1);
    expect(db.t.feedback[0]).toMatchObject({ name: 'Jo', email: 'jo@example.com', topic: 'idea', message: 'Please add a Psalms-only plan.', attachments: [], user_id: null });
  });

  test('CF-02 name and email may be left empty', async ({ page }) => {
    const db = await openContact(page);
    await page.locator('#cMsg').fill('Just saying thank you!');
    await page.locator('#cGo').click();
    await expect(page.locator('#cOut')).toHaveText('Thank you! Your message has been sent.');
    expect(db.t.feedback[0]).toMatchObject({ name: null, email: null, topic: 'feedback' });
  });

  test('CF-03 an empty message or a wrong email address is not sent', async ({ page }) => {
    const db = await openContact(page);
    await page.locator('#cMsg').fill('  ');
    await page.locator('#cGo').click();
    await expect(page.locator('#cOut')).toHaveText('Please write a message first.');
    await page.locator('#cMsg').fill('Hello there');
    await page.locator('#cEmail').fill('jo@');
    await page.locator('#cGo').click();
    await expect(page.locator('#cOut')).toHaveText('That email address doesn’t look right. You can also leave it empty.');
    expect(db.t.feedback).toEqual([]);
  });

  test('CF-04 a second message straight after the first is held back for a moment', async ({ page }) => {
    const db = await openContact(page);
    await page.locator('#cMsg').fill('First message');
    await page.locator('#cGo').click();
    await expect(page.locator('#cOut')).toContainText('Thank you!');
    await page.locator('#cMsg').fill('Second message');
    await page.locator('#cGo').click();
    await expect(page.locator('#cOut')).toHaveText('Thanks! Please wait a moment before sending another message.');
    expect(db.t.feedback.length).toBe(1);
  });

  test('CF-05 screenshots are uploaded with the message; other files and a fourth file are refused', async ({ page }) => {
    const db = await openContact(page);
    const img = (n) => ({ name: `shot${n}.png`, mimeType: 'image/png', buffer: PNG });
    await page.locator('#cFiles').setInputFiles([{ name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('hi') }]);
    await expect(page.locator('#toast')).toHaveText('“notes.txt” isn’t an image or PDF.');
    await page.locator('#cFiles').setInputFiles([img(1), img(2), img(3), img(4)]);
    await expect(page.locator('#toast')).toHaveText('You can attach up to 3 files.');
    await expect(page.locator('#cList li')).toHaveCount(3);
    await page.locator('#cList li .x').first().click(); // remove one again
    await expect(page.locator('#cList li')).toHaveCount(2);
    await page.locator('#cMsg').fill('The chart looks odd, see the screenshots.');
    await page.locator('#cGo').click();
    await expect(page.locator('#cOut')).toContainText('Thank you!');
    expect(db.files.map((f) => f.path.split('/')[1])).toEqual(['1.png', '2.png']);
    expect(db.files.every((f) => f.bucket === 'feedback')).toBe(true);
    expect(db.t.feedback[0].attachments).toEqual(db.files.map((f) => f.path));
    await expect(page.locator('#cList li')).toHaveCount(0);
  });

  test('CF-06 a file over 5 MB is refused', async ({ page }) => {
    await openContact(page);
    await page.locator('#cFiles').setInputFiles([{ name: 'big.pdf', mimeType: 'application/pdf', buffer: Buffer.alloc(5 * 1024 * 1024 + 1) }]);
    await expect(page.locator('#toast')).toHaveText('“big.pdf” is larger than 5 MB.');
    await expect(page.locator('#cList li')).toHaveCount(0);
  });

  test('CF-07 a spam robot that fills the hidden field is thanked but nothing is sent', async ({ page }) => {
    const db = await openContact(page);
    await page.locator('#cHp').evaluate((el) => { el.value = 'http://spam.example'; });
    await page.locator('#cMsg').fill('Buy now');
    await page.locator('#cGo').click();
    await expect(page.locator('#cOut')).toHaveText('Thank you! Your message has been sent.');
    expect(db.t.feedback).toEqual([]);
    expect(db.calls.filter((c) => c.path.includes('feedback'))).toEqual([]);
  });

  test('CF-08 if the message cannot be sent, the reader is told and the text is kept', async ({ page }) => {
    const db = await openContact(page);
    db.down = true;
    await page.locator('#cMsg').fill('Important message');
    await page.locator('#cGo').click();
    await expect(page.locator('#cOut')).toHaveText('Sorry, your message could not be sent. Please try again later.');
    await expect(page.locator('#cMsg')).toHaveValue('Important message');
    await expect(page.locator('#cGo')).toBeEnabled();
  });

  test('CF-09 signed-in readers find their name and email filled in', async ({ page }) => {
    const db = new FakeSupabase();
    const u = db.addUser('jo@example.com', 'correct horse 7', { first_name: 'Jo', last_name: 'Reader' });
    await db.attach(page);
    await db.signInPage(page, u);
    await open(page, '/contact');
    await expect(page.locator('#cName')).toHaveValue('Jo Reader');
    await expect(page.locator('#cEmail')).toHaveValue('jo@example.com');
    await page.locator('#cMsg').fill('Hello from my account');
    await page.locator('#cGo').click();
    await expect(page.locator('#cOut')).toContainText('Thank you!');
    expect(db.t.feedback[0].user_id).toBe(u.id); // linked to the account, as the database does by default
  });

  test('CF-10 no contact email address is shown on the page', async ({ page }) => {
    await openContact(page);
    await expect(page.locator('#cMail')).toBeHidden();
    expect(await page.locator('#contactView').innerText()).not.toMatch(/\S+@\S+\.\w+/);
  });
});

test.describe('Giving pop-up', () => {
  test('GV-01 after the first plan a gentle giving pop-up appears once, and can be turned off for good', async ({ browser }, testInfo) => {
    // a fresh device without the test set-up that normally hides this pop-up
    const d = await newDevice(browser, testInfo);
    await d.page.addInitScript(() => { if (!sessionStorage.getItem('kept')) { localStorage.removeItem('brp.giveNever'); sessionStorage.setItem('kept', 1); } });
    await createQuickPlan(d.page, 'Gospels in 30 days');
    await expect(d.page.locator('#giveBox')).toBeVisible({ timeout: 5000 });
    await expect(d.page.locator('#gSoon')).toBeVisible(); // no bank or online giving set up yet
    await expect(d.page.locator('#gNever')).toBeVisible();
    await d.page.locator('#gNever').click();
    await expect(d.page.locator('#giveBox')).toBeHidden();
    expect(await d.page.evaluate(() => localStorage.getItem('brp.giveNever'))).toBe('1');
    await d.done();
  });

  test('GV-02 Give in the footer can be clicked with Theora showing and opens the pop-up without “don’t ask again”', async ({ page }) => {
    await createQuickPlan(page, 'Gospels in 30 days');
    await page.locator('#footGive').click();
    await expect(page.locator('#giveBox')).toBeVisible();
    await expect(page.locator('#gNever')).toBeHidden();
    await page.locator('#gClose').click();
    await expect(page.locator('#giveBox')).toBeHidden();
  });
});
