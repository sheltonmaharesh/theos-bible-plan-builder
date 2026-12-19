// The look of the plan page: milestones, month rows, reading rows and the footer (visual refresh, Dec 2026).
import { test, expect, createQuickPlan, open, startAsGuest } from './fixtures.mjs';

/** Marks the first `share` of the plan's reading days as read, straight in browser storage, then reloads. */
async function readShare(page, share) {
  await page.evaluate((f) => {
    const ps = JSON.parse(localStorage.getItem('brp.plans'));
    for (const id in ps) { const p = ps[id]; const n = Math.floor(p.portions.length * f); p.portions.forEach((q, i) => { if (i < n) q.x = q.r.map(() => q.d); }); }
    localStorage.setItem('brp.plans', JSON.stringify(ps));
  }, share);
  await page.reload();
  await expect(page.locator('#tracker')).toBeVisible();
}

test.describe('Look of the plan page', () => {
  test('VR-01 reached milestones are marked "Reached" and the next one is set apart', async ({ page }) => {
    await createQuickPlan(page, 'Bible in a year');
    await readShare(page, 0.3);
    const ms = page.locator('#buildBox .bmsl li');
    await expect(ms.nth(0)).toHaveClass(/\bon\b/);
    await expect(ms.nth(0)).toContainText('Reached');
    await expect(ms.nth(1)).toHaveClass(/\bnx\b/);
    await expect(ms.nth(2)).not.toHaveClass(/\b(on|nx)\b/);
  });

  test('VR-02 this month\'s row is marked as the current month, a finished month as done', async ({ page }) => {
    await createQuickPlan(page, 'Bible in a year');
    await expect(page.locator('details.mo').first().locator('.mbar')).toHaveAttribute('data-st', 'now');
    await readShare(page, 0.2);
    await expect(page.locator('details.mo').first().locator('.mbar')).toHaveAttribute('data-st', 'done');
  });

  test('VR-03 readings show at most two section titles and a coloured stream label', async ({ page }) => {
    await createQuickPlan(page, 'Daily mix in a year');
    const titles = await page.locator('#list .rd small').allInnerTexts();
    expect(titles.length).toBeGreaterThan(0);
    for (const t of titles) { expect(t).not.toMatch(/\+\d+ more/); expect(t.split(' · ').length).toBeLessThanOrEqual(2); }
    await expect(page.locator('#list .rd .trk[data-k=ps]').first()).toBeVisible();
  });

  test('VR-04 footer links line up, each with an icon', async ({ page }) => {
    await open(page, '/about');
    const links = page.locator('#siteFoot .flink:visible');
    const n = await links.count();
    expect(n).toBeGreaterThanOrEqual(5);
    await expect(page.locator('#siteFoot .flink:visible .fic')).toHaveCount(n);
    const hs = new Set();
    for (let i = 0; i < n; i++) hs.add(Math.round((await links.nth(i).boundingBox()).height));
    expect(Math.max(...hs) - Math.min(...hs)).toBeLessThanOrEqual(24);
  });

  test('VR-05 the site has an icon for browser tabs and phones', async ({ page, request }) => {
    await open(page, '/');
    for (const sel of ['link[rel=icon]', 'link[rel=apple-touch-icon]', 'link[rel=manifest]']) {
      const href = await page.locator(sel).first().getAttribute('href');
      const r = await request.get(href);
      expect(r.status(), href).toBe(200);
    }
    const ico = await request.get('/favicon.ico');
    expect(ico.status()).toBe(200);
  });

  test('VR-06 each reading order shows its own small picture', async ({ page }) => {
    await startAsGuest(page);
    for (const k of ['bible', 'chrono', 'mix', 'mcheyne']) await expect(page.locator(`#styles [data-style=${k}] svg.opic`)).toHaveCount(1);
  });

  test('VR-07 the Bible map fills each book as it is read and marks books outside the plan', async ({ page }) => {
    await createQuickPlan(page, 'Gospels in 30 days');
    await expect(page.locator('#bmap .bt')).toHaveCount(66);
    await expect(page.locator('#bmap .bt.out')).toHaveCount(62);
    await expect(page.locator('#bmap .bt.now')).toHaveCount(1);
    await readShare(page, 0.3);
    await expect(page.locator('#bmap .bt.done')).toHaveCount(1);
    await expect(page.locator('#bmap .mh')).toContainText('1 of 4 books finished');
  });

  test('VR-08 the journey shows you, the milestones and the finish, and the Books tab is remembered', async ({ page }) => {
    await createQuickPlan(page, 'Bible in a year');
    await readShare(page, 0.3);
    await expect(page.locator('#pjour')).toBeVisible();
    await expect(page.locator('#pjour .you')).toHaveCount(1);
    // you walk as Moses with his staff past the Red Sea, Mount Sinai and the camp, towards Canaan; no date labels on the picture
    await expect(page.locator('#pjour .you .moses')).toHaveCount(1);
    await expect(page.locator('#pjour .fin')).toHaveCount(1);
    await expect(page.locator('#pjour .lm')).toHaveCount(3);
    await expect(page.locator('#pjour .lm.on')).toHaveCount(1);
    // the cloud that leads you is a wide, low cloud, not a tall pillar
    await expect(page.locator('#pjour .guide')).toHaveCount(1);
    await expect(page.locator('#pjour .pillar')).toHaveCount(0);
    await expect(page.locator('#pjour svg text')).toHaveText(['You']);
    await page.locator('[data-pv-tab=map]').click();
    await expect(page.locator('#bmap')).toBeVisible();
    await expect(page.locator('#pjour')).toBeHidden();
    await page.reload();
    await expect(page.locator('#bmap')).toBeVisible();
  });
});
