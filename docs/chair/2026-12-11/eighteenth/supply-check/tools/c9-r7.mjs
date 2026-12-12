#!/usr/bin/env node
/**
 * c9-r7.mjs (SUPPLY CHECK 1, R7: THE ACCOUNT AGAINST TODAY'S RECORD, GOOD BY GOOD). Reads the one run's file and, if given,
 * this seat's verdicts (`data/r7-verdicts.json`: good|list -> [word, line]); writes one pinned table.
 *   node .../tools/c9-r7.mjs <corpus.jsonl> <out.md> [verdicts.json]
 * Per good: n = towns whose stored list holds it (resolved letter for letter, compounds written out, trailing marks struck),
 * m = towns where the account brings it in (imports) or sells it (exports). The fifty largest m minus n and the fifty
 * largest n minus m, on each list; ties by key (the rule fixed before looking, 10:29 UTC).
 */
import { readFileSync, existsSync } from 'node:fs';
import { load, inc, pin } from './c-lib.mjs';
import { SUPPLY_GOODS } from '../../../../../../src/data/supplyGoods.js';
import { goodsOfListName } from '../../../../../../src/domain/supply/supplyLaws.js';

const [file, out, vfile] = process.argv.slice(2);
const { head, towns } = load(file);
const V = vfile && existsSync(vfile) ? JSON.parse(readFileSync(vfile, 'utf8')) : {};
const n = { imp: new Map(), exp: new Map() }; const m = { imp: new Map(), exp: new Map() };
for (const t of towns) {
  for (const g of new Set(t.record.primaryImports.flatMap((x) => goodsOfListName(x) || []))) inc(n.imp, g);
  for (const g of new Set(t.record.primaryExports.flatMap((x) => goodsOfListName(x) || []))) inc(n.exp, g);
  for (const i of t.account.imports) inc(m.imp, i.good);
  for (const e of t.account.exports) inc(m.exp, e.good);
}
const body = []; const words = new Map();
for (const [list, label] of [['imp', 'BROUGHT IN'], ['exp', 'SOLD']]) {
  const goods = [...new Set([...n[list].keys(), ...m[list].keys()])];
  const d = goods.map((g) => [g, (m[list].get(g) || 0) - (n[list].get(g) || 0)]);
  const by = (x, y) => (x[0] < y[0] ? -1 : x[0] > y[0] ? 1 : 0);
  const up = d.filter(([, v]) => v > 0).sort((x, y) => y[1] - x[1] || by(x, y)).slice(0, 50);
  const down = d.filter(([, v]) => v < 0).sort((x, y) => x[1] - y[1] || by(x, y)).slice(0, 50);
  for (const [side, rows] of [['the account more', up], ['the record more', down]]) {
    body.push(`## ${label}: ${side} (${rows.length})`, '', '| Good | Kind | Record n | Account m | m minus n | Word | Why |', '|---|---|---|---|---|---|---|');
    for (const [g, v] of rows) {
      const k = `${g}|${list}`; const [w, why] = V[k] || ['', ''];
      if (w) inc(words, `${list}|${w}`);
      body.push(`| ${g} | ${SUPPLY_GOODS[g]?.kind ?? '?'}${SUPPLY_GOODS[g]?.class ? ' (class)' : ''} | ${n[list].get(g) || 0} | ${m[list].get(g) || 0} | ${v} | ${w} | ${why} |`);
    }
    body.push('');
  }
}
body.push(`Words given: ${[...words].map(([k, v]) => `${k} ${v}`).join('; ') || 'none yet'}.`);
const c = pin(out, 'R7: THE ACCOUNT AGAINST TODAY\'S RECORD, GOOD BY GOOD', head, 'c9-r7.mjs', body);
console.log(`c9-r7: ${c} lines -> ${out}`);
