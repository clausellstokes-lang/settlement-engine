/**
 * e2e/edges-turn.spec.js: ANOTHER EDGE AT EVERY LOAD, AND A SETTLEMENT ITS OWN (EDGES 1; the owner's order of 2026-12-25: "every time someone
 * loads up the page, it cycles through them to create the subtle variance", "for the whole website"). As a reader gets it (the door of
 * src/lib/edgeTurn.js at 'live'):
 * (a) another load, another edge of the page's paper and of the ribbon; the same edge after scrolling, after another page of the site and Back;
 * (b) a saved settlement the same paper, dark band and bookmark at ten loads, and at a phone the same number; a shared one the same;
 * (c) a fresh one keeps its edge as it is saved and as it is opened from the Library, and has its own from the next load;
 * (d) nothing is written on the device for it: the same keys and cookies as at turn 0, and no value of the turn in any of them;
 * (f) the bar has its dark whatever stands between it and the card as the card is mounted: the question before leaving, a refusal's notice;
 * (e) no picture is laid and then replaced: from its first frame on the dark band and the home page's sheets wear one edge.
 * The measures of the twelve edges themselves: e2e/edges-twelve.spec.js and scripts/generate-edge-turns.mjs.
 */
import { test, expect } from '@playwright/test';
import { makeSettlement, saveRecord, settle, stillInit, storageOf, seedOf, stubGalleryBackend } from './support/pageProof.js';
import { shot, standAt } from './support/edgeRead.js';
import { standsOnCreate } from './support/savedOnCreate.js';
import { CONFIGURED_URL } from '../playwright.config.js';

const FREE = {
  user: { id: 'mock-edges', email: 'maker@example.test', user_metadata: {} }, session: { access_token: 'mock-token' },
  tier: 'free', role: 'user', displayName: 'Maker', isFounder: false, needsVerification: false, emailNotifications: true,
};
/** What the page wears: the ribbon's shift, the paper's and the bookmark's offsets, the dark band's seeds. */
const worn = (page) => page.evaluate(() => {
  const w = /** @type {HTMLElement} */ (document.querySelector('.parchment-bg')), v = (/** @type {string} */ k) => w.style.getPropertyValue(k);
  const four = (/** @type {string} */ k) => ['l', 'r', 't', 'b'].map((s) => v(`--${k}-o${s}`)).join(' ');
  const bar = document.querySelector('[data-dark-bar]');
  const dark = bar ? [...getComputedStyle(bar).getPropertyValue('--dark-turned').matchAll(/seed%3D%22(\d+)/g)].map((m) => m[1]).join(' ') : '';
  return { ribbon: v('--ribbon-x'), paper: four('paper'), mark: four('mark'), dark, seconds: Math.floor(performance.timeOrigin / 1000) };
});
const opened = async (page, url) => { await page.goto(url, { waitUntil: 'load', timeout: 45_000 }); await settle(page); };
const withSave = async (page) => { const st = await makeSettlement(process.cwd()); await page.addInitScript(stillInit, { seed: seedOf('edges'), storage: storageOf({ who: 'free', seed: ['save'] }, st) }); return st; };

test('(a) another load, another edge; the same one after scrolling, another page and Back', async ({ page }) => {
  test.setTimeout(120_000);
  await standAt(page, 'live');
  await opened(page, '/terms');
  const first = await worn(page);
  expect(first.paper, 'presence control: the page wears its offsets').toMatch(/^\d+px \d+px \d+px \d+px$/);
  await page.evaluate(() => window.scrollTo(0, 1e6)); await page.waitForTimeout(300);
  expect(await worn(page), 'after scrolling').toEqual(first);
  await page.locator('footer').getByRole('link', { name: 'Privacy' }).or(page.locator('footer').getByRole('button', { name: 'Privacy' })).first().click();
  await expect(page).toHaveURL(/\/privacy$/);
  const other = await worn(page);
  expect(other.ribbon, 'the ribbon holds on another page').toBe(first.ribbon);
  expect(other.paper, 'another page another paper').not.toBe(first.paper);
  await page.goBack(); await expect(page).toHaveURL(/\/terms$/); await settle(page);
  expect(await worn(page), 'after Back').toEqual(first);
  let before = first, parted = 0;
  for (let i = 0; i < 4; i++) {
    await page.reload({ waitUntil: 'load' }); await settle(page);
    const now = await worn(page);
    // two loads a whole number of twelves apart have the page's turn in common; every other pair parts
    if ((now.seconds - before.seconds) % 12 !== 0) { parted++; expect(now.paper, `load ${i + 2}: another paper`).not.toBe(before.paper); }
    if (now.ribbon !== before.ribbon) parted++;
    before = now;
  }
  expect(parted, 'presence control: the loads part').toBeGreaterThanOrEqual(4);
});

