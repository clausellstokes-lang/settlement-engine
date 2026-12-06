// runall.cjs: every capture of sample 5, owner pictures at dsf 2. usage: node runall.cjs [filter-substring]
const fs = require('fs'); const path = require('path');
const { run } = require('./lib.cjs');
const G = '/tmp/claude-0/s/272501939186/scratchpad/samples/gallery';
const W = path.join(G, 'work', 'out');
const css = path.join(G, 'extra.css');
const jobs = [];
for (const w of [1440, 390]) {
  jobs.push({ id: `gallery-old-${w}`, port: 4181, route: '/gallery', w, old: true, wait: 4000, footerShot: true });
  jobs.push({ id: `gallery-new-${w}`, port: 4181, route: '/gallery', w, frag: `${G}/gallery-new.html`, css, wait: 4000, measure: true, footerShot: true });
  jobs.push({ id: `gallery-empty-old-${w}`, port: 4180, route: '/gallery', w, old: true });
  jobs.push({ id: `gallery-empty-new-${w}`, port: 4180, route: '/gallery', w, frag: `${G}/gallery-empty-new.html`, css, measure: true });
  jobs.push({ id: `frame-old-${w}`, port: 4181, route: '/gallery/dunham', w, old: true, wait: 5000 });
  jobs.push({ id: `frame-new-${w}`, port: 4181, route: '/gallery/dunham', w, frag: `${G}/frame-new.html`, css, keepDossier: true, wait: 5000, measure: true });
  jobs.push({ id: `frame-noname-new-${w}`, port: 4181, route: '/gallery/dunham', w, frag: `${G}/frame-noname-new.html`, css, keepDossier: true, wait: 5000, full: false });
  jobs.push({ id: `players-old-${w}`, port: 4181, route: '/gallery/party-dunham', w, old: true, wait: 5000 });
  jobs.push({ id: `players-new-${w}`, port: 4181, route: '/gallery/party-dunham', w, frag: `${G}/players-new.html`, css, keepDossier: true, wait: 5000, measure: true });
  jobs.push({ id: `players-plain-new-${w}`, port: 4181, route: '/gallery/party-dunham', w, frag: `${G}/players-plain-new.html`, css, keepDossier: true, wait: 5000, measure: true, noHeader: true });
  jobs.push({ id: `notice-old-${w}`, port: 4180, route: '/no-such-page', w, old: true });
  jobs.push({ id: `notice-new-${w}`, port: 4180, route: '/no-such-page', w, frag: `${G}/notice-new.html`, css, prepend: true, measure: true });
  jobs.push({ id: `notice-road-new-${w}`, port: 4180, route: '/no-such-page', w, frag: `${G}/notice-road-new.html`, css, prepend: true, measure: true });
}
// second pass: every new picture on the wash (veil 0.62, the pair) and again on the sheet (alt-sheet/, first screens)
const all = [];
for (const j of jobs) {
  if (j.old) { all.push(j); continue; }
  all.push({ ...j, ground: 'wash', veil: 0.62 });
  all.push({ ...j, id: j.id.replace(/-(1440|390)$/, '-sheet-$1'), ground: 'sheet', full: false, measure: false, footerShot: false });
}
for (const w of [1440, 390]) for (const v of [0.70, 0.76]) all.push({ id: `gallery-new-veil${Math.round(v * 100)}-${w}`, port: 4181, route: '/gallery', w, frag: `${G}/gallery-new.html`, css, wait: 4000, full: false, ground: 'wash', veil: v });
jobs.length = 0; jobs.push(...all);
(async () => {
  fs.mkdirSync(W, { recursive: true });
  const f = process.argv[2];
  for (const j of jobs) {
    if (f && !j.id.includes(f)) continue;
    const { id, ...o } = j; o.prefix = path.join(W, id);
    try { await run(o); } catch (e) { console.log('FAIL', id, String(e).slice(0, 300)); }
  }
})();
