/**
 * e2e/every-page-uses-its-paper.spec.js: THE LAW OF SPACE, HELD ON THE SITE (src/styles/siteWash.css `--frame-max`; siteGrammar.css, THE
 * LAW OF SPACE; src/config/pageBackgrounds.js, WASH_WIDTHS). The owner, 2026-12-25: "I want every page to have that wider paper view
 * (with the exception of the dossier which is appropriate for its tasks)"; "it should scale with either zoom, screen dimensions, etc".
 *
 * Every public address of the site (the site map's own list, scripts/generate-sitemap.mjs), the pages the site map leaves out that stand
 * on the paper, and the Library and Account signed in by the site's mock, at 320, 620, 768, 1440 and 2560 px:
 * - THE PAPER is the law's: 1040 px, or 64 hundredths of a wider window, 1480 px at the most; in a window narrower than that, the
 *   window less 24 px on each side; at a phone's width the whole window;
 * - NO SIDEWAYS SCROLL;
 * - EVERY LINE GOES TO THE PAPER'S END: no text of two lines or more ends short of it with nothing beside it (support/paperSpace.js).
 * And THE PAPER THAT IS PAINTED lies about its sheet (the last cases): the measures above read the sheet's box, not the layer drawn for it.
 * A settlement's page is not here: its paper is the dossier's own.
 *
 * IT STANDS IN PLACE OF e2e/page-widths-rule.spec.js, which held the rule of 2026-12-19 of two widths (a reading sheet of 666 px, a
 * working sheet of 1040): every address of its two lists is in this file's, its narrow pages now on the one paper; and its measure of a
 * worked page, whose words fill the paper from edge to edge at 1440, is kept as it was (FILLED).
 */
import { test, expect } from '@playwright/test';
import { staticUrls, galleryHubUrls, compendiumEntryUrls } from '../scripts/generate-sitemap.mjs';
import { AUTH, stubGalleryBackend } from './support/pageProof.js';
import { shortLines } from './support/paperSpace.js';

const WIDTHS = [[320, 568], [620, 900], [768, 1024], [1440, 900], [2560, 1440]];
const PAPER = '.sg-sheet, .sf-home-sheet';

/** Pages still being fitted, each with its reason: none, since every page's work was joined (2026-12-25). A page listed here is not read. */
const STILL_BEING_FITTED = [];
const beingFitted = (path) => STILL_BEING_FITTED.some(([page]) => page.test(path));

const paths = (urls) => urls.map((u) => new URL(u.loc).pathname);
const ENTRIES = paths(compendiumEntryUrls());
/** On the local site: the site map's pages, then what it leaves out. */
const PAGES = [
  ...paths(staticUrls()).filter((p) => !p.startsWith('/gallery')),
  '/create?mode=basic', '/create?mode=advanced', '/refunds', '/feedback', '/verify-email', '/confirm-email', '/set-new-password', '/checkout/success', '/screen', '/search', '/no-such-page-here',
  '/settlements', '/first-hundred', '/founders',
].filter((p, i, all) => all.indexOf(p) === i);
/** On the site with a backend, its Gallery answered from fixed data. */
const GALLERY = ['/gallery', ...paths(galleryHubUrls()), '/gallery/by/MarrowQuill', '/gallery/no-such-town'];
/** Signed in: the Library with nothing saved, with six settlements and at an address it does not hold, and the Account. */
const SIGNED_IN = [['/settlements', []], ['/settlements', ['Ashford', 'Brindle', 'Coldwater', 'Dunmere', 'Eastmere', 'Fallowby']],
  ['/settlements/not-held-here', ['Ashford', 'Brindle']], ['/account', []]];
/** The pages of running text and of the Compendium whose words fill the paper at 1440, as the worked pages' do. */
const READ = ['/terms', '/privacy', '/refunds', '/about/what-this-is', '/about/guide', '/roadmap', '/compendium/institutions', '/compendium/economy', '/compendium/tier-thorp'];
/** The worked pages whose words fill the paper at 1440 (the measure of the rule before), and the pages that are read. */
const FILLED = [...READ.map((path) => [path]), ['/create'], ['/create?mode=basic'], ['/create?mode=advanced'], ['/settlements', AUTH.paid], ['/pricing'], ['/account', AUTH.paid], ['/compendium'], ['/search']];
const FILLED_GALLERY = ['/gallery', '/gallery/tier/village'];

