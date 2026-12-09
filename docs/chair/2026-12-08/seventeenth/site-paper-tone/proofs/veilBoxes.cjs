// veilBoxes.cjs (PAPER TONE 1 proofs (a) and (c)): base (4181) beside tip (4182), the seven washed pages.
//   node <this> veil  [--routes /terms,...] [--widths 1440,390]   (a) THE VEIL: main's children (and their
//        descendants) hidden, main::before (the paper) removed, the shell hidden (header, footer, nav and every
//        element outside main computed fixed or sticky, with their descendants); full-page pictures, pixels differing.
//        --keep-paper: the control (the paper left on: the proof must then count the paper's change).
//   node <this> boxes [--routes ...] [--widths 1440,800,390]       (c) every element under main, document order:
//        getBoundingClientRect + scrollY (x, y, w, h), base beside tip, equal within 0.01 px or NAMED.
// Contexts: deviceScaleFactor 1, reducedMotion reduce, 390 as a phone (390 x 844, isMobile, hasTouch), else W x 900;
// requests off localhost aborted; settled on the route's loading mark gone, document.fonts.ready and 1.5 s.
// Run from the repository root. Exit 0 when nothing differs, 1 when something does.
const { chromium } = require(process.cwd() + '/node_modules/playwright');
const sharp = require(process.cwd() + '/node_modules/sharp');
const A = process.argv.slice(2); const mode = A[0];
const opt = (k, d) => { const i = A.indexOf('--' + k); return i > 0 ? A[i + 1] : d; };
const ROUTES = opt('routes', '/terms,/privacy,/refunds,/roadmap,/about/what-this-is,/about/guide,/first-hundred').split(',');
const WIDTHS = opt('widths', mode === 'boxes' ? '1440,800,390' : '1440,390').split(',').map(Number);
const BASE = 'http://localhost:4181', TIP = 'http://localhost:4182';
const VEIL = 'main#main-content > *, main#main-content > * * { visibility: hidden !important; }'
  + (A.includes('--keep-paper') ? '' : ' .page-wash main#main-content::before { display: none !important; }')
  + ' header, header *, footer, footer *, nav, nav *, [data-veil-hide], [data-veil-hide] * { visibility: hidden !important; }';
async function open(b, base, route, w) {
  const phone = w < 600;
  const ctx = await b.newContext({ viewport: { width: w, height: phone ? 844 : 900 }, deviceScaleFactor: 1, isMobile: phone, hasTouch: phone, reducedMotion: 'reduce', locale: 'en-GB' });
  const p = await ctx.newPage();
  await p.route(/^https?:\/\/(?!(localhost|127\.0\.0\.1)(:\d+)?\/)/, (r) => r.abort());
  await p.goto(base + route, { waitUntil: 'domcontentloaded', timeout: 45000 });
  try { await p.waitForSelector('[data-sf-route-loading]', { state: 'detached', timeout: 15000 }); } catch { /* none */ }
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(1500);
  return { ctx, p };
}
async function veilShot(b, base, route, w) {
  const { ctx, p } = await open(b, base, route, w);
  const hidden = await p.evaluate(() => { const m = document.querySelector('main#main-content'); let n = 0;
    for (const el of document.querySelectorAll('body *')) { if (m.contains(el)) continue; const s = getComputedStyle(el); if (s.position === 'fixed' || s.position === 'sticky') { el.setAttribute('data-veil-hide', ''); n++; } } return n; });
  await p.addStyleTag({ content: VEIL }); await p.waitForTimeout(400);
  const png = await p.screenshot({ fullPage: true, animations: 'disabled', caret: 'hide' }); await ctx.close();
  const { data, info } = await sharp(png).raw().toBuffer({ resolveWithObject: true });
  return { data, w: info.width, h: info.height, ch: info.channels, hidden };
}
async function boxes(b, base, route, w) {
  const { ctx, p } = await open(b, base, route, w);
  const r = await p.evaluate(() => { const m = document.querySelector('main#main-content'); const sy = scrollY, sx = scrollX;
    const name = (el) => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
    const out = [['main', ...(() => { const q = m.getBoundingClientRect(); return [q.left + sx, q.top + sy, q.width, q.height]; })()]];
    for (const el of m.querySelectorAll('*')) { const q = el.getBoundingClientRect(); out.push([name(el) + ' "' + (el.textContent || '').trim().slice(0, 30).replace(/\s+/g, ' ') + '"', q.left + sx, q.top + sy, q.width, q.height]); }
    return out; });
  await ctx.close(); return r;
}
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); let bad = 0;
  for (const route of ROUTES) for (const w of WIDTHS) {
    if (mode === 'veil') {
      const a = await veilShot(b, BASE, route, w), t = await veilShot(b, TIP, route, w);
      let n = 0, mx = 0; const H = Math.min(a.h, t.h);
      for (let y = 0; y < H; y++) for (let x = 0; x < a.w; x++) { const i = (y * a.w + x) * a.ch; const d = Math.max(Math.abs(a.data[i] - t.data[i]), Math.abs(a.data[i + 1] - t.data[i + 1]), Math.abs(a.data[i + 2] - t.data[i + 2])); if (d) { n++; if (d > mx) mx = d; } }
      if (n || a.h !== t.h) bad++;
      console.log(JSON.stringify({ route, w, size: [a.w + 'x' + a.h, t.w + 'x' + t.h], fixedHidden: [a.hidden, t.hidden], differing: n, of: a.w * H, maxChannelDelta: mx }));
    } else {
      const a = await boxes(b, BASE, route, w), t = await boxes(b, TIP, route, w); const named = [];
      if (a.length !== t.length) named.push(`count ${a.length} vs ${t.length}`);
      for (let i = 0; i < Math.min(a.length, t.length); i++) { const d = [1, 2, 3, 4].some((k) => Math.abs(a[i][k] - t[i][k]) > 0.01); if (d || a[i][0] !== t[i][0]) named.push(`#${i} ${a[i][0]} [${a[i].slice(1).map((v) => +v.toFixed(2))}] -> ${t[i][0]} [${t[i].slice(1).map((v) => +v.toFixed(2))}]`); }
      if (named.length) bad++;
      console.log(JSON.stringify({ route, w, elements: [a.length, t.length], mainBox: a[0].slice(1).map((v) => +v.toFixed(2)), moved: named.length, named: named.slice(0, 20) }));
    }
  }
  await b.close(); console.log(bad ? `DIFFER ${bad}` : 'ALL EQUAL'); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
