/**
 * e2e/signin-one-container.spec.js (SITE-PAGE SIGNIN 10, 2026-12-09): the sign-in family's one container, step by step.
 *
 * UNIT A, THE PLAIN BUTTONS (the owner's word: "the forgot password button is half size and not centered ... make it the
 * same size as the other buttons and centered"; the chair's ruling: all three of the twin's buttons on the sign-in panel,
 * "Forgot password?", "Resend", "Use a different email"). Each one's box equals the full-width plain button's ("Continue
 * with Google") in left, width and height to a pixel, its words centred on the box, its face the plain button's (not gold).
 *
 * Runs on the CONFIGURED dev server (:5174, dummy service address) with EVERY request to the sign-in service answered here
 * from fixed data (page.route): no real account, no real address, nothing leaves the machine. Chromium only.
 * SIGNIN10_PLANT names one negative control (each arm's plant must turn it red): narrow.
 */
import { test, expect } from '@playwright/test';
import { ABOUT_UNITS, isPublished } from '../src/lib/aboutMapping.js';

test.use({ baseURL: 'http://localhost:5174' });
if (process.env.PW_CHROMIUM) test.use({ launchOptions: { executablePath: process.env.PW_CHROMIUM } });
test.skip(({ browserName }) => browserName !== 'chromium', 'the stubbed service is wired for Chromium alone');

const PLANT = process.env.SIGNIN10_PLANT || '';
const EMAIL = 'nobody@example.invalid';
const json = (body, status = 200) => ({ status, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(body) });

/** Answer every request to the service from fixed data; a password sign-in is refused. Returns the log of what was sent. */
async function wire(page) {
  const sent = [];
  await page.route('https://mock.supabase.co/**', async (r) => {
    const req = r.request(); const u = new URL(req.url());
    if (req.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } });
    sent.push({ method: req.method(), path: u.pathname, search: u.search, body: req.postData() });
    if (u.pathname === '/auth/v1/token') return r.fulfill(json({ error: 'invalid_grant', error_description: 'Invalid login credentials' }, 400));
    if (u.pathname.startsWith('/rest/v1/')) return r.fulfill(json([]));
    if (u.pathname === '/functions/v1/auth-recovery') {
      const body = JSON.parse(req.postData() || '{}');
      if (body.action === 'lookup') return r.fulfill(json({ exists: true, slot: 1, questionId: 'first_street' }));
      if (body.action === 'verify') return r.fulfill(json({ ok: true }));
      return r.fulfill(json({ error: 'unavailable' }, 503));
    }
    return r.fulfill(json({}));
  });
  return sent;
}

const WIDTHS = [[1440, 900], [390, 844]];

/** The box of a button and the centre of its words (the union of its text nodes' rects), and its face. */
async function boxOf(locator, plain = true) {
  await locator.scrollIntoViewIfNeeded();
  return locator.evaluate(async (el, narrow) => {
    // The plant: the cure undone on the measured button alone (its own width, at the column's start, as today).
    if (narrow) { el.style.width = 'auto'; el.style.alignSelf = 'flex-start'; el.style.marginRight = 'auto'; }
    // The face is read once the button's own transitions have ended (the chair's ruling E-16 point 6, SIGNIN 14): read
    // mid-transition its colour was an in-between value one run in five. The page's own state, never a sleep.
    await Promise.all(el.getAnimations().map((a) => a.finished.catch(() => {})));
    const b = el.getBoundingClientRect();
    const range = document.createRange();
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let l = Infinity; let r = -Infinity;
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!n.textContent.trim()) continue;
      range.selectNodeContents(n);
      for (const rc of range.getClientRects()) { l = Math.min(l, rc.left); r = Math.max(r, rc.right); }
    }
    const cs = getComputedStyle(el);
    return { left: b.left, width: b.width, height: b.height, centre: b.left + b.width / 2, words: (l + r) / 2,
      bg: cs.backgroundColor, color: cs.color, border: cs.borderTopColor, tag: el.tagName, type: el.type };
  }, plain && PLANT === 'narrow');
}

function sameBox(got, ref, what) {
  expect.soft(Math.abs(got.left - ref.left), `${what}: its left is the full-width plain button's`).toBeLessThan(1);
  expect.soft(Math.abs(got.width - ref.width), `${what}: its width is the full-width plain button's (${got.width} vs ${ref.width})`).toBeLessThan(1);
  expect.soft(Math.abs(got.height - ref.height), `${what}: its height is the full-width plain button's (${got.height} vs ${ref.height})`).toBeLessThan(1);
  expect.soft(Math.abs(got.words - got.centre), `${what}: its words are centred on its box`).toBeLessThan(1);
  expect.soft([got.bg, got.border], `${what}: a plain button's face (not gold)`).toEqual([ref.bg, ref.border]);
  expect.soft([got.tag, got.type], `${what}: still a button`).toEqual(['BUTTON', 'button']);
}


for (const [W, H] of WIDTHS) {
  test.describe(`SIGNIN 10 unit A at ${W}: the plain buttons take the full-width plain button's box, centred`, () => {
    test.beforeEach(async ({ page }) => { await page.setViewportSize({ width: W, height: H }); await wire(page); });

    for (const where of ['the pop-up', '/signin']) {
      test(`${where}: "Forgot password?", then "Resend" and "Use a different email"`, async ({ page }) => {
        let scope;
        if (where === 'the pop-up') {
          await page.goto('/create');
          await page.locator('button:not([role=dialog] *)', { hasText: /^Sign[\s-]?In$/i }).first().click();
          scope = page.getByRole('dialog');
          await expect(scope).toBeVisible();
        } else {
          // Since SIGNIN 12 step 3 the address opens the pop-up over the landing: the form stands in the dialog there.
          await page.goto('/signin');
          scope = page.getByRole('dialog');
          await expect(scope).toBeVisible();
        }
        const google = scope.getByRole('button', { name: /Sign in with Google/ });
        await expect(google).toBeVisible();
        const ref = await boxOf(google, false);
        const forgot = scope.getByRole('button', { name: 'Reset password', exact: true });
        sameBox(await boxOf(forgot), ref, 'Reset password');

        await scope.locator('input[type=email]').first().fill(EMAIL);
        await scope.getByRole('button', { name: /sign-in link/i }).click();
        const resend = scope.getByRole('button', { name: 'Resend link', exact: true });
        await expect(resend).toBeVisible();
        sameBox(await boxOf(resend), ref, 'Resend link');
        sameBox(await boxOf(scope.getByRole('button', { name: 'Use a different email', exact: true })), ref, 'Use a different email');
      });
    }
  });
}

// ── UNIT 0 (SIGNIN 11; the chair's ruling on SIGNIN 10's question): "Start over" (the security question) and "Back to
// sign in" (the link sent) in the forgot-password flow take the same full drawing, for the owner's reason, consistency.
// Each one's box equals the full-width plain button's ("Continue with Google", read in the same pop-up) in left, width
// and height to a pixel, its words centred, a plain button's face; still a button. Plant `narrow`: red.
for (const [W, H] of WIDTHS) {
  test(`SIGNIN 11 unit 0 at ${W}: "Use a different email" and "Back to sign in" (forgot password) take the full-width plain button's box`, async ({ page }) => {
    await page.setViewportSize({ width: W, height: H }); await wire(page);
    await page.goto('/create');
    await page.locator('button:not([role=dialog] *)', { hasText: /^Sign[\s-]?In$/i }).first().click();
    const d = page.getByRole('dialog');
    await expect(d).toBeVisible();
    const ref = await boxOf(d.getByRole('button', { name: /Sign in with Google/ }), false);
    await d.getByRole('button', { name: 'Reset password', exact: true }).click();
    await d.locator('input[type=email]').first().fill(EMAIL);
    await d.getByRole('button', { name: 'Continue', exact: true }).click();
    // RE-AIMED (CURES BROWSER 1, the chair's ruling of 17:03 UTC on 2026-12-18): the button reads "Use a different email"
    // (src/copy/en.js auth.recovery.startOver) since plain build 3, unit 3 (OLD-NEW section 0); it read "Start over with a
    // different email".
    const over = d.getByRole('button', { name: 'Use a different email', exact: true });
    await expect(over).toBeVisible();
    sameBox(await boxOf(over), ref, 'Use a different email');
    await d.locator('input[type=text]').first().fill('made-up answer');
    await d.getByRole('button', { name: 'Check answer', exact: true }).click();
    const back = d.getByRole('button', { name: 'Sign in', exact: true });
    await expect(back).toBeVisible();
    await page.mouse.move(1, 1); // the pointer off the button it was pressed over (its hover face is not its face)
    sameBox(await boxOf(back), ref, 'Sign in (the link sent)');
  });
}

// ── P1 (SIGNIN 12; the chair's ruling (1) recorded by SIGNIN 11): the forgot-password flow's FIRST step's "Back to sign
// in" (under "Continue") takes the same full drawing as its two siblings, for the owner's reason, consistency. Its box
// equals the full-width plain button's ("Continue with Google", read in the same pop-up) in left, width and height to a
// pixel, its words centred, a plain button's face; still a button. Plant `narrow`: red.
for (const [W, H] of WIDTHS) {
  test(`SIGNIN 12 P1 at ${W}: "Back to sign in" (forgot password, the email step) takes the full-width plain button's box`, async ({ page }) => {
    await page.setViewportSize({ width: W, height: H }); await wire(page);
    await page.goto('/create');
    await page.locator('button:not([role=dialog] *)', { hasText: /^Sign[\s-]?In$/i }).first().click();
    const d = page.getByRole('dialog');
    await expect(d).toBeVisible();
    const ref = await boxOf(d.getByRole('button', { name: /Sign in with Google/ }), false);
    await d.getByRole('button', { name: 'Reset password', exact: true }).click();
    await expect(d.getByRole('button', { name: 'Continue', exact: true })).toBeVisible();
    await page.mouse.move(1, 1); // the pointer off the button it was pressed over
    sameBox(await boxOf(d.getByRole('button', { name: 'Sign in', exact: true })), ref, 'Sign in (the email step)');
  });
}

