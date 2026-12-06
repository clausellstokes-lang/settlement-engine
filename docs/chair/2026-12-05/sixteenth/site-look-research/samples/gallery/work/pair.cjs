// pair.cjs: old beside new, labelled "Today" and "Sample", as samples/terms/work/pair.cjs does it, plus the seeds line.
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const fs = require('fs'); const path = require('path');
const G = '/tmp/claude-0/s/272501939186/scratchpad/samples/gallery';
const SEEDS = {
  gallery: 'Towns shown: Dunham, seed mxb33m3f000g2f0fxywwypei; Mossgate, seed mossgate-004. Votes and views are the study\'s stub figures.',
  'gallery-empty': 'Founding worlds: Cnocby, seed cnocby-033a; Mossgate, seed mossgate-004; Black Crag, seed blackcrag-045.',
  frame: 'Dunham, seed mxb33m3f000g2f0fxywwypei. The maker\'s chosen public name stands as Keeper of Maps (a name the product\'s own tests give a gallery author).',
  'frame-noname': 'Dunham, seed mxb33m3f000g2f0fxywwypei. A maker who has chosen no public name.',
  players: 'Dunham, seed mxb33m3f000g2f0fxywwypei. The maker\'s chosen public name stands as Keeper of Maps.',
  notice: 'The address /no-such-page, on the local build.',
  footer: 'The footer as drawn on /gallery.',
};
const ONLY = process.argv[2] ? +process.argv[2] : 0; const PAGES = process.argv[3] ? process.argv[3].split(',') : null;
const jobs = [];
// [name, oldPrefix, newPrefix, outDir]
for (const [n, o, nw, dir] of [['gallery', 'gallery-old', 'gallery-new', G], ['gallery-empty', 'gallery-empty-old', 'gallery-empty-new', G], ['frame', 'frame-old', 'frame-new', G],
  ['players', 'players-old', 'players-new', G], ['notice', 'notice-old', 'notice-new', G], ['players', 'players-old', 'players-plain-new', path.join(G, 'alt')], ['notice', 'notice-old', 'notice-road-new', path.join(G, 'alt')],
  ['frame', 'frame-old', 'frame-noname-new', G]]) jobs.push({ n, o, nw, dir });
(async () => {
  const b = await chromium.launch();
  for (const j of jobs) for (const w of [1440, 390]) {
    if (ONLY && w !== ONLY) continue; if (PAGES && !PAGES.includes(j.nw)) continue;
    const tag = j.nw.replace(/-new$/, '');
    const oldImg = `${G}/work/out/${j.o}-${w}-first.png`; const newImg = `${G}/work/out/${j.nw}-${w}-first.png`;
    if (!fs.existsSync(oldImg) || !fs.existsSync(newImg)) { console.log('missing', tag, w); continue; }
    const desk = w === 1440; const iw = desk ? 1200 : 390; const ih = desk ? 750 : 844;
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{margin:0;background:#fff;font:16px/1.4 Georgia,serif;color:#222}
.row{display:inline-flex;flex-wrap:wrap;gap:40px;padding:32px;max-width:${2 * iw + 40}px}figure{margin:0;width:${iw}px}img{display:block;width:${iw}px;height:${ih}px;border:1px solid #ccc}figcaption{margin-top:10px}.seed{flex-basis:100%;font-size:14px;margin:0}</style></head>
<body><div class="row"><figure><img src="file://${oldImg}" alt=""><figcaption>Today</figcaption></figure><figure><img src="file://${newImg}" alt=""><figcaption>Sample</figcaption></figure><p class="seed">${SEEDS[j.nw.replace(/-new$/, '')] || SEEDS[j.n]} Sample on the wash, veil 0.62, outline seeded by "${j.n === 'notice' ? 'no-such-page' : 'gallery'}".</p></div></body></html>`;
    const hf = `${G}/work/pair-${tag}-${w}.html`; fs.writeFileSync(hf, html);
    const ctx = await b.newContext({ viewport: { width: desk ? 2520 : 1300, height: 600 }, deviceScaleFactor: desk ? 1 : 2 });
    const p = await ctx.newPage(); await p.route(/^https?:\/\//, (r) => r.abort());
    await p.goto('file://' + hf); await p.evaluate(async () => { for (const i of document.images) await i.decode(); });
    fs.mkdirSync(j.dir, { recursive: true });
    await (await p.$('.row')).screenshot({ path: path.join(j.dir, `pair-${tag}-${w}.png`) });
    await ctx.close();
  }
  // the footer pair: the footer element old above new, at each width
  for (const w of (ONLY || PAGES ? [] : [1440, 390])) {
    const o = `${G}/work/out/gallery-old-${w}-footer.png`, nn = `${G}/work/out/gallery-new-${w}-footer.png`;
    if (!fs.existsSync(o) || !fs.existsSync(nn)) { console.log('missing footer', w); continue; }
    const hf = `${G}/work/pair-footer-${w}.html`;
    fs.writeFileSync(hf, `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{margin:0;background:#fff;font:16px/1.4 Georgia,serif;color:#222}.row{display:inline-flex;flex-direction:${w === 1440 ? 'column' : 'row'};gap:32px;padding:32px}figure{margin:0}img{display:block;width:${w}px;border:1px solid #ccc}figcaption{margin-top:10px}</style></head><body><div class="row"><figure><img src="file://${o}" alt=""><figcaption>Today</figcaption></figure><figure><img src="file://${nn}" alt=""><figcaption>Sample</figcaption></figure></div></body></html>`);
    const ctx = await b.newContext({ viewport: { width: w === 1440 ? 1600 : 1000, height: 400 }, deviceScaleFactor: 2 }); const p = await ctx.newPage(); await p.route(/^https?:\/\//, (r) => r.abort());
    await p.goto('file://' + hf); await p.evaluate(async () => { for (const i of document.images) await i.decode(); });
    await (await p.$('.row')).screenshot({ path: path.join(G, `pair-footer-${w}.png`) }); await ctx.close();
  }
  await b.close();
})();
