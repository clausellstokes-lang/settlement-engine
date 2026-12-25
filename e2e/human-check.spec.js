/**
 * e2e/human-check.spec.js: the check that a person is signing in, in the real app (src/lib/humanCheck.js), at a desk
 * (1440) and at a phone (390, and 360 for the widget's own drawing).
 *
 * Runs on the client built with a key of its own (:5177, playwright.config.js). Cloudflare's script is answered here by a
 * stand-in, and every request to the sign-in service from fixed data: nothing leaves the machine. The service keeps the
 * real one's rule: a call with no token, or with a token used before, is refused whatever its password.
 */
import { test, expect } from '@playwright/test';

test.use({ baseURL: 'http://localhost:5177' });
if (process.env.PW_CHROMIUM) test.use({ launchOptions: { executablePath: process.env.PW_CHROMIUM } });
test.skip(({ browserName }) => browserName !== 'chromium', 'the window is set by each case itself');

const EMAIL = 'nobody@example.invalid';
const RIGHT = 'the-right-one';
const BLOCKED = 'The check against bots did not finish. Press “Try again”, or sign in with Google or Discord. If your browser or network blocks challenges.cloudflare.com, allow it first.';
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
const json = (body, status = 200) => ({ status, contentType: 'application/json', headers: CORS, body: JSON.stringify(body) });

/** The widget's stand-in: a new token for every asking; told to, it first asks the person to act, in a box of the real one's size. */
const WIDGET = (asks) => `(() => {
  let n = 0; const all = {};
  const answer = (w) => setTimeout(() => {
    if (${asks} && !w.acted) {
      const press = document.createElement('button');
      press.type = 'button'; press.textContent = 'I am a person'; press.setAttribute('data-stand-in', '');
      press.style.cssText = 'box-sizing:border-box;display:block;border:1px solid;' + (w.o.size === 'compact' ? 'width:150px;height:140px' : 'width:300px;height:65px');
      press.onclick = () => { w.acted = true; press.remove(); w.o['after-interactive-callback'](); answer(w); };
      w.box.append(press); w.o['before-interactive-callback']();
    } else w.o.callback('token-' + (++n));
  }, 50);
  window.turnstile = {
    render(box, o) { const id = 'w' + Math.random(); all[id] = { box, o }; answer(all[id]); return id; },
    reset(id) { answer(all[id]); },
    remove(id) { delete all[id]; },
  };
})();`;

/** Answer the service and Cloudflare. `through()` false: the browser or the network keeps the script out. */
async function wire(page, { asks = false, through = () => true } = {}) {
  const seen = { tokens: [], scripts: 0, refused: 0 };
  await page.route('https://challenges.cloudflare.com/**', (r) => {
    seen.scripts += 1;
    return through() ? r.fulfill({ contentType: 'text/javascript', body: WIDGET(asks) }) : r.abort('blockedbyclient');
  });
  await page.route('https://mock.supabase.co/**', (r) => {
    const req = r.request();
    const { pathname } = new URL(req.url());
    if (req.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: CORS });
    if (pathname === '/auth/v1/token') {
      const body = JSON.parse(req.postData() || '{}');
      const token = body.gotrue_meta_security?.captcha_token;
      const good = token && !seen.tokens.includes(token);
      seen.tokens.push(token);
      if (!good) { seen.refused += 1; return r.fulfill(json({ code: 400, error_code: 'captcha_failed', msg: 'captcha protection: request disallowed' }, 400)); }
      if (body.password !== RIGHT) return r.fulfill(json({ code: 400, error_code: 'invalid_credentials', msg: 'Invalid login credentials' }, 400));
      const now = Math.floor(Date.now() / 1000);
      return r.fulfill(json({ access_token: 'mock', token_type: 'bearer', expires_in: 86400, expires_at: now + 86400, refresh_token: 'mock',
        user: { id: '00000000-0000-4000-8000-000000000001', aud: 'authenticated', role: 'authenticated', email: EMAIL, identities: [], user_metadata: {}, app_metadata: {} } }));
    }
    return r.fulfill(json(pathname.startsWith('/rest/v1/') ? [] : {}));
  });
  return seen;
}

async function openSignIn(page) {
  await page.goto('/signin');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible({ timeout: 30_000 });
  return dialog;
}
async function send(dialog, password) {
  await dialog.getByLabel('Email', { exact: true }).fill(EMAIL);
  await dialog.locator('input[type="password"]').fill(password);
  await dialog.getByRole('button', { name: 'Sign in', exact: true }).last().click();
}
const signInPress = (dialog) => dialog.locator('button:not([aria-pressed])', { hasText: /^Sign in$/ });