test('(b) a saved settlement wears its own edge at ten loads, and the same number on a phone', async ({ browser }) => {
  test.setTimeout(180_000);
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage(); await withSave(page); await standAt(page, 'live');
  const own = async (p) => { await p.locator('[data-dark-bar]').waitFor({ timeout: 30_000 }); await expect.poll(async () => (await worn(p)).dark).not.toBe(''); const { ribbon: _r, seconds: _s, ...rest } = await worn(p); return rest; };
  await opened(page, '/settlements/proof-save-1');
  const first = await own(page);
  expect(first.dark, 'presence control: the dark band wears an image with three seeds').toMatch(/^\d+ \d+ \d+$/);
  for (let i = 0; i < 9; i++) { await page.reload({ waitUntil: 'load' }); expect(await own(page), `load ${i + 2}`).toEqual(first); }
  await ctx.close();
  const phone = await browser.newContext({ viewport: { width: 402, height: 874 }, isMobile: true, hasTouch: true });
  const small = await phone.newPage(); await withSave(small); await standAt(small, 'live');
  await opened(small, '/settlements/proof-save-1');
  const there = await own(small);
  expect({ paper: there.paper, mark: there.mark }, 'on a phone the same edge of the paper').toEqual({ paper: first.paper, mark: first.mark });
  await phone.close();
});

test('(b) a shared settlement wears its own edge at every load', async ({ page }) => {
  test.setTimeout(120_000);
  const st = await makeSettlement(process.cwd()); await stubGalleryBackend(page, st); await standAt(page, 'live');
  const seen = [];
  for (let i = 0; i < 3; i++) {
    await opened(page, `${CONFIGURED_URL}/gallery/dunham`);
    await page.locator('[data-dark-bar]').waitFor({ timeout: 30_000 });
    await expect.poll(async () => (await worn(page)).dark).not.toBe('');
    const { paper, mark, dark } = await worn(page); seen.push({ paper, mark, dark });
  }
  expect(seen[1]).toEqual(seen[0]); expect(seen[2]).toEqual(seen[0]);
});

test('(c) a fresh settlement keeps its edge as it is saved and opened from the Library; its own comes with the next load', async ({ page }) => {
  test.setTimeout(150_000);
  await page.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* private mode */ } }, FREE);
  await standAt(page, 'live');
  await page.goto('/create');
  await page.getByRole('button', { name: /^Forge a town/ }).click();
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 40_000 });
  await expect.poll(async () => (await worn(page)).dark).not.toBe('');
  const fresh = await worn(page);
  const more = page.locator('.lk-dr-row__more[data-part="actions"]');
  if (await more.isVisible()) await more.locator('summary').click();
  await page.locator('.lk-dr__verbs--draft').filter({ visible: true }).getByRole('button', { name: /^Save to Library$/ }).click();
  await expect(standsOnCreate(page)).toBeVisible({ timeout: 15_000 });
  await expect.poll(async () => (await worn(page)).dark, { message: 'saved, its page in the draft\'s place' }).toBe(fresh.dark);
  expect(await worn(page)).toEqual(fresh);
  const id = await page.evaluate(() => String((JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]')[0] || {}).id));
  await page.getByRole('navigation', { name: 'Primary' }).getByText('Library', { exact: true }).first().click();
  await page.locator('.lib-acts, .lib-pair').getByRole('button', { name: /^Visit/ }).first().click();
  await expect(page).toHaveURL(new RegExp(`/settlements/${id}`));
  await expect.poll(async () => (await worn(page)).dark, { message: 'opened from the Library' }).toBe(fresh.dark);
  expect((await worn(page)).paper).toBe(fresh.paper);
  await page.reload({ waitUntil: 'load' }); await settle(page);
  await expect.poll(async () => (await worn(page)).dark).not.toBe('');
  const next = await worn(page);
  expect(next.paper, 'its own from the next load').not.toBe(fresh.paper);
  await page.reload({ waitUntil: 'load' }); await settle(page);
  await expect.poll(async () => (await worn(page)).dark).toBe(next.dark);
  expect((await worn(page)).paper).toBe(next.paper);
});

