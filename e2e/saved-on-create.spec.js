/**
 * SAVED ON CREATE (the owner's words of 2026-12-25: "when a settlement in create is made and saved, without needing to change to the library view, the
 * edit change and hide and all the other actiosn become avialalble"; "it also unlocks (on that page without going to view) the community tab.
 * essentially, from that moment you saved, you unlock all of the functionality as if you are viewing the settlement from the library view").
 *
 * The real app at Create's own address, signed in by the repository's browser seam (`settlement_mock_auth`), its forges and changes worked by the
 * server as the site is released (playwright.config.js). `[data-saved-on-create]` is the saved page standing in the made draft's place.
 */
import { test, expect } from '@playwright/test';
import { CONFIGURED_URL } from '../playwright.config.js';
import { keepVersions } from './support/versionsKept.js';

const account = (id) => ({
  user: { id, email: 'maker@example.test', user_metadata: {} }, session: { access_token: 'mock-token' },
  tier: 'free', role: 'user', displayName: 'Maker', isFounder: false, needsVerification: false, emailNotifications: true,
});
const DESK = { width: 1440, height: 900 };
const PHONE = { width: 390, height: 844 };
const saved = (page) => page.locator('[data-saved-on-create]');
const box = (page) => page.locator('aside.lk-dr');
const act = (page, name) => box(page).getByRole('button', { name, exact: true });
const draftSave = (page) => page.locator('.lk-dr__verbs--draft').filter({ visible: true }).getByRole('button', { name: /^Save to Library$/ });
const site = (page, name) => page.locator('nav[aria-label="Primary"]').getByRole('button', { name, exact: true }).filter({ visible: true }).first();
const saves = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]'));
const place = (page) => page.evaluate(() => {
  const top = (q) => { const e = [...document.querySelectorAll(q)].find((x) => x.getClientRects().length); return e ? Math.round(e.getBoundingClientRect().top) : null; };
  return { y: Math.round(window.scrollY), page: top('[role="tabpanel"]'), search: top('[role="search"]'), box: top('aside.lk-dr') };
});

/** @param {import('@playwright/test').Page} page */
async function signedIn(page, id, viewport = DESK) {
  await page.setViewportSize(viewport);
  await page.addInitScript((a) => { try { if (!sessionStorage.getItem('seated')) { sessionStorage.setItem('seated', '1'); localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } } catch { /* private mode */ } }, account(id));
}
/** A made town on Create. @param {import('@playwright/test').Page} page */
async function madeDraft(page) {
  await page.goto('/forge');
  await page.getByRole('button', { name: /^Forge a town/ }).click();
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 40_000 });
  await expect(page.locator('.lk-dr__verbs--draft').first()).toBeAttached({ timeout: 10_000 });
  // the page's late parts are in: the arrival's lay-down is over and the sheet holds its height
  await page.waitForFunction(() => !document.getAnimations().some((a) => a.playState === 'running' && a.effect?.target?.closest?.('.oc-arrival')), null, { timeout: 10_000 });
}
async function openTab(page, group, tab) {
  await page.getByRole('tab', { name: group, exact: true }).first().click();
  await page.locator(`#sf-tab-${tab}`).click();
  await expect(page.locator(`#sf-panel-${tab}`)).toBeVisible({ timeout: 15_000 });
}
async function savedHere(page) {
  await draftSave(page).click();
  await expect(saved(page), 'the saved page stands in the draft\'s place').toBeVisible({ timeout: 15_000 });
}

test.beforeEach(({ page: _page }, testInfo) => { test.skip(testInfo.project.name === 'mobile-safari', 'the window is set by each case itself'); test.setTimeout(150_000); });

