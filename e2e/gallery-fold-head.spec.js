/**
 * e2e/gallery-fold-head.spec.js: TWO FAULTS THE OWNER SAW ON THE FIRST MERGED COPY (SITE-PAGE GALLERY 12, unit C; the
 * chair's message of 00:27 UTC on 2026-12-16).
 *
 * (a) THE FILTERS' FOLD MARKS stood against their words ("SIZE" with the mark touching it): on a merged build the kit's
 *     `.sg .sg-filters summary { display: list-item }` loaded after the page's sheet and won at equal weight. Each
 *     fold's head must stay a row with its mark at the head line's right end, and the mark is the ruled pair (open the
 *     down-pointing triangle, folded the up-pointing one). The kit's rule is injected LAST here, as the merged copy
 *     loaded it, so the page's rule must hold by its own weight, not by its place in the cascade.
 * (b) AT 390 PX, "Forge your own" at the Gallery's head was drawn the line's width. It takes its words' width.
 *
 * On the CONFIGURED server (:5174, every request answered by `stubGalleryBackend`), each read with its presence
 * control.
 */
import { test, expect } from '@playwright/test';
import { stubGalleryBackend } from './support/pageProof.js';

test.use({ baseURL: 'http://localhost:5174' });

const KIT_LAST = '.sg .sg-filters summary { display: list-item; }';

for (const width of [1440, 390]) {
  test(`(a) at ${width}: each fold's mark at its head's right end, the ruled pair by state`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await stubGalleryBackend(page, {});
    await page.goto('/gallery');
    await expect(page.locator('li.gx-card').first()).toBeVisible({ timeout: 15_000 });
    await page.addStyleTag({ content: KIT_LAST });
    if (width === 390) await page.locator('details.gx-phonefilters > summary').click();
    const heads = page.locator('.sg-filters details > summary');
    await expect(heads.first()).toBeVisible();
    const got = await heads.evaluateAll((all) => all.filter((s) => s.offsetParent).map((s) => {
      const cs = getComputedStyle(s);
      const after = getComputedStyle(s, '::after');
      const box = s.getBoundingClientRect();
      const r = document.createRange();
      r.selectNodeContents(s);
      const text = r.getBoundingClientRect();
      const markWidth = parseFloat(after.width) || 0;
      const markRight = box.right - parseFloat(cs.paddingRight);
      return {
        title: s.textContent,
        open: s.parentElement.open,
        display: cs.display,
        justify: cs.justifyContent,
        mark: after.content,
        markWidth,
        gapToMark: Math.round(markRight - markWidth - text.right),
        headWidth: Math.round(box.width),
      };
    }));
    expect(got.length, 'presence: the folds are drawn').toBeGreaterThan(3);
    for (const h of got) {
      expect(h.display, `${h.title}: the head is a row`).toBe('flex');
      expect(h.justify, `${h.title}: the mark at the far end`).toBe('space-between');
      expect(h.markWidth, `${h.title}: the mark is drawn`).toBeGreaterThan(0);
      expect(h.gapToMark, `${h.title}: the mark stands apart from its word`).toBeGreaterThan(12);
      expect(h.mark, `${h.title}: the ruled pair`).toBe(h.open ? '"▾"' : '"▴"');
    }
  });
}

// RE-AIMED (GALLERY VISITOR 1, (45) and (45)(b); the owner's word of about 05:21 UTC on 2026-12-16, "Also remove the forge your own
// in the gallery page"): was "(b) at 390: Forge your own at the head takes its words' width, not the line's". The head carries no
// such control now.
test('(b) at 390: the head carries no "Forge your own"', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await stubGalleryBackend(page, {});
  await page.goto('/gallery');
  await expect(page.locator('.gx-headrow h1'), 'presence: the head\'s title').toBeVisible({ timeout: 15_000 });
  await expect(page.locator('.gx-headrow .sg-actions')).toHaveCount(0);
  await expect(page.getByRole('button', { name: /forge your own/i })).toHaveCount(0);
});
