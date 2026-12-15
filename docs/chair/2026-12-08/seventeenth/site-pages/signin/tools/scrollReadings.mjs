// scrollReadings.mjs <sitting.jsonl> [page label]: the chair's ruling (A) of 2026-12-08 22:42 UTC read on one sitting of
// scrollFrames.mjs lines (SITE-PAGE SIGNIN 4): (i) raster ms a frame, (ii) the rest of a pass, (iii) the start of a pass.
import { readFileSync } from 'node:fs';
const rows = readFileSync(process.argv[2], 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
const pages = process.argv[3] ? [process.argv[3]] : ['base-signin', 'tip-signin'];
const REFS = ['tip-terms', 'tip-pricing'];
const share = (r) => r.rest.dropped / r.rest.frames;
const headPP = (r) => r.head.dropped / r.passes.length;
const mid = (arr, f) => { const s = arr.slice().sort((a, b) => f(a) - f(b)); return s[Math.floor(s.length / 2)]; };
const worst = (arr, f) => arr.reduce((m, r) => (f(r) > f(m) ? r : m));
const fmt = (r) => `${r.rest.dropped}/${r.rest.frames} rest, ${r.head.dropped}/${r.head.frames} head, ${r.rasterMsPerFrame} ms/f, frames ${r.frames} [${r.drops.join(' ')}]`;
for (const width of [1440, 390]) {
  const of = (l) => rows.filter((r) => r.label === l && r.width === width);
  console.log(`\n== ${width} ==`);
  for (const l of [...pages, ...REFS]) for (const r of of(l)) console.log(`${l} run ${r.run}: ${fmt(r)}`);
  const refWorstRaster = Math.max(...REFS.map((l) => worst(of(l), (r) => r.rasterMsPerFrame).rasterMsPerFrame));
  const refWorstShare = Math.max(...REFS.map((l) => share(worst(of(l), share))));
  const refMidHead = Math.max(...REFS.map((l) => headPP(mid(of(l), headPP))));
  for (const l of pages) {
    const runs = of(l); if (!runs.length) continue;
    const wr = worst(runs, (r) => r.rasterMsPerFrame).rasterMsPerFrame;
    const i = wr <= 1.25 * refWorstRaster;
    const ws = worst(runs, share); const ms = mid(runs, share);
    const few = 1 / ws.rest.frames > refWorstShare;
    const ii = few ? (ws.rest.dropped <= 1 && ms.rest.dropped === 0) : share(ws) <= refWorstShare;
    const mh = headPP(mid(runs, headPP));
    const iii = mh <= refMidHead;
    console.log(`${l}: (i) ${wr} ms/f vs worse ref ${refWorstRaster} (limit ${(1.25 * refWorstRaster).toFixed(2)}): ${i ? 'PASS' : 'FAIL'}`);
    console.log(`${l}: (ii) worst ${ws.rest.dropped}/${ws.rest.frames} = ${share(ws).toFixed(4)} vs worse ref ${refWorstShare.toFixed(4)}${few ? ` (few frames: worst ${ws.rest.dropped}, middle ${ms.rest.dropped})` : ''}: ${ii ? 'PASS' : 'FAIL'}`);
    console.log(`${l}: (iii) middle ${mh.toFixed(2)} a pass vs worse ref middle ${refMidHead.toFixed(2)}: ${iii ? 'PASS' : 'FAIL'}`);
  }
}
