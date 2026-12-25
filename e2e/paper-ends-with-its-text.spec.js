/**
 * e2e/paper-ends-with-its-text.spec.js: THE PAPER ENDS WITH ITS TEXT ON EVERY PAGE (the owner, 2026-12-25: "the bottom of the paper
 * should only be as low as the text", then "make sure to correct this for every page on the site"; styles/siteWash.css's foot).
 *
 * At the desk (1440 by 900) the paper's end, where its torn foot is wholly gone, lies between 60 and 150 px below the last line of the
 * page, long or short, and the painting shows under it: the footer begins below the paper's end. At a phone's width (390 by 844), whose
 * ground is the paper's own tone, nothing but the footer follows the last line: a page longer than the window ends within 130 px of it.
 * Every public address is read from the site's own table (lib/routes.js), so a new page is held from its first day; then every page of a
 * saved settlement, a made draft, a shared one and one that is gone, the account, the change page, Designer mode, and a page with a notice raised.
 */
import { test, expect } from '@playwright/test';
import { ROUTES } from '../src/lib/routes.js';
import { CONFIGURED_URL } from '../playwright.config.js';
import { makeSettlement, prepare, settle, ACTIONS } from './support/pageProof.js';
import { paperEnd } from './support/paperEnd.js';

test.skip(({ browserName, isMobile }) => browserName !== 'chromium' || isMobile, 'Chromium: it sets its own windows');

const DESK = { viewport: { width: 1440, height: 900 } };
const PHONE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };
const [LEAST, MOST] = [60, 150];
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
  // a page shorter than its bookmark ends with its own last line too, and the bookmark hangs on beside it (e2e/dossier-box-outline.spec.js: that side of it is torn)
  if (e.end - e.last < LEAST || e.end - e.last > MOST) return `${e.end - e.last} px under the last line: ${said}, bookmark to ${e.box}`;
  return e.end > e.foot ? `the paper runs under the footer: ${said}` : null;
}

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
        if (NO_PAPER.has(at)) { expect(await page.evaluate(() => !document.querySelector('.page-wash')), `${at} stands on no paper`).toBe(true); continue; }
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
