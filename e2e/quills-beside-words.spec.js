/**
 * e2e/quills-beside-words.spec.js: EVERY EYE AND EVERY QUILL HAS WORDS TO ITS LEFT ON ITS OWN LINE (QUILLS 1; the owner's words of
 * 07:44 UTC on 2026-12-22: "A quill should never be in a row by itself it should always be to the right of something appropriate").
 * The maker's own saved settlement in Edit mode at 1,280, each page of it that carries marks: each mark drawn is measured against the
 * words drawn on the page. Each page carries its presence control: marks are found on it.
 */
import { test, expect } from '@playwright/test';
import { makeSettlement, prepare, settle } from './support/pageProof.js';

const PAGES = [['Summary', 'Overview'], ['Summary', 'Plot hooks'], ['Systems', 'Institutions'], ['Systems', 'Economics'], ['Systems', 'Power'], ['Systems', 'Defence'],
  ['World', 'NPCs'], ['World', 'Relationships'], ['World', 'History']];

/** Each mark's name with whether words stand at its left on its line. */
function marksRead() {
  // the page that is drawn: while the next one loads, the last stands hidden with its marks
  const page = [...document.querySelectorAll('.lk-page')].find((p) => p.getBoundingClientRect().height > 0 && p.querySelector('.ek-mark'));
  if (!page) return [];
  /** @type {DOMRect[]} */
  const words = [];
  const walk = document.createTreeWalker(page, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    if (!n.nodeValue.trim() || n.parentElement.closest('.ek-marks')) continue;
    const run = document.createRange();
    run.selectNodeContents(n);
    words.push(...[...run.getClientRects()].filter((r) => r.width > 1));
  }
  return [...page.querySelectorAll('.ek-mark svg')].map((svg) => {
    const m = svg.getBoundingClientRect();
    return { name: svg.closest('.ek-mark').getAttribute('aria-label'), beside: words.some((w) => w.right <= m.left + 1 && w.top < m.bottom && w.bottom > m.top) };
  });
}

let town;
test.beforeAll(async () => { town = await makeSettlement(process.cwd()); });

test('at 1280 each mark on each page stands at the right of words', async ({ page }) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 1280, height: 1000 });
  await prepare(page, { id: 'quills', path: '/settlements/proof-save-1', who: 'free', seed: ['save'], server: 'e2e' }, town, 'quills');
  await page.goto('/settlements/proof-save-1');
  await settle(page);
  for (const [group, name] of PAGES) {
    await page.getByRole('tab', { name: group, exact: true }).click();
    await page.getByRole('tab', { name, exact: true }).click();
    await expect(page.getByRole('tab', { name, exact: true })).toHaveAttribute('aria-selected', 'true');
    await settle(page);
    /** @type {Array<{ name: string, beside: boolean }>} */
    let marks = [];
    await expect.poll(async () => { marks = await page.evaluate(marksRead); return marks.length; }, { message: `${name}: marks are drawn`, timeout: 20_000 }).toBeGreaterThan(0);
    expect(marks.filter((m) => !m.beside).map((m) => m.name), `${name}: a mark alone in its row`).toEqual([]);
  }
});
