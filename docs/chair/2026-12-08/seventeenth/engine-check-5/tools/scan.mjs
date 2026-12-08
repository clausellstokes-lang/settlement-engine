// ENGINE CHECK 5, guarantee 3: the flagged build's module list, read against the generator.
//
// Inputs are the graphs tools/scan.config.mjs writes: for a tree, one build with the switch on
// (FLAGGED) and one with it off (UNFLAGGED); for the merged tree and for the base tree.
//
// HOW A GENERATOR MODULE IS TOLD FROM A HELPER (by the build's own graph, not by name):
//   GEN_ENTRY   the generator's four doors into the client: the seam (src/lib/localEngine.js), the
//               re-derivation entry (src/lib/localPipeline.js), the pipeline entry
//               (src/generators/generateSettlementPipeline.js) and the generation worker
//               (src/workers/generation.worker.js). A flagged build swaps the first three for the
//               absent twin and so never emits the fourth.
//   GEN_SIDE    every module reachable from GEN_ENTRY in the UNFLAGGED build (static and dynamic
//               imports, every bundle, workers included): the generator and everything it uses.
//   GEN_ONLY    GEN_SIDE minus every module the FLAGGED build renders code for (renderedLength > 0):
//               the modules whose code the client carries only for generation. THIS is a generator
//               module. (Rollup may still list one in a chunk with 0 rendered bytes: no code ships.)
//   HELPER      a GEN_SIDE module whose code the flagged build renders: reached from client code that
//               is not generation (a reader, the edit layer, the world pulse), so it ships.
//   GEN_PROPER  GEN_ENTRY plus the step registry (src/generators/pipeline.js), the generation core
//               (src/workers/generationRequest.js) and the service entry (src/engine/serviceEntry.js):
//               listed in a flagged chunk at all, it is a finding whatever reaches it.
// A change cannot launder a generator module into a helper: GEN_ONLY is taken on the BASE tree
// (before the changes read), and every module that was GEN_ONLY there and is rendered or included
// by the merged tree's flagged build is reported with the importers that now reach it.
//
//   node scan.mjs --tree <merged> --flagged <g> --unflagged <g> --base-tree <base> \
//     --base-flagged <g> --base-unflagged <g> --changed <list> --out <dir>
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const args = Object.fromEntries(process.argv.slice(2).reduce((acc, v, i, a) => (v.startsWith('--') ? [...acc, [v.slice(2), a[i + 1]]] : acc), []));
for (const need of ['tree', 'flagged', 'unflagged', 'base-tree', 'base-flagged', 'base-unflagged', 'changed', 'out']) {
  if (!args[need]) throw new Error(`missing --${need}`);
}
const OUT = resolve(args.out);
mkdirSync(OUT, { recursive: true });

const GEN_ENTRY = ['src/lib/localEngine.js', 'src/lib/localPipeline.js', 'src/generators/generateSettlementPipeline.js', 'src/workers/generation.worker.js'];
const GEN_PROPER = new Set([...GEN_ENTRY, 'src/generators/pipeline.js', 'src/workers/generationRequest.js', 'src/engine/serviceEntry.js']);

/** a module id as a repository path ('src/x.js'); virtual and package ids kept recognisable */
function relOf(root, id) {
  let s = id.split('?')[0];
  if (s.startsWith('\0')) return `virtual:${s.slice(1)}`;
  const r = resolve(root) + '/';
  if (s.startsWith(r)) s = s.slice(r.length);
  const nm = s.lastIndexOf('node_modules/');
  if (nm !== -1) s = s.slice(nm);
  return s;
}

