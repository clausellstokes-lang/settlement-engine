const { chromium } = require('/opt/node-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({viewport:{width:390,height:844}})).newPage();
  await p.route(/^https?:\/\/(?!(localhost|127\.0\.0\.1)(:\d+)?\/)/, r => r.abort());
  await p.goto('http://localhost:4180/pricing'); await p.waitForTimeout(3000);
  const r = await p.evaluate(async () => {
    await document.fonts.load('14px Nunito'); await document.fonts.load('800 14px Nunito'); await document.fonts.load('700 11px Nunito');
    const c = document.createElement('canvas').getContext('2d'); const w = (f, s) => { c.font = f; return Math.round(c.measureText(s).width); };
    const o = {};
    for (const s of ['Not included','Unlimited','3 saves','30 every month','$2.99 per settlement','Per task','Start free','Subscribe','Cartographer','Wanderer','CARTOGRAPHER']) o[s] = w('14px Nunito', s);
    o.pill = w('700 11px Nunito','Available at launch') + 16; o.subscribe800 = w('800 14px Nunito','Subscribe'); o.CART12 = w('700 12px Nunito','CARTOGRAPHER')*1.04;
    const ghost = [...document.querySelectorAll('button')].find(x => /Founders/.test(x.textContent));
    if (ghost) { const s = getComputedStyle(ghost); o.ghost = { text: ghost.textContent, style: ghost.getAttribute('style'), fs: s.fontSize, color: s.color, bg: s.backgroundColor, border: s.border, pad: s.padding, h: ghost.getBoundingClientRect().height, dec: s.textDecorationLine }; }
    const req = [...document.querySelectorAll('button')].find(x => /Request a chair/.test(x.textContent));
    if (req) o.req = req.getAttribute('style');
    return o;
  });
  console.log(JSON.stringify(r, null, 1)); await b.close();
})();