test('saved: the page stands in the draft\'s place, on the same tab at the same height, with nothing blank between', async ({ page }) => {
  await signedIn(page, 'mock-soc-place');
  await madeDraft(page);
  await openTab(page, 'Systems', 'economics');
  await page.evaluate(() => window.scrollTo({ top: 700, behavior: 'instant' }));
  await page.waitForTimeout(500);
  const before = await place(page);
  // every frame from the press on: is a page of the dossier drawn, and does the loading line stand
  await page.evaluate(() => {
    const seen = { bare: 0, loading: 0, frames: 0 };
    /** @type {any} */ (window).__seen = seen;
    const look = () => { seen.frames += 1; if (!document.querySelector('[role="tabpanel"]')) seen.bare += 1; if (document.body.innerText.includes('Opening the settlement')) seen.loading += 1; requestAnimationFrame(look); };
    look();
  });
  const entries = await page.evaluate(() => history.length);
  await savedHere(page);
  await page.waitForTimeout(800);
  const seen = await page.evaluate(() => /** @type {any} */ (window).__seen);
  expect(seen.frames, 'positive control: frames were read').toBeGreaterThan(10);
  expect([seen.bare, seen.loading], 'no blank moment and no loading line').toEqual([0, 0]);
  expect(await place(page), 'nothing moved').toEqual(before);
  await expect(page.locator('#sf-tab-economics')).toHaveAttribute('aria-selected', 'true');
  expect(new URL(page.url()).pathname, 'the address stays Create\'s').toBe('/forge');
  expect(await page.evaluate(() => history.length), 'no entry added').toBe(entries);
  expect(await saves(page), 'one settlement saved').toHaveLength(1);

  // what the Library's page offers is here
  await expect(page.getByRole('tab', { name: 'Community', exact: true })).toBeVisible();
  await expect(act(page, 'Hide marks')).toBeVisible();
  await expect(act(page, 'Change trade goods')).toBeVisible();
  await expect(page.locator('.lk-dr__verbs--draft'), 'the draft\'s own lines are gone').toHaveCount(0);
  await expect(box(page).getByText(/Delete settlement/), 'nothing deletes a settlement from its own page').toHaveCount(0);
  await openTab(page, 'Community', 'community_sharing');
  await expect(page.locator('[data-sharing-form]')).toBeVisible({ timeout: 15_000 });
  await openTab(page, 'Community', 'community_comments');
  await openTab(page, 'Notes', 'versions');
  await openTab(page, 'Notes', 'chronicle');
  // Back walks the tabs pressed since, then the draft's own, and leaves no dead press
  for (const tab of ['dm_notes', 'versions', 'dm_notes', 'community_comments', 'community_sharing', 'economics']) {
    await page.goBack();
    await expect(page.locator(`#sf-tab-${tab}`), `Back to ${tab}`).toHaveAttribute('aria-selected', 'true');
  }
  await page.goBack();
  await expect(page.locator('#sf-tab-institutions'), 'a tab of the draft\'s own').toHaveAttribute('aria-selected', 'true');
  await expect(saved(page)).toBeVisible();
});

