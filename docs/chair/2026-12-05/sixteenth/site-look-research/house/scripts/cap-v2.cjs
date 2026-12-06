// cap-v2.cjs: cap.cjs in TELLS mode only, for the version 2 counter (2026-12-06). It loads each route and state
// exactly as cap.cjs does, then runs BOTH counters on the same loaded page: tools/tells-v1.cjs and tools/tells.cjs (v2).
// It writes house/tells-v2.jsonl only: no captures, no netload, no seed file, no tells.jsonl.
// Servers: vite preview of house/dist on :4180 and of house/dist-configured on :4181.
// House capture runner: our own app served locally by `vite preview --mode e2e` on :4180.
// Signed-in states use the e2e build's own mock-auth seam (localStorage `settlement_mock_auth`),
// exactly as e2e/*.spec.js do. usage: node cap.cjs <specs.json> [onlyNumbers,comma]
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const fs = require('fs');
const { pageFn } = require('/home/user/wt/site-look/tools/tells.cjs');
const { pageFn: pageFnV1 } = require('/home/user/wt/site-look/tools/tells-v1.cjs');
const TELLS = true;
const path = require('path');
const BASE = 'http://localhost:4180';
const CBASE = 'http://localhost:4181';
// The configured copy (dist-configured) believes Supabase lives at mock.supabase.co; every such request is
// answered here from the bucket's own saved settlement, as the repo's flow-e/flow-f specs stub theirs. Nothing leaves the machine.
async function stubSupabase(p, seed) {
  const saves = JSON.parse(seed.dnd_settlement_saves || '[]');
  const st = saves[0] ? saves[0].settlement : {};
  const names = ['Dunham', 'Cnocby', 'Mossgate', 'Black Crag', 'Harrowmere', 'Ashford'];
  const tiers = ['town', 'village', 'town', 'city', 'hamlet', 'village'];
  const tile = (i) => ({ id: 'srv-' + i, public_slug: names[i].toLowerCase().replace(/ /g, '-'), name: names[i], tier: tiers[i], published_at: '2026-11-0' + (i + 1) + 'T10:00:00Z', view_count: 12 * (i + 1), is_curated: false, gallery_description: '', gallery_image_url: '', gallery_tags: [], population: st.population || 900, data: { ...st, name: names[i] }, author_name: 'A game master', net_votes: i, total_count: 6, terrain: 'river' });
  await p.route(/^https?:\/\/(?!localhost|mock\.supabase\.co)/, (r) => r.abort());
  await p.route('https://mock.supabase.co/**', async (r) => {
    const u = r.request().url();
    const m = /rpc\/([a-z_]+)/.exec(u); const fn = m ? m[1] : '';
    let body = [];
    if (fn === 'list_gallery_dossiers') body = names.map((_, i) => tile(i));
    else if (fn === 'get_gallery_dossier') { const pd = r.request().postDataJSON() || {}; body = pd.dossier_slug === 'dunham' ? [tile(0)] : []; }
    else if (fn === 'get_unlisted_dossier') { const pd = r.request().postDataJSON() || {}; body = pd.p_slug === 'party-dunham' ? { id: 'srv-0', name: 'Dunham', tier: 'town', slug: 'party-dunham', dossier: st, author_name: 'A game master', is_owner: false, live: false } : null; }
    else if (fn === 'get_unlisted_dossier_version') body = null;
    else if (/^get_/.test(fn)) body = null;
    await r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
  });
}
const OUT = path.resolve(__dirname, '..');
const AUTH = {
  free: { user: { id: 'mock-house-free', email: 'gm@example.test', user_metadata: {} }, session: { access_token: 'mock-token' }, tier: 'free', role: 'user', displayName: 'Wanderer', isFounder: false, needsVerification: false, emailNotifications: true },
  premium: { user: { id: 'mock-house-paid', email: 'paid@example.test', user_metadata: {} }, session: { access_token: 'mock-token' }, tier: 'premium', role: 'user', displayName: 'Cartographer', isFounder: false, needsVerification: false, emailNotifications: true },
  admin: { user: { id: 'mock-house-staff', email: 'staff@example.test', user_metadata: {} }, session: { access_token: 'mock-token' }, tier: 'premium', role: 'admin', displayName: 'Staff', isFounder: false, needsVerification: false, emailNotifications: true },
};
const SEED_FILE = path.join(__dirname, 'seed-storage.json');

