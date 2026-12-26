/**
 * EVERY PAPER OF THE HOME PAGE BUT THE LAST SAYS WHAT COMES NEXT (the owner, 2026-12-25; components/home/ScrollCue.jsx).
 *
 * At 1440 and at 768: the opening picture and the four papers after it each end with one line and an arrow under it, the line names
 * the part that follows, all of it in one lettering, and a press brings that part's label clear of the header; no line and no dot
 * stands between the papers any more; the last part has no such line. On a phone the opening picture has one, to the paper with the three sample settlements.
 * The words against the registry, and the order of the parts: tests/ui/homeLanding.test.jsx.
 */
import { test, expect } from '@playwright/test';

test.skip(({ browserName, isMobile }) => browserName !== 'chromium' || isMobile, 'Measured in Chromium; the windows are set by the case itself');

const NEXT = [['forge', 'Forge'], ['voice', 'Narrate'], ['realm', 'The Realm'], ['commons', 'The Gallery'], ['closer', 'Set out']];

async function home(page, width, height) {
  await page.setViewportSize({ width, height });
  await page.goto('/home');
  await page.waitForSelector('section.sf-landing-hero', { timeout: 30_000 });
  if (width > 600) {
    await page.waitForSelector('#closer', { state: 'attached', timeout: 30_000 });
  }
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => document.fonts.ready);
}

/** Every line, with the paper it stands on, as it is drawn. */
const readCues = () => [...document.querySelectorAll('.sf-landing-cue')].map((cue) => {
  const paper = cue.closest('section');
  const box = cue.getBoundingClientRect();
  const arrow = cue.querySelector('svg').getBoundingClientRect();
  const words = document.createRange();
  words.selectNodeContents(cue.firstChild);
  const w = words.getBoundingClientRect();
  const s = getComputedStyle(cue);
  // the lowest text of the paper that is not the line's own
  let lowest = 0;
  const walk = document.createTreeWalker(paper, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    if (!n.textContent.trim() || cue.contains(n)) continue;
    const r = document.createRange(); r.selectNodeContents(n);
    lowest = Math.max(lowest, r.getBoundingClientRect().bottom);
  }
  const p = paper.getBoundingClientRect();
  return {
    paper: paper.id || 'hero', to: cue.getAttribute('href').slice(1), words: cue.textContent,
    lettering: [s.fontFamily, s.fontSize, s.fontWeight, s.fontStyle, s.letterSpacing, s.textTransform].join(' / '),
    ownParts: cue.childElementCount,
    lines: Math.round(w.height / parseFloat(s.lineHeight)),
    arrowUnder: arrow.top >= w.bottom - 1 && Math.abs((arrow.left + arrow.right) / 2 - (w.left + w.right) / 2) <= 1.5,
    centred: Math.abs((box.left + box.right) / 2 - (p.left + p.right) / 2) <= 1.5,
    underTheText: w.top >= lowest, inside: box.bottom <= p.bottom,
  };
});

for (const [width, height] of [[1440, 900], [768, 1024]]) {
  test(`at ${width}: five lines, each the last on its paper, in one lettering, with its arrow`, async ({ page }) => {
    test.setTimeout(90_000);
    await home(page, width, height);
    const cues = await page.evaluate(readCues);
    expect(cues.map((c) => c.paper), 'every part but the last').toEqual(['hero', 'forge', 'voice', 'realm', 'commons']);
    expect(cues.map((c) => c.to), 'each to the part that follows').toEqual(NEXT.map(([id]) => id));
    for (const [i, c] of cues.entries()) {
      expect(c.words.toLowerCase().endsWith(NEXT[i][1].toLowerCase()), `${c.words} names ${NEXT[i][1]}`).toBe(true);
      expect(c.words).toMatch(/^Scroll down to /);
      expect(c, c.paper).toMatchObject({ lettering: cues[0].lettering, ownParts: 1, lines: 1, arrowUnder: true, centred: true, underTheText: true, inside: true });
    }
    // on the opening picture the line covers nothing, and the ribbon's row does not cover it
    const seen = await page.evaluate(() => {
      const cue = document.querySelector('.sf-landing-hero .sf-landing-cue'); const r = cue.getBoundingClientRect();
      const at = (y) => cue.contains(document.elementFromPoint((r.left + r.right) / 2, y));
      return [r.bottom <= window.innerHeight, at(r.top + 4), at(r.bottom - 4)];
    });
    expect(seen).toEqual([true, true, true]);
  });

  test(`at ${width}: a press on each line brings the next part's label under the header`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.emulateMedia({ reducedMotion: 'reduce' }); // at once, so that the place is the line's and not a moment's of the way
    await home(page, width, height);
    for (const [id, name] of NEXT) {
      await page.locator(`.sf-landing-cue[href="#${id}"]`).click();
      await expect.poll(() => page.evaluate(([to, label]) => {
        const word = [...document.getElementById(to).querySelectorAll('span')].find((s) => s.textContent.trim() === label);
        const top = word.getBoundingClientRect().top;
        return top >= document.querySelector('header').getBoundingClientRect().bottom && top < window.innerHeight / 2;
      }, [id, name]), { message: `${name}: its label stands clear under the header`, timeout: 10_000 }).toBe(true);
    }
  });

  test(`at ${width}: no line and no dot stands between the papers`, async ({ page }) => {
    await home(page, width, height);
    const marks = await page.evaluate(() => {
      const main = document.querySelector('main');
      const drawn = (s) => s.backgroundImage !== 'none' || !/^rgba\(.*, 0\)$|^transparent$/.test(s.backgroundColor);
      return [...main.querySelectorAll('div, span, i')].filter((el) => {
        if (el.textContent.trim() || el.childElementCount) return false;
        const r = el.getBoundingClientRect();
        // under a paper's heading a small round point is the Realm's map's own; the road's stood over it, outside the paper
        const title = el.closest('section')?.querySelector('h2');
        if (title && r.top > title.getBoundingClientRect().bottom) return false;
        // a thin upright line, or a small square or round point
        return r.width > 0 && r.width <= 16 && r.height >= 4 && drawn(getComputedStyle(el));
      }).map((el) => el.outerHTML.slice(0, 160));
    });
    expect(marks).toEqual([]);
  });
}