for (const [width, height] of [[1440, 900], [390, 844]]) {
  test.describe(`the check of a person, at ${width}`, () => {
    test.use({ viewport: { width, height } });
    test.setTimeout(90_000);

    test('a wrong password, then the right one, gets in: two calls, two tokens, nothing drawn', async ({ page }) => {
      const seen = await wire(page);
      const dialog = await openSignIn(page);
      await send(dialog, 'a-wrong-one');
      await expect(dialog.getByRole('alert')).toHaveText('That email or password did not work. Check both and try again.');
      expect(await dialog.locator('.sf-human-check').evaluate((el) => el.getBoundingClientRect().height)).toBe(0);
      await dialog.locator('input[type="password"]').fill(RIGHT);
      await signInPress(dialog).click();
      await expect(dialog).toBeHidden({ timeout: 15_000 });
      expect(seen.refused).toBe(0);
      expect(seen.tokens).toHaveLength(2);
      expect(new Set(seen.tokens).size).toBe(2);
    });

    test('blocked: the form says so and sends nothing; let through, "Try again" and the password get in', async ({ page }) => {
      let open = false;
      const seen = await wire(page, { through: () => open });
      const dialog = await openSignIn(page);
      await expect(dialog.getByRole('alert')).toHaveText(BLOCKED);
      await send(dialog, RIGHT);
      await expect(dialog.getByRole('alert')).toHaveText(BLOCKED);
      expect(seen.tokens).toEqual([]);
      open = true;
      await dialog.getByRole('button', { name: 'Try again' }).click();
      await expect(dialog.getByRole('alert')).toHaveCount(0);
      await signInPress(dialog).click();
      await expect(dialog).toBeHidden({ timeout: 15_000 });
      expect(seen.tokens).toHaveLength(1);
    });
  });
}

test('at 360 the widget, when the person has to act, stands in the form\'s flow and covers nothing', async ({ page }) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 360, height: 740 });
  const seen = await wire(page, { asks: true });
  const dialog = await openSignIn(page);
  const widget = dialog.locator('[data-stand-in]');
  await expect(widget).toBeVisible();
  const { box, others, room } = await dialog.evaluate((d) => {
    const rect = (el) => { const b = el.getBoundingClientRect(); return { left: b.left, right: b.right, top: b.top, bottom: b.bottom, name: el.textContent || el.type }; };
    const form = d.querySelector('.sg-signin-form');
    return { box: rect(d.querySelector('[data-stand-in]')), room: rect(form), others: [...form.querySelectorAll('input, button:not([data-stand-in])')].map(rect) };
  });
  expect(others.length).toBeGreaterThan(4);
  for (const o of others) expect(o.bottom <= box.top || o.top >= box.bottom, `the widget covers "${o.name}"`).toBe(true);
  expect(box.left).toBeGreaterThanOrEqual(room.left - 1);
  expect(box.right).toBeLessThanOrEqual(room.right + 1);
  // The person takes longer than the limit of a check that does not answer: the form does not call that blocked.
  await page.waitForTimeout(11_000);
  await expect(dialog.getByRole('alert')).toHaveCount(0);
  await send(dialog, RIGHT); // held until the person has acted
  expect(seen.tokens).toEqual([]);
  await widget.click();
  await expect(dialog).toBeHidden({ timeout: 15_000 });
  expect(seen.tokens).toHaveLength(1);
});

test('the script is asked for when such a form opens, and on no other page', async ({ page }) => {
  test.setTimeout(120_000);
  const seen = await wire(page);
  await page.goto('/forge');
  await expect(page.getByRole('button', { name: /^Sign in$/ }).first()).toBeVisible({ timeout: 30_000 });
  await page.waitForTimeout(1500);
  expect(seen.scripts, 'Forge, the pop-up closed').toBe(0);
  await page.getByRole('button', { name: /^Sign in$/ }).first().click();
  await expect.poll(() => seen.scripts, { message: 'the pop-up open' }).toBe(1);
  await send(page.getByRole('dialog'), RIGHT);
  await expect(page.getByRole('dialog')).toBeHidden({ timeout: 15_000 });
  await page.goto('/account');
  await expect(page.getByRole('heading', { name: /profile/i }).first()).toBeVisible({ timeout: 30_000 });
  await page.waitForTimeout(1500);
  expect(seen.scripts, 'Account, on another section').toBe(1);
  await page.goto('/account?section=security');
  await expect(page.getByRole('button', { name: 'Change password' })).toBeVisible({ timeout: 30_000 });
  await expect.poll(() => seen.scripts, { message: 'Account, Security' }).toBe(2);
});
