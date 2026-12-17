// Show-password eye button on every password box (sign in, create account, choose a new password).
import { test, expect, open } from './fixtures.mjs';

const pw = (page) => page.locator('#aPw');
const eye = (page) => page.locator('#aPwF .pweye');

test.describe('Show password', () => {
  test('PW-01 the eye button shows and hides the password', async ({ page }) => {
    await open(page, '/');
    await pw(page).fill('secret-123');
    await expect(pw(page)).toHaveAttribute('type', 'password');
    await expect(eye(page)).toHaveAttribute('aria-label', 'Show password');
    await expect(eye(page)).toHaveAttribute('aria-controls', 'aPw');
    await eye(page).click();
    await expect(pw(page)).toHaveAttribute('type', 'text');
    await expect(pw(page)).toHaveValue('secret-123');
    await expect(eye(page)).toHaveAttribute('aria-label', 'Hide password');
    await eye(page).click();
    await expect(pw(page)).toHaveAttribute('type', 'password');
    await expect(eye(page)).toHaveAttribute('aria-label', 'Show password');
  });

  test('PW-02 works with the keyboard and does not send the form', async ({ page }) => {
    await open(page, '/');
    await pw(page).fill('secret-123');
    await pw(page).focus();
    await page.keyboard.press('Tab');
    await expect(eye(page)).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(pw(page)).toHaveAttribute('type', 'text');
    await page.keyboard.press('Space');
    await expect(pw(page)).toHaveAttribute('type', 'password');
    await expect(page.locator('#aMsg')).toBeHidden();
  });

  test('PW-03 on Create account too, and switching tabs hides the password again', async ({ page }) => {
    await open(page, '/');
    await page.locator('#authCard [data-atab="up"]').click();
    await expect(eye(page)).toBeVisible();
    await eye(page).click();
    await expect(pw(page)).toHaveAttribute('type', 'text');
    await page.locator('#authCard .seg [data-atab="in"]').click();
    await expect(pw(page)).toHaveAttribute('type', 'password');
    await page.locator('#aForgot').click();
    await expect(eye(page)).toBeHidden();
  });

  test('PW-04 the eye button sits inside the box and is big enough to tap', async ({ page }) => {
    await open(page, '/');
    const i = await pw(page).boundingBox(), b = await eye(page).boundingBox();
    expect(b.width).toBeGreaterThanOrEqual(44);
    expect(b.height).toBeGreaterThanOrEqual(44);
    expect(b.x).toBeGreaterThan(i.x);
    expect(b.x + b.width).toBeLessThanOrEqual(i.x + i.width + 1);
    expect(b.y).toBeGreaterThanOrEqual(i.y - 1);
    expect(b.y + b.height).toBeLessThanOrEqual(i.y + i.height + 1);
  });

  test('PW-05 the new-password box has the eye button too', async ({ page }) => {
    await open(page, '/');
    await page.evaluate(() => { document.getElementById('pwBox').hidden = false; });
    const box = page.locator('#nPw'), b = page.locator('#pwBox .pweye');
    await box.fill('new-secret-1');
    await b.click();
    await expect(box).toHaveAttribute('type', 'text');
    await b.click();
    await expect(box).toHaveAttribute('type', 'password');
  });
});

test.describe('Show password in German', () => {
  test.use({ lang: 'de' });
  test('PW-06 the eye button is labelled in German', async ({ page }) => {
    await open(page, '/');
    await expect(eye(page)).toHaveAttribute('aria-label', 'Passwort anzeigen');
    await eye(page).click();
    await expect(eye(page)).toHaveAttribute('aria-label', 'Passwort verbergen');
    await eye(page).click();
    await expect(eye(page)).toHaveAttribute('aria-label', 'Passwort anzeigen');
  });
});
