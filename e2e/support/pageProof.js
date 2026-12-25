/**
 * e2e/support/pageProof.js — HOW A PAGE IS TAKEN STILL AND HOW ITS PRINTED WORDS ARE COUNTED: one
 * module for the proof tool (docs/chair/2026-12-08/seventeenth/rebuild-guard/tools/proofPages.mjs)
 * and the words ceiling (e2e/page-words.spec.js), so both set a page up alike and count it alike.
 * REBUILD-GUARD 1, 2026-12-08.
 *
 * WHAT IS COUNTED. What a reader sees, in a real browser after layout: `innerText`, which leaves
 * out what CSS hides (display none, visibility hidden, a closed <details>), with two more things
 * set aside first, because a reader does not see them: an element at opacity 0, and a box
 * parked where no one looks (a screen-reader-only box: positioned, at most 1.5 px square and
 * clipped; or a box laid wholly above or left of the document, as a skip link waits until it is
 * focused). An inline box set off from the word beside it by its own margin, padding or border,
 * with no space in the source, is read with a space between (a reader sees two words; innerText
 * runs them together: "content" + a mark "Under development" read "contentUnder").
 * The page's own words are those inside <main id="main-content">; the shell's are the
 * rest of <body> (the header, the footer, the floating controls, banners and dialogs outside
 * main). The header's station names are painted into its picture, so they are not text.
 *
 * A WORD is a run that starts with a letter: /[A-Za-z][A-Za-z'’-]*\/ — the study's own counter
 * (site-look-research/tools/anatomy.cjs), so figures, prices and signs are not words.
 *
 * WHAT HOLDS A PAGE STILL (`prepare`): Date fixed at FIXED_TIME (timers run); Math.random,
 * crypto.getRandomValues and crypto.randomUUID drawn from one seeded stream per page, set before
 * any script of the page runs; motion reduced; every request that leaves the machine refused; the
 * configured build's backend answered from fixed data (`stubGalleryBackend`).
 *
 * Not a spec file: Playwright's default testMatch does not collect it.
 */
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

/** The fixed clock of every page taken (Date only). */
export const FIXED_TIME = '2026-12-01T12:00:00Z';
/** The seed of the one saved settlement a 'save' state lays down. */
export const SAVE_SEED = 'proof-guard-1';
/** Where the configured build believes its backend lives (playwright.config.js :5174 uses it too). */
export const MOCK_HOST = 'mock.supabase.co';

/** The mock-auth records (the e2e build's own seam, localStorage `settlement_mock_auth`). */
export const AUTH = Object.freeze({
  free: { user: { id: 'proof-free', email: 'gm@example.test', user_metadata: {} }, session: { access_token: 'mock-token' }, tier: 'free', role: 'user', displayName: 'Wanderer', isFounder: false, needsVerification: false, emailNotifications: true },
  paid: { user: { id: 'proof-paid', email: 'paid@example.test', user_metadata: {} }, session: { access_token: 'mock-token' }, tier: 'premium', role: 'user', displayName: 'Cartographer', isFounder: false, needsVerification: false, emailNotifications: true },
});

// ── fixtures ──

/** One village made by the tree's own engine on the landing button's road, from a fixed seed. */
export async function makeSettlement(tree) {
  const m = await import(pathToFileURL(join(tree, 'scripts/generate-landing-fixture.mjs')).href);
  return JSON.parse(JSON.stringify(m.birthOnTheButtonsRoad(m.forgeConfigFor('village'), SAVE_SEED)));
}

/** The saved-settlement record the local saves service keeps (src/lib/saves.js, local backend). */
export function saveRecord(st) {
  return {
    id: 'proof-save-1', name: st.name, tier: st.tier, timestamp: FIXED_TIME,
    settlement: { ...st, id: 'proof-save-1' },
    campaignState: { phase: 'draft', eventLog: [], locks: {} },
  };
}