// ── P2 (SIGNIN 12; the chair's ruling (iii) on the measure's plan): TAB IS KEPT INSIDE THE POP-UP in its three states.
// From the last control Tab reaches the first; Shift+Tab from the first reaches the last; a walk of Tab presses longer
// than the dialog's controls never leaves it. Red before: the card's key guard stopped Tab from reaching the trap, so
// the walk left the dialog. Plant (a source plant, restored by sha256): Tab stopped again in the card's key guard.
test.describe('SIGNIN 12 P2: Tab is kept inside the pop-up', () => {
  const stops = (page) => page.evaluate(() => {
    const d = document.querySelector('[role=dialog]');
    const sel = 'a[href],button:not([disabled]),textarea:not([disabled]),input:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])';
    return [...d.querySelectorAll(sel)].filter((e) => e.tabIndex !== -1 && e.getClientRects().length > 0).length;
  });
  const where = (page) => page.evaluate(() => {
    const d = document.querySelector('[role=dialog]'); const a = document.activeElement;
    const sel = 'a[href],button:not([disabled]),textarea:not([disabled]),input:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])';
    const list = [...d.querySelectorAll(sel)].filter((e) => e.tabIndex !== -1 && e.getClientRects().length > 0);
    return { inside: !!a && d.contains(a) && a !== d, index: list.indexOf(a), count: list.length };
  });
  for (const state of ['sign in', 'create account', 'forgot password']) {
    test(`${state}, at 1440 x 900`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 }); await wire(page);
      await page.goto('/create');
      await page.locator('button:not([role=dialog] *)', { hasText: /^Sign[\s-]?In$/i }).first().click();
      const d = page.getByRole('dialog');
      await expect(d).toBeVisible();
      if (state === 'create account') {
        await d.getByRole('button', { name: 'Create account', exact: true, pressed: false }).click();
        await expect(d.locator('input[type=password]')).toHaveCount(2);
      } else if (state === 'forgot password') {
        await d.getByRole('button', { name: 'Reset password', exact: true }).click();
        await expect(d.getByRole('button', { name: 'Continue', exact: true })).toBeVisible();
      }
      const n = await stops(page);
      expect(n, 'the dialog has controls to walk').toBeGreaterThan(3);
      // the first control (Close), then Shift+Tab: the last
      await d.getByRole('button', { name: 'Close', exact: true }).focus();
      expect((await where(page)).index, 'Close is the first stop').toBe(0);
      await page.keyboard.press('Shift+Tab');
      const back = await where(page);
      expect.soft(back.inside && back.index === n - 1, `Shift+Tab from the first reaches the last (${JSON.stringify(back)})`).toBe(true);
      // from the last, Tab: the first
      await page.keyboard.press('Tab');
      const fwd = await where(page);
      expect.soft(fwd.inside && fwd.index === 0, `Tab from the last reaches the first (${JSON.stringify(fwd)})`).toBe(true);
      // a walk longer than the dialog never leaves it
      const left = [];
      for (let i = 0; i < n + 3; i += 1) {
        await page.keyboard.press('Tab');
        const w = await where(page);
        if (!w.inside) left.push(i + 1);
      }
      expect(left, `Tab presses (of ${n + 3}) after which the focus stood outside the dialog`).toEqual([]);
      await expect(d).toBeVisible();
    });
  }
});

// ── STEP 2 (SIGNIN 11; the measure's plan with the chair's ruling (ii)): THE HEADING BY STATE. The pop-up's band reads
// "Welcome back" in sign in, "Create your account" in create account, "Reset your password" in forgot password, and
// follows the form as it switches in place (the tabs, "Forgot password?", "Back to sign in"). Red before step 2: the band
// reads "Welcome back" in every state.
test.describe('SIGNIN 11 step 2: the pop-up\'s heading follows its state', () => {
  for (const [W, H] of WIDTHS) {
    test(`at ${W}: sign in, create account, sign in, forgot password, back to sign in`, async ({ page }) => {
      await page.setViewportSize({ width: W, height: H }); await wire(page);
      await page.goto('/create');
      await page.locator('button:not([role=dialog] *)', { hasText: /^Sign[\s-]?In$/i }).first().click();
      const d = page.getByRole('dialog');
      await expect(d).toBeVisible();
      const heading = d.locator('#auth-modal-title');
      const seen = [];
      const read = async (want) => { await expect.soft(heading).toHaveText(want, { timeout: 2000 }); seen.push(await heading.textContent()); };
      await read('Sign in');
      await d.getByRole('button', { name: 'Create account', exact: true, pressed: false }).click();
      await expect(d.locator('input[type=password]')).toHaveCount(2);
      await read('Create account');
      await d.getByRole('button', { name: 'Sign in', exact: true, pressed: false }).click();
      await read('Sign in');
      await d.getByRole('button', { name: 'Reset password', exact: true }).click();
      await expect(d.getByRole('button', { name: 'Continue', exact: true })).toBeVisible();
      await read('Reset password');
      await d.getByRole('button', { name: 'Sign in', exact: true }).click();
      await read('Sign in');
      // the dialog is still named by its band
      await expect(d).toHaveAccessibleName('Sign in');
      expect(seen).toEqual(['Sign in', 'Create account', 'Sign in', 'Reset password', 'Sign in']);
    });
  }
});

// ── STEP 1: THE BOUND AT EVERY WIDTH ─────────────────────────────────────────────────────────────────────────────
// A short desk window (1440 x 600): the pop-up is bounded to the window and its body scrolls, so every control can be
// brought whole into view by the wheel over the dialog, as on a phone. Plant `unbound`: the dialog's bound and its body's
// scroll taken away (today's desk drawing): red.
async function reachable(page) {
  const dlg = page.getByRole('dialog');
  if (PLANT === 'unbound') {
    await page.evaluate(() => { const d = document.querySelector('[role=dialog]'); d.style.maxHeight = 'none'; d.style.display = 'block';
      d.querySelectorAll('*').forEach((e) => { if (/(auto|scroll)/.test(getComputedStyle(e).overflowY)) e.style.overflowY = 'visible'; }); });
  }
  const box = await dlg.boundingBox();
  await page.mouse.move(box.x + box.width / 2, Math.max(1, Math.min(box.y + box.height / 2, 599)));
  const seen = new Set(); let total = 0;
  for (let step = 0; step < 25; step += 1) {
    const r = await page.evaluate(() => {
      const d = document.querySelector('[role=dialog]');
      const ctl = [...d.querySelectorAll('button, input, a[href]')].filter((e) => e.getBoundingClientRect().height > 0);
      const whole = (el) => {
        const b = el.getBoundingClientRect();
        if (b.top < -0.5 || b.bottom > innerHeight + 0.5) return false;
        for (let a = el.parentElement; a; a = a.parentElement) {
          if (getComputedStyle(a).overflowY === 'visible') continue;
          const c = a.getBoundingClientRect(); if (b.top < c.top - 0.5 || b.bottom > c.bottom + 0.5) return false;
        }
        return true;
      };
      return { total: ctl.length, whole: ctl.map((e, i) => (whole(e) ? i : -1)).filter((i) => i >= 0) };
    });
    total = r.total; r.whole.forEach((i) => seen.add(i));
    await page.mouse.wheel(0, 120); await page.waitForTimeout(80);
  }
  return { seen: seen.size, total };
}

test.describe('SIGNIN 10 step 1: on a short desk window (1440 x 600) every control of the pop-up can be reached', () => {
  test.beforeEach(async ({ page }) => { await page.setViewportSize({ width: 1440, height: 600 }); await wire(page); });
  const open = async (page) => {
    await page.goto('/create');
    await page.locator('button:not([role=dialog] *)', { hasText: /^Sign[\s-]?In$/i }).first().click();
    await expect(page.getByRole('dialog')).toBeVisible();
  };
  test('sign in, at rest', async ({ page }) => {
    await open(page);
    const r = await reachable(page);
    expect(r.seen, `reachable ${r.seen} of ${r.total}`).toBe(r.total);
  });
  test('sign in, refused (its error line shown)', async ({ page }) => {
    await open(page);
    const d = page.getByRole('dialog');
    await d.locator('input[type=email]').first().fill(EMAIL);
    await d.locator('input[type=password]').first().fill('not-a-password');
    await d.locator('input[type=password]').first().press('Enter');
    await expect(d.getByRole('alert').first()).toBeVisible();
    const r = await reachable(page);
    expect(r.seen, `reachable ${r.seen} of ${r.total}`).toBe(r.total);
  });
});

// ── STEP 3 (SIGNIN 12, P3; the measure's plan step 3 with the chair's rulings): THE THREE ADDRESSES OPEN THE POP-UP OVER
// THE LANDING. At /signin, /register and /reset-password a visitor sees the landing (its hero) and over it the pop-up in
// sign in, create account and forgot password, under the heading of that state; the tab keeps the address's title. A
// password sign-in made in the pop-up follows a safe `next`; closing it returns to the landing's own address, /home; the
// refusal line of a guarded `next` prints in it; a member at any of the three goes to `next` or /create. Red before step
// 3: a page, no dialog. Plants (source, restored by sha256): the mode not passed (every address opens on sign in); the
// success road without `next` (lands /create): each red.
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const USER_ID = '00000000-0000-4000-8000-000000000000';
const TOKEN = `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ sub: USER_ID, email: EMAIL, exp: 4102444800, role: 'authenticated' })}.c2ln`;
const USER = { id: USER_ID, aud: 'authenticated', role: 'authenticated', email: EMAIL, email_confirmed_at: '2026-12-01T12:00:00Z',
  app_metadata: { provider: 'email' }, user_metadata: {}, created_at: '2026-12-01T12:00:00Z' };
const SESSION = { access_token: TOKEN, token_type: 'bearer', expires_in: 3600, expires_at: 4102444800, refresh_token: 'made-up', user: USER };

/** The service from fixed data that ANSWERS a sign-in with a made-up session (no account; nothing leaves the machine). */
async function wireSession(page, member = false) {
  await page.route('https://mock.supabase.co/**', async (r) => {
    const req = r.request(); const u = new URL(req.url());
    if (req.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } });
    if (u.pathname === '/auth/v1/token') return r.fulfill(json(SESSION));
    if (u.pathname === '/auth/v1/user') return member ? r.fulfill(json(USER)) : r.fulfill(json({ message: 'no session' }, 401));
    if (u.pathname === '/auth/v1/logout') return r.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*' } });
    if (u.pathname.startsWith('/rest/v1/profiles')) return r.fulfill(json(u.searchParams.get('select') ? [] : {}));
    return r.fulfill(json(req.method() === 'GET' ? [] : {}));
  });
  if (member) await page.addInitScript((s) => { try { localStorage.setItem('sb-mock-auth-token', s); } catch { /* none */ } }, JSON.stringify(SESSION));
}

const ADDRESS = [
  { path: '/signin', heading: 'Sign in', title: /^Sign in/, form: async (d) => { await expect(d.locator('input[type=password]')).toHaveCount(1); await expect(d.getByRole('button', { name: 'Reset password', exact: true })).toBeVisible(); } },
  { path: '/register', heading: 'Create account', title: /^Create account/, form: async (d) => { await expect(d.locator('input[type=password]')).toHaveCount(2); await expect(d.getByRole('button', { name: 'Create account', exact: true, pressed: false })).toBeVisible(); } },
  { path: '/reset-password', heading: 'Reset password', title: /^Reset password/, form: async (d) => { await expect(d.locator('input[type=password]')).toHaveCount(0); await expect(d.getByRole('button', { name: 'Continue', exact: true })).toBeVisible(); } },
];

