/**
 * e2e/search-ideas.spec.js: EVERY SEARCH FINDS A THING BY ITS NAME, BY ANOTHER WORD AND BY AN IDEA, BEST FIRST (SEARCH IDEAS, the owner's
 * word of 2026-12-25), held in the browser: the page that searches the site, the Compendium and one of its sections, Create's Builder mode,
 * the Library, the Gallery. What only belongs to the words stands after the rest under "Related", at most five of it. And NOTHING TYPED
 * LEAVES THE BROWSER but in the Gallery, whose request holds the words typed, the plain words that go with them, and nothing else.
 */
import { test, expect } from '@playwright/test';
import { CONFIGURED_URL } from '../playwright.config.js';
import { AUTH, MOCK_HOST, stubGalleryBackend } from './support/pageProof.js';

const LONG = { timeout: 60_000 };
const own = (id, name, tier, more = {}) => ({ id, name, tier, timestamp: '2026-12-01T12:00:00Z',
  settlement: { id, name, tier, npcs: [], ...more }, campaignState: { phase: 'draft', eventLog: [], locks: {} } });
const SHELF = [own('own-1', 'Greymoor', 'village', { stress: [{ label: 'Famine' }] }), own('own-2', 'Saltquay', 'town', { config: { tradeRouteAccess: 'port' } }), own('own-3', 'Oakfield', 'city'), own('own-4', 'Elmbrook', 'thorp'), own('own-5', 'Harrowden', 'hamlet')]; // five: the shelf draws its search from the fifth on

/** Signed in, with five settlements in the Library. */
async function signIn(page, auth = AUTH.free) {
  await page.addInitScript(([who, saves]) => {
    if (sessionStorage.getItem('__ideas')) return;
    sessionStorage.setItem('__ideas', '1');
    localStorage.setItem('settlement_mock_auth', JSON.stringify(who));
    localStorage.setItem('dnd_settlement_saves', JSON.stringify(saves));
  }, [auth, SHELF]);
}
/** Every request's address, headers and body, as they were sent. */
function readRequests(page) {
  const seen = [];
  page.on('request', (r) => { seen.push(`${r.url()}\n${JSON.stringify(r.headers())}\n${r.postData() || ''}`); });
  return seen;
}
const flat = (s) => { let t = s; for (let i = 0; i < 2; i += 1) { try { t = decodeURIComponent(t); } catch { break; } } return t.toLowerCase(); };
/** The requests that hold any of these. */
const holding = (seen, words) => seen.filter((r) => words.some((w) => flat(r).includes(w) || r.toLowerCase().includes(w))).map((r) => r.slice(0, 300));

test.beforeEach(async ({ page }, info) => {
  test.skip(info.project.name === 'mobile-safari', 'a phone is drawn here by its own width');
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 1440, height: 900 });
});

test('/search: an idea finds what belongs to it, apart, under "Related", after every direct answer', async ({ page }) => {
  await page.goto('/search');
  await expect(page.locator('#sp-field')).toBeVisible(LONG);
  await page.keyboard.type('heist');
  const related = page.getByRole('list', { name: 'Related' }).first();
  await expect(related).toBeVisible(LONG);
  await expect(page.locator('#sp-results').getByText('Related', { exact: true }).first()).toBeVisible();
  expect(await related.getByRole('listitem').count()).toBeLessThanOrEqual(5);
  await expect(related.getByText(/thieves/i).first()).toBeVisible();
  // a very name: it stands first of all, and Enter opens it
  await page.locator('#sp-field').fill('famine');
  await expect(page.locator('#sp-results .sp-name').first()).toHaveText('Famine');
  // in the page's order no direct answer of a group follows its related ones
  const late = await page.locator('#sp-results section').evaluateAll((all) => all.filter((g) => { const lists = [...g.querySelectorAll('ul, ol')].map((l) => l.getAttribute('aria-label') || document.getElementById(l.getAttribute('aria-labelledby') || '')?.textContent); return lists.slice(0, -1).includes('Related'); }).length);
  expect(late).toBe(0);
});

test('the Compendium: "forger" finds the scribes, in its own field and in its section', async ({ page }) => {
  await page.goto('/compendium');
  await page.locator('input.cx-search').fill('forger');
  await expect(page.locator('.sg').getByText(/scribe/i).first()).toBeVisible(LONG);
  await page.goto('/compendium/institutions');
  await page.locator('input.cx-search').fill('smuggler');
  const rows = page.locator('[data-compendium-filter-root] li[data-filter-entry]:not([data-related] *)');
  await expect(rows.first()).toBeVisible(LONG);
  expect(await rows.count()).toBeLessThan(60);
  await page.locator('input.cx-search').fill('heist');
  await expect(page.locator('[data-compendium-filter-root] [data-related]').getByText('Related', { exact: true })).toBeVisible(LONG);
});

