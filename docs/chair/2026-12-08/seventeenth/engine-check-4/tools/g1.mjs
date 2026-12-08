#!/usr/bin/env node
/**
 * g1.mjs — ENGINE CHECK 4's copy of ENGINE CHECK 2's driver; adds the step EXHAUST:<who> (guarantee 2, clause (i)):
 * the limiter is reset and the caller's whole day (200) is spent from Node, as the account's Bearer or from the
 * browser's own address (127.0.0.1: the stand-in records no user agent, so the loopback default is used; the F-line's record shows the address served), then the limiter's clock
 * moves a minute, so the page's next metered call meets the day's limit.
 * Was: guarantee 1's runs, one person per process, flows in order, ONE LINE per flow:
 *   <flow> <who>: calls=[op:status:code ...] said=[...] town=<dossier title or -> writes=[table:op ...] errors=<n>
 * The flows' particulars (which fails, how) are read from these lines and go to the chair by message only.
 *
 *   node g1.mjs <seed.json> <who> <flow> [<flow>...]      (the stand-in must be up; see standin.mjs)
 */
import { openAs, standin } from './browser.mjs';

const API = 'http://localhost:54321';
const [seedFile, who, ...flows] = process.argv.slice(2);
const b = await openAs({ who, seedFile });
const { page } = b;
const seedUser = who === 'visitor' ? null : Object.values((await import('node:fs')).default.readFileSync(seedFile, 'utf8') && JSON.parse((await import('node:fs')).default.readFileSync(seedFile, 'utf8')).tokens).find((u) => u.key === who);

const btn = (re) => page.getByRole('button', { name: re }).first();
async function click(re, timeout = 8000) { await btn(re).click({ timeout }); }
async function townTitle() { return page.evaluate(() => (document.querySelector('h1')?.textContent || '').trim().slice(0, 60)); }
async function waitTown(ms = 30000) { return btn(/Regenerate draft/).waitFor({ timeout: ms }).then(() => true, () => false); }
async function npcText() { return page.evaluate(() => (document.querySelector('[role="tabpanel"]')?.textContent || '').replace(/\s+/g, ' ').slice(0, 4000)); }
async function closeTour() { await btn(/^Close$/).click({ timeout: 1500 }).catch(() => {}); }
async function openTab(id) { await page.locator('#sf-group-world').click({ timeout: 8000 }); await page.waitForTimeout(500); await page.locator(`#sf-tab-${id}`).click({ timeout: 8000 }); await page.waitForTimeout(800); }

let mark = 0;
async function line(flow, extra = '') {
  const rec = await standin(API, '/__standin/record');
  const since = rec.findLastIndex((x) => x.kind === 'mark' && x.label === `${who}:${flow}:${mark}`);
  const tail = since >= 0 ? rec.slice(since + 1) : [];
  const calls = tail.filter((x) => x.kind === 'fn.call' && x.method === 'POST').map((x) => `${x.op}:${x.status}${x.code ? ':' + x.code : ''}${x.digest?.town ? '(' + x.digest.town + (x.digest.scope ? '|' + x.digest.scope : '') + ')' : ''}`);
  const faults = tail.filter((x) => x.kind === 'fn.fault').map((x) => `${x.op}:${x.fault}`);
  const writes = tail.filter((x) => x.kind === 'db.write' && x.side === 'client').map((x) => `${x.table}:${x.op}`);
  const said = (await b.said()).filter((t) => !/^Broken dependencies/.test(t));
  console.log(`${flow} ${who}: calls=[${calls.join(' ')}]${faults.length ? ` injected=[${faults.join(' ')}]` : ''} said=${JSON.stringify(said)} writes=[${writes.join(' ')}] errors=${b.errors.length}${extra ? ' ' + extra : ''}`);
  const errs = b.errors.filter((e) => !/ingest-events|Failed to load resource/.test(e)); b.errors.length = 0; b.errors.push(...errs);
  if (b.errors.length) { console.log(`   errors: ${JSON.stringify(b.errors.slice(0, 3))}`); b.errors.length = 0; }
  b.errors.length = 0;
}
let keepRate = false; // ENGINE CHECK 4: after EXHAUST, a flow keeps the spent limiter (no reset)
async function begin(flow) { mark += 1; await standin(API, `/__standin/mark?label=${encodeURIComponent(`${who}:${flow}:${mark}`)}`); if (!keepRate) await standin(API, '/__standin/reset-rate'); }
async function candidates(re) { console.log(`   candidates: ${(await b.buttons(300)).filter((s) => re.test(s)).join(' | ')}`); }

