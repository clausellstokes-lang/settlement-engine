/**
 * e2e/signin-escape-and-new-password.spec.js (SITE-PAGE SIGNIN 9, 2026-12-09): the owner's two answers, by his word.
 *
 * UNIT 1, ESCAPE: Escape closes the sign-in pop-up from every field and control inside it, in every state it reaches,
 * and the focus returns to what opened it. The key guard keeps what it protects: a key typed in a field does not act on
 * the page behind (Ctrl+K, the command palette's key, opens nothing).
 *
 * UNIT 2, NEW PASSWORD: once the new password is accepted the page says so, and within two seconds the person is at the
 * sign-in, signed out of the reset link's session, with a line there saying the password is set. A refusal stays, with
 * today's words. What is sent to set the password is pinned.
 *
 * Runs on the CONFIGURED dev server (:5174, dummy service address) with EVERY request to the sign-in service answered
 * here from fixed data (page.route): no real account, no real address, nothing leaves the machine. Chromium only.
 * SIGNIN9_PLANT names one negative control (each arm's plant must turn it red): focus, leak, stuck, session, line, accept.
 */
import { test, expect } from '@playwright/test';

test.use({ baseURL: 'http://localhost:5174' });
// A container whose Chromium is not the one this Playwright pins names it here (as the lane's tools take `--chromium`).
if (process.env.PW_CHROMIUM) test.use({ launchOptions: { executablePath: process.env.PW_CHROMIUM } });
test.skip(({ browserName }) => browserName !== 'chromium', 'the stubbed service is wired for Chromium alone');

const PLANT = process.env.SIGNIN9_PLANT || '';
const EMAIL = 'nobody@example.invalid';
const MADE_UP = 'not-a-password';
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const TOKEN = `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ sub: '00000000-0000-4000-8000-000000000000', email: EMAIL, exp: 4102444800, role: 'authenticated' })}.c2ln`;
const USER = { id: '00000000-0000-4000-8000-000000000000', aud: 'authenticated', role: 'authenticated', email: EMAIL,
  email_confirmed_at: '2026-12-01T12:00:00Z', app_metadata: { provider: 'email' }, user_metadata: {}, created_at: '2026-12-01T12:00:00Z' };
const RECOVERY = `/set-new-password#access_token=${TOKEN}&refresh_token=made-up&expires_in=3600&expires_at=4102444800&token_type=bearer&type=recovery`;
const json = (body, status = 200) => ({ status, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(body) });

/** Answer every request to the service; `opts.put` answers the password's PUT. Returns the log of what was sent. */
async function wire(page, opts = {}) {
  const sent = [];
  await page.route('https://mock.supabase.co/**', async (r) => {
    const req = r.request(); const u = new URL(req.url());
    if (req.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } });
    sent.push({ method: req.method(), path: u.pathname, search: u.search, body: req.postData() });
    if (u.pathname === '/auth/v1/user' && req.method() === 'PUT') {
      if (opts.put === 'hold') return undefined; // never answered
      if (opts.put === 'refuse') return r.fulfill(json({ code: 422, error_code: 'same_password', msg: 'refused' }, 422));
      if (opts.put === 'expired') return r.fulfill(json({ code: 403, error_code: 'session_not_found', msg: 'refused' }, 403));
      return r.fulfill(json(USER));
    }
    if (u.pathname === '/auth/v1/user') return r.fulfill(json(USER));
    if (u.pathname === '/auth/v1/token') return r.fulfill(json({ error: 'invalid_grant', error_description: 'Invalid login credentials' }, 400));
    if (u.pathname === '/auth/v1/logout') return r.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*' } });
    if (u.pathname.startsWith('/rest/v1/')) return r.fulfill(json([]));
    return r.fulfill(json({}));
  });
  return sent;
}

// ── UNIT 1: ESCAPE ───────────────────────────────────────────────────────────────────────────────────────────────
async function openPopUp(page) {
  const opener = page.locator('button:not([role=dialog] *)', { hasText: /^Sign[\s-]?In$/i }).first();
  await opener.evaluate((el) => { el.dataset.signin9Opener = '1'; });
  await opener.click();
  await expect(page.getByRole('dialog')).toBeVisible();
}
const dialog = (page) => page.getByRole('dialog');

