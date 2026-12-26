/**
 * LEAVING CREATE (the owner's orders of 2026-12-25). A town forged and not saved: a press that leads away is held by one question with one answer,
 * "Discard"; saved, gone on with, or by Escape, the question goes; the browser's Back asks nothing, walks the town's pages and then stands on the
 * screen it was forged from, the town gone; a reload of the tab keeps a visitor's town and nothing else does. Signed in and signed out, at a desk, a
 * tablet and a phone. The rules in the small: tests/store/tabDraft.test.js, tests/ui/createModeAsksBeforeDiscard.test.jsx.
 */
import { test, expect } from '@playwright/test';
import { CONFIGURED_URL } from '../playwright.config.js';
import { standsOnCreate } from './support/savedOnCreate.js';

const MAKER = {
  user: { id: 'mock-leaving', email: 'maker@example.test', user_metadata: {} }, session: { access_token: 'mock-token' },
  tier: 'premium', role: 'user', displayName: 'Maker', isFounder: false, needsVerification: false, emailNotifications: true,
};
const SIZES = [['a desk', { width: 1440, height: 900 }], ['a tablet', { width: 768, height: 1024 }], ['a phone', { width: 390, height: 844 }]];
const WHO = [['signed in', true], ['signed out', false]];

test.beforeEach(({ page: _page }, testInfo) => { test.skip(testInfo.project.name === 'mobile-safari', 'the window is set by each case itself'); test.setTimeout(150_000); });

const seat = async (page, viewport, signedIn) => {
  await page.setViewportSize(viewport);
  if (signedIn) await page.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* private mode */ } }, MAKER);
};
const panel = (page, id) => expect(page.locator(`#sf-panel-${id}`)).toBeVisible({ timeout: 40_000 });
const group = (page, name) => page.getByRole('tab', { name, exact: true }).first().click();
const site = (page, name) => page.locator('nav').getByRole('button', { name, exact: true }).filter({ visible: true }).first();
const question = (page) => page.locator('[data-question]');
const discard = (page) => question(page).getByRole('button', { name: 'Discard', exact: true });
const at = (page, path) => expect.poll(() => new URL(page.url()).pathname).toBe(path);
const step = (page, n) => page.evaluate((by) => window.history.go(by), n);
const nameOf = async (page) => (await page.locator('[data-dark-bar]').first().innerText()).trim();
const forgePage = (page) => page.getByRole('heading', { name: 'Forge a settlement' }).first();
const noTown = async (page) => { await expect(page.locator('[role="tabpanel"]')).toHaveCount(0); await expect(question(page)).toHaveCount(0); };

/** The Compendium's page, then the forge page, then a town. */
async function forged(page) {
  await page.goto('/compendium');
  await site(page, 'Forge').click();
  await page.getByRole('button', { name: /^Forge a (town|settlement)$/ }).click();
  await panel(page, 'overview');
  return nameOf(page);
}
/** The question as it is written, seen whole, in the window, with the keyboard's place on its one answer. */
async function asked(page, name) {
  await expect(question(page)).toHaveCount(1);
  await expect(question(page)).toContainText('Leave without saving?');
  await expect(question(page)).toContainText(`${name} is lost if you leave now.`);
  await expect(question(page).getByRole('button')).toHaveText(['Discard']);
  await expect(discard(page)).toBeFocused();
  await expect(discard(page)).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole('dialog')).toHaveCount(0);
}

