#!/bin/sh
# mkwrap.sh <tree> <dump.json> > wrapper.config.mjs : the tree's own vite config plus one plugin that dumps the emitted graph
TREE=$1; OUT=$2
cat <<JS
import base from '$TREE/vite.config.js';
import { writeFileSync } from 'node:fs';
const ROOT = '$TREE';
const rel = (id) => String(id).replace(ROOT, '').replace(/\\?.*$/, '');
const dump = {
  name: 'reader-124b-dump', apply: 'build', enforce: 'post',
  generateBundle(_o, bundle) {
    const chunks = [];
    for (const [file, c] of Object.entries(bundle)) if (c.type === 'chunk') chunks.push({ file, name: c.name, isEntry: c.isEntry, isDynamicEntry: c.isDynamicEntry, imports: c.imports, dynamicImports: c.dynamicImports, modules: Object.keys(c.modules).map(rel) });
    const info = (suffix) => { const id = [...this.getModuleIds()].find((x) => rel(x) === suffix); if (!id) return null; const m = this.getModuleInfo(id); return { importers: m.importers.map(rel), dynamicImporters: m.dynamicImporters.map(rel) }; };
    writeFileSync('$OUT', JSON.stringify({ chunks, formVerdicts: info('/src/domain/seat/formVerdicts.js'), formPatterns: info('/src/domain/seat/formPatterns.js'), cultureOfficeTitles: info('/src/data/cultureOfficeTitles.js') }));
  },
};
const cfg = typeof base === 'function' ? await base({ command: 'build', mode: 'production' }) : base;
export default { ...cfg, plugins: [...(cfg.plugins || []), dump] };
JS
