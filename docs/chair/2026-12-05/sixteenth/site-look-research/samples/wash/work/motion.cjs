// motion.cjs: reduced motion: no animation or transition on the wash; two pictures 1.5 s apart are identical.
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const { openPage } = require('./cap.cjs');
(async () => { const b = await chromium.launch();
  for (const it of ['terms:w62:1440', 'terms:w62:390']) { const [page, v, w] = it.split(':');
    const { ctx, p } = await openPage(b, page, v, +w, 1, { reducedMotion: 'reduce' });
    const r = await p.evaluate(() => { const s = getComputedStyle(document.querySelector('main#main-content'), '::before'); return { anims: document.getAnimations().filter((a) => a.effect && a.effect.pseudoElement === '::before').length, animationName: s.animationName, transition: s.transitionProperty + ' ' + s.transitionDuration }; });
    const a = await p.screenshot(); await p.waitForTimeout(1500); const c = await p.screenshot();
    console.log(it, JSON.stringify(r), 'identical:', a.equals(c)); await ctx.close(); }
  await b.close(); })();
