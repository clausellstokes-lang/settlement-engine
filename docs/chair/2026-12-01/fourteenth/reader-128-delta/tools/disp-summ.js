// READER 128 DELTA: node disp-summ.js <rrd out.jsonl> — 128-S12's displacedSlotsOf against the merge, per reroll (tools/probes/rrd):
// the cards it names (on the fresh roster BEFORE the enrichment) and the cards the merge removes (on the ENRICHED roster).
const fs = require('fs'); const L = fs.readFileSync(process.argv[2], 'utf8').trim().split('\n').map(JSON.parse);
const t = { rerolls: L.length, withKeepers: 0, equal: 0, mismatch: 0, heldButSurvived: 0, goneButHeld: 0, orderKept: 0, enrichedLonger: 0, calls: {} };
const ex = [];
for (const r of L) {
  const d = r.disp; if (!d) continue; t.calls[d.calls.join('/')] = (t.calls[d.calls.join('/')] || 0) + 1;
  if (d.named.length || d.mergeGone.length) t.withKeepers++;
  if (d.equal) t.equal++; else { t.mismatch++; ex.push(`${r.corpus} ${r.seed} #${r.s}: named ${JSON.stringify(d.named)} merge removed ${JSON.stringify(d.mergeGone)}; repeats ${r.repeats.length}`); }
  t.heldButSurvived += d.heldButSurvived.length; t.goneButHeld += d.goneButHeld.length; if (d.orderKept) t.orderKept++; if (d.enrichedN > d.preN) t.enrichedLonger++;
}
console.log(JSON.stringify(t)); for (const e of ex.slice(0, 30)) console.log(e);
