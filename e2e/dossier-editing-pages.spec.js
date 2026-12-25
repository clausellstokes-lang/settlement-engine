/**
 * e2e/dossier-editing-pages.spec.js: THE PAGES THAT EDIT, ADD AND CHANGE, INSIDE THE DOSSIER, KEEP THE LAWS OF EVERY PAGE (the owner's words of
 * 2026-12-25: "the bottom of the paper should only be as low as the text and adjust for that"; "I did not want extra multiple columns").
 *
 * On the maker's own saved village, each kind of page opened as a person opens it, by its quill or by its line in "Actions":
 *  (1) THE FOOT: the paper ends its usual room below the last word, never lower, on a short page as on a long one, and the painting stands
 *      under it; read beside the pages one reads, the short ones among them, and a shared page's.
 *  (2) THE COLUMNS: the names to press stand in no more columns than before that day: the kinds of a tie and of a conflict three at a desk and
 *      two on a tablet, also while a column of names stands beside them; the "Change" pages as many as they had.
 *  (3) "ACTIONS" on such a page under 1280 px: its lines open right under the word, which stays where it was pressed, at the head and after a scroll.
 *  (4) THE LINK TO THE COMMENTS in a shared page's bar: the index of pages comes to stand under the row of "Actions", no line of it covered.
 *  (5) A PRESSED NAME brings its card to the window's head clear of the header and of the row.
 * What such a page's lines do across the paper is e2e/dossier-uses-the-screen.spec.js's.
 */
import { test, expect } from '@playwright/test';
import { makeSettlement, prepare, settle } from './support/pageProof.js';
import { paperEnd } from './support/paperEnd.js';
import { CONFIGURED_URL } from '../playwright.config.js';

test.skip(({ browserName, isMobile }) => browserName !== 'chromium' || isMobile, 'Measured in Chromium; the windows are set by the case itself');

/** [the group, the page, the quill's name or the line in "Actions", its columns of names at 1024, 1440 and 2560 (0: it has none)] */
const PAGES = [
  { group: 'Summary', tab: 'Overview', quill: /^Edit the arrival scene/ },
  { group: 'Systems', tab: 'Power', quill: /^Edit / },
  { group: 'World', tab: 'NPCs', quill: /^Edit / },
  { group: 'World', tab: 'Rumours', quill: /^Edit / },
  { group: 'Systems', tab: 'Power', quill: /^Edit .* against /, name: 'a conflict', columns: { 768: 2, 1024: 3, 1440: 3, 2560: 3 } },
  { group: 'World', tab: 'Relationships', quill: /^Edit (?!.* against ).* and /, name: 'a tie', columns: { 768: 2, 1024: 3, 1440: 3, 2560: 3 } },
  { group: 'Summary', tab: 'Overview', act: 'Change settlement', columns: { 1024: 3, 1440: 4, 2560: 5 } },
  { group: 'Summary', tab: 'Crisis', act: 'Change crises', columns: { 1024: 3, 1440: 4, 2560: 5 } },
  { group: 'Systems', tab: 'Resources', act: 'Change resources', columns: { 1024: 3, 1440: 4, 2560: 5 } },
  { group: 'World', tab: 'NPCs', act: 'Add NPC' },
  { group: 'World', tab: 'Rumours', act: 'Add rumour' },
];
const nameOf = (p) => p.name ?? p.act ?? `the quill on ${p.tab}`;

let town;
test.beforeAll(async () => { town = await makeSettlement(process.cwd()); });

