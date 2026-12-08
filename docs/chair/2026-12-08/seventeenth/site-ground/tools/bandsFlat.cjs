// bandsFlat.cjs (SITE-GROUND 3): bands.cjs with `--flat`: the ground behind the header (the painted wrapper, main,
// body and their pseudo-elements) made one flat grey on base and tip alike, so the header strip is compared on the
// same ground; 0 differing pixels means the header itself is unchanged. node <tools>/bandsFlat.cjs --flat
const { chromium } = require(process.cwd() + '/node_modules/playwright');
const FLAT = process.argv[2] === '--flat' ? 'html, body, #root, main, .page-painted, .page-wash { background: rgb(128, 128, 128) !important; background-image: none !important; -webkit-mask: none !important; mask: none !important; } .page-painted::before, .page-painted::after, .page-wash::before, .page-wash::after { display: none !important; }' : '';
async function shot(b, port, route, w) { const phone = w < 600; const ctx = await b.newContext({ viewport: { width: w, height: phone ? 844 : 900 }, deviceScaleFactor: 1, isMobile: phone, hasTouch: phone, locale: 'en-GB' });
 const p = await ctx.newPage(); await p.route(u => !/localhost/.test(u.toString()), r => r.abort()); await p.goto(`http://localhost:${port}${route}`, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(600);
 if (FLAT) { await p.addStyleTag({ content: FLAT }); await p.waitForTimeout(400); }
 const hdr = await p.evaluate(() => { const q = document.querySelector('header').getBoundingClientRect(); return [q.top, q.bottom]; });
 const top = (await p.screenshot()).toString('base64');
 await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await p.waitForTimeout(600);
 const f = await p.evaluate(() => { const q = document.querySelector('footer').getBoundingClientRect(); return [q.top, q.bottom, innerHeight]; });
 const bot = (await p.screenshot()).toString('base64'); await ctx.close(); return { hdr, top, f, bot }; }
(async () => { const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const cmp = await (await b.newContext()).newPage();
 const px = (s) => cmp.evaluate(async (s) => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return Array.from(g.getImageData(0, 0, i.width, i.height).data); }, s);
 for (const r of ['/terms', '/privacy']) for (const w of [1440, 390]) { const A = await shot(b, 4181, r, w), B = await shot(b, 4182, r, w);
  const band = async (a, b2, ya, yb, h) => { const da = await px(a), db = await px(b2); let n = 0, mx = 0, rows = new Set(); for (let k = 0; k < h; k++) for (let x = 0; x < w; x++) { const i = ((ya + k) * w + x) * 4, j = ((yb + k) * w + x) * 4; const d = Math.max(Math.abs(da[i]-db[j]), Math.abs(da[i+1]-db[j+1]), Math.abs(da[i+2]-db[j+2])); if (d) { n++; mx = Math.max(mx, d); rows.add(k); } } return { n, of: h * w, mx, rows: rows.size ? [Math.min(...rows), Math.max(...rows)] : [] }; };
  const hh = Math.floor(Math.min(A.hdr[1], B.hdr[1])); const H = await band(A.top, B.top, 0, 0, hh);
  const fa = Math.ceil(A.f[0]), fb = Math.ceil(B.f[0]); const fh = Math.min(A.f[2] - fa, B.f[2] - fb); const F = await band(A.bot, B.bot, fa, fb, fh);
  console.log(r, w, 'hdr', JSON.stringify(A.hdr), JSON.stringify(B.hdr), JSON.stringify(H), '| ftr', A.f.map(v=>+v.toFixed(2)).join(','), B.f.map(v=>+v.toFixed(2)).join(','), JSON.stringify(F)); }
 await b.close(); })();
