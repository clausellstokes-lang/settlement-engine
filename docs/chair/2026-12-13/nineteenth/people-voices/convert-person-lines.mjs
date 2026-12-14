#!/usr/bin/env node
/**
 * convert-person-lines.mjs: PEOPLE VOICES 1's lines, from the table `P1-person-lines.tsv` beside this file (and PEOPLE
 * VOICES 2's, from the tables beside its STATE, `../people-voices-2/`) into
 * `src/data/voices/saidLines.js` (the lines' home after the first load), in the generator's own record form. Every line
 * is a said line of the card's own person (`speaker: ['own-person']`); its slots are read from its texts; each version's
 * nouns are declared by the generator's own reader (`scripts/gen-voices-lines.mjs :: nounDeclarationOf`), which stops on a
 * registered thing it cannot answer. The block between the marker and the file's end is written whole each run, so the
 * run is idempotent. Run from the repository's root: `node docs/chair/2026-12-13/nineteenth/people-voices/convert-person-lines.mjs`.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { nounDeclarationOf, TEMPERS } from '../../../../../scripts/gen-voices-lines.mjs';

// PEOPLE VOICES 2: its tables beside its STATE are read after this lane's own, into the same block
const TSVS = [new URL('./P1-person-lines.tsv', import.meta.url), new URL('../people-voices-2/P2-place-lines.tsv', import.meta.url), new URL('../people-voices-2/P2-hearth-lines.tsv', import.meta.url),
  // RUMORS 1 (unit 4): the whisper's lines, beside its STATE
  new URL('../rumors/R2-whisper-lines.tsv', import.meta.url)];
const OUT = 'src/data/voices/saidLines.js';
const MARK = '  // PEOPLE VOICES 1: THE GROUNDS OF A PERSON\'S CARD (`docs/chair/2026-12-13/nineteenth/people-voices/P1-person-lines.tsv`)';
const q = (s) => `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
const arr = (a) => `[${a.map(q).join(', ')}]`;

const rows = TSVS.flatMap((tsv) => readFileSync(tsv, 'utf8').split('\n').filter((l) => l.trim()).slice(1).map((l) => l.split('\t')));
/** @type {Map<string, string[]>} */ const pools = new Map();
const ids = new Set();
/** @type {string[]} */ const errors = [];
for (const [id, pool, ...cells] of rows) {
  // a sixth cell, where a table has it: the atoms every version of the line needs besides its nouns' (`; `-separated)
  const texts = cells.slice(0, 4);
  const own = (cells[4] || '').split(';').map((x) => x.trim()).filter(Boolean);
  if (texts.length !== 4 || texts.some((t) => !t || !t.trim())) throw new Error(`${id}: four versions wanted`);
  if (ids.has(id)) throw new Error(`${id}: twice`);
  ids.add(id);
  const slots = [...new Set(texts.flatMap((t) => [...t.matchAll(/\{(\w+)\}/g)].map((m) => m[1])))];
  const versions = TEMPERS.map((temper, i) => {
    const text = texts[i].trim();
    let decl = { needs: [], excludes: [] };
    try { decl = nounDeclarationOf(text.replace(/\{\w+\}/g, 'someone'), `${id} ${temper}`); } catch (e) { errors.push(e.message.replace(/^gen-voices-lines: /, '')); }
    const needs = [...own, ...decl.needs.filter((x) => !own.includes(x))];
    const { excludes } = decl;
    return `        ${temper}: { text: ${q(text)}${needs.length ? `, needs: ${arr(needs)}` : ''}${excludes.length ? `, excludes: ${arr(excludes)}` : ''} },`;
  });
  const entry = `    { id: ${q(id)}, speaker: ['own-person'],${slots.length ? ` slots: ${arr(slots)},` : ''}\n      versions: {\n${versions.join('\n')}\n      } },`;
  if (!pools.has(pool)) pools.set(pool, []);
  pools.get(pool).push(entry);
}
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
for (const [pool, lines] of pools) if (lines.length < 5) throw new Error(`${pool}: ${lines.length} lines, five wanted`);
let src = readFileSync(OUT, 'utf8');
const at = src.indexOf(MARK);
const end = src.lastIndexOf('});');
const head = at >= 0 ? src.slice(0, at) : src.slice(0, end);
const block = `${MARK}\n${[...pools].map(([pool, lines]) => `  ${q(pool)}: [\n${lines.join('\n')}\n  ],`).join('\n')}\n`;
writeFileSync(OUT, `${head}${block}${src.slice(end)}`);
console.log(JSON.stringify({ pools: pools.size, lines: rows.length }));