test('(c) a saved settlement that was no draft here keeps its own under Forge\'s address, and after Back', async ({ page }) => {
  test.setTimeout(150_000);
  await withSave(page); await standAt(page, 'live');
  // what the card itself wears: on Forge the saved page hands its own edges over the wrapper's
  const own = async () => {
    await page.locator('.dossier-ground').waitFor({ timeout: 40_000 });
    await expect.poll(async () => (await worn(page)).dark).not.toBe('');
    const card = await page.evaluate(() => { const c = getComputedStyle(/** @type {Element} */ (document.querySelector('.dossier-ground'))); return ['paper', 'mark'].flatMap((k) => ['l', 'r', 't', 'b'].map((s) => c.getPropertyValue(`--${k}-o${s}`))).join(' '); });
    return { card, dark: (await worn(page)).dark };
  };
  await opened(page, '/settlements/proof-save-1');
  const first = await own();
  const wrapper = await worn(page);
  await page.locator('nav').getByRole('button', { name: 'Forge', exact: true }).filter({ visible: true }).first().click();
  await expect(standsOnCreate(page), 'its page stands on Forge').toBeVisible({ timeout: 40_000 });
  await expect(page).toHaveURL(/\/forge/);
  expect(await own(), 'under Forge\'s address').toEqual(first);
  await page.goBack(); // to Forge's form, which has a step of its own
  await expect(standsOnCreate(page)).toHaveCount(0);
  await page.goBack();
  await expect(page).toHaveURL(/\/settlements\/proof-save-1/);
  expect(await own(), 'after Back').toEqual(first);
  expect((await worn(page)).paper).toBe(wrapper.paper);
});

for (const [name, turn] of /** @type {const} */ ([['the first edge', 0], ['a turned one', 5]])) {
  test(`(f) the bar has its dark whatever stands between it and the card as the card is mounted (${name})`, async ({ page }) => {
    test.setTimeout(150_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await standAt(page, turn);
    /** The bar's middle as painted, its three seeds, and how far the card's top lies from the bar's. */
    const bar = async () => {
      const b = await page.evaluate(() => {
        const e = /** @type {Element} */ (document.querySelector('[data-dark-bar]')), r = e.getBoundingClientRect(), c = /** @type {Element} */ (document.querySelector('.dossier-ground')).getBoundingClientRect();
        return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), off: Math.round(Math.abs(c.top - r.top)), image: (getComputedStyle(e, '::before').borderImageSource.match(/seed%3D%22\d+/g) || []).length };
      });
      return { ...b, dark: Math.max(...(await shot(page)).rgb(b.x, b.y)) };
    };
    const film = async () => {
      await page.goto('/forge');
      await page.getByRole('button', { name: /^Forge a (town|settlement)$/ }).click();
      await page.locator('.pr-forge__sheet').waitFor({ timeout: 40_000 });
    };
    const stands = async (/** @type {string} */ when) => {
      await expect(page.locator('[role="tabpanel"]').first()).toBeVisible({ timeout: 60_000 });
      await page.waitForTimeout(900);
      const b = await bar();
      expect(b.image, `${when}: the band is laid`).toBe(3);
      expect(b.dark, `${when}: the bar is dark`).toBeLessThan(60);
      return b;
    };
    const question = page.locator('[data-question]');
    await film();
    await page.locator('nav').getByRole('button', { name: 'Library', exact: true }).filter({ visible: true }).first().click();
    await expect(question, 'asked while the film plays').toContainText('Leave without saving?');
    await stands('the question open');
    await expect(question, 'presence control: the question stands between the bar and the card').toBeVisible();
    await page.keyboard.press('Escape');
    await expect(question).toHaveCount(0);
    expect((await stands('the question gone')).off, 'the card begins at the bar\'s top again').toBeLessThanOrEqual(1);

    // a refusal's notice, raised while the film plays; the day's one free town is another visitor's
    await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
    await film();
    await page.evaluate(async () => { const { useStore } = await import('/src/store/index.js'); useStore.setState({ lastRefusal: { reason: 'dailyCap' } }); });
    await stands('the notice open');
    const notice = page.locator('.lk-sheet-place > [role="alert"], .lk-sheet-place > :has([role="alert"])').first();
    await expect(notice, 'presence control: the notice stands between the bar and the card').toBeVisible();
    await page.evaluate(async () => { const { useStore } = await import('/src/store/index.js'); useStore.setState({ lastRefusal: null }); });
    await expect(notice).toHaveCount(0);
    expect((await stands('the notice gone')).off, 'the card begins at the bar\'s top again').toBeLessThanOrEqual(1);
    // and where no band was laid at all the sheet of style gives the first edge
    await page.evaluate(() => /** @type {HTMLElement} */ (document.querySelector('[data-dark-bar]')).style.removeProperty('--dark-turned'));
    await stands('no band laid');
  });
}

