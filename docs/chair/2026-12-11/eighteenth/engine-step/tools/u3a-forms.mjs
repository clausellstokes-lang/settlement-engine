#!/usr/bin/env node
/**
 * u3a-forms.mjs (ENGINE STEP 3, unit 3a's measure: DOES A READER READ BOTH FORMS? It changes nothing under src or tests.)
 *
 *   node docs/chair/2026-12-11/eighteenth/engine-step/tools/u3a-forms.mjs <out.md>
 *
 * The two forms of an import list's entry: TODAY'S LABEL (every name the goods' table resolves: each good's `names` and
 * the compound names, `supplyGoodsOfName`) and THE WRITTEN FORM (a good's one printed name, `SUPPLY_GOODS[k].name`). For
 * each reader whose test of an entry is a predicate over its text, the predicate is taken here from the reader's own
 * exported pattern (the reader's module, imported) and asked of both forms:
 *   LOST    a label of the good answers yes and the good's printed name answers no: the written list hides the good
 *   GAINED  the printed name answers yes and no label of the good does: the written list shows a good the reader never met
 * A reader with no LOST and no GAINED reads both forms by its text alone. Exit 0 always; the table says.
 */
import { writeFileSync } from 'node:fs';
import { SUPPLY_GOODS, SUPPLY_COMPOUND_NAMES, supplyGoodsOfName } from '../../../../../../src/data/supplyGoods.js';
import { IRON_GOODS } from '../../../../../../src/domain/facts/warIronHook.js';
import { FAMILY_NOUN } from '../../../../../../src/domain/facts/supplyStory.js';
import { WORKED_BY_HOUSE } from '../../../../../../src/domain/facts/chainWorking.js';

const [out] = process.argv.slice(2);
/** every label today's table resolves, with its goods */
const labels = new Map();
for (const [k, e] of Object.entries(SUPPLY_GOODS)) for (const n of e.names) if (supplyGoodsOfName(n)) labels.set(n, supplyGoodsOfName(n));
for (const n of Object.keys(SUPPLY_COMPOUND_NAMES)) if (supplyGoodsOfName(n)) labels.set(n, supplyGoodsOfName(n));
const nameOf = (k) => SUPPLY_GOODS[k].name;

// supplyStory.js :: struck (module-private), copied for the measure only
const struck = (x) => String(x).replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();

/** reader -> [{ ask, P }] */
const READERS = [
  ['facts/warIronHook.js :: warHoldsIron (warReach :: warTakesOf, tradeAtWork, houseInputAtHand)', [{ ask: 'iron or metal', P: (x) => IRON_GOODS.test(x) }]],
  ['facts/supplyStory.js :: importsName', Object.entries(FAMILY_NOUN).map(([f, noun]) => ({ ask: `${f} ("${noun}")`, P: (x) => ` ${struck(x).replace(/[^a-z]+/g, ' ')} `.includes(` ${noun} `) }))],
  ['facts/chainWorking.js :: houseWorksGood', WORKED_BY_HOUSE.map((e) => ({ ask: `${e.houses.join('/')} for ${e.goods.join('/')} ${e.brought}`, P: (x) => e.brought.test(x) }))],
];

const lines = ['# UNIT 3A: DOES A READER READ BOTH FORMS? (`tools/u3a-forms.mjs`; nothing changed)', '',
  `Labels today's goods' table resolves: ${labels.size}; goods: ${Object.keys(SUPPLY_GOODS).length}.`, ''];