test('changed there, then seen in the Library; back on Create it stands as it now is, and deleted in the Library, Create shows its form', async ({ page }) => {
  await signedIn(page, 'mock-soc-change');
  await madeDraft(page);
  await savedHere(page);
  // a change page opened there comes back to there
  await openTab(page, 'Summary', 'overview');
  await act(page, 'Change settlement').click();
  const change = page.locator('[data-town-page="place"]');
  await expect(change.getByRole('heading', { name: 'Change settlement' })).toBeVisible({ timeout: 15_000 });
  await change.getByRole('button', { name: 'City', exact: true }).click();
  await expect(act(page, 'Save')).toBeEnabled({ timeout: 60_000 });
  await act(page, 'Save').click();
  await expect(change).toHaveCount(0, { timeout: 30_000 });
  await expect(saved(page)).toBeVisible();
  await expect(page.locator('#sf-panel-overview')).toContainText('City');
  expect(new URL(page.url()).pathname).toBe('/forge');
  // the name, from the bar
  await page.locator('.lk-db__name').getByRole('button').first().click();
  const name = page.locator('.lk-db__name input');
  await name.fill('Harrowmere');
  await name.press('Enter');
  await expect(page.locator('.lk-db__name')).toContainText('Harrowmere');
  // the notes
  await openTab(page, 'Notes', 'dm_notes');
  await page.locator('#sf-panel-dm_notes textarea').first().fill('The ferryman lies.');
  await page.getByRole('button', { name: 'Save notes' }).click();
  await expect.poll(async () => (await saves(page))[0]?.aiData?.dossierNotes?.dmNotes).toBe('The ferryman lies.');

  // the Library holds the settlement as it was changed here
  await site(page, 'Library').click();
  await expect(page).toHaveURL(/\/settlements$/);
  await expect(page.getByText('Harrowmere').first()).toBeVisible({ timeout: 15_000 });
  await page.getByRole('button', { name: /^Visit/ }).first().click();
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 20_000 });
  await openTab(page, 'Summary', 'overview');
  await expect(page.locator('#sf-panel-overview')).toContainText('City');
  // and a change made in the Library stands on Create
  await page.locator('.lk-db__name').getByRole('button').first().click();
  await name.fill('Lowmere');
  await name.press('Enter');
  await expect(page.locator('.lk-db__name')).toContainText('Lowmere');
  await site(page, 'Library').click();
  await expect(page).toHaveURL(/\/settlements$/);
  await site(page, 'Forge').click();
  await expect(saved(page)).toBeVisible({ timeout: 20_000 });
  await expect(page.locator('.lk-db__name')).toContainText('Lowmere');
  await expect(page.getByRole('button', { name: 'Save to Library' }), 'its save is not offered again').toHaveCount(0);
  expect(await saves(page), 'still one').toHaveLength(1);

  // deleted in the Library meanwhile: the form
  await site(page, 'Library').click();
  await expect(page).toHaveURL(/\/settlements$/);
  const row = page.locator('main');
  await row.getByRole('button', { name: /^Delete/ }).first().click();
  await row.getByRole('button', { name: /^Delete/ }).last().click();
  await expect.poll(async () => (await saves(page)).length).toBe(0);
  await site(page, 'Forge').click();
  await expect(page.getByRole('button', { name: /^Forge a town/ })).toBeVisible({ timeout: 15_000 });
  await expect(saved(page)).toHaveCount(0);
  await expect(page.locator('[role="tabpanel"]')).toHaveCount(0);
});

test('the previews of a version and of a reader stand on Create and lead back; Forge leaves with no question, and a new forge is a new draft', async ({ page }) => {
  await keepVersions(page);
  await signedIn(page, 'mock-soc-preview');
  await madeDraft(page);
  await savedHere(page);
  await openTab(page, 'Notes', 'versions');
  await act(page, 'Take a snapshot').click();
  await act(page, 'Preview').click();
  await expect(page.locator('[data-version-preview]')).toBeVisible({ timeout: 20_000 });
  expect(new URL(page.url()).pathname, 'the preview stands on Create\'s address').toBe('/forge');
  await act(page, 'Exit preview').click();
  await expect(page.locator('#sf-tab-versions')).toHaveAttribute('aria-selected', 'true');
  await expect(saved(page)).toBeVisible();
  // Back leaves a preview too
  await act(page, 'Preview').click();
  await expect(page.locator('[data-version-preview]')).toBeVisible({ timeout: 20_000 });
  await page.goBack();
  await expect(page.locator('[data-version-preview]')).toHaveCount(0);
  await expect(page.locator('#sf-tab-versions')).toHaveAttribute('aria-selected', 'true');

  // the site bar's Forge, the way back to the form: nothing unsaved, no question
  await site(page, 'Forge').click();
  await expect(page.getByRole('button', { name: /^Forge a town/ })).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText('Leave without saving?')).toHaveCount(0);
  await expect(page.getByText('Last forged')).toHaveCount(0);
  await page.getByRole('button', { name: /^Forge a town/ }).click();
  await expect(page.locator('.lk-dr__verbs--draft').first()).toBeAttached({ timeout: 40_000 });
  await expect(draftSave(page), 'a new draft offers its save').toBeEnabled();
  await expect(saved(page)).toHaveCount(0);
  await expect(page.getByRole('tab', { name: 'Community', exact: true })).toHaveCount(0);
});