test('Create, Builder mode: a list finds a house by another word, and the count is of the matches alone', async ({ page }) => {
  await signIn(page, AUTH.paid);
  await page.goto('/create');
  await page.getByRole('button', { name: 'Builder mode', exact: true }).click(LONG);
  await page.getByRole('button', { name: 'Advanced', exact: true }).click(LONG);
  const section = page.locator('section[aria-labelledby="cr-constraints"]');
  await section.getByRole('textbox', { name: 'Search this section' }).fill('pub');
  const fold = section.locator('[data-section-id="institutions"]');
  await expect(fold.locator('.sheet-fold-actions')).toHaveText(/^\d+ match(es)?$/, LONG);
  await expect(fold.getByText(/^Alehouse$/).first()).toBeVisible(LONG);
  const n = Number((await fold.locator('.sheet-fold-actions').innerText()).match(/\d+/)[0]);
  expect(await fold.locator('[role="button"][title]:not([data-related] *)').count()).toBe(n);
});

test('the Library: a settlement is found by the crisis it stands under and by an idea, and by nothing unseen', async ({ page }) => {
  await signIn(page);
  await page.goto('/settlements');
  const field = page.getByRole('searchbox').or(page.getByRole('textbox', { name: /search/i })).first();
  await expect(page.getByText('Saltquay', { exact: true }).first()).toBeVisible(LONG);
  await field.fill('starvation');
  await expect(page.getByText('Greymoor', { exact: true }).first()).toBeVisible(LONG);
  await expect(page.getByText('Oakfield', { exact: true })).toHaveCount(0);
  await field.fill('harbour');
  await expect(page.getByText('Saltquay', { exact: true }).first()).toBeVisible(LONG);
  await expect(page.getByText('Greymoor', { exact: true })).toHaveCount(0);
});

test.describe('on the build that talks to a server', () => {
  test.use({ baseURL: CONFIGURED_URL });

  test('the Gallery asks with the words typed, the plain words that go with them, and nothing else', async ({ page }) => {
    await stubGalleryBackend(page, {});
    const asked = [];
    page.on('request', (r) => { if (r.url().includes('/rpc/list_gallery_dossiers')) asked.push(r.postDataJSON()); });
    await page.goto('/gallery');
    await page.locator('#gallery-search').fill('heist');
    await expect.poll(() => asked.at(-1)?.search_query, LONG).toBe('heist');
    // the first question does not wait for the plain words (their table comes late); it is asked again with them
    await expect.poll(() => [...(asked.at(-1)?.filters?.words ?? []), ...(asked.at(-1)?.filters?.related ?? [])].length, LONG).toBeGreaterThan(0);
    const body = asked.at(-1);
    const rest = asked[0];
    expect(Object.keys(body).sort(), 'no field beside those of a list without a search').toEqual(Object.keys(rest).sort());
    const { words = [], related = [], ...filters } = body.filters;
    expect(Object.keys(filters).sort()).toEqual(Object.keys(rest.filters).filter((k) => k !== 'words' && k !== 'related').sort());
    const more = [...words, ...related];
    expect(more.length).toBeGreaterThan(0);
    expect(more.length).toBeLessThanOrEqual(12);
    expect(more.filter((w) => typeof w !== 'string' || w.length > 40 || !/^[\p{Ll}\p{N}' ]+$/u.test(w))).toEqual([]);
  });

  test('NO OTHER SEARCH SENDS A TYPED WORD: not its address, not its headers, not its body', async ({ page }) => {
    const seen = readRequests(page);
    await page.route(`**://${MOCK_HOST}/**`, (route) => route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, body: '[]' }));
    const typed = ['quizzaciously', 'smugglers revenge'];
    for (const [path, find] of [
      ['/search', () => page.locator('#sp-field')],
      ['/compendium', () => page.locator('input.cx-search')],
      ['/compendium/institutions', () => page.locator('input.cx-search')],
      ['/compendium/economy', () => page.locator('input.cx-search')],
    ]) {
      await page.goto(path);
      await expect(find(), path).toBeVisible(LONG);
      for (const words of typed) {
        await find().click();
        await find().fill('');
        await page.keyboard.type(words, { delay: 20 });
        await expect(find()).toHaveValue(words);
        await page.waitForTimeout(400);
      }
    }
    await page.waitForTimeout(6000); // the usage events wait a few seconds before they are sent
    await page.goto('/terms');
    await page.waitForTimeout(500);
    expect(seen.length, 'requests were read').toBeGreaterThan(20);
    expect(holding(seen, ['quizz', 'smugglers revenge', 'smugglers%20revenge', 'smugglers+revenge'])).toEqual([]);
  });
});

test('Create and the Library, signed in, send no typed word either', async ({ page }) => {
  await signIn(page, AUTH.paid);
  const seen = readRequests(page);
  await page.goto('/settlements');
  await expect(page.getByText('Saltquay', { exact: true }).first()).toBeVisible(LONG);
  await page.getByRole('searchbox').or(page.getByRole('textbox', { name: /search/i })).first().click();
  await page.keyboard.type('quizzaciously', { delay: 20 });
  await page.goto('/create');
  await page.getByRole('button', { name: 'Builder mode', exact: true }).click(LONG);
  await page.getByRole('button', { name: 'Advanced', exact: true }).click(LONG);
  await page.locator('section[aria-labelledby="cr-constraints"]').getByRole('textbox', { name: 'Search this section' }).click();
  await page.keyboard.type('quizzaciously', { delay: 20 });
  await page.waitForTimeout(6000);
  expect(seen.length).toBeGreaterThan(20);
  expect(holding(seen, ['quizz'])).toEqual([]);
});