for (const [size, viewport] of SIZES) for (const [who, signedIn] of WHO) {
  test(`${size}, ${who}: a press that leads away is held, at the head of the town and far down it; "Discard" goes there and the town is gone`, async ({ page }) => {
    await seat(page, viewport, signedIn);
    const name = await forged(page);
    await site(page, 'Gallery').click();
    await asked(page, name);
    await at(page, '/forge');
    await page.keyboard.press('Escape');
    await expect(question(page)).toHaveCount(0);
    await expect(site(page, 'Gallery')).toBeFocused();

    // far down the town: the page stays where it is, and what is read moves down by the question's height, under it and not covered
    await page.evaluate(() => window.scrollTo({ top: 700, behavior: 'instant' }));
    await page.waitForTimeout(500);
    const read = () => page.evaluate(() => ({ y: Math.round(window.scrollY), panel: Math.round(document.querySelector('[role="tabpanel"]')?.getBoundingClientRect().top ?? 0) }));
    const before = await read();
    // pressed in its place, as a hand does: the runner's own press scrolls the page first
    await site(page, 'Compendium').evaluate((el) => { const b = /** @type {HTMLElement} */ (el); b.focus({ preventScroll: true }); b.click(); });
    await asked(page, name);
    await page.waitForTimeout(300);
    const after = await read();
    const box = await page.locator('.lk-question-leave').boundingBox();
    const header = await page.evaluate(() => Math.round(document.querySelector('header')?.getBoundingClientRect().bottom ?? 0));
    expect(after.y, 'the page did not jump').toBe(before.y);
    expect(Math.abs((box?.y ?? -99) - header), 'just under the site\'s bar').toBeLessThanOrEqual(2);
    expect(Math.abs(after.panel - before.panel - Math.round(box?.height ?? 0) - 16), 'room is made for it').toBeLessThanOrEqual(2);

    await discard(page).click();
    await at(page, '/compendium');
    await site(page, 'Forge').click();
    await expect(forgePage(page)).toBeVisible();
    await noTown(page);
  });

  test(`${size}, ${who}: Back from the third page opened walks to the first, then the forge page, then the page before; nothing asks; Forward shows no town`, async ({ page }) => {
    await seat(page, viewport, signedIn);
    await forged(page);
    await group(page, 'World'); await panel(page, 'npcs');
    await group(page, 'Systems'); await panel(page, 'institutions');
    await step(page, -1); await panel(page, 'npcs');
    await expect(question(page)).toHaveCount(0);
    await step(page, -1); await panel(page, 'overview');
    await step(page, -1);
    await noTown(page);
    await expect(forgePage(page)).toBeVisible();
    await at(page, '/forge');
    await step(page, 1);
    await page.waitForTimeout(500);
    await noTown(page);
    await expect(forgePage(page)).toBeVisible();
    await step(page, -1);
    await at(page, '/compendium');
    await step(page, 1);
    await at(page, '/forge');
    await noTown(page);
  });
}

for (const [who, signedIn] of WHO) {
  test(`${who}: by the ribbon, by a link in the words and by the site bar's Forge`, async ({ page }) => {
    await seat(page, SIZES[0][1], signedIn);
    const name = await forged(page);
    await page.getByRole('contentinfo').getByText('Pricing', { exact: true }).first().click();
    await asked(page, name);
    await at(page, '/forge');
    // another press while it stands: the same question, for the new place
    await site(page, 'Gallery').click();
    await asked(page, name);
    await discard(page).click();
    await at(page, '/gallery');

    const second = signedIn ? await forged(page) : null;
    if (second) {
      // a link the browser itself would follow, set in the town's own words
      await page.evaluate(() => { const a = document.createElement('a'); a.href = '/about'; a.textContent = 'plain link'; a.id = 'plain'; document.querySelector('[role="tabpanel"]')?.prepend(a); });
      await page.locator('#plain').click();
      await asked(page, second);
      await site(page, 'Forge').click();
      await asked(page, second);
      await discard(page).click();
      await expect(forgePage(page)).toBeVisible();
      await noTown(page);
      await step(page, -1);
      await at(page, '/compendium');
    }
  });

  test(`${who}: it goes when the person goes on in the town: another page, a search`, async ({ page }) => {
    await seat(page, SIZES[0][1], signedIn);
    await forged(page);
    await site(page, 'Forge').click();
    await expect(question(page)).toHaveCount(1);
    await group(page, 'World');
    await panel(page, 'npcs');
    await expect(question(page)).toHaveCount(0);
    await site(page, 'Forge').click();
    await expect(question(page)).toHaveCount(1);
    await page.locator('[role="search"] input').first().pressSequentially('gu');
    await expect(question(page)).toHaveCount(0);
    await site(page, 'Forge').click();
    await expect(question(page)).toHaveCount(1);
    await step(page, -1);
    await panel(page, 'overview');
    await expect(question(page), 'Back asks nothing and puts it away').toHaveCount(0);
  });
}

