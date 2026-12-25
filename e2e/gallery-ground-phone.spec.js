/**
 * THE GALLERY VISIT'S PICTURE AT A PHONE'S WIDTH (PAPER 9, unit (10); the twenty-fourth chair's word of 04:48 UTC on 2026-12-20).
 * The rule in `components/gallery/galleryVisit.css` says that at a phone the picture is "set whole across the head of the page,
 * sized to the screen's width". Its box resolved against `.gv-page`, which stands inside `main.app-route-main`'s 12 px side padding
 * and under its 73 px head room, so on both pages (the visitor's, a gone page's) the picture was a card of 366 px from (12, 73) whose
 * top and sides read as straight edges. Now the box runs from 0 to the window's width, from the top of the page under the site's header.
 * At 390 by 844 on both pages: left 0, right the window's width, top at the page's head (the painted wrapper's own top); the height
 * stays 75vw. ON THE GONE PAGE the dissolve is the page's paper, drawn from the wash's box, which stood 12 px in from each side (main's padding), so the
 * picture's outer 12 px stayed unveiled and met the paper's side as a straight line: the paper's opaque part now begins at the window's edge
 * (the case reads main's padding at run time and compares; it copies no number). Above 600 px nothing moves (held by the crops of the unit's message, and by tests/build/paperEdge.test.js's reading of the sheet).
 */
import { test, expect } from '@playwright/test';
import { makeSettlement, prepare, settle } from './support/pageProof.js';
import { CONFIGURED_URL } from '../playwright.config.js';

const FACES = [
  { id: 'gone page', path: '/gallery/no-such-town', server: 'e2e' },
  { id: 'visitor\'s page', path: '/gallery/dunham', server: 'configured' },
];

for (const face of FACES) {
  test(`${face.id} at 390: the picture spans the window from the page's head`, async ({ browser }, testInfo) => {
    test.skip(testInfo.project.name === 'mobile-safari', 'the window is set by the case itself');
    test.setTimeout(120_000);
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, reducedMotion: 'reduce', isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    const st = await makeSettlement(process.cwd());
    await prepare(page, face, st, `gv-ground@${face.id}`);
    await page.goto((face.server === 'configured' ? CONFIGURED_URL : '') + face.path, { waitUntil: 'load', timeout: 60_000 });
    await settle(page);
    await page.locator('.gv-ground').first().waitFor({ state: 'attached', timeout: 30_000 });
    await page.waitForTimeout(500);
    const g = await page.evaluate(() => {
      const e = document.querySelector('.gv-ground'); const r = e.getBoundingClientRect();
      const wrap = document.querySelector('.parchment-bg').getBoundingClientRect();
      return { l: r.left, r: r.right, t: r.top + scrollY, h: r.height, w: innerWidth, wrapTop: wrap.top + scrollY, pos: getComputedStyle(e).position };
    });
    expect(g.pos, 'presence control: the phone\'s rule sets the picture as a box of its own').toBe('absolute');
    expect(g.l, 'from the window\'s left edge').toBeCloseTo(0, 0);
    expect(g.r, 'to the window\'s right edge').toBeCloseTo(g.w, 0);
    expect(g.t, 'from the head of the page, under the site\'s header').toBeCloseTo(g.wrapTop, 0);
    expect(g.h, 'sized to the screen\'s width (75vw as before)').toBeCloseTo(g.w * 0.75, 0);
  });
}

test('gone page at 390: the paper over the picture is opaque from the window\'s edge to its edge, its tear outside the window', async ({ browser }, testInfo) => {
  test.skip(testInfo.project.name === 'mobile-safari', 'the window is set by the case itself');
  test.setTimeout(120_000);
  const face = FACES[0];
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, reducedMotion: 'reduce', isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const st = await makeSettlement(process.cwd());
  await prepare(page, face, st, 'gv-paper@gone');
  await page.goto(face.path, { waitUntil: 'load', timeout: 60_000 });
  await settle(page);
  await page.locator('.gv-gone__wash').waitFor({ state: 'attached', timeout: 30_000 });
  const g = await page.evaluate(() => {
    const wash = document.querySelector('.gv-gone__wash'); const r = wash.getBoundingClientRect();
    const main = getComputedStyle(document.querySelector('main.app-route-main'));
    const cs = getComputedStyle(wash, '::before'); const px = (v) => parseFloat(v);
    const dl = px(getComputedStyle(wash).getPropertyValue('--gone-dl')), dr = px(getComputedStyle(wash).getPropertyValue('--gone-dr'));
    // the layer's box in the window: its left edge is `left` from the wash's, its width `width`; the fade band is dl wide at its left, dr at its right
    const layerL = r.left + px(cs.left), layerR = layerL + px(cs.width);
    const box = document.querySelector('.sg.gv-gone').getBoundingClientRect();
    return { boxL: box.left, boxR: box.right, washL: r.left, washR: r.right, padL: px(main.paddingLeft), padR: px(main.paddingRight), opaqueFrom: layerL + dl, opaqueTo: layerR - dr, w: innerWidth };
  });
  expect(g.boxL, 'the page\'s box, which clips the paper\'s side bands, stands at the window\'s left edge').toBeCloseTo(0, 0);
  expect(g.boxR, 'and its right').toBeCloseTo(g.w, 0);
  // RE-AIMED to the one paper of every page (the owner, 2026-12-25): its box stood at main's padding, 12 px in, its words 32 px from the
  // window's edge; it stands at the window's edge now, its words 20 px in, as on every other page.
  expect(Math.min(g.padL, g.padR), 'presence control: main has room at its sides, which the paper takes').toBeGreaterThan(0);
  expect(g.washL, 'the paper\'s box stands at the window\'s left edge').toBeCloseTo(0, 0);
  expect(g.washR, 'and its right').toBeCloseTo(g.w, 0);
  expect(g.opaqueFrom, 'the paper is opaque from the window\'s left edge').toBeLessThanOrEqual(0.5);
  expect(g.opaqueTo, 'to the window\'s right edge').toBeGreaterThanOrEqual(g.w - 0.5);
});
