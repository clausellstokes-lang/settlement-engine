#!/usr/bin/env node
/**
 * ONE WORD FOR ONE THING (PLAIN MEASURE 2, unit 4; N-90 point 1 (f)). Over the census's rows of the app's own surfaces
 * (the two mixed surfaces, the files no import reaches and the developer's rows set apart), each THING the surface
 * names by several words: the words found, with their rows; the ONE proposed; and every row the choice would move,
 * by a sense filter (the row uses the word for that thing, not for another). One command from the repository's root,
 * after `census.mjs`:
 *
 *   OW_TREE=<short sha> node docs/chair/2026-12-13/nineteenth/plain-surface/one-word.mjs
 *
 * Writes `one-word.tsv` (thing, word, census id, surface, file, line, text: every row that would move) and
 * `one-word-counts.md`. THE SENSE FILTERS ARE HEURISTICS; the moves are read by hand in ONE-WORD.md.
 */
import fs from 'node:fs';
import path from 'node:path';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const TREE = process.env.OW_TREE || '(tree not named)';
const dash = (t) => String(t).replace(/\u2014/g, '{long-dash}').replace(/\u2013/g, '{en-dash}');
// An instruction sent to the AI model (it begins "You are the ...") is read by no person: not a row here.
const rows = JSON.parse(fs.readFileSync(path.join(HERE, 'census.json'), 'utf8'))
  .filter((r) => !/^(DATA|DOMAIN-DISPLAY|NOT-IN-APP|DEV)/.test(r.surface) && !['DEV', 'NOT-PRINTED'].includes(r.kind) && !/^You are (the|auditioning|a)\b/.test(r.text));

const TIERS = /\b(thorp|hamlet|village|city|metropolis|cities|villages|hamlets)\b/i;
/** [thing, the one proposed, [word, test of a row that uses the word FOR THIS THING]...] */
const THINGS = [
  ['a settlement (the place made)', 'settlement', [
    ['town / towns', (t) => /\btowns?\b/i.test(t) && !TIERS.test(t) && !/\btown (watch|hall|council|guard|crier|square|mayor|charter)\b/i.test(t)],
    ['place / places', (t) => /\b(this|that|each|every|your|a new|the) places?\b/i.test(t) && !/\bin place\b|\bplace (it|them|a|the|one)\b|\bto place\b/i.test(t)],
  ]],
  ['making one (the act)', 'forge', [
    ['generate / generated / generating', (t) => /\bgenerat(e|es|ed|ing)\b/i.test(t) && /\b(settlement|town|one|another|it|place|dossier)\b/i.test(t)],
    ['create / created / creating', (t) => /\bcreat(e|es|ed|ing)\b/i.test(t) && /\b(settlement|town|another|new one)\b/i.test(t) && !/\baccount|campaign|password|world\b/i.test(t)],
    ['make / made (a settlement)', (t) => /\b(make|makes|made)\b/i.test(t) && /\b(a|another|new|your) (settlement|town)\b/i.test(t)],
    ['roll (a settlement)', (t) => /\brolls?\b|\brolled\b/i.test(t) && /\b(settlement|town|another)\b/i.test(t) && !/\breroll/i.test(t)],
  ]],
  ['making one again (the act)', 'regenerate', [
    ['reroll / rerolls', (t) => /\brerolls?\b|\brerolled\b/i.test(t)],
    ['forge again / generate again', (t) => /\b(forge|generate) (it )?again\b/i.test(t)],
  ]],
  ['what makes it (the machinery)', 'none on a working surface (N-90 (c)); one word in the selling homes, the chair\'s L0', [
    ['generator', (t) => /\bgenerator\b/i.test(t)],
    ['engine', (t) => /\bengine\b/i.test(t)],
    ['simulator', (t) => /\bsimulator\b/i.test(t)],
    ['simulation', (t) => /\bsimulation\b/i.test(t)],
    ['pipeline', (t) => /\bpipeline\b/i.test(t)],
  ]],
  ['an institution (N-103: ruled)', 'institution', [
    ['house / houses', (t) => /\bhouses?\b/i.test(t) && !/\bhouses? of (worship|a faith|the faith|prayer)|\b(noble|criminal|great|ruling|merchant) houses?\b|\bin-house\b|\bhousehold/i.test(t)],
  ]],
  ['the person who runs the game', 'DM', [
    ['GM', (t) => /\bGM\b/.test(t)],
    ['dungeon master / game master', (t) => /\b(dungeon|game) master\b/i.test(t) && !/^You are\b|\bthis model\b/.test(t)],
  ]],
  ['a person of the town', 'NPC', [
    ['character / characters (a person)', (t) => /\bcharacters?\b/i.test(t) && !/characters remaining|character limit|-character|\d+\+? characters|\{·\} characters|six characters|password|^Character\b|Historical character|\bIN CHARACTER\b/i.test(t) && !/\b(pick|choose|a|the|its|settlement's|town's) character\b(?! (sheet|card))/i.test(t)],
    ['figure / figures (a person)', (t) => /\b(key|public|notable|named) figures?\b/i.test(t)],
  ]],
];

const words = (re) => rows.filter((r) => re.test(r.text)).length;
const out = ['thing\tword\tid\tsurface\tfile\tline\ttext'];
const md = ['# One word for one thing: counts (by rule)', '', `Tree: ${TREE}. Rows of the app's own surfaces read: ${rows.length}.`, '',
  '| thing | the one proposed | the one\'s own rows | word that would move | rows it would move | surfaces (most first) |', '|---|---|---|---|---|---|'];
const own = {
  settlement: /\bsettlements?\b/i, forge: /\bforg(e|es|ed|ing)\b/i, regenerate: /\bregenerat(e|es|ed|ing)\b/i,
  institution: /\binstitutions?\b/i, DM: /\bDMs?\b/, NPC: /\bNPCs?\b/,
};
for (const [thing, one, list] of THINGS) {
  const key = Object.keys(own).find((k) => one === k);
  const ownRows = key ? words(own[key]) : 0;
  for (const [word, test] of list) {
    const hit = rows.filter((r) => test(r.text));
    const bys = {};
    for (const r of hit) { const s = r.surface.split('(')[0]; bys[s] = (bys[s] || 0) + 1; out.push([thing, word, r.id, s, r.file, r.line, dash(r.text).replace(/\t/g, ' ')].join('\t')); }
    md.push(`| ${thing} | ${one} | ${key ? ownRows : '{long-dash}'} | ${word} | ${hit.length} | ${Object.entries(bys).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([s, n]) => `${s} ${n}`).join(', ')} |`);
  }
}
fs.writeFileSync(path.join(HERE, 'one-word.tsv'), out.join('\n') + '\n');
fs.writeFileSync(path.join(HERE, 'one-word-counts.md'), md.join('\n') + '\n');
console.log(`one-word: ${out.length - 1} rows would move`);
