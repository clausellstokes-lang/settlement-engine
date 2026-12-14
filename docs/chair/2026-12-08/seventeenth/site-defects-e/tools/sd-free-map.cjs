// SITE-DEFECTS I, unit 1: the census of every page a person can reach (signed in, page at its
// top, at rest) and THE MAP OF FREE PLACES along the Surveyor tab's own edge (the left edge).
// pd-lib.cjs is DEFECTS CHECK 1's helper (lane/defects-check-2026-12-09), copied unchanged.
// SD_DIRECT=1 opens every path by its address (a link followed), for pages with no in-app link.
// Usage: PD_TIP_URL=http://127.0.0.1:4302 PD_PATHS=paths.json node sd-free-map.cjs out.jsonl
// A "page" is reached as a person does: a path opened, then the page's own controls pressed.
const fs = require('fs');
const { URLS, PHONES, browser, context, settle, frames } = require('./pd-lib.cjs');

const OUT = process.argv[2] || 'sd-free-map.jsonl';
const TREE = process.env.PD_TREE || 'tip';
const ONLY = process.env.SD_ONLY || '';
const PATHS = JSON.parse(fs.readFileSync(process.env.PD_PATHS, 'utf8'));
const SIZES = process.env.SD_SIZES ? process.env.SD_SIZES.split(',').map((s) => s.split('x').map(Number)) : PHONES;
const out = fs.createWriteStream(OUT);
const rec = (o) => out.write(JSON.stringify(o) + '\n');

// In the page, at its top: the tab's box, and every visible control's box (DEFECTS CHECK 1's
// selector), the tab's own excepted. Boxes from getBoundingClientRect.
function readInPage() {
  const tab = document.querySelector('.sf-door-tab');
  const vis = (el) => { const cs = getComputedStyle(el); return cs.visibility !== 'hidden' && cs.display !== 'none' && parseFloat(cs.opacity) > 0; };
  const SEL = 'a[href], button, input, select, textarea, summary, [role="button"], [role="link"], [role="tab"], [role="checkbox"], [role="switch"], [role="menuitem"], [tabindex]:not([tabindex="-1"])';
  const R = (r) => [Math.round(r.left * 10) / 10, Math.round(r.top * 10) / 10, Math.round(r.width * 10) / 10, Math.round(r.height * 10) / 10];
  const ctrls = [...document.querySelectorAll(SEL)].filter((el) => {
    if (tab && (el === tab || tab.contains(el))) return false;
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return false;
    if (r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) return false;
    return vis(el);
  }).map((el) => ({ n: `${el.tagName.toLowerCase()} "${(el.getAttribute('aria-label') || el.textContent || el.getAttribute('placeholder') || '').trim().replace(/\s+/g, ' ').slice(0, 28)}"`, b: R(el.getBoundingClientRect()) }));
  return { iw: innerWidth, ih: innerHeight, scrollY: Math.round(scrollY), tab: tab ? [...R(tab.getBoundingClientRect()), getComputedStyle(tab).visibility] : null, ctrls };
}

async function top(page) { await page.evaluate(() => window.scrollTo(0, 0)); await frames(page); await page.waitForTimeout(300); await frames(page); }
const vis = (page, re) => page.evaluate((s) => [...document.querySelectorAll('button, a, [role="tab"]')].some((e) => e.getBoundingClientRect().width > 0 && new RegExp(s).test((e.textContent || '').trim())), re.source);

async function makeSettlement(page) {
  await page.goto(URLS[TREE] + '/create'); await settle(page);
  await page.getByRole('button', { name: /Generate a|Forge a|Begin a settlement/i }).first().click({ timeout: 10000 });
  await page.getByRole('button', { name: /^Save to Library$/ }).waitFor({ timeout: 30000 }).catch(() => {});
  await page.keyboard.press('Escape').catch(() => {});
  await page.waitForTimeout(1500);
  if (!(await vis(page, /Save to Library/))) throw new Error('no dossier');
  await settle(page);
}

