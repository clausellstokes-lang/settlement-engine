// CURES AFTER 14, item (26)'s pictures: the Guide's step that quotes "Link a Neighbo(u)ring Settlement", old (4301) beside new
// (4302), built, at 1440 and 390, framed on the step's list. node oneList26Pictures.shots.mjs <outDir>. A record, not a test.
import { chromium } from '/home/user/settlement-engine/node_modules/playwright/index.mjs';
const [OUT] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
for (const W of [1440, 390]) {
  const shots = [];
  for (const port of [4301, 4302]) {
    const ctx = await b.newContext({ deviceScaleFactor: 1, viewport: { width: W, height: 1800 }, isMobile: W < 600, hasTouch: W < 600, reducedMotion: 'reduce' });
    const p = await ctx.newPage();
    await p.goto(`http://localhost:${port}/about/guide`); await p.waitForTimeout(3000); await p.evaluate(() => document.fonts.ready);
    const box = await p.evaluate(() => {
      const el = [...document.querySelectorAll('li, p')].find((e) => /Link a Neighbo/.test(e.textContent) && e.children.length < 4);
      const host = el.closest('ol, ul') || el; host.scrollIntoView({ block: 'center' });
      const r = host.getBoundingClientRect(); return { x: 0, y: Math.max(0, r.top - 80), width: innerWidth, height: Math.min(700, r.height + 160) };
    });
    shots.push(await p.screenshot({ clip: box }));
    await ctx.close();
  }
  const ctx = await b.newContext({ viewport: { width: W * 2 + 24, height: 300 } });
  const p = await ctx.newPage();
  const img = (buf) => `data:image/png;base64,${buf.toString('base64')}`;
  await p.setContent(`<body style="margin:0;background:#fff;font:14px sans-serif"><div style="display:flex;gap:24px;align-items:flex-start">
    <div><div style="padding:4px">OLD</div><img src="${img(shots[0])}"></div><div><div style="padding:4px">NEW</div><img src="${img(shots[1])}"></div></div></body>`);
  await p.waitForTimeout(300);
  await p.screenshot({ path: `${OUT}/guide-link-neighbor-${W}.png`, fullPage: true });
  await ctx.close();
}
await b.close();
