// ENGINE STEP 10, (a3) THE FINGERPRINT, A MEASURE FIRST (N-7 point 4 (1) (a3)). Changes nothing under src or tests.
// Two trees: OLD (the lane's tip) and NEW (the tip with `structuralFingerprint.js :: tradeGoodIdList` reading each
// entry through the door, `catalogueGoodsOfEntry`, drafted in a worktree). The 720 births of the corpus `r2`, born once
// by the old tree. For each town, the research fingerprint (`extractSettlementFingerprint`) by each tree: which towns'
// trade ids or custom counts move, which ids leave and join and why (the entry beside its old and new ids), whether
// any field outside `economy` moves, and how many content hashes (`computeFingerprintHash`) move.
// Run from the repository root: node <this file> <old-tree> <new-tree> <out.md> [limit]
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const [oldTree, newTree, out, lim] = process.argv.slice(2);
const limit = Number(lim || Infinity);
const at = (t, p) => import(resolve(t, p));
const FO = await at(oldTree, 'src/lib/structuralFingerprint.js');
const FN = await at(newTree, 'src/lib/structuralFingerprint.js');
const { normalizeGood } = await at(oldTree, 'src/domain/region/goodsCatalog.js');
const { catalogueGoodsOfEntry } = await at(newTree, 'src/domain/supply/listEntryGoods.js');
const { generateSettlementPipeline } = await at(oldTree, 'src/generators/generateSettlementPipeline.js');
const { birthConfig, loadGenerationLawPayloads } = await at(oldTree, 'src/domain/density/densityCreateBoundary.js');
const { DEFAULT_CONFIG } = await at(oldTree, 'src/store/configSlice.js');
const { censusPlan, configOf } = await at(oldTree, 'tests/components/pageCensusWalk.shared.mjs');
await loadGenerationLawPayloads();

const oldIds = (e) => { const g = normalizeGood(e); return g ? (g.custom ? ['(counted)'] : [g.id]) : []; };
const newIds = (e) => { const gs = catalogueGoodsOfEntry(e); return gs.length && gs.every((g) => g.custom) ? ['(counted)'] : gs.filter((g) => !g.custom).map((g) => g.id); };
const bump = (m, k, n = 1) => m.set(k, (m.get(k) || 0) + n);
const tally = { towns: 0, exportsMoved: 0, importsMoved: 0, eitherMoved: 0, countsMoved: 0, outsideEconomy: 0, hashMoved: 0 };
const leave = new Map(); const join = new Map(); const entryMoves = new Map(); const examples = [];
const countOld = { exp: 0, imp: 0 }; const countNew = { exp: 0, imp: 0 };

for (const row of censusPlan('r2')) {
  if (tally.towns >= limit) break;
  const s = generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} });
  tally.towns += 1;
  const a = FO.extractSettlementFingerprint(s); const b = FN.extractSettlementFingerprint(s);
  const ea = a.economy; const eb = b.economy;
  const moved = (x, y) => JSON.stringify(x) !== JSON.stringify(y);
  const mx = moved(ea.primaryExports, eb.primaryExports); const mi = moved(ea.primaryImports, eb.primaryImports);
  const mc = ea.custom_export_count !== eb.custom_export_count || ea.custom_import_count !== eb.custom_import_count;
  if (mx) tally.exportsMoved += 1; if (mi) tally.importsMoved += 1; if (mx || mi || mc) tally.eitherMoved += 1; if (mc) tally.countsMoved += 1;
  countOld.exp += ea.custom_export_count; countOld.imp += ea.custom_import_count;
  countNew.exp += eb.custom_export_count; countNew.imp += eb.custom_import_count;
  if (FO.stableStringify({ ...a, economy: null }) !== FN.stableStringify({ ...b, economy: null })) tally.outsideEconomy += 1;
  const [ha, hb] = await Promise.all([FO.computeFingerprintHash(a), FN.computeFingerprintHash(b)]);
  if (ha !== hb) tally.hashMoved += 1;
  for (const [x, y] of [[ea.primaryExports, eb.primaryExports], [ea.primaryImports, eb.primaryImports]]) {
    for (const id of x) if (!y.includes(id)) bump(leave, id);
    for (const id of y) if (!x.includes(id)) bump(join, id);
  }
  const eco = s.economicState || {};
  for (const [side, list] of [['export', eco.primaryExports], ['import', eco.primaryImports]]) {
    for (const e of list || []) {
      const o = oldIds(e).join(' + ') || '(none)'; const n = newIds(e).join(' + ') || '(none)';
      if (o === n) continue;
      const key = `${side} | "${typeof e === 'string' ? e : JSON.stringify(e)}" | ${o} | ${n}`;
      bump(entryMoves, key);
    }
  }
  if ((mx || mi || mc) && examples.length < 2) {
    examples.push({ id: row.seed, oldE: ea, newE: eb });
  }
}

