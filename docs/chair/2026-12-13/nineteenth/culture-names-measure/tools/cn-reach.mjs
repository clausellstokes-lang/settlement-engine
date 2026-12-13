#!/usr/bin/env node
/**
 * cn-reach.mjs (CULTURE NAMES MEASURE 1; a measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-13/nineteenth/culture-names-measure/tools/cn-reach.mjs [--lines]
 *
 * Question (4) (a): every source file that calls the label seam (`institutionDisplayName`, `institutionHouseLabel`,
 * `houseLabelsInText`), with its call count and the record it has in hand. A file is read as HOLDS THE RECORD where the
 * calling module names a settlement record in scope (a `settlement`, `record`, `s` or `town` binding read for
 * `.config`, `.institutions`, `.culturalIdentity` or passed whole), as GENERATOR where it writes a stored sentence at
 * birth, and as NO RECORD SEEN otherwise; the measure's report reads each NO RECORD SEEN file by hand and rules it CAN
 * BE HANDED IT or CANNOT. Prints markdown; with --lines, every call line.
 */
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../../..');
const withLines = process.argv.includes('--lines');
const files = execFileSync('git', ['grep', '-lE', 'institutionDisplayName|institutionHouseLabel|houseLabelsInText', '--', 'src'], { cwd: ROOT, encoding: 'utf8' })
  .trim().split('\n').filter((f) => f && f !== 'src/domain/display/institutionDisplayName.js');
const CALL = /\b(institutionDisplayName|institutionHouseLabel|houseLabelsInText)\s*\(/g;
const RECORD = /\b(settlement|record|town|dossier)\b\s*(\?\.|\.)\s*(config|institutions|culturalIdentity|tier|npcs|name)\b|\(\s*\{?\s*(settlement|record)\b|\bsettlement\s*[,)=]|useSettlement|useStore\(\s*\w+\s*=>\s*\w+\.(settlement|currentSettlement)/;
const rows = [];
for (const f of files) {
  const text = readFileSync(resolve(ROOT, f), 'utf8');
  const calls = [];
  text.split('\n').forEach((line, i) => { CALL.lastIndex = 0; let m; while ((m = CALL.exec(line))) calls.push({ line: i + 1, fn: m[1], text: line.trim().slice(0, 150) }); });
  const kind = f.startsWith('src/generators/') || f.startsWith('src/data/') ? 'GENERATOR OR DATA' : RECORD.test(text) ? 'HOLDS THE RECORD' : 'NO RECORD SEEN';
  rows.push({ f, kind, calls });
}
const by = {};
for (const r of rows) by[r.kind] = (by[r.kind] || 0) + 1;
console.log(`# cn-reach: ${rows.length} files call the seam, ${rows.reduce((n, r) => n + r.calls.length, 0)} call sites; ${JSON.stringify(by)}`);
console.log('', '| file | calls | first read |', '|---|---|---|');
for (const r of rows.sort((a, b) => a.kind.localeCompare(b.kind) || a.f.localeCompare(b.f))) console.log(`| \`${r.f.replace(/^src\//, '')}\` | ${r.calls.length} | ${r.kind} |`);
if (withLines) for (const r of rows) for (const c of r.calls) console.log(`${r.f}:${c.line} ${c.fn}: ${c.text}`);
