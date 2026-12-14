#!/usr/bin/env node
/**
 * u4-firewood.mjs (ENGINE STEP 4, unit 1: THE FIREWOOD WORD; a measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-11/eighteenth/engine-step/tools/u4-firewood.mjs <out.md>
 *
 * The word moves no stored field (`field-proof.mjs` says which); it moves what the chain leaf answers, and so what a
 * page prints. Births the 720 of the corpus (censusPlan('r2'), as the account lane's a3-run.mjs births them) from this
 * tree and asks the leaf `chainWorksResource(record, key, 'timber')` for every live resource of the town that yields
 * timber, twice: on the record, and on the record with every import entry that the burner's test meets ONLY through the
 * word "firewood" taken out (that copy is what the leaf read before the word: no other entry of `WORKED_BY_HOUSE` reads
 * such an entry). A town where the two answers differ is a town the word moves; for it, the page's gap lines
 * (`resourceGapLines`) on both. Exit 0 always; the table says.
 */
import { writeFileSync } from 'node:fs';
import { generateSettlementPipeline } from '../../../../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../../../../src/store/configSlice.js';
import { censusPlan, configOf } from '../../../../../../tests/components/pageCensusWalk.shared.mjs';
import { chainWorksResource } from '../../../../../../src/domain/facts/chainWorking.js';
import { resourceGapLines } from '../../../../../../src/domain/display/validationOnPage.js';
import { availableNativeResourceKeys } from '../../../../../../src/domain/resourceSemantics.js';
import { RESOURCE_DATA } from '../../../../../../src/data/goods/identity.js';

const [out] = process.argv.slice(2);
await loadGenerationLawPayloads();
const OLD = /\b(?:timber|wood|lumber)\b/i; const WORD = /\bfirewood\b/i;
const onlyByWord = (x) => WORD.test(x) && !OLD.test(x);
const timberKeys = (cfg) => availableNativeResourceKeys(cfg || {}).filter((k) => (RESOURCE_DATA[k]?.commodities || []).some((c) => String(c).toLowerCase().replace(/_/g, ' ') === 'timber'));
let n = 0; let holding = 0; let withBurner = 0;
const moved = []; const labels = new Map();
for (const row of censusPlan('r2')) {
  const s = generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} });
  n += 1;
  const imports = (s?.economicState?.primaryImports || []).map(String);
  const hit = imports.filter(onlyByWord);
  if (!hit.length) continue;
  holding += 1; hit.forEach((h) => labels.set(h, (labels.get(h) || 0) + 1));
  const burner = (s.institutions || []).some((i) => /charcoal burner/i.test(String(i?.name ?? '')) && !/^access to/i.test(String(i?.name ?? '')));
  if (burner) withBurner += 1;
  const before = { ...s, economicState: { ...s.economicState, primaryImports: imports.filter((x) => !onlyByWord(x)) } };
  const keys = timberKeys(s.config);
  const diff = keys.filter((k) => chainWorksResource(s, k, 'timber') !== chainWorksResource(before, k, 'timber'));
  if (!diff.length) continue;
  const gl = (r) => resourceGapLines(r).map((g) => g.impact);
  const a = gl(before); const b = gl(s);
  moved.push({ seed: row.seed, keys: diff, hit, gone: a.filter((x) => !b.includes(x)), come: b.filter((x) => !a.includes(x)) });
}
const lines = ['# UNIT 1: THE FIREWOOD WORD, WHAT THE LEAF ANSWERS (`tools/u4-firewood.mjs`; nothing changed)', '',
  `Births: ${n}. Towns whose imports hold an entry the burner meets only by the word: ${holding} (with a charcoal burner on the roster: ${withBurner}).`, '',
  `Those entries: ${[...labels].map(([l, c]) => `"${l}" ${c}`).join(', ') || 'none'}.`, '',
  `TOWNS THE WORD MOVES (the leaf's answer on a timber resource differs): ${moved.length}.`, '',
  '| Town | Resource | The entry | Gap lines gone | Gap lines come |', '|---|---|---|---|---|',
  ...moved.map((m) => `| ${m.seed} | ${m.keys.join(', ')} | ${m.hit.map((h) => `"${h}"`).join(', ')} | ${m.gone.map((x) => `"${x}"`).join('; ') || 'none'} | ${m.come.map((x) => `"${x}"`).join('; ') || 'none'} |`), ''];
writeFileSync(out, lines.join('\n'));
console.log(`u4-firewood: ${n} births, ${holding} holding, ${moved.length} moved -> ${out}`);