function load(root, dir) {
  const bundles = readdirSync(dir).filter((f) => /^bundle-.*\.json$/.test(f)).sort()
    .map((f) => ({ file: f, ...JSON.parse(readFileSync(join(dir, f), 'utf8')) }));
  const rendered = new Map(); // rel -> [{ bundle, chunk, len }] with len > 0
  const listed = new Map(); // rel -> [{ bundle, chunk, len }] every chunk module, len 0 included
  const included = new Set();
  const edges = new Map(); // rel -> Set(rel), static and dynamic, included modules only when asked
  const allEdges = new Map();
  for (const b of bundles) {
    for (const c of b.chunks) {
      for (const [id, len] of Object.entries(c.modules)) {
        const rel = relOf(root, id);
        const row = { bundle: b.file.replace(/^bundle-|\.json$/g, ''), chunk: c.fileName, len };
        if (!listed.has(rel)) listed.set(rel, []);
        listed.get(rel).push(row);
        if (len > 0) { if (!rendered.has(rel)) rendered.set(rel, []); rendered.get(rel).push(row); }
      }
    }
    for (const [id, info] of Object.entries(b.graph)) {
      if (info.external) continue;
      const rel = relOf(root, id);
      if (info.included) included.add(rel);
      const targets = [...info.imports, ...info.dynamicImports].map((t) => relOf(root, t));
      if (!allEdges.has(rel)) allEdges.set(rel, new Set());
      for (const t of targets) allEdges.get(rel).add(t);
      if (info.included) {
        if (!edges.has(rel)) edges.set(rel, new Set());
        for (const t of targets) edges.get(rel).add(t);
      }
    }
  }
  return { bundles: bundles.length, rendered, listed, included, edges, allEdges };
}

function reach(graphEdges, roots) {
  const seen = new Set();
  const stack = roots.filter((r) => graphEdges.has(r));
  while (stack.length) {
    const id = stack.pop();
    if (seen.has(id)) continue;
    seen.add(id);
    for (const t of graphEdges.get(id) || []) if (!t.startsWith('virtual:') && !seen.has(t)) stack.push(t);
  }
  return seen;
}

const T = resolve(args.tree);
const B = resolve(args['base-tree']);
const flagged = load(T, args.flagged);
const unflagged = load(T, args.unflagged);
const baseFlagged = load(B, args['base-flagged']);
const baseUnflagged = load(B, args['base-unflagged']);

// A module SHIPS when the flagged build renders code for it (renderedLength > 0 in some chunk). A
// module rollup lists in a chunk with 0 rendered bytes, or holds in its graph but does not include,
// ships no code: it is "in the build" (inBuild) but not shipped. Base and merged are read alike.
const ships = (g, id) => g.rendered.has(id);
const inBuild = (g, id) => g.listed.has(id) || g.included.has(id);
const GEN_SIDE = reach(unflagged.allEdges, GEN_ENTRY);
const BASE_GEN_SIDE = reach(baseUnflagged.allEdges, GEN_ENTRY);
const BASE_GEN_ONLY = new Set([...BASE_GEN_SIDE].filter((id) => !ships(baseFlagged, id)));
const GEN_ONLY = new Set([...GEN_SIDE].filter((id) => !ships(flagged, id)));

/** included importers of a module in the flagged build */
const importersOf = new Map();
for (const [from, tos] of flagged.edges) for (const to of tos) {
  if (!importersOf.has(to)) importersOf.set(to, new Set());
  importersOf.get(to).add(from);
}
const importers = (id) => [...(importersOf.get(id) || [])].sort();

const changed = readFileSync(args.changed, 'utf8').split('\n').map((s) => s.trim()).filter(Boolean);
const changedSet = new Set(changed);
const classOf = (id) => {
  if (GEN_PROPER.has(id)) return 'GEN_PROPER';
  if (BASE_GEN_ONLY.has(id)) return ships(flagged, id) ? 'GEN_ONLY_SHIPS' : 'GEN_ONLY_NO_CODE';
  if (GEN_ONLY.has(id)) return 'GEN_ONLY_NO_CODE'; // new since base and generator-side, renders nothing
  if (GEN_SIDE.has(id)) return 'HELPER';
  return 'CLIENT';
};

const lines = [];
const say = (s) => { lines.push(s); console.log(s); };
say(`bundles read: merged flagged ${flagged.bundles}, merged unflagged ${unflagged.bundles}, base flagged ${baseFlagged.bundles}, base unflagged ${baseUnflagged.bundles}`);
say(`merged flagged: ${flagged.listed.size} modules listed in chunks, ${flagged.rendered.size} rendered (code > 0), ${flagged.included.size} included in a graph`);
say(`GEN_SIDE merged ${GEN_SIDE.size} (GEN_ONLY ${GEN_ONLY.size}); base GEN_SIDE ${BASE_GEN_SIDE.size} (GEN_ONLY ${BASE_GEN_ONLY.size})`);

