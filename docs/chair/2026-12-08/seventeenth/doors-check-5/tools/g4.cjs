// G4: every backend request made while a closed door's page (or its tab) is on screen, each marked by where it began:
// in a cold load (classed against a cold load of a neutral page) and in an in-app arrival from that settled page.
// usage: node g4.cjs <server> <open doors: none | a,b> <account holds the fixture: 0|1> <out.json>
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { setup, newLog, settle, doorsHere } = require('../../doors-check-3/tools/lib.cjs');
const FX = require('./fixture.cjs');
const [, , SERVER, OPEN = 'none', HOLDS = '1', OUT = 'g4.json'] = process.argv;
const ROOT = path.resolve(__dirname, '../../../../../..');
const IDS = [{ n: 'visitor', tier: 'anon' }, { n: 'free', tier: 'free' }, { n: 'cartographer', tier: 'premium' }, { n: 'admin', tier: 'premium', role: 'admin' }];
const WIDTHS = [[1440, 900], [390, 844]];
const SCENES = [
  { door: 'realm', addr: '/realm' }, { door: 'realm', addr: '/map' },
  { door: 'custom-content', addr: '/compendium/custom' },
  { door: 'share-maps', addr: '/gallery', tab: 'Maps' },
  { door: 'share-campaign', addr: '/gallery', tab: 'Campaigns' },
  // Open pages that draw a door's mark or a door's tile (named in G4_SCENES to run them).
  { door: 'mark:realm+custom-content', addr: '/account', extra: true },
  { door: 'mark:realm+custom-content', addr: '/account?section=subscription', extra: true },
  { door: 'export:campaigns+custom-content', addr: '/account?section=data', extra: true },
  { door: 'tile:custom-content', addr: '/compendium', extra: true },
];
const NEUTRAL = '/about';
// Optional narrowing for a re-run: G4_IDS=admin,free G4_SCENES=/gallery#Campaigns,/realm G4_SETTLE=ms
const ONLY_IDS = process.env.G4_IDS ? process.env.G4_IDS.split(',') : null;
const ONLY_SCENES = process.env.G4_SCENES ? process.env.G4_SCENES.split(',') : null;
const WAIT = Number(process.env.G4_SETTLE || 1500);
const key = (r) => `${r.m} ${r.p}`;
let openDoors = null;
async function fresh(b, id, w, h) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } });
  const log = newLog(); await setup(ctx, id, log, { answer: FX.answer(HOLDS === '1') });
  const page = await ctx.newPage();
  if (OPEN !== 'none') await openDoors(page, OPEN.split(','));
  return { ctx, log, page };
}
async function pressTab(page, tab) {
  if (!tab) return false;
  const byRole = page.getByRole('radio', { name: tab, exact: true });
  const loc = (await byRole.count()) ? byRole : page.getByRole('button', { name: tab, exact: true });
  if (!(await loc.count())) return false;
  await loc.first().click().catch(() => {}); return true;
}
async function seen(page) {
  const d = await doorsHere(page);
  const extra = await page.evaluate(([m, r]) => {
    const t = document.body.innerText; let st = null;
    try { const s = window.__store && window.__store.getState(); if (s) st = { campaigns: (s.campaigns || []).map((c) => c.name), traditions: ((s.customContent || {}).traditions || []).map((x) => x.name) }; } catch {}
    return { mapOnScreen: t.includes(m), riteOnScreen: t.includes(r), store: st };
  }, [FX.MAP_NAME, FX.RITE_NAME]);
  return { doors: d.doors.map((x) => x.door), path: d.path, ...extra };
}
(async () => {
  ({ openDoors } = await import(path.join(ROOT, 'e2e/support/openDoors.js')));
  const b = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined, args: ['--headless=new', '--no-sandbox'] });
  const out = [];
  for (const id of IDS.filter((x) => !ONLY_IDS || ONLY_IDS.includes(x.n))) for (const [w, h] of WIDTHS) {
    let s = await fresh(b, id, w, h);
    await s.page.goto(SERVER + NEUTRAL); await settle(s.page, WAIT);
    const baseKeys = new Set(s.log.req.map(key));
    out.push({ id: id.n, w, scene: 'neutral', mode: 'cold', reqs: [...baseKeys], ...(await seen(s.page)) });
    await s.ctx.close();
    for (const sc of SCENES.filter((x) => (ONLY_SCENES ? ONLY_SCENES.includes(x.addr + (x.tab ? '#' + x.tab : '')) : !x.extra))) {
      // cold: the door's own address
      s = await fresh(b, id, w, h);
      await s.page.goto(SERVER + sc.addr); await settle(s.page, WAIT);
      const atLoad = s.log.req.length;
      const pressed = await pressTab(s.page, sc.tab); if (pressed) await settle(s.page, 1200);
      const cold = s.log.req.map((r, i) => ({ k: key(r), q: r.q, phase: i < atLoad ? 'load' : 'tab', cls: baseKeys.has(key(r)) ? 'app-load' : 'not-on-neutral' }));
      out.push({ id: id.n, w, scene: sc.addr + (sc.tab ? '#' + sc.tab : ''), door: sc.door, mode: 'cold', pressed, reqs: cold, ...(await seen(s.page)) });
      await s.ctx.close();
      // warm: an in-app arrival from the settled neutral page
      s = await fresh(b, id, w, h);
      await s.page.goto(SERVER + NEUTRAL); await settle(s.page, WAIT);
      const mark = s.log.req.length;
      await s.page.evaluate((a) => { history.pushState({}, '', a); dispatchEvent(new PopStateEvent('popstate')); }, sc.addr);
      await settle(s.page, WAIT);
      const pressedW = await pressTab(s.page, sc.tab); if (pressedW) await settle(s.page, 1200);
      const warm = s.log.req.slice(mark).map((r) => ({ k: key(r), q: r.q }));
      out.push({ id: id.n, w, scene: sc.addr + (sc.tab ? '#' + sc.tab : ''), door: sc.door, mode: 'warm', pressed: pressedW, reqs: warm, ...(await seen(s.page)) });
      await s.ctx.close();
    }
  }
  await b.close();
  fs.writeFileSync(OUT, JSON.stringify(out, null, 1));
  console.log(OUT, out.length);
})().catch((e) => { console.error(e); process.exit(1); });
