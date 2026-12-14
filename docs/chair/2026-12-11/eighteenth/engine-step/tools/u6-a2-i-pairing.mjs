// ENGINE STEP 9, unit 2 (a2) (i): THE MOVE OF writerReach SIGNED BY IDENTITY, SHOWN BY EXECUTION (the chair's ruling of
// 07:33 UTC, N-19 point 5 (b) (3); changes nothing under src, tests or scripts, and writes no register or baseline).
// Two trees: OLD (the tip) and NEW (the tip with (i), the chain reads switched and the door cured). Each tree's identity
// lines are its own walker's `✗` lines by the report door (`node scripts/check-writer-reach.mjs --report`, leading
// spaces stripped). Each tree's observed corpus is built by its own `buildObservedCorpus` (the walker's corpus), and an
// identity `<key> on <shape>` is found at every executed path (`graph.origins`) whose label is the shape and whose keys
// hold the key: that path is the FIELD. THE PAIRING: a new `supply.<k>` line is paired with a gone or stale line on the
// same shape through the town's own entry: an export or import of that town that reads keyed as `supply.<k>` on the new
// tree (`catalogueGoodsOfEntry`) and, at the tip, as the replaced line's key (`normalizeGood`). A line no gone or stale
// line answers is given its entry and its cause. THE OTHERS: each non-`supply.` new line with its field and a banked member of the
// same key (the frozen baseline's `darkUnregistered`).
// Run from the repository root: node <this file> <old-tree> <new-tree> <old-lines> <new-lines> <out.md>
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const [oldTree, newTree, oldLinesF, newLinesF, out] = process.argv.slice(2);
const at = (t, p) => import(resolve(t, p));
const RE = /^✗ (DARK and unregistered|STALE bank member): (\S+) on (\S+?)(?: \u2014| is now)/;
const parse = (f) => new Map(readFileSync(f, 'utf8').split('\n').map((l) => RE.exec(l.trim())).filter(Boolean)
  .map((m) => [`${m[2]} on ${m[3]}`, { kind: m[1] === 'STALE bank member' ? 'STALE' : 'DARK', key: m[2], shape: m[3] }]));
const O = parse(oldLinesF); const N = parse(newLinesF);
const gone = [...O].filter(([id]) => !N.has(id));
const added = [...N].filter(([id]) => !O.has(id));
const stale = added.filter(([, v]) => v.kind === 'STALE');
const dark = added.filter(([, v]) => v.kind === 'DARK');

const corpusOf = async (t) => (await at(t, 'scripts/lib/observed-shape-corpus.mjs')).buildObservedCorpus();
const CO = await corpusOf(oldTree); const CN = await corpusOf(newTree);
const byPath = (c) => new Map(Object.values(c.graph.origins).map((o) => [o.path, o]));
const PO = byPath(CO); const PN = byPath(CN);
const pathsOf = (P, key, shape) => [...P.values()].filter((o) => o.label === shape && o.keys.includes(key)).map((o) => o.path);
// A line keyed per good is one written into a stock record (`spatialLedgers.commodityStocks`): a `supply.` key, or a
// catalogue id written where the tip wrote another key. Every other line is THE OTHERS.
const perGood = ([, v]) => v.key.startsWith('supply.') || pathsOf(PN, v.key, v.shape).some((p) => p.includes('commodityStocks'));
const ownLines = dark.filter(perGood);
const others = dark.filter((x) => !perGood(x));

// THE WORLDS' OWN ENTRIES: the corpus's sixteen towns `osr000`..`osr015` are CONFIGS x SEEDS in that order (the corpus's
// `generated`), born again here by the old tree exactly as the corpus births them; their stocks are keyed by the goods
// of their exports (the producers) and of their imports (the consuming links).
const { CONFIGS, SEEDS } = await at(oldTree, 'scripts/lib/observed-shape-corpus.mjs');
const { generateSettlementPipeline } = await at(oldTree, 'src/generators/generateSettlementPipeline.js');
const { canonExports, canonImports } = await at(oldTree, 'src/domain/canonicalAccessors.js');
const { catalogueGoodsOfEntry } = await at(newTree, 'src/domain/supply/listEntryGoods.js');
const { normalizeGood } = await at(oldTree, 'src/domain/region/goodsCatalog.js');
const entriesOf = new Map(); let i = 0;
for (const cfg of CONFIGS) for (const seed of SEEDS) {
  const s = generateSettlementPipeline(cfg, null, { seed, customContent: {} });
  const sid = `osr${String(i).padStart(3, '0')}`; i += 1;
  entriesOf.set(sid, [...(canonExports(s) || []).map((e) => ['export', e]), ...(canonImports(s) || []).map((e) => ['import', e])]
    .map(([side, e]) => ({ side, e: String(e), tip: normalizeGood(e)?.id ?? null, keyed: catalogueGoodsOfEntry(e).map((g) => g.id) })));
}
const fmtE = (x) => `${x.side} "${x.e}" (tip ${x.tip}; keyed ${x.keyed.join(', ') || '(none)'})`;

