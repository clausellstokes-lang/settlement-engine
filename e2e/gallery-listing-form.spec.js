/**
 * e2e/gallery-listing-form.spec.js: THE LISTING'S FORM (SITE-PAGE GALLERY 12; the owner's order of 21:52 UTC on
 * 2026-12-15: the Gallery's listings formatted as Create's "Founding Worlds" entries are, with no boxes).
 *
 * Measured in a real browser on the CONFIGURED server (:5174, every request answered by `stubGalleryBackend`, six
 * listings, three of them given a description, tags and marks here so that a row holds listings of unequal height),
 * on the list and on a hub, at 1,440 and at 390: no listing has a border, a ground, a shadow or a padding of its own;
 * each picture stands in the kit's plate and ring; no writing on a listing is under 14 px; the feet of one row stand
 * level; the page does not scroll sideways. Each read with its presence control (the listings are there and counted).
 * The placeholder a listing shows while the list loads takes the same form (the list's answer held back).
 */
import { test, expect } from '@playwright/test';
import { MOCK_HOST, stubGalleryBackend } from './support/pageProof.js';

test.use({ baseURL: 'http://localhost:5174' });

const RICH = {
  0: { gallery_description: '<p>A market town on the ford, where the drovers meet the barges and the toll is paid in salt, wool and news from the hills beyond the river.</p>', gallery_tags: ['trade', 'river'], is_curated: true },
  2: { gallery_description: '<p>A short line.</p>' },
  3: { gallery_tags: ['fortress'] },
};

/**
 * The stub's own six listings (`stubGalleryBackend`, its handler taken as it is), three of them richer, the list's
 * answer given after `delay` ms. Nothing of the network is reached.
 */
async function stubRicher(page, delay = 0) {
  let stub;
  await stubGalleryBackend({ route: async (_pattern, handler) => { stub = handler; } }, {});
  await page.route(`https://${MOCK_HOST}/**`, async (route) => {
    const list = /rpc\/list_gallery_dossiers/.test(route.request().url());
    await stub({
      request: () => route.request(),
      fulfill: async (answer) => {
        if (!list) { await route.fulfill(answer); return; }
        const rows = JSON.parse(answer.body).map((row, i) => ({ ...row, ...(RICH[i] || {}) }));
        if (delay) await new Promise((r) => setTimeout(r, delay));
        await route.fulfill({ ...answer, body: JSON.stringify(rows) });
      },
    });
  });
}

const PAGES = [['the list', '/gallery'], ['a hub', '/gallery/tier/town']];

for (const width of [1440, 390]) {
  for (const [what, path] of PAGES) {
    test(`${what} at ${width}: each listing lies on the paper in the Founding Worlds' form`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await stubRicher(page);
      await page.goto(path);
      await expect(page.locator('li.gx-card .gx-foot').first()).toBeVisible({ timeout: 15_000 });
      const got = await page.$$eval('li.gx-card', (cards) => cards.map((li) => {
        const cs = getComputedStyle(li);
        const ring = li.querySelector(':scope > figure.sg-plate > .sg-plate-ring');
        const img = ring?.querySelector('img');
        const small = [];
        const walk = document.createTreeWalker(li, NodeFilter.SHOW_TEXT);
        for (let n = walk.nextNode(); n; n = walk.nextNode()) {
          if (!n.textContent.trim()) continue;
          const size = parseFloat(getComputedStyle(n.parentElement).fontSize);
          if (size < 14) small.push(`${n.textContent.trim()} ${size}px`);
        }
        const foot = li.querySelector('.gx-foot').getBoundingClientRect();
        return {
          box: [cs.borderTopWidth, cs.borderRightWidth, cs.borderBottomWidth, cs.borderLeftWidth, cs.backgroundColor, cs.backgroundImage, cs.boxShadow, cs.padding].join(' '),
          ring: ring ? getComputedStyle(ring).borderTopWidth : null,
          imgH: img ? Math.round(img.getBoundingClientRect().height) : null,
          small,
          top: Math.round(li.getBoundingClientRect().top),
          footTop: Math.round(foot.top),
        };
      }));
      expect(got.length, 'presence: the listings are drawn').toBe(6);
      for (const card of got) {
        expect(card.box, 'a listing draws a box of its own').toBe('0px 0px 0px 0px rgba(0, 0, 0, 0) none none 0px');
        expect(card.ring, 'the picture stands in the kit\'s plate and ring').toBe('0px');
        expect(card.imgH).toBe(120);
        expect(card.small, 'writing on a listing under 14 px').toEqual([]);
      }
      const rows = new Map();
      for (const card of got) rows.set(card.top, [...(rows.get(card.top) || []), card.footTop]);
      if (width === 1440) expect([...rows.values()].some((r) => r.length === 2), 'presence: a row of two').toBe(true);
      for (const feet of rows.values()) expect(Math.max(...feet) - Math.min(...feet), 'the feet of one row stand level').toBeLessThanOrEqual(1);
      const sideways = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(sideways, 'the page scrolls sideways').toBeLessThanOrEqual(0);
    });
  }
}

test('the list at 1440 while it loads: each placeholder takes the same form', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await stubRicher(page, 4000);
  await page.goto('/gallery');
  await expect(page.locator('li.gx-card.gx-ph').first()).toBeAttached({ timeout: 15_000 });
  const got = await page.$$eval('li.gx-card.gx-ph', (all) => all.map((li) => {
    const cs = getComputedStyle(li);
    const ring = li.querySelector(':scope > figure.sg-plate > .sg-plate-ring');
    return {
      box: [cs.borderTopWidth, cs.backgroundColor, cs.boxShadow, cs.padding].join(' '),
      ring: ring ? getComputedStyle(ring).borderTopWidth : null,
      h: ring ? Math.round(ring.querySelector('.gx-ph-pic').getBoundingClientRect().height) : null,
    };
  }));
  expect(got.length, 'presence: the placeholders are drawn').toBe(6);
  for (const ph of got) expect(ph).toEqual({ box: '0px rgba(0, 0, 0, 0) none 0px', ring: '0px', h: 120 });
});
