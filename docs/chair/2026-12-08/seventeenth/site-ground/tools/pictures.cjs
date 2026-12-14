// pictures.cjs (SITE-GROUND 3): the owner's pictures, base (4181) beside tip (4182). Run from the repository root:
// node <tools>/pictures.cjs <out dir>
// pictures for the owner: 1440 as single files (before, after), 390 as one side-by-side file, /refunds tip only.
const { chromium } = require(process.cwd() + '/node_modules/playwright'); const fs = require('fs');
const OUT = process.argv[2]; const Q = 70;
const MID = { terms: ['terms-use', 0], privacy: ['privacy-never', 0.5] }; // section id; 0 = rule near the top, 0.5 = heading half way down
async function open(b, port, route, w) { const phone = w < 600; const ctx = await b.newContext({ viewport: { width: w, height: phone ? 844 : 900 }, deviceScaleFactor: 1, isMobile: phone, hasTouch: phone, locale: 'en-GB' });
 const p = await ctx.newPage(); await p.route(u => !/localhost/.test(u.toString()), r => r.abort()); await p.goto(`http://localhost:${port}${route}`, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(800); return { ctx, p }; }
async function shot(b, port, route, w, mid, type) { const { ctx, p } = await open(b, port, route, w);
 if (mid) { await p.evaluate(([id, f]) => { const e = document.getElementById(id); scrollTo(0, e.getBoundingClientRect().top + scrollY - (f ? innerHeight * f : (innerWidth < 600 ? 120 : 160))); }, mid); await p.waitForTimeout(800); }
 const buf = await p.screenshot(type ? { type: 'jpeg', quality: Q } : {}); await ctx.close(); return buf; }
function save(file, buf) { fs.writeFileSync(`${OUT}/${file}`, buf); console.log(file, buf.length); }
async function compose(b, imgs, w, h, file) { const gap = 24, lab = 28; const ctx = await b.newContext({ viewport: { width: imgs.length * w + gap, height: h + lab }, deviceScaleFactor: 1 }); const p = await ctx.newPage();
 await p.setContent(`<body style="margin:0;background:#333;display:flex;gap:${gap}px;font:15px sans-serif;color:#fff">` + imgs.map(([l, s]) => `<div><div style="height:${lab}px;line-height:${lab}px;padding-left:8px">${l}</div><img style="display:block" src="data:image/png;base64,${s.toString('base64')}"></div>`).join('') + '</body>');
 await p.waitForTimeout(300); save(file, await p.screenshot({ type: 'jpeg', quality: Q })); await ctx.close(); }
(async () => { const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
 for (const n of ['terms', 'privacy']) { const r = '/' + n;
  for (const [part, mid] of [['top', null], ['middle', MID[n]]]) {
   save(`${n}-1440-${part}-before.jpg`, await shot(b, 4181, r, 1440, mid, 'jpeg')); save(`${n}-1440-${part}-after.jpg`, await shot(b, 4182, r, 1440, mid, 'jpeg'));
   await compose(b, [['Before', await shot(b, 4181, r, 390, mid)], ['After', await shot(b, 4182, r, 390, mid)]], 390, 844, `${n}-390-${part}-before-after.jpg`); } }
 for (const w of [1440, 390]) { const { ctx, p } = await open(b, 4182, '/refunds', w); await p.waitForTimeout(800);
  const y = await p.evaluate(() => { const h = [...document.querySelectorAll('h2')].find(e => /refund/i.test(e.id)); return [Math.round(scrollY), h && h.id, h && Math.round(h.getBoundingClientRect().top), Math.round(document.querySelector('header').getBoundingClientRect().bottom)]; });
  console.log('refunds', w, 'scrollY, heading id, heading top, header bottom', JSON.stringify(y)); save(`refunds-${w}-after.jpg`, await p.screenshot({ type: 'jpeg', quality: Q })); await ctx.close(); }
 await b.close(); })();
