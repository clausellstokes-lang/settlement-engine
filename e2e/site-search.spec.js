/**
 * e2e/site-search.spec.js: ONE SEARCH FOR THE WHOLE WEBSITE (the owner, 2026-12-25), held in the browser: the footer's link, typing,
 * the arrows, Enter, Escape, Back, a reload, nothing found, a reader's two saved settlements, the way to the Gallery, a phone; a key
 * press answered within a tenth of a second; and, on the build that has a server to talk to, THAT NO REQUEST HOLDS A TYPED WORD.
 */
import { test, expect } from '@playwright/test';
import { CONFIGURED_URL } from '../playwright.config.js';
import { AUTH, MOCK_HOST } from './support/pageProof.js';

const field = (page) => page.locator('#sp-field');
const names = (page) => page.locator('#sp-results .sp-name');
const address = (page) => page.evaluate(() => window.location.pathname + window.location.search + window.location.hash);

/** Open the page ready to type in. */
async function open(page, path = '/search') {
  await page.goto(path);
  await expect(field(page)).toBeVisible({ timeout: 60_000 });
}

test.beforeEach(async ({ page }, info) => {
  test.skip(info.project.name === 'mobile-safari', 'the phone is drawn here by its own width');
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 1440, height: 900 });
});

test('the footer leads to it from any page, the field is ready to type in, and the pages are listed before a word is typed', async ({ page }) => {
  await page.goto('/terms');
  await page.getByRole('navigation', { name: 'Footer' }).getByRole('link', { name: 'Search', exact: true }).click();
  await expect(field(page)).toBeFocused({ timeout: 60_000 });
  expect(await address(page)).toBe('/search');
  await expect(page).toHaveTitle('Search · SettlementForge');
  for (const name of ['Forge', 'Library', 'Realm', 'Compendium', 'Gallery', 'About', 'Guide', 'Pricing', 'Roadmap', 'Support', 'Sign in']) {
    await expect(names(page).getByText(name, { exact: true }).first(), name).toBeVisible();
  }
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
});

test('type, walk with the arrows, open with Enter, come Back, reload, empty with Escape', async ({ page }) => {
  await open(page);
  await page.keyboard.type('r');
  await expect(page.locator('#sp-results h2').first()).toHaveText('Pages'); // one letter is not asked yet: the pages stand
  await expect(names(page).getByText('Forge', { exact: true })).toBeVisible();
  await page.keyboard.type('efund');
  await expect(names(page).getByText('Refunds and cancellation')).toBeVisible();
  await expect(page.locator('#sp-results mark').first()).toHaveText(/refund/i);
  await expect(page.locator('[role="status"].sr-only').filter({ hasText: /\d+ results/ })).toHaveCount(1);
  await expect.poll(() => address(page)).toBe('/search#q=refund');

  // Down from the field to the first result, on to the next, up again to the field.
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('a.sp-place').first()).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('a.sp-place').nth(1)).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('ArrowUp');
  await expect(field(page)).toBeFocused();

  // The first one opens its own section, clear of the header (since 2026-12-25 the section itself stands first, its page after it).
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  const section = page.locator('#terms-refunds');
  await expect(section).toBeInViewport({ timeout: 60_000 });
  expect(await address(page)).toBe('/terms#terms-refunds');

  await page.goBack();
  await expect(field(page)).toHaveValue('refund', { timeout: 60_000 });
  await expect(names(page).getByText('Refunds and cancellation')).toBeVisible();
  await page.reload();
  await expect(field(page)).toHaveValue('refund', { timeout: 60_000 });
  await expect(names(page).getByText('Refunds and cancellation')).toBeVisible();

  await expect(field(page)).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(field(page)).toHaveValue('');
  await expect(names(page).getByText('Forge', { exact: true })).toBeVisible();
  await expect.poll(() => address(page)).toBe('/search');

  // Enter in the field opens the first.
  await page.keyboard.type('pricing');
  await expect(names(page).first()).toHaveText('Pricing');
  await page.keyboard.press('Enter');
  await expect.poll(() => address(page)).toBe('/pricing');
});

