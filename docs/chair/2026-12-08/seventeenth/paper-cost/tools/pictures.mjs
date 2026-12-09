#!/usr/bin/env node
// pictures.mjs <base> <route> <variant,...> <outdir> (PAPER COST 1, unit 3): the paper's edge on the real page at rest, Today
// beside each Candidate (a plant, plants.mjs), at 1440 x 900 and 390 x 844, 1 device pixel: the whole first screen, and one
// corner and one side cut out and enlarged 3 times (cubic). Labelled. Measure only.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { chromium, openPage } from '../../site-ground/tools/lib/open.mjs';
import { plant } from './plants.mjs';
const require = createRequire(import.meta.url);
const sharp = require('/home/user/settlement-engine/node_modules/sharp');
const [base, route, variants, outdir] = process.argv.slice(2);
const name = route.slice(1); mkdirSync(outdir, { recursive: true });
const LABEL = { today: 'Today', c1: 'Candidate C1 (filter confined to the edge)', c2p: "Candidate C2' (edge drawn ahead of time)", c2t: "C2' as tuned" };
const b = await chromium.launch();
const shot = async (v, width) => {
  const { ctx, p } = await openPage(b, { base, route, width });
  const pl = plant(v, name); if (pl) { await p.addStyleTag({ content: pl }); }
  await p.waitForTimeout(1200);
  const box = await p.evaluate(() => { const m = document.querySelector('main#main-content'); const r = m.getBoundingClientRect(); const cs = getComputedStyle(m, '::before'); return { x: r.left + parseFloat(cs.left), y: r.top + parseFloat(cs.top) }; });
  const png = await p.screenshot(); await ctx.close(); return { png, box };
};
const label = (w, text) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="34"><rect width="100%" height="100%" fill="#222"/><text x="10" y="23" font-family="DejaVu Sans, sans-serif" font-size="18" fill="#fff">${text}</text></svg>`);
const pair = async (file, imgs) => { // imgs: [{buf, text}] side by side, labelled
  const ms = await Promise.all(imgs.map((i) => sharp(i.buf).metadata()));
  const W = ms.reduce((t, m) => t + m.width, 0) + 12 * (imgs.length - 1), H = Math.max(...ms.map((m) => m.height)) + 34;
  const comp = []; let x = 0;
  for (let i = 0; i < imgs.length; i++) { comp.push({ input: await sharp(label(ms[i].width, imgs[i].text)).png().toBuffer(), left: x, top: 0 }, { input: imgs[i].buf, left: x, top: 34 }); x += ms[i].width + 12; }
  await sharp({ create: { width: W, height: H, channels: 3, background: '#fff' } }).composite(comp).png({ compressionLevel: 9 }).toFile(file);
};
for (const width of [1440, 390]) {
  const t = await shot(process.env.REF || 'today', width); // PAPER COST 2: REF='today+short' for the short paper
  // the cut-outs: desk, the paper's top left corner and its left side; phone, the head band at the left edge and its middle
  const cuts = width === 1440
    ? { corner: { left: Math.round(t.box.x) - 10, top: 70, width: 240, height: 170 }, side: { left: Math.round(t.box.x) - 10, top: 420, width: 240, height: 170 } }
    : { corner: { left: 0, top: 30, width: 130, height: 150 }, side: { left: 130, top: 30, width: 130, height: 150 } };
  for (const v of variants.split(',')) {
    const c = await shot(v, width);
    const L = (s) => `${s} (${route}, ${width})`;
    await pair(`${outdir}/${name}-${width}-${v}-screen.png`, [{ buf: t.png, text: L('Today') }, { buf: c.png, text: L(LABEL[v] || v) }]);
    for (const [k, r] of Object.entries(cuts)) {
      const z = async (buf) => sharp(await sharp(buf).extract(r).toBuffer()).resize(r.width * 3, r.height * 3, { kernel: 'cubic' }).png().toBuffer();
      await pair(`${outdir}/${name}-${width}-${v}-${k}-x3.png`, [{ buf: await z(t.png), text: `Today: ${k}, 3x (${width})` }, { buf: await z(c.png), text: `${v === 'c2p' ? "C2'" : v.toUpperCase()}: ${k}, 3x (${width})` }]);
    }
  }
}
await b.close();
console.log('ok');
