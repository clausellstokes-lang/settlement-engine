#!/usr/bin/env node
/**
 * m7-deposits.mjs (ENGINE STEP MEASURE 1, row M7; a measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-11/eighteenth/engine-step/tools/m7-deposits.mjs <dump.jsonl> <out.md>
 *
 * Over corpus-dump.mjs's file: every house whose recipe wins a deposit (`deposit: true`), by house and tier, in three
 * kinds: (a) THE RECORD NAMES NEITHER A GROUND OF ITS OWN (any state) NOR ONE THAT STANDS IN FOR IT (the engine step's bar,
 * E-110 point 5 (b): such a house is not to be drawn); (b) its own or a stand-in named and spent (lawful: impaired);
 * (c) named and usable. With (a): the account's state and cause, the class the laws give it, and the house's `source`.
 * Beside it, every other house the account finds short or stopped by a cause the birth gave (a ground, the road),
 * by class and count.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { SUPPLY_RECIPES, SUPPLY_GROUNDS } from '../../../../../../src/data/supplyRecipes.js';

const [dump, out] = process.argv.slice(2);
const towns = readFileSync(dump, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const inc = (m, k, n = 1) => m.set(k, (m.get(k) || 0) + n);
const kinds = new Map(); const byHouseTier = new Map(); const states = new Map(); const sources = new Map(); const townsA = new Set();
const other = new Map();
for (const t of towns) {
  const g = new Map(t.input.grounds.map((x) => [x.key, x.state]));
  for (const [id, h] of Object.entries(t.account.houses)) {
    const r = SUPPLY_RECIPES[id];
    if (r && r.deposit) {
      const wins = r.wins || [];
      const own = wins.filter((k) => g.has(k));
      const stand = [...g.keys()].filter((k) => !wins.includes(k) && (SUPPLY_GROUNDS[k]?.standsInFor || []).some((w) => wins.includes(w)));
      const named = [...own, ...stand];
      const usable = named.some((k) => g.get(k) !== 'spent');
      const kind = named.length === 0 ? 'a:none' : usable ? 'c:usable' : 'b:spent';
      inc(kinds, `${kind}|${id}`);
      if (kind === 'a:none') {
        inc(byHouseTier, `${id}|${t.tier}`); townsA.add(t.seed);
        inc(states, `${h.state}|${h.cause ?? ''}`);
        const row = t.houses.find((x) => x.id === id); inc(sources, String(row?.source ?? 'none'));
      }
      continue;
    }
    if (id === 'households') continue;
    if (h.state === 'short' || h.state === 'stopped') {
      const cs = t.account.causes.filter((c) => c.house === id).map((c) => c.kind);
      const k = h.state === 'stopped' ? 'stopped (the record stops it)' : cs.includes('noGround') ? 'short: no ground (a living-land wins)' : cs.includes('groundSpent') ? 'short: ground spent' : cs.includes('noRoad') ? 'short: no road' : cs.includes('inherited') || cs.includes('stopped') ? 'short: inherited from a house short or stopped' : cs.includes('noMaker') ? 'short: no maker anywhere' : `short: ${[...new Set(cs)].join('+') || 'none'}`;
      inc(other, k);
    }
  }
}
const sha = execSync('git rev-parse HEAD').toString().trim();
const L = [`# M7: THE DEPOSIT HOUSES AND THE LAND (${towns.length} births)`, '', `Tree: \`${sha}\`. Tool: \`tools/m7-deposits.mjs\` over \`tools/corpus-dump.mjs\`'s file. A deposit house is a recipe marked \`deposit: true\`; a ground is NAMED where the record's native roster holds it in any state; a stand-in is a named ground whose \`standsInFor\` names one of the house's \`wins\`.`, '',
  '## By kind and house', '', '| Kind | House | Houses |', '|---|---|---|'];
for (const [k, n] of [...kinds].sort()) { const [kind, id] = k.split('|'); L.push(`| ${kind} | ${id} | ${n} |`); }
L.push('', `## (a) No ground named, by house and tier (${[...byHouseTier.values()].reduce((x, y) => x + y, 0)} houses in ${townsA.size} towns)`, '', `| House | ${TIERS.join(' | ')} | All |`, `|---|${TIERS.map(() => '---').join('|')}|---|`);
for (const id of [...new Set([...byHouseTier.keys()].map((k) => k.split('|')[0]))].sort()) {
  const row = TIERS.map((t) => byHouseTier.get(`${id}|${t}`) || 0);
  L.push(`| ${id} | ${row.join(' | ')} | ${row.reduce((x, y) => x + y, 0)} |`);
}
L.push('', `The account's state and cause of (a): ${[...states].map(([k, n]) => `${k} ${n}`).join('; ')}. The roster row's source: ${[...sources].map(([k, n]) => `${k} ${n}`).join('; ')}.`);
L.push('', '## Every other house short or stopped, by the class of its cause (houses)', '', '| Class | Houses |', '|---|---|');
for (const [k, n] of [...other].sort((x, y) => y[1] - x[1])) L.push(`| ${k} | ${n} |`);
writeFileSync(out, L.join('\n') + '\n');
console.log(`m7-deposits: ${towns.length} towns -> ${out}`);
