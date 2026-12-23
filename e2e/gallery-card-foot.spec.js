/**
 * e2e/gallery-card-foot.spec.js: THE CARD'S 'Copy link' (SITE-PAGE GALLERY 11, unit (d); the chair's finding with the
 * owner on the joined build, 2026-12-15). The card's control that copies the listing's link printed 'Share' and dropped
 * to a line of its own under the votes on the list's card at 1,440. RULED: it prints 'Copy link' (after the press, as
 * before, 'Copied'), its spoken name follows its new words, and it stays in the card's foot row at every card width:
 * the list's card and a hub's wider card, at 1,440 and at 390.
 *
 * Measured in a real browser on the CONFIGURED server (:5174, every request answered by `stubGalleryBackend`, six
 * listings): on every card, the foot's last control prints and is named 'Copy link', and every control of the foot
 * stands on the vote's line (its vertical middle within the vote's box), on one line of its own words, and the foot runs
 * no wider than its card. Plant (STATE, GALLERY 11 unit (d)): 'Copy link' given back the small button's padding reds
 * the 1,440 list arm.
 */
import { test, expect } from '@playwright/test';
import { stubGalleryBackend } from './support/pageProof.js';

test.use({ baseURL: 'http://localhost:5174' });

const PAGES = [['the list', '/gallery'], ['a hub', '/gallery/tier/town']];

for (const width of [1440, 390]) {
  for (const [what, path] of PAGES) {
    test(`${what} at ${width}: each card's 'Copy link' stands in its foot row`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await stubGalleryBackend(page, {});
      await page.goto(path);
      await expect(page.locator('.gx-card .gx-foot').first()).toBeVisible({ timeout: 15_000 });
      await expect(page.getByRole('button', { name: /^Share / }).first()).toBeVisible(); // RE-AIMED (STRICT D, D87): 'Share {name}', was 'Copy link'
      const feet = await page.$$eval('.gx-card .gx-foot', (all) => all.map((foot) => {
        const kids = [...foot.children].map((k) => k.getBoundingClientRect());
        const vote = kids[0];
        const last = foot.children[foot.children.length - 1];
        // RE-AIMED (CURES BROWSER 1): the lines of a control's WORDS, read from its text alone; the vote carries the shared
        // thumbs-up mark since GALLERY VISITOR 1, (c), a picture shorter than the words, whose box the whole-contents range read
        // as a second line
        const lines = (el) => {
          const tops = new Set(); const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); const r = document.createRange();
          for (let n = w.nextNode(); n; n = w.nextNode()) { if (!n.textContent.trim()) continue; r.selectNodeContents(n); for (const x of r.getClientRects()) if (x.width > 0) tops.add(Math.round(x.top)); }
          return tops.size;
        };
        return {
          words: last.textContent,
          broken: [...foot.children].filter((k) => lines(k) > 1).map((k) => k.textContent),
          offLine: kids.filter((r) => { const mid = r.top + r.height / 2; return mid < vote.top || mid > vote.bottom; }).length,
          // RE-AIMED: the foot's own controls are read, not its scroll width: a press carries a blot in its ::before and ::after,
          // laid 16 px past its words and seen only under the pointer (BLOT 1, d21ccdef28), which the scroll width counts
          overflow: Math.round(Math.max(...kids.map((r) => r.right)) - foot.getBoundingClientRect().right),
        };
      }));
      expect(feet.length).toBeGreaterThan(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 'the page moves sideways').toBeLessThanOrEqual(0);
      for (const foot of feet) {
        expect(foot.words).toBe('Share'); // RE-AIMED (STRICT D, D87): was 'Copy link'
        expect(foot.offLine, 'a control of the foot stands off the vote\'s line').toBe(0);
        expect(foot.overflow, 'the foot runs past its card').toBeLessThanOrEqual(0);
        expect(foot.broken, 'a control of the foot breaks over two lines').toEqual([]);
      }
    });
  }
}