/** Answer the configured build's backend from fixed data (the study's cap-v2.cjs method). */
export async function stubGalleryBackend(page, st) {
  const names = ['Dunham', 'Cnocby', 'Mossgate', 'Black Crag', 'Harrowmere', 'Ashford'];
  const tiers = ['town', 'village', 'town', 'city', 'hamlet', 'village'];
  const tile = (i) => ({ id: `srv-${i}`, public_slug: names[i].toLowerCase().replace(/ /g, '-'), name: names[i], tier: tiers[i], published_at: `2026-11-0${i + 1}T10:00:00Z`, view_count: 12 * (i + 1), is_curated: false, gallery_description: '', gallery_image_url: '', gallery_tags: [], population: st.population || 900, data: { ...st, name: names[i] }, author_name: 'A game master', net_votes: i, total_count: 6, terrain: 'river' });
  await page.route(`https://${MOCK_HOST}/**`, async (r) => {
    const m = /rpc\/([a-z_]+)/.exec(r.request().url());
    const fn = m ? m[1] : '';
    let pd = {};
    try { pd = r.request().postDataJSON() || {}; } catch { pd = {}; }
    let body = [];
    if (fn === 'list_gallery_dossiers') body = names.map((_, i) => tile(i));
    else if (fn === 'get_gallery_dossier') body = pd.dossier_slug === 'dunham' ? [tile(0)] : [];
    else if (fn === 'get_unlisted_dossier') body = pd.p_slug === 'party-dunham' ? { id: 'srv-0', name: 'Dunham', tier: 'town', slug: 'party-dunham', dossier: st, author_name: 'A game master', is_owner: false, live: false } : null;
    else if (fn === 'list_gallery_by_maker_name') body = { maker_name: pd.maker_name, settlement_count: names.length, settlements: names.map((_, i) => ({ ...tile(i), author_name: pd.maker_name })), takes_messages: false };
    else if (/^get_/.test(fn)) body = null;
    await r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
  });
}

// ── in the page ──

/** Runs before any script of the page: a seeded Math.random, the storage states. */
export function stillInit({ seed, storage }) {
  if (!sessionStorage.getItem('__proof_init')) {
    sessionStorage.setItem('__proof_init', '1');
    try { localStorage.clear(); } catch { /* none */ }
    for (const [k, v] of Object.entries(storage)) { try { localStorage.setItem(k, v); } catch { /* none */ } }
  }
  let a = seed >>> 0;
  Math.random = function random() {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  // The seeds the app mints for a new town and its ids (src/kernel/prng.js :: generateSeed reads
  // crypto.getRandomValues; ids read crypto.randomUUID) come from the same seeded stream.
  const rand = Math.random;
  if (globalThis.crypto) {
    try {
      Object.defineProperty(globalThis.crypto, 'getRandomValues', { configurable: true, value: (arr) => { const b = new Uint8Array(arr.buffer, arr.byteOffset, arr.byteLength); for (let i = 0; i < b.length; i += 1) b[i] = Math.floor(rand() * 256); return arr; } });
      Object.defineProperty(globalThis.crypto, 'randomUUID', { configurable: true, value: () => 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => { const r = Math.floor(rand() * 16); return (c === 'x' ? r : (r & 3) | 8).toString(16); }) });
    } catch { /* left as it is */ }
  }
}

/** Wait until the route has loaded and the document has held its height for ten frames. */
export async function settle(page, { loading = false } = {}) {
  if (!loading) await page.waitForFunction(() => !document.querySelector('[data-sf-route-loading]'), null, { timeout: 20000 }).catch(() => {});
  await page.evaluate(async () => {
    await document.fonts.ready;
    const frame = () => new Promise((r) => requestAnimationFrame(() => r()));
    let last = -1; let stable = 0;
    for (let i = 0; i < 600 && stable < 10; i += 1) {
      await frame();
      const h = document.documentElement.scrollHeight;
      stable = h === last ? stable + 1 : 0; last = h;
    }
  });
}

