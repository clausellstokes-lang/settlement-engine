// firstline.cjs: where the first line of text in main starts, from the window's top, at scroll 0 (css px).
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const { openPage } = require('./cap.cjs');
const FIRST = () => { const m = document.querySelector('main#main-content'); const tw = document.createTreeWalker(m, NodeFilter.SHOW_TEXT); let t; let best = 1e9, txt = '';
  while ((t = tw.nextNode())) { if (!t.textContent.trim() || !t.parentElement) continue; const s = getComputedStyle(t.parentElement); if (s.visibility === 'hidden' || t.parentElement.closest('[style*="display: none"]')) continue; const r = document.createRange(); r.selectNodeContents(t); const q = r.getClientRects()[0]; if (q && q.height && q.top < best) { best = q.top; txt = t.textContent.trim().slice(0, 20); } }
  return { top: Math.round(best), text: txt }; };
module.exports = { FIRST };
if (require.main === module) (async () => { const b = await chromium.launch();
  for (const it of process.argv[2].split(',')) { const [page, v, w] = it.split(':'); const { ctx, p } = await openPage(b, page, v, +w, 1); console.log(it, JSON.stringify(await p.evaluate(FIRST))); await ctx.close(); }
  await b.close(); })();