const paperWidth = (w) => (w <= 600 ? w : Math.min(Math.max(1040, Math.min(0.64 * w, 1480)), w - 48));
const saved = (names) => names.map((name, i) => ({
  id: `s${i}`, name, tier: 'town', timestamp: '2026-11-01T00:00:00.000Z',
  settlement: { id: `s${i}`, name, tier: 'town', population: 1500, config: {}, institutions: [], powerStructure: { factions: [], conflicts: [] }, npcs: [],
    economicState: { prosperity: 'Comfortable', primaryExports: [], primaryImports: [], activeChains: [] }, activeConditions: [], neighbourNetwork: [] },
  campaignState: { phase: 'draft', eventLog: [], locks: {} },
}));

async function signIn(page, auth, names = []) {
  await page.addInitScript(([a, s]) => {
    try { localStorage.setItem('settlement_mock_auth', a); localStorage.setItem('dnd_settlement_saves', s); } catch { /* none */ }
  }, [JSON.stringify(auth), JSON.stringify(saved(names))]);
}

/** Wait for the page itself: its code, its faces, and a height that holds. */
async function arrive(page) {
  await page.waitForFunction(() => !document.querySelector('[data-sf-route-loading]') && (document.querySelector('main')?.innerText || '').trim().length > 0, null, { timeout: 60_000 });
  await page.evaluate(async () => {
    await document.fonts.ready;
    let last = -1;
    for (let i = 0, still = 0; i < 120 && still < 5; i += 1) {
      await new Promise((r) => requestAnimationFrame(r));
      const h = document.documentElement.scrollHeight; still = h === last ? still + 1 : 0; last = h;
    }
  });
}
/** A page at its address: opened, or reached inside the site already open. */
async function open(page, path, inside) {
  if (inside) await page.evaluate((to) => { history.pushState({}, '', to); dispatchEvent(new PopStateEvent('popstate')); }, path);
  else await page.goto(path);
  await arrive(page);
}

const read = (sel) => ({
  over: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  papers: [...document.querySelectorAll(sel)].filter((p) => !p.parentElement.closest(sel)).map((p) => Math.round(p.getBoundingClientRect().width)),
});

/** What is wrong with the page that is open, at every width. `bare`: a width at which it has no paper. */
async function faults(page, path) {
  const out = [];
  for (const [width, height] of WIDTHS) {
    await page.setViewportSize({ width, height });
    // the home page on a phone is its opening picture alone
    const bare = path === '/' && width < 640;
    if (!bare) await page.locator(PAPER).first().waitFor({ state: 'visible', timeout: 20_000 }).catch(() => {});
    await arrive(page);
    const at = `${path} at ${width}`;
    const r = await page.evaluate(read, PAPER);
    if (r.over > 0) out.push(`${at}: scrolls sideways by ${r.over} px`);
    if (bare) continue;
    if (!r.papers.length) out.push(`${at}: no paper`);
    for (const w of r.papers) if (Math.abs(w - paperWidth(width)) > 2) out.push(`${at}: the paper is ${w} px wide, not ${Math.round(paperWidth(width))}`);
    for (const l of await page.evaluate(shortLines, PAPER)) out.push(`${at}: "${l.t}" is ${l.w} px wide of ${l.free} (${l.c}; max-width ${l.mw})`);
  }
  return out.length > 40 ? [...out.slice(0, 40), `and ${out.length - 40} more`] : out;
}

test.beforeEach(({ page: _page }, testInfo) => { test.skip(testInfo.project.name === 'mobile-safari', 'the width is set by the case'); });

