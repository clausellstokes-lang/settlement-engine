// THE TOWN CENSUS (READER 129). One premium owner generates N towns through the hero, saves each, and every surface
// it can reach is scanned for EVERY town's seed so far (full, its 6-char entropy tail, its 12-char prefix).
const fs = require('fs'); const path = require('path'); const { execFileSync } = require('child_process');
const { chromium, ctxFor } = require('./common.cjs');
const { scanAll, CLIP_SPY } = require('./scanlib.cjs');
const OUT = process.argv[2]; const BASE = process.argv[3] || 'http://localhost:5173';
const N = Number(process.argv[4] || 42); const DEEP = Number(process.argv[5] || 12); const TAG = process.argv[6] || 'tip';
const FILES = path.join(OUT, TAG + '-files'); fs.mkdirSync(FILES, { recursive: true });
const towns = []; const hits = []; const files = []; const errors = []; let surfaces = 0;
const needlesOf = () => towns.flatMap((t) => [t.seed, t.seed.slice(-6), t.seed.slice(0, 12)]);
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
async function scanHere(p, label) {
  surfaces += 1;
  const h = await scanAll(p, needlesOf());
  for (const x of h) hits.push({ label, ...x });
  return h.length;
}
function searchFile(f, name) {
  let txt = '';
  try { txt = f.endsWith('.pdf') ? execFileSync('pdftotext', ['-q', f, '-'], { encoding: 'utf8', maxBuffer: 64 << 20 }) : f.endsWith('.zip') ? execFileSync('unzip', ['-p', f], { encoding: 'latin1', maxBuffer: 256 << 20 }) + '\n' + execFileSync('unzip', ['-Z1', f], { encoding: 'utf8' }) : fs.readFileSync(f, 'utf8'); } catch (e) { txt = ''; errors.push('read ' + name + ' ' + String(e).slice(0, 80)); }
  const raw = fs.readFileSync(f).toString('latin1');
  const found = [];
  for (const n of needlesOf()) { if (txt.toLowerCase().includes(n.toLowerCase())) found.push({ n, in: 'text' }); if (raw.toLowerCase().includes(n.toLowerCase())) found.push({ n, in: 'raw' }); if (name.toLowerCase().includes(n.toLowerCase())) found.push({ n, in: 'filename' }); }
  files.push({ name, bytes: fs.statSync(f).size, textChars: txt.length, found });
}
async function tryDownload(p, clicker, label) {
  try {
    const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 45000 }), clicker()]);
    const name = dl.suggestedFilename(); const f = path.join(FILES, `${towns.length}-${label}-${name}`.replace(/[^\w.-]+/g, '_'));
    await dl.saveAs(f); searchFile(f, name); return name;
  } catch (e) { errors.push(`download ${label}: ${String(e).slice(0, 100)}`); return null; }
}
async function walkTabs(p, label, limit = 40) {
  // two levels: every tab of the first tablist, and under each, every tab of the other tablists
  const clickTab = (name, listIndex) => p.evaluate(([nm, li]) => { const lists = [...document.querySelectorAll('[role="tablist"]')].filter((l) => l.getBoundingClientRect().width > 0); const pool = li == null ? [...document.querySelectorAll('[role="tab"]')] : [...(lists[li]?.querySelectorAll('[role="tab"]') || [])]; const el = pool.find((e) => e.innerText.trim() === nm && e.getBoundingClientRect().width > 0); if (!el) return false; el.click(); return true; }, [name, listIndex]);
  const listNames = () => p.evaluate(() => [...document.querySelectorAll('[role="tablist"]')].filter((l) => l.getBoundingClientRect().width > 0).map((l) => [...l.querySelectorAll('[role="tab"]')].map((e) => e.innerText.trim()).filter(Boolean)));
  let clicks = 0;
  const lists0 = await listNames(); if (!lists0.length) return 0;
  for (const top of lists0[0]) {
    if (clicks >= limit) break;
    if (!(await clickTab(top, 0))) { errors.push(`tab ${top}: not found`); continue; }
    clicks++; await p.waitForTimeout(700); await scanHere(p, `${label} tab:${top}`);
    const lists = await listNames();
    for (let li = 1; li < lists.length; li++) for (const sub of lists[li]) {
      if (clicks >= limit) break;
      if (!(await clickTab(sub, li))) continue;
      clicks++; await p.waitForTimeout(600); await scanHere(p, `${label} tab:${top}/${sub}`);
    }
  }
  return clicks;
}
async function expandAll(p, label) {
  const ex = p.locator('[aria-expanded="false"]');
  const k = Math.min(await ex.count(), 30);
  for (let i = 0; i < k; i++) { try { await ex.nth(0).click({ timeout: 1500 }); await p.waitForTimeout(150); } catch { break; } }
  await scanHere(p, `${label} expanded`);
}
(async () => {
  const b = await chromium.launch();
  const ctx = await ctxFor(b, 'census-owner-' + TAG, 'premium', process.env.R129_ROLE || 'admin');
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: BASE });
  await ctx.addInitScript(CLIP_SPY);
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errors.push('PAGEERR ' + String(e).slice(0, 160)));
  let prev = null;
  for (let i = 0; i < N; i++) {
    try {
      await p.goto(BASE + '/create'); 
      const hero = p.locator('section[aria-label*="generator"]').first(); await hero.waitFor({ timeout: 30000 });
      await hero.getByRole('button', { name: /Generate a|Forge a/i }).first().click();
      await p.waitForFunction((pv) => { const s = window.__store?.getState()?.settlement; return s?._seed && s._seed !== pv; }, prev, { timeout: 120000 });
      await p.getByRole('button', { name: /^Save to Library$/ }).first().waitFor({ timeout: 90000 });
      const t = await p.evaluate(() => { const s = window.__store.getState().settlement; return { seed: s._seed, receipt: s.generationCoherenceReceipt?.seed ?? null, tier: s.tier, name: s.name }; });
      prev = t.seed; towns.push(t);
      await scanHere(p, `town${i} output`);
      await walkTabs(p, `town${i} output`, 25);
      await p.getByRole('button', { name: /^Save to Library$/ }).first().click(); await p.waitForTimeout(2000);
      t.saveId = await p.evaluate((sd) => { const arr = JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]'); const r = arr.find((x) => (x.settlement?._seed ?? x.data?._seed ?? x.seed) === sd); return r?.id ?? null; }, t.seed);
      if (t.saveId == null) { errors.push(`town${i}: no save id`); continue; }
      await p.goto(BASE + '/settlements/' + encodeURIComponent(t.saveId)); await p.waitForTimeout(4500);
      await scanHere(p, `town${i} detail`);
      if (i < DEEP) {
        await walkTabs(p, `town${i} detail`, 40);
        await expandAll(p, `town${i} detail`);
        // more actions
        const more = p.getByRole('button', { name: /^Show \d+ more/ }); if (await more.count()) { await more.first().click().catch(() => {}); await p.waitForTimeout(500); await scanHere(p, `town${i} more`); }
        // export dossier menu: every item that downloads
        const exp = p.getByRole('button', { name: /^Export Dossier/ });
        if (await exp.count()) {
          await exp.first().click().catch(() => {}); await p.waitForTimeout(800);
          await scanHere(p, `town${i} export-menu`);
          const options = ['Draft Brief', 'PDF Dossier', 'Foundry VTT Module'];
          t.exportItems = options;
          for (const opt of options) {
            await p.goto(BASE + '/settlements/' + encodeURIComponent(t.saveId)); await p.waitForTimeout(3000);
            await p.getByRole('button', { name: /^Export Dossier/ }).first().click().catch(() => {}); await p.waitForTimeout(800);
            const picked = await p.evaluate((o) => { const d = document.querySelector('[role="dialog"]'); const el = d && [...d.querySelectorAll('button')].find((b) => b.innerText.trim().startsWith(o)); if (!el) return false; el.click(); return true; }, opt);
            if (!picked) { errors.push('export option not found ' + opt); continue; }
            await p.waitForTimeout(500);
            await scanHere(p, `town${i} export-dialog ${opt}`);
            await tryDownload(p, () => p.evaluate(() => { const d = document.querySelector('[role="dialog"]'); const el = d && [...d.querySelectorAll('button')].find((b) => /^Export\s/.test(b.innerText.trim())); if (el) el.click(); return !!el; }), `export-${opt.replace(/\s+/g, '')}`);
            await p.waitForTimeout(800);
            await scanHere(p, `town${i} after export ${opt}`);
          }
        }
        // edit dossier
        await p.goto(BASE + '/settlements/' + encodeURIComponent(t.saveId)); await p.waitForTimeout(3500);
        const ed = p.getByRole('button', { name: /^Edit Dossier/ });
        if (await ed.count()) { await ed.first().click().catch(() => {}); await p.waitForTimeout(2500); await scanHere(p, `town${i} edit`); await walkTabs(p, `town${i} edit`, 25); await expandAll(p, `town${i} edit`); }
        // session mode, tonight
        for (const nm of [/^Session Mode/, /^Open Tonight/]) {
          await p.goto(BASE + '/settlements/' + encodeURIComponent(t.saveId)); await p.waitForTimeout(3500);
          const bt = p.getByRole('button', { name: nm }); if (await bt.count()) { await bt.first().click().catch(() => {}); await p.waitForTimeout(2500); await scanHere(p, `town${i} ${nm}`); await walkTabs(p, `town${i} ${nm}`, 15); }
        }
      } else {
        await walkTabs(p, `town${i} detail`, 8);
      }
      log(`town ${i + 1}/${N} ${t.tier} hits so far ${hits.length} surfaces ${surfaces} files ${files.length} errors ${errors.length}`);
    } catch (e) { errors.push(`town${i}: ${String(e).slice(0, 160)}`); log('ERR town', i, String(e).slice(0, 120)); }
  }
  for (const [label, url] of [['library', '/settlements'], ['screen', '/screen'], ['create', '/create'], ['account', '/account'], ['realm', '/realm'], ['home', '/']]) {
    try { await p.goto(BASE + url); await p.waitForTimeout(5000); await scanHere(p, label); if (label === 'library') { await walkTabs(p, 'library', 10); await expandAll(p, 'library'); } } catch (e) { errors.push(label + ' ' + String(e).slice(0, 80)); }
  }
  const clip = await p.evaluate(() => window.__clip || []).catch(() => []);
  const clipHits = clip.filter((c) => needlesOf().some((n) => c.toLowerCase().includes(n.toLowerCase())));
  const summary = { tag: TAG, towns: towns.length, deep: Math.min(DEEP, towns.length), surfaces, hits: hits.length, hitsVisible: hits.filter((h) => h.visible).length, files: files.length, fileHits: files.filter((f) => f.found.length).length, clipboardWrites: clip.length, clipboardHits: clipHits.length, errors: errors.length, tiers: towns.reduce((a, t) => (a[t.tier] = (a[t.tier] || 0) + 1, a), {}), receiptCarriesSeed: towns.filter((t) => t.receipt === t.seed).length };
  fs.writeFileSync(path.join(OUT, TAG + '-census.json'), JSON.stringify({ summary, towns, hits, files, clip, errors }, null, 1));
  console.log(JSON.stringify(summary, null, 1));
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
