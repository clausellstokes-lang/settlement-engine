// dbg.cjs: open a mounted page via mount.next.cjs internals is not exported; so reproduce: mount, hide .sg, scroll, screenshot
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const fs = require('fs'); const path = require('path'); const G = path.resolve(__dirname, '../..');
(async () => {
  const [route, frag, css, w0, name, sy, out, hide] = process.argv.slice(2); const w = +w0; const phone = w < 600;
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: w, height: phone ? 844 : 900 }, deviceScaleFactor: 1, isMobile: phone, hasTouch: phone, locale: 'en-GB' });
  const p = await ctx.newPage(); await p.route(/^https?:\/\/(?!(localhost|127\.0\.0\.1)(:\d+)?\/)/, (r) => r.abort());
  await p.goto('http://localhost:4180' + route, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(400);
  try { await p.waitForSelector('[data-sf-route-loading]', { state: 'detached', timeout: 15000 }); } catch (_) {} await p.waitForTimeout(2500);
  await p.addStyleTag({ content: 'main#main-content > :not(.sg){display:none !important}' });
  const s = fs.readFileSync(frag, 'utf8'); const m = /<body[^>]*>([\s\S]*)<\/body>/i.exec(s); const html = (m ? m[1] : s).replace(/<!--[\s\S]*?-->/g, '');
  await p.evaluate((h) => { const mm = document.querySelector('main#main-content'); const r = document.createElement('div'); r.className = 'sg'; r.innerHTML = h; mm.appendChild(r); }, html);
  await p.addStyleTag({ content: fs.readFileSync(path.join(G, 'site-grammar.css'), 'utf8') }); if (css !== '-') await p.addStyleTag({ content: fs.readFileSync(css, 'utf8') });
  await p.addStyleTag({ content: require(path.join(G, 'ground/gen-wash.cjs')).outlineCss(name) });
  for (const f of ['wash.css', 'wash-grammar.css']) await p.addStyleTag({ content: fs.readFileSync(path.join(G, 'ground', f), 'utf8') });
  await p.waitForTimeout(800);
  if (hide) await p.addStyleTag({ content: '.sg, .sg * { visibility: hidden !important; }' });
  await p.evaluate((y) => scrollTo(0, y), +sy); await p.waitForTimeout(300); await p.screenshot({ path: out });
  console.log(JSON.stringify(await p.evaluate(() => { const r = (s) => { const e = document.querySelector(s); if (!e) return null; const q = e.getBoundingClientRect(); return [s, Math.round(q.top + scrollY), Math.round(q.bottom + scrollY), getComputedStyle(e).height, getComputedStyle(e).overflow]; }; const bs = getComputedStyle(document.querySelector("main#main-content"), "::before"); return [document.documentElement.scrollHeight, r("main#main-content"), r(".sg"), r(".sg-sheet"), r(".gx-side"), r(".gx-browse"), [bs.top, bs.bottom, bs.height]]; })));
  await b.close(); })();
