// R3: the tab's whole box against every control's whole box, on every reachable path, at the
// three phones, signed out and with the mock session, at rest, a screen down, at the end, and
// swept through every scroll position (what passes under the fixed tab). Then a made settlement.
const fs = require('fs');
const { URLS, PHONES, browser, context, settle, frames } = require('./pd-lib.cjs');

const OUT = process.argv[2] || 'pd-census.jsonl';
const TREES = (process.env.PD_TREES || 'base,tip').split(',');
const SESSIONS = (process.env.PD_SESSIONS || 'out,in').split(',');
const PATHS = JSON.parse(fs.readFileSync(process.env.PD_PATHS, 'utf8'));
const out = fs.createWriteStream(OUT);
const rec = (o) => out.write(JSON.stringify(o) + '\n');

// In the page: every visible control's box; the tab's box; overlaps (area > 0) and touches
// (edges meet, area 0); the header's and the floating buttons' kinds named.
function censusInPage() {
  const tab = document.querySelector('.sf-door-tab');
  const vis = (el) => { const cs = getComputedStyle(el); return cs.visibility !== 'hidden' && cs.display !== 'none' && parseFloat(cs.opacity) > 0; };
  const res = { tab: null, controls: 0, over: [], touch: [], scrollY: Math.round(scrollY), maxY: Math.round(document.documentElement.scrollHeight - innerHeight) };
  const SEL = 'a[href], button, input, select, textarea, summary, [role="button"], [role="link"], [role="tab"], [role="checkbox"], [role="switch"], [role="menuitem"], [tabindex]:not([tabindex="-1"])';
  const ctrls = [...document.querySelectorAll(SEL)].filter((el) => {
    if (tab && (el === tab || tab.contains(el))) return false;
    if (el.closest('.sf-door-tab')) return false;
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return false;
    if (r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) return false;
    return vis(el);
  });
  res.controls = ctrls.length;
  if (!tab) return res;
  const t = tab.getBoundingClientRect();
  res.tab = [Math.round(t.left * 10) / 10, Math.round(t.top * 10) / 10, Math.round(t.width * 10) / 10, Math.round(t.height * 10) / 10, getComputedStyle(tab).visibility];
  const kind = (el) => {
    const lab = el.getAttribute('aria-label') || '';
    if (/^Scroll to (top|bottom)$/.test(lab)) return 'FLOAT-SCROLL';
    if (lab === 'Send feedback') return 'FLOAT-FEEDBACK';
    if (el.closest('header, [data-sf-arrow-header], .sf-arrow-header')) return 'HEADER';
    if (el.closest('[data-sf-bottom-nav]')) return 'BAR';
    return 'PAGE';
  };
  for (const el of ctrls) {
    const r = el.getBoundingClientRect();
    const w = Math.min(r.right, t.right) - Math.max(r.left, t.left);
    const h = Math.min(r.bottom, t.bottom) - Math.max(r.top, t.top);
    const name = `${kind(el)} ${el.tagName.toLowerCase()} "${(el.getAttribute('aria-label') || el.textContent || el.getAttribute('placeholder') || '').trim().replace(/\s+/g, ' ').slice(0, 28)}"`;
    if (w > 0 && h > 0) res.over.push(`${name} ${Math.round(w)}x${Math.round(h)}`);
    else if (w >= 0 && h >= 0) res.touch.push(`${name} gap0`);
    else {
      const gap = Math.max(-w, -h);
      if (gap < 8 && (w > -8 && h > -8)) res.touch.push(`${name} gap${Math.round(gap * 10) / 10}`);
    }
  }
  return res;
}

async function sweep(page) {
  // Every 24 px of scroll from the top to the end: the controls that pass under the tab.
  const met = new Map();
  const maxY = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  for (let y = 0; y <= maxY + 23; y += 24) {
    await page.evaluate((y) => window.scrollTo(0, y), Math.min(y, maxY));
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(r)));
    const c = await page.evaluate(censusInPage);
    for (const o of c.over) { const k = o.replace(/ \d+x\d+$/, ''); if (!met.has(k)) met.set(k, Math.round(Math.min(y, maxY))); }
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  return { maxY: Math.round(maxY), steps: Math.floor((maxY + 23) / 24) + 1, met: [...met.entries()].map(([k, y]) => `${k} @y${y}`) };
}

async function run() {
  const b = await browser();
  for (const tree of TREES) for (const [w, h] of PHONES) for (const sess of SESSIONS) {
    const ctx = await context(b, { w, h, phone: true, signedIn: sess === 'in' });
    const page = await ctx.newPage();
    if (process.env.PD_MADE === '1') {
      // A made settlement open: /create, the generate press, the reveal skipped, the dossier up.
      const key = { tree, size: `${w}x${h}`, sess, path: '/create (a made settlement)' };
      try {
        await page.goto(URLS[tree] + '/create');
        await settle(page);
        await page.getByRole('button', { name: /Generate a|Forge a|Begin a settlement/i }).first().click({ timeout: 10000 });
        await page.waitForTimeout(12000);
        await page.keyboard.press('Escape').catch(() => {});
        await page.waitForTimeout(3000);
        const made = await page.evaluate(() => [...document.querySelectorAll('button')].some((e) => e.getBoundingClientRect().width > 0 && /Save to Library/.test(e.textContent || '')));
        if (!made) throw new Error('no dossier: Save to Library not drawn');
        await settle(page);
        const rest = await page.evaluate(censusInPage);
        await page.evaluate(() => window.scrollTo(0, innerHeight)); await frames(page);
        const one = await page.evaluate(censusInPage);
        await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await frames(page);
        const end = await page.evaluate(censusInPage);
        await page.evaluate(() => window.scrollTo(0, 0)); await frames(page);
        rec({ ...key, landed: new URL(page.url()).pathname, rest, one, end, sweep: await sweep(page) });
      } catch (e) { rec({ ...key, error: String(e.message || e).slice(0, 160) }); }
      await ctx.close();
      continue;
    }
    for (const p of PATHS) {
      const key = { tree, size: `${w}x${h}`, sess, path: p };
      try {
        await page.goto(URLS[tree] + p);
        await settle(page);
        const rest = await page.evaluate(censusInPage);
        const landed = new URL(page.url()).pathname + new URL(page.url()).hash;
        let one = null, end = null, sw = null;
        if (rest.tab) {
          await page.evaluate(() => window.scrollTo(0, innerHeight)); await frames(page);
          one = await page.evaluate(censusInPage);
          await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await frames(page);
          end = await page.evaluate(censusInPage);
          await page.evaluate(() => window.scrollTo(0, 0)); await frames(page);
          if (process.env.PD_SWEEP !== '0') sw = await sweep(page);
        }
        rec({ ...key, landed, rest, one, end, sweep: sw });
      } catch (e) { rec({ ...key, error: String(e.message || e).slice(0, 160) }); }
    }
    await ctx.close();
  }
  await b.close();
  out.end();
}
run().catch((e) => { console.error(e); process.exit(1); });