for (const [reader, asks] of READERS) {
  lines.push(`## ${reader}`, '', '| Ask | LOST (a label yes, the printed name no) | GAINED (the printed name yes, no label) |', '|---|---|---|');
  let n = 0;
  for (const { ask, P } of asks) {
    const lost = []; const gained = [];
    for (const k of Object.keys(SUPPLY_GOODS)) {
      const mine = [...labels].filter(([, ks]) => ks.length === 1 && ks[0] === k).map(([l]) => l);
      const yesLabels = mine.filter((l) => P(l));
      if (yesLabels.length && !P(nameOf(k))) lost.push(`${k} ("${nameOf(k)}"; ${yesLabels.map((l) => `"${l}"`).join(', ')})`);
      if (!yesLabels.length && P(nameOf(k)) && mine.length) gained.push(`${k} ("${nameOf(k)}")`);
    }
    for (const [l, ks] of labels) if (ks.length > 1 && P(l) && !ks.some((k) => P(nameOf(k)))) lost.push(`compound "${l}" (${ks.join(', ')})`);
    if (lost.length || gained.length) { n += 1; lines.push(`| ${ask} | ${lost.join('; ') || 'none'} | ${gained.join('; ') || 'none'} |`); }
  }
  if (!n) lines.push('| every ask | none | none |');
  lines.push('');
}
// THE PRINTED NAME ITSELF: does a good's one name resolve, by the laws' own reader, to that good?
{
  const { goodsOfListName: g0 } = await import('../../../../../../src/domain/supply/supplyLaws.js');
  const { CARRIED_KINDS } = await import('../../../../../../src/data/supplyGoods.js');
  const byKind = new Map();
  for (const [k, e] of Object.entries(SUPPLY_GOODS)) {
    const r = g0(e.name);
    const verdict = !r ? 'resolves to nothing' : (r.length === 1 && r[0] === k ? 'resolves to itself' : `resolves to ${r.join(', ')}`);
    const key = `${CARRIED_KINDS.includes(e.kind) ? 'carried' : e.kind} | ${verdict}`;
    if (!byKind.has(key)) byKind.set(key, []);
    byKind.get(key).push(`"${e.name}"`);
  }
  lines.push('## A GOOD\'S PRINTED NAME, READ BY THE LAWS\' `goodsOfListName`', '', '| Kind | Verdict | Count | Names (where it does not resolve to itself) |', '|---|---|---|---|');
  for (const [key, names] of [...byKind].sort()) lines.push(`| ${key} | ${names.length} | ${key.endsWith('itself') ? '' : names.join(', ')} |`);
  lines.push('');
}
// READERS KEYED BY A LABEL LETTER FOR LETTER (folded): the written form meets a row only where a good's printed name is the
// row's key. Per row: the goods its label names (the laws' `goodsOfListName`), and whether any of their printed names is a key.
const { goodsOfListName } = await import('../../../../../../src/domain/supply/supplyLaws.js');
const { LUXURY_CLASS } = await import('../../../../../../src/data/tradeListDeclarations.js');
const { REVENUE_HOMES } = await import('../../../../../../src/data/revenueHomes.js');
const fold = (v) => String(v ?? '').trim().toLowerCase();
const KEYED = [
  ['display/tradeListDisplay.js :: LUXURY_BY_LABEL (the luxury band, `data/tradeListDeclarations.js :: LUXURY_CLASS`)', LUXURY_CLASS.map((r) => r.text)],
  ['display/tradeListDisplay.js :: revenuesOffTheLists (`data/revenueHomes.js :: REVENUE_HOMES[].labels`)', REVENUE_HOMES.flatMap((h) => h.labels)],
];
for (const [reader, keys] of KEYED) {
  const set = new Set(keys.map(fold));
  const met = []; const lost = []; const none = [];
  for (const l of [...new Set(keys)]) {
    const ks = goodsOfListName(l);
    if (!ks || !ks.length) { none.push(`"${l}"`); continue; }
    (ks.some((k) => set.has(fold(nameOf(k)))) ? met : lost).push(`"${l}" (${ks.map((k) => `"${nameOf(k)}"`).join(', ')})`);
  }
  lines.push(`## ${reader}`, '', `Rows: ${new Set(keys).size}.`, '', '| Read | Rows |', '|---|---|',
    `| the label names goods, and a good's printed name is a key: the written form meets the row | ${met.length}: ${met.join('; ') || 'none'} |`,
    `| LOST: the label names goods, and no printed name of them is a key: the written form never meets the row | ${lost.length}: ${lost.join('; ') || 'none'} |`,
    `| the label names no good: the written form never carries it | ${none.length}: ${none.join('; ') || 'none'} |`, '');
}
writeFileSync(out, lines.join('\n'));
console.log(`u3a-forms: ${READERS.length} readers -> ${out}`);