async function settle(p, ms = 2500) {
  await p.waitForTimeout(400);
  try { await p.waitForSelector('[data-sf-route-loading]', { state: 'detached', timeout: 15000 }); } catch (_) {}
  await p.waitForTimeout(ms);
}

const ACTIONS = {
  async generate(p) {
    const btn = p.getByRole('button', { name: /^Generate a|Forge a|Begin a settlement/i }).first();
    await btn.click({ timeout: 8000 });
  },
  async generateAndWait(p) {
    await ACTIONS.generate(p);
    await p.waitForTimeout(500);
    await p.keyboard.press('Escape').catch(() => {});
    await p.getByRole('button', { name: /Regenerate draft|Save to Library/ }).first().waitFor({ timeout: 45000 });
    await p.waitForTimeout(2000);
  },
  async loadingMoment(p) { await ACTIONS.generate(p); await p.waitForTimeout(1500); },
  async modeBasic(p) { await p.getByRole('button', { name: /Basic Generate/i }).first().click({ timeout: 8000 }); },
  async modeAdvanced(p) { await p.getByRole('button', { name: /Advanced Generate/i }).first().click({ timeout: 8000 }); },
  async palette(p) { await p.locator('body').click({ position: { x: 5, y: 300 } }).catch(() => {}); await p.keyboard.press('Control+k'); },
  async feedback(p) { await p.getByRole('button', { name: /Feedback & support/ }).first().click({ timeout: 8000 }); },
  async signInModal(p) { await p.getByRole('button', { name: /^Sign In$/i }).first().click({ timeout: 8000 }); },
  async accountMenu(p) {
    const b = p.locator('header button[aria-haspopup], button[aria-haspopup="menu"]').first();
    await b.click({ timeout: 8000 });
  },
  async buy(p) {
    const b = p.getByRole('button', { name: /^(Buy|Upgrade|Subscribe|Get |Choose|Start|Become)/i }).first();
    await b.click({ timeout: 8000 });
  },
  async save(p) { await p.getByRole('button', { name: /^Save to Library$/ }).first().click({ timeout: 8000 }); },
  async scrollMid(p) { for (let i = 0; i < 5; i++) { await p.mouse.wheel(0, 700); await p.waitForTimeout(500); } },
  async seeTier(p) { await p.getByRole('button', { name: /^See / }).first().click({ timeout: 8000 }); },
  async subscribe(p) { await p.getByRole('button', { name: /^Subscribe/ }).first().click({ timeout: 8000 }); },
  async staleDeploy(p) {
    await ACTIONS.generateAndWait(p);
    await p.route(/\/assets\/PricingPage-[^/]+\.js$/, (r) => r.abort());
    await p.route((u) => u.pathname === '/', async (r) => {
      const resp = await r.fetch(); let html = await resp.text();
      html = html.replace(/\/assets\/index-([A-Za-z0-9_-]+)\.js/, '/assets/index-NEWDEPLOY.js');
      await r.fulfill({ response: resp, body: html });
    });
    await p.getByRole('button', { name: /^Pricing$/ }).first().click({ timeout: 8000 });
    await p.waitForTimeout(3000);
  },
  async scrollEnd(p) { await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); },
};