/** Wait until the page's late parts are in and the settlement's bar and first tab have held their place for a second and more: a town
 * just made moves by a pixel or two after `settle`, and two pictures taken across the move do not match. */
export async function atRest(page) {
  await page.waitForLoadState('networkidle');
  await page.evaluate(async () => {
    const at = () => ['[data-dark-bar]', '[role="tab"]', '[role="tabpanel"]'].map((q) => document.querySelector(q)?.getBoundingClientRect().top.toFixed(1)).join();
    let last = null; let still = 0;
    for (let i = 0; i < 60 && still < 5; i += 1) {
      const now = at(); still = now === last ? still + 1 : 0; last = now;
      await new Promise((r) => setTimeout(r, 250));
    }
  });
}

/** Scroll through once (lazy pictures load), then await every picture, face and film. */
export async function loadEverything(page) {
  await page.evaluate(async () => {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const step = Math.max(200, Math.floor(innerHeight * 0.8));
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) { scrollTo(0, y); await wait(60); }
    scrollTo(0, document.documentElement.scrollHeight); await wait(120);
    scrollTo(0, 0); await wait(60);
    for (const img of Array.from(document.images)) {
      img.loading = 'eager';
      if (!img.complete) await new Promise((r) => { img.addEventListener('load', r, { once: true }); img.addEventListener('error', r, { once: true }); setTimeout(r, 8000); });
      try { await img.decode(); } catch { /* a broken picture stays broken */ }
    }
    for (const v of Array.from(document.querySelectorAll('video'))) { try { v.pause(); v.currentTime = 0; } catch { /* none */ } }
    await document.fonts.ready;
    const faces = Array.from(document.fonts);
    await Promise.all(faces.filter((f) => f.status === 'loading').map((f) => f.loaded.catch(() => null)));
  });
}


/** The study's word: a run that starts with a letter. */
export const WORD_RE = /[A-Za-z][A-Za-z'’-]*/g;

/** @param {string} text @returns {number} */
export function countWords(text) {
  return (String(text || '').match(WORD_RE) || []).length;
}

/**
 * Runs IN THE PAGE (page.evaluate(readPrintedText)): the printed text, the shell's apart from
 * the page's own. It leaves the page as it found it.
 * @returns {{ page: string, shell: string, hidden: number, spaced: number, height: number, title: string, url: string }}
 */
export function readPrintedText() {
  const hidden = []; const spaces = [];
  for (const el of Array.from(document.body.querySelectorAll('*'))) {
    const cs = getComputedStyle(el);
    if (cs.display === 'none') continue;
    const r = el.getBoundingClientRect();
    const positioned = cs.position === 'absolute' || cs.position === 'fixed';
    const srOnly = positioned && r.width <= 1.5 && r.height <= 1.5
      && (cs.overflow === 'hidden' || cs.clip !== 'auto' || cs.clipPath !== 'none');
    const offPage = positioned && (r.right + scrollX <= 0 || r.bottom + scrollY <= 0);
    if (srOnly || offPage || parseFloat(cs.opacity) === 0) hidden.push(el);
    else if (cs.display.startsWith('inline')) {
      // An inline box set off from the word beside it by its own margin or padding and no
      // space in the source ("content" then a mark "Under development" with a margin) is two
      // words to a reader, though innerText runs them together: a space is put between.
      const gap = (a, b, c) => parseFloat(a) + parseFloat(b) + parseFloat(c) > 0;
      const prev = el.previousSibling; const next = el.nextSibling;
      const inlineNode = (n) => n && (n.nodeType === 3 || (n.nodeType === 1 && getComputedStyle(n).display.startsWith('inline')));
      if (gap(cs.marginLeft, cs.paddingLeft, cs.borderLeftWidth) && inlineNode(prev) && /\S$/.test(prev.textContent || '') && /^\S/.test(el.textContent || '')) {
        const sp = document.createTextNode(' '); el.before(sp); spaces.push(sp);
      }
      if (gap(cs.marginRight, cs.paddingRight, cs.borderRightWidth) && inlineNode(next) && /^\S/.test(next.textContent || '') && /\S$/.test(el.textContent || '')) {
        const sp = document.createTextNode(' '); el.after(sp); spaces.push(sp);
      }
    }
  }
  const style = document.createElement('style');
  style.textContent = '[data-proof-hide]{display:none!important}';
  document.head.appendChild(style);
  for (const el of hidden) el.setAttribute('data-proof-hide', '');
  const tidy = (s) => (s || '').replace(/\u00a0/g, ' ').split('\n').map((l) => l.replace(/[ \t]+$/g, '')).join('\n').replace(/\n{3,}/g, '\n\n').trim();
  const main = document.getElementById('main-content');
  const page = tidy(main ? main.innerText : '');
  if (main) main.setAttribute('data-proof-hide', '');
  const shell = tidy(document.body.innerText);
  if (main) main.removeAttribute('data-proof-hide');
  for (const el of hidden) el.removeAttribute('data-proof-hide');
  for (const sp of spaces) sp.remove();
  style.remove();
  return { page, shell, hidden: hidden.length, spaced: spaces.length, height: document.documentElement.scrollHeight, title: document.title, url: location.pathname + location.search + location.hash };
}

/**
 * Bring a page to rest before its picture: every face loaded, then the viewport nudged one pixel
 * wider and back, so code that measured with the fallback face measures again with the real one
 * (the signed-in name's slip, src/components/AccountMenu.jsx, fits itself on `fonts.ready`, which
 * can resolve before its face is even asked for: it read "Wande..." in one run and "Wanderer" in
 * the next); then the pointer parked outside the page, so no control is left in its hover.
 * @param {import('playwright').Page} page
 */
export async function bringToRest(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(Array.from(document.fonts).map((f) => (f.status === 'unloaded' ? null : f.loaded.catch(() => null))));
  });
  const vp = page.viewportSize();
  if (vp) {
    await page.setViewportSize({ width: vp.width + 1, height: vp.height });
    await settle(page, { loading: true });
    await page.setViewportSize(vp);
  }
  await page.mouse.move(-10, -10).catch(() => {});
}