test('words not saved in the notes ask their own question before Forge leaves the page', async ({ page }) => {
  await signedIn(page, 'mock-soc-ask');
  await madeDraft(page);
  await savedHere(page);
  await openTab(page, 'Notes', 'dm_notes');
  await page.locator('#sf-panel-dm_notes textarea').first().fill('Half a thought');
  await openTab(page, 'Summary', 'overview');
  await site(page, 'Forge').click();
  await expect(page.locator('#sf-tab-dm_notes'), 'the notes are opened').toHaveAttribute('aria-selected', 'true');
  await expect(saved(page), 'the page stands').toBeVisible();
  await expect(page.locator('#sf-panel-dm_notes textarea').first()).toHaveValue('Half a thought');
});

// ── THE CONFIGURED CLIENT, its account and its library answered here: the promised save and the server's own refusal stand on no other road ──
const OWNER = '00000000-0000-4000-8000-0000000000aa';
const EMAIL = 'maker@example.test';
const USER = { id: OWNER, aud: 'authenticated', role: 'authenticated', email: EMAIL, identities: [], user_metadata: {}, app_metadata: {} };
const session = () => { const now = Math.floor(Date.now() / 1000); return { access_token: 'mock', token_type: 'bearer', expires_in: 86400, expires_at: now + 86400, refresh_token: 'mock', user: USER }; };
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*', 'access-control-expose-headers': '*' };

/** The table `settlements` as the client writes and reads it. @param {import('@playwright/test').Page} page */
async function serverWith(page, { full = false } = {}) {
  /** @type {any[]} */ const rows = [];
  const seen = { rows, inserts: 0, lists: 0 };
  await page.route('https://mock.supabase.co/**', async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const said = (body, status = 200) => route.fulfill({ status, headers: CORS, contentType: 'application/json', body: JSON.stringify(body) });
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: CORS });
    if (url.pathname === '/auth/v1/token') return said(session());
    if (url.pathname.startsWith('/auth/v1/user')) return said(USER);
    if (url.pathname === '/rest/v1/profiles') return said({ id: OWNER, tier: 'free', role: 'user', display_name: 'Maker', is_founder: false, email: EMAIL, avatar_url: null, email_notifications: true, model_preference: null, external_name: 'Maker' });
    if (url.pathname === '/rest/v1/settlements' && req.method() === 'POST') {
      seen.inserts += 1;
      if (full) return said({ code: 'P0001', message: 'save limit reached', details: null, hint: null }, 400);
      const day = new Date().toISOString();
      const row = { ...req.postDataJSON(), id: '00000000-0000-4000-8000-0000000000b1', access_state: 'active', is_public: false, visibility: 'public', gallery_tags: [], dossier_edits: [], created_at: day, updated_at: day };
      rows.push(row);
      return said({ id: row.id }, 201);
    }
    if (url.pathname === '/rest/v1/settlements' && req.method() === 'GET') { seen.lists += 1; return said(rows); }
    if (url.pathname.startsWith('/rest/v1/rpc/')) return said(null);
    return said(url.pathname.startsWith('/rest/v1/') ? [] : {});
  });
  return seen;
}

