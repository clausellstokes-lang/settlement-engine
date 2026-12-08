// ENGINE CHECK 5: two build directories, file by file (relative path and sha256).
// Prints the counts and every difference; exit 0 only when the two are byte-equal.
//   node compare-dist.mjs <distA> <distB>
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

function listing(root) {
  const out = new Map();
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else out.set(relative(root, full), createHash('sha256').update(readFileSync(full)).digest('hex'));
    }
  };
  walk(root);
  return out;
}

const [a, b] = process.argv.slice(2);
const A = listing(a);
const B = listing(b);
const diffs = [];
for (const [path, hash] of A) if (!B.has(path)) diffs.push(`only in A: ${path}`); else if (B.get(path) !== hash) diffs.push(`differs: ${path}`);
for (const path of B.keys()) if (!A.has(path)) diffs.push(`only in B: ${path}`);
console.log(`A ${A.size} files, B ${B.size} files, ${diffs.length} differences`);
for (const line of diffs.slice(0, 40)) console.log(line);
process.exit(diffs.length === 0 ? 0 : 1);