test.describe('SIGNIN 12 step 3: the three addresses open the pop-up over the landing', () => {
  for (const [W, H] of WIDTHS) {
    for (const a of ADDRESS) {
      test(`${a.path} at ${W}: the landing, and over it the pop-up in its form under its heading`, async ({ page }) => {
        await page.setViewportSize({ width: W, height: H }); await wireSession(page);
        await page.goto(a.path);
        const d = page.getByRole('dialog');
        await expect(d, 'a dialog stands at the address').toBeVisible();
        await expect(page.locator('main #sf-hero-title'), 'the landing stands under it').toHaveCount(1);
        const heading = d.locator('#auth-modal-title');
        await expect(heading).toHaveText(a.heading);
        await a.form(d);
        await expect(page).toHaveTitle(a.title);
        expect(new URL(page.url()).pathname, 'the address stays').toBe(a.path);
      });
    }
  }

  test('/signin?next=%2Ffounders: a password sign-in made in the pop-up ends on /founders', async ({ page }) => {
    await wireSession(page);
    await page.goto('/signin?next=%2Ffounders');
    const d = page.getByRole('dialog');
    await expect(d).toBeVisible();
    await d.locator('input[type=email]').fill(EMAIL);
    await d.locator('input[type=password]').fill('not-a-password');
    await d.getByRole('button', { name: 'Sign in', exact: true, pressed: false }).click();
    await expect(d).toHaveCount(0, { timeout: 8000 });
    await expect.poll(() => new URL(page.url()).pathname, { timeout: 8000 }).toBe('/founders');
    await page.waitForTimeout(800);
    expect(new URL(page.url()).pathname, 'and stays there').toBe('/founders');
  });

  test('/signin?next=%2Faccount: the refusal line of the guarded page prints in the pop-up, above the form', async ({ page }) => {
    await wireSession(page);
    await page.goto('/signin?next=%2Faccount');
    const d = page.getByRole('dialog');
    await expect(d).toBeVisible();
    await expect(d.getByText(/Account/).first()).toBeVisible();
    const lines = await d.locator('.sg-signin-modal').evaluate((el) => el.firstElementChild && el.firstElementChild.textContent);
    expect(lines, 'the refusal line, first in the sheet').toBe('The Account page needs an account.'); // RE-AIMED: its words alone, the heading right above says "Sign in" (9cacd1803e)
  });

  test('/register: closing the pop-up returns to the landing at /home; Back does not reopen it', async ({ page }) => {
    await wireSession(page);
    await page.goto('/create');
    await page.goto('/register');
    const d = page.getByRole('dialog');
    await expect(d).toBeVisible();
    await d.getByRole('button', { name: 'Close', exact: true }).click();
    await expect(d).toHaveCount(0);
    expect(new URL(page.url()).pathname).toBe('/home');
    await expect(page.locator('main #sf-hero-title')).toHaveCount(1);
    await page.reload();
    await expect(page.locator('main #sf-hero-title')).toHaveCount(1);
    await expect(page.getByRole('dialog'), 'a reload does not reopen it').toHaveCount(0);
  });

  test('/reset-password: Escape closes it to /home as well', async ({ page }) => {
    await wireSession(page);
    await page.goto('/reset-password');
    const d = page.getByRole('dialog');
    await expect(d).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(d).toHaveCount(0);
    expect(new URL(page.url()).pathname).toBe('/home');
  });

  for (const [open, end] of [['/register?next=%2Faccount', '/account'], ['/signin', '/forge'], ['/reset-password', '/forge'], ['/reset-password?next=%2Ffounders', '/founders']]) {
    test(`a member at ${open} ends on ${end} (no pop-up)`, async ({ page }) => {
      await wireSession(page, true);
      await page.goto(open);
      await expect.poll(() => new URL(page.url()).pathname, { timeout: 10000 }).toBe(end);
      await expect(page.getByRole('dialog')).toHaveCount(0);
    });
  }
});

// ── P5 (SIGNIN 14; the start file's P5 and the chair's ruling (ii)): THE STAYING PAGES' WAYS TO THE SIGN-IN, AND THE
// POP-UP'S OWN TABS. Since step 3 the mail pages' "Go to sign in" (Verify, Confirmed), New password's "Back to sign in"
// and its "Reset password" travel to an address that opens the pop-up over the landing: each is shown to reach the
// pop-up in its form (sign in; forgot password for the reset link). Ruling (ii): the retired foot links of the three
// pages are held by the pop-up's own controls: at /signin the "Create Account" tab shows the create form, at /register
// the "Sign In" tab shows the sign-in form, at /reset-password "Back to sign in" shows the sign-in form. New password's
// success line in the pop-up is in `e2e/signin-escape-and-new-password.spec.js` (SIGNIN 9 unit 2, read in the dialog
// since P5). Green at their base (step 3 built the roads); each red under a source plant (restored by sha256): the
// address's mode not passed; the pop-up not mounted at the three addresses.
const SIGN_IN = ADDRESS[0]; const CREATE = ADDRESS[1]; const FORGOT = ADDRESS[2];

async function popUpAt(page, a) {
  await expect.poll(() => new URL(page.url()).pathname, { timeout: 8000 }).toBe(a.path);
  const d = page.getByRole('dialog');
  await expect(d, 'the pop-up stands at the address').toBeVisible();
  await expect(page.locator('main #sf-hero-title'), 'over the landing').toHaveCount(1);
  await expect(d.locator('#auth-modal-title')).toHaveText(a.heading);
  await a.form(d);
  return d;
}

test.describe('SIGNIN 14 P5: the staying pages and the pop-up\'s own controls reach the pop-up in its form', () => {
  for (const [path, name] of [['/verify-email', 'Sign in'], ['/confirm-email', 'Sign in']]) {
    test(`${path}: "${name}" opens the pop-up in sign in over the landing`, async ({ page }) => {
      await wireSession(page);
      await page.goto(path);
      await page.locator('main#main-content').getByRole('button', { name, exact: true }).click();
      await popUpAt(page, SIGN_IN);
    });
  }

  test('/set-new-password: its foot "Back to sign in" opens the pop-up in sign in over the landing', async ({ page }) => {
    await wireSession(page);
    await page.goto('/set-new-password');
    await page.locator('main#main-content').getByRole('link', { name: 'Sign in', exact: true }).click();
    await popUpAt(page, SIGN_IN);
  });

  test('/set-new-password with no reset session: "Reset password" opens the pop-up in forgot password', async ({ page }) => {
    await wireSession(page);
    await page.goto('/set-new-password');
    await page.locator('main#main-content').getByRole('button', { name: 'Reset password', exact: true }).click({ timeout: 8000 });
    await popUpAt(page, FORGOT);
  });

  test('/signin: the "Create account" tab shows the create form (the gone foot link "Create an account")', async ({ page }) => {
    await wireSession(page);
    await page.goto('/signin');
    const d = await popUpAt(page, SIGN_IN);
    await d.getByRole('button', { name: 'Create account', exact: true, pressed: false }).click();
    await expect(d.locator('#auth-modal-title')).toHaveText(CREATE.heading);
    await expect(d.locator('input[type=email]')).toHaveCount(1);
    await CREATE.form(d);
  });

  test('/register: the "Sign in" tab shows the sign-in form (the gone foot link "Sign in")', async ({ page }) => {
    await wireSession(page);
    await page.goto('/register');
    const d = await popUpAt(page, CREATE);
    await d.getByRole('button', { name: 'Sign in', exact: true, pressed: false }).click();
    await expect(d.locator('#auth-modal-title')).toHaveText(SIGN_IN.heading);
    await expect(d.locator('input[type=email]')).toHaveCount(1);
    await SIGN_IN.form(d);
  });

  test('/reset-password: "Back to sign in" shows the sign-in form (the gone foot link "Back to sign in")', async ({ page }) => {
    await wireSession(page);
    await page.goto('/reset-password');
    const d = await popUpAt(page, FORGOT);
    await d.getByRole('button', { name: 'Sign in', exact: true }).click();
    await expect(d.locator('#auth-modal-title')).toHaveText(SIGN_IN.heading);
    await expect(d.locator('input[type=email]')).toHaveCount(1);
    await SIGN_IN.form(d);
  });
});

// ── P6 (SIGNIN 14; the chair's ruling (ii)): THE LAST RETIRED WAY WITH NO ARM. The /register page's "check your inbox"
// step offered "Back to sign in" (the measure's road G10, its second half); the page left in P6. In the pop-up the same
// step switches to sign in in place: a sign-up answered from fixed data with an account that needs its mail confirmed
// (no session) reaches the step; its "Back to sign in" shows the sign-in form. Red under the plant `mount` (the pop-up
// not mounted at the addresses).
test('SIGNIN 14 P6: /register, the "check your inbox" step\'s "Back to sign in" shows the sign-in form', async ({ page }) => {
  await wireSession(page);
  await page.route('https://mock.supabase.co/auth/v1/signup**', (r) => (r.request().method() === 'OPTIONS'
    ? r.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } })
    : r.fulfill(json({ ...USER, email_confirmed_at: null, identities: [{ id: USER_ID, provider: 'email' }] }))));
  await page.goto('/register');
  const d = await popUpAt(page, CREATE);
  await d.locator('input[type=email]').fill(EMAIL);
  await d.locator('input[type=password]').nth(0).fill('not-a-password');
  await d.locator('input[type=password]').nth(1).fill('not-a-password');
  await d.getByRole('button', { name: 'Create account', exact: true, pressed: false }).click();
  // RE-AIMED (CURES BROWSER 1, the chair's ruling of 17:03 UTC on 2026-12-18): the step prints "Check <email> for a
  // confirmation link." since plain build 3, unit 3 (OLD-NEW section 0); it read "... Check your inbox and click the link ...".
  await expect(d.getByText(`Check ${EMAIL} for a confirmation link. It works for one hour.`, { exact: true }), 'the "check your inbox" step').toBeVisible({ timeout: 8000 });
  await d.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(d.locator('#auth-modal-title')).toHaveText(SIGN_IN.heading);
  await expect(d.locator('input[type=email]')).toHaveCount(1);
  await SIGN_IN.form(d);
});

