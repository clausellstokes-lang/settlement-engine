// walkerSurfaces.mjs <tree>: the refusal walker's denominator (refusalSurfacesIn) and its 6a judgement, computed with the
// tree's own codeOnly, by the BASE rule (entry point or lastRefusal) and by the TIP rule (also a call of useSampleFork().
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
const tree = process.argv[2];
const { codeOnly } = await import(pathToFileURL(join(tree, 'tests/helpers/codeOnlySource.js')).href);
const walk = (d, o = []) => { for (const e of readdirSync(d)) { const p = join(d, e); if (statSync(p).isDirectory()) walk(p, o); else if (/\.jsx?$/.test(e) && !/\.test\./.test(e)) o.push(p); } return o; };
const files = walk(join(tree, 'src')).map((a) => ({ rel: relative(tree, a), code: codeOnly(readFileSync(a, 'utf8')) }));
const ENTRY = /\.generateSettlement(?![A-Za-z0-9_$])/; const CMP = /raisedHere\([^)]*REFUSAL_SURFACES\.([A-Z0-9_]+)/;
const base = files.filter((f) => f.rel.startsWith('src/components/') && f.rel !== 'src/components/primitives/RefusalNotice.jsx' && (ENTRY.test(f.code) || /\blastRefusal\b/.test(f.code)));
const tip = files.filter((f) => f.rel.startsWith('src/components/') && f.rel !== 'src/components/primitives/RefusalNotice.jsx' && (ENTRY.test(f.code) || /\blastRefusal\b/.test(f.code) || /\buseSampleFork\(/.test(f.code)));
const hook = files.find((f) => f.rel === 'src/hooks/useSampleFork.js');
console.log(`BASE RULE: ${base.length} surfaces: ${base.map((f) => f.rel.replace('src/components/', '')).join(', ')}`);
console.log(`TIP RULE:  ${tip.length} surfaces: ${tip.map((f) => f.rel.replace('src/components/', '')).join(', ')}`);
for (const f of tip) {
  const own = CMP.test(f.code); const viaHook = /\buseSampleFork\(/.test(f.code) && hook && CMP.test(hook.code);
  console.log(`  ${f.rel.replace('src/components/', '')}: notice ${/<RefusalNotice\b/.test(f.code) ? 'mounted' : 'NONE'}; compares a key in its own code: ${own}; passes 6a by the hook's code: ${!own && viaHook}`);
}