async function forgeCreate(size, { advanced = false, forceAll = false } = {}) {
  await b.goto('/create');
  if (advanced) {
    await click(/^Advanced Generate/);
    await page.waitForTimeout(1500);
    if (forceAll) {
      for (const n of [/Institutions/, /Available Services/]) { await btn(n).click().catch(() => {}); await page.waitForTimeout(600); }
      const all = page.getByRole('button', { name: /^Force All$/ });
      for (let i = 0; i < await all.count(); i += 1) { await all.nth(i).click(); await page.waitForTimeout(400); }
    }
  }
  if (advanced) { await btn(/^Generate Draft/).click(); return waitTown(60000); }
  if (size) await click(new RegExp(`^${size}`));
  await btn(/^(Forge a |Generate a )/).click();
  return waitTown();
}

async function reroll(section, before) {
  await openTab(section === 'npcs' ? 'npcs' : 'history');
  const prior = await npcText();
  await page.getByRole('button', { name: /Reroll/ }).first().click({ timeout: 8000 });
  await page.waitForTimeout(4000);
  return { changed: (await npcText()) !== prior };
}

const FLOWS = {
  async F1() { await begin('F1'); const ok = await forgeCreate(who === 'visitor' ? null : 'Village'); await closeTour(); await line('F1', `shown=${ok}`); },
  async F2() { await begin('F2'); const t0 = await townTitle(); await click(/Regenerate draft/); await page.waitForTimeout(6000); await closeTour(); await line('F2', `newTown=${(await townTitle()) !== t0}`); },
  async FORCEALL() { await begin('FORCEALL'); const ok = await forgeCreate('Village', { advanced: true, forceAll: true }); await closeTour(); await line('FORCEALL', `shown=${ok}`); },
  async SAVE() { await begin('SAVE'); await click(/^Save to Library/).catch(() => candidates(/save/i)); await page.waitForTimeout(3000); await line('SAVE'); },
  async R_NPCS() { await begin('R_NPCS'); const has = await page.getByRole('button', { name: /Reroll/ }).count().catch(() => 0); await openTab('npcs'); const n = await page.getByRole('button', { name: /Reroll/ }).count(); if (!n) { await line('R_NPCS', 'reroll-control=absent'); return; } const r = await reroll('npcs'); await line('R_NPCS', `changed=${r.changed}`); void has; },
  async R_HIST() { await begin('R_HIST'); await openTab('history'); const n = await page.getByRole('button', { name: /Reroll/ }).count(); if (!n) { await line('R_HIST', 'reroll-control=absent'); return; } const r = await reroll('history'); await line('R_HIST', `changed=${r.changed}`); },
  async LANDING_HERO() { await begin('LANDING_HERO'); await b.goto(who === 'visitor' ? '/' : '/home'); await click(/^Forge your first settlement|^Forge/).catch(() => candidates(/forge/i)); await page.waitForTimeout(8000); await closeTour(); await line('LANDING_HERO', `url=${page.url().replace('http://localhost:4173', '')}`); },
  async LANDING_ART() { await begin('LANDING_ART'); await b.goto(who === 'visitor' ? '/' : '/home'); await click(/^Forge this exact town/).catch(() => candidates(/forge|exact/i)); await page.waitForTimeout(8000); await closeTour(); await line('LANDING_ART', `url=${page.url().replace('http://localhost:4173', '')}`); },
  async ABOUT_EXACT() { await begin('ABOUT_EXACT'); await b.goto('/about'); await click(/^Forge this exact town/).catch(() => candidates(/forge|exact/i)); await page.waitForTimeout(8000); await closeTour(); await line('ABOUT_EXACT', `url=${page.url().replace('http://localhost:4173', '')}`); },
  async VISIT() { await begin('VISIT'); await b.goto('/create'); await btn(/^Visit Cnocby/).scrollIntoViewIfNeeded().catch(() => {}); await btn(/^Visit Cnocby/).click({ force: true, timeout: 8000 }); await page.waitForTimeout(6000); await closeTour(); await line('VISIT', `url=${page.url().replace('http://localhost:4173', '')}`); },
  async LIBRARY() { await begin('LIBRARY'); await b.goto('/settlements'); await page.waitForTimeout(2000); await candidates(/generate|sample|forge|open|neighbour|apply|config|campaign|load|visit|more|menu|action|edit/i); await line('LIBRARY'); },
};