// The same ruling, the flow's sent step: forgot password walked to its close (the recovery service answered from fixed
// data, `wire`), whose "Back to sign in" shows the sign-in form. Red under the plant `mount`.
test('SIGNIN 14 P6: /reset-password, the sent step\'s "Back to sign in" shows the sign-in form', async ({ page }) => {
  await wire(page);
  await page.goto('/reset-password');
  const d = await popUpAt(page, FORGOT);
  await d.locator('input[type=email]').fill(EMAIL);
  await d.getByRole('button', { name: 'Continue', exact: true }).click();
  await d.locator('input[type=text]').fill('x', { timeout: 8000 });
  await d.getByRole('button', { name: 'Check answer', exact: true }).click();
  await expect(d.locator('[role=status]').first(), 'the sent step').toBeVisible({ timeout: 8000 });
  await expect(d.locator('input'), 'no field stands in the sent step').toHaveCount(0);
  await d.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(d.locator('#auth-modal-title')).toHaveText(SIGN_IN.heading);
  await SIGN_IN.form(d);
});

// ── P7 (SIGNIN 15; START-SITE-PAGE-SIGNIN-12.txt's P7 and the chair's entry E-24 point 4): THE ROADS INSIDE THE SITE OPEN
// THE POP-UP WHERE THE READER IS. Before P7 each road set the address to a sign-in address and the reader lost the page
// (the landing stood under the pop-up). Built, each opens the pop-up over the page the reader is on, the address
// unchanged, in the form the road reached before. Red at the base (the address moves); red under each road's plant (the
// road restored). G2 (the Compendium's) is behind the closed Custom Content door: its arm is a component arm
// (tests/components/signinRoadsInPlace.test.jsx).
const pathOf = (page) => new URL(page.url()).pathname;
/** The Library's own part has come: the first case to open it here waits for its code, which a cold server hands out slowly. */
const libraryIn = (page) => page.waitForFunction(() => document.querySelector('main .lib-sheet') && !document.querySelector('[data-sf-route-loading]'), null, { timeout: 30_000 });

// RE-AIMED (LINK REACH 1, unit (35); the owner's word of 2026-12-16): the Library's own "Sign in" went; the header's SIGN IN,
// pressed while on the Library, opens the pop-up over the Library, which is what these cases hold.
test.describe('SIGNIN 15 P7 G3: the header\'s "Sign in", pressed on the Library, opens the pop-up over the Library', () => {
  for (const [W, H] of WIDTHS) {
    test(`at ${W}: the pop-up in sign in over the Library, the address unchanged; closed, the Library stays`, async ({ page }) => {
      await page.setViewportSize({ width: W, height: H }); await wireSession(page);
      await page.goto('/settlements');
      const meter = page.getByTestId('save-quota-meter');
      await libraryIn(page);
      await expect(meter, 'the Library stands').toBeVisible();
      await headerSignIn(page).click();
      const d = page.getByRole('dialog');
      await expect(d, 'the pop-up opens').toBeVisible();
      expect(pathOf(page), 'the address stays the Library\'s').toBe('/settlements');
      await expect(d.locator('#auth-modal-title')).toHaveText(SIGN_IN.heading);
      await SIGN_IN.form(d);
      await expect(page.locator('main #sf-hero-title'), 'the landing is not under it').toHaveCount(0);
      await d.getByRole('button', { name: 'Close', exact: true }).click();
      await expect(d).toHaveCount(0);
      expect(pathOf(page), 'closed, the reader is still in the Library').toBe('/settlements');
      await expect(meter).toBeVisible();
    });
  }

  test('a password sign-in made in that pop-up leaves the reader in the Library, signed in', async ({ page }) => {
    await wireSession(page);
    await page.goto('/settlements');
    await libraryIn(page);
    await expect(page.getByTestId('save-quota-meter'), 'the Library stands').toBeVisible();
    await headerSignIn(page).click();
    const d = page.getByRole('dialog');
    await d.locator('input[type=email]').fill(EMAIL);
    await d.locator('input[type=password]').fill('not-a-password');
    await d.getByRole('button', { name: 'Sign in', exact: true, pressed: false }).click();
    await expect(d).toHaveCount(0, { timeout: 8000 });
    await page.waitForTimeout(800);
    expect(pathOf(page), 'still the Library').toBe('/settlements');
  });
});

// G14, THE GUIDE'S ROAD (ruled, E-24 point 4): the ladder's "Create a free account" reaches CREATE ACCOUNT, in place.
// (a) the pop-up over the Guide in create account, the address unchanged; closed by Close, Escape or the dim ground, the
// reader stays on the Guide where they were, the focus back on the button (the trap's own restore). (b) The form asked
// for does not stick: after the close the header's sign-in button opens sign in. (c) An address still shows its own
// form. (d) Nothing is stored: no stored value names the form. Plants (source, restored by sha256): `dropped` (the pop-up
// ignores the form asked: it opens in sign in) reds (a); `sticks` (a close keeps the form) reds (b).
const GUIDE = '/about/guide';
// RE-AIMED TO THE REALM'S DOOR (CURES BROWSER 1; PLAIN LAST 3, section 3, the chair's ruling (iii) of 2026-12-14): the
// Guide's ladder, which holds the road, stands in its living-world section, drawn only while the Realm's door is open
// (`isPublished('living')`, lib/aboutMapping.js; the doors' one record, lib/underDevelopment.js). While the door is shut,
// each case that presses the Guide's road proves on the same page that the road is not drawn; opening the door runs each
// case exactly as it stood.
const GUIDE_ROAD_OPEN = isPublished('living');
const unitHeading = (id) => ABOUT_UNITS.find((u) => u.id === id).heading;
async function guideRoadShut(page) {
  await page.goto(GUIDE);
  await expect(page.locator('main h1').first(), 'the Guide stands').toBeVisible({ timeout: 10000 });
  await expect(page.locator('main').getByRole('heading', { name: unitHeading('ref'), exact: true }), 'the Guide is drawn past where the ladder stood').toBeVisible();
  await expect(page.locator('main').getByRole('heading', { name: unitHeading('living'), exact: true }), 'the Realm\'s door is shut: its section is not drawn').toHaveCount(0);
  await expect(page.locator('main').getByRole('button', { name: 'Create a free account', exact: true }), 'and the road is not drawn').toHaveCount(0);
}
async function pressGuideRoad(page) {
  await page.goto(GUIDE);
  const road = page.locator('main').getByRole('button', { name: 'Create a free account', exact: true });
  await road.scrollIntoViewIfNeeded();
  // The start point is read once the page's height stands still (the Guide grows after its first paint; the chair's
  // word of 00:52 UTC on 2026-12-14). Bounded: if it never stands still the case fails, it never passes by giving up.
  await expect.poll(async () => {
    const h = await page.evaluate(() => document.documentElement.scrollHeight);
    await page.waitForTimeout(250);
    return h === await page.evaluate(() => document.documentElement.scrollHeight);
  }, { timeout: 10000, message: 'the page never stood still' }).toBe(true);
  await road.scrollIntoViewIfNeeded();
  const y = await page.evaluate(() => window.scrollY);
  await road.click();
  return { road, y };
}

test.describe('SIGNIN 15 P7 G14: the Guide\'s "Create a free account" opens the pop-up in create account over the Guide', () => {
  for (const [W, H] of WIDTHS) {
    test(`(a) at ${W}: the pop-up in create account over the Guide, the address unchanged`, async ({ page }) => {
      await page.setViewportSize({ width: W, height: H }); await wireSession(page);
      if (!GUIDE_ROAD_OPEN) return guideRoadShut(page);
      await pressGuideRoad(page);
      const d = page.getByRole('dialog');
      await expect(d, 'the pop-up opens').toBeVisible();
      expect(pathOf(page), 'the address stays the Guide\'s').toBe(GUIDE);
      await expect(d.locator('#auth-modal-title')).toHaveText(CREATE.heading);
      await CREATE.form(d);
      await expect(page.locator('main #sf-hero-title'), 'the landing is not under it').toHaveCount(0);
    });
  }

  for (const how of ['Close', 'Escape', 'the dim ground']) {
    test(`(a) closed by ${how}: the reader stays on the Guide where they were, the focus back on the button`, async ({ page }) => {
      await wireSession(page);
      if (!GUIDE_ROAD_OPEN) return guideRoadShut(page);
      const { road, y } = await pressGuideRoad(page);
      const d = page.getByRole('dialog');
      await expect(d.locator('#auth-modal-title')).toHaveText(CREATE.heading);
      if (how === 'Close') await d.getByRole('button', { name: 'Close', exact: true }).click();
      else if (how === 'Escape') await page.keyboard.press('Escape');
      else await page.mouse.click(4, 450);
      await expect(d).toHaveCount(0);
      expect(pathOf(page), 'still the Guide').toBe(GUIDE);
      expect(Math.abs((await page.evaluate(() => window.scrollY)) - y), 'where they were').toBeLessThan(2);
      await expect(road, 'the focus back on the button').toBeFocused();
    });
  }

  test('(b) the form does not stick: after the close the header\'s sign-in button opens sign in', async ({ page }) => {
    await wireSession(page);
    if (!GUIDE_ROAD_OPEN) return guideRoadShut(page);
    await pressGuideRoad(page);
    const d = page.getByRole('dialog');
    await expect(d.locator('#auth-modal-title')).toHaveText(CREATE.heading);
    await page.keyboard.press('Escape');
    await expect(d).toHaveCount(0);
    await page.locator('button:not([role=dialog] *)', { hasText: /^Sign[\s-]?In$/i }).first().click();
    await expect(d).toBeVisible();
    await expect(d.locator('#auth-modal-title')).toHaveText(SIGN_IN.heading);
    await SIGN_IN.form(d);
    expect(pathOf(page)).toBe(GUIDE);
  });

  test('(c) an address still shows its own form: after the Guide\'s road, /reset-password opens forgot password', async ({ page }) => {
    await wireSession(page);
    if (!GUIDE_ROAD_OPEN) return guideRoadShut(page);
    await pressGuideRoad(page);
    const d = page.getByRole('dialog');
    await expect(d.locator('#auth-modal-title')).toHaveText(CREATE.heading);
    await page.keyboard.press('Escape');
    await expect(d).toHaveCount(0);
    await page.evaluate(() => { window.history.pushState({}, '', '/reset-password'); window.dispatchEvent(new PopStateEvent('popstate')); });
    await popUpAt(page, FORGOT);
  });

  test('E-32 (ii): a signed-in person pressing the rung travels as before the lane (to /forge, no pop-up)', async ({ page }) => {
    await wireSession(page, true);
    if (!GUIDE_ROAD_OPEN) return guideRoadShut(page);
    await page.goto(GUIDE);
    await expect(page.locator('button', { hasText: /^Sign[\s-]?In$/i }), 'signed in').toHaveCount(0, { timeout: 8000 });
    const road = page.locator('main').getByRole('button', { name: 'Create a free account', exact: true });
    await road.scrollIntoViewIfNeeded();
    await road.click();
    await expect.poll(() => pathOf(page), { timeout: 8000 }).toBe('/forge');
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });

  test('(d) nothing is stored: no stored value names the form asked for', async ({ page }) => {
    await wireSession(page);
    if (!GUIDE_ROAD_OPEN) return guideRoadShut(page);
    await pressGuideRoad(page);
    await expect(page.getByRole('dialog').locator('#auth-modal-title')).toHaveText(CREATE.heading);
    await page.waitForTimeout(500);
    const stored = await page.evaluate(() => [localStorage, sessionStorage].flatMap((s) => Object.keys(s).map((k) => `${k}=${s.getItem(k)}`)).join('\n'));
    expect(stored, 'the form asked for is in no stored value').not.toMatch(/authModal|signup/);
  });
});