test('a result opens at the very part: a row of the Guide, an entry of the Compendium, an institution, an entry of the Roadmap', async ({ page }) => {
  for (const [typed, name, at, id] of [
    ['delete my account', 'Delete your account', '/about/guide#delete-your-account', '#delete-your-account'],
    ['take back a change', 'Take back a change', '/about/guide#take-back-a-change', '#take-back-a-change'],
    ['starvation', 'Famine', '/compendium/stress-famine', null],
    ['alehouse', 'Alehouse', '/compendium/institutions#inst-alehouse', '#inst-alehouse'],
    ['surveyor', 'Ask the Surveyor', '/roadmap#the-interpreter', '#the-interpreter'],
  ]) {
    await open(page);
    await field(page).fill(typed);
    await names(page).getByText(name, { exact: true }).first().click();
    await expect.poll(() => address(page), { timeout: 30_000 }).toBe(at);
    if (!id) { await expect(page.getByText(name, { exact: true }).first()).toBeVisible({ timeout: 60_000 }); continue; }
    await expect(page.locator(id)).toBeInViewport({ timeout: 60_000 });
    const top = await page.locator(id).evaluate((el) => el.getBoundingClientRect().top);
    expect(top, `${at} stands clear of the header`).toBeGreaterThan(40);
  }
});

test('"Show all" says how many and opens the rest; what waits behind a closed door wears the mark', async ({ page }) => {
  await open(page, '/search#q=magic');
  const group = page.locator('section[aria-labelledby="sp-compendium"]');
  await expect(group.locator('.sp-place')).toHaveCount(5, { timeout: 60_000 });
  const all = group.getByRole('button', { name: /^Show all \d+/ });
  const count = Number((await all.innerText()).match(/\d+/)[0]);
  expect(count).toBeGreaterThan(5);
  await all.click();
  await expect(group.locator('.sp-place')).toHaveCount(count);
  await field(page).fill('realm');
  await expect(page.locator('.sp-place', { hasText: 'Realm' }).first().locator('[data-under-development-mark]')).toHaveText('Under development');
  // The footer's own link, pressed here, begins anew.
  await expect.poll(() => address(page)).toBe('/search#q=realm');
  await page.getByRole('navigation', { name: 'Footer' }).getByRole('link', { name: 'Search', exact: true }).click();
  await expect(field(page)).toHaveValue('');
});

test('nothing found says so in one sentence and offers Support; the Gallery takes the words with it', async ({ page }) => {
  await open(page);
  await field(page).fill('zzzzqq');
  await expect(page.locator('.sp-none')).toHaveText('Nothing here matches “zzzzqq”. Ask Support');
  await expect(page.locator('[role="status"].sr-only').filter({ hasText: 'No results' })).toHaveCount(1);
  await page.getByRole('link', { name: 'Search the Gallery for “zzzzqq”' }).click();
  await expect(page.locator('#gallery-search')).toHaveValue('zzzzqq', { timeout: 60_000 });
  await expect.poll(() => address(page)).toBe('/gallery'); // read once (2026-12-25)
  await page.goBack();
  await page.getByRole('link', { name: 'Ask Support' }).click();
  await expect.poll(() => address(page)).toBe('/feedback');
});