async function escapeFrom(page, focus) {
  await focus();
  const inside = await page.evaluate(() => !!document.activeElement?.closest('[role=dialog]'));
  expect(inside, 'the focus is inside the pop-up before Escape').toBe(true);
  await page.keyboard.press('Escape');
  await expect(dialog(page), 'Escape closed the pop-up').toHaveCount(0, { timeout: 2000 });
  if (PLANT === 'focus') await page.evaluate(() => document.activeElement?.blur());
  const back = await page.evaluate(() => document.activeElement?.dataset?.signin9Opener === '1');
  expect(back, 'the focus is back on what opened the pop-up').toBe(true);
}

test.describe('SIGNIN 9 unit 1: Escape closes the sign-in pop-up, focus back on its opener', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await wire(page);
    await page.goto('/create');
  });

  test('from the email field', async ({ page }) => {
    await openPopUp(page);
    await escapeFrom(page, () => dialog(page).locator('input[type=email]').first().focus());
  });
  test('from the password field', async ({ page }) => {
    await openPopUp(page);
    await escapeFrom(page, () => dialog(page).locator('input[type=password]').first().focus());
  });
  test('from a tab ("Create account"), in the create-account state', async ({ page }) => {
    await openPopUp(page);
    const tab = dialog(page).getByRole('button', { name: 'Create account', exact: true, pressed: false });
    await tab.click();
    await expect(dialog(page).locator('input[type=password]')).toHaveCount(2);
    await escapeFrom(page, () => tab.focus());
  });
  test('from the close button', async ({ page }) => {
    await openPopUp(page);
    await escapeFrom(page, () => dialog(page).getByRole('button', { name: 'Close', exact: true }).focus());
  });
  test('from the forgot-password step', async ({ page }) => {
    await openPopUp(page);
    await dialog(page).getByRole('button', { name: 'Reset password', exact: true }).click();
    await expect(dialog(page).getByRole('button', { name: 'Continue', exact: true })).toBeVisible();
    await escapeFrom(page, () => dialog(page).locator('input').first().focus());
  });
  test('from the refused sign-in, its error line shown', async ({ page }) => {
    await openPopUp(page);
    await dialog(page).locator('input[type=email]').first().fill(EMAIL);
    await dialog(page).locator('input[type=password]').first().fill(MADE_UP);
    await dialog(page).locator('input[type=password]').first().press('Enter');
    await expect(dialog(page).getByRole('alert').first()).toBeVisible();
    await escapeFrom(page, () => dialog(page).locator('input[type=password]').first().focus());
  });

  test('the guard holds: Ctrl+K typed in a field opens nothing behind the pop-up; letters stay in the field', async ({ page }) => {
    await openPopUp(page);
    if (PLANT === 'leak') {
      await page.evaluate(() => document.querySelector('[role=dialog]').addEventListener('keydown', (e) => {
        window.dispatchEvent(new KeyboardEvent('keydown', { key: e.key, ctrlKey: e.ctrlKey, metaKey: e.metaKey, bubbles: true }));
      }));
    }
    const email = dialog(page).locator('input[type=email]').first();
    await email.focus();
    await page.keyboard.press('Control+k');
    await page.keyboard.type('ab');
    await page.waitForTimeout(800);
    await expect(page.getByRole('dialog'), 'one dialog, the sign-in pop-up; no command palette').toHaveCount(1);
    await expect(dialog(page)).toHaveAttribute('aria-labelledby', 'auth-modal-title');
    await expect(email).toHaveValue('ab');
  });
});

// ── UNIT 2: NEW PASSWORD ─────────────────────────────────────────────────────────────────────────────────────────
async function setPassword(page) {
  await expect(page.locator('main#main-content').getByRole('button', { name: 'Set password', exact: true })).toBeVisible({ timeout: 10000 });
  const pw = page.locator('main#main-content input[type=password]');
  await pw.nth(0).fill(MADE_UP);
  await pw.nth(1).fill(MADE_UP);
  const t0 = Date.now();
  await page.locator('main#main-content').getByRole('button', { name: 'Set password', exact: true }).click();
  return t0;
}
const hasSession = (page) => page.evaluate(() => Object.keys(localStorage).some((k) => /^sb-.*-auth-token$/.test(k)));