test.describe('every page uses its paper', () => {
  for (const path of PAGES.filter((p) => !beingFitted(p))) {
    test(path, async ({ page }) => {
      test.setTimeout(120_000);
      await open(page, path);
      expect(await faults(page, path)).toEqual([]);
    });
  }
  for (const [path, names] of SIGNED_IN.filter(([p]) => !beingFitted(p))) {
    test(`${path}, signed in${names.length ? `, ${names.length} settlements saved` : ''}`, async ({ page }) => {
      test.setTimeout(120_000);
      await signIn(page, AUTH.paid, names);
      await open(page, path);
      if (names.length) await expect(page.getByRole('button', { name: /^Open / })).toHaveCount(names.length);
      expect(await faults(page, path)).toEqual([]);
    });
  }
  test('/create, the first screen after the day\'s free town', async ({ page }) => {
    test.setTimeout(120_000);
    await page.addInitScript(() => localStorage.setItem('sf.anon.gens', JSON.stringify({ date: new Date().toISOString().slice(0, 10), full: 1, reroll: 2 })));
    await open(page, '/create');
    await expect(page.getByRole('heading', { name: 'Plans' }).or(page.getByText('Plans', { exact: true })).first(), 'presence control: the two plans stand there').toBeVisible();
    expect(await faults(page, '/create at the day\'s cap')).toEqual([]);
  });
  // the Compendium's entries, one after another inside the open site, a part of the list to a case
  const PART = 40;
  const entries = ENTRIES.filter((p) => !beingFitted(p));
  for (let i = 0; i < entries.length; i += PART) {
    test(`the Compendium's entries ${i + 1} to ${Math.min(i + PART, entries.length)}`, async ({ page }) => {
      test.setTimeout(300_000);
      const out = [];
      for (const [n, path] of entries.slice(i, i + PART).entries()) { await open(page, path, n > 0); out.push(...await faults(page, path)); }
      expect(out).toEqual([]);
    });
  }
});

test.describe('every page of the Gallery uses its paper', () => {
  test.use({ baseURL: 'http://localhost:5174' });
  for (const path of GALLERY.filter((p) => !beingFitted(p))) {
    test(path, async ({ page }) => {
      test.setTimeout(120_000);
      await stubGalleryBackend(page, {});
      await open(page, path);
      if (path.startsWith('/gallery/by/')) await expect(page.getByRole('heading', { name: 'Settlements by MarrowQuill', exact: true }), 'presence control: the maker has a page').toBeVisible({ timeout: 20_000 });
      expect(await faults(page, path)).toEqual([]);
    });
  }
});

test.describe('a shared settlement on its way stands on the paper', () => {
  test.use({ baseURL: 'http://localhost:5174' });
  test('the wait, at every width', async ({ page }) => {
    test.setTimeout(120_000);
    await stubGalleryBackend(page, {});
    await page.route('**/rpc/get_gallery_dossier*', () => { /* never answered */ });
    await open(page, '/gallery/dunham');
    await expect(page.locator(PAPER).getByText('Opening the settlement…')).toBeVisible();
    expect(await faults(page, '/gallery/dunham')).toEqual([]);
  });
});

/** In the page: how far the painted paper reaches past its sheet's box on each side (negative: it ends inside the box); null if none is painted. */
function painted(sel) {
  const sheet = document.querySelector(sel); const s = sheet.getBoundingClientRect();
  for (let e = sheet; e && e.id !== 'root'; e = e.parentElement) {
    for (const q of ['::before', '::after']) {
      const c = getComputedStyle(e, q);
      if (c.content === 'none' || c.position !== 'absolute' || c.maskImage === 'none') continue;
      let from = e; while (getComputedStyle(from).position === 'static') from = from.parentElement;
      const r = from.getBoundingClientRect(); const f = getComputedStyle(from); const px = parseFloat;
      const left = r.left + px(f.borderLeftWidth) + px(c.left); const top = r.top + px(f.borderTopWidth) + px(c.top);
      return { left: s.left - left, right: left + px(c.width) - s.right, head: s.top - top, foot: top + px(c.height) - s.bottom };
    }
  }
  return null;
}
test.describe('the painted paper lies about its sheet: its torn sides run past the box and end there', () => {
  // an ordinary page, the Library's list, and the list at an address it does not hold. A torn head or foot is 130 px at the most; a side fades slowly and long
  // since the chair's cure of 2026-12-25 (siteWash.css: up to 160 px more, and never nearer the window's edge than 24 px)
  for (const path of ['/pricing', '/settlements', '/settlements/not-held-here']) {
    test(path, async ({ page }) => {
      test.setTimeout(120_000);
      await signIn(page, AUTH.paid, ['Ashford', 'Brindle']);
      await open(page, path);
      for (const [width, height] of WIDTHS) {
        await page.setViewportSize({ width, height });
        await arrive(page);
        await expect.poll(() => page.evaluate(painted, PAPER), { message: `${path} at ${width}: a paper is painted` }).not.toBeNull();
        for (const [side, past] of Object.entries(await page.evaluate(painted, PAPER))) {
          expect(past, `${path} at ${width}: past the sheet's ${side}`).toBeGreaterThan(0);
          const most = side === 'left' || side === 'right' ? Math.max(130, Math.min(290, (width - paperWidth(width)) / 2 - 24 + 1)) : 130;
          expect(past, `${path} at ${width}: past the sheet's ${side}`).toBeLessThanOrEqual(most);
        }
      }
    });
  }
});

