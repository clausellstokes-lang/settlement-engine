/**
 * The browser's part, on the built site (serve.mjs running): each walk is done by day and by night, at a desk's size and a phone's, and
 * the two are held against each other: the same pages, the same number of steps, the same errors, and the mark by night alone.
 *   node .../links-proof/walk.mjs [desk|phone]   (one size each in two windows is twice as fast; port in PORT or 4188; CHROMIUM: a browser's own path)
 */
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const HERE = `http://localhost:${process.env.PORT || 4188}`;
const SIZES = process.argv[2] ? [process.argv[2]] : ['desk', 'phone'];
let wrong = 0;
const say = (good, what, got = '') => { if (!good) wrong += 1; console.log(`${good ? 'ok   ' : 'WRONG'} ${what}${good ? '' : `  got: ${JSON.stringify(got)}`}`); };
const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});

/** A page in a look, whose every write to the history is written down. */
async function open(look, size, address) {
  const context = await browser.newContext(size === 'phone' ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } : { viewport: { width: 1366, height: 900 } });
  await context.addInitScript((chosen) => {
    if (!localStorage.getItem('sf_look')) localStorage.setItem('sf_look', chosen);
    window.__pushed = 0; window.__popped = 0;
    const push = history.pushState; // as the counter of visits does it (Plausible's script.js: pushState and popstate, never replaceState)
    history.pushState = function pushed(...a) { window.__pushed += 1; return push.apply(this, a); };
    addEventListener('popstate', () => { window.__popped += 1; });
  }, look);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(HERE + address);
  await page.waitForFunction(() => document.querySelector('#root')?.childElementCount > 0);
  await page.waitForTimeout(1200); // the lazy chunk that hears the touch
  const end = async () => { await context.close(); return errors; };
  return { page, errors, end };
}
const read = (page) => page.evaluate(() => ({
  at: location.pathname + location.search + location.hash,
  canonical: document.querySelector('link[rel="canonical"]')?.href ?? null,
  url: document.querySelector('meta[property="og:url"]')?.content ?? null,
  title: document.title, steps: history.length, pushed: window.__pushed, popped: window.__popped,
}));
const bare = (r) => JSON.parse(JSON.stringify(r).replace(/\?card=dark&/g, '?').replace(/[?&]card=dark/g, '').replaceAll('settlementforge.com/home"', 'settlementforge.com/"'));
const marked = (a) => /[?&]card=dark(?:[&#]|$)/.test(a || '');
const touch = async (page) => { await page.keyboard.press('Shift'); await page.waitForTimeout(250); };
const go = async (page, view) => { // a link of the site itself, pressed; the footer's stand at every size
  await page.locator(`a[href="${view}"]:visible`).last().click(); await page.waitForTimeout(900);
};

/** Every walk answers with what it read at each stand. */
const WALKS = {
  'untouched for two seconds, scrolled by a program': [['/home', '/gallery', '/pricing'], async (page, stands) => {
    await page.evaluate(() => scrollTo(0, 600)); await page.waitForTimeout(2000); stands.push(await read(page));
  }, () => false],
  'touched, then to two pages, Back, Back, Forward, a reload, Back': [['/home'], async (page, stands) => {
    const stand = async () => { await page.waitForTimeout(900); stands.push(await read(page)); };
    await touch(page); await stand();
    await go(page, '/terms'); await stand();
    await go(page, '/pricing'); await stand();
    await page.goBack(); await stand(); await page.goBack(); await stand();
    await page.goForward(); await stand(); await page.reload(); await page.waitForTimeout(1500); await touch(page); await stand(); await page.goBack(); await stand();
  }, () => true],
  'the same page asked for again, and a part of the page and Back': [['/about/guide'], async (page, stands) => {
    await touch(page); stands.push(await read(page));
    await page.evaluate(() => { document.querySelector('a[href^="#"]:not(.skip-link)').click(); }); await page.waitForTimeout(700); stands.push(await read(page));
    await page.evaluate(() => { document.querySelector('a[href^="#"]:not(.skip-link)').click(); }); await page.waitForTimeout(700); stands.push(await read(page));
    await page.goBack(); await page.waitForTimeout(700); stands.push(await read(page));
    await go(page, '/about/guide').catch(() => {}); stands.push(await read(page));
  }, () => true],
  'a section of the Compendium writes its own canonical': [['/compendium', '/compendium/tier-thorp'], async (page, stands) => {
    await touch(page); await page.waitForTimeout(900); stands.push(await read(page));
  }, () => true],
  'a settlement of the Gallery by both its addresses': [['/gallery/cnocby', '/gallery?slug=cnocby'], async (page, stands) => {
    await touch(page); await page.waitForTimeout(900); stands.push(await read(page));
  }, () => true],
  'a private page, the sign-in, an old address, a payment turned back': [['/settlements', '/signin?next=%2Faccount', '/confirm-email?token=abc', '/search#q=river', '/checkout/success?session_id=cs_1&dt=t', '/no-such-page', '/?checkout=cancelled'], async (page, stands) => {
    await touch(page); await page.waitForTimeout(700); stands.push(await read(page));
  }, () => false],
  'an address on its way: the bare root, ?view=, /create, a payment turned back': [['/', '/?view=pricing', '/create', '/?view=gallery&slug=cnocby', '/pricing?checkout=cancelled&product=premium'], async (page, stands) => {
    await touch(page); await page.waitForTimeout(700); await touch(page);
    await page.evaluate(() => dispatchEvent(new Event('sf:navigate'))); await page.waitForTimeout(300); stands.push(await read(page));
  }, () => true],
  'a sign-in that comes back with a hash of its own': [['/home#access_token=abc&refresh_token=def', '/home?code=abc'], async (page, stands) => {
    await touch(page); await page.waitForTimeout(700); stands.push(await read(page));
  }, () => false],
};

const jobs = [];
for (const size of SIZES) for (const [name, [addresses, walk, hasMark]] of Object.entries(WALKS)) for (const address of addresses) {
  jobs.push(async () => {
    const by = {};
    for (const look of ['light', 'dark']) {
      const { page, end } = await open(look, size, address);
      const stands = [];
      try { await walk(page, stands); } catch (e) { stands.push(String(e).slice(0, 200)); }
      by[look] = { stands, errors: await end() };
    }
    const label = `${size} ${address}: ${name}`;
    say(by.light.stands.every((s) => s.at && !marked(s.at) && !marked(s.canonical) && !marked(s.url)), `${label}: by day no mark`, by.light.stands);
    say(by.dark.stands.length > 0 && by.dark.stands.every((s) => s.at && marked(s.at) === hasMark() && (s.canonical === null || (marked(s.canonical) === hasMark() && marked(s.url) === hasMark()))), `${label}: by night ${hasMark() ? 'the mark in all three' : 'no mark'}`, by.dark.stands);
    say(JSON.stringify(bare(by.dark.stands)) === JSON.stringify(bare(by.light.stands)), `${label}: else the same by day and by night`, by);
    say(JSON.stringify(by.dark.errors) === JSON.stringify(by.light.errors), `${label}: the same errors (${by.light.errors.length})`, by);
  });
}

for (const size of SIZES) jobs.push(async () => {
  // a marked link opened by day
  const { page, end } = await open('light', size, '/gallery?slug=cnocby&card=dark');
  say(marked((await read(page)).at), `${size}: a marked link opened by day, untouched, stands as it came`);
  await touch(page); const after = await read(page);
  say(!marked(after.at) && !marked(after.canonical), `${size}: touched, it loses the mark`, after);
  await end();
}, async () => {
  // the look turns while the sign-in sheet holds what somebody typed
  const { page, end } = await open('light', size, '/home');
  await touch(page);
  await page.locator('button, a').filter({ hasText: /^Sign in$/ }).first().click().catch(() => {});
  const field = page.locator('input[type="email"]').first();
  const there = await field.waitFor({ timeout: 4000 }).then(() => true, () => false);
  if (there) await field.fill('typed@example.test');
  await page.evaluate(() => { localStorage.setItem('sf_look', 'dark'); dispatchEvent(new CustomEvent('sf-look', { detail: 'dark' })); });
  await page.waitForTimeout(600); const now = await read(page);
  await page.evaluate(() => { dispatchEvent(new Event('scroll')); dispatchEvent(new Event('sf:navigate')); }); await page.waitForTimeout(400);
  say(there && marked(now.at) && await field.inputValue() === 'typed@example.test', `${size}: the look turns under the sign-in sheet, the address takes the mark and the typed words stand`, { there, now });
  await end();
}, async () => {
  // the Gallery's own button; a phone does not draw it on a settlement's page
  if (size === 'phone') return;
  for (const look of ['light', 'dark']) {
    const { page, end } = await open(look, size, '/gallery/cnocby');
    // the machine's clipboard is one for all the pages open at once: what each writes is caught in the page
    await page.evaluate(() => {
      Object.defineProperty(navigator, 'share', { value: undefined, configurable: true });
      Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t) => { window.__copied = t; } }, configurable: true });
    });
    await page.getByRole('button', { name: /share|copy/i }).first().click({ timeout: 4000 }).catch(() => {}); await page.waitForTimeout(400);
    const copied = await page.evaluate(() => window.__copied);
    say(copied === `${HERE}/gallery?slug=cnocby${look === 'dark' ? '&card=dark' : ''}`, `${size}: "Share" on a settlement copies ${look === 'dark' ? 'the marked address' : 'the bare address'}`, copied);
    await end();
  }
});
let next = 0;
await Promise.all([1, 2, 3].map(async () => { while (next < jobs.length) { const job = jobs[next]; next += 1; await job(); } }));
await browser.close();
console.log(wrong ? `${wrong} wrong` : 'all as asked');
process.exit(wrong ? 1 : 0);