const freed = new Map([...gone, ...stale].map(([id, v]) => [id, v])); const used = new Set();
const rows = []; const unpaired = [];
for (const [id, v] of ownLines) {
  const paths = pathsOf(PN, v.key, v.shape);
  const ents = (entriesOf.get(v.shape) || []).filter((x) => x.keyed.includes(v.key));
  const pairsHere = ents.filter((x) => x.tip && freed.has(`${x.tip} on ${v.shape}`));
  if (pairsHere.length) {
    for (const x of pairsHere) used.add(`${x.tip} on ${v.shape}`);
    rows.push(`| ${id} | ${[...new Set(pairsHere.map((x) => `${x.tip} on ${v.shape} (${freed.get(`${x.tip} on ${v.shape}`).kind === 'STALE' ? 'stale' : 'gone'})`))].join('; ')} | ${paths.join('<br>')} | ${pairsHere.map(fmtE).join('; ')} |`);
  } else {
    const cause = ents.length ? ents.map((x) => {
      const still = paths.some((p) => (PN.get(p)?.keys || []).includes(x.tip));
      const other = (entriesOf.get(v.shape) || []).filter((y) => y !== x && (y.keyed.includes(x.tip) || (y.tip === x.tip && y.keyed.includes(x.tip))));
      return `${fmtE(x)}: ${still ? `the tip key ${x.tip} is still written there${other.length ? `, by ${other.map(fmtE).join('; ')}` : ''}` : `the tip key ${x.tip} is no longer written there and gave no line: the walker gives one to every DARK identity, unregistered or banked, that leaves, so at the tip it was LIT or LIT-NAME`}`;
    }).join(' / ') : '(no entry of the town reads keyed as this good)';
    unpaired.push(`| ${id} | ${paths.join('<br>') || '(no path)'} | ${cause} |`);
  }
}
const freedLeft = [...freed].filter(([fid]) => !used.has(fid)).map(([fid, v]) => {
  const paths = pathsOf(PO, v.key, v.shape);
  const ents = (entriesOf.get(v.shape) || []).filter((x) => x.tip === v.key);
  return `| ${fid} (${v.kind === 'STALE' ? 'stale' : 'gone'}) | ${paths.join('<br>') || '(no path at the tip)'} | ${ents.length ? ents.map(fmtE).join('; ') : '(no entry of the town reads so at the tip)'} |`;
});
const base = JSON.parse(readFileSync(resolve(oldTree, 'scripts/.writer-reach-baseline.json'), 'utf8')).darkUnregistered;
const otherRows = others.map(([id, v]) => {
  const paths = pathsOf(PN, v.key, v.shape);
  const banked = base.find((b) => b.key === v.key && b.shape !== v.shape);
  const atTip = paths.map((p) => (PO.has(p) ? (PO.get(p).keys.includes(v.key) ? 'held' : 'path held, key not') : 'path absent'));
  return `| ${id} | ${paths.join('<br>') || '(no path)'} | ${atTip.join('; ')} | ${banked ? banked.identity : '(none banked)'} |`;
});
const L = ["# ENGINE STEP 9, unit 2 (a2) (i): writerReach's move signed by identity (tool `tools/u6-a2-i-pairing.mjs`)", '',
  `Old tree \`${oldTree}\`: ${O.size} lines. New tree \`${newTree}\`: ${N.size} lines. Gone: ${gone.length}. New: ${added.length} (DARK ${dark.length}: keyed per good ${ownLines.length}, of them \`supply.\` ${ownLines.filter(([, v]) => v.key.startsWith('supply.')).length}; others ${others.length}; STALE ${stale.length}).`, '',
  `## THE PAIRING: ${rows.length} of ${ownLines.length} lines keyed per good paired; ${used.size} of ${freed.size} gone or stale lines used`, '',
  '| New line | The line it replaces | Field (the executed path) | The town\'s entry: tip id beside keyed ids |', '|---|---|---|---|', ...rows, '',
  `## UNPAIRED LINES KEYED PER GOOD: ${unpaired.length}`, '', '| New line | Field | Its entry, and why no gone or stale line answers it |', '|---|---|---|', ...unpaired, '',
  `## GONE OR STALE LINES NOT USED BY THE PAIRING: ${freedLeft.length}`, '', '| Line | Field at the tip | The entry that wrote it at the tip, read keyed now |', '|---|---|---|', ...freedLeft, '',
  `## THE OTHERS: ${others.length}`, '', '| New line | Field | At the tip, that path | A banked member of the same key |', '|---|---|---|---|', ...otherRows, ''];
writeFileSync(out, L.join('\n'));
console.log(L[2]); console.log(L[4]); console.log(`unpaired ${unpaired.length}; freed unused ${freedLeft.length}; others ${others.length}`);