for (const [size, viewport] of SIZES) {
  test(`${size}: saved while the question stands: it goes, the person stays, and nothing asks any more; Back then walks to the forge page and the town is in the Library`, async ({ page }) => {
    await seat(page, viewport, true);
    const name = await forged(page);
    await group(page, 'World'); await panel(page, 'npcs');
    await site(page, 'Gallery').click();
    await asked(page, name);
    const more = page.locator('.lk-dr-row__more[data-part="actions"] > .lk-dr-row__ctl').filter({ visible: true });
    if (await more.count()) { await more.first().click(); await expect(question(page), '"Actions" leads to the save').toHaveCount(1); }
    await page.locator('.lk-dr__verbs--draft').filter({ visible: true }).getByRole('button', { name: /^Save to Library$/ }).click();
    await expect(question(page)).toHaveCount(0);
    await expect(standsOnCreate(page)).toBeVisible({ timeout: 30_000 });
    await at(page, '/forge');
    await step(page, -1); await panel(page, 'overview');
    await expect(standsOnCreate(page)).toBeVisible();
    await step(page, -1);
    await expect(forgePage(page)).toBeVisible();
    await expect(standsOnCreate(page)).toHaveCount(0);
    await site(page, 'Library').click();
    await at(page, '/settlements');
    await expect(page.getByText(name, { exact: true }).first()).toBeVisible();
    await expect(question(page)).toHaveCount(0);
  });
}

test('the Builder mode form: Back from the town stands on the form with its choices as they were, then the forge page, then the page before', async ({ page }) => {
  await seat(page, SIZES[0][1], true);
  await page.goto('/compendium');
  await site(page, 'Forge').click();
  await page.getByRole('button', { name: 'Builder mode' }).click();
  const form = page.locator('[data-create-form]');
  await expect(form).toBeVisible();
  const village = form.getByRole('button', { name: /^Village/ }).or(form.getByRole('radio', { name: /^Village/ })).first();
  await village.click();
  const chosen = () => form.evaluate((el) => [...el.querySelectorAll('[aria-pressed="true"], [aria-checked="true"], input:checked')].map((e) => (e.getAttribute('aria-label') || e.closest('label')?.textContent || e.textContent || '').trim()));
  const before = await chosen();
  expect(before.length, 'positive control: choices were read').toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Forge a settlement', exact: true }).last().click();
  await panel(page, 'overview');
  await group(page, 'World'); await panel(page, 'npcs');
  await step(page, -1); await panel(page, 'overview');
  await step(page, -1);
  await expect(form).toBeVisible();
  await noTown(page);
  expect(await chosen()).toEqual(before);
  await step(page, -1);
  await expect(form).toHaveCount(0);
  await expect(forgePage(page)).toBeVisible();
  await step(page, -1);
  await at(page, '/compendium');
});

test('the home page\'s one press: Back stands on the forge page, which forges nothing by itself, then on the home page', async ({ page }) => {
  await seat(page, SIZES[0][1], false);
  await page.goto('/home');
  await page.locator('main').getByRole('button', { name: /^Forge/ }).first().click();
  await panel(page, 'overview');
  await step(page, -1);
  await expect(forgePage(page)).toBeVisible();
  await page.waitForTimeout(1500);
  await noTown(page);
  await step(page, -1);
  await at(page, '/home');
});

test('a visitor\'s town stands through a reload, on the page it was read on, and Back still walks out of it', async ({ page }) => {
  await seat(page, SIZES[0][1], false);
  const name = await forged(page);
  await group(page, 'World'); await panel(page, 'npcs');
  await page.reload();
  await panel(page, 'npcs');
  expect(await nameOf(page)).toBe(name);
  await site(page, 'Gallery').click();
  await asked(page, name);
  await page.keyboard.press('Escape');
  await step(page, -1); await panel(page, 'overview');
  await step(page, -1);
  await expect(forgePage(page)).toBeVisible();
  await noTown(page);
  await page.reload();
  await expect(forgePage(page)).toBeVisible();
  await noTown(page);
});

test('a closed tab, another tab, and another site and back: the town is gone', async ({ page, context }) => {
  await seat(page, SIZES[0][1], false);
  const name = await forged(page);
  const other = await context.newPage();
  await other.goto('/forge');
  await expect(forgePage(other)).toBeVisible();
  await noTown(other);
  expect(await other.evaluate(() => JSON.stringify({ ...localStorage })), 'the device holds no town').not.toContain(name);
  await other.close();

  await page.route('https://elsewhere.example/**', (route) => route.fulfill({ contentType: 'text/html', body: '<h1>Elsewhere</h1>' }));
  await page.goto('https://elsewhere.example/');
  await page.goBack();
  await expect(forgePage(page)).toBeVisible();
  await noTown(page);
  await step(page, -1);
  await at(page, '/compendium');
});

