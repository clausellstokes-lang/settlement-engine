/**
 * e2e/paper-ends-with-its-text.spec.js: THE PAPER ENDS WITH ITS TEXT ON EVERY PAGE (the owner, 2026-12-25: "the bottom of the paper
 * should only be as low as the text", then "make sure to correct this for every page on the site"; styles/siteWash.css's foot).
 *
 * At the desk (1440 by 900) the paper's end, where its torn foot is wholly gone, lies between 60 and 150 px below the last line of the
 * page, long or short, and the painting shows under it: the footer begins below the paper's end. A SETTLEMENT'S SHEET HAS EQUAL ROOM OVER
 * AND UNDER IT (the owner, 2026-12-25: "the gap between the default positioning of the dossier and the bottom of the arrow. The paper of
 * the page should extend so that it has an equal gap between its bottom and the bottom ribbon"): a page shorter than the window is held
 * long enough for that, and on every page the footer follows the sheet at the room there is over it. At a phone's width (390 by 844), whose
 * ground is the paper's own tone, nothing but the footer follows the last line: a page longer than the window ends within 130 px of it.
 * Every public address is read from the site's own table (lib/routes.js), so a new page is held from its first day; then every page of a
 * saved settlement, a made draft, a shared one and one that is gone, the account, the change page, Designer mode, and a page with a notice raised.
 */
import { test, expect } from '@playwright/test';
import { ROUTES } from '../src/lib/routes.js';
import { CONFIGURED_URL } from '../playwright.config.js';
import { makeSettlement, prepare, settle, ACTIONS } from './support/pageProof.js';
import { standAt } from './support/edgeRead.js';
import { paperEnd } from './support/paperEnd.js';

test.skip(({ browserName, isMobile }) => browserName !== 'chromium' || isMobile, 'Chromium: it sets its own windows');

const DESK = { viewport: { width: 1440, height: 900 } };
const PHONE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };
const [LEAST, MOST] = [60, 150];
/** By how much a settlement's card stands further from the footer than from the header, for the three torn edges to show the same room (siteWash.css, --sheet-room). */
const TORN = 30;
/** The pages on no paper: the home page over its film (the sign-in's addresses open over it) and the Realm's closed door. */
const NO_PAPER = new Set(['/home', '/realm']);
/** Every address a visitor may open, by the site's own table, one of each (several lead to one page), the account's with a signed-in maker. */
const ADDRESSES = ROUTES.map((r) => r.path);
/** Pages below an address: the Compendium's sections and an entry, a Gallery facet, an address that names nothing. */
const BELOW = ['/compendium/powers', '/compendium/living-world', '/compendium/a-z', '/compendium/tier-thorp', '/gallery/tier/town', '/gallery/by/someone', '/no-such-page'];

const SAVED = { who: 'free', seed: ['save'], server: 'e2e' };
let town;
test.beforeAll(async () => { town = await makeSettlement(process.cwd()); });