/** A seed for Math.random from a page's name, so each page is seeded alike every run. */
export function seedOf(s) {
  let h = 2166136261;
  for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return h;
}

/**
 * The localStorage a page's states lay down.
 * @param {{ who?: string, seed?: string[] }} p
 * @param {object} st the saved settlement (makeSettlement)
 */
export function storageOf(p, st) {
  /** @type {Record<string, string>} */
  const s = {};
  if (AUTH[p.who]) s.settlement_mock_auth = JSON.stringify(AUTH[p.who]);
  for (const k of p.seed || []) {
    if (k === 'save') s.dnd_settlement_saves = JSON.stringify([saveRecord(st)]);
    if (k === 'anonCap') s['sf.anon.gens'] = JSON.stringify({ date: FIXED_TIME.slice(0, 10), full: 1, reroll: 2 });
  }
  return s;
}

/**
 * Set a fresh page up to be taken still: the clock, the seeded stream and the storage before any
 * script runs, outside requests refused, the configured backend answered.
 * @param {import('playwright').Page} page
 * @param {{ who?: string, seed?: string[], server?: string }} p the page's row
 * @param {object} st the saved settlement
 * @param {string} name the page's name (seeds its stream)
 * @param {string[]} [localHosts] the hosts that are this machine
 * @returns {Promise<Set<string>>} the hosts refused, filled as the page runs
 */
export async function prepare(page, p, st, name, localHosts = ['127.0.0.1', 'localhost']) {
  const refused = new Set();
  await page.context().clock.setFixedTime(new Date(FIXED_TIME));
  await page.addInitScript(stillInit, { seed: seedOf(name), storage: storageOf(p, st) });
  await page.route((u) => !localHosts.includes(u.hostname) && u.hostname !== MOCK_HOST, (r) => {
    try { refused.add(new URL(r.request().url()).host); } catch { /* none */ }
    return r.abort();
  });
  if (p.server === 'configured') await stubGalleryBackend(page, st);
  return refused;
}

