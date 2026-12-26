#!/usr/bin/env node
/**
 * scripts/gen-rumor-lines.mjs: THE TOWN'S OWN RUMORS' CONVERTER (RUMORS 1, N-108 point 2). Reads the lines' table, the one
 * home the chair and the owner read every line in, and writes the data file the set's words are drawn from.
 *
 *   node scripts/gen-rumor-lines.mjs [docs/chair/2026-12-14/twentieth/rumors-redesign/R1-rumor-lines.tsv] [--check]
 *
 * The table: a header row `pool<TAB>text`, then one line a row; a third cell may hold `dm-only`, the kernel's covert mark
 * (withheld from every shared read; a line of a crime pool carries it, RUMORS REDESIGN 5 by the chair's signing of 04:47 UTC
 * on 2026-12-15), and no other value. A pool's slots are fixed by its kind (SLOTS below): a line
 * that names a slot its pool does not hold is refused, as is a rumor pool of fewer than five lines, a label pool of more
 * than one, a long dash, or a line not ending in its stop. `--check` writes nothing and exits 1 where the data file
 * differs from what the table makes.
 */
import { readFileSync, writeFileSync } from 'node:fs';

const OUT = 'src/data/rumors/rumorLines.js';
const args = process.argv.slice(2);
const check = args.includes('--check');
const tsv = args.find((a) => !a.startsWith('--')) || 'docs/chair/2026-12-14/twentieth/rumors-redesign/R1-rumor-lines.tsv';

/** The slots a pool may hold, by its pool's prefix (the longest prefix that matches wins). */
const SLOTS = Object.freeze({
  // an opened subject's pool, taken by a rumor of every kind by the same draw (RUMORS REDESIGN 1; T-1 point 3 (a))
  'tell.cold-tie': ['person', 'other'], 'tell.debt': ['person', 'other'],
  // the second step's two subjects (RUMORS REDESIGN 2; T-6 point 3 (a))
  'tell.trouble': ['power', 'trouble'], 'tell.cold-power': ['power', 'otherPower'],
  'true.secret': ['person'], 'true.crime': ['where'], 'true.want': ['good'], 'true.bond': ['person', 'other'],
  'half.crime': ['crime', 'house'], false: ['target'], heard: ['place', 'teller'], 'heard.none': ['teller'], teller: [],
  noun: [], kind: [], card: [],
  'so.true.secret': ['person'], 'so.half.secret': ['person', 'wrong'], 'so.true.crime': ['house'], 'so.half.crime': ['house', 'wrongHouse'],
  'so.true.trouble': ['power', 'trouble'], 'so.half.trouble': ['rightPower', 'power', 'trouble'], 'so.true.cold-tie': ['person', 'other'],
  'so.half.cold-tie': ['person', 'other', 'wrong'], 'so.true.cold-power': ['power', 'otherPower'], 'so.half.cold-power': ['power', 'rightPower', 'otherPower'],
  // what is so of a bad feeling told of two, by the kind of what lies between them (2026-12-25)
  'so.cold': ['person', 'other'], 'so.cold.half': ['person', 'other', 'wrong'], 'so.cold-powers': ['power', 'otherPower'], 'so.cold-powers.half': ['power', 'rightPower', 'otherPower'],
  'so.true.debt': ['person', 'other'], 'so.half.debt': ['person', 'other'], 'so.debt': ['person', 'other'], 'so.true.want': ['good'], 'so.true.bond': ['person', 'other'], 'so.false': ['target'],
  // the maker's line under a dead wrong rumor of a matter with a line of its own (RUMORS REDESIGN 2; T-6 point 3 (c))
  'so.false.debt': ['target'], 'so.false.cold-tie': ['target', 'other'],
  'so.false.trouble': ['trouble', 'power'], 'so.false.cold-power': ['power', 'otherPower'],
});
/** A label pool holds one line; every other pool five at the least. */
const ONE = (pool) => /^(noun|kind|card|so)\./.test(pool);
const slotsOf = (pool) => {
  const key = Object.keys(SLOTS).filter((k) => pool === k || pool.startsWith(`${k}.`)).sort((a, b) => b.length - a.length)[0];
  if (key === undefined) throw new Error(`${pool}: no pool of this kind`);
  return SLOTS[key];
};

