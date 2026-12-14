// SITE-DEFECTS I: from sd-free-map.cjs readings, (1) every control whose box meets the tab's box
// at rest, per page and size; (2) THE MAP OF FREE PLACES: along the left edge, the ranges of top
// (0.5 px steps) where a box of the tab's size (TAB_W by TAB_H at x 0) meets no control's box
// (area above 0) on ANY page read at that size. Usage: node sd-free-map-digest.cjs a.jsonl [b.jsonl ...]
const fs = require('fs');
const TAB_W = Number(process.env.SD_TAB_W || 116.5), TAB_H = Number(process.env.SD_TAB_H || 44);
const rows = process.argv.slice(2).flatMap((f) => fs.readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map(JSON.parse));
const meets = (b, t) => Math.min(b[0] + b[2], t[0] + t[2]) - Math.max(b[0], t[0]) > 0 && Math.min(b[1] + b[3], t[1] + t[3]) - Math.max(b[1], t[1]) > 0;
const bySize = {};
for (const r of rows) { if (!r.ctrls) { if (r.error) console.log('ERROR', r.size, r.page, r.error.split('\n')[0]); continue; } (bySize[r.size] ||= []).push(r); }
for (const [size, rs] of Object.entries(bySize)) {
  console.log(`== ${size}: ${rs.length} page readings`);
  for (const r of rs) {
    if (!r.tab) { console.log(`  NO TAB ${r.page}`); continue; }
    const hit = r.ctrls.filter((c) => meets(c.b, r.tab)).map((c) => `${c.n} ${c.b.join(',')}`);
    if (hit.length) console.log(`  MEETS ${r.page}: ${hit.join(' ; ')}`);
  }
  const ih = rs[0].ih; const free = [];
  for (let t = 0; t + TAB_H <= ih; t += 0.5) {
    const box = [0, t, TAB_W, TAB_H];
    const blk = rs.find((r) => r.ctrls.some((c) => meets(c.b, box)));
    if (!blk) free.push(t);
  }
  const ranges = []; for (const t of free) { const l = ranges[ranges.length - 1]; if (l && t - l[1] <= 0.5) l[1] = t; else ranges.push([t, t]); }
  console.log(`  FREE TOPS (box ${TAB_W}x${TAB_H} at x 0, viewport height ${ih}): ${ranges.map(([a, b]) => `${a} to ${b}`).join(', ') || 'NONE'}`);
  // what blocks each 4 px top, for the near-free picture
  if (process.env.SD_BLOCKERS) for (let t = Number(process.env.SD_BLOCKERS.split(':')[0]); t <= Number(process.env.SD_BLOCKERS.split(':')[1]); t += 4) {
    const box = [0, t, TAB_W, TAB_H]; const who = new Set();
    for (const r of rs) for (const c of r.ctrls) if (meets(c.b, box)) who.add(`${r.page}: ${c.n}`);
    console.log(`  top ${t}: ${who.size} blockers${who.size <= 4 ? ' ' + [...who].join(' | ') : ''}`);
  }
}
