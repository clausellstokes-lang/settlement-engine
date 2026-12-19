// TOWN HOUSE 2: the measure of the chair's word on (H2), point (e). Not a gate. Removes every institution of the
// fourteen towns, one at a time, through the door, and counts the `name_still_stands` lines by the field (list
// indices folded), each field with its kind: a person's words, a tie's words, a worked part (the simulator works it
// out from the roster: its note that the institution is missing, or a line of the same name), or a held part's words.
// Run: node docs/chair/2026-12-18/twenty-third/town-house/scripts/h2-names-left.mjs
import { resolve } from 'node:path';
const imp = (p) => import(resolve(process.cwd(), p));
const { generateSettlementPipeline } = await imp('src/generators/generateSettlementPipeline.js');
const { applyTownChange } = await imp('src/domain/townEdit/door.js');
const { WORKED_PARTS } = await imp('src/domain/townEdit/houseWorking.js');
const { TOWN_SPECS } = await imp('tests/domain/townEdit/townEditTowns.js');
const WORKED = new Set([...WORKED_PARTS, 'isolationSupport', 'config']);
const kindOf = (field) => (field.startsWith('npcs') ? 'person' : field.startsWith('relationships') ? 'tie'
  : WORKED.has(field.split('.')[0]) ? 'worked' : 'held');
const counts = {};
let removals = 0, refused = {};
for (const spec of TOWN_SPECS) {
  const s = generateSettlementPipeline(spec.config, null, { seed: spec.seed, customContent: {} });
  for (const inst of s.institutions) {
    removals += 1;
    const r = applyTownChange({ id: 'e', settlement: s }, { kind: 'remove-institution', name: inst.name });
    if (!r.ok) { refused[r.code] = (refused[r.code] || 0) + 1; continue; }
    for (const l of r.left) {
      if (l.cause !== 'name_still_stands') continue;
      const field = l.where.replace(/\[\d+\]/g, '[]');
      counts[field] = (counts[field] || 0) + 1;
    }
  }
}
const rows = Object.entries(counts).sort((a, b) => b[1] - a[1]);
console.log(`removals ${removals}; refused ${JSON.stringify(refused)}; lines ${rows.reduce((n, [, c]) => n + c, 0)}`);
for (const [field, c] of rows) console.log(`${kindOf(field)}\t${c}\t${field}`);