const rows = readFileSync(tsv, 'utf8').split('\n').filter((l) => l.trim()).slice(1).map((l) => l.split('\t'));
/** @type {Record<string, Array<{ id: string, text: string, marks?: string[] }>>} */ const pools = {};
const problems = [];
for (const [pool, text, ...rest] of rows) {
  if (!pool || !text || rest.length > 1 || (rest.length === 1 && rest[0] !== 'dm-only')) { problems.push(`a row not of two cells, or of a third but dm-only: ${pool}`); continue; }
  const allowed = slotsOf(pool);
  for (const [, slot] of text.matchAll(/\{([^}]*)\}/g)) if (!allowed.includes(slot)) problems.push(`${pool}: "${text}" names {${slot}}, which the pool does not hold`);
  if (/[\u2013\u2014]/.test(text)) problems.push(`${pool}: "${text}" holds a long dash`);
  if (/^(tell|true|half|false|heard|so)\b/.test(pool) && !/[.!?]$/.test(text)) problems.push(`${pool}: "${text}" does not end in its stop`);
  (pools[pool] ||= []).push({ id: `RUM.${pool}.${(pools[pool]?.length ?? 0) + 1}`, text, ...(rest.length ? { marks: ['dm-only'] } : {}) });
}
for (const [pool, lines] of Object.entries(pools)) {
  if (ONE(pool) ? lines.length !== 1 : lines.length < 5) problems.push(`${pool}: ${lines.length} lines`);
}
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }

const body = `/**
 * data/rumors/rumorLines.js: THE TOWN'S OWN RUMORS' LINES (RUMORS 1, N-108 point 2). GENERATED by
 * \`node scripts/gen-rumor-lines.mjs ${tsv}\` from the table the chair and the owner read every line in; never edited by
 * hand. Filed by pool: a rumor's telling by its matter (\`tell.<matter>\`, an opened subject's pool, which a rumor of every
 * kind takes by the same draw), else by its kind and matter (\`true.<matter>\`, \`half.crime\`, \`false.<matter>\`); where it is heard
 * (\`heard\`, \`heard.none\`, \`teller.<house family>\`); the nouns a slot is filled with; and the maker's labels (\`kind.*\`,
 * \`card.*\`, \`so.*\`), shown on the maker's own page alone.
 *
 * Pure data, no logic. Read by \`domain/rumors/rumorWords.js\` alone.
 */

/** @template T @param {T} v @returns {T} */
function deepFreeze(v) {
  if (v && typeof v === 'object' && !Object.isFrozen(v)) { Object.freeze(v); for (const x of Object.values(v)) deepFreeze(x); }
  return v;
}

/** @type {Readonly<Record<string, ReadonlyArray<Readonly<{ id: string, text: string, marks?: ReadonlyArray<string> }>>>>} */
export const RUMOR_LINES = deepFreeze({
${Object.entries(pools).map(([pool, lines]) => `  ${JSON.stringify(pool)}: [\n${lines.map((l) => `    { id: ${JSON.stringify(l.id)}, text: ${JSON.stringify(l.text)}${l.marks ? `, marks: ${JSON.stringify(l.marks).replace(/,/g, ', ')}` : ''} },`).join('\n')}\n  ],`).join('\n')}
});
`;
if (check) {
  let held = '';
  try { held = readFileSync(OUT, 'utf8'); } catch { /* absent */ }
  if (held !== body) { console.error(`${OUT} differs from what ${tsv} makes`); process.exit(1); }
  console.log(`${OUT} is what ${tsv} makes`);
} else {
  writeFileSync(OUT, body);
  console.log(`${OUT}: ${Object.keys(pools).length} pools, ${Object.values(pools).reduce((a, l) => a + l.length, 0)} lines`);
}
