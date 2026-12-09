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
