// Ask Theora: readers ask short questions about a reading (or the Bible), answered on the server by an
// open model on Cloudflare Workers AI (functions/api/ask.js). The browser tests answer /api/ask
// themselves; the server part is checked directly with a stand-in for the model and for Supabase.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test, expect, open, createQuickPlan } from './fixtures.mjs';
import { FakeSupabase } from './fake-supabase.mjs';

const PW = 'correct horse 7';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** Signs in a reader and builds "Gospels in 30 days". Ends on the plan page. Returns the calls to /api/ask. */
async function signedInPlan(page, answer = { answer: 'Jesus calls us to follow him (Matthew 4:19).\nTry this: pray for one friend today.', left: 9 }) {
  const db = new FakeSupabase();
  const u = db.addUser('jo@example.com', PW, { first_name: 'Jo' });
  await db.attach(page);
  await db.signInPage(page, u);
  const asks = [];
  await page.route('**/api/ask', async (r) => {
    asks.push({ body: r.request().postDataJSON(), auth: r.request().headers().authorization });
    await r.fulfill(answer.status ? answer : { status: 200, contentType: 'application/json', body: JSON.stringify(answer) });
  });
  await open(page, '/');
  await page.locator('#quick .pc', { hasText: /Gospels in 30 days|Die Evangelien in 30 Tagen/ }).first().click();
  await page.locator('#createBtn').click();
  await expect(page.locator('#tracker')).toBeVisible();
  return { asks, u };
}

test.describe('Ask Theora', () => {
  test('AT-01 a guest sees Ask Theora on each reading and is asked to sign in first', async ({ page }) => {
    let called = 0;
    await page.route('**/api/ask', (r) => { called++; return r.abort(); });
    await createQuickPlan(page, 'Gospels in 30 days');
    await page.locator('#todayBox .askq').first().click();
    await expect(page.locator('#qaBox')).toBeVisible();
    await expect(page.locator('#qaAbout')).toHaveText(/^Matthew 1/);
    await expect(page.locator('#qaSign')).toBeVisible();
    await expect(page.locator('#qaForm')).toBeHidden();
    await expect(page.locator('.qanote')).toContainText('Theora is an AI and can make mistakes');
    await page.keyboard.press('Escape');
    await expect(page.locator('#qaBox')).toBeHidden();
    expect(called).toBe(0);
  });

  test('AT-02 a signed-in reader asks about a reading and gets a short answer with the AI note', async ({ page }) => {
    const { asks, u } = await signedInPlan(page);
    await page.locator('#todayBox .askq').first().click();
    await expect(page.locator('#qaLeft')).toHaveText('10 questions left today');
    await page.locator('#qaIn').fill('Why did Joseph go to Egypt?');
    await page.locator('#qaGo').click();
    await expect(page.locator('#qaA')).toContainText('Try this: pray for one friend today.');
    await expect(page.locator('#qaQ')).toHaveText('Why did Joseph go to Egypt?');
    await expect(page.locator('#qaLeft')).toHaveText('9 questions left today');
    await expect(page.locator('.qanote')).toBeVisible();
    expect(asks).toHaveLength(1);
    expect(asks[0].auth).toBe('Bearer tok-' + u.id);
    expect(asks[0].body).toMatchObject({ q: 'Why did Joseph go to Egypt?', lang: 'en', ref: await page.locator('#qaAbout').innerText() });
    expect(asks[0].body.ref).toMatch(/^Matthew 1/);
    expect(asks[0].body.segs[0].slice(0, 2)).toEqual([39, 1]); // Matthew chapter 1
  });

  test('AT-03 when today’s questions are used up the reader is told to come back tomorrow', async ({ page }) => {
    await signedInPlan(page, { status: 429, contentType: 'application/json', body: JSON.stringify({ error: 'limit', left: 0 }) });
    await page.locator('#todayBox .askq').first().click();
    await page.locator('#qaIn').fill('What is grace?');
    await page.locator('#qaIn').press('Enter');
    await expect(page.locator('#qaErr')).toHaveText('You have used today’s questions. You can ask again tomorrow.');
    await expect(page.locator('#qaOut')).toBeHidden();
    await expect(page.locator('#qaGo')).toBeEnabled();
  });

  test('AT-04 Theora the angel takes general questions about the Bible', async ({ page }) => {
    const { asks } = await signedInPlan(page);
    await page.locator('#agBody').click();
    await page.locator('#agAsk').click();
    await expect(page.locator('#qaBox')).toBeVisible();
    await expect(page.locator('#qaAboutRow')).toBeHidden();
    await page.locator('#qaIn').fill('What does the Bible say about worry?');
    await page.locator('#qaGo').click();
    await expect(page.locator('#qaA')).toContainText('Matthew 4:19');
    expect(asks[0].body).toMatchObject({ q: 'What does the Bible say about worry?', segs: [], ref: '' });
  });

  test.describe('in German', () => {
    test.use({ lang: 'de' });
    test('AT-05 the box is in German and the question is sent as German', async ({ page }) => {
      const { asks } = await signedInPlan(page);
      await expect(page.locator('#todayBox .askq').first()).toHaveText('Frag Theora');
      await page.locator('#todayBox .askq').first().click();
      await expect(page.locator('#qaT')).toHaveText('Frag Theora');
      await expect(page.locator('.qanote')).toContainText('Theora ist eine KI und kann Fehler machen');
      await expect(page.locator('#qaLeft')).toHaveText('Heute noch 10 Fragen');
      await page.locator('#qaIn').fill('Was bedeutet Gnade?');
      await page.locator('#qaGo').click();
      await expect(page.locator('#qaA')).toBeVisible();
      expect(asks[0].body.lang).toBe('de');
      expect(await page.evaluate(() => [...window.__i18nMiss].filter((s) => /Theora|question|Bible|Ask/.test(s)))).toEqual([]);
    });
  });
});

