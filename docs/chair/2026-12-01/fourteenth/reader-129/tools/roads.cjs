// (2) the roads in at the tip: a seed in the query, the hash, a legacy view link; the Advanced panel's inputs.
const { chromium, ctxFor } = require('./common.cjs');
const BASE = process.argv[2] || 'http://localhost:5173';
(async () => {
  const b = await chromium.launch(); const out = {};
  for (const path of ['/create?seed=r129-chosen', '/create#seed=r129-chosen', '/?seed=r129-chosen&view=create', '/create?view=world&code=w1.abc.def', '/create?config=%7B%22_seed%22%3A%22r129-chosen%22%7D']) {
    const ctx = await ctxFor(b, 'roads-' + Math.random().toString(36).slice(2, 7), 'premium', 'user'); const p = await ctx.newPage();
    await p.goto(BASE + path); await p.waitForTimeout(3500);
    const hero = p.locator('section[aria-label*="generator"]').first();
    let seed = null;
    if (await hero.count()) { await hero.getByRole('button', { name: /Generate a|Forge a/i }).first().click().catch(() => {}); await p.waitForFunction(() => window.__store?.getState()?.settlement?._seed, null, { timeout: 120000 }).catch(() => {}); seed = await p.evaluate(() => window.__store.getState().settlement?._seed ?? null); }
    out[path] = { landed: await p.evaluate(() => location.pathname + location.search + location.hash), seedIsChosen: seed === 'r129-chosen', seedContainsChosen: !!(seed && String(seed).includes('r129-chosen')) };
    await ctx.close();
  }
  // the Advanced panel: every text input a person can type into before generating
  const ctx = await ctxFor(b, 'roads-adv', 'premium', 'user'); const p = await ctx.newPage();
  await p.goto(BASE + '/create'); await p.waitForTimeout(3500);
  await p.getByRole('button', { name: /^Advanced/ }).first().click().catch(() => {}); await p.waitForTimeout(3000);
  out.advancedInputs = await p.evaluate(() => [...document.querySelectorAll('input, textarea')].filter((i) => !['checkbox', 'radio', 'range', 'hidden', 'file'].includes(i.type)).map((i) => ({ type: i.type, label: i.getAttribute('aria-label') || i.placeholder || i.name || i.id })));
  out.advancedSeedWord = await p.evaluate(() => /\bseed\b/i.test(document.body.innerText));
  out.advancedSeedLabels = await p.evaluate(() => [...document.querySelectorAll('[aria-label],label,placeholder')].map((e) => e.getAttribute('aria-label') || e.textContent).filter((t) => /seed/i.test(t || '')));
  await ctx.close();
  console.log(JSON.stringify(out, null, 1));
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