async function open(page, width, height = 900) {
  await page.setViewportSize({ width, height });
  await prepare(page, { id: 'edit', path: '/settlements/proof-save-1', who: 'free', seed: ['save'], server: 'e2e' }, town, 'edit');
  await page.goto('/settlements/proof-save-1');
  await expect(page.getByRole('searchbox', { name: 'Search this dossier' })).toBeVisible({ timeout: 60_000 });
}
async function toTab(page, group, tab) {
  await page.getByRole('tab', { name: group, exact: true }).click();
  await page.getByRole('tab', { name: tab, exact: true }).click();
  await page.waitForFunction((asked) => {
    const panel = [...document.querySelectorAll('[role="tabpanel"][id^="sf-panel-"]')].find((p) => p.getBoundingClientRect().height > 0);
    const at = panel && document.getElementById(panel.getAttribute('aria-labelledby'));
    return !!at && at.textContent.trim() === asked && !document.querySelector('.lk-dossier-card [aria-busy="true"]') && panel.innerText.length > 10;
  }, tab, { timeout: 20_000 });
  await settle(page);
}
/** "Actions" of the row beside the search, where no bookmark stands ("Jump to" stands left of it since 2026-12-25). */
const ACTIONS = '.lk-dr-row__more[data-part="actions"] > .lk-dr-row__ctl';
const LINES = '.lk-dr-row__menu[aria-label="Actions"]';
/** The page opened as a person opens it. */
async function openPage(page, p) {
  await toTab(page, p.group, p.tab);
  if (p.quill) await page.locator('[role="tabpanel"]').getByRole('button', { name: p.quill }).first().click();
  else {
    if (!await page.locator('aside.lk-dr').isVisible()) await page.locator(ACTIONS).click();
    await page.locator('.lk-act__press:visible', { hasText: p.act }).first().click();
  }
  await expect(page.locator('.ek-page__heading')).toBeVisible();
  await page.waitForTimeout(600); // the page's rise
  await settle(page);
}
/**
 * From the last word, field or press of the page to the foot of its paper, in the page's own letters (rem). `held`: a page shorter than the window, whose
 * paper is held so long that the picture shows as tall under it as over it (the owner's newest order; siteWash.css, EQUAL ROOM; e2e/paper-ends-with-its-text.spec.js holds it).
 */
const foot = async (page) => ({ held: (await page.evaluate(paperEnd)).held, ...await page.evaluate(() => {
  const card = document.querySelector('.lk-dossier-card'); const column = card.querySelector('.lk-sl-column'); let last = 0;
  const walk = document.createTreeWalker(column, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    if (!n.data.trim() || getComputedStyle(n.parentElement).visibility === 'hidden') continue;
    const run = document.createRange(); run.selectNodeContents(n);
    for (const r of run.getClientRects()) if (r.width > 1) last = Math.max(last, r.bottom);
  }
  for (const el of column.querySelectorAll('input, textarea, button, img, .ek-field__words')) { const r = el.getBoundingClientRect(); if (r.width > 1) last = Math.max(last, r.bottom); }
  return { room: (card.getBoundingClientRect().bottom - last) / parseFloat(getComputedStyle(document.documentElement).fontSize), tall: card.getBoundingClientRect().height, words: column.innerText.trim().length };
}) });
const MOST = 3.6; // rem: the page's own room under its last line, and the room of that line's own part
const columnsOf = (page) => page.evaluate(() => Math.max(0, ...[...document.querySelectorAll('.ek-page .tp-names')].map((g) => getComputedStyle(g).gridTemplateColumns.split(' ').filter((c) => parseFloat(c) > 1).length)));

for (const width of [1024, 1440, 2560]) {
  for (const half of [0, 1]) {
    test(`at ${width}, part ${half + 1}: each editing page's paper ends with its last line, and its names stand in no extra column`, async ({ page }) => {
      test.setTimeout(240_000);
      await open(page, width);
      for (const p of PAGES.filter((_, i) => i % 2 === half)) {
        await openPage(page, p);
        const at = await foot(page);
        expect(at.words, `${nameOf(p)}: control, the page is drawn`).toBeGreaterThan(20);
        if (!at.held) expect.soft(at.room, `${nameOf(p)}: the paper runs on below the last line`).toBeLessThanOrEqual(MOST);
        expect.soft(at.room, `${nameOf(p)}: the last line has its room`).toBeGreaterThan(1.5);
        if (p.columns) expect.soft(await columnsOf(page), `${nameOf(p)}: columns of names`).toBe(p.columns[width]);
        if (/tie|conflict/.test(nameOf(p))) {
          await page.locator('.ek-field__words').first().click();
          await page.keyboard.press('Control+End');
          await page.keyboard.type(' #a');
          await expect(page.locator('[data-ek-found]')).toBeVisible();
          expect.soft(await columnsOf(page), `${nameOf(p)}: columns while names stand beside them`).toBe(p.columns[width]);
        }
        // the next page from a fresh dossier, so that nothing is carried over
        await page.evaluate(() => sessionStorage.removeItem('__proof_init'));
        await page.goto('about:blank');
        await page.goto('/settlements/proof-save-1');
        await expect(page.getByRole('searchbox', { name: 'Search this dossier' })).toBeVisible({ timeout: 60_000 });
      }
    });
  }
}

