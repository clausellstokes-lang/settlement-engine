#!/usr/bin/env node
/**
 * THE UNSURE ROWS, MARKED (PLAIN MEASURE 2, unit 3). Every row the census classes UNSURE on the app's own surfaces (the
 * two mixed surfaces and the files no import reaches set apart) is marked APP or TOWN, so that the builder of the app's
 * surfaces reads no row twice. One command from the repository's root, after `census.mjs` and `town-words.mjs`:
 *
 *   UM_TREE=<short sha> node docs/chair/2026-12-13/nineteenth/plain-surface/unsure-marks.mjs [--lines <town-words out>]
 *
 * THE RULES, in order; the first that meets a row marks it, and its name is written beside the mark:
 *   T1 PRINTED      TOWN: the row's text is printed as a town's content in one of the 525 towns `town-words.mjs` read
 *                   (exactly, or standing inside a printed line by its longest plain part of twelve letters or more).
 *   T2 TOWN-FILE    TOWN: the file writes the town's own voice (its people, its wanderers, its prose), named by hand
 *                   in TOWN_FILES with what it writes.
 *   A1 COPY-KEY     APP: a key of the app's copy files (`en.*`, a copy module), which the town never reads.
 *   A2 SERVER       APP: the server's own files (`supabase/functions`): its replies and its e-mails.
 *   A3 APP-FILE     APP: a file named by hand in APP_FILES. None is named on this tree: A4 covers every file that
 *                   would be.
 *   A4 SURFACE      APP: a row on a surface where no town's prose prints (every surface but the dossier, the exports
 *                   and the tabled map): the app's own pages, its account, its admin, its toasts, its library.
 *   H  HAND         a row read alone, in HAND (by census id), where its file holds both voices.
 *   A5 READ-BY-FILE APP: every other row of the dossier, the exports and the map: its file's rows were read by their
 *                   first line and their file (a dialog, an editor, a preview, a panel's notice, an export's section
 *                   head), and no town's voice was found in them. Named apart so a builder can sample it.
 * A row none of these meets stays UNSURE; the count left, by file, is the unit's close figure.
 * Writes `unsure-marks.tsv` (census id, surface, mark, rule, file, line, text) and `unsure-marks.md` (the counts).
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const argv = process.argv.slice(2);
const LINES = argv.includes('--lines') ? path.resolve(argv[argv.indexOf('--lines') + 1]) : path.join(os.tmpdir(), 'town-words-lines');
const TREE = process.env.UM_TREE || '(tree not named)';
const MIXED = /^(DATA|DOMAIN-DISPLAY|NOT-IN-APP)/;
/** The surfaces where a town's own prose can print beside the app's words. */
const TOWN_SURFACES = /^(DOSSIER|EXPORTS|REALM-MAP)/;
const norm = (s) => s.replace(/\{long-dash\}/g, '\u2014').replace(/\{en-dash\}/g, '\u2013').replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim().toLowerCase();
const dash = (t) => String(t).replace(/\u2014/g, '{long-dash}').replace(/\u2013/g, '{en-dash}');

/** Files that write the town's own voice inside an app surface: [path, what it writes]. */
export const TOWN_FILES = [
  ['src/components/map/heraldWanderers.js', 'the wanderers\' own lines (the realm, tabled)'],
  ['src/components/map/heraldRegister.js', 'the realm\'s register of powers in the field (tabled)'],
  ['src/components/map/RoadScenePanel.jsx', 'what stirs on a road (tabled)'],
  ['src/components/map/LiveWarStatus.jsx', 'a war\'s state in words (tabled)'],
  ['src/components/map/WarResolveSection.jsx', 'a war\'s reading (tabled)'],
  ['src/components/map/RealmComparisons.jsx', 'the realm\'s powers compared (tabled)'],
  ['src/components/map/WorldPulseData.js', 'a trouble\'s state (tabled)'],
  ['src/components/new/dailyLifeLogic.js', 'the daily life prose'],
  ['src/components/new/tabHelpers.js', 'a town\'s food and trade state as a sentence'],
  ['src/components/new/tabs/SteadingsSection.jsx', 'the steadings near a town'],
  ['src/components/new/tabs/TraditionsTab.jsx', 'a built tradition sentence'],
  ['src/components/settlementDetail/CharterRoadCard.jsx', 'a road\'s run in words'],
  ['src/pdf/lib/headlines.js', 'the export\'s headlines of the town'],
  ['src/pdf/sections/FaithWar.jsx', 'the export\'s faith and war readings'],
  ['src/pdf/sections/IdentityDailyLife.jsx', 'the export\'s daily life prose'],
  ['src/pdf/sections/Overview.jsx', 'the export\'s overview prose'],
];
/** Files that are the app's own working surface: [path or prefix, what it is]. */
export const APP_FILES = [];
/** Rows read alone: census id -> [mark, why]. */
export const HAND = new Map([
  ...[798, 799, 800, 801, 802, 803, 804, 805].map((id) => [id, ['TOWN', 'a tie between two powers, in words (SettlementDetail)']]),
  ...[812, 817, 820, 825].map((id) => [id, ['APP', 'a notice or an action of the detail page']]),
  [5604, ['APP', 'the Economics tab explains its own figure, and names the machinery ("a drift on top of the founding trade profile")']],
  [5624, ['DEV', 'a CSS gradient, not a sentence']],
  ...[5630, 5635, 5659, 5662, 46414].map((id) => [id, ['APP', 'a label of the Economics tab or its export']]),
  ...[5655, 5656, 5657, 5676, 5677, 5679, 5680, 5681, 5683, 5694].map((id) => [id, ['TOWN', 'the town\'s trade and food state in words']]),
  ...[6026, 6029, 6030, 6039, 6041, 6042, 6049, 6050, 6051, 6052, 6061, 6069, 6070, 6074, 6075, 6084].map((id) => [id, ['TOWN', 'the town\'s war state in words']]),
  ...[6076, 6085].map((id) => [id, ['APP', 'a section label of the War tab']]),
  [7224, ['TOWN', 'a faith reading']],
  [7234, ['APP', 'the Faith section explains its own machinery']],
  [7236, ['APP', 'selling a feature inside the dossier']],
  ...[7618, 7619, 7620, 7624, 7625, 7626, 7627, 7628, 7629, 7630, 7631, 7632, 7633, 7634, 7635, 7636].map((id) => [id, ['TOWN', 'a faith reading (7633 and 7634 carry a multiplier mark, ×N)']]),
  ...[46454, 46455, 46457, 46458, 46459, 46460].map((id) => [id, ['TOWN', 'the export\'s farmland and crisis readings']]),
]);

