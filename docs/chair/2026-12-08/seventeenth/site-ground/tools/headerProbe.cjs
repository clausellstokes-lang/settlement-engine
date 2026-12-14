// headerProbe.cjs (SITE-GROUND 4, unit 2): the header strip, base (port 4181) beside tip (4182).
// (1) the computed style of the header, of the zero-height layer after it and of what lies under the strip's last
//     rows (main and its ::before): background colour with alpha, backdrop filter, border, shadow, and more;
// (2) the strip's pixels compared on bandsFlat's flat ground, three ways: as bandsFlat (`flat`); with main's content
//     hidden (`flat+children`: main > * invisible); with everything under the header hidden (`flat+main`: main's
//     children invisible and its ::before/::after removed).
// node docs/chair/2026-12-08/seventeenth/site-ground/tools/headerProbe.cjs  (both builds served first)
const { chromium } = require(process.cwd() + '/node_modules/playwright');
const FLAT = 'html, body, #root, main, .page-painted, .page-wash { background: rgb(128, 128, 128) !important; background-image: none !important; -webkit-mask: none !important; mask: none !important; } .page-painted::before, .page-painted::after, .page-wash::before, .page-wash::after { display: none !important; }';
const MODES = { flat: FLAT, 'flat+children': FLAT + ' main#main-content > * { visibility: hidden !important; }',
  'flat+main': FLAT + ' main#main-content > * { visibility: hidden !important; } main#main-content::before, main#main-content::after { content: none !important; display: none !important; }' };
const PROPS = ['backgroundColor', 'backgroundImage', 'backdropFilter', 'borderBottom', 'boxShadow', 'opacity', 'filter', 'position', 'zIndex', 'height', 'top'];
async function page(b, port, route, w) { const phone = w < 600; const ctx = await b.newContext({ viewport: { width: w, height: phone ? 844 : 900 }, deviceScaleFactor: 1, isMobile: phone, hasTouch: phone, locale: 'en-GB' });
  const p = await ctx.newPage(); await p.route((u) => !/localhost/.test(u.toString()), (r) => r.abort()); await p.goto(`http://localhost:${port}${route}`, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(600); return { ctx, p }; }
async function styles(p) { return p.evaluate((PROPS) => { const pick = (el, pseudo) => { if (!el) return null; const s = getComputedStyle(el, pseudo); const o = {}; for (const k of PROPS) o[k] = s[k]; if (pseudo) o.content = s.content; const r = el.getBoundingClientRect(); o.rect = [r.top, r.bottom].map((v) => +v.toFixed(2)); return o; };
  const h = document.querySelector('header'); const m = document.querySelector('main#main-content');
  return { header: pick(h), layer: pick(h && h.nextElementSibling), main: pick(m), 'main::before': pick(m, '::before'), 'main::after': pick(m, '::after') }; }, PROPS); }
async function strip(b, port, route, w, css) { const { ctx, p } = await page(b, port, route, w); await p.addStyleTag({ content: css }); await p.waitForTimeout(400);
  const hb = await p.evaluate(() => document.querySelector('header').getBoundingClientRect().bottom); const png = (await p.screenshot()).toString('base64'); await ctx.close(); return { hb, png }; }
(async () => { const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const cmp = await (await b.newContext()).newPage();
  const px = (s) => cmp.evaluate(async (s) => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return Array.from(g.getImageData(0, 0, i.width, i.height).data); }, s);
  for (const r of ['/terms', '/privacy']) for (const w of [1440, 390]) {
    if (r === '/terms') { const A = await page(b, 4181, r, w), B = await page(b, 4182, r, w); const sa = await styles(A.p), sb = await styles(B.p); await A.ctx.close(); await B.ctx.close();
      for (const k of Object.keys(sa)) { const d = {}; for (const f of Object.keys(sa[k] || {})) if (JSON.stringify(sa[k][f]) !== JSON.stringify(sb[k]?.[f])) d[f] = [sa[k][f], sb[k]?.[f]]; console.log(r, w, 'STYLE', k, Object.keys(d).length ? JSON.stringify(d) : 'equal', Object.keys(d).length ? '' : JSON.stringify(sa[k])); } }
    for (const [mode, css] of Object.entries(MODES)) { const A = await strip(b, 4181, r, w, css), B = await strip(b, 4182, r, w, css); const h = Math.floor(Math.min(A.hb, B.hb)); const da = await px(A.png), db = await px(B.png);
      let n = 0, mx = 0; const rows = new Set(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; const d = Math.max(Math.abs(da[i] - db[i]), Math.abs(da[i + 1] - db[i + 1]), Math.abs(da[i + 2] - db[i + 2])); if (d) { n++; mx = Math.max(mx, d); rows.add(y); } }
      console.log(r, w, 'STRIP', mode, JSON.stringify({ n, of: h * w, mx, rows: rows.size ? [Math.min(...rows), Math.max(...rows)] : [] })); } }
  await b.close(); })();
