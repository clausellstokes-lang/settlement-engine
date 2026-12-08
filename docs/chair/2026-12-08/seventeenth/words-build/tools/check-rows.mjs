// WORDS-BUILD A: for each row of rows-A.tsv, prints whether its "old" fragment still stands in its file.
// Run from the repository root:  node docs/chair/2026-12-08/seventeenth/words-build/tools/check-rows.mjs
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const rows = readFileSync(join(here, 'rows-A.tsv'), 'utf8').split('\n').filter((l) => l && !l.startsWith('#'));
for (const line of rows) {
  const [ruling, row, file, rawOld, mark] = line.split('\t');
  const old = rawOld.replace(/\\n/g, '\n');
  let n = '-';
  if (!old.startsWith('(new)') && existsSync(file)) {
    const text = readFileSync(file, 'utf8');
    n = text.split(old).length - 1;
  } else if (!existsSync(file)) n = 'NOFILE';
  console.log([ruling, row, file, `old×${n}`, mark].join('\t'));
}