async function open(browser, how, p, path, name) {
  const ctx = await browser.newContext({ ...how, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await prepare(page, p, town, name);
  const go = async (to) => { await page.goto(to, { waitUntil: 'load', timeout: 45_000 }); await still(page); };
  await go(path);
  return { ctx, page, go };
}
/** The page's own content is in, and stands. */
async function still(page) {
  await page.waitForFunction(() => {
    const main = document.querySelector('main#main-content');
    const words = main?.innerText.trim() || '';
    const drawn = words.length > 3 || !!main?.querySelector('[role="img"]'); // the Realm's closed door draws its words as a picture
    return drawn && !document.querySelector('[data-sf-route-loading], main [aria-busy="true"]') && !/^(Loading|Opening the settlement)/.test(words);
  }, null, { timeout: 45_000 });
  await settle(page);
}
/** What is wrong with the page's foot, as a line, or nothing. */
async function wrongAt(page, how, where) {
  const e = await page.evaluate(paperEnd);
  const said = `${where} (${new URL(page.url()).pathname}): last line "${e.lastWords}" at ${e.last}, paper to ${e.end}, footer at ${e.foot}`;
  if (e.last == null) return `${where}: no line found`;
  if (how === PHONE) {
    const tall = e.tall > PHONE.viewport.height + 330; // longer than the window with the footer's own height: a short page is held to the window
    if (e.foot < e.last) return `under the footer: ${said}`;
    return tall && e.foot - e.last > 130 ? `more than the footer follows: ${said}` : null;
  }
  if (e.end == null) return `no paper: ${said}`;
  if (e.under != null) {
    if (Math.abs(e.under - e.over - TORN) > 2) return `room of ${e.over} over the sheet and ${e.under} under it: ${said}`;
    if (e.held) return e.end - e.last < LEAST ? `${e.end - e.last} px under the last line: ${said}` : null; // held to the window: longer than its text
  }
  // a page shorter than its bookmark ends with its own last line too, and the bookmark hangs on beside it (e2e/dossier-box-outline.spec.js: that side of it is torn)
  if (e.end - e.last < LEAST || e.end - e.last > MOST) return `${e.end - e.last} px under the last line: ${said}, bookmark to ${e.box}`;
  return e.end > e.foot ? `the paper runs under the footer: ${said}` : null;
}

/** The turns of the edges a settlement's sheet is read at. Turn 0, the tests' own, is one no reader is given on it (src/lib/edgeTurn.js: 12 in its place). */
const TURNS = [1, 2, 3, 4, 5];
const middle = (all) => [...all].sort((a, b) => a - b)[all.length >> 1];

/** The rows, from the window's head, at which the sheet's three torn edges are half gone: its dark bar's head, its paper's foot, the footer's head. */
async function edges(page) {
  const shots = [await page.screenshot()];
  await page.addStyleTag({ content: '.dossier-ground::after { visibility: hidden !important; }' });
  // the paper is taken away a frame or more after it is asked: until then the second picture still holds it, and nothing under it can be read
  for (let i = 0; i < 20; i += 1) {
    const y = await rows(page, [shots[0], await page.screenshot()]);
    if (y.bared > 10) return y;
    await page.waitForTimeout(100);
  }
  throw new Error('presence control: the paper was not taken away, so its foot cannot be read');
}
/** What two pictures of the window say, one with the sheet's paper and one without: the rows, and at how many places the paper lay on the painting 40 px over its foot. */
function rows(page, shots) {
  return page.evaluate(async (two) => {
    const read = async (s) => {
      const im = new Image(); im.src = `data:image/png;base64,${s}`; await im.decode();
      const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
      const x = c.getContext('2d'); x.drawImage(im, 0, 0); return x.getImageData(0, 0, im.width, im.height);
    };
    const [a, b] = await Promise.all(two.map(read));
    const sheet = document.querySelector('.dossier-ground'); const card = sheet.getBoundingClientRect(); const foot = document.querySelector('.parchment-bg > footer').getBoundingClientRect().top;
    const skin = getComputedStyle(sheet).getPropertyValue('--skin').trim(); const paperTone = [1, 3, 5].map((i) => parseInt(skin.slice(i, i + 2), 16)); // the side of the vellum this page lies on
    const at = (img, x, y) => { const i = 4 * (y * img.width + x); return [img.data[i], img.data[i + 1], img.data[i + 2]]; };
    const columns = (l, r) => Array.from({ length: Math.floor((r - l) / 7) }, (_, i) => Math.round(l + i * 7));
    const dark = (y, xs) => xs.filter((x) => { const [r, g, k] = at(a, x, y); return (r + g + k) / 3 < 90; }).length / xs.length;
    const first = (from, to, xs) => { for (let y = Math.round(from); y < to; y += 1) if (dark(y, xs) >= 0.5) return y; return null; };
    const under = columns(card.left + 60, card.right - 60); let paper = null; let bared = 0;
    for (let y = Math.round(card.bottom) - 40; y < foot && paper == null; y += 1) {
      let n = 0; let covered = 0;
      for (const x of under) { // how much of the paper lies on the painting, by what changes when it is taken away
        const q = at(b, x, y); const most = Math.abs(paperTone[0] - q[0]) + Math.abs(paperTone[1] - q[1]) + Math.abs(paperTone[2] - q[2]);
        if (most > 60) { const p = at(a, x, y); n += 1; covered += Math.min(1, (Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) + Math.abs(p[2] - q[2])) / most); }
      }
      if (y === Math.round(card.bottom) - 40) bared = n;
      if (n > 10 && covered / n < 0.5) paper = y;
    }
    return { bared, arrow: Math.round(document.querySelector('header').getBoundingClientRect().bottom), bar: first(card.top - 60, card.top + 40, under), paper, footer: first(foot - 60, foot + 30, columns(20, a.width - 20)) };
  }, shots.map((s) => s.toString('base64')));
}

for (const [width, height] of [[1024, 1366], [1920, 1080], [2560, 1440]]) {
  test(`at ${width} by ${height}: the painting shows as tall under a short page of a settlement as over it`, async ({ browser }) => {
    test.setTimeout(240_000);
    const how = { viewport: { width, height } };
    const { ctx, page } = await open(browser, how, SAVED, '/settlements/proof-save-1', `ends-rooms@${width}`);
    // RE-AIMED 2026-12-26: a torn edge lies some px higher or lower with each turn, and the room is one length for all of them. Old: turn 0 alone, which no
    // reader is given (7 px at 2560). New: the middle of five turns a reader is given, held to the same 6 px, and no one of them past 12.
    const off = [];
    for (const turn of TURNS) {
      await standAt(page, turn); // the last one laid is the one that holds
      await page.goto('/settlements/proof-save-1', { waitUntil: 'load', timeout: 45_000 }); await still(page);
      await page.locator('[aria-label="Dossier sections"] [role="tab"]').filter({ hasText: /^\s*Notes\s*$/ }).first().click();
      await still(page);
      await page.evaluate(() => window.scrollTo(0, 0));
      const e = await page.evaluate(paperEnd);
      expect(e.held, 'presence control: the page is shorter than the window').toBe(true);
      expect(e.end - e.last, 'presence control: its paper is held longer than its text').toBeGreaterThan(MOST);
      const y = await edges(page);
      expect(y.bar - y.arrow, 'presence control: the painting shows').toBeGreaterThan(30);
      off.push((y.footer - y.paper) - (y.bar - y.arrow));
    }
    const said = `the painting under the sheet less the painting over it, at turns ${TURNS.join(', ')}: ${off.join(', ')} px`;
    expect(Math.abs(middle(off)), said).toBeLessThanOrEqual(6);
    expect(Math.max(...off.map(Math.abs)), said).toBeLessThanOrEqual(12);
    await ctx.close();
  });
}

/** Where the site's own bar lies along the window's foot, that bar is the bottom ribbon a reader sees: the footer waits behind it. */
test('at 820 by 1180: the painting shows as tall between a short page of a settlement and the bar at the window\'s foot as over it', async ({ browser }) => {
  test.setTimeout(120_000);
  const { ctx, page } = await open(browser, { viewport: { width: 820, height: 1180 } }, SAVED, '/settlements/proof-save-1', 'ends-rooms@820');
  await page.locator('[aria-label="Dossier sections"] [role="tab"]').filter({ hasText: /^\s*Notes\s*$/ }).first().click();
  await still(page);
  await page.evaluate(() => window.scrollTo(0, 0));
  const r = await page.evaluate(() => {
    const bar = [...document.querySelectorAll('nav')].find((n) => getComputedStyle(n).position === 'fixed' && n.getBoundingClientRect().top > window.innerHeight / 2);
    const card = document.querySelector('.dossier-ground').getBoundingClientRect(); const main = document.querySelector('main#main-content').getBoundingClientRect();
    return { bar: bar ? bar.getBoundingClientRect().top : null, over: card.top - main.top, under: bar ? bar.getBoundingClientRect().top - card.bottom : null, footer: document.querySelector('.parchment-bg > footer').getBoundingClientRect().top };
  });
  expect(r.bar, 'presence control: the bar stands at the window\'s foot').not.toBeNull();
  expect(r.footer, 'the footer waits behind the bar').toBeGreaterThanOrEqual(r.bar);
  // the sheet's two torn edges alone, for the bar's own head is straight (siteWash.css, --sheet-room: 30 px with the footer's torn head of 13)
  expect(Math.abs(r.under - r.over - (TORN - 13)), `the room over the sheet, ${r.over} px, and from it to the bar, ${r.under} px`).toBeLessThanOrEqual(2);
  await ctx.close();
});

for (const [name, how] of [['1440 by 900', DESK], ['390 by 844', PHONE]]) {
  for (let part = 0; part < 3; part += 1) {
    test(`at ${name}: every public address, part ${part + 1} of 3`, async ({ browser }) => {
      test.setTimeout(240_000);
      const all = [...ADDRESSES, ...BELOW]; const mine = all.filter((_, i) => i % 3 === part);
      const { ctx, page, go } = await open(browser, how, { who: 'free', server: 'e2e' }, '/terms', `ends-${part}@${name}`);
      const wrong = []; const seen = new Set(); let read = 0;
      for (const path of mine) {
        await go(path);
        const at = new URL(page.url()).pathname;
        if (seen.has(at)) continue;
        seen.add(at);
        // no paper in the whole document; of the home page its own ground alone is asked (App.jsx's wrapper), for its lower scenes come late, on sheets of their own
        if (NO_PAPER.has(at)) { expect(await page.evaluate((s) => !document.querySelector(s), at === '/home' ? '.parchment-bg.page-wash' : '.page-wash'), `${at} stands on no paper`).toBe(true); continue; }
        const w = await wrongAt(page, how, path); read += 1;
        if (w) wrong.push(w);
      }
      expect(read, 'presence control: pages were read').toBeGreaterThan(5);
      expect(wrong).toEqual([]);
      await ctx.close();
    });
  }

  test(`at ${name}: every page of a saved settlement`, async ({ browser }) => {
    test.setTimeout(240_000);
    const { ctx, page } = await open(browser, how, SAVED, '/settlements/proof-save-1', `ends-saved@${name}`);
    const groups = page.locator('[aria-label="Dossier sections"] [role="tab"]');
    await groups.first().waitFor({ timeout: 45_000 });
    const wrong = []; let read = 0;
    for (let g = 0; g < await groups.count(); g += 1) {
      await groups.nth(g).click();
      const subs = page.locator('[aria-label="Dossier pages"] [role="tab"]');
      await subs.first().waitFor();
      for (let i = 0; i < await subs.count(); i += 1) {
        const id = String(await subs.nth(i).getAttribute('id')).replace(/^sf-tab-/, '');
        await subs.nth(i).click();
        await page.waitForFunction((t) => (document.querySelector(`#sf-panel-${t}`)?.textContent || '').length > 0, id, { timeout: 20_000 });
        await still(page);
        const w = await wrongAt(page, how, id); read += 1;
        if (w) wrong.push(w);
      }
    }
    expect(read, 'presence control: every page was opened').toBeGreaterThan(20);
    expect(wrong).toEqual([]);
    await ctx.close();
  });

  test(`at ${name}: a made draft, a shared settlement, one that is gone, and the forms`, async ({ browser }) => {
    test.setTimeout(240_000);
    const wrong = [];
    const look = async (p, path, where, act = async () => {}) => {
      const { ctx, page } = await open(browser, how, p, path, `ends-${where}@${name}`);
      await act(page); await still(page);
      const w = await wrongAt(page, how, where);
      if (w) wrong.push(w);
      await ctx.close();
    };
    await look({ server: 'e2e' }, '/forge', 'a made draft', ACTIONS.forgeTown);
    await look({ server: 'configured' }, `${CONFIGURED_URL}/gallery/dunham`, 'a shared settlement');
    await look({ server: 'configured' }, `${CONFIGURED_URL}/gallery/dunham`, 'a page shorter than its bookmark', async (page) => {
      await page.getByRole('tab', { name: /^Systems/ }).first().click();
      await page.locator('#sf-tab-viability').click();
      await page.locator('#sf-panel-viability h2, #sf-panel-viability .lk-page').first().waitFor();
      await still(page);
      if (how !== DESK) return;
      const e = await page.evaluate(paperEnd);
      expect(e.box, 'presence control: the bookmark ends lower than the page\'s last line').toBeGreaterThan(e.last);
      expect(e.tall, 'and the page is no longer than the window and the footer').toBeLessThan(DESK.viewport.height + 200);
    });
    await look({ server: 'configured' }, `${CONFIGURED_URL}/gallery/nobody-here`, 'a settlement that is gone');
    if (how === DESK) {
      await look({ who: 'free', server: 'e2e' }, '/forge', 'Designer mode', ACTIONS.modeBasic);
      await look(SAVED, '/settlements/proof-save-1', 'the change page', async (page) => {
        await page.locator('aside.lk-dr').getByRole('button', { name: 'Change settlement', exact: true }).click();
        await page.locator('[data-town-page="place"]').waitFor({ timeout: 20_000 });
      });
    }
    expect(wrong).toEqual([]);
  });

  test(`at ${name}: while a notice stands at the head of a page, short and long`, async ({ browser }) => {
    test.setTimeout(120_000);
    const { ctx, page, go } = await open(browser, how, { server: 'e2e' }, '/no-such-page', `ends-notice@${name}`);
    const wrong = [];
    for (const path of ['/no-such-page', '/terms', '/gallery']) {
      await go(path);
      const before = await page.evaluate(paperEnd);
      await page.evaluate(async () => { const m = await import('/src/store/index.js'); m.useStore.setState({ sessionEvicted: true }); }); // the dev server's own store: this device's session was signed out elsewhere
      await page.locator('.sf-notices .sf-notice').waitFor();
      await settle(page);
      const w = await wrongAt(page, how, `${path} with a notice`);
      if (w) wrong.push(w);
      expect((await page.evaluate(paperEnd)).last, `${path}: the notice stands above the page and moves it down`).toBeGreaterThan(before.last + 20);
    }
    expect(wrong).toEqual([]);
    await ctx.close();
  });
}