// ── SIGNIN 16, E-32 POINT 3 (ruled): A BUTTON WHOSE WORDS PROMISE A NEW ACCOUNT OPENS CREATE ACCOUNT. The two live
// openers on Create, pressed by a person with no account, open the pop-up over Create in CREATE ACCOUNT, the address
// unchanged: "Create free account" at the day's cap (the cap is read from the browser's own counter, seeded here from
// fixed data) and "Save this {tier}. Free account →" after a generation (the generation runs in the browser; no account,
// no hosted service). With them, green at the base and at the tip: the opener on the same prop that says "Sign in" (the
// wizard's refusal) still opens sign in, and after a close the header's "Sign In" opens sign in (the form asked for does
// not stick). The held case of the tier cards' "Sign in (free)" and the footnote's "Sign in" is RETIRED (the footnote's
// "Sign in" is cut; the chair's ruling of 2026-12-15, signed): e2e/create-first-screen.spec.js holds the header's sign-in. Plants (source, restored by sha256): `cap` (the
// cap button's call restored) reds the first; `save` (the save button's added call removed) reds the second.
// RE-AIMED (CURES BROWSER 1): Create's page is at /forge (STRICT L 1 unit (F), the owner's word of 2026-12-16; /create
// still lands there).
const CREATE_PAGE = '/forge';
async function seedCap(page) {
  await page.addInitScript(() => {
    const n = new Date();
    const date = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`;
    try { localStorage.setItem('sf.anon.gens', JSON.stringify({ date, full: 99, reroll: 99 })); } catch { /* none */ }
  });
}
async function atCap(page) {
  await wireSession(page); await seedCap(page);
  await page.goto(CREATE_PAGE);
  const hero = page.getByLabel('Forge a settlement');
  await expect(hero.getByRole('button', { name: 'Create account', exact: true }), 'the cap\'s offer stands').toBeVisible({ timeout: 15000 });
  return hero;
}
async function afterGeneration(page) {
  await wireSession(page);
  await page.goto(CREATE_PAGE);
  const hero = page.getByLabel('Forge a settlement');
  // signed out, the title is the forge (CURES LOOK 3, unit (27)): no size to press first
  await hero.getByRole('button', { name: /^Forge|^Begin|town/i }).last().click();
  // THE SAVE IS A LINE IN THE BOX'S ACTIONS since DRAFT ACTIONS 7's S3 (X-4 point 2 (c)): signed out it reads "Save to Library", as
  // the signed-in save reads; at a phone the box is the docked row's "Actions" menu
  const more = page.locator('.lk-dr-row__more[data-part="actions"] > summary');
  await expect(more, 'the actions after a generation').toBeVisible({ timeout: 45000 });
  await more.click();
  const save = page.locator('.lk-dr-row__menu[aria-label="Actions"]').getByRole('button', { name: 'Save to Library', exact: true });
  await expect(save, 'the save line after a generation').toBeVisible();
  return save;
}
async function inForm(page, a) {
  const d = page.getByRole('dialog');
  await expect(d, 'the pop-up opens').toBeVisible();
  expect(pathOf(page), 'the address stays Create\'s').toBe(CREATE_PAGE);
  await expect(d.locator('#auth-modal-title')).toHaveText(a.heading);
  await a.form(d);
  await expect(page.locator('main #sf-hero-title'), 'the landing is not under it').toHaveCount(0);
  return d;
}
async function headerSignInAfterClose(page) {
  const d = page.getByRole('dialog');
  await page.keyboard.press('Escape');
  await expect(d).toHaveCount(0);
  await page.locator('button:not([role=dialog] *)', { hasText: /^Sign[\s-]?In$/i }).first().click();
  await inForm(page, SIGN_IN);
}

test.describe('SIGNIN 16 E-32 point 3: a button whose words promise a new account opens create account', () => {
  test('"Create account" at the cap, at 1440: the pop-up over Create in create account; after a close the header opens sign in', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const hero = await atCap(page);
    await hero.getByRole('button', { name: 'Create account', exact: true }).click();
    await inForm(page, CREATE);
    await headerSignInAfterClose(page);
  });

  test('"Save to Library" after a generation, signed out, at 390: the pop-up over Create in create account; after a close the header opens sign in', async ({ page }) => {
    test.setTimeout(120000);
    await page.setViewportSize({ width: 390, height: 844 });
    const save = await afterGeneration(page);
    await save.click();
    await inForm(page, CREATE);
    await headerSignInAfterClose(page);
  });

  test('held: the wizard\'s refusal at the cap carries "Sign in", and it opens sign in', async ({ page }) => {
    // No visible control puts a person with no account in the wizard's configuration (the mode picker is a member's);
    // the development build's own handle on the store sets the mode, as a reader of that view would find it.
    await atCap(page);
    await page.evaluate(() => window.__store.getState().setWizardMode('basic'));
    await page.getByRole('button', { name: 'Forge a settlement', exact: true }).click();
    const action = page.locator('main').getByRole('button', { name: 'Sign in', exact: true });
    await expect(action, 'the refusal\'s action').toBeVisible({ timeout: 15000 });
    await action.last().click();
    await inForm(page, SIGN_IN);
  });
});

// ── SIGNIN 17 UNIT 1 (the start file's unit 1; the owner's answer by the chair's entry E-48 point 8 (b), the first): A
// PERSON WHO ARRIVES FROM THE ACCOUNT PAGE'S RESET MAIL IS ASKED FOR A NEW PASSWORD. That mail is asked to land at
// /reset-password (`src/lib/auth.js` `resetPassword`, untouched); it arrives there carrying the reset link's own session,
// the service's recovery mark with it, as the service's mail lands. Built, the reader goes on to /set-new-password: "Set a
// new password", its two fields. Held beside it: a member at /reset-password with no reset link's session goes on to
// /create as today; and once the new password is set, an arrival by this road ends as the forgot flow's does (the
// success line, then the sign-in pop-up with its line, the reset session ended everywhere). The service is answered from
// fixed data; no account, nothing leaves the machine. Red at the base (the reader ends on /create, signed in, never
// asked). Plants (source, restored by sha256): `out` (the hand-on taken out) reds the first; `unasked` (the hand-on made
// without asking whether a reset session is under way) reds the control.
const ACCOUNT_RESET_ARRIVAL = `/reset-password#access_token=${TOKEN}&expires_at=4102444800&expires_in=3600&refresh_token=made-up&token_type=bearer&type=recovery`;

/** The service from fixed data for the reset link's arrival: the link's user, a password set, a sign-out. Returns the log. */
async function wireRecovery(page) {
  const sent = [];
  await page.route('https://mock.supabase.co/**', async (r) => {
    const req = r.request(); const u = new URL(req.url());
    if (req.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } });
    sent.push({ method: req.method(), path: u.pathname, search: u.search, body: req.postData() });
    if (u.pathname === '/auth/v1/user') return r.fulfill(json(USER));
    if (u.pathname === '/auth/v1/logout') return r.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*' } });
    if (u.pathname.startsWith('/rest/v1/profiles')) return r.fulfill(json(u.searchParams.get('select') ? [] : {}));
    return r.fulfill(json(req.method() === 'GET' ? [] : {}));
  });
  return sent;
}

async function askedForNewPassword(page) {
  await expect.poll(() => pathOf(page), { timeout: 10000 }).toBe('/set-new-password');
  const main = page.locator('main#main-content');
  await expect(main.getByRole('heading', { name: 'Set a new password', exact: true })).toBeVisible({ timeout: 8000 });
  await expect(main.locator('input[type=password]'), 'its two fields').toHaveCount(2);
  await expect(main.getByRole('button', { name: 'Set password', exact: true })).toBeVisible();
  await expect(page.getByRole('dialog'), 'no pop-up over it').toHaveCount(0);
  return main;
}

test.describe('SIGNIN 17 unit 1: the Account page\'s reset mail is asked for a new password', () => {
  for (const [W, H] of WIDTHS) {
    test(`at ${W}: an arrival at /reset-password from the reset mail goes on to New password, its two fields`, async ({ page }) => {
      await page.setViewportSize({ width: W, height: H }); await wireRecovery(page);
      await page.goto(ACCOUNT_RESET_ARRIVAL);
      await askedForNewPassword(page);
      await page.waitForTimeout(1500);
      expect(pathOf(page), 'and stays there (the form still asks)').toBe('/set-new-password');
      await expect(page.locator('main#main-content input[type=password]')).toHaveCount(2);
      const stored = await page.evaluate(() => [localStorage, sessionStorage].flatMap((s) => Object.keys(s)).join('\n'));
      expect(stored, 'nothing is stored of the hand-on').not.toMatch(/recover/i);
    });
  }

  test('control: a member at /reset-password with no reset link\'s session goes on to /forge, as today', async ({ page }) => {
    await wireSession(page, true);
    await page.goto('/reset-password');
    await expect.poll(() => pathOf(page), { timeout: 10000 }).toBe('/forge');
    await page.waitForTimeout(800);
    expect(pathOf(page), 'and stays there').toBe('/forge');
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });

  test('once the new password is set, an arrival by this road ends as the forgot flow\'s does', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const sent = await wireRecovery(page);
    await page.goto(ACCOUNT_RESET_ARRIVAL);
    const main = await askedForNewPassword(page);
    await main.locator('input[type=password]').nth(0).fill('not-a-password');
    await main.locator('input[type=password]').nth(1).fill('not-a-password');
    await main.getByRole('button', { name: 'Set password', exact: true }).click();
    await expect(main.locator('[role=status]', { hasText: 'Password set.' })).toBeVisible({ timeout: 3000 });
    await expect.poll(() => pathOf(page), { timeout: 5000 }).toBe('/signin');
    const d = page.getByRole('dialog');
    await expect(d.locator('[role=status]', { hasText: 'Password set. Sign in with the new one.' })).toBeVisible();
    await expect(d.locator('#auth-modal-title')).toHaveText(SIGN_IN.heading);
    await SIGN_IN.form(d);
    expect(await page.evaluate(() => Object.keys(localStorage).some((k) => /^sb-.*-auth-token$/.test(k))), 'no session of the reset link is left').toBe(false);
    const put = sent.filter((s) => s.method === 'PUT' && s.path === '/auth/v1/user');
    expect(put.map((s) => JSON.parse(s.body).password)).toEqual(['not-a-password']);
    expect(sent.filter((s) => s.path === '/auth/v1/logout').map((s) => `${s.method} ${s.search}`)).toEqual(['POST ?scope=global']);
  });
});