test.describe('SIGNIN 9 unit 2: New password says so, then takes the person to the sign-in, signed out', () => {
  test.beforeEach(async ({ page }) => { await page.setViewportSize({ width: 1440, height: 900 }); });

  test('accepted: the success line, then within two seconds the sign-in, no session, its line; never resting on "Working..."', async ({ page }) => {
    const sent = await wire(page, { put: PLANT === 'stuck' ? 'hold' : 'ok' });
    await page.goto(RECOVERY);
    const t0 = await setPassword(page);
    const success = page.locator('main#main-content [role=status]', { hasText: 'Password set.' });
    await expect(success, 'the success line, in a polite status region').toBeVisible({ timeout: 1500 });
    const tSuccess = Date.now();
    await page.waitForURL((u) => u.pathname === '/signin', { timeout: 2500 });
    const tSignin = Date.now();
    expect(tSignin - t0, 'at the sign-in within two seconds of the press').toBeLessThanOrEqual(2000);
    expect(tSignin - tSuccess, 'the success line stood a beat a person can read').toBeGreaterThanOrEqual(900);
    if (PLANT === 'session') {
      await page.evaluate(() => localStorage.setItem('sb-mock-auth-token', '{"planted":true}'));
    }
    expect(await hasSession(page), 'no session of the reset link is left in this browser').toBe(false);
    // Since SIGNIN 12 step 3 the sign-in address opens the pop-up over the landing (SIGNIN 14, P5): the line and the form
    // stand in the dialog, the landing under it.
    const d = dialog(page);
    if (PLANT === 'line') {
      await d.locator('[role=status]').first().waitFor();
      await page.evaluate(() => document.querySelectorAll('[role=dialog] [role=status]').forEach((n) => n.remove()));
    }
    const line = d.locator('[role=status]', { hasText: 'Password set. Sign in with the new one.' });
    await expect(line, 'the line in the sign-in pop-up, in a polite status region').toBeVisible();
    await expect(d.locator('#auth-modal-title'), 'the pop-up in sign in').toHaveText('Sign in');
    await expect(d.locator('input[type=email]').first()).toBeVisible();
    await expect(page.locator('main #sf-hero-title'), 'over the landing').toHaveCount(1);
    await expect(page.getByText('Setting password…', { exact: false })).toHaveCount(0);
    await page.waitForTimeout(1200);
    expect(new URL(page.url()).pathname, 'the sign-in stays (no person to redirect)').toBe('/signin');
    // What is sent to set the password, equal to today's (pinned at the base); the sign-out the site's own.
    const put = sent.filter((s) => s.method === 'PUT' && s.path === '/auth/v1/user');
    expect(put.map((s) => JSON.parse(s.body))).toEqual([{ password: MADE_UP, code_challenge: null, code_challenge_method: null }]);
    const logout = sent.filter((s) => s.path === '/auth/v1/logout');
    expect(logout.map((s) => `${s.method} ${s.search}`)).toEqual(['POST ?scope=global']);
  });

  // RE-AIMED (rows 886 to 906, 40ba4bb7a2): the page says which refusal it met. OLD one line for both, the link's; NEW a password the
  // account already has says so, and any other refusal prints the line of the held lines (2026-12-23).
  for (const [put, says] of [
    ['refuse', 'That is already your password. Choose another.'],
    ['expired', 'Your password was not set. Try again, or choose another password. If the reset link has expired, press “Sign in”, then “Reset password”.'],
  ]) {
    test(`refused (${put === 'refuse' ? 'the same password' : 'the link no longer works'}): the page says so and stays; never resting on "Working..."`, async ({ page }) => {
      await wire(page, { put: PLANT === 'accept' ? 'ok' : put });
      await page.goto(RECOVERY);
      await setPassword(page);
      await expect(page.locator('main#main-content [role=alert]', { hasText: says })).toBeVisible({ timeout: 3000 });
      await page.waitForTimeout(2500);
      expect(new URL(page.url()).pathname).toBe('/set-new-password');
      await expect(page.locator('main#main-content').getByRole('button', { name: 'Set password', exact: true })).toBeEnabled();
      await expect(page.getByText('Setting password…', { exact: false })).toHaveCount(0);
    });
  }

  test('the sign-in reached any other way prints no such line', async ({ page }) => {
    await wire(page);
    await page.goto('/signin');
    await expect(dialog(page).locator('input[type=email]').first()).toBeVisible();
    await expect(page.getByText('Password set. Sign in with the new one.', { exact: false })).toHaveCount(0);
  });
});
