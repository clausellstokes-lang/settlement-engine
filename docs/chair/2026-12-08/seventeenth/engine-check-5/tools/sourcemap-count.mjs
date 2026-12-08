// ENGINE CHECK 5: the modules of one folder as a build's source maps name them (the first reader's
// method), to lay beside the scan's count by rendered module.
//   node sourcemap-count.mjs <dist built with --sourcemap> [prefix, default src/generators/]
// Prints: maps read; unique sources under the prefix; (source, map) pairs; each source with its maps.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const [dist, prefix = 'src/generators/'] = process.argv.slice(2);
const assets = join(dist, 'assets');
const maps = readdirSync(assets).filter((f) => f.endsWith('.map'));
const where = new Map();
let pairs = 0;
for (const file of maps) {
  const { sources = [] } = JSON.parse(readFileSync(join(assets, file), 'utf8'));
  for (const raw of new Set(sources)) {
    const at = raw.indexOf('src/');
    const rel = raw.includes('node_modules/') ? raw.slice(raw.indexOf('node_modules/')) : at === -1 ? raw : raw.slice(at);
    if (!rel.startsWith(prefix)) continue;
    pairs += 1;
    if (!where.has(rel)) where.set(rel, []);
    where.get(rel).push(file);
  }
}
console.log(`maps ${maps.length}; under ${prefix}: unique sources ${where.size}, (source, map) pairs ${pairs}`);
for (const [rel, files] of [...where].sort()) console.log(`${rel}\t${files.join(' ')}`);
