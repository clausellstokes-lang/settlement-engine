// (3) THE LEGITIMATE ROADS at the tip (and the showcase on both trees).
const { chromium, ctxFor } = require('./common.cjs');
const digest = (s) => JSON.stringify({ name: s.name, tier: s.tier, pop: s.population, npcs: (s.npcs || []).map((n) => n.name).slice(0, 20), inst: (s.institutions || []).map((i) => i.name).slice(0, 20) });
const clickText = (p, re) => p.evaluate((src) => { const r = new RegExp(src, 'i'); const el = [...document.querySelectorAll('button,[role="tab"]')].find((e) => r.test((e.getAttribute('aria-label') || '') + ' ' + (e.innerText || '').trim()) && e.getBoundingClientRect().width > 0 && !e.disabled); if (!el) return false; el.click(); return true; }, re.source);
(async () => {
  const b = await chromium.launch(); const out = {};
  const BASE = 'http://localhost:5173';
  const ctx = await ctxFor(b, 'legit-owner', 'premium', 'admin');
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 120)));
  // town: generate (minted), regenerate draft (minted again), save, reload, reroll a section
  await p.goto(BASE + '/create');
  const hero = p.locator('section[aria-label*="generator"]').first(); await hero.waitFor({ timeout: 30000 });
  await hero.getByRole('button', { name: /Generate a|Forge a/i }).first().click();
  await p.waitForFunction(() => window.__store?.getState()?.settlement?._seed, null, { timeout: 120000 });
  const s1 = await p.evaluate(() => window.__store.getState().settlement._seed);
  await p.getByRole('button', { name: /Regenerate draft/ }).first().click().catch(() => {});
  await p.waitForFunction((pv) => { const s = window.__store.getState().settlement; return s?._seed && s._seed !== pv; }, s1, { timeout: 120000 }).catch(() => {});
  const s2 = await p.evaluate(() => window.__store.getState().settlement._seed);
  out.generateMints = { first: s1.length, regenerateDiffers: s1 !== s2 };
  await p.getByRole('button', { name: /^Save to Library$/ }).first().click(); await p.waitForTimeout(2500);
  const saved = await p.evaluate((sd) => { const arr = JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]'); const r = arr.find((x) => (x.settlement?._seed ?? x.seed) === sd); return r ? { id: r.id, seed: r.seed ?? null, inner: r.settlement?._seed ?? null } : null; }, s2);
  out.saveKeepsSeed = saved && saved.inner === s2;
  await p.goto(BASE + '/settlements/' + saved.id); await p.waitForTimeout(5000);
  const reloaded = await p.evaluate(() => window.__store.getState().settlement?._seed ?? null);
  out.reloadSameSeed = reloaded === s2;
  // reroll the NPCs or the history through the page's own control, then undo if offered
  const beforeRoster = await p.evaluate(() => JSON.stringify((window.__store.getState().settlement?.npcs || []).map((n) => n.name)));
  let rerolled = false;
  for (const tab of ['People', 'Systems', 'World']) { await clickText(p, new RegExp('^' + tab + '$')); await p.waitForTimeout(600); if (await clickText(p, /reroll/)) { rerolled = true; break; } }
  await p.waitForTimeout(6000);
  const after = await p.evaluate(() => ({ seed: window.__store.getState().settlement?._seed ?? null, roster: JSON.stringify((window.__store.getState().settlement?.npcs || []).map((n) => n.name)) }));
  out.reroll = { clicked: rerolled, storedSeedKept: after.seed === s2, rosterChanged: after.roster !== beforeRoster };
  // realm: Surprise me with Tone pinned
  await p.goto(BASE + '/realm'); await p.waitForTimeout(6000);
  const pinTone = await p.evaluate(() => { const b = [...document.querySelectorAll('button[aria-pressed]')].find((x) => /tone/i.test(x.getAttribute('aria-label') || x.title || '')); if (!b) return false; if (b.getAttribute('aria-pressed') !== 'true') b.click(); return true; });
  const readKnobs = () => p.evaluate(() => [...document.querySelectorAll('select')].map((s) => s.value).join('|'));
  const seen = new Set(); const tones = new Set(); 
  for (let k = 0; k < 12; k++) { await p.getByTestId('instant-world-surprise').click().catch(() => {}); await p.waitForTimeout(150); const v = await readKnobs(); seen.add(v); }
  out.surprise = { pinFound: pinTone, distinctKnobStates: seen.size, states: [...seen].slice(0, 4) };
  out.realmFormInputs = await p.evaluate(() => [...document.querySelectorAll('input[type="text"], input:not([type])')].map((i) => i.getAttribute('aria-label') || i.placeholder || i.name).filter(Boolean));
  out.errs = errs.slice(0, 4);
  await ctx.close();
  // the showcase: the About page's "Forge this exact town" on both trees
  for (const [tag, base] of [['tip', 'http://localhost:5173'], ['line', 'http://localhost:5174']]) {
    const c2 = await ctxFor(b, 'showcase-' + tag, 'premium', 'user'); const q = await c2.newPage();
    await q.goto(base + '/about/what-this-is'); await q.waitForTimeout(5000);
    const ok = await clickText(q, /Forge this exact town/);
    await q.waitForFunction(() => window.__store?.getState()?.settlement?.name, null, { timeout: 120000 }).catch(() => {});
    const d = await q.evaluate((dg) => { const s = window.__store.getState().settlement; return s ? eval('(' + dg + ')')(s) : null; }, digest.toString());
    out['showcase_' + tag] = { clicked: ok, digest: d };
    await c2.close();
  }
  out.showcaseEqual = out.showcase_tip?.digest != null && out.showcase_tip.digest === out.showcase_line?.digest;
  console.log(JSON.stringify(out, null, 1));
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