// ── SIGNIN 17 UNIT 2 (the start file's unit 2; the owner's answer by the chair's entry E-48 point 8 (b), the fourth): ON A
// SHORT PAGE THE LINES STAND IN THE MIDDLE. The short pages are the three a person reaches from a mail (New password,
// Verify email, Email confirmed), each drawn by SignInSheet. In each of their states, at 1440 x 900 and at 390 x 844: the
// middle of every line of the head (the name line, the heading, the line under it), of every line of words, of a
// notice's words and of the closing link equals the middle of the column to within a pixel; a field keeps the full
// column; each button stands at its own width, the buttons of one row centred together on the column's middle (RE-AIMED
// by CURES AFTER 1 to the owner's alignment rule of 18:10 UTC on 2026-12-16, CURES LOOK 5's (l); it read "a button keeps the
// full column"); a field's own words stay at its left; a label (none prints today) stands over its field's left edge.
// The words each state waits for are the pages' own since the word pass (`src/copy/en.js` auth.setNew, auth.verify,
// auth.confirm), re-aimed by CURES AFTER 1.
// Nowhere else: every line of the pop-up's forms stays set left. The service is answered from fixed data. Red at the
// base (every line set left). Plants (source, restored by sha256): `onepage` (the rule taken off New password) and
// `popup` (the rule let onto a form of the pop-up), each red.
const NEW_PASSWORD_ARRIVAL = `/set-new-password#access_token=${TOKEN}&expires_at=4102444800&expires_in=3600&refresh_token=made-up&token_type=bearer&type=recovery`;
async function wireShort(page, { member = false, holdProfile = false, holdPut = false } = {}) {
  await page.route('https://mock.supabase.co/**', async (r) => {
    const req = r.request(); const u = new URL(req.url());
    if (req.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } });
    if (u.pathname === '/auth/v1/user' && req.method() === 'PUT') return holdPut ? undefined : r.fulfill(json(USER));
    if (u.pathname === '/auth/v1/user') return r.fulfill(json(USER));
    if (u.pathname === '/auth/v1/logout') return r.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*' } });
    if (u.pathname.startsWith('/rest/v1/profiles')) return holdProfile ? undefined : r.fulfill(json(u.searchParams.get('select') ? [] : {}));
    return r.fulfill(json(req.method() === 'GET' ? [] : {}));
  });
  if (member) await page.addInitScript((s) => { try { localStorage.setItem('sb-mock-auth-token', s); } catch { /* none */ } }, JSON.stringify(SESSION));
}
/** A short field's width at the root's 16 px: 28.75rem. */
const FIELD = 460;
const shortSheet = (page) => page.locator('main#main-content .sg-signin-sheet');
const shows = (page, text) => expect(shortSheet(page).getByText(text, { exact: false }).first()).toBeVisible({ timeout: 10000 });
async function fillNewPassword(page) {
  const pw = shortSheet(page).locator('input[type=password]');
  await pw.nth(0).fill('not-a-password'); await pw.nth(1).fill('not-a-password');
  await shortSheet(page).getByRole('button', { name: 'Set password', exact: true }).click();
}
const SHORT_STATES = [
  ['New password', 'checking', async (p) => { await wireShort(p); await p.goto('/set-new-password'); await shows(p, 'Checking the reset link'); }],
  ['New password', 'ready', async (p) => { await wireShort(p); await p.goto(NEW_PASSWORD_ARRIVAL); await shows(p, 'Set password'); }],
  ['New password', 'ready, refused', async (p) => { await wireShort(p); await p.goto(NEW_PASSWORD_ARRIVAL); await shows(p, 'Set password');
    await shortSheet(p).getByRole('button', { name: 'Set password', exact: true }).click(); await expect(shortSheet(p).locator('[role=alert]')).toBeVisible(); }],
  ['New password', 'ready, working', async (p) => { await wireShort(p, { holdPut: true }); await p.goto(NEW_PASSWORD_ARRIVAL); await shows(p, 'Set password'); await fillNewPassword(p); await shows(p, 'Setting password'); }],
  ['New password', 'done', async (p) => { await wireShort(p); await p.goto(NEW_PASSWORD_ARRIVAL); await shows(p, 'Set a new password'); await fillNewPassword(p); await shows(p, 'Password set.'); }],
  ['New password', 'no reset session', async (p) => { await wireShort(p); await p.goto('/set-new-password'); await shows(p, 'This reset link is missing or expired.'); }],
  ['Verify email', 'confirming', async (p) => { await wireShort(p, { member: true, holdProfile: true }); await p.goto('/verify-email'); await shows(p, 'Confirming your email'); }],
  ['Verify email', 'confirmed', async (p) => { await wireShort(p, { member: true }); await p.goto('/verify-email'); await shows(p, 'You are signed in.'); }],
  ['Verify email', 'expired', async (p) => { await wireShort(p); await p.goto('/verify-email'); await shows(p, 'It may have expired or already been used'); }],
  ['Email confirmed', 'confirming', async (p) => { await wireShort(p, { member: true, holdProfile: true }); await p.goto('/confirm-email'); await shows(p, 'Confirming'); }],
  ['Email confirmed', 'confirmed', async (p) => { await wireShort(p, { member: true }); await p.goto('/confirm-email'); await shows(p, 'You are signed in.'); }],
  ['Email confirmed', 'failed', async (p) => { await wireShort(p); await p.goto('/confirm-email'); await shows(p, 'did not confirm your email'); }],
];

/** The column, and each line, field, button and label of the sheet: its box, its text-align, its lines' middles. */
const readSheet = (page) => page.evaluate(() => {
  const sheetEl = document.querySelector('main#main-content .sg-signin-sheet');
  const cs = getComputedStyle(sheetEl); const sb = sheetEl.getBoundingClientRect();
  const colL = sb.left + parseFloat(cs.paddingLeft); const colR = sb.right - parseFloat(cs.paddingRight);
  const lines = (el) => {
    const range = document.createRange(); const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); const out = [];
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      if (!n.textContent.trim()) continue; range.selectNodeContents(n);
      for (const rc of range.getClientRects()) {
        if (rc.width < 1) continue;
        const l = out.find((x) => Math.abs(x.top - rc.top) < 2);
        if (l) { l.left = Math.min(l.left, rc.left); l.right = Math.max(l.right, rc.right); } else out.push({ top: rc.top, left: rc.left, right: rc.right });
      }
    }
    return out;
  };
  const seen = (sel) => [...sheetEl.querySelectorAll(sel)].filter((e) => e.getClientRects().length);
  const box = (e) => { const b = e.getBoundingClientRect(); return { left: b.left, width: b.width, top: b.top }; };
  return {
    colL, colR, mid: (colL + colR) / 2,
    // RE-AIMED (40ba4bb7a2): a field's own help line ("At least eight characters.") stands with its field, over
    // or under its left edge as its label does, and is read with the labels; every other line stands in the middle as before
    centred: seen('.sg-signin-name, h1, .sg-deck, .sg-signin-prose, .sg-help-line, .sg-notice, .sg-signin-foot')
      .filter((e) => !e.matches('.sg-field .sg-help-line'))
      .map((e) => ({ what: `${e.className || e.tagName}: ${e.textContent.trim().slice(0, 40)}`, align: getComputedStyle(e).textAlign, mids: lines(e).map((l) => (l.left + l.right) / 2) })),
    fields: seen('input').map((e) => ({ ...box(e), align: getComputedStyle(e).textAlign })),
    buttons: seen('button').filter((e) => !e.closest('.sg-signin-reveal')).map((e) => ({ what: e.textContent.trim(), ...box(e) })),
    labels: seen('.sg-field-label, .sg-field .sg-help-line').map((e) => ({ left: lines(e)[0]?.left, field: e.closest('.sg-field').querySelector('input')?.getBoundingClientRect().left })),
  };
});

test.describe('SIGNIN 17 unit 2: on a short page the lines stand in the middle', () => {
  for (const [W, H] of WIDTHS) {
    for (const [pg, state, reach] of SHORT_STATES) {
      test(`${pg}, ${state}, at ${W}`, async ({ page }) => {
        await page.setViewportSize({ width: W, height: H });
        await reach(page);
        const s = await readSheet(page);
        expect(s.centred.length, 'the page prints its head').toBeGreaterThan(1);
        for (const c of s.centred) {
          expect.soft(c.mids.length, `${c.what}: prints words`).toBeGreaterThan(0);
          for (const m of c.mids) expect.soft(Math.abs(m - s.mid), `${c.what} (${c.align}): its line's middle is the column's (${m.toFixed(1)} vs ${s.mid.toFixed(1)})`).toBeLessThan(1);
        }
        for (const f of s.fields) {
          // RE-AIMED (every page on the wide paper, 2026-12-25): old, a field as wide as the narrow sheet's column; new, a short field of 28.75rem
          // (styles/signinSheet.css) in the middle of the wide sheet's column, and the whole column where that is narrower
          const wide = Math.min(FIELD, s.colR - s.colL);
          expect.soft(Math.abs(f.left + f.width / 2 - s.mid) < 1 && Math.abs(f.width - wide) < 1, `a field is ${wide} px wide in the column's middle (${JSON.stringify(f)})`).toBe(true);
          expect.soft(f.align, 'a field\'s own words stay at its left').toBe('start');
        }
        // each button at its own width (never the column's), and each row of buttons centred on the column's middle
        for (const b of s.buttons) expect.soft(b.width < (s.colR - s.colL) - 1, `"${b.what}" stands at its own width, not the column's (${JSON.stringify(b)})`).toBe(true);
        const rows = [];
        for (const b of s.buttons) { const r = rows.find((x) => Math.abs(x.top - b.top) < 2); if (r) { r.left = Math.min(r.left, b.left); r.right = Math.max(r.right, b.left + b.width); r.what.push(b.what); } else rows.push({ top: b.top, left: b.left, right: b.left + b.width, what: [b.what] }); }
        for (const r of rows) expect.soft(Math.abs((r.left + r.right) / 2 - s.mid), `the row of ${JSON.stringify(r.what)} stands centred (${((r.left + r.right) / 2).toFixed(1)} vs ${s.mid.toFixed(1)})`).toBeLessThan(1);
        for (const l of s.labels) expect.soft(Math.abs(l.left - l.field), 'a label, or a field\'s help line, stands at its field\'s left edge').toBeLessThan(1);
      });
    }
  }

  for (const [W, H] of WIDTHS) {
    test(`nowhere else: every line of the pop-up's forms stays set left, at ${W}`, async ({ page }) => {
      await page.setViewportSize({ width: W, height: H }); await wireShort(page);
      for (const a of ADDRESS) {
        await page.goto(a.path);
        const d = await popUpAt(page, a);
        const read = await d.evaluate((el) => {
          const seen = [...el.querySelectorAll('h2, .sg-deck, .sg-signin-prose, .sg-help-line, .sg-notice, .sg-field-label, .sg-signin-check, .sg-signin-foot')]
            .filter((e) => e.getClientRects().length);
          // a line shorter than its column: where a line's words fill less than its box, its alignment can be seen
          const cs = getComputedStyle(el); const column = el.getBoundingClientRect().width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
          const shorter = seen.filter((e) => { const r = document.createRange(); r.selectNodeContents(e); return [...r.getClientRects()].some((rc) => rc.width >= 1 && rc.width < column - 1); }).length;
          return { aligns: seen.map((e) => `${e.className || e.tagName}: ${getComputedStyle(e).textAlign}`), shorter };
        });
        const aligns = read.aligns;
        // RE-AIMED in its anti-vacuity alone (the chair's Y-8 point 7, CURES AFTER 1): since the word pass a form may print one
        // such line; what proves the reading is a line shorter than its column. Every alignment assertion below is kept.
        expect(read.shorter, `${a.path}: the form prints a line shorter than its column`).toBeGreaterThan(0);
        for (const x of aligns) expect.soft(x, `${a.path}: set left as today`).toMatch(/: (start|left)$/);
      }
    });
  }
});

