#!/usr/bin/env node
/**
 * oldnew-run.mjs (SUPPLY 4; a measure, it changes nothing under src or tests): THE RUN AGAIN, old beside new, birth by
 * birth over the corpus (the 720 of `censusPlan('r2')`, as a3-run.mjs and n-wants.mjs birth them).
 *
 *   node docs/chair/2026-12-11/eighteenth/supply-account/tools/oldnew-run.mjs <old-commit> <out.md>
 *
 * OLD is the supply account's six files (the two tables, the account, the laws, the adapter) as they stand at
 * <old-commit>, written to a scratch folder outside the repository (os.tmpdir) with every other import pointed at the
 * working tree; NEW is the working tree. Each birth is born once and read by both. It writes the laws by class, the
 * houses by state and by house, the median lists by tier, the goods whose lists moved by tier, and the goods named by
 * the chair for unit K (arms by tier; the wanted goods brought in for a house of K's rows).
 */
import { writeFileSync, mkdirSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';

const [oldSha, out] = process.argv.slice(2);
if (!oldSha || !out) throw new Error('usage: oldnew-run.mjs <old-commit> <out.md>');
const ROOT = new URL('../../../../../../', import.meta.url).pathname;
const FILES = ['src/data/supplyGoods.js', 'src/data/supplyRecipes.js', 'src/domain/supply/supplyAccount.js', 'src/domain/supply/supplyLaws.js', 'src/domain/supply/supplyTownInputs.js'];
const scratch = mkdtempSync(join(tmpdir(), 'oldnew-'));
for (const f of FILES) {
  let text = execFileSync('git', ['show', `${oldSha}:${f}`], { cwd: ROOT, encoding: 'utf8' });
  text = text.replace(/from '(\.[^']+)'/g, (m, rel) => {
    const target = join(dirname(f), rel);
    return FILES.includes(target) ? m : `from '${pathToFileURL(join(ROOT, target)).href}'`;
  });
  mkdirSync(join(scratch, dirname(f)), { recursive: true });
  writeFileSync(join(scratch, f), text);
}
const imp = (base, f) => import(pathToFileURL(join(base, f)).href);
const N = { inputs: await imp(ROOT, FILES[4]), account: await imp(ROOT, FILES[2]), laws: await imp(ROOT, FILES[3]) };
const O = { inputs: await imp(scratch, FILES[4]), account: await imp(scratch, FILES[2]), laws: await imp(scratch, FILES[3]) };
const { generateSettlementPipeline } = await imp(ROOT, 'src/generators/generateSettlementPipeline.js');
const { birthConfig, loadGenerationLawPayloads } = await imp(ROOT, 'src/domain/density/densityCreateBoundary.js');
const { DEFAULT_CONFIG } = await imp(ROOT, 'src/store/configSlice.js');
const { censusPlan, configOf } = await imp(ROOT, 'tests/components/pageCensusWalk.shared.mjs');
await loadGenerationLawPayloads();

const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const K_HOUSES = new Set(['warden_s_lodge', 'adventurers_charter_hall', 'multiple_adventurers_guilds', 'small_hospital', 'major_hospital', 'hospital_network', 'docks_port_facilities', 'barge_and_river_transport_company', 'river_ferry', 'shipyard', 'opera_house', 'theaters', 'multiple_theaters', 'bardic_college', 'alchemist_shop', 'alchemist_quarter', 'academy_of_magic']);
const WANTED = ['rope', 'canvas', 'reagents', 'sulfur', 'alum', 'mineral_salts', 'clothing', 'cloth', 'fine_cloth', 'paper', 'candles', 'incense', 'arms', 'bows', 'fine_arms'];
const inc = (m, k, n = 1) => m.set(k, (m.get(k) || 0) + n);
const median = (xs) => { const v = [...xs].sort((x, y) => x - y); return v.length ? v[Math.floor((v.length - 1) / 2)] : 0; };
const side = () => ({ noGround: new Map(), law: new Map(), thing: new Map(), states: new Map(), notAtWork: new Map(), lens: new Map(), armsIn: new Map(), armsSold: new Map(), armsNoTaker: new Map(), wantedIn: new Map(), unworked: new Map(), soldGood: new Map() });
const S = { old: side(), new: side() };
let towns = 0, moved = 0;
const impD = new Map(), expD = new Map();