// ── the configured client: the save promised signed out ──
const OWNER = '00000000-0000-4000-8000-0000000000aa';
const USER = { id: OWNER, aud: 'authenticated', role: 'authenticated', email: 'maker@example.test', identities: [], user_metadata: {}, app_metadata: {} };
const session = () => { const now = Math.floor(Date.now() / 1000); return { access_token: 'mock', token_type: 'bearer', expires_in: 86400, expires_at: now + 86400, refresh_token: 'mock', user: USER }; };
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*', 'access-control-expose-headers': '*' };
/** `insert`: what the save waits for, answering whether it lands. @param {{ insert?: Promise<boolean> }} [how] */
async function serverWith(page, { insert } = {}) {
  /** @type {any[]} */ const rows = [];
  await page.route('https://mock.supabase.co/**', async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const said = (body, status = 200) => route.fulfill({ status, headers: CORS, contentType: 'application/json', body: JSON.stringify(body) });
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: CORS });
    if (url.pathname === '/auth/v1/token') return said(session());
    if (url.pathname.startsWith('/auth/v1/user')) return said(USER);
    if (url.pathname === '/rest/v1/profiles') return said({ id: OWNER, tier: 'free', role: 'user', display_name: 'Maker', is_founder: false, email: USER.email, avatar_url: null, email_notifications: true, model_preference: null, external_name: 'Maker' });
    if (url.pathname === '/rest/v1/settlements' && req.method() === 'POST') {
      if (insert && !(await insert)) return said({ code: 'P0001', message: 'refused', details: null, hint: null }, 400);
      const day = new Date().toISOString();
      rows.push({ ...req.postDataJSON(), id: '00000000-0000-4000-8000-0000000000b1', access_state: 'active', is_public: false, visibility: 'public', gallery_tags: [], dossier_edits: [], created_at: day, updated_at: day });
      return said({ id: rows[0].id }, 201);
    }
    if (url.pathname === '/rest/v1/settlements' && req.method() === 'GET') return said(rows);
    if (url.pathname.startsWith('/rest/v1/rpc/')) return said(null);
    return said(url.pathname.startsWith('/rest/v1/') ? [] : {});
  });
  return rows;
}
const promise = (page) => page.locator('.lk-dr__verbs--draft').filter({ visible: true }).getByRole('button', { name: /^Save to Library$/ }).click();

test('save pressed signed out, then the sign-in: the town is in the Library, though the way led through another site', async ({ page }) => {
  await page.setViewportSize(SIZES[0][1]);
  const rows = await serverWith(page);
  await page.goto(`${CONFIGURED_URL}/forge`);
  await page.getByRole('button', { name: /^Forge a/ }).first().click();
  await panel(page, 'overview');
  const name = await nameOf(page);
  await promise(page);
  await expect(page.getByRole('dialog')).toBeVisible({ timeout: 15_000 });
  // away to the other site, and back signed in
  await page.route('https://elsewhere.example/**', (route) => route.fulfill({ contentType: 'text/html', body: '<h1>Elsewhere</h1>' }));
  await page.goto('https://elsewhere.example/');
  await page.goto(`${CONFIGURED_URL}/forge`);
  await panel(page, 'overview');
  expect(await nameOf(page), 'the town waits').toBe(name);
  await promise(page);
  const form = page.getByRole('dialog');
  await form.getByRole('button', { name: 'Sign in', exact: true }).first().click();
  await form.getByLabel('Email', { exact: true }).fill(USER.email);
  await form.locator('input[type="password"]').first().fill('a-long-password-1');
  await form.getByRole('button', { name: 'Sign in', exact: true }).last().click();
  await expect(standsOnCreate(page)).toBeVisible({ timeout: 20_000 });
  expect(rows.map((r) => r.name)).toEqual([name]);
  await site(page, 'Library').click();
  await at(page, '/settlements');
  await expect(question(page)).toHaveCount(0);
  await expect(page.getByText(name, { exact: true }).first()).toBeVisible();
});

test('save pressed signed out and the sign-in put away: the town is still not saved, and "Discard" takes the promise with it', async ({ page }) => {
  await page.setViewportSize(SIZES[0][1]);
  await serverWith(page);
  await page.goto(`${CONFIGURED_URL}/forge`);
  await page.getByRole('button', { name: /^Forge a/ }).first().click();
  await panel(page, 'overview');
  const name = await nameOf(page);
  await promise(page);
  await expect(page.getByRole('dialog')).toBeVisible({ timeout: 15_000 });
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await site(page, 'Compendium').click();
  await asked(page, name);
  await discard(page).click();
  await at(page, '/compendium');
  await expect.poll(() => page.evaluate(() => sessionStorage.getItem('sf:auth_intent'))).toBeNull();
});