test('signed in, a reader finds their own two settlements by name, and nothing that stands inside them', async ({ page }) => {
  await page.addInitScript((auth) => {
    const save = (id, name, npc) => ({ id, name, tier: 'village', timestamp: '2026-12-01T12:00:00Z',
      settlement: { id, name, tier: 'village', npcs: [{ id: `${id}-n`, name: npc }] }, campaignState: { phase: 'draft', eventLog: [], locks: {} } });
    try {
      localStorage.setItem('settlement_mock_auth', JSON.stringify(auth));
      localStorage.setItem('dnd_settlement_saves', JSON.stringify([save('own-1', 'Björnholt', 'Zenobia Quillfeather'), save('own-2', 'Björnmere', 'Odo Thistlewick')]));
    } catch { /* private mode */ }
  }, AUTH.free);
  await open(page);
  await field(page).fill('bjorn');
  const own = page.locator('section[aria-labelledby="sp-settlements"]');
  await expect(own.locator('.sp-name')).toHaveText(['Björnholt', 'Björnmere'], { timeout: 30_000 });
  await expect(own.locator('.sp-where').first()).toHaveText('Library');
  await field(page).fill('Zenobia');
  await expect(page.locator('.sp-none')).toBeVisible();
  await field(page).fill('Quillfeather'); // two words the site knows, a quill and a feather: they may find a scribe, and no settlement of the reader's
  await expect(own).toHaveCount(0);
  await field(page).fill('bjornm');
  await page.keyboard.press('Enter');
  await expect.poll(() => address(page)).toBe('/settlements/own-2');
});

test('the field is ready on every arrival: Back from a result, and "Search" pressed again; "Show all" hands the focus on', async ({ page }) => {
  await open(page, '/search#q=magic');
  const group = page.locator('section[aria-labelledby="sp-compendium"]');
  const all = group.getByRole('button', { name: /^Show all \d+/ });
  await all.click();
  await expect(group.locator('.sp-place').nth(5)).toBeFocused();
  await group.locator('.sp-place').first().click();
  await expect(field(page)).toHaveCount(0, { timeout: 60_000 });
  await page.waitForTimeout(500);
  await page.goBack();
  await expect(field(page)).toBeFocused({ timeout: 60_000 });
  const again = page.getByRole('navigation', { name: 'Footer' }).getByRole('link', { name: 'Search', exact: true });
  await again.click();
  await expect(field(page)).toBeFocused();
  await expect(field(page)).toHaveValue('');
  await again.click(); // the address does not move this time
  await expect(field(page)).toBeFocused();
  await expect(field(page)).toHaveAttribute('maxlength', '100');
});

test('the words handed to the Gallery are read once: a reload brings none back', async ({ page }) => {
  await page.goto('/gallery#q=mossy');
  await expect(page.locator('#gallery-search')).toHaveValue('mossy', { timeout: 60_000 });
  await expect.poll(() => address(page)).toBe('/gallery');
  await page.reload();
  await expect(page.locator('#gallery-search')).toHaveValue('', { timeout: 60_000 });
});

test('a part of the Account is kept through the sign-in', async ({ page }) => {
  await page.goto('/account?section=security');
  await expect.poll(() => address(page), { timeout: 60_000 }).toContain(`next=${encodeURIComponent('/account?section=security')}`);
});

test('on a phone the field is ready on arrival, and a step back opens no keyboard', async ({ browser, baseURL }) => {
  const phone = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await phone.newPage();
  await open(page, '/search#q=refund');
  await expect(field(page)).toBeFocused({ timeout: 60_000 });
  await names(page).getByText('Refunds and cancellation').tap();
  await expect(field(page)).toHaveCount(0, { timeout: 60_000 });
  await page.goBack();
  await expect(field(page)).toHaveValue('refund', { timeout: 60_000 });
  await page.waitForTimeout(600);
  await expect(field(page)).not.toBeFocused();
  await phone.close();
});

test('a sample settlement is found and its row visits it, by a press or by Enter; Back returns to the words', async ({ page }) => {
  await open(page);
  await field(page).fill('Cnocby');
  const row = page.locator('button.sp-place').first();
  await expect(row).toContainText('Visit Cnocby', { timeout: 30_000 });
  await expect(row).toContainText('Forge');
  await page.keyboard.press('ArrowDown');
  await expect(row).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(field(page)).toBeFocused();
  await page.keyboard.press('Enter');
  await expect.poll(() => address(page), { timeout: 60_000 }).toBe('/forge');
  await expect(page.getByRole('heading', { name: /Cnocby/ }).first()).toBeVisible({ timeout: 60_000 });
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  // SET TO THE NEW TRUTH 2026-12-25 (LEAVING CREATE): Back goes one screen at a time, from the settlement to the forge page and then to where the reader came from
  await page.goBack();
  await expect(page.getByRole('heading', { name: 'Sample settlements' })).toBeVisible({ timeout: 60_000 });
  await page.goBack();
  await expect(field(page)).toHaveValue('Cnocby', { timeout: 60_000 });
});