const rows = JSON.parse(fs.readFileSync(path.join(HERE, 'census.json'), 'utf8'))
  .filter((r) => r.kind === 'UNSURE' && !MIXED.test(r.surface));

const town = new Set();
for (const f of fs.readdirSync(LINES).filter((x) => /^lines-\d+\.jsonl$/.test(x))) {
  for (const raw of fs.readFileSync(path.join(LINES, f), 'utf8').split('\n')) {
    if (!raw.trim()) continue;
    for (const [, t] of JSON.parse(raw).lines || []) if (!t.startsWith('!ERROR')) town.add(norm(t));
  }
}
const big = '\n' + [...town].join('\n') + '\n';
const printed = (text) => {
  const t = norm(text);
  if (town.has(t)) return true;
  const parts = t.split(/\{·\}|\{\w+\}/).map((x) => x.trim()).filter((x) => x.replace(/[^a-z]/g, '').length >= 12).sort((a, b) => b.length - a.length);
  return parts.length > 0 && big.includes(parts[0]);
};
const inList = (list, file) => list.find(([p]) => file === p || (p.endsWith('/') && file.startsWith(p)));

const out = ['id\tsurface\tmark\trule\tfile\tline\ttext'];
const tally = new Map();
const left = new Map();
for (const r of rows) {
  let mark = 'UNSURE'; let rule = '';
  if (printed(r.text)) { mark = 'TOWN'; rule = 'T1 PRINTED'; }
  else if (inList(TOWN_FILES, r.file)) { mark = 'TOWN'; rule = 'T2 TOWN-FILE'; }
  else if (/^en\./.test(r.key) || /^src\/copy\//.test(r.file)) { mark = 'APP'; rule = 'A1 COPY-KEY'; }
  else if (/^supabase\/functions\//.test(r.file)) { mark = 'APP'; rule = 'A2 SERVER'; }
  else if (inList(APP_FILES, r.file)) { mark = 'APP'; rule = 'A3 APP-FILE'; }
  else if (!TOWN_SURFACES.test(r.surface)) { mark = 'APP'; rule = 'A4 SURFACE'; }
  else if (HAND.has(r.id)) { [mark] = HAND.get(r.id); rule = 'H HAND'; }
  else { mark = 'APP'; rule = 'A5 READ-BY-FILE'; }
  const surf = r.surface.split('(')[0];
  tally.set(`${surf}\t${mark}\t${rule}`, (tally.get(`${surf}\t${mark}\t${rule}`) || 0) + 1);
  if (mark === 'UNSURE') left.set(r.file, (left.get(r.file) || 0) + 1);
  out.push([r.id, surf, mark, rule, r.file, r.line, dash(r.text).replace(/\t/g, ' ')].join('\t'));
}
fs.writeFileSync(path.join(HERE, 'unsure-marks.tsv'), out.join('\n') + '\n');

const md = ['# The unsure rows, marked (by rule and by hand)', '',
  `Tree: ${TREE}. UNSURE rows on the app's own surfaces: ${rows.length}. Rules in \`unsure-marks.mjs\`'s head.`, '',
  '| surface | mark | rule | rows |', '|---|---|---|---|'];
for (const [k, n] of [...tally].sort()) md.push(`| ${k.split('\t').join(' | ')} | ${n} |`);
const sum = (m) => [...tally].filter(([k]) => k.split('\t')[1] === m).reduce((a, [, n]) => a + n, 0);
md.push(`| ALL | APP ${sum('APP')} | TOWN ${sum('TOWN')}; DEV ${sum('DEV')} | UNSURE ${sum('UNSURE')} |`, '', '## Left UNSURE, by file', '', '| file | rows |', '|---|---|');
for (const [f, n] of [...left].sort((a, b) => b[1] - a[1])) md.push(`| ${f} | ${n} |`);
if (!left.size) md.push('| none | 0 |');
md.push('', '## The files named by hand', '', '| file | mark | what it is |', '|---|---|---|');
for (const [p, why] of TOWN_FILES) md.push(`| ${p} | TOWN | ${why} |`);
for (const [p, why] of APP_FILES) md.push(`| ${p} | APP | ${why} |`);
md.push('', '## The rows read alone', '', '| census id | mark | why |', '|---|---|---|');
for (const [id, [m, why]] of HAND) md.push(`| ${id} | ${m} | ${why} |`);
fs.writeFileSync(path.join(HERE, 'unsure-marks.md'), dash(md.join('\n')) + '\n');
console.log(`unsure-marks: ${rows.length} rows; APP ${sum('APP')}; TOWN ${sum('TOWN')}; DEV ${sum('DEV')}; UNSURE ${sum('UNSURE')}`);
