/**
 * A DOSSIER CANNOT BE PUSHED SIDEWAYS, AND ITS "ACTIONS" UNFOLD IN THE PAGE (2026-12-24, by the owner's "The problem with action is
 * that it creates a box").
 *
 * MEASURED before: at 820 px a settlement's page could be scrolled 76 px to the right, where nothing stands: the layer of its paper
 * reaches past the card on both sides (src/styles/siteWash.css) and was cut at the window's edge on a phone alone. And on a phone and
 * a tablet "Actions" opened as a patch of paper that lay over the text.
 *
 * THE PIN, on the maker's saved page: at a phone's, a tablet's and a desk's widths, with "Actions" folded and unfolded, the page is
 * no wider than its window and cannot be pushed; where the bookmark is the row "Jump to ... Actions", its lines stand beneath the row
 * and above the page's words, which make room for them and take it back, each line the topmost thing where it stands, and nothing of
 * them painted; from a row docked deep in the page the lines come into view, and folding them brings the reader back to the words
 * that were being read. What the press does for the ear and the keyboard is tests/ui/dossierActionsInTheFlow.test.jsx's.
 */
import { test, expect } from '@playwright/test';
import { makeSettlement, prepare, settle } from './support/pageProof.js';

test.skip(({ browserName, isMobile }) => browserName !== 'chromium' || isMobile, 'Measured in Chromium; the windows are set by the case itself');

const TREE = process.cwd();
const ROW = [390, 600, 601, 820, 1024];
const BOX = [1280, 1440];
const heightAt = (width) => (width <= 600 ? 844 : 1100);

async function dossier(page, width) {
  await page.setViewportSize({ width, height: heightAt(width) });
  await prepare(page, { who: 'paid', seed: ['save'] }, await makeSettlement(TREE), 'dossier-no-sideways');
  await page.goto('/settlements/proof-save-1');
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 40_000 });
  await settle(page);
}
/** How much wider than its window the page is, and how far it can be pushed (px). */
const pushed = (page) => page.evaluate(() => {
  const doc = document.documentElement;
  const y = window.scrollY;
  window.scrollTo({ left: 500, top: y, behavior: 'instant' });
  const far = window.scrollX;
  window.scrollTo({ left: 0, top: y, behavior: 'instant' });
  return [doc.scrollWidth - doc.clientWidth, far];
});
/** The row, its lines and the page's words beneath: where each stands in the window. */
const read = (page) => page.evaluate(() => {
  const at = (q) => { const r = document.querySelector(q).getBoundingClientRect(); return { top: r.top, bottom: r.bottom, height: r.height }; };
  const lines = document.querySelector('.lk-dr-row__menu[aria-label="Actions"]');
  const s = getComputedStyle(lines);
  const bar = document.querySelector('[data-sf-bottom-nav]')?.getBoundingClientRect();
  return {
    row: at('.lk-sl-jump'), lines: at('.lk-dr-row__menu[aria-label="Actions"]'), words: at('.lk-sl-column'), y: window.scrollY,
    foot: bar && bar.height > 0 ? bar.top : window.innerHeight,
    drawn: [s.position, s.backgroundColor, s.backgroundImage, s.boxShadow, s.borderLeftWidth, s.borderRightWidth, s.borderTopWidth],
    covered: [...lines.querySelectorAll('.lk-act__press')].filter((b) => { const r = b.getBoundingClientRect(); const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !(hit && b.contains(hit)); }).map((b) => b.textContent.trim()),
    count: lines.querySelectorAll('.lk-act__press').length,
  };
});

for (const width of [...ROW, ...BOX]) {
  test(`at ${width} the page is no wider than its window, "Actions" folded or not`, async ({ page }) => {
    test.setTimeout(120_000);
    await dossier(page, width);
    expect(await pushed(page), 'at rest').toEqual([0, 0]);
    const press = page.locator('.lk-dr-row__more[data-part="actions"] > summary');
    if (!ROW.includes(width)) { await expect(press, 'the box stands here, and no row').toBeHidden(); return; }
    const before = await read(page);
    await press.click();
    await expect(page.locator('.lk-dr-row__menu[aria-label="Actions"]')).toBeVisible();
    expect(await pushed(page), 'unfolded').toEqual([0, 0]);
    const open = await read(page);
    expect(open.count, 'positive control: it holds its lines').toBeGreaterThan(0);
    expect(open.lines.top, 'beneath the row').toBeGreaterThanOrEqual(open.row.bottom - 1);
    expect(open.words.top, 'above the page\'s words').toBeGreaterThanOrEqual(open.lines.bottom - 1);
    expect(Math.abs((open.words.top + open.y) - (before.words.top + before.y) - open.lines.height), 'the words make room for them').toBeLessThanOrEqual(1);
    expect(open.covered, 'each line is topmost where it stands').toEqual([]);
    expect(open.drawn, 'no layer, no ground, no frame').toEqual(['static', 'rgba(0, 0, 0, 0)', 'none', 'none', '0px', '0px', '0px']);
    await press.click();
    await expect(page.locator('.lk-dr-row__menu[aria-label="Actions"]')).toBeHidden();
    const shut = await read(page);
    expect(Math.abs((shut.words.top + shut.y) - (before.words.top + before.y)), 'and take it back').toBeLessThanOrEqual(1);
  });
}

for (const width of [390, 820]) {
  test(`at ${width}, from a row docked deep in the page, the lines come into view, and the reader comes back when they fold`, async ({ page }) => {
    test.setTimeout(120_000);
    await dossier(page, width);
    await page.evaluate(() => window.scrollTo({ top: 1500, behavior: 'instant' }));
    await page.waitForTimeout(400);
    const deep = await read(page);
    expect(deep.words.top, 'positive control: the words run on far above the window').toBeLessThan(-300);
    const press = page.locator('.lk-dr-row__more[data-part="actions"] > summary');
    await press.click();
    await expect(page.locator('.lk-dr-row__menu[aria-label="Actions"]')).toBeVisible();
    const open = await read(page);
    expect(open.lines.top, 'their first line under the docked row').toBeGreaterThanOrEqual(open.row.bottom - 1);
    expect(open.lines.bottom, 'their last line above the window\'s foot').toBeLessThanOrEqual(open.foot);
    expect(open.covered).toEqual([]);
    await press.click();
    await expect(page.locator('.lk-dr-row__menu[aria-label="Actions"]')).toBeHidden();
    expect(Math.abs((await read(page)).y - deep.y), 'back at the words that were being read').toBeLessThanOrEqual(1);
  });
}
