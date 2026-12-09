#!/usr/bin/env node
// table.mjs <out.jsonl ...> (PAPER COST 1): the rows of runRows.sh as a table. JUMP: the jump's frame (the second
// requestAnimationFrame after scrollTo(0,0), jumpLayers.mjs), three takes; PAPER: the raster of the paper's own layer
// (main::before) in the jump's window, ms, three takes ('-' when it has no layer of its own); START: of the scroll passes
// (scrollCostByPass.mjs, three runs of three passes), the frames dropped at places 0 to 3 of a pass over the frames
// there, and the worst such frame in ms; ALL: dropped of all frames.
import { readFileSync } from 'node:fs';
const rows = process.argv.slice(2).flatMap((f) => readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)));
const key = (o) => `${o.variant}|${o.route}|${o.width}`;
const g = new Map();
for (const o of rows) { const k = key(o); if (!g.has(k)) g.set(k, { j: [], pass: [] }); (o.kind === 'pass' ? g.get(k).pass : g.get(k).j).push(o); }
const out = ['| variant | page | width | JUMP ms (3 takes) | PAPER raster ms | START dropped / frames | worst start ms | ALL dropped / frames |', '|---|---|---|---|---|---|---|---|'];
for (const [k, { j, pass }] of g) {
  const [v, r, w] = k.split('|');
  const jump = j.map((o) => o.rafAfterJumpMs[1]).join(' ');
  const paper = j.map((o) => { const L = o.layers.find((l) => l.el === '::before'); return L ? L.ms : '-'; }).join(' ');
  const sd = pass.reduce((t, o) => t + o.startDropped, 0), sf = pass.reduce((t, o) => t + o.startFrames, 0);
  const worst = Math.max(0, ...pass.flatMap((o) => o.drops.filter((d) => d[1] < 4).map((d) => d[2])));
  const ad = pass.reduce((t, o) => t + o.dropped, 0), af = pass.reduce((t, o) => t + o.frames, 0);
  out.push(`| ${v} | ${r} | ${w} | ${jump} | ${paper} | ${pass.length ? `${sd} / ${sf}` : '-'} | ${pass.length ? (worst ? worst.toFixed(1) : 'none over 25') : '-'} | ${pass.length ? `${ad} / ${af}` : '-'} |`);
}
console.log(out.join('\n'));
