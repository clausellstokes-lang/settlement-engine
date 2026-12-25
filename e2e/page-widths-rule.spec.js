/**
 * e2e/page-widths-rule.spec.js: ONE RULE FOR NARROW AND WIDE, HELD ON THE SITE (CURES AFTER 12, unit C4 part two; the owner's words of
 * about 04:10 UTC on 2026-12-19: "I would ask that you set consistent rules on what pages get narrow layout/format vs wide"; the
 * twenty-third chair's rule, Z-14 point 5, written in src/config/pageBackgrounds.js beside WASH_WIDTHS).
 *
 * At 1,440 by 900, every page the rule lists:
 * - a NARROW page (one that is read) stands on the reading sheet: `data-sheet="reading"`, its sheet's box inside 385 to 1055 (the
 *   grammar's 387 to 1053, a form's own narrower box inside it allowed), and its words inside 435 to 1005 (the column 443 to 997,
 *   eight pixels either side);
 * - a WIDE page (one worked on or looked across) stands on the working sheet, FILLED: `data-sheet="working"`, its sheet's box 198 to
 *   1242 (the grammar's 200 to 1240, two pixels either side), its words from no later than 256 and reaching at least 1144 on the
 *   right (the content's edge 1192 less 48, about one grid gap).
 * THE WORDS' REACH is the left and right of every line of text in `main` outside the header, the footer and hidden parts, the
 * outermost fiftieth each side left out (the measure of C4 part one, tools/cures11Widths.measure.mjs). A signed-in page by the
 * site's mock sign-in; the Gallery by the configured server with its backend answered from fixed data (e2e/support/pageProof.js).
 * The DM screen with no settlement open is not reached by any address (src/lib/routes.js sends /screen to the Library) and is
 * left out.
 */
import { test, expect } from '@playwright/test';
import { AUTH, stubGalleryBackend } from './support/pageProof.js';

const NARROW = ['/terms', '/privacy', '/refunds', '/about/what-this-is', '/about/guide', '/roadmap', '/first-hundred', '/founders',
  '/verify-email', '/dossier-success', '/no-such-page-here'];
const WIDE = [['/create'], ['/create?mode=basic'], ['/create?mode=advanced'], ['/settlements', AUTH.paid], ['/pricing'],
  ['/account', AUTH.paid], ['/compendium'],
  // RE-AIMED (the owner, 2026-12-25): the Compendium's sections and entries stand on the wide sheet, their text over its full length.
  ['/compendium/institutions'], ['/compendium/economy'], ['/compendium/tier-thorp']];
// RE-AIMED: the Compendium's front page prints a tile's name alone under its picture, its count gone (row 1252, 1a3e442201), and a name is not as wide as
// its tile: its tiles' pictures are read with its words.
const TILED = ['/compendium'];
const WIDE_GALLERY = ['/gallery', '/gallery/tier/village'];

/** In the page: the sheet's name and box, and the words' reach. */
function measure(tiles) {
  const main = document.querySelector('main') || document.body;
  const se = document.querySelector('[data-sheet]');
  const k = se ? (se.querySelector('.sg-sheet') || se) : null;
  const box = k ? k.getBoundingClientRect() : null;
  const L = []; const R = [];
  const w = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  let n;
  while ((n = w.nextNode())) {
    if (!n.textContent.trim()) continue;
    const el = n.parentElement;
    if (!el || el.closest('header,footer,nav[aria-label="Main"],[aria-hidden="true"]')) continue;
    range.selectNodeContents(n);
    for (const rc of range.getClientRects()) { if (rc.width < 1 || rc.height < 1) continue; L.push(rc.left); R.push(rc.right); }
  }
  // a page of tiles (`tiles`): a tile reaches as far as its picture, its name under it as far as its letters
  if (tiles) for (const p of main.querySelectorAll('a > img')) { const rc = p.getBoundingClientRect(); if (rc.width > 1) { L.push(rc.left); R.push(rc.right); } }
  L.sort((a, b) => a - b); R.sort((a, b) => a - b);
  const q = (arr, f) => (arr.length ? Math.round(arr[Math.min(arr.length - 1, Math.floor(arr.length * f))]) : null);
  return { sheet: se ? se.getAttribute('data-sheet') : null, box: box ? [Math.round(box.left), Math.round(box.right)] : null,
    words: [q(L, 0.02), q(R, 0.98)], lines: L.length };
}

async function read(page, path, auth, tiles = false) {
  if (auth) {
    await page.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* none */ } }, auth);
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(path);
  await page.waitForFunction(() => !document.querySelector('[data-sf-route-loading]'), null, { timeout: 60_000 }).catch(() => {});
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1500);
  return page.evaluate(measure, tiles);
}

const narrowFault = (path, m) => {
  if (m.sheet !== 'reading') return `${path}: sheet ${m.sheet}, not the reading sheet`;
  if (!m.box || m.box[0] < 385 || m.box[1] > 1055) return `${path}: box ${m.box} outside 385 to 1055`;
  if (!m.lines || m.words[0] < 435 || m.words[1] > 1005) return `${path}: words ${m.words} outside 435 to 1005`;
  return null;
};
const wideFault = (path, m) => {
  if (m.sheet !== 'working') return `${path}: sheet ${m.sheet}, not the working sheet`;
  if (!m.box || Math.abs(m.box[0] - 200) > 2 || Math.abs(m.box[1] - 1240) > 2) return `${path}: box ${m.box}, not 200 to 1240`;
  if (!m.lines || m.words[0] > 256 || m.words[1] < 1144) return `${path}: words ${m.words} do not fill 256 to 1144`;
  return null;
};

test.describe('ONE RULE FOR NARROW AND WIDE, at 1,440', () => {
  test.beforeEach(({ page: _page }, testInfo) => { test.skip(testInfo.project.name === 'mobile-safari', 'the width is set by the case'); });

  test('every narrow page stands on the reading sheet, its words in its column', async ({ page }) => {
    test.setTimeout(300_000);
    const faults = [];
    for (const path of NARROW) { const f = narrowFault(path, await read(page, path)); if (f) faults.push(f); }
    expect(faults).toEqual([]);
  });

  for (const [path, auth] of WIDE) {
    test(`a wide page fills its working sheet: ${path}${auth ? ' (signed in)' : ''}`, async ({ browser }) => {
      test.setTimeout(120_000);
      const ctx = await browser.newContext();
      const page = await ctx.newPage();
      const m = await read(page, path, auth, TILED.includes(path));
      await ctx.close();
      expect(wideFault(path, m)).toBeNull();
    });
  }
});

test.describe('ONE RULE FOR NARROW AND WIDE: the Gallery, with tiles', () => {
  test.use({ baseURL: 'http://localhost:5174' });
  test.beforeEach(({ page: _page }, testInfo) => { test.skip(testInfo.project.name === 'mobile-safari', 'the width is set by the case'); });
  for (const path of WIDE_GALLERY) {
    test(`a wide page fills its working sheet: ${path}`, async ({ page }) => {
      test.setTimeout(120_000);
      await stubGalleryBackend(page, {});
      expect(wideFault(path, await read(page, path))).toBeNull();
    });
  }
});