// ── SIGNIN 18 UNIT 1 (G7; the chair's N-51 point 5 (b), with N-59 point 1 (a)): THE POP-UP SHOWS ONLY WHEN A PERSON ASKS
// FOR IT OR A PAGE'S OWN GUARD ASKS FOR IT; AT EACH SHOWING IT READS ITS FORM AND ITS RETURN FROM THE ADDRESS, AND AN
// ADDRESS THAT CHANGES UNDER A SHOWING POP-UP COUNTS AS A SHOWING (the guard's move, Back, Forward); A SIGN-IN MADE
// ELSEWHERE CLOSES IT. Two tabs are two pages of one browser context: one storage, the sign-in client's own tab sync
// between them, the service answered from fixed data for both. Every step of the reader's table "G7: THE LEFTOVER FLAG".
// An in-site move is made as the site makes it (a history entry and the router's own wake-up), never a reload, so what
// the tab holds in memory stays.
async function wireTabs(context) {
  await context.route('https://mock.supabase.co/**', async (r) => {
    const req = r.request(); const u = new URL(req.url());
    if (req.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } });
    if (u.pathname === '/auth/v1/token') return r.fulfill(json(SESSION));
    if (u.pathname === '/auth/v1/user') return r.fulfill(json(USER));
    if (u.pathname === '/auth/v1/logout') return r.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*' } });
    if (u.pathname.startsWith('/rest/v1/profiles')) return r.fulfill(json(u.searchParams.get('select') ? [] : {}));
    return r.fulfill(json(req.method() === 'GET' ? [] : {}));
  });
}
const headerSignIn = (page) => page.locator('button:not([role=dialog] *)', { hasText: /^Sign[\s-]?In$/i }).first();
const moveInSite = (page, path) => page.evaluate((p) => { window.history.pushState(null, '', p); window.dispatchEvent(new PopStateEvent('popstate')); }, path);
/** A password sign-in made in the pop-up `d`. */
async function signInFrom(d) {
  await d.locator('input[type=email]').fill(EMAIL);
  await d.locator('input[type=password]').fill('not-a-password');
  await d.getByRole('button', { name: 'Sign in', exact: true, pressed: false }).click();
}
/** Tab B signs in at /signin; tab A hears it (its header's "Sign In" goes). */
async function signInInOtherTab(a, b) {
  await b.goto('/signin');
  const d = b.getByRole('dialog');
  await expect(d).toBeVisible();
  await signInFrom(d);
  await expect.poll(() => pathOf(b), { timeout: 10000 }).toBe('/forge');
  await expect(headerSignIn(a), 'tab A hears the sign-in').toHaveCount(0, { timeout: 10000 });
}
/** Tab A opens the pop-up by a button: the header's "Sign In" over Create, or the Guide's "Create a free account". */
async function openByButton(a, which) {
  if (which === 'the header\'s') {
    await a.goto('/create');
    await headerSignIn(a).click();
    await expect(a.getByRole('dialog').locator('#auth-modal-title')).toHaveText(SIGN_IN.heading);
  } else {
    await pressGuideRoad(a);
    await expect(a.getByRole('dialog').locator('#auth-modal-title')).toHaveText(CREATE.heading);
  }
}

test.describe('SIGNIN 18 unit 1: the pop-up shows only when asked, reads its address at each showing, and a sign-in elsewhere closes it', () => {
  for (const which of ['the header\'s', 'the Guide\'s']) {
    test(`two tabs, ${which} button: a sign-in in the other tab closes the pop-up, and a sign-out there brings nothing back`, async ({ context }) => {
      await wireTabs(context);
      const a = await context.newPage(); const b = await context.newPage();
      if (which === 'the Guide\'s' && !GUIDE_ROAD_OPEN) return guideRoadShut(a);
      await openByButton(a, which);
      await signInInOtherTab(a, b);
      await expect(a.getByRole('dialog'), 'the sign-in made elsewhere closes it').toHaveCount(0);
      await b.goto('/account');
      await b.getByRole('button', { name: 'Sign out', exact: true }).click();
      await expect(headerSignIn(a), 'tab A hears the sign-out').toBeVisible({ timeout: 10000 });
      await a.waitForTimeout(800);
      await expect(a.getByRole('dialog'), 'nobody asked: no pop-up').toHaveCount(0);
    });

    test(`two tabs, ${which} button: signed out here at the Account page, the sign-in address shows sign in and a sign-in lands on the Account page`, async ({ context }) => {
      await wireTabs(context);
      const a = await context.newPage(); const b = await context.newPage();
      if (which === 'the Guide\'s' && !GUIDE_ROAD_OPEN) return guideRoadShut(a);
      await openByButton(a, which);
      await signInInOtherTab(a, b);
      await moveInSite(a, '/account');
      await a.getByRole('button', { name: 'Sign out', exact: true }).click();
      const d = await popUpAt(a, SIGN_IN);
      expect(new URL(a.url()).search, 'the guard\'s return rides the address').toBe('?next=%2Faccount');
      await signInFrom(d);
      await expect.poll(() => pathOf(a), { timeout: 10000 }).toBe('/account');
    });
  }

  test('the guard\'s move under a showing pop-up: the Guide\'s pop-up open, a guarded page asked for, the sign-in address shows sign in and returns there', async ({ page }) => {
    await wireSession(page);
    if (!GUIDE_ROAD_OPEN) return guideRoadShut(page);
    await pressGuideRoad(page);
    await expect(page.getByRole('dialog').locator('#auth-modal-title')).toHaveText(CREATE.heading);
    await moveInSite(page, '/account');
    const d = await popUpAt(page, SIGN_IN);
    expect(new URL(page.url()).search).toBe('?next=%2Faccount');
    await signInFrom(d);
    await expect.poll(() => pathOf(page), { timeout: 10000 }).toBe('/account');
  });

  test('Back under a showing pop-up: the Guide\'s pop-up open, Back to a sign-in address shows sign in and returns where it names', async ({ page }) => {
    await wireSession(page);
    if (!GUIDE_ROAD_OPEN) return guideRoadShut(page);
    await page.goto('/signin?next=%2Ffounders');
    await expect(page.getByRole('dialog')).toBeVisible();
    await moveInSite(page, GUIDE);
    await expect(page.getByRole('dialog')).toHaveCount(0);
    const road = page.locator('main').getByRole('button', { name: 'Create a free account', exact: true });
    await road.scrollIntoViewIfNeeded(); await road.click();
    await expect(page.getByRole('dialog').locator('#auth-modal-title')).toHaveText(CREATE.heading);
    await page.goBack();
    const d = await popUpAt(page, SIGN_IN);
    await signInFrom(d);
    await expect.poll(() => pathOf(page), { timeout: 10000 }).toBe('/founders');
  });

  test('Forward under a showing pop-up: the Guide\'s pop-up open, Forward to a sign-in address shows sign in and returns where it names', async ({ page }) => {
    await wireSession(page);
    if (!GUIDE_ROAD_OPEN) return guideRoadShut(page);
    await page.goto(GUIDE);
    await moveInSite(page, '/signin?next=%2Ffounders');
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.goBack();
    await expect.poll(() => pathOf(page)).toBe(GUIDE);
    await expect(page.getByRole('dialog')).toHaveCount(0);
    const road = page.locator('main').getByRole('button', { name: 'Create a free account', exact: true });
    await road.scrollIntoViewIfNeeded(); await road.click();
    await expect(page.getByRole('dialog').locator('#auth-modal-title')).toHaveText(CREATE.heading);
    await page.goForward();
    const d = await popUpAt(page, SIGN_IN);
    await signInFrom(d);
    await expect.poll(() => pathOf(page), { timeout: 10000 }).toBe('/founders');
  });
});

// ── SIGNIN 18 UNIT 2 (G1 after G7's sequence; N-59 point 1): G1'S SENTENCE HOLDS AFTER THE LEFTOVER FLAG. With the site in
// two tabs, after a "free account" button's pop-up in tab A, a sign-in and a sign-out in tab B: in tab A each of the
// three addresses opens the pop-up over the landing in its own form; closed, it stands on /home; and a member at an
// address is sent on, with no pop-up.
test.describe('SIGNIN 18 unit 2: after the two tabs\' sequence, each address opens in its own form and a member is sent on', () => {
  test('the three addresses, each in its form over the landing; closed, /home; signed in again elsewhere, a member at an address goes on', async ({ context }) => {
    await wireTabs(context);
    const a = await context.newPage(); const b = await context.newPage();
    if (!GUIDE_ROAD_OPEN) return guideRoadShut(a);
    await openByButton(a, 'the Guide\'s');
    await signInInOtherTab(a, b);
    await b.goto('/account');
    await b.getByRole('button', { name: 'Sign out', exact: true }).click();
    await expect(headerSignIn(a), 'tab A hears the sign-out').toBeVisible({ timeout: 10000 });
    for (const at of ADDRESS) {
      await moveInSite(a, at.path);
      const d = await popUpAt(a, at);
      await d.getByRole('button', { name: 'Close', exact: true }).click();
      await expect(d).toHaveCount(0);
      expect(pathOf(a), `${at.path}: closed, the landing's own address`).toBe('/home');
    }
    await signInInOtherTab(a, b);
    await moveInSite(a, '/register?next=%2Faccount');
    await expect.poll(() => pathOf(a), { timeout: 10000 }).toBe('/account');
    await expect(a.getByRole('dialog'), 'a member meets no pop-up').toHaveCount(0);
  });
});