// (a) the generator proper, listed in any flagged chunk or included in any flagged graph
const properHits = [...GEN_PROPER].filter((id) => inBuild(flagged, id));
say(`(a) GEN_PROPER in the flagged build at all (listed, included or rendered): ${properHits.length}${properHits.length ? ' -> ' + properHits.map((id) => `${id} (${ships(flagged, id) ? 'SHIPS' : 'no code'})`).join(', ') : ''}`);

// (b) generator-only code at base that the merged flagged build now renders
const broughtIn = [...BASE_GEN_ONLY].filter((id) => ships(flagged, id)).sort();
say(`(b) modules GEN_ONLY at base (no code shipped) whose code the merged flagged build renders: ${broughtIn.length}`);
for (const id of broughtIn) {
  const len = (flagged.rendered.get(id) || []).reduce((s, r) => s + r.len, 0);
  say(`    ${id}  rendered ${len}  reached from: ${importers(id).slice(0, 6).join(', ')}`);
}
const newlyInBuild = [...BASE_GEN_SIDE].filter((id) => !inBuild(baseFlagged, id) && inBuild(flagged, id) && !ships(flagged, id)).sort();
const zeroBoth = [...BASE_GEN_SIDE].filter((id) => inBuild(baseFlagged, id) && !ships(baseFlagged, id) && inBuild(flagged, id) && !ships(flagged, id));
say(`    generator-side modules in the build with no code: at base and merged alike ${zeroBoth.length}; newly so since base ${newlyInBuild.length}${newlyInBuild.length ? ' -> ' + newlyInBuild.join(', ') : ''}`);
writeFileSync(join(OUT, 'no-code-generator-side.txt'), zeroBoth.sort().map((id) => `${id}\t${classOf(id)}`).join('\n') + '\n');

// (c) generator-side modules rendered by the merged flagged build that the base did not have at all
const newShared = [...GEN_SIDE].filter((id) => flagged.rendered.has(id) && !BASE_GEN_SIDE.has(id) && !baseFlagged.included.has(id)
  && !existsSync(join(B, id))).sort();
say(`(c) generator-side modules rendered in the merged flagged build that do not exist at base: ${newShared.length}${newShared.length ? ' -> ' + newShared.join(', ') : ''}`);
const newSide = [...GEN_SIDE].filter((id) => flagged.rendered.has(id) && !BASE_GEN_SIDE.has(id)).sort();
say(`    generator-side and rendered now, not generator-side at base: ${newSide.length}${newSide.length ? ' -> ' + newSide.join(', ') : ''}`);

// (d) every changed file: kept by the flagged build? what does it import, by class?
const rows = ['file\tflagged\trendered\timports\tnew since base\tGEN_PROPER\tGEN_ONLY_SHIPS\tGEN_ONLY_NO_CODE (new edges)\tHELPER\tgenerator imports (* = edge new since base)'];
const counts = { files: 0, module: 0, kept: 0, findings: 0, noCode: 0, noCodeNew: 0, newEdges: 0 };
for (const file of changed) {
  counts.files += 1;
  const isModule = flagged.included.has(file) || unflagged.allEdges.has(file) || flagged.allEdges.has(file);
  if (!isModule) continue;
  counts.module += 1;
  const kept = flagged.included.has(file);
  const len = (flagged.rendered.get(file) || []).reduce((s, r) => s + r.len, 0);
  const targets = [...(flagged.allEdges.get(file) || [])].filter((t) => !t.startsWith('virtual:'));
  const baseTargets = baseFlagged.allEdges.get(file) || new Set();
  const isNew = (t) => !baseTargets.has(t);
  const by = { GEN_PROPER: [], GEN_ONLY_SHIPS: [], GEN_ONLY_NO_CODE: [], HELPER: [] };
  for (const t of targets) {
    const c = classOf(t);
    if (by[c]) by[c].push(t);
  }
  if (kept) counts.kept += 1;
  counts.newEdges += targets.filter(isNew).length;
  const bad = [...by.GEN_PROPER, ...by.GEN_ONLY_SHIPS];
  if (kept && bad.length) counts.findings += 1;
  if (kept && by.GEN_ONLY_NO_CODE.length) counts.noCode += 1;
  if (kept && by.GEN_ONLY_NO_CODE.some(isNew)) counts.noCodeNew += 1;
  const shown = [...bad, ...by.GEN_ONLY_NO_CODE].map((t) => `${isNew(t) ? '*' : ''}${t} [${classOf(t)}]`);
  rows.push([file, kept ? 'kept' : 'not in flagged build', len, targets.length, targets.filter(isNew).length, by.GEN_PROPER.length,
    by.GEN_ONLY_SHIPS.length, `${by.GEN_ONLY_NO_CODE.length} (${by.GEN_ONLY_NO_CODE.filter(isNew).length})`, by.HELPER.length, shown.join(' ')].join('\t'));
}
writeFileSync(join(OUT, 'changed-files.tsv'), rows.join('\n') + '\n');
say(`(d) changed files: ${counts.files} listed, ${counts.module} are modules of a build, ${counts.kept} kept by the flagged build (${counts.newEdges} import edges new since base); ${counts.findings} import a generator module whose code ships; ${counts.noCode} import a generator-only module that renders no code (${counts.noCodeNew} by an edge new since base)`);