const top = (m, n) => [...m].sort((x, y) => y[1] - x[1]).slice(0, n);
const L = [];
L.push('# ENGINE STEP 10, (a3) the fingerprint: the trade lists read through the door, a measure (nothing committed)');
L.push('');
L.push(`The old tree \`${oldTree}\` beside the new (the draft); the corpus \`r2\`, ${tally.towns} births, each town's research fingerprint by each tree.`);
L.push('');
L.push('| Item | Read |');
L.push('|---|---|');
L.push(`| Towns whose export ids move | ${tally.exportsMoved} |`);
L.push(`| Towns whose import ids move | ${tally.importsMoved} |`);
L.push(`| Towns whose custom counts move | ${tally.countsMoved} (exports counted ${countOld.exp} to ${countNew.exp}; imports ${countOld.imp} to ${countNew.imp}) |`);
L.push(`| Towns whose economy block moves at all | ${tally.eitherMoved} |`);
L.push(`| Towns with any field outside \`economy\` moved | ${tally.outsideEconomy} |`);
L.push(`| Towns whose content hash moves | ${tally.hashMoved} |`);
L.push(`| Ids leaving (distinct; occurrences) | ${leave.size}; ${[...leave.values()].reduce((x, y) => x + y, 0)} |`);
L.push(`| Ids joining (distinct; occurrences) | ${join.size}; ${[...join.values()].reduce((x, y) => x + y, 0)} |`);
L.push(`| Ids joining that are not of the goods' table or the catalogue (\`supply.\` from a key of the table, else a catalogue id) | ${[...join.keys()].filter((id) => !id.startsWith('supply.') && id.includes('custom')).length} |`);
L.push('');
L.push('## Ids leaving, by occurrences (town-lists)');
L.push('');
L.push(top(leave, 60).map(([id, n]) => `\`${id}\` ${n}`).join('; '));
L.push('');
L.push('## Ids joining, by occurrences');
L.push('');
L.push(top(join, 80).map(([id, n]) => `\`${id}\` ${n}`).join('; '));
L.push('');
L.push('## The entries whose reading moves (side | entry | old ids | new ids), by occurrences, the first 120');
L.push('');
L.push('| Side | Entry | Old | New | Occurrences |');
L.push('|---|---|---|---|---|');
for (const [k, n] of top(entryMoves, 120)) L.push(`| ${k.split(' | ').join(' | ')} | ${n} |`);
L.push('');
L.push(`Distinct entries whose reading moves: ${entryMoves.size}.`);
L.push('');
L.push('## Two worked examples (the economy block, old then new)');
L.push('');
for (const ex of examples) {
  L.push(`${ex.id}: OLD \`${JSON.stringify(ex.oldE)}\``);
  L.push('');
  L.push(`${ex.id}: NEW \`${JSON.stringify(ex.newE)}\``);
  L.push('');
}
writeFileSync(out, L.join('\n'));
console.log(JSON.stringify(tally));
