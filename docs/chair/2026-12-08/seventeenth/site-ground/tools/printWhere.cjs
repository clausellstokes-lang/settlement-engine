// printWhere.cjs (SITE-GROUND 3): where a printed page is not plain. The tip's /terms (port 4182) under print media,
// its text made transparent, the whole page photographed; prints, per 20 px band of main, the x span and count of
// non-plain pixels, and the element under the first band. Run from the repository root: node <tools>/printWhere.cjs
const { chromium } = require(process.cwd() + '/node_modules/playwright');
(async () => { const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
 for (const w of [1440, 390]) { const phone = w < 600; const ctx = await b.newContext({ viewport: { width: w, height: phone ? 844 : 900 }, deviceScaleFactor: 1, isMobile: phone, hasTouch: phone }); const p = await ctx.newPage();
  await p.route(u => !/localhost/.test(u.toString()), r => r.abort()); await p.goto('http://localhost:4182/terms', { waitUntil: 'networkidle' }); await p.emulateMedia({ media: 'print' }); await p.waitForTimeout(800);
  await p.addStyleTag({ content: '*{color:transparent!important;caret-color:transparent!important} img,svg{opacity:1}' });
  const png = (await p.screenshot({ fullPage: true })).toString('base64');
  const main = await p.evaluate(() => { const q = document.querySelector('main').getBoundingClientRect(); return [q.left, q.top + scrollY, q.right, q.bottom + scrollY]; });
  const cmp = await (await b.newContext()).newPage();
  const boxes = await cmp.evaluate(async ([s, m]) => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); const d = g.getImageData(0, 0, i.width, i.height).data;
   const plain = (r, gg, bb) => (r >= 247 && gg >= 247 && bb >= 247) || (Math.abs(r - 251) <= 8 && Math.abs(gg - 245) <= 8 && Math.abs(bb - 230) <= 8);
   const rows = {}; for (let y = Math.ceil(m[1]); y < Math.min(i.height, m[3]); y++) for (let x = Math.max(0, m[0]); x < Math.min(i.width, m[2]); x++) { const k = (y * i.width + x) * 4; if (!plain(d[k], d[k+1], d[k+2])) { const bk = Math.floor(y / 20) * 20; rows[bk] = rows[bk] || [1e9, -1, 0]; rows[bk][0] = Math.min(rows[bk][0], x); rows[bk][1] = Math.max(rows[bk][1], x); rows[bk][2]++; } } return rows; }, [png, main]);
  const pts = Object.entries(boxes).slice(0, 12); console.log(w, 'main', main.map(Math.round).join(','), JSON.stringify(pts));
  const first = pts[0]; if (first) { const y = +first[0] + 10, x = Math.round((first[1][0] + first[1][1]) / 2); console.log(' at', x, y, await p.evaluate(([x, y]) => { scrollTo(0, y - 100); const e = document.elementFromPoint(x, 100); return e && (e.tagName + '.' + e.className + ' ' + (e.getAttribute('aria-label') || '') + ' pos:' + getComputedStyle(e).position + ' parent:' + e.parentElement.tagName + '.' + e.parentElement.className).slice(0, 220); }, [x, y])); }
  await ctx.close(); }
 await b.close(); })();
