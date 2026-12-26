/**
 * THE RIBBON AT THE FOOT IS ONE ON EVERY PAGE (the owner, 2026-12-25: the home page's "is different from those of other pages. it
 * should not be"; src/styles/footerStrip.css, src/styles/siteWash.css, App.jsx).
 *
 * On the home page, the Compendium, the Forge, Pricing, About, the Gallery, Terms, the Library, a settlement's page and the Realm's
 * closed page, at 390, 768, 1024 and 1440, read at the page's end: the
 * ribbon has one height, one ground and line, the same links in the same order, size and ink, the same torn head (its depth, its
 * place, its drawing but for the seed each page draws by), and it begins where the page ends. The paper's own foot stands the same
 * way above it on every page with a paper; the home page's last part is a picture with no paper, which runs down to the ribbon, and on a
 * phone a paper that runs on under the ribbon's torn head (styles/homePhone.css). A
 * settlement's sheet has the room under it that it has over it (siteWash.css, EQUAL ROOM OVER AND UNDER A SETTLEMENT'S SHEET).
 */
import { test, expect } from '@playwright/test';
import { makeSettlement, prepare } from './support/pageProof.js';

test.skip(({ browserName, isMobile }) => browserName !== 'chromium' || isMobile, 'Measured in Chromium; the windows are set by the case itself');

const TOWN = '/settlements/proof-save-1';
/** The home page's last part is a picture (from a tablet on), the Realm's closed page a dark panel, and a settlement's paper is its card's own. */
const PAPERLESS = ['/home', '/realm', TOWN];
const PAGES = ['/home', '/compendium', '/forge', '/pricing', '/about', '/gallery', '/terms', '/settlements', TOWN, '/realm'];

async function atTheEnd(page, path) {
  await page.goto(path, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => {
    const main = document.querySelector('main#main-content');
    if (!main || document.querySelector('[data-sf-route-loading]')) return false;
    const at = window.location.pathname;
    if (at === '/realm') return !!main.querySelector('[data-under-development]'); // its two words are drawn, not text
    return at.includes('proof-save') ? !!main.querySelector('[role="tabpanel"]') : main.innerText.trim().length > 40;
  }, null, { timeout: 30_000 });
  // the home page's parts under its first picture come late, on a phone the paper with the three samples: until they stand the page's end is not its end
  if (path === '/home') await page.locator(page.viewportSize().width > 600 ? '#commons' : '#samples').waitFor({ timeout: 30_000 });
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
  const card = main.querySelector('.dossier-ground');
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
    // a settlement's sheet is its card (siteWash.css, 6): the room over it, from the page's head, and under it, to the ribbon
    card: card ? { over: card.getBoundingClientRect().top - main.getBoundingClientRect().top, under: box.top - card.getBoundingClientRect().bottom } : null,
  };
};

for (const [width, height] of [[390, 844], [768, 1024], [1024, 768], [1440, 900]]) {
  test(`at ${width}, the ribbon is the same on the home page and on nine others`, async ({ page }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width, height });
    await prepare(page, { who: 'paid', seed: ['save'] }, await makeSettlement(process.cwd()), 'ribbon-one');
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
    // the paper's foot over the ribbon: one distance on every page that has a sheet of paper
    // RE-AIMED 2026-12-26: since that day a phone's home page ends in a paper of its own, the three samples (home/HomePhoneSamples.jsx). Old: none at
    // any width. New: none from a tablet on; on a phone it runs on under the ribbon's torn head, by no less than the head is deep, so no bare
    // ground shows between them.
    const paperless = PAPERLESS.filter((p) => width > 600 || p !== '/home');
    if (width <= 600) {
      const deep = parseFloat(one.ribbon.head.split(' / ')[1]);
      expect(deep, 'presence control: the torn head has a depth').toBeGreaterThan(10);
      expect(parseFloat(read['/home'].paper), `the home page's paper runs on under the ribbon's head of ${deep} px`).toBeLessThanOrEqual(-deep);
    }
    for (const path of paperless) expect(read[path].paper, `${path} has no such sheet at its foot`).toBeNull();
    const papers = PAGES.filter((p) => !PAPERLESS.includes(p)).map((p) => read[p].paper);
    expect(papers.every((p) => /^\d/.test(p)), JSON.stringify(papers)).toBe(true);
    expect(new Set(papers).size, JSON.stringify(papers)).toBe(1);
    // a settlement's sheet stands clear of the ribbon too; on a phone the page's ground is the paper itself. RE-AIMED (the equal room,
    // 2026-12-25): old, the paper's layer ended 40 px over the ribbon; new, the ribbon follows at the room there is over the sheet, and 30 px
    // for the three torn edges
    expect(read[TOWN].card, 'presence control: the settlement\'s card').not.toBeNull();
    if (width > 600) {
      expect(read[TOWN].card.over, 'presence control: the painting shows over the sheet').toBeGreaterThan(40);
      expect(Math.abs(read[TOWN].card.under - read[TOWN].card.over - 30), JSON.stringify(read[TOWN].card)).toBeLessThanOrEqual(2);
    }
  });
}
