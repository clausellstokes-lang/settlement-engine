/**
 * e2e/page-widths-rule.spec.js: ONE PAPER FOR EVERY PAGE BUT A SETTLEMENT'S, HELD ON THE SITE (the owner, 2026-12-25: "I want every page to
 * have that wider paper view (with the exception of the dossier which is appropriate for its tasks)"). It ends the rule of 2026-12-19 for
 * narrow and wide pages, which this file held before (CURES AFTER 12, unit C4 part two); the law is in src/styles/siteWash.css, `--frame-max`.
 *
 * At 1,440 by 900, every page the rule lists stands on the one sheet, `data-sheet="working"`, its box 198 to 1242 (200 to 1240, two pixels
 * either side), and its words fill it: from no later than 256 and reaching at least 1144 on the right (the content's edge 1192 less 48, about
 * one grid gap). A page of a few short or centred words (`FEW_WORDS`) is held by its box alone: its words have no second line to run.
 * THE WORDS' REACH is the left and right of every line of text in `main` outside the header, the footer and hidden parts, the
 * outermost fiftieth each side left out (the measure of C4 part one, tools/cures11Widths.measure.mjs). A signed-in page by the
 * site's mock sign-in; the Gallery by the configured server with its backend answered from fixed data (e2e/support/pageProof.js).
 * The DM screen with no settlement open is not reached by any address (src/lib/routes.js sends /screen to the Library) and is
 * left out.
 */
import { test, expect } from '@playwright/test';
import { AUTH, stubGalleryBackend } from './support/pageProof.js';

const READ = ['/terms', '/privacy', '/refunds', '/about/what-this-is', '/about/guide', '/roadmap', '/compendium/institutions', '/compendium/economy', '/compendium/tier-thorp'];
const FEW_WORDS = ['/first-hundred', '/founders', '/verify-email', '/dossier-success', '/no-such-page-here'];
const WIDE = [['/create'], ['/create?mode=basic'], ['/create?mode=advanced'], ['/settlements', AUTH.paid], ['/pricing'],
  ['/account', AUTH.paid], ['/compendium']];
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

const wideFault = (path, m, words = true) => {
  if (m.sheet !== 'working') return `${path}: sheet ${m.sheet}, not the one sheet`;
  if (!m.box || Math.abs(m.box[0] - 200) > 2 || Math.abs(m.box[1] - 1240) > 2) return `${path}: box ${m.box}, not 200 to 1240`;
  if (!m.lines) return `${path}: no words`;
  if (words && (m.words[0] > 256 || m.words[1] < 1144)) return `${path}: words ${m.words} do not fill 256 to 1144`;
  return null;
};

test.describe('ONE PAPER FOR EVERY PAGE, at 1,440', () => {
  test.beforeEach(({ page: _page }, testInfo) => { test.skip(testInfo.project.name === 'mobile-safari', 'the width is set by the case'); });

  for (const path of [...READ, ...FEW_WORDS]) {
    test(`a page that is read fills the one sheet: ${path}`, async ({ page }) => {
      test.setTimeout(120_000);
      expect(wideFault(path, await read(page, path), READ.includes(path))).toBeNull();
    });
  }

  for (const [path, auth] of WIDE) {
    test(`a page that is worked on fills the one sheet: ${path}${auth ? ' (signed in)' : ''}`, async ({ browser }) => {
      test.setTimeout(120_000);
      const ctx = await browser.newContext();
      const page = await ctx.newPage();
      const m = await read(page, path, auth, TILED.includes(path));
      await ctx.close();
      expect(wideFault(path, m)).toBeNull();
    });
  }
});

test.describe('ONE PAPER FOR EVERY PAGE: the Gallery, with tiles', () => {
  test.use({ baseURL: 'http://localhost:5174' });
  test.beforeEach(({ page: _page }, testInfo) => { test.skip(testInfo.project.name === 'mobile-safari', 'the width is set by the case'); });
  for (const path of WIDE_GALLERY) {
    test(`a page that is worked on fills the one sheet: ${path}`, async ({ page }) => {
      test.setTimeout(120_000);
      await stubGalleryBackend(page, {});
      expect(wideFault(path, await read(page, path))).toBeNull();
    });
  }
});