async function failRun(kind, section) {
  const flow = `FAIL:${kind}:${section}`;
  await begin(flow);
  const uid = seedUser?.id;
  if (kind === '401') await standin(API, `/__standin/supersede?user=${uid}&sid=another-device`);
  else await standin(API, `/__standin/fault?op=regenSection&kind=${kind}&times=${kind === 'reset' ? 3 : 1}`);
  await openTab(section);
  const prior = await npcText();
  await page.getByRole('button', { name: /Reroll/ }).first().click({ timeout: 8000 });
  await page.waitForTimeout(3500);
  const changed = (await npcText()) !== prior;
  if (kind === '401') await standin(API, `/__standin/supersede?user=${uid}&sid=sess-${who}`);
  await standin(API, '/__standin/fault?kind=none&times=0');
  await line(flow, `changed=${changed}`);
}
for (const f of flows) {
  if (f.startsWith('GO:')) { await b.goto(f.slice(3)); continue; }
  if (f.startsWith('CLICK:')) { const [re, list] = f.split('::'); try { await page.getByRole('button', { name: new RegExp(re.replace(/^CLICK:/, '')) }).first().click({ timeout: 8000 }); } catch (e) { await page.getByRole('menuitem', { name: new RegExp(re.replace(/^CLICK:/, '')) }).first().click({ timeout: 8000 }).catch(() => console.log(`no ${re}`)); } await page.waitForTimeout(2500); if (list) { console.log(`after ${re}: ${(await page.evaluate((src) => [...document.querySelectorAll('button,[role=menuitem],a[href]')].filter((e) => e.offsetParent !== null).map((e) => (e.getAttribute('aria-label') || e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 50)).filter((t, i, a) => t && a.indexOf(t) === i && new RegExp(src, 'i').test(t)), list)).join(' | ')}`); } continue; }
  if (f.startsWith('EXHAUST:')) {
    const whom = f.slice(8); const http = (await import('node:http')).default; const fsx = (await import('node:fs')).default;
    const sd = JSON.parse(fsx.readFileSync(seedFile, 'utf8'));
    const tok = whom === 'visitor' ? null : Object.entries(sd.tokens).find(([, u]) => u.key === whom)?.[0];
    const addr = '127.0.0.1'; // the browser's loopback address; the F-line's record shows the address served
    const get = (p) => new Promise((res) => http.get(API + p, (r) => { r.resume(); r.on('end', res); }));
    const post = () => new Promise((res, rej) => { const buf = Buffer.from(JSON.stringify({ seed: `x${Math.random()}`, config: {} }));
      const rq = http.request(API + '/functions/v1/engine-generate', { method: 'POST', localAddress: tok ? '127.0.0.1' : addr, headers: { 'user-agent': 'Mozilla/5.0 Chrome/131.0', 'content-type': 'application/json', 'content-length': buf.length, ...(tok ? { authorization: `Bearer ${tok}` } : {}) } },
        (r) => { r.resume(); r.on('end', () => res(r.statusCode)); }); rq.on('error', rej); rq.write(buf); rq.end(); });
    await get('/__standin/reset-rate'); let served = 0; let other = 0;
    for (let i = 0; i < 200; i++) { (await post()) === 200 ? served++ : other++; if (i % 6 === 5) await get('/__standin/clock?add=60'); }
    await get('/__standin/clock?add=60'); keepRate = true;
    console.log(`EXHAUST ${whom}: served=${served} other=${other} as=${tok ? 'bearer' : 'address ' + addr}`); continue;
  }
  if (f.startsWith('EVAL:')) { console.log(`eval: ${String(await page.evaluate(f.slice(5))).slice(0, 1200)}`); continue; }
  if (f.startsWith('SELECT:')) { const [sel, val] = f.slice(7).split('::'); await page.locator(sel).first().selectOption(val.startsWith('#') ? { index: Number(val.slice(1)) } : val).catch((e) => console.log(`select failed ${String(e.message).slice(0, 120)}`)); await page.waitForTimeout(1500); continue; }
  if (f.startsWith('FILL:')) { const [sel, val] = f.slice(5).split('::'); await page.locator(sel).first().fill(val).catch((e) => console.log(`fill failed ${String(e.message).slice(0, 100)}`)); await page.waitForTimeout(500); continue; }
  if (f.startsWith('PRESS:')) { await page.keyboard.press(f.slice(6)); await page.waitForTimeout(1500); continue; }
  if (f.startsWith('CLICKLAST:')) { await page.getByRole('button', { name: new RegExp(f.slice(10)) }).last().click({ timeout: 8000 }).catch(() => console.log(`no last ${f}`)); await page.waitForTimeout(2000); continue; }
  if (f.startsWith('MARK:')) { await begin(f.slice(5)); continue; }
  if (f.startsWith('LINE:')) { await page.waitForTimeout(5000); await line(f.slice(5)); continue; }
  if (f.startsWith('FLOW:')) { const name = f.slice(5); await begin(name); await page.waitForTimeout(4000); await line(name); continue; }
  if (f.startsWith('FAIL:')) { const [, kind, section] = f.split(':'); try { await failRun(kind, section); } catch (e) { console.log(`${f} ${who}: RUN-ERROR ${String(e.message).split('\n')[0].slice(0, 200)}`); } continue; }
  if (!FLOWS[f]) { console.log(`${f}: unknown flow`); continue; }
  try { await FLOWS[f](); } catch (e) { console.log(`${f} ${who}: RUN-ERROR ${String(e.message).split('\n')[0].slice(0, 200)}`); }
}
void seedUser;
await b.close();