function read(acc, s, input, a, laws, tier) {
  for (const b of laws) {
    const cls = b.cls ?? (b.label ? `BREACH:${b.label}` : 'BREACH');
    inc(acc.law, `${b.law}|${cls}`); inc(acc.thing, `${b.law}|${cls}|${b.thing}`);
    if (b.label === 'noGround') inc(acc.noGround, `${b.thing.split(':')[0]}|${tier}`);
    // SUPPLY 5 (lists G and W): the grounds left unworked, by ground and tier (law 5's lawful class)
    if (b.law === 5 && b.cls === 'groundUnworkable') inc(acc.unworked, `${b.thing}|${tier}`);
  }
  for (const [id, h] of Object.entries(a.houses)) { inc(acc.states, h.state); if (h.state !== 'sound') inc(acc.notAtWork, `${h.state}|${id}`); }
  for (const e of a.exports) inc(acc.soldGood, `${e.good}|${tier}`);
  if (!acc.lens.has(tier)) acc.lens.set(tier, { i: [], e: [] });
  acc.lens.get(tier).i.push(a.imports.length); acc.lens.get(tier).e.push(a.exports.length);
  if (a.imports.some((i) => i.good === 'arms')) inc(acc.armsIn, tier);
  if (a.exports.some((e) => e.good === 'arms')) inc(acc.armsSold, tier);
  const arms = a.goods.arms;
  if (arms && arms.makers.length > 0 && arms.takers.length === 0) inc(acc.armsNoTaker, tier);
  for (const i of a.imports) if (WANTED.includes(i.good) && i.takers.some((t) => K_HOUSES.has(t))) inc(acc.wantedIn, `${i.good}|${tier}`);
}

for (const row of censusPlan('r2')) {
  const s = generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} });
  const tier = s.tier; towns += 1;
  const iN = N.inputs.supplyTownInputs(s).input, iO = O.inputs.supplyTownInputs(s).input;
  const aN = N.account.supplyAccount(iN), aO = O.account.supplyAccount(iO);
  read(S.new, s, iN, aN, N.laws.supplyLaws(s, aN), tier);
  read(S.old, s, iO, aO, O.laws.supplyLaws(s, aO), tier);
  const gi = (a) => new Set(a.imports.map((x) => x.good)), ge = (a) => new Set(a.exports.map((x) => x.good));
  const [niN, niO, neN, neO] = [gi(aN), gi(aO), ge(aN), ge(aO)];
  let m = false;
  for (const g of niN) if (!niO.has(g)) { inc(impD, `+${g}|${tier}`); m = true; }
  for (const g of niO) if (!niN.has(g)) { inc(impD, `-${g}|${tier}`); m = true; }
  for (const g of neN) if (!neO.has(g)) { inc(expD, `+${g}|${tier}`); m = true; }
  for (const g of neO) if (!neN.has(g)) { inc(expD, `-${g}|${tier}`); m = true; }
  if (m) moved += 1;
}

