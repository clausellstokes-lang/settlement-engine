// animations.mjs <base> <route> <width> (SITE-PAGE PRICING 6): the page's running animations after load (document.getAnimations()).
import { chromium, openPage } from '/home/user/settlement-engine/docs/chair/2026-12-08/seventeenth/site-ground/tools/lib/open.mjs';
const [base, route, width] = process.argv.slice(2);
const b = await chromium.launch(); const { p } = await openPage(b, { base, route, width: +width });
await p.waitForTimeout(1000);
console.log(route, width, JSON.stringify(await p.evaluate(() => document.getAnimations().map((a) => { const t = a.effect?.target; return { name: a.animationName || a.constructor.name, state: a.playState, iter: a.effect?.getTiming().iterations, el: t ? t.tagName + '.' + String(t.className).split(' ').slice(0, 2).join('.') + ' "' + (t.textContent || '').trim().slice(0, 20) + '"' : null }; }))));
await b.close();