// ── actions ──

const byRole = (page, role, name) => page.getByRole(role, { name }).first();

/** The named steps a page's row may take after it settles (`action`). */
export const ACTIONS = {
  async modeBasic(page) { await byRole(page, 'button', /^Builder mode$/).click({ timeout: 8000 }); },
  async modeAdvanced(page) {
    await ACTIONS.modeBasic(page);
    await page.getByRole('group', { name: 'Builder mode' }).getByRole('button', { name: /^Advanced$/ }).click({ timeout: 8000 });
  },
  async forgeTown(page) {
    await byRole(page, 'button', /^(Forge|Generate) a /).click({ timeout: 8000 });
    await page.getByRole('searchbox', { name: 'Search this dossier' }).first().waitFor({ timeout: 60000 }); // by its spoken name: its printed hint is shorter on a narrow phone
  },
  async forgeAndSave(page) {
    await ACTIONS.forgeTown(page);
    await byRole(page, 'button', /^Save to Library$/).click({ timeout: 8000 });
    await byRole(page, 'button', /Saved to Library/).waitFor({ timeout: 15000 });
  },
  /** A tab left open across a deploy, with a town on screen: its next lazy load fails and the
   *  live index names a new entry (src/lib/staleDeploy.js), so the notice shows (the study's
   *  method, cap-v2.cjs). */
  async staleDeploy(page) {
    await ACTIONS.forgeTown(page);
    await page.route(/\/assets\/PricingPage-[^/]+\.js$/, (r) => r.abort());
    await page.route((u) => u.pathname === '/', async (r) => {
      const resp = await r.fetch();
      const html = (await resp.text()).replace(/\/assets\/index-([A-Za-z0-9_-]+)\.js/, '/assets/index-NEWDEPLOY.js');
      await r.fulfill({ response: resp, body: html });
    });
    await page.evaluate(() => { history.pushState({}, '', '/pricing'); dispatchEvent(new PopStateEvent('popstate')); });
    await page.getByText(/SettlementForge (was|has been) updated/).first().waitFor({ timeout: 15000 });
  },
  /** The route's loading fallback, held: Pricing's code is asked for and never answered. */
  async routeLoading(page) {
    await page.route(/\/assets\/PricingPage-[^/]+\.js$/, () => { /* never answered */ });
    await page.evaluate(() => { history.pushState({}, '', '/pricing'); dispatchEvent(new PopStateEvent('popstate')); });
    await page.locator('[data-sf-route-loading]').first().waitFor({ timeout: 15000 });
  },
  async tabMaps(page) { await page.getByRole('group', { name: 'Gallery view' }).getByRole('button', { name: 'Maps' }).click({ timeout: 8000 }); },
  async tabCampaigns(page) { await page.getByRole('group', { name: 'Gallery view' }).getByRole('button', { name: 'Campaigns' }).click({ timeout: 8000 }); },
  async report(page) { await byRole(page, 'button', /^Report/).click({ timeout: 8000 }); },
  async signInModal(page) { await byRole(page, 'button', /^Sign[\s-]?In$/i).click({ timeout: 8000 }); },
  async accountMenu(page) { await page.locator('header button[aria-haspopup], button[aria-haspopup="menu"]').first().click({ timeout: 8000 }); },
  async palette(page) { await page.keyboard.press('Control+k'); await page.getByRole('dialog').first().waitFor({ timeout: 8000 }); },
  async feedback(page) { await byRole(page, 'button', /Feedback/).click({ timeout: 8000 }); },
  async routeError(page) {
    await page.route(/\/assets\/PricingPage-[^/]+\.js$/, (r) => r.abort());
    await page.evaluate(() => { history.pushState({}, '', '/pricing'); dispatchEvent(new PopStateEvent('popstate')); });
    await page.getByRole('alert').first().waitFor({ timeout: 15000 });
  },
};