// Every tab of the dossier (group strips and inner strips): each pressed, the page read at its top.
async function eachTab(page, key, read) {
  const names = await page.evaluate(() => [...document.querySelectorAll('[role="tab"]')].filter((e) => e.getBoundingClientRect().width > 0).map((e) => (e.textContent || '').trim()));
  for (const nm of [...new Set(names)]) {
    try {
      await page.getByRole('tab', { name: nm, exact: true }).first().click({ timeout: 5000 });
      await settle(page); await top(page);
      await read(`${key} > tab "${nm}"`);
    } catch (e) { rec({ page: `${key} > tab "${nm}"`, error: String(e.message || e).slice(0, 120) }); }
  }
}

async function run() {
  const b = await browser();
  for (const [w, h] of SIZES) {
    const ctx = await context(b, { w, h, phone: true, signedIn: true });
    const page = await ctx.newPage();
    const size = `${w}x${h}`;
    const read = async (name) => { await top(page); rec({ size, page: name, url: new URL(page.url()).pathname, ...(await page.evaluate(readInPage)) }); };
    const want = (k) => !ONLY || ONLY.split(',').includes(k);
    if (want('paths')) for (const p of PATHS) {
      try {
        if (p.startsWith('/compendium/') && process.env.SD_DIRECT !== '1') {
          // reached as a person does: /compendium, its section link tapped
          await page.goto(URLS[TREE] + '/compendium'); await settle(page);
          await page.locator(`a[href="${p}"]`).first().click({ timeout: 8000 });
          await settle(page);
        } else { await page.goto(URLS[TREE] + p); await settle(page); }
        await read(p);
      } catch (e) { rec({ size, page: p, error: String(e.message || e).slice(0, 160) }); }
    }
    if (want('made')) {
      try { await makeSettlement(page); await read('a made settlement'); await eachTab(page, 'a made settlement', read); } catch (e) { rec({ size, page: 'a made settlement', error: String(e.message || e).slice(0, 160) }); }
      if (want('saved')) try {
        await makeSettlement(page);
        await page.getByRole('button', { name: /^Save to Library$/ }).click();
        await page.getByRole('button', { name: /Saved to Library/ }).waitFor({ timeout: 10000 });
        const nm = await page.evaluate(() => (JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]')[0] || {}).name);
        await page.goto(URLS[TREE] + '/settlements'); await settle(page);
        await page.getByText(nm, { exact: false }).first().click({ timeout: 10000 });
        await page.getByRole('button', { name: /Back to list/i }).waitFor({ timeout: 15000 });
        await settle(page);
        await read('a saved settlement opened from the Library');
        await eachTab(page, 'a saved settlement', read);
      } catch (e) { rec({ size, page: 'a saved settlement opened from the Library', error: String(e.message || e).slice(0, 160) }); }
    }
    if (want('gallery')) try {
      await page.goto(URLS[TREE] + '/gallery'); await settle(page);
      const tabs = await page.evaluate(() => [...document.querySelectorAll('button, [role="tab"]')].filter((e) => e.getBoundingClientRect().width > 0 && /^(Settlements|Campaigns|Maps)$/.test((e.textContent || '').trim())).map((e) => e.textContent.trim()));
      rec({ size, page: '/gallery (kinds)', kinds: tabs });
      for (const kind of tabs) {
        await page.goto(URLS[TREE] + '/gallery'); await settle(page);
        await page.getByRole('button', { name: kind, exact: true }).first().click({ timeout: 5000 }).catch(() => page.getByRole('tab', { name: kind, exact: true }).first().click({ timeout: 5000 }));
        await settle(page);
        const entries = await page.evaluate(() => [...document.querySelectorAll('main a[href*="/gallery/"], main [data-gallery-entry], main article button, main li button')].filter((e) => e.getBoundingClientRect().width > 0).map((e) => (e.textContent || '').trim().slice(0, 30)));
        rec({ size, page: `/gallery ${kind} (entries)`, entries: entries.slice(0, 8), n: entries.length });
      }
    } catch (e) { rec({ size, page: '/gallery entries', error: String(e.message || e).slice(0, 160) }); }
    await ctx.close();
  }
  await b.close(); out.end();
}
run().catch((e) => { console.error(e); process.exit(1); });
