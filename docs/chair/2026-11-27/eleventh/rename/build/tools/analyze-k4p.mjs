// K4 PROOF: per rename path, the DM's hide made before the rename, read after it on the served record without the carry
// (today's fault) and with the carry (`veilRename.js :: carryVeilAcrossRename`, the cure's own leaf); every conflict hidden
// before a power's rename, shown after it, without and with the carry; by size
import { readFileSync, existsSync } from 'node:fs';
for (const C of ['C', 'V']) {
  const f = `${process.argv[2] || '/home/user/scratch/work'}/K4P-${C}.jsonl`; if (!existsSync(f)) continue;
  const L = readFileSync(f, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
  const R = { births: 0, errors: 0, paths: {} };
  for (const j of L) { if (j.error) { R.errors++; continue; } R.births++;
    for (const [p, v] of Object.entries(j.paths)) { const P = (R.paths[p] ||= { renamed: 0, hide: { tested: 0, hiddenBefore: 0, liftedWithoutCarry: 0, liftedWithCarry: 0 }, liftedWithCarryBySize: {}, conflicts: { towns: 0, hidden: 0, shownBefore: 0, shownAfterNoCarry: 0, shownAfterCarried: 0, townsShownAfterCarried: 0 } });
      if (v.skip) continue; P.renamed++;
      if (v.hide && !v.hide.noDescription) { P.hide.tested++; if (v.hide.hiddenBefore) { P.hide.hiddenBefore++; if (!v.hide.hiddenAfter) P.hide.liftedWithoutCarry++; if (!v.hide.hiddenAfterCarried) { P.hide.liftedWithCarry++; P.liftedWithCarryBySize[j.size] = (P.liftedWithCarryBySize[j.size] || 0) + 1; } } }
      if (v.conflicts && v.conflicts.n) { const c = P.conflicts; c.towns++; c.hidden += v.conflicts.n; c.shownBefore += v.conflicts.shownBefore; c.shownAfterNoCarry += v.conflicts.shownAfter; c.shownAfterCarried += v.conflicts.shownAfterCarried; if (v.conflicts.shownAfterCarried) c.townsShownAfterCarried++; } } }
  console.log(`== ${C}`, JSON.stringify(R, null, 1));
}
