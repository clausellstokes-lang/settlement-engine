// ENGINE CHECK 5, guarantee 3: a wrapper config that builds a tree with ITS OWN vite.config.js,
// unchanged, plus one observer plugin (in the main build and in every worker build) that writes
// each bundle's module graph and each chunk's rendered modules to SCAN_OUT. The observer only reads;
// that the build's output is the tree's own is checked byte for byte against a plain build
// (tools/compare-dist.mjs).
//
// Run from the tree's root, with the native loader (Node imports the tree's config as it is):
//   SCAN_OUT=<dir>/graphs [VITE_ENGINE_REMOTE=true] npx vite build \
//     --config <this file> --configLoader native --outDir <dir>/dist --emptyOutDir
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const TREE = resolve(process.env.SCAN_TREE || process.cwd());
const OUT = resolve(process.env.SCAN_OUT || 'scan-graphs');
mkdirSync(OUT, { recursive: true });
const base = (await import(pathToFileURL(join(TREE, 'vite.config.js')).href)).default;

let serial = 0;
function observer(kind) {
  return {
    name: 'engine-check-5-observer',
    generateBundle(_options, bundle) {
      const chunks = [];
      for (const [fileName, item] of Object.entries(bundle)) {
        if (item.type !== 'chunk') continue;
        chunks.push({
          fileName,
          isEntry: item.isEntry,
          isDynamicEntry: item.isDynamicEntry,
          facadeModuleId: item.facadeModuleId,
          // every module rollup assigned to the chunk, with the length of the code it rendered
          modules: Object.fromEntries(Object.entries(item.modules).map(([id, m]) => [id, m.renderedLength])),
        });
      }
      const graph = {};
      for (const id of this.getModuleIds()) {
        const info = this.getModuleInfo(id);
        if (!info) continue;
        graph[id] = {
          included: info.isIncluded,
          external: info.isExternal,
          entry: info.isEntry,
          imports: info.importedIds,
          dynamicImports: info.dynamicallyImportedIds,
        };
      }
      serial += 1;
      writeFileSync(join(OUT, `bundle-${kind}-${String(serial).padStart(2, '0')}.json`), JSON.stringify({ kind, chunks, graph }));
    },
  };
}

export default {
  ...base,
  plugins: [...base.plugins, observer('main')],
  worker: { ...base.worker, plugins: () => [...base.worker.plugins(), observer('worker')] },
};