(async () => {
  const specs = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  const only = process.argv[3] ? new Set(process.argv[3].split(',')) : null;
  const seed = fs.existsSync(SEED_FILE) ? JSON.parse(fs.readFileSync(SEED_FILE, 'utf8')) : {};
  const b = await chromium.launch();
  for (const s of specs) {
    if (only && !only.has(String(s.n))) continue;
    for (const w of s.widths || [1440, 390]) {
      const file = `${String(s.n).padStart(2, '0')}-house-${s.type}-${w}.png`;
      const ctx = await b.newContext({ viewport: { width: w, height: w < 600 ? 844 : 900 }, deviceScaleFactor: 1, locale: 'en-GB', isMobile: w < 600, hasTouch: w < 600 });
      const auth = s.auth ? AUTH[s.auth] : null;
      const store = s.seed ? seed : {};
      await ctx.addInitScript(({ a, st, first }) => {
        if (sessionStorage.getItem('__house_init')) return;
        sessionStorage.setItem('__house_init', '1');
        try { localStorage.clear(); } catch (_) {}
        for (const [k, v] of Object.entries(st)) { try { localStorage.setItem(k, v); } catch (_) {} }
        if (a) localStorage.setItem('settlement_mock_auth', JSON.stringify(a));
      }, { a: auth, st: store });
      if (TELLS && (s.n === 8 || !fs.existsSync(path.join(OUT, file)))) { await ctx.close(); continue; }
      const p = await ctx.newPage();
      const net = { requests: 0, bytes: {}, count: {} }; let firstLoad = true;
      p.on('requestfinished', async (r) => { if (!firstLoad) return; net.requests++; const t = r.resourceType(); let b = 0; try { const z = await r.sizes(); b = z.responseBodySize + z.responseHeadersSize; } catch (_) {} net.bytes[t] = (net.bytes[t] || 0) + b; net.count[t] = (net.count[t] || 0) + 1; });
      const errs = [];
      p.on('pageerror', (e) => errs.push(String(e).slice(0, 120)));
      let res = 'OK', note = '';
      try {
        if (s.server === 'configured') await stubSupabase(p, seed);
        else await p.route(/^https?:\/\/(?!localhost)/, (r) => r.abort());
        if (s.stub === 'chunkfail') {
          await p.route(/\/assets\/PricingPage-[^/]+\.js$/, (r) => r.abort());
        }
        await p.goto((s.server === 'configured' ? CBASE : BASE) + s.path, { waitUntil: 'domcontentloaded', timeout: 45000 });
        await settle(p, s.wait || 2500);
        firstLoad = false;
        for (const a of s.actions || []) { await ACTIONS[a](p); await p.waitForTimeout(s.after || 1500); }
        if (TELLS) {
          const v1 = await p.evaluate(pageFnV1, w);
          const v2 = await p.evaluate(pageFn, w);
          fs.appendFileSync(path.join(OUT, 'tells-v2.jsonl'), JSON.stringify({ file, url: p.url().replace(/^http:\/\/localhost:418[01]/, ''), width: w, errs: errs.slice(0, 3), v1, v2 }) + '\n');
          console.log(JSON.stringify({ res: 'TELLS', file })); await ctx.close(); continue;
        }
        const full = s.viewport ? false : true;
        if (full) {
          const h = await p.evaluate(() => Math.max(600, Math.min(document.documentElement.scrollHeight, 6000)));
          await p.screenshot({ path: path.join(OUT, file), clip: { x: 0, y: 0, width: w, height: h }, fullPage: true });
        } else {
          await p.screenshot({ path: path.join(OUT, file) });
        }
        note = p.url().replace(BASE, '').replace(CBASE, '');
      } catch (e) { res = 'FAIL'; note = String(e).slice(0, 200); }
      if (false && s.dumpSeed) {
        const ls = await p.evaluate(() => Object.fromEntries(Object.entries(localStorage)));
        delete ls.settlement_mock_auth;
        fs.writeFileSync(SEED_FILE, JSON.stringify(ls));
      }
      console.log(JSON.stringify({ res, file, final: note, errs: errs.slice(0, 3) }));
      await ctx.close();
    }
  }
  await b.close();
})();