test('(d) nothing is written on the device', async ({ browser }) => {
  test.setTimeout(150_000);
  const kept = async (/** @type {any} */ turn) => {
    const ctx = await browser.newContext(); const page = await ctx.newPage(); await withSave(page); await standAt(page, turn);
    let edge = '';
    for (const path of ['/terms', '/home', '/settlements/proof-save-1']) { await opened(page, path); await page.waitForTimeout(500); edge += ` ${Object.values(await worn(page)).join(' ')}`; }
    const out = await page.evaluate(() => ({ local: { ...localStorage }, session: { ...sessionStorage }, cookie: document.cookie }));
    const cookies = (await ctx.cookies()).map((c) => c.name).sort();
    await ctx.close();
    return { keys: [Object.keys(out.local).sort(), Object.keys(out.session).sort(), cookies], text: JSON.stringify(out), edge };
  };
  const still = await kept(0), live = await kept('live');
  expect(still.keys[0].length, 'presence control: the device keeps something').toBeGreaterThan(0);
  expect(live.keys).toEqual(still.keys);
  expect(live.edge.length, 'presence control: the pages wore an edge').toBeGreaterThan(60);
  expect(live.text).not.toMatch(/paper-o|ribbon-x|edge[-_]?turn/i); // anchored: the device is found to keep something above
});

for (const [name, path, sel, pseudo, prop] of /** @type {const} */ ([
  ['a fresh settlement\'s dark band', '/forge', '[data-dark-bar]', '::before', 'borderImageSource'],
  ['a settlement\'s dark band', '/settlements/proof-save-1', '[data-dark-bar]', '::before', 'borderImageSource'],
  ['the home page\'s second sheet', '/home', '#voice .sf-home-sheet', '::before', 'maskImage'],
  ['the home page\'s fog', '/home', '#voice', '::before', 'maskImage'],
  ['the ribbon', '/terms', 'footer', '::before', 'maskPosition'],
])) {
  test(`(e) ${name} wears one edge from its first frame on`, async ({ page }) => {
    test.setTimeout(90_000);
    await withSave(page); await standAt(page, 5);
    await page.addInitScript(([s, p, k]) => {
      const seen = /** @type {any} */ (window).__seen = []; let last = null;
      // at the head of a frame the styles are what the frame before painted
      const read = () => {
        const e = document.querySelector(s);
        if (e) { const cs = /** @type {any} */ (getComputedStyle(e, p)), v = cs.content === 'none' ? 'none' : String(cs[k]); if (v !== last) { last = v; seen.push(v); } }
        requestAnimationFrame(read);
      };
      requestAnimationFrame(read);
    }, [sel, pseudo, prop]);
    await opened(page, path);
    if (path === '/forge') await page.getByRole('button', { name: /^Forge a (town|settlement)$/ }).click();
    await page.locator(sel).first().waitFor({ state: 'attached', timeout: 40_000 });
    if (path === '/forge') await page.locator('[role="tabpanel"]').first().waitFor({ timeout: 40_000 });
    await page.waitForTimeout(1500);
    const seen = await page.evaluate(() => /** @type {any} */ (window).__seen);
    const drawn = seen.filter((/** @type {string} */ v) => v !== 'none' && !/^(0% 0%|0px 0px)$/.test(v));
    expect(drawn.length, `one edge, seen: ${seen.map((/** @type {string} */ v) => `${v.length}:${(/seed%3D%22\d+/.exec(v) || [v.slice(0, 40)])[0]}`).join(' | ')}`).toBe(1);
  });
}
