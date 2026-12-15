#!/usr/bin/env node
/**
 * m6-draw.mjs (ENGINE STEP MEASURE 1, row M6): the lists' numbers by tier today and the pools the draw would choose from.
 * Over corpus-dump.mjs's file. Per tier: towns; the record's list lengths (median, max) and the share of towns at the
 * engine's cuts (exports 12, imports 10); the stage-five labels; and, from the account as built, the pools of E-105
 * point 4 (c) as this tool reads them BEFORE UNIT X IS BUILT: MUST = a good the account sells with no taker here
 * (`soldBecause` noTaker) or the over crop (`foodOver`); MAY = a good made here and taken here (`usedAsIs`, or held
 * because a house here works it, the chair's widening (d)); the food bar = held by the food record.
 * Usage: m6-draw.mjs <dump.jsonl> <out.md>
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
const [dump, out] = process.argv.slice(2);
const towns = readFileSync(dump, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const med = (xs) => { const v = [...xs].sort((a, b) => a - b); return v.length ? v[Math.floor((v.length - 1) / 2)] : 0; };
const L = [`# M6: THE DRAW (${towns.length} births)`, '', `Tree: \`${execSync('git rev-parse HEAD').toString().trim()}\`. Tool: \`tools/m6-draw.mjs\`.`, '',
  '| Tier | Towns | Exports median / max | At 12 | Imports median / max | At 10 | Stage-five labels (towns) | MUST median | MAY median | MAY listed today, median | Food-held median |', '|---|---|---|---|---|---|---|---|---|---|---|'];
for (const tier of TIERS) {
  const T = towns.filter((t) => t.tier === tier); if (!T.length) continue;
  const ex = T.map((t) => t.exports.length), im = T.map((t) => t.imports.length);
  const s5 = T.filter((t) => [...t.exports, ...t.imports].some((l) => /^(Military services|Mercenary services|Slave|Captive|Enslaved)/.test(l))).length;
  const must = [], may = [], mayListed = [], held = [];
  for (const t of T) {
    const g = Object.entries(t.account.goods);
    must.push(g.filter(([, x]) => x.soldBecause === 'noTaker' || x.soldBecause === 'foodOver').length);
    const M = g.filter(([, x]) => x.soldBecause === 'usedAsIs' || x.heldBecause === 'worked').map(([k]) => k);
    may.push(M.length); held.push(g.filter(([, x]) => x.heldBecause === 'food').length);
    mayListed.push(M.filter((k) => t.laws.every((b) => !(b.law === 2 && b.thing === k && b.cls === null)) && t.account.exports.some((e) => e.good === k)).length);
  }
  L.push(`| ${tier} | ${T.length} | ${med(ex)} / ${Math.max(...ex)} | ${T.filter((t) => t.exports.length >= 12).length} | ${med(im)} / ${Math.max(...im)} | ${T.filter((t) => t.imports.length >= 10).length} | ${s5} | ${med(must)} | ${med(may)} | ${med(mayListed)} | ${med(held)} |`);
}
writeFileSync(out, L.join('\n') + '\n'); console.log(`m6-draw -> ${out}`);
