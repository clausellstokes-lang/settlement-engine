/**
 * THE BOOKMARK'S CURRENT SECTION LINK WEARS THE CHOSEN BLOT AT REST (FIXES 4, unit (BK); the owner's word of about 16:50 UTC on
 * 2026-12-19, "Bookmark has no ink block in it", and the twenty-third chair's ruling of 16:51 UTC, for striking). In the bookmark's
 * section links (`aside.lk-dr .lk-sl-list`), the link of the section the reader is in (`aria-current`) wears the site's chosen black
 * blot at rest, as a chosen tab wears it, its words in the chosen blot's words' ink. While the pointer is on another link of the same
 * list, that link goes black and the current one turns to the grey of a chosen choice; with the pointer on the current one, or off
 * the list, nothing is grey. On a touch screen (no hover) the current one's black shows at rest.
 * The real app through the repository's own browser seam (a free maker by `settlement_mock_auth`), as e2e/bookmarks-one-spot.spec.js
 * reaches a saved page; the Sharing page by its own address (`?share=open`), as e2e/draft-share-line.spec.js opens it.
 */
import { test, expect } from '@playwright/test';

const MOCK_FREE_AUTH = {
  user: { id: 'mock-free-e2e', email: 'wanderer@example.test', user_metadata: {} },
  session: { access_token: 'mock-token' },
  tier: 'free', role: 'user', displayName: 'Wanderer', isFounder: false, needsVerification: false, emailNotifications: true,
};

/** A made draft on Create, saved; returns its id (its saves stay in this context's storage). */
async function savedId(page) {
  await page.addInitScript((auth) => {
    try { localStorage.setItem('settlement_mock_auth', JSON.stringify(auth)); } catch { /* private mode */ }
  }, MOCK_FREE_AUTH);
  await page.goto('/create');
  await page.getByRole('button', { name: /^Forge a town/ }).click();
  await expect(page.locator('aside.lk-dr .lk-dr__verbs--draft')).toHaveCount(1, { timeout: 40_000 });
  await page.locator('aside.lk-dr .lk-dr__verbs--draft .lk-act__press', { hasText: /^Save to Library$/ }).click();
  await expect(page.locator('aside.lk-dr [data-draft-action="save"] .lk-act__press')).toHaveText('Saved to Library', { timeout: 10_000 });
  const id = await page.evaluate(() => String(JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]')[0]?.id ?? ''));
  expect(id, 'positive control: the draft was saved').toBeTruthy();
  return id;
}

/** The current link's patch and words, the house inks they must equal, and another link's patch. */
const read = (page) => page.evaluate(() => {
  const probe = document.createElement('i');
  document.body.append(probe);
  const ink = (v) => { probe.style.color = `var(${v})`; return getComputedStyle(probe).color; };
  const inks = { chosen: ink('--oc-btn-blotchosen'), words: ink('--oc-btn-blotchosenink'), grey: ink('--oc-btn-blotgrey') };
  probe.remove();
  const cur = document.querySelector('aside.lk-dr .lk-sl-list a[aria-current]');
  const before = getComputedStyle(cur, '::before');
  return { inks, words: cur.textContent, patch: before.content === 'none' ? 'none' : before.backgroundColor, ink: getComputedStyle(cur).color, weight: getComputedStyle(cur).fontWeight };
});

for (const where of ['a settlement\'s page', 'the Sharing page']) {
  test(`the current section link wears the chosen blot at rest, grey while another link is pointed at, black under the pointer (${where})`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'mobile-safari', 'the window is set by the case itself');
    test.setTimeout(120_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    const id = await savedId(page);
    await page.goto(`/settlements/${encodeURIComponent(id)}${where === 'the Sharing page' ? '?share=open' : ''}`);
    const list = page.locator('aside.lk-dr .lk-sl-list');
    await expect(list.locator('a[aria-current]')).toHaveCount(1, { timeout: 30_000 });
    await page.waitForTimeout(800);
    await page.mouse.move(720, 890);
    await page.waitForTimeout(400);
    const rest = await read(page);
    expect(rest.patch, `at rest the current link "${rest.words}" wears the chosen black`).toBe(rest.inks.chosen);
    expect(rest.ink, 'its words in the chosen blot\'s words\' ink').toBe(rest.inks.words);
    expect(rest.weight, 'the words do not move: bold as before').toBe('700');
    await list.locator('a:not([aria-current])').last().hover();
    await page.waitForTimeout(400);
    const other = await read(page);
    expect(other.patch, 'the pointer on another link: the current one turns grey').toBe(other.inks.grey);
    await list.locator('a[aria-current]').hover();
    await page.waitForTimeout(400);
    const on = await read(page);
    expect(on.patch, 'the pointer on the current link: black, nothing grey').toBe(on.inks.chosen);
    await page.mouse.move(720, 890);
    await page.waitForTimeout(400);
    expect((await read(page)).patch, 'the pointer off the list: black again').toBe(rest.inks.chosen);
  });
}

test('on a touch screen the current section link\'s black shows at rest', async ({ browser }, testInfo) => {
  test.skip(testInfo.project.name === 'mobile-safari', 'the window is set by the case itself');
  test.setTimeout(120_000);
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, hasTouch: true, isMobile: true });
  const page = await context.newPage();
  expect(await page.evaluate(() => matchMedia('(hover: hover)').matches), 'positive control: no hover on this screen').toBe(false);
  const id = await savedId(page);
  await page.goto(`/settlements/${encodeURIComponent(id)}`);
  const list = page.locator('aside.lk-dr .lk-sl-list');
  await expect(list.locator('a[aria-current]')).toHaveCount(1, { timeout: 30_000 });
  await expect(list, 'positive control: the desk list stands').toBeVisible();
  await page.waitForTimeout(800);
  const rest = await read(page);
  expect(rest.patch, `the current link "${rest.words}" wears the chosen black at rest`).toBe(rest.inks.chosen);
  expect(rest.ink, 'its words in the chosen blot\'s words\' ink').toBe(rest.inks.words);
  await context.close();
});