/** In the page: how far its words reach, the outermost fiftieth each side left out; `tiles`: a tile reaches as far as its picture. */
function reach(tiles) {
  const main = document.querySelector('main') || document.body;
  const L = []; const R = [];
  const w = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  let n;
  while ((n = w.nextNode())) {
    if (!n.textContent.trim()) continue;
    const el = n.parentElement;
    if (!el || el.closest('header,footer,nav[aria-label="Main"],[aria-hidden="true"]')) continue;
    range.selectNodeContents(n);
    for (const rc of range.getClientRects()) { if (rc.width < 1 || rc.height < 1) continue; L.push(rc.left); R.push(rc.right); }
  }
  if (tiles) for (const p of main.querySelectorAll('a > img')) { const rc = p.getBoundingClientRect(); if (rc.width > 1) { L.push(rc.left); R.push(rc.right); } }
  L.sort((a, b) => a - b); R.sort((a, b) => a - b);
  const q = (arr, f) => (arr.length ? Math.round(arr[Math.min(arr.length - 1, Math.floor(arr.length * f))]) : null);
  return [q(L, 0.02), q(R, 0.98)];
}
/** In the page: whether any text of it runs to a second line, and where the room of each ends. */
function textRooms() {
  const texts = [...document.querySelectorAll('main :is(p, dd)')].filter((el) => el.innerText.trim() && !el.querySelector('p, dd, ul, dl') && el.getBoundingClientRect().width > 1);
  const rows = (el) => { const g = document.createRange(); g.selectNodeContents(el); const r = [...g.getClientRects()].filter((c) => c.width > 1); return r.some((c) => c.top > r[0].bottom - 2); };
  return { runs: texts.some(rows), rooms: texts.map((el) => Math.round(el.getBoundingClientRect().right)) };
}
async function fills(page, path) {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page, path);
  await page.locator(PAPER).first().waitFor();
  const [from, to] = await page.evaluate(reach, path === '/compendium');
  // the paper stands from 200 to 1240, its words' room from 240 to 1200
  expect(from, `${path}: its words start at the paper's left`).toBeLessThanOrEqual(256);
  // a page whose every text ends on its first line reaches only as far as its longest line: there the room each text stands in is read, which a longer one would fill
  const { runs, rooms } = await page.evaluate(textRooms);
  if (to < 1144 && !runs) {
    expect(rooms.length, `${path}: control, its texts are read`).toBeGreaterThan(5);
    expect(Math.min(...rooms), `${path}: a text's room ends short of the paper`).toBeGreaterThanOrEqual(1144);
    return;
  }
  expect(to, `${path}: its words reach the paper's right`).toBeGreaterThanOrEqual(1144);
}
test.describe('a worked page, and a page that is read, fills its paper from edge to edge, at 1440', () => {
  for (const [path, auth] of FILLED.filter(([p]) => !beingFitted(p))) {
    test(`${path}${auth ? ', signed in' : ''}`, async ({ page }) => {
      test.setTimeout(120_000);
      if (auth) await signIn(page, auth);
      await fills(page, path);
    });
  }
});
test.describe('the Gallery, with tiles, fills its paper from edge to edge, at 1440', () => {
  test.use({ baseURL: 'http://localhost:5174' });
  for (const path of FILLED_GALLERY) {
    test(path, async ({ page }) => {
      test.setTimeout(120_000);
      await stubGalleryBackend(page, {});
      await fills(page, path);
    });
  }
});
