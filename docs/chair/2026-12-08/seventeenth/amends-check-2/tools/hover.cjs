// hover.cjs: AMENDS CHECK 2, part B2. THE INK OF A REFERENCE ROW AT REST AND ON HOVER, by computed style and by
// pixels, at 1440 (a real mouse move, Chromium). For each named row: scrolled to the middle and held until still;
// four states: rest (pointer at 1,1), the pointer on the label, on the gap between label and line, on the line;
// per state the computed colour of the label and the line (and their underline), and a picture of the row's box
// (viewport clip, 4 px of margin), saved as <out>/<label>-<row>-<state>.png. The label is the link's first span (or
// the link with no span); the line is `.guide-after` (or the link's last span, before the rebuild).
//   node hover.cjs <worktree> <base url> <label> <out dir> [rows, default tiers,living]
const W = process.argv[2], BASE = process.argv[3], L = process.argv[4], OUT = process.argv[5];
const ROWS = (process.argv[6] || 'tiers,living').split(',');
const { chromium } = require(W + '/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  await p.goto(BASE + '/about/guide');
  await p.waitForSelector('a[href^="/compendium?tab="]', { timeout: 20000 });
  await p.evaluate(() => document.fonts.ready);
  const out = [];
  for (const key of ROWS) {
    const sel = `a[href="/compendium?tab=${key}"]`;
    await p.mouse.move(1, 1);
    await p.locator(sel).first().evaluate((a) => a.scrollIntoView({ block: 'center' }));
    let last = '';
    for (let i = 0; i < 20; i++) { await p.waitForTimeout(150); const now = await p.locator(sel).first().evaluate((a) => JSON.stringify((a.closest('li') || a).getBoundingClientRect())); if (now === last) break; last = now; }
    const geo = await p.locator(sel).first().evaluate((a) => {
      const row = a.closest('li') || a; const spans = [...a.querySelectorAll('span')];
      const label = spans.length ? spans[0] : a; const line = row.querySelector('.guide-after') || (spans.length > 1 ? spans[spans.length - 1] : null);
      label.dataset.acL = '1'; if (line) line.dataset.acN = '1';
      const lr = label.getClientRects()[0], nr = line ? line.getClientRects()[0] : null, o = row.getBoundingClientRect();
      const mid = (r) => [r.left + Math.min(r.width / 2, 20), r.top + r.height / 2];
      return { label: mid(lr), line: nr ? mid(nr) : null, gap: nr ? [(lr.right + nr.left) / 2, lr.top + lr.height / 2] : null,
        clip: { x: Math.max(0, o.left - 4), y: Math.max(0, o.top - 4), width: o.width + 8, height: o.height + 8 },
        lineInLink: line ? a.contains(line) : null, transition: getComputedStyle(a).transition + ' | ' + getComputedStyle(label).transition };
    });
    const ink = () => p.evaluate(() => {
      const c = (e) => { if (!e) return null; const s = getComputedStyle(e); return { color: s.color, deco: s.textDecorationLine + ' ' + s.textDecorationColor }; };
      const l = document.querySelector('[data-ac-l]'), n = document.querySelector('[data-ac-n]');
      const r = { label: c(l), line: c(n) }; l.removeAttribute('data-ac-l'); if (n) n.removeAttribute('data-ac-n');
      return r;
    });
    const mark = () => p.locator(sel).first().evaluate((a) => { const row = a.closest('li') || a; const spans = [...a.querySelectorAll('span')]; const label = spans.length ? spans[0] : a; const line = row.querySelector('.guide-after') || (spans.length > 1 ? spans[spans.length - 1] : null); label.dataset.acL = '1'; if (line) line.dataset.acN = '1'; });
    const row = { key, lineInLink: geo.lineInLink, transition: geo.transition, states: {} };
    for (const [state, pt] of [['rest', [1, 1]], ['onLabel', geo.label], ['onGap', geo.gap], ['onLine', geo.line]]) {
      if (!pt) continue;
      await p.mouse.move(pt[0], pt[1]); await p.waitForTimeout(600);
      await mark(); const s = await ink();
      const file = `${OUT}/${L}-${key}-${state}.png`;
      await p.screenshot({ path: file, clip: geo.clip });
      row.states[state] = { at: pt.map((v) => Math.round(v)), label: s.label, line: s.line };
    }
    await p.mouse.move(1, 1);
    out.push(row);
  }
  console.log(JSON.stringify({ tree: L, base: BASE, rows: out }, null, 1));
  await b.close();
})().catch((e) => { console.error('ERR', e.message); process.exit(1); });
