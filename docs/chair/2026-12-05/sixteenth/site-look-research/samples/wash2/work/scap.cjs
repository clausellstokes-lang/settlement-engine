// scap.cjs: a sample fragment on the wash (the chair's own check). Private working material.
// usage: node scap.cjs <route> <fragment.html> <extra.css|-> <seed page> <width> <veil 0..1> <out.png> [scrollY]
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const fs = require('fs'); const path = require('path');
const W = path.resolve(__dirname, '..'); const G = '/tmp/claude-0/s/272501939186/scratchpad/samples/grammar';
(async () => {
  const [route, frag, extra, page, w0, veil, out, sy] = process.argv.slice(2); const w = +w0; const phone = w < 600;
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: w, height: phone ? 844 : (w >= 1900 ? 1080 : 900) }, deviceScaleFactor: +(process.env.DSF || 2), locale: 'en-GB', isMobile: phone, hasTouch: phone });
  const p = await ctx.newPage(); let outside = 0;
  await p.route(/^https?:\/\/(?!(localhost|127\.0\.0\.1)(:\d+)?\/)/, (r) => { outside++; return r.abort(); });
  await p.goto('http://localhost:4180' + route, { waitUntil: 'domcontentloaded', timeout: 45000 }); await p.waitForTimeout(400);
  try { await p.waitForSelector('[data-sf-route-loading]', { state: 'detached', timeout: 15000 }); } catch (_) {}
  await p.waitForTimeout(2200);
  const s = fs.readFileSync(frag, 'utf8'); const m = /<body[^>]*>([\s\S]*)<\/body>/i.exec(s);
  let html = (m ? m[1] : s).replace(/<!--[\s\S]*?-->/g, '');
  if (process.env.SUBST) for (const pair of JSON.parse(process.env.SUBST)) html = html.split(pair[0]).join(pair[1]);
  await p.addStyleTag({ content: 'main#main-content > :not(.sg){display:none !important}' });
  await p.evaluate((h) => { const mm = document.querySelector('main#main-content'); const r = document.createElement('div'); r.className = 'sg'; r.innerHTML = h; mm.appendChild(r); }, html);
  const css = [path.join(G, 'site-grammar.css')]; if (extra !== '-') css.push(extra);
  css.push(path.join(W, process.env.CSSDIR || 'css', `wash-${page}-A.css`), path.join(W, 'wash.css'), path.join(W, 'wash-grammar.css'));
  for (const c of css) await p.addStyleTag({ content: fs.readFileSync(c, 'utf8') });
  await p.addStyleTag({ content: `.page-painted { --wash-veil: ${veil}; }` });
  await p.evaluate(async () => {
    for (const f of ['16px Lora', 'bold 16px Lora', 'italic 16px Lora', '16px Nunito', 'bold 16px Nunito', '800 16px Nunito']) { try { await document.fonts.load(f); } catch (_) {} }
    await document.fonts.ready;
    await Promise.all(Array.from(document.images).filter((i) => !i.complete).map((i) => new Promise((r) => { i.onload = i.onerror = r; })));
  });
  await p.waitForTimeout(700);
  if (sy) { await p.evaluate((y) => window.scrollTo(0, +y), sy); await p.waitForTimeout(350); }
  await p.screenshot({ path: out });
  const first = await p.evaluate(() => { const e = document.querySelector('.sg h1'); const r = e && e.getBoundingClientRect(); return r ? Math.round(r.top) : null; });
  console.log(path.basename(out), 'h1 top', first, 'outside', outside);
  await b.close();
})();