test.describe('Ask Theora on the server', () => {
  test.beforeEach(({}, ti) => test.skip(ti.project.name !== 'desktop', 'no browser needed; runs once'));

  async function server({ take = { ok: true, left: 9 }, ai = true } = {}) {
    // load the Cloudflare function as an ES module (Node would read a plain .js file as CommonJS)
    const src = fs.readFileSync(path.join(ROOT, 'functions/api/ask.js'));
    const { onRequestPost } = await import('data:text/javascript;base64,' + src.toString('base64'));
    const seen = { model: null, input: null, supabase: [] };
    const realFetch = globalThis.fetch;
    globalThis.fetch = async (u, o) => { seen.supabase.push({ url: String(u), auth: o.headers.authorization }); return new Response(JSON.stringify(take), { status: 200 }); };
    const env = {
      ASSETS: { fetch: async (u) => { const f = path.join(ROOT, new URL(u).pathname); return fs.existsSync(f) ? new Response(fs.readFileSync(f)) : new Response('', { status: 404 }); } },
      AI: ai ? { run: async (m, i) => { seen.model = m; seen.input = i; return { choices: [{ message: { content: '**God** made all things (Genesis 1:1). Try this: thank him today.' } }] }; } } : undefined,
    };
    const ask = async (body, auth = 'Bearer tok-0123456789abcdefghij') => {
      try {
        const r = await onRequestPost({ request: new Request('https://theorabible.test/api/ask', { method: 'POST', headers: { 'content-type': 'application/json', ...(auth ? { authorization: auth } : {}) }, body: JSON.stringify(body) }), env });
        return { status: r.status, body: await r.json() };
      } finally { /* keep fetch stubbed for the whole helper */ }
    };
    return { ask, seen, done: () => { globalThis.fetch = realFetch; } };
  }

  test('AT-06 the server answers from the Bible text of the reading, with the Bible-only rules', async () => {
    const s = await server();
    const r = await s.ask({ q: 'Who made the world?', lang: 'en', ref: 'Genesis 1', segs: [[0, 1, 1, 1, 31]] });
    s.done();
    expect(r).toEqual({ status: 200, body: { answer: 'God made all things (Genesis 1:1). Try this: thank him today.', left: 9 } });
    expect(s.seen.supabase).toEqual([{ url: 'https://zexpezpcexmlfkikbyjl.supabase.co/rest/v1/rpc/ask_take', auth: 'Bearer tok-0123456789abcdefghij' }]);
    expect(s.seen.model).toBe('@cf/meta/llama-3.1-8b-instruct-fp8-fast');
    const [sys, user] = s.seen.input.messages;
    expect(sys.content).toContain('from the Bible only');
    expect(sys.content).toContain('worldly advice');
    expect(sys.content).toContain('King James Version wording');
    expect(sys.content).toContain('how to use this app');
    expect(sys.content).toContain('Spread over the days left');
    expect(sys.content).toContain('who you are or what you can do');
    expect(user.content).toContain('Genesis 1:1 In the beginning God created the heaven and the earth.');
    expect(user.content).toContain('Genesis 1:31 ');
    expect(user.content).toContain('Question: Who made the world?');
  });

  test('AT-07 German questions get the Luther 1912 text and German rules', async () => {
    const s = await server();
    await s.ask({ q: 'Wer hat die Welt gemacht?', lang: 'de', ref: '1. Mose 1', segs: [[0, 1, 1, 1, 31]] });
    s.done();
    expect(s.seen.input.messages[0].content).toContain('Schreibe auf Deutsch');
    expect(s.seen.input.messages[1].content).toContain('1. Mose 1,1 Am Anfang schuf Gott Himmel und Erde.');
  });

  test('AT-09 if the main model fails, a fallback model answers; if all fail the reason is passed on', async () => {
    const src = fs.readFileSync(path.join(ROOT, 'functions/api/ask.js'));
    const { onRequestPost } = await import('data:text/javascript;base64,' + src.toString('base64'));
    const realFetch = globalThis.fetch;
    globalThis.fetch = async () => new Response(JSON.stringify({ ok: true, left: 5 }), { status: 200 });
    const used = [];
    const mk = (fail) => ({ ASSETS: { fetch: async () => new Response('[]') }, AI: { run: async (m) => { used.push(m); if (fail(m)) throw new Error('model unavailable'); return { response: 'Fallback answer (John 3:16).' }; } } });
    const ask = (env) => onRequestPost({ request: new Request('https://x.test/api/ask', { method: 'POST', headers: { authorization: 'Bearer tok-0123456789abcdefghij' }, body: JSON.stringify({ q: 'What is love?' }) }), env }).then(async (r) => ({ status: r.status, body: await r.json() }));
    try {
      const ok = await ask(mk((m) => m.includes('llama')));
      expect(ok).toEqual({ status: 200, body: { answer: 'Fallback answer (John 3:16).', left: 5 } });
      expect(used).toEqual(['@cf/meta/llama-3.1-8b-instruct-fp8-fast', '@cf/google/gemma-3-12b-it']);
      const bad = await ask(mk(() => true));
      expect(bad.status).toBe(503);
      expect(bad.body.error).toBe('busy');
      expect(bad.body.detail).toContain('model unavailable');
    } finally { globalThis.fetch = realFetch; }
  });

  test('AT-08 the server refuses visitors, bad requests and readers over their limit, before using the model', async () => {
    let s = await server();
    expect((await s.ask({ q: 'Who made the world?' }, '')).body).toEqual({ error: 'signin' });
    expect((await s.ask({ q: 'hi' })).body).toEqual({ error: 'length' });
    expect((await s.ask({ q: 'x'.repeat(301) })).body).toEqual({ error: 'length' });
    expect((await s.ask({ q: 'Who made the world?', segs: [[70, 1, 1, 1, 1]] })).body).toEqual({ error: 'bad' });
    s.done();
    s = await server({ take: { ok: false, reason: 'limit', left: 0 } });
    expect(await s.ask({ q: 'Who made the world?' })).toEqual({ status: 429, body: { error: 'limit', left: 0 } });
    s.done();
    s = await server({ take: { ok: false, reason: 'site' } });
    expect((await s.ask({ q: 'Who made the world?' })).body.error).toBe('site');
    s.done();
    expect(s.seen.model).toBeNull();
    s = await server({ ai: false });
    expect(await s.ask({ q: 'Who made the world?' })).toEqual({ status: 503, body: { error: 'setup' } });
    s.done();
  });
});
