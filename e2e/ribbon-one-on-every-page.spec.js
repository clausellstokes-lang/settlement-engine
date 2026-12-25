/**
 * THE RIBBON AT THE FOOT IS ONE ON EVERY PAGE (the owner, 2026-12-25: the home page's "is different from those of other pages. it
 * should not be"; src/styles/footerStrip.css, src/styles/siteWash.css, App.jsx).
 *
 * On the home page, the Compendium, the Forge, Pricing, About, the Gallery and Terms, at 390 and at 1440, read at the page's end: the
 * ribbon has one height, one ground and line, the same links in the same order, size and ink, the same torn head (its depth, its
 * place, its drawing but for the seed each page draws by), and it begins where the page ends. The paper's own foot stands the same
 * way above it on every page with a paper; the home page's last part is a picture with no paper, which runs down to the ribbon.
 */
import { test, expect } from '@playwright/test';

test.skip(({ browserName, isMobile }) => browserName !== 'chromium' || isMobile, 'Measured in Chromium; the windows are set by the case itself');

const PAGES = ['/home', '/compendium', '/forge', '/pricing', '/about', '/gallery', '/terms'];

async function atTheEnd(page, path) {
  await page.goto(path, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => {
    const main = document.querySelector('main#main-content');
    return !document.querySelector('[data-sf-route-loading]') && !!main && main.innerText.trim().length > 40;
  }, null, { timeout: 30_000 });
  // the torn head's sheet is a late one, on the home page above all
  await page.waitForFunction(() => getComputedStyle(document.querySelector('.parchment-bg > footer'), '::before').maskImage.startsWith('url('), null, { timeout: 15_000 });
  await page.evaluate(() => document.fonts.ready);
  await expect.poll(() => page.evaluate(() => new Promise((resolve) => {
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
    const h = document.documentElement.scrollHeight;
    setTimeout(() => resolve(document.documentElement.scrollHeight === h && window.scrollY + window.innerHeight >= h - 1), 400);
  }))).toBe(true);
}
const readRibbon = () => {
  const foot = document.querySelector('.parchment-bg > footer');
  const box = foot.getBoundingClientRect();
  const own = getComputedStyle(foot);
  const head = getComputedStyle(foot, '::before');
  const main = document.querySelector('main#main-content');
  // a page's paper is main's own on a phone and its sheet's from a tablet on (siteWash.css, 2 and (65))
  const paper = [main, main.querySelector('.sg:not(.sg .sg)')].filter(Boolean).map((el) => getComputedStyle(el, '::before'))
    .find((s) => s.content !== 'none' && s.position === 'absolute' && s.maskImage !== 'none');
  const drawing = decodeURIComponent(head.maskImage);
  return {
    ribbon: {
      height: Math.round(box.height),
      ground: own.backgroundImage,
      line: `${own.borderTopWidth} ${own.borderTopStyle} ${own.borderTopColor}`,
      place: own.position,
      items: [...foot.querySelectorAll('a, button')].map((a) => {
        const s = getComputedStyle(a); const r = a.getBoundingClientRect();
        return [a.textContent.trim() || a.getAttribute('aria-label'), a.getAttribute('href'), s.color, s.fontFamily, s.fontSize, Math.round(r.left), Math.round(r.top - box.top)].join(' / ');
      }),
      words: foot.innerText.replace(/\s+/g, ' ').trim(),
      gap: Math.round(box.top - main.getBoundingClientRect().bottom),
      head: [head.content, head.height, head.bottom, head.backgroundImage, head.maskSize, head.maskRepeat].join(' / '),
      // each page's edge is drawn by its own seed; everything else of the drawing is one
      drawing: drawing.replace(/seed="\d+"/g, 'seed').replace(/baseFrequency="[\d. ]+"/g, 'baseFrequency'),
    },
    seeds: (drawing.match(/seed="\d+"/g) || []).length,
    paper: paper ? paper.bottom : null,
  };
};

for (const [width, height] of [[390, 844], [1440, 900]]) {
  test(`at ${width}, the ribbon is the same on the home page and on six others`, async ({ page }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width, height });
    const read = {};
    for (const path of PAGES) {
      await atTheEnd(page, path);
      read[path] = await page.evaluate(readRibbon);
    }
    const one = read['/terms'];
    expect(one.ribbon.items.length, 'presence control: the ribbon\'s links').toBeGreaterThanOrEqual(6);
    expect(one.seeds, 'presence control: the torn head is a seeded drawing').toBeGreaterThan(0);
    for (const path of PAGES) {
      expect(read[path].ribbon, path).toEqual(one.ribbon);
      expect(read[path].ribbon.gap, `${path}: the ribbon begins where the page ends`).toBe(0);
    }
    // the paper's foot over the ribbon: one distance on every page that has a paper
    expect(read['/home'].paper, 'the home page\'s last part has no paper').toBeNull();
    const papers = PAGES.filter((p) => p !== '/home').map((p) => read[p].paper);
    expect(papers.every((p) => /^\d/.test(p)), JSON.stringify(papers)).toBe(true);
    expect(new Set(papers).size, JSON.stringify(papers)).toBe(1);
  });
}
