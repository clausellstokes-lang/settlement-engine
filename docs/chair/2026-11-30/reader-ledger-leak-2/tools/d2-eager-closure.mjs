#!/usr/bin/env node
/**
 * READER LEDGER-LEAK 2, probe d2-eager-closure: WHICH OF THE CURE's FILES ARE IN THE EAGER
 * (first-paint) STATIC IMPORT CLOSURE OF THE APP, by a walk of static imports from the entry.
 *
 *   node d2-eager-closure.mjs <tree> [<tree> ...]
 *
 * A static `import … from './x'` / `export … from './x'` is followed; `import('./x')` and
 * `lazy(() => import(…))` are NOT (they are another chunk). By reading only: the bundler's own
 * chunking (manual chunks, shared-chunk hoisting) can differ; the settling run is the build's
 * own chunk map (`npm run build` and the visualizer), which the chair's whole check runs.
 * For each file of the cure: in the eager closure or not, and who imports it statically.
 */
import { readFileSync, existsSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

const FILES = ['src/domain/servedEditRecords.js', 'src/domain/criminalIncome.js', 'src/kernel/prng.js', 'src/domain/crisis/crisisCast.js', 'src/domain/dossier/powerSupport.js', 'src/domain/display/veilWithheld.js', 'src/domain/display/galleryVeil.js', 'src/domain/display/publicSafe.js', 'src/domain/criminalIncome.js', 'src/domain/userEdits.js', 'src/lib/importScrub.js', 'src/lib/gallery.js', 'src/hooks/useGalleryShareControls.js', 'src/components/ShareToGallery.jsx', 'src/data/institutionalCatalog.js', 'src/domain/content/customContentSemanticAuthority.js'];
const res = (from, spec) => {
  if (!spec.startsWith('.')) return null;
  const base = resolve(dirname(from), spec);
  for (const c of [base, `${base}.js`, `${base}.jsx`, `${base}.mjs`, join(base, 'index.js'), join(base, 'index.jsx')]) if (existsSync(c) && statSync(c).isFile()) return c;
  return null;
};
for (const root of process.argv.slice(2)) {
  const entry = ['src/main.jsx', 'src/index.jsx', 'src/main.js'].map(p => join(root, p)).find(existsSync);
  const seen = new Map(); const queue = [entry]; seen.set(entry, null);
  const importers = new Map();
  while (queue.length) {
    const f = queue.shift();
    let src; try { src = readFileSync(f, 'utf8'); } catch { continue; }
    const noComments = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
    const statics = [...noComments.matchAll(/(?:^|\n)\s*(?:import|export)\s+(?:[^'"()]*?\s+from\s+)?['"]([^'"]+)['"]/g)].map(m => m[1]);
    for (const spec of statics) {
      const t = res(f, spec); if (!t) continue;
      if (!importers.has(t)) importers.set(t, new Set()); importers.get(t).add(f);
      if (!seen.has(t)) { seen.set(t, f); queue.push(t); }
    }
  }
  let bytes = 0; for (const f of seen.keys()) { try { bytes += statSync(f).size; } catch { /* */ } }
  console.log(`\n${root}: entry ${entry.replace(root + '/', '')}; ${seen.size} files in the eager static closure, ${bytes} source bytes`);
  for (const rel of FILES) {
    const abs = join(root, rel);
    if (!existsSync(abs)) { console.log(`   ${rel.padEnd(58)} (not in this tree)`); continue; }
    const inC = seen.has(abs);
    const who = [...(importers.get(abs) || [])].map(x => x.replace(root + '/', '')).slice(0, 4);
    console.log(`   ${rel.padEnd(58)} ${inC ? 'EAGER' : 'lazy '}  ${String(statSync(abs).size).padStart(7)} B  ${inC ? 'imported statically by: ' + who.join(', ') : ''}`);
  }
}