const lines = [];
const md = (x = '') => lines.push(x);
const byTier = (map, good) => TIERS.map((t) => map.get(good ? `${good}|${t}` : t) || 0).join(', ');
md(`# THE RUN AGAIN, OLD (\`${oldSha.slice(0, 10)}\`) BESIDE NEW (the working tree), ${towns} births`); md();
md(`Towns whose lists moved: ${moved}. Tiers in order: ${TIERS.join(', ')}.`); md();
md('## Laws by class (rows that moved)'); md(); md('| Law | Class | Old | New |'); md('|---|---|---|---|');
for (const k of [...new Set([...S.old.law.keys(), ...S.new.law.keys()])].sort()) { const o = S.old.law.get(k) || 0, n = S.new.law.get(k) || 0; if (o !== n) { const [l, c] = k.split('|'); md(`| ${l} | ${c} | ${o} | ${n} |`); } }
md(); md('## Laws by thing (moved; most first, top 80)'); md(); md('| Law | Class | Thing | Old | New |'); md('|---|---|---|---|---|');
const things = [...new Set([...S.old.thing.keys(), ...S.new.thing.keys()])].map((k) => [k, S.old.thing.get(k) || 0, S.new.thing.get(k) || 0]).filter(([, o, n]) => o !== n).sort((x, y) => Math.abs(y[2] - y[1]) - Math.abs(x[2] - x[1]) || (x[0] < y[0] ? -1 : 1));
for (const [k, o, n] of things.slice(0, 80)) { const [l, c, t] = k.split('|'); md(`| ${l} | ${c} | ${t} | ${o} | ${n} |`); }
md(); md(`Houses by state: old ${JSON.stringify([...S.old.states].sort())}; new ${JSON.stringify([...S.new.states].sort())}.`); md();
md('## Houses not sound, by house (towns; rows that moved)'); md(); md('| State and house | Old | New |'); md('|---|---|---|');
for (const k of [...new Set([...S.old.notAtWork.keys(), ...S.new.notAtWork.keys()])].sort()) { const o = S.old.notAtWork.get(k) || 0, n = S.new.notAtWork.get(k) || 0; if (o !== n) md(`| ${k} | ${o} | ${n} |`); }
md(); md('## Median list lengths by tier'); md(); md('| Tier | Brought in, old | new | Sold, old | new |'); md('|---|---|---|---|---|');
for (const t of TIERS) { const o = S.old.lens.get(t), n = S.new.lens.get(t); if (o) md(`| ${t} | ${median(o.i)} | ${median(n.i)} | ${median(o.e)} | ${median(n.e)} |`); }
md(); md('## Goods whose lists moved, by tier (towns gained +, lost -)'); md(); md('| List | Good | By tier |'); md('|---|---|---|');
for (const [name, map] of [['brought in', impD], ['sold', expD]]) for (const key of [...new Set([...map.keys()].map((k) => k.split('|')[0]))].sort()) md(`| ${name} | ${key} | ${byTier(map, key)} |`);
md(); md('## Breaches of no ground (law 1, labelled `noGround`), by house and tier'); md(); md('| House | Old | New |'); md('|---|---|---|');
for (const h of [...new Set([...S.old.noGround.keys(), ...S.new.noGround.keys()].map((k) => k.split('|')[0]))].sort()) md(`| ${h} | ${byTier(S.old.noGround, h)} | ${byTier(S.new.noGround, h)} |`);
md(); md('## Arms by tier'); md(); md('| | Old | New |'); md('|---|---|---|');
md(`| towns that bring arms in | ${byTier(S.old.armsIn)} | ${byTier(S.new.armsIn)} |`);
md(`| towns that sell arms | ${byTier(S.old.armsSold)} | ${byTier(S.new.armsSold)} |`);
md(`| towns where arms are made and no one here takes them | ${byTier(S.old.armsNoTaker)} | ${byTier(S.new.armsNoTaker)} |`);
md(); md('## The wanted goods brought in for a house of K\'s rows, by tier (towns)'); md(); md('| Good | Old | New |'); md('|---|---|---|');
for (const g of WANTED) md(`| ${g} | ${byTier(S.old.wantedIn, g)} | ${byTier(S.new.wantedIn, g)} |`);
md(); md('## Grounds left unworked (law 5, lawful), by ground and tier (rows that moved; SUPPLY 5)'); md(); md('| Ground | Old | New |'); md('|---|---|---|');
for (const k of [...new Set([...S.old.unworked.keys(), ...S.new.unworked.keys()].map((x) => x.split('|')[0]))].sort()) { const o = byTier(S.old.unworked, k), n = byTier(S.new.unworked, k); if (o !== n) md(`| ${k} | ${o} | ${n} |`); }
md(); md('## Towns that sell a good, by tier (goods that moved; SUPPLY 5)'); md(); md('| Good | Old | New |'); md('|---|---|---|');
for (const k of [...new Set([...S.old.soldGood.keys(), ...S.new.soldGood.keys()].map((x) => x.split('|')[0]))].sort()) { const o = byTier(S.old.soldGood, k), n = byTier(S.new.soldGood, k); if (o !== n) md(`| ${k} | ${o} | ${n} |`); }
writeFileSync(out, lines.join('\n') + '\n');
console.log(`oldnew-run: ${towns} births; ${lines.length} lines -> ${out}`);