// (e) the shared helper modules: GEN_SIDE modules the flagged build lists, by folder, and the generator folder's whole
const sharedAll = [...GEN_SIDE].filter((id) => flagged.listed.has(id)).sort();
const byFolder = {};
for (const id of sharedAll) {
  const k = id.startsWith('node_modules/') ? 'node_modules' : id.split('/').slice(0, 2).join('/');
  byFolder[k] = byFolder[k] || { listed: 0, rendered: 0 };
  byFolder[k].listed += 1;
  if (flagged.rendered.has(id)) byFolder[k].rendered += 1;
}
say(`(e) GEN_SIDE modules listed in a flagged chunk: ${sharedAll.length}; by folder (listed/rendered): ${Object.entries(byFolder).map(([k, v]) => `${k} ${v.listed}/${v.rendered}`).join(', ')}`);
// every module of the generator's own folder that the flagged build lists in a chunk, whether or not
// generation reaches it (on the generator's graph: GEN_SIDE yes or no)
const genRows = ['module\trendered bytes\ton the generator graph\tchunks (bundle:chunk:len)\tincluded importers in the flagged build'];
for (const id of [...flagged.listed.keys()].filter((x) => x.startsWith('src/generators/')).sort()) {
  const where = flagged.listed.get(id).map((r) => `${r.bundle}:${r.chunk}:${r.len}`).join(' ');
  const len = (flagged.rendered.get(id) || []).reduce((s, r) => s + r.len, 0);
  genRows.push([id, len, GEN_SIDE.has(id) ? 'yes' : 'no', where, importers(id).join(' ')].join('\t'));
}
writeFileSync(join(OUT, 'shared-generators.tsv'), genRows.join('\n') + '\n');
const allRows = ['module\tclass\trendered bytes\tchunks'];
for (const [id, rs] of [...flagged.listed].sort()) {
  allRows.push([id, classOf(id), rs.reduce((s, r) => s + r.len, 0), rs.map((r) => `${r.bundle}:${r.chunk}`).join(' ')].join('\t'));
}
writeFileSync(join(OUT, 'flagged-modules.tsv'), allRows.join('\n') + '\n');
say(`    src/generators modules listed in a flagged chunk: ${genRows.length - 1} (rendered ${sharedAll.filter((x) => x.startsWith('src/generators/') && flagged.rendered.has(x)).length})`);
const properShips = properHits.filter((id) => ships(flagged, id));
say(`VERDICT: ${properShips.length === 0 && broughtIn.length === 0 && counts.findings === 0 && newShared.length === 0 ? 'no generator code brought into the flagged build' : 'GENERATOR CODE IN THE FLAGGED BUILD: read (a) to (d)'}`);
writeFileSync(join(OUT, 'summary.txt'), lines.join('\n') + '\n');
