// R6: one focused reading per guarantee against the planted tree's dev server (PD_TIP_URL).
// Prints one JSON line: { id, verdict: RED|GREEN, why }. Keyboard by the stand-in (mode B).
const { URLS, browser, context, settle, frames, snapInPage } = require('./pd-lib.cjs');
const id = process.argv[2];
const guarantee = id.split('-')[0];

async function openFirst(page) {
  await page.goto(URLS.tip + '/create');
  await settle(page);
  await page.getByRole('button', { name: 'Ask the Surveyor', exact: true }).evaluate((el) => el.click());
  await page.locator('.sf-door-panel textarea').first().waitFor({ timeout: 8000 });
  await frames(page);
}
async function grow(page) {
  await page.locator('.sf-door-panel textarea').first().fill('Who rules here?');
  await page.locator('.sf-door-panel button[aria-label="Send"]').evaluate((el) => el.click());
  await page.locator('.sf-door-panel--chat').first().waitFor({ timeout: 10000 });
  await page.waitForTimeout(500);
  await frames(page);
}
async function gapAt(page, L) {
  await page.evaluate((L) => window.__pdKbd(L), L);
  await frames(page);
  const s = await page.evaluate(snapInPage);
  const foot = s.row[1] + s.row[3];
  return { gap: Math.round(s.ih - L - foot), toBar: Math.round(s.barTop - foot) };
}

(async () => {
  const b = await browser();
  const phone = { w: 390, h: 844, phone: true, signedIn: true, vvStub: true };
  let verdict = 'GREEN', why = '';
  try {
    if (guarantee === 'P41') {
      const ctx = await context(b, phone); const page = await ctx.newPage();
      await openFirst(page);
      const s = await page.evaluate(snapInPage);
      const hit = s.ctrls.filter((c) => c.barOverlap > 0).map((c) => `${c.name.slice(0, 12)} ${c.barOverlap}px sq, grid ${c.grid}`);
      if (hit.length) { verdict = 'RED'; why = `under the bar: ${hit.join('; ')}`; } else why = 'every control clear of the bar';
    } else if (guarantee === 'P41b' || guarantee === 'P43') {
      const ctx = await context(b, phone); const page = await ctx.newPage();
      await openFirst(page);
      if (guarantee === 'P41b') await grow(page);
      const g0 = await gapAt(page, 0); const g150 = await gapAt(page, 150);
      why = `${guarantee === 'P41b' ? 'grown' : 'first open'}: over the bar with none ${g0.toBar}; over a 150 px keyboard ${g150.gap}`;
      if (g0.toBar < 0 || g150.gap !== g0.toBar) verdict = 'RED';
    } else if (guarantee === 'P44') {
      const ctx = await context(b, phone); const page = await ctx.newPage();
      await openFirst(page);
      await page.locator('.sf-door-panel textarea').first().fill('half a thought');
      const close = page.locator('.sf-door-panel button[aria-label="Close the Surveyor"]');
      if (!(await close.count())) { verdict = 'RED'; why = 'no close drawn in the first-open chat'; } else {
        await close.tap({ timeout: 3000 });
        await frames(page);
        const open = await page.evaluate(() => !!document.querySelector('.sf-door-panel'));
        await page.getByRole('button', { name: 'Ask the Surveyor', exact: true }).tap({ timeout: 3000 });
        const draft = await page.locator('.sf-door-panel textarea').first().inputValue();
        why = `after the close the chat ${open ? 'STAYS OPEN' : 'is closed'}; the draft on re-opening "${draft}"`;
        if (open || draft !== 'half a thought') verdict = 'RED';
      }
    } else if (guarantee === 'P42') {
      const reds = [];
      for (const [w, h] of [[390, 844], [430, 932], [360, 640]]) {
        const ctx = await context(b, { w, h, phone: true, signedIn: true }); const page = await ctx.newPage();
        for (const p of ['/create', '/screen', '/about/guide', '/compendium', '/gallery', '/settlements']) {
          await page.goto(URLS.tip + p); await settle(page);
          const r = await page.evaluate(() => {
            const tab = document.querySelector('.sf-door-tab'); const lab = tab && tab.querySelector('.sf-door-label');
            const t = tab.getBoundingClientRect(); const l = lab.getBoundingClientRect();
            const inside = l.left >= t.left - 0.5 && l.right <= t.right + 0.5 && l.top >= t.top - 0.5 && l.bottom <= t.bottom + 0.5;
            const SEL = 'a[href], button, input, select, textarea, [role="button"]';
            const over = [...document.querySelectorAll(SEL)].filter((el) => el !== tab && !tab.contains(el)).filter((el) => {
              const r = el.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false;
              return Math.min(r.right, t.right) > Math.max(r.left, t.left) && Math.min(r.bottom, t.bottom) > Math.max(r.top, t.top);
            }).map((el) => (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 20));
            return { op: getComputedStyle(lab).opacity, inside, over };
          });
          if (r.op !== '1' || !r.inside) reds.push(`${w}x${h} ${p}: label opacity ${r.op}, inside ${r.inside}`);
          if (r.over.length) reds.push(`${w}x${h} ${p}: covers ${r.over.join(', ')}`);
        }
        await ctx.close();
      }
      if (reds.length) { verdict = 'RED'; why = reds.slice(0, 3).join('; '); } else why = 'label shown inside; no control under the tab on six paths at three sizes';
    }
  } catch (e) { verdict = 'RED'; why = `ERROR ${String(e.message).split('\n')[0].slice(0, 120)}`; }
  console.log(JSON.stringify({ id, verdict, why }));
  await b.close();
})();