for (const [how, lands] of [['lands', true], ['fails', false]]) {
  test(`a press while the save is out waits for its answer: it ${how}`, async ({ page }) => {
    await page.setViewportSize(SIZES[0][1]);
    /** @type {(ok: boolean) => void} */ let answer = () => {};
    const rows = await serverWith(page, { insert: new Promise((r) => { answer = r; }) });
    await page.addInitScript((s) => { try { localStorage.setItem('sb-mock-auth-token', JSON.stringify(s)); } catch { /* private mode */ } }, session());
    await page.goto(`${CONFIGURED_URL}/forge`);
    await page.getByRole('button', { name: /^Forge a town/ }).click();
    await panel(page, 'overview');
    const name = await nameOf(page);
    await promise(page);
    await expect(page.locator('aside.lk-dr').getByRole('button', { name: 'Saving…' })).toBeVisible();
    const press = site(page, 'Library');
    await press.click();
    await expect(press, 'the press is seen to be taken').toHaveAttribute('aria-busy', 'true');
    await expect(press).toHaveCSS('cursor', 'progress');
    await expect(press).toHaveCSS('opacity', '0.6');
    await page.waitForTimeout(1500);
    await expect(question(page), 'nothing is said to be lost while the save is out').toHaveCount(0);
    await at(page, '/forge');
    answer(lands);
    if (!lands) {
      await asked(page, name);
      await at(page, '/forge');
      await discard(page).click();
    }
    await at(page, '/settlements');
    await expect(question(page)).toHaveCount(0);
    expect(rows).toHaveLength(lands ? 1 : 0);
    if (!lands) return;
    await expect(page.getByText(name, { exact: true }).first()).toBeVisible();
    // and back on Create it is the saved settlement, never a draft that offers its save again
    await step(page, -1);
    await at(page, '/forge');
    await expect(standsOnCreate(page)).toBeVisible({ timeout: 20_000 });
  });
}

for (const [size, viewport] of [SIZES[0], SIZES[2]]) {
  test(`${size}: pressed while the forging screen plays, the question stands over it, in sight; Escape lets it play on`, async ({ page }) => {
    await seat(page, viewport, false);
    await page.goto('/forge');
    await page.getByRole('button', { name: /^Forge a settlement$/ }).click();
    await expect(page.locator('.pr-forge')).toBeVisible({ timeout: 40_000 });
    await site(page, 'Gallery').click();
    await expect(discard(page)).toBeFocused();
    const seen = await discard(page).evaluate((el) => { const b = el.getBoundingClientRect(); const top = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); return !!top && el.contains(top); });
    expect(seen, 'nothing lies over its answer').toBe(true);
    const under = await page.evaluate(() => (document.querySelector('.lk-question-leave')?.getBoundingClientRect().top ?? 0) - (document.querySelector('header')?.getBoundingClientRect().bottom ?? 0));
    expect(Math.abs(under), 'under the site\'s bar').toBeLessThanOrEqual(2);
    await page.keyboard.press('Escape');
    await expect(question(page)).toHaveCount(0);
    await expect(page.locator('.pr-forge')).toBeVisible();
    await panel(page, 'overview');
    await at(page, '/forge');
  });
}

test('the Enter that asked for the page, still held, does not press "Discard"; let go and pressed again, it does', async ({ page }) => {
  await seat(page, SIZES[0][1], false);
  await forged(page);
  await site(page, 'Gallery').focus();
  await page.keyboard.down('Enter');
  await expect(discard(page)).toBeFocused();
  for (let i = 0; i < 4; i += 1) { await page.keyboard.down('Enter'); await page.waitForTimeout(40); }
  await at(page, '/forge');
  await expect(question(page)).toHaveCount(1);
  await page.keyboard.up('Enter');
  await expect(question(page)).toHaveCount(1);
  await page.keyboard.press('Enter');
  await at(page, '/gallery');
});