// ── SIGNIN 18 UNIT 3 (the row beside G9; N-58 point 2): A PERSON IS ONLY EVER SENT ON TO A PAGE OF THIS SITE, BY THE
// APP'S OWN CHECK, AND A LINK THE CHECK REFUSES LANDS THE PERSON WHERE A REFUSED LINK LANDS TODAY (/create), NEVER ON
// THE SITE'S ERROR SCREEN. The `next` values are generated: every control character, set into a path of this site. G9
// itself (the refusal of an address of another site) is held by `tests/lib/routes.test.js`, as the reader's plant P17
// showed; this arm holds the landing.
const CONTROL_CHARS = [...Array(32).keys(), 127].map((n) => String.fromCharCode(n));
const errorScreen = (page) => page.locator('.root-error-boundary, [role=alert]:has-text("This page would not open.")');
async function landsOnCreate(page, next) {
  await expect.poll(() => new URL(page.url()).origin, `${JSON.stringify(next)}: still this site`).toBe(new URL('http://localhost:5174').origin);
  await expect.poll(() => pathOf(page), { timeout: 8000, message: `${JSON.stringify(next)}: where a refused link lands` }).toBe('/forge');
  await expect(errorScreen(page), `${JSON.stringify(next)}: never the error screen`).toHaveCount(0);
}

test.describe('SIGNIN 18 unit 3: a refused next lands where a refused link lands, never on the error screen', () => {
  test('a member arriving at a sign-in address', async ({ page }) => {
    test.setTimeout(180000);
    await wireSession(page, true);
    await page.goto('/create');
    await expect(headerSignIn(page), 'signed in').toHaveCount(0, { timeout: 10000 });
    for (const c of CONTROL_CHARS) {
      for (const next of [`/${c}/settlements`, `/settlements${c}`]) {
        await moveInSite(page, `/signin?next=${encodeURIComponent(next)}`);
        await landsOnCreate(page, next);
      }
    }
  });

  test('a person signing in at the sign-in address', async ({ page }) => {
    test.setTimeout(240000);
    await wireSession(page);
    for (const c of CONTROL_CHARS) {
      const next = `/${c}/settlements`;
      await page.goto('/create');
      await page.evaluate(() => { try { localStorage.removeItem('sb-mock-auth-token'); } catch { /* none */ } });
      await page.goto(`/signin?next=${encodeURIComponent(next)}`);
      const d = page.getByRole('dialog');
      await expect(d).toBeVisible();
      await signInFrom(d);
      await landsOnCreate(page, next);
    }
  });
});

// ── SIGNIN 18 UNIT 4 (N-59 point 1 (b)): WHILE A SIGN-IN WAITS, A SECOND PRESS SENDS NOTHING. On each of the pop-up's forms
// that sends (sign in; create account; forgot password's email step and its question step), with the service's answer
// held, Enter pressed three times sends one request; the answer released, the form goes on as before.
async function wireHeld(page) {
  const ctl = { sent: [], hold: false, waiting: [] };
  ctl.release = () => { ctl.hold = false; ctl.waiting.splice(0).forEach((f) => f()); };
  await page.route('https://mock.supabase.co/**', async (r) => {
    const req = r.request(); const u = new URL(req.url());
    if (req.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } });
    const body = req.postData() || '';
    if (req.method() === 'POST') ctl.sent.push({ path: u.pathname, action: (body.match(/"action":"(\w+)"/) || [])[1] || null });
    if (ctl.hold && req.method() === 'POST') await new Promise((f) => ctl.waiting.push(f));
    if (u.pathname === '/auth/v1/token') return r.fulfill(json({ error: 'invalid_grant', error_description: 'Invalid login credentials' }, 400));
    if (u.pathname === '/auth/v1/signup') return r.fulfill(json({ id: USER_ID, email: EMAIL, identities: [{ id: 'i' }], user_metadata: {} }));
    if (u.pathname === '/functions/v1/auth-recovery') {
      if (/"action":"lookup"/.test(body)) return r.fulfill(json({ exists: true, slot: 1, questionId: 'first_street' }));
      return r.fulfill(json({ ok: false }));
    }
    if (u.pathname.startsWith('/rest/v1/')) return r.fulfill(json([]));
    return r.fulfill(json({}));
  });
  return ctl;
}
async function threeEnters(page, field) {
  await field.focus();
  for (let i = 0; i < 3; i += 1) { await page.keyboard.press('Enter'); await page.waitForTimeout(80); }
  await page.waitForTimeout(500);
}
const sentTo = (ctl, path, action = null) => ctl.sent.filter((s) => s.path === path && (!action || s.action === action)).length;

test.describe('SIGNIN 18 unit 4: while a request waits, a second press sends nothing', () => {
  test('sign in: Enter three times, one sign-in sent', async ({ page }) => {
    const ctl = await wireHeld(page);
    await page.goto('/signin');
    const d = page.getByRole('dialog');
    await d.locator('input[type=email]').fill(EMAIL);
    await d.locator('input[type=password]').fill('not-a-password');
    ctl.hold = true;
    await threeEnters(page, d.locator('input[type=password]'));
    expect(sentTo(ctl, '/auth/v1/token'), 'one sign-in sent').toBe(1);
    ctl.release();
    await expect(d.getByRole('alert').first(), 'the answer said as before').toBeVisible();
  });

  test('create account: Enter three times, one sign-up sent', async ({ page }) => {
    const ctl = await wireHeld(page);
    await page.goto('/register');
    const d = page.getByRole('dialog');
    await d.locator('input[type=email]').fill(EMAIL);
    await d.locator('input[type=password]').nth(0).fill('not-a-password');
    await d.locator('input[type=password]').nth(1).fill('not-a-password');
    ctl.hold = true;
    await threeEnters(page, d.locator('input[type=password]').nth(1));
    expect(sentTo(ctl, '/auth/v1/signup'), 'one sign-up sent').toBe(1);
    ctl.release();
  });

  test('forgot password, both steps: Enter three times on each, one request each', async ({ page }) => {
    const ctl = await wireHeld(page);
    await page.goto('/reset-password');
    const d = page.getByRole('dialog');
    await d.locator('input[type=email]').fill(EMAIL);
    ctl.hold = true;
    await threeEnters(page, d.locator('input[type=email]'));
    expect(sentTo(ctl, '/functions/v1/auth-recovery', 'lookup'), 'one look-up sent').toBe(1);
    ctl.release();
    const answer = d.locator('input[type=text]');
    await expect(answer, 'the question step').toBeVisible();
    await answer.fill('an answer');
    ctl.hold = true;
    await threeEnters(page, answer);
    expect(sentTo(ctl, '/functions/v1/auth-recovery', 'verify'), 'one answer sent').toBe(1);
    ctl.release();
  });
});

// ── SIGNIN 19 UNIT 1 (the owner's order of 23:35 UTC on 2026-12-13; N-100 point 2): THE APP'S OWN CHECK REFUSES A `next`
// WHOSE PATH IS NOT ALREADY IN ITS PLAINEST FORM, so that A PERSON IS ONLY EVER SENT ON TO A PAGE OF THIS SITE rests on the
// check itself, and such a link lands where a refused link lands (/create), never on the site's error screen. The values
// are generated, each set into a path of this site; the check is asked directly in `tests/lib/routes.test.js`.
const NOT_PLAIN = (() => {
  const seps = ['/', '\\'];
  const dots = ['.', '..', '%2e', '%2E%2e', '.%2e', '%2e.'];
  const out = [];
  for (const s of seps) {
    for (const d of dots) out.push(`/${d}${s}settlements`, `/settlements${s}${d}`, `/settlements${s}${d}${s}founders`);
    for (const t of seps) out.push(`/settlements${s}${t}`, `/founders${s}${t}settlements`);
  }
  return out;
})();

test.describe('SIGNIN 19 unit 1: a next not in its plainest form is refused by the check and lands where a refused link lands', () => {
  test('a member arriving at a sign-in address', async ({ page }) => {
    test.setTimeout(240000);
    await wireSession(page, true);
    await page.goto('/create');
    await expect(headerSignIn(page), 'signed in').toHaveCount(0, { timeout: 10000 });
    for (const next of NOT_PLAIN) {
      await moveInSite(page, `/signin?next=${encodeURIComponent(next)}`);
      await landsOnCreate(page, next);
    }
    // anchored: a plain page of this site is still sent on to.
    await moveInSite(page, `/signin?next=${encodeURIComponent('/founders')}`);
    await expect.poll(() => pathOf(page), { timeout: 8000 }).toBe('/founders');
  });

  test('a person signing in at the sign-in address', async ({ page }) => {
    test.setTimeout(240000);
    await wireSession(page);
    for (const next of NOT_PLAIN.filter((v, i) => i % 4 === 0)) {
      await page.goto('/create');
      await page.evaluate(() => { try { localStorage.removeItem('sb-mock-auth-token'); } catch { /* none */ } });
      await page.goto(`/signin?next=${encodeURIComponent(next)}`);
      const d = page.getByRole('dialog');
      await expect(d).toBeVisible();
      await signInFrom(d);
      await landsOnCreate(page, next);
    }
  });
});

// A SIGN-IN REFUSED ON ITS WAY BACK (NEW WORDS 13, row 892): the refusal comes back in the address of the home page, signed
// out. The sign-in opens again with its own line; closed, it stays closed. Red before: the page said nothing.
for (const [what, back, line] of [
  ['an emailed link that expired', '/#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired', 'That link did not sign you in. It may have expired or already been used. Press “Email me a sign-in link” for a new one.'],
  ['a refusal by a provider', '/?error=access_denied&error_description=The+user+has+denied+access', 'Sign-in did not complete. Try again.'],
]) {
  test(`${what} opens the sign-in with its line`, async ({ page }) => {
    await wire(page);
    await page.goto(back);
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByRole('alert')).toHaveText(line, { timeout: 15000 });
    await dialog.getByRole('button', { name: 'Close', exact: true }).click();
    await expect(dialog).toHaveCount(0);
  });
}