// A LOW WINDOW, and a page zoomed far in, is one: the words of the opening picture give way, and the line with its arrow stays clear of
// the footer's torn head (1,024 px and up) or of the bottom bar (below), and under the words.
for (const [width, height] of [[1440, 520], [1280, 480], [960, 527], [720, 395]]) {
  test(`at ${width} by ${height}: the opening picture's line and arrow stand clear of what lies under them`, async ({ page }) => {
    test.setTimeout(60_000);
    await home(page, width, height);
    const [hero] = await page.evaluate(readCues);
    expect(hero).toMatchObject({ paper: 'hero', lines: 1, arrowUnder: true, underTheText: true, inside: true });
    const read = await page.evaluate(() => {
      const cue = document.querySelector('.sf-landing-hero .sf-landing-cue').getBoundingClientRect();
      const foot = document.querySelector('footer').getBoundingClientRect().top;
      const bar = [...document.querySelectorAll('nav')].map((n) => n.getBoundingClientRect()).filter((r) => r.height > 0 && r.bottom >= window.innerHeight - 1).map((r) => r.top);
      return { cue: cue.bottom, under: Math.min(foot, window.innerHeight, ...bar), title: document.querySelector('#sf-hero-title').getBoundingClientRect().top };
    });
    // the torn head reaches some 28 px above the footer's own box
    expect(read.under - read.cue, 'room under the arrow').toBeGreaterThanOrEqual(36);
    expect(read.title, 'the title stands under the header').toBeGreaterThan(48);
  });
}

for (const [width, height] of [[844, 390], [1440, 520]]) {
  test(`in a low window, ${width} by ${height}, the line on the opening picture keeps clear of the words over it`, async ({ page }) => {
    await home(page, width, height);
    const m = await page.evaluate(() => {
      const hero = document.querySelector('.sf-landing-hero');
      const cue = hero.querySelector('.sf-landing-cue').getBoundingClientRect();
      const words = [...hero.querySelectorAll('h1, p, button, div')].filter((el) => el.textContent.trim() && !el.closest('.sf-landing-cue'));
      return { gap: cue.top - Math.max(...words.map((el) => el.getBoundingClientRect().bottom)), room: hero.getBoundingClientRect().bottom - cue.bottom, tall: hero.getBoundingClientRect().height > window.innerHeight * 0.8 };
    });
    expect(m.tall, 'control: the picture is there').toBe(true);
    expect(m.gap, 'at least 16 px between the words and the line').toBeGreaterThanOrEqual(16);
    expect(m.room, 'and the line stays on the picture').toBeGreaterThanOrEqual(40);
  });
}

test('on a phone the opening picture has one such line, to the one paper under it, clear of the bar at the foot', async ({ page }) => {
  await home(page, 390, 844);
  const paper = page.locator('main #samples');
  await expect(paper.getByRole('link', { name: /^Visit / })).toHaveCount(3);
  await expect(page.locator('main section.sf-landing-hero')).toHaveCount(1);
  const cue = page.locator('.sf-landing-cue');
  await expect(cue).toHaveCount(1);
  await expect(cue).toHaveAttribute('href', '#samples');
  const read = await page.evaluate(() => {
    const at = (el) => el.getBoundingClientRect();
    const bar = [...document.querySelectorAll('nav')].filter((n) => getComputedStyle(n).position === 'fixed').map((n) => at(n).top).filter((y) => y > 400);
    return { cue: at(document.querySelector('.sf-landing-cue')).bottom, bar: Math.min(window.innerHeight, ...bar) };
  });
  expect(read.bar - read.cue, 'room under the arrow').toBeGreaterThanOrEqual(12);
});