test('refused: a full library keeps the draft, with today\'s sentence', async ({ page }) => {
  await page.setViewportSize(DESK);
  const server = await serverWith(page, { full: true });
  await page.addInitScript((s) => { try { localStorage.setItem('sb-mock-auth-token', JSON.stringify(s)); } catch { /* private mode */ } }, session());
  await page.goto(`${CONFIGURED_URL}/forge`);
  await page.getByRole('button', { name: /^Forge a town/ }).click();
  await expect(page.locator('.lk-dr__verbs--draft').first()).toBeAttached({ timeout: 40_000 });
  await draftSave(page).click();
  await expect(box(page).getByRole('alert'), 'why nothing was saved, under the line').toBeVisible({ timeout: 15_000 });
  await expect(box(page).getByRole('alert')).toContainText(/Library is full/i);
  await expect(draftSave(page), 'the save stands to be pressed again').toBeEnabled();
  await expect(saved(page)).toHaveCount(0);
  await expect(page.getByRole('tab', { name: 'Community', exact: true })).toHaveCount(0);
  expect(server.inserts, 'positive control: the server was asked and refused').toBe(1);
  // the draft is unsaved still: the way back to the form asks first
  await site(page, 'Forge').click();
  await expect(page.getByText('Leave without saving?')).toBeVisible();
});

test('signed out, then saved by the sign-in: the draft stays till then, and the saved page takes its place', async ({ page }) => {
  await page.setViewportSize(DESK);
  const server = await serverWith(page);
  await page.goto(`${CONFIGURED_URL}/forge`);
  await page.getByRole('button', { name: /^Forge a/ }).first().click();
  await expect(page.locator('.lk-dr__verbs--draft').first()).toBeAttached({ timeout: 40_000 });
  const name = (await page.locator('[data-dark-bar]').first().innerText()).trim();
  await draftSave(page).click();
  const form = page.getByRole('dialog');
  await expect(form).toBeVisible({ timeout: 15_000 });
  await expect(saved(page)).toHaveCount(0);
  await form.getByRole('button', { name: 'Sign in', exact: true }).first().click();
  await form.getByLabel('Email', { exact: true }).fill(EMAIL);
  await form.locator('input[type="password"]').first().fill('a-long-password-1');
  await form.getByRole('button', { name: 'Sign in', exact: true }).last().click();
  await expect(saved(page)).toBeVisible({ timeout: 20_000 });
  expect(new URL(page.url()).pathname).toBe('/forge');
  await expect(page.locator('.lk-db__name')).toContainText(name);
  await expect(page.getByRole('tab', { name: 'Community', exact: true })).toBeVisible();
  await expect(act(page, 'Change settlement')).toBeVisible();
  expect(server.inserts, 'saved once').toBe(1);
});

test('on a phone, from the lines under "Actions": they fold, the words read stay, and what a phone does not change is not offered', async ({ page }) => {
  await signedIn(page, 'mock-soc-phone', PHONE);
  await madeDraft(page);
  await openTab(page, 'Systems', 'economics');
  await page.evaluate(() => window.scrollTo({ top: 900, behavior: 'instant' }));
  await page.waitForTimeout(500);
  const before = await place(page);
  // pressed where it is docked: the runner's own press would scroll the page first
  await page.locator('.lk-dr-row__ctl').filter({ visible: true }).evaluate((el) => /** @type {HTMLElement} */ (el).click());
  await savedHere(page);
  await page.waitForTimeout(600);
  expect((await place(page)).page, 'the words read stand where they stood').toBe(before.page);
  await expect(page.locator('.lk-dr-row__more'), 'the lines are folded').not.toHaveAttribute('open', '');
  await page.locator('.lk-dr-row__ctl').filter({ visible: true }).click();
  const lines = page.locator('.lk-dr-row__menu');
  await expect(lines).toBeVisible();
  await expect(lines.getByText(/^Change trade goods$/), 'a phone reads and does not change').toHaveCount(0);
  await expect(page.locator('.lk-db__name input, .lk-db__name button')).toHaveCount(0);
  await openTab(page, 'Community', 'community_sharing');
});