test('on a phone it is the same page, with room for a finger and nothing past its edge', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, '/search#q=settlement');
  await expect(names(page).first()).toBeVisible();
  const small = await page.locator('#sp-results a, #sp-results button, #sp-field').evaluateAll((all) => all
    .map((el) => [el.textContent.slice(0, 40), Math.round(el.getBoundingClientRect().height)]).filter(([, h]) => h < 44));
  expect(small).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  // empty, the field's temporary text fits whole
  await field(page).fill('');
  const m = await field(page).evaluate((el) => ({ text: el.getAttribute('placeholder'), scroll: el.scrollWidth, client: el.clientWidth }));
  expect(m.scroll, `"${m.text}"`).toBeLessThanOrEqual(m.client);
});

test('a key press shows its results within a tenth of a second', async ({ page }) => {
  await open(page);
  await page.evaluate(() => {
    window.__took = [];
    // From the key's own event to the frame that draws its answer.
    document.addEventListener('input', () => { const at = performance.now(); requestAnimationFrame(() => setTimeout(() => window.__took.push(performance.now() - at), 0)); }, true);
  });
  await page.keyboard.type('settlement', { delay: 120 });
  await expect.poll(() => page.evaluate(() => window.__took.length)).toBe(10);
  const took = (await page.evaluate(() => window.__took)).sort((a, b) => a - b);
  test.info().annotations.push({ type: 'milliseconds a key', description: took.map(Math.round).join(', ') });
  expect(took[Math.floor(took.length / 2)], `the keys took ${took.map(Math.round).join(', ')} ms`).toBeLessThan(100);
});

test.describe('on the build that talks to a server', () => {
  test.use({ baseURL: CONFIGURED_URL });
  test('NO REQUEST HOLDS A TYPED WORD: not its address, not its headers, not its body', async ({ page }) => {
    const WORDS = ['quizzaciously', 'forgot password'];
    const seen = [];
    page.on('request', (r) => { seen.push(`${r.url()}\n${JSON.stringify(r.headers())}\n${r.postData() || ''}`); });
    await page.route(`**://${MOCK_HOST}/**`, (route) => route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, body: '[]' }));
    await open(page);
    const before = seen.length;
    for (const words of WORDS) {
      await field(page).fill('');
      await page.keyboard.type(words, { delay: 25 });
      await expect.poll(() => address(page)).toBe(`/search#q=${encodeURIComponent(words)}`);
      await page.waitForTimeout(400);
    }
    // A result opened, Back, a reload, and the page left: everything the site sends on the way is read.
    await page.keyboard.press('Enter');
    await page.waitForTimeout(1500);
    await page.goBack();
    await expect(field(page)).toHaveValue(WORDS[1], { timeout: 60_000 });
    await page.reload();
    await expect(field(page)).toHaveValue(WORDS[1], { timeout: 60_000 });
    await page.waitForTimeout(6000); // the usage events wait a few seconds before they are sent
    await page.goto('/terms');
    await page.waitForTimeout(500);
    expect(seen.length, 'requests were read').toBeGreaterThan(before + 5);
    expect(seen.filter((r) => r.includes(MOCK_HOST)).length, 'the site did speak to its server').toBeGreaterThan(0);
    const flat = (s) => { let t = s; for (let i = 0; i < 2; i += 1) { try { t = decodeURIComponent(t); } catch { break; } } return t.toLowerCase(); };
    // each word as typed and as far as it was typed: five letters on tell it from the site's own
    const held = ['quizz', 'forgot password', 'forgot%20password', 'forgot+password', '#q='];
    expect(seen.filter((r) => held.some((w) => flat(r).includes(w) || r.toLowerCase().includes(w))).map((r) => r.slice(0, 300))).toEqual([]);
  });
});