test('on a tablet the kinds of a tie and of a conflict stand in two columns', async ({ page }) => {
  test.setTimeout(120_000);
  for (const p of PAGES.filter((q) => /tie|conflict/.test(nameOf(q)))) {
    await open(page, 768, 1024);
    await openPage(page, p);
    expect(await columnsOf(page), nameOf(p)).toBe(2);
    await page.goto('about:blank');
  }
});

for (const width of [390, 1024, 1440, 2560]) {
  test(`at ${width} the pages one reads end so too, the short ones among them`, async ({ page }) => {
    test.setTimeout(120_000);
    await open(page, width);
    for (const [group, tab] of [['Summary', 'Overview'], ['Summary', 'Crisis'], ['World', 'Rumours'], ['Community', 'Comments']]) {
      await toTab(page, group, tab);
      const at = await foot(page);
      if (!at.held) expect.soft(at.room, `${tab}: the paper runs on below the last line`).toBeLessThanOrEqual(MOST);
    }
  });
}

test('at 1024 "Actions" of an editing page opens its lines right under the word, which stays where it was pressed', async ({ page }) => {
  test.setTimeout(150_000);
  await open(page, 1024, 768);
  await openPage(page, PAGES.find((p) => p.act === 'Change resources'));
  const word = page.locator(ACTIONS); const lines = page.locator(LINES);
  const at = () => page.evaluate(([actions, list]) => { const r = (q) => document.querySelector(q)?.getBoundingClientRect(); return { word: r(actions).top, foot: r(actions).bottom, lines: r(list)?.top, heading: r('.ek-page__heading').top, y: scrollY }; }, [ACTIONS, LINES]);
  await page.evaluate(() => window.scrollTo(0, 0));
  await settle(page);
  // at the head
  const rest = await at();
  await word.click();
  await expect(lines).toBeVisible();
  const open1 = await at();
  expect(Math.abs(open1.word - rest.word), 'the word stays under the hand').toBeLessThanOrEqual(1);
  expect(Math.abs(open1.heading - rest.heading), 'the heading stays').toBeLessThanOrEqual(1);
  expect(open1.lines - open1.foot, 'its lines right under it').toBeLessThanOrEqual(24);
  expect(open1.lines, 'and not over it').toBeGreaterThanOrEqual(open1.foot - 12);
  await expect(lines.locator('.lk-act__press').first()).toBeInViewport();
  await word.click();
  await expect(lines).toBeHidden();
  expect(Math.abs((await at()).word - rest.word), 'folded, the word where it was').toBeLessThanOrEqual(1);
  // after a scroll
  await page.evaluate(() => window.scrollTo(0, 700));
  await page.waitForTimeout(300);
  const deep = await at();
  expect(deep.heading, 'control: the heading has left the window').toBeLessThan(0);
  await word.click();
  await expect(lines).toBeVisible();
  const open2 = await at();
  expect(Math.abs(open2.word - deep.word), 'after a scroll the word stays under the hand').toBeLessThanOrEqual(1);
  expect(open2.lines - open2.foot, 'its lines right under it').toBeLessThanOrEqual(24);
  await expect(lines.locator('.lk-act__press').first()).toBeInViewport();
  await word.click();
  await expect(lines).toBeHidden();
  const back = await at();
  expect([Math.abs(back.word - deep.word) <= 1, Math.abs(back.y - deep.y) <= 1], 'folded, the reader is back').toEqual([true, true]);
});