// SET TO THE NEW TRUTH 2026-12-25 (SAMPLE WORDS, part I): "Visit" leads to the example's own page in the Gallery and forges nothing on Create, so nothing on it can be lost and it has no Notes to type in.
test('a visited sample is left with no question and opens again, the same settlement; it has no notes to lose', async ({ page }) => {
  await seat(page, SIZES[0][1], true);
  await page.goto('/forge');
  const visit = page.locator('main').getByRole('link', { name: /^Visit / }).first();
  await visit.click();
  await panel(page, 'overview');
  const where = new URL(page.url()).pathname;
  expect(where).toMatch(/^\/gallery\/[a-z-]+$/);
  const name = await nameOf(page);
  await expect(page.getByRole('tab', { name: 'GM’s Tab', exact: true })).toHaveCount(0);
  await site(page, 'Compendium').click();
  await at(page, '/compendium');
  await expect(question(page)).toHaveCount(0);
  await site(page, 'Forge').click();
  await noTown(page);
  await visit.click();
  await panel(page, 'overview');
  await at(page, where);
  expect(await nameOf(page), 'the same settlement').toBe(name);
});

test('signed out on the Account page, a saved settlement does not stand on Create for the next person', async ({ page }) => {
  await page.setViewportSize(SIZES[0][1]);
  await serverWith(page);
  await page.addInitScript((s) => { try { if (!sessionStorage.getItem('seated')) { sessionStorage.setItem('seated', '1'); localStorage.setItem('sb-mock-auth-token', JSON.stringify(s)); } } catch { /* private mode */ } }, session());
  await page.goto(`${CONFIGURED_URL}/forge`);
  await page.getByRole('button', { name: /^Forge a town/ }).click();
  await panel(page, 'overview');
  await promise(page);
  await expect(standsOnCreate(page)).toBeVisible({ timeout: 30_000 });
  await page.getByRole('button', { name: /Account menu/ }).click();
  await page.getByRole('menuitem', { name: /^Account/ }).first().click();
  await page.locator('main').getByRole('button', { name: 'Sign out', exact: true }).click();
  await expect(page.locator('header').getByRole('button', { name: 'Sign in' })).toBeVisible({ timeout: 15_000 });
  await site(page, 'Forge').click();
  await expect(page.getByRole('button', { name: /^Forge a/ }).first()).toBeVisible();
  await noTown(page);
});

// ── a sign-in is no leaving: with Google, begun from the site's bar while the town stands ──
for (const [how, saveFirst] of [['done', false], ['done', true], ['refused', false], ['given up', false]]) {
  test(`a sign-in with Google ${how}${saveFirst ? ', "Save to Library" pressed first' : ''}: the person stands on Create with the town`, async ({ page }) => {
    await page.setViewportSize(SIZES[0][1]);
    const rows = await serverWith(page);
    const back = how === 'done' ? '#access_token=mock&refresh_token=mock&expires_in=86400&token_type=bearer' : '#error=access_denied&error_description=x';
    await page.route('https://mock.supabase.co/auth/v1/authorize**', (route) => route.fulfill({ contentType: 'text/html', body: how === 'given up' ? '<h1>Google</h1>' : `<script>location.replace(${JSON.stringify(`${CONFIGURED_URL}/${back}`)})</script>` }));
    await page.goto(`${CONFIGURED_URL}/forge`);
    await page.getByRole('button', { name: /^Forge a/ }).first().click();
    await panel(page, 'overview');
    const name = await nameOf(page);
    if (saveFirst) { await promise(page); await expect(page.getByRole('dialog')).toBeVisible({ timeout: 15_000 }); await page.getByRole('dialog').getByRole('button', { name: 'Sign in', exact: true }).first().click(); }
    else await page.locator('header').getByRole('button', { name: 'Sign in' }).click();
    await page.getByRole('dialog').getByRole('button', { name: /Google/ }).click();
    if (how === 'given up') { await expect(page.getByRole('heading', { name: 'Google' })).toBeVisible(); await page.goBack(); }
    else await page.waitForLoadState('load');
    await at(page, '/forge');
    await expect(page.locator('[data-dark-bar], .lk-db__name').filter({ hasText: name }).first()).toBeVisible({ timeout: 30_000 });
    if (saveFirst) { await expect(standsOnCreate(page)).toBeVisible({ timeout: 30_000 }); expect(rows.map((r) => r.name)).toEqual([name]); }
    else {
      expect(rows).toHaveLength(0);
      if (how === 'refused') { await expect(page.getByRole('dialog')).toBeVisible(); await page.keyboard.press('Escape'); }
      await site(page, 'Gallery').click();
      await expect(question(page)).toContainText(`${name} is lost if you leave now.`);
      await page.keyboard.press('Escape');
    }
    await step(page, -1);
    await expect(forgePage(page), 'Back does not skip the forge page').toBeVisible();
    await noTown(page);
    expect(await page.evaluate(() => sessionStorage.getItem('sf:sign-in-trip'))).toBeNull();
  });
}
