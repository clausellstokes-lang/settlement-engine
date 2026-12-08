// DOORS CHECK 2 — guarantee 1: a recorded browser session on a dev server in the e2e
// local-data mode (saves and auth live in localStorage, so the browser's stores ARE the backend).
// node storeSession.cjs <url> <out.json> <mode> [seed.json] [openDoors:0|1] [loadSaveFrom.json]
//   mode 'seed'    : signs in (mock premium), makes a library item, a deity, a campaign, the switch, a patron, row 23; dumps storage
//   mode 'session' : seeds storage, records every write and request, visits every route and clicks every open control
//   mode 'load'    : seeds storage from a dump, opens every saved town, reports what loaded
const { chromium } = require('playwright');
const fs = require('fs');
const [url, outPath, mode, seedPath, openFlag, loadFrom] = process.argv.slice(2);
const AUTH = { user: { id: 'dc2-premium', email: 'dc2@example.test', user_metadata: {} }, session: { access_token: 'dc2' }, tier: 'premium', role: 'user', displayName: 'DC2', isFounder: false, needsVerification: false, emailNotifications: true };
const ROUTES = ['/', '/create', '/home', '/settlements', '/realm', '/map', '/compendium', '/compendium/custom', '/about', '/about/what-this-is', '/about/guide', '/how-to', '/workshop', '/account', '/pricing', '/gallery', '/founders', '/first-hundred', '/roadmap', '/terms', '/privacy', '/refunds', '/covenant', '/bounty', '/screen', '/compare'];
const SKIP = /delete|remove|sign ?out|log ?out|erase|reset|discard|cancel|checkout|subscribe|buy|purchase|upgrade|pay\b|stripe|report|end sharing|stop sharing|unshare|revoke|transfer|close account|export|download|print|copy|share/i;
const norm = (k) => String(k).replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi, '<uuid>').replace(/\d{5,}/g, '<n>');
function shapeOf(v, d = 0) {
  if (v === null) return 'null'; if (Array.isArray(v)) return d > 7 ? '[]' : `[${v.length ? shapeOf(v[0], d + 1) : ''}]`;
  if (typeof v === 'object') return d > 7 ? '{}' : `{${Object.keys(v).sort().map((k) => `${norm(k)}:${shapeOf(v[k], d + 1)}`).join(',')}}`;
  return typeof v;
}
const parse = (s) => { try { return JSON.parse(s); } catch { return s; } };
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const writes = []; const requests = []; const log = [];
  await page.exposeBinding('__dc2rec', (_s, rec) => { writes.push(rec); });
  const seed = seedPath && fs.existsSync(seedPath) ? JSON.parse(fs.readFileSync(seedPath, 'utf8')) : null;
  await page.addInitScript(({ auth, seed }) => {
    if (sessionStorage.getItem('__dc2seeded')) return;
    if (seed) { for (const [k, v] of Object.entries(seed.local)) localStorage.setItem(k, v); }
    localStorage.setItem('settlement_mock_auth', JSON.stringify(auth));
    sessionStorage.setItem('__dc2seeded', '1');
  }, { auth: AUTH, seed });
  if (mode === 'session') await page.addInitScript(() => {
    const rec = (r) => { try { window.__dc2rec(r); } catch {} };
    const area = (s) => (s === window.localStorage ? 'ls' : 'ss');
    const P = Storage.prototype, set = P.setItem, rem = P.removeItem, clr = P.clear;
    P.setItem = function (k, v) { rec({ kind: area(this), op: 'set', key: k, value: String(v) }); return set.call(this, k, v); };
    P.removeItem = function (k) { rec({ kind: area(this), op: 'remove', key: k }); return rem.call(this, k); };
    P.clear = function () { rec({ kind: area(this), op: 'clear', key: '*' }); return clr.call(this); };
    const O = IDBObjectStore.prototype;
    for (const op of ['put', 'add', 'delete', 'clear']) { const f = O[op]; O[op] = function (...a) { rec({ kind: 'idb', op, key: `${this.transaction?.db?.name}/${this.name}`, value: op === 'put' || op === 'add' ? (() => { try { return JSON.stringify(a[0]); } catch { return '?'; } })() : '' }); return f.apply(this, a); }; }
    const d = Object.getOwnPropertyDescriptor(Document.prototype, 'cookie');
    Object.defineProperty(document, 'cookie', { get() { return d.get.call(document); }, set(v) { rec({ kind: 'cookie', op: 'set', key: String(v).split('=')[0], value: '' }); d.set.call(document, v); } });
  });
  if (openFlag === '1') await page.route(/\/src\/lib\/underDevelopment\.js(\?[^#]*)?$/, async (route) => {
    const r = await route.fetch(); const body = (await r.text()).replace(/export const CLOSED_DOORS = Object\.freeze\(\[[\s\S]*?\]\);/, 'export const CLOSED_DOORS = Object.freeze([]);');
    const h = { ...r.headers() }; delete h['content-length']; await route.fulfill({ status: r.status(), headers: h, body });
  });
  page.on('request', (r) => { const u = r.url(); if (u.startsWith(url) && /\/(src|node_modules|@vite|@fs|@id|@react-refresh)\/|\.(js|jsx|css|svg|png|woff2?|ttf|ico|json|webp|jpg)(\?|$)/.test(u.slice(url.length))) return; if (u.startsWith('data:')) return; requests.push(`${r.method()} ${u.startsWith(url) ? u.slice(url.length) : u}`); });
  const settle = (ms = 900) => page.waitForTimeout(ms);
  const go = async (p) => { await page.goto(url + p, { waitUntil: 'domcontentloaded', timeout: 30000 }).catch((e) => log.push(`goto ${p}: ${String(e).slice(0, 80)}`)); await settle(2500); };
  const budget = (ms, f) => Promise.race([f(), new Promise((r) => setTimeout(() => r('BUDGET'), ms))]);
  if (mode === 'seed') {
    await go('/create');
    const made = await page.evaluate(async () => {
      const { useStore } = await import('/src/store/index.js'); const s = useStore.getState(); const out = {};
      try { out.inst = await s.addCustomItem('institutions', { name: 'The Salt Exchequer', category: 'Economy', description: 'A counting house for salt.' }); } catch (e) { out.instErr = String(e); }
      try { out.deity = await s.addCustomItem('deities', { name: 'Vessa of the Weir', alignmentAxis: 'neutral', rankAxis: 'greater', domain: 'harvest' }); } catch (e) { out.deityErr = String(e); }
      try { out.camp = s.createCampaign('The Weir March'); } catch (e) { out.campErr = String(e); }
      try { s.updateConfig({ useCustomContent: true, primaryDeityRef: 'deity:dc2:vessa-of-the-weir', primaryDeitySnapshot: { _deityRef: 'deity:dc2:vessa-of-the-weir', name: 'Vessa of the Weir' } }); } catch (e) { out.cfgErr = String(e); }
      try { await s.setProductPref('campaignMapAutosave', false); } catch (e) { out.prefErr = String(e); }
      const g = useStore.getState(); out.cfg = { sw: g.config.useCustomContent, patron: g.config.primaryDeityRef ?? null }; out.libCount = g.getCustomContentCount?.(); out.campaigns = (g.campaigns || []).length; out.prefs = g.productPrefs;
      return JSON.parse(JSON.stringify(out));
    });
    await settle(1500);
    const local = await page.evaluate(() => Object.fromEntries(Object.keys(localStorage).map((k) => [k, localStorage.getItem(k)])));
    fs.writeFileSync(outPath, JSON.stringify({ made, local }));
    console.log(JSON.stringify(made).slice(0, 600)); await browser.close(); return;
  }
  const before = await (async () => { await go('/'); return page.evaluate(() => Object.fromEntries(Object.keys(localStorage).map((k) => [k, localStorage.getItem(k)]))); })();
  if (mode === 'load') {
    const src = JSON.parse(fs.readFileSync(loadFrom, 'utf8'));
    const res = await page.evaluate(async () => {
      const { useStore } = await import('/src/store/index.js'); const out = [];
      const saves = JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]');
      for (const sv of saves) {
        const stored = JSON.stringify(sv.settlement ?? sv.data ?? sv);
        try { await useStore.getState().loadSettlement?.(sv) ?? useStore.getState().hydrateFromSave?.(sv); } catch (e) { out.push({ id: sv.id, err: String(e) }); continue; }
        const live = useStore.getState().settlement; const loaded = JSON.stringify(live);
        out.push({ id: sv.id, name: live?.name, sameRecord: loaded === stored, provenance: live?.customContentProvenance?.environment?.environmentId ?? null, patron: live?.config?.primaryDeityRef ?? null });
      }
      return out;
    });
    fs.writeFileSync(outPath, JSON.stringify({ res, fromKeys: Object.keys(src.after || {}) }));
    console.log(JSON.stringify(res).slice(0, 800)); await browser.close(); return;
  }
  for (const p of ROUTES) {
    const verdict = await budget(150000, async () => { try {
      await go(p);
      if (p === '/create') {
        const forge = page.getByRole('button', { name: /Forge|Generate|Begin a settlement/i }).first();
        if (await forge.isVisible().catch(() => false)) { await forge.click(); await settle(6000); }
        const save = page.getByRole('button', { name: /^Save( to Library)?$/i }).first();
        if (await save.isVisible().catch(() => false)) { await save.click(); await settle(2000); log.push('saved'); }
      }
      const handles = await page.locator('main button:visible, main [role="tab"]:visible, main summary:visible, main input[type="checkbox"]:visible, main select:visible').all();
      let clicked = 0;
      for (const h of handles.slice(0, 40)) {
        const name = ((await h.getAttribute('aria-label').catch(() => '')) || (await h.innerText().catch(() => '')) || '').trim().slice(0, 60);
        if (SKIP.test(name) || !(await h.isEnabled().catch(() => false))) continue;
        try { await h.click({ timeout: 1000 }); clicked += 1; await settle(300); await page.keyboard.press('Escape').catch(() => {}); } catch {}
        if (!page.url().startsWith(url + p) && p !== '/') { await go(p); }
        if (clicked >= 20) break;
      }
      log.push(`${p}: ${clicked} clicked of ${handles.length}`);
    } catch (e) { log.push(`${p}: ERROR ${String(e).slice(0, 120)}`); } });
    if (verdict === 'BUDGET') log.push(`${p}: stopped at its 150 s budget`);
    console.log(log[log.length - 1]);
  }
  await go('/');
  const after = await page.evaluate(() => Object.fromEntries(Object.keys(localStorage).map((k) => [k, localStorage.getItem(k)])));
  const set = writes.map((w) => `${w.kind} ${w.op} ${norm(w.key)} ${w.value !== undefined && w.value !== '' ? shapeOf(parse(w.value)) : ''}`);
  fs.writeFileSync(outPath, JSON.stringify({ log, writes: [...new Set(set)].sort(), writeCount: writes.length, requests: [...new Set(requests)].sort(), before, after }));
  console.log(log.join('\n')); await browser.close();
})().catch((e) => { console.error('FATAL', e); process.exit(1); });
