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
  return locator.evaluate((el, narrow) => {
    // The plant: the cure undone on the measured button alone (its own width, at the column's start, as today).
    if (narrow) { el.style.width = 'auto'; el.style.alignSelf = 'flex-start'; el.style.marginRight = 'auto'; }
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
          await page.goto('/signin');
          scope = page.locator('main');
        }
        const google = scope.getByRole('button', { name: /Continue with Google/ });
        await expect(google).toBeVisible();
        const ref = await boxOf(google, false);
        const forgot = scope.getByRole('button', { name: 'Forgot password?', exact: true });
        sameBox(await boxOf(forgot), ref, 'Forgot password?');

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
  test(`SIGNIN 11 unit 0 at ${W}: "Start over" and "Back to sign in" (forgot password) take the full-width plain button's box`, async ({ page }) => {
    await page.setViewportSize({ width: W, height: H }); await wire(page);
    await page.goto('/create');
    await page.locator('button:not([role=dialog] *)', { hasText: /^Sign[\s-]?In$/i }).first().click();
    const d = page.getByRole('dialog');
    await expect(d).toBeVisible();
    const ref = await boxOf(d.getByRole('button', { name: /Continue with Google/ }), false);
    await d.getByRole('button', { name: 'Forgot password?', exact: true }).click();
    await d.locator('input[type=email]').first().fill(EMAIL);
    await d.getByRole('button', { name: 'Continue', exact: true }).click();
    const over = d.getByRole('button', { name: /^Start over/ });
    await expect(over).toBeVisible();
    sameBox(await boxOf(over), ref, 'Start over');
    await d.locator('input[type=text]').first().fill('made-up answer');
    await d.getByRole('button', { name: 'Verify answer', exact: true }).click();
    const back = d.getByRole('button', { name: 'Back to sign in', exact: true });
    await expect(back).toBeVisible();
    await page.mouse.move(1, 1); // the pointer off the button it was pressed over (its hover face is not its face)
    sameBox(await boxOf(back), ref, 'Back to sign in (the link sent)');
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
    const ref = await boxOf(d.getByRole('button', { name: /Continue with Google/ }), false);
    await d.getByRole('button', { name: 'Forgot password?', exact: true }).click();
    await expect(d.getByRole('button', { name: 'Continue', exact: true })).toBeVisible();
    await page.mouse.move(1, 1); // the pointer off the button it was pressed over
    sameBox(await boxOf(d.getByRole('button', { name: 'Back to sign in', exact: true })), ref, 'Back to sign in (the email step)');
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
        await d.getByRole('button', { name: 'Create Account', exact: true }).click();
        await expect(d.locator('input[type=password]')).toHaveCount(2);
      } else if (state === 'forgot password') {
        await d.getByRole('button', { name: 'Forgot password?', exact: true }).click();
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
      await read('Welcome back');
      await d.getByRole('button', { name: 'Create Account', exact: true }).click();
      await expect(d.locator('input[type=password]')).toHaveCount(2);
      await read('Create your account');
      await d.getByRole('button', { name: 'Sign In', exact: true }).click();
      await read('Welcome back');
      await d.getByRole('button', { name: 'Forgot password?', exact: true }).click();
      await expect(d.getByRole('button', { name: 'Continue', exact: true })).toBeVisible();
      await read('Reset your password');
      await d.getByRole('button', { name: 'Back to sign in', exact: true }).click();
      await read('Welcome back');
      // the dialog is still named by its band
      await expect(d).toHaveAccessibleName('Welcome back');
      expect(seen).toEqual(['Welcome back', 'Create your account', 'Welcome back', 'Reset your password', 'Welcome back']);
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
