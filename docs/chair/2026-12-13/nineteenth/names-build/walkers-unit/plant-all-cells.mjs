// A measure, never committed: write every NEW and RULED cell of the rows' table into the door's table of a scratch tree.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const root = process.argv[2];
const { HOUSE_NAME_CELLS, CELL_CULTURES } = await import(pathToFileURL(join(root, 'tests/domain/display/houseNameCells.data.js')).href);
const q = (s) => `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
const rows = [];
for (const [stored, cells] of Object.entries(HOUSE_NAME_CELLS)) {
  const parts = CELL_CULTURES.filter((c) => cells[c] && (cells[c].kind === 'NEW' || cells[c].kind === 'RULED')).map((c) => `${c}: ${q(cells[c].name)}`);
  if (parts.length) rows.push(`  ${q(stored)}: Object.freeze({ ${parts.join(', ')} }),`);
}
const p = join(root, 'src/data/houseNamesByCulture.js');
const s = readFileSync(p, 'utf8');
const head = s.slice(0, s.indexOf('export const HOUSE_NAMES_BY_CULTURE'));
writeFileSync(p, `${head}export const HOUSE_NAMES_BY_CULTURE = Object.freeze({\n${rows.join('\n')}\n});\n`);
console.log(`${rows.length} rows written`);