for (const width of [390, 1024, 1440]) {
  test(`at ${width} a pressed name brings its card clear of what docks at the window's head`, async ({ page }) => {
    test.setTimeout(150_000);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const [kind, tab] of [['institution', 'Institutions'], ['faction', 'Power']]) {
      await open(page, width);
      await toTab(page, 'World', 'NPCs');
      await page.locator(`[role="tabpanel"] [role="link"][data-entity-type="${kind}"]:visible`).last().click();
      await expect(page.getByRole('tab', { name: tab, exact: true })).toHaveAttribute('aria-selected', 'true');
      const card = page.locator('[data-lands]').last();
      await expect(card).toBeVisible({ timeout: 15_000 });
      // until the page has come to rest: the way there is a glide
      await page.evaluate(async () => { for (let last = -1, still = 0; still < 6;) { await new Promise((r) => { setTimeout(r, 100); }); still = scrollY === last ? still + 1 : 0; last = scrollY; } });
      const at = await card.evaluate((el) => {
        const row = document.querySelector('.lk-sl-jump')?.getBoundingClientRect(); const head = document.querySelector('header').getBoundingClientRect().bottom;
        return { card: el.getBoundingClientRect().top, clear: Math.max(head, row && row.height ? row.bottom : 0), end: scrollY + innerHeight >= document.documentElement.scrollHeight - 2 };
      });
      expect.soft(at.card, `${tab}: its head is not behind the header or the row`).toBeGreaterThanOrEqual(at.clear - 1);
      if (!at.end) expect.soft(at.card - at.clear, `${tab}: and it stands at the window's head`).toBeLessThanOrEqual(120);
      await page.goto('about:blank');
    }
  });
}

test.describe('a shared page', () => {
  test.use({ baseURL: CONFIGURED_URL });
  for (const width of [390, 1024]) {
    test(`at ${width} the bar's link to the comments leaves the index of pages in sight, under "Actions"`, async ({ page }) => {
      test.setTimeout(120_000);
      await page.setViewportSize({ width, height: 844 });
      await prepare(page, { id: 'shared', path: '/gallery/dunham', seed: [], server: 'configured' }, town, 'shared');
      await page.goto('/gallery/dunham');
      const link = page.locator('[data-dark-bar]').getByText(/comments?$/);
      await expect(link).toBeVisible({ timeout: 60_000 });
      await settle(page);
      // enough page under it to bring the index to the window's top
      await page.addStyleTag({ content: '.lk-sl-column { min-height: 1600px; }' });
      await link.click();
      await expect(page.getByRole('tab', { name: 'Community', exact: true })).toHaveAttribute('aria-selected', 'true');
      await settle(page);
      await expect.poll(() => page.evaluate(() => scrollY), 'control: the page went to the index').toBeGreaterThan(40);
      const at = await page.evaluate(() => { const r = (q) => document.querySelector(q).getBoundingClientRect(); return { row: r('.lk-sl-jump').bottom, group: r('.lk-tabs__groups').top, chosen: r('.lk-tabs__sub.is-on').bottom, tall: innerHeight }; });
      expect(at.group, 'the first row of tabs under the row, never behind it').toBeGreaterThanOrEqual(at.row - 1);
      expect(at.group - at.row, 'and close to it').toBeLessThanOrEqual(24);
      expect(at.chosen).toBeLessThan(at.tall);
    });
  }
  test('at 390 a shared page is no longer than what stands on it asks', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await prepare(page, { id: 'short', path: '/gallery/dunham', seed: [], server: 'configured' }, town, 'short');
    await page.goto('/gallery/dunham');
    await page.getByRole('tab', { name: 'Community', exact: true }).click({ timeout: 60_000 });
    await expect(page.getByText('No comments yet.')).toBeVisible();
    await settle(page);
    const { main, floor } = await page.evaluate(() => { const m = document.querySelector('main'); return { main: m.getBoundingClientRect().height, floor: parseFloat(getComputedStyle(m).minHeight) }; });
    expect(main, 'a short page is held to the window by main alone').toBeLessThanOrEqual(floor + 1);
  });
});
