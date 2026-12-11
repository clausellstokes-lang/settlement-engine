#!/usr/bin/env node
// D-4 recount measure (scratch, never committed). Usage: node measure.mjs <tree> <out.json>
// Per row of the golden 525 (golden-master-stage.mjs's spelling), the fence 360 (refence.mjs's spelling) and the hook corpus 60
// (hookThemeDraws' genAt): the row's hash, and the seats the D-4 pass moved (globalThis.__D4, written by a probe copy of
// seatTheClaimedKind in the scratch tree; null where the tree has no pass or no probe).
import { createHash } from 'node:crypto';
import { writeFileSync, existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [tree, out] = process.argv.slice(2);
const root = resolve(tree);
const sha = (s) => createHash('sha256').update(s).digest('hex');
function stable(v) {
  if (v === null || typeof v !== 'object') return JSON.stringify(v) ?? 'null';
  if (Array.isArray(v)) return `[${v.map(stable).join(',')}]`;
  return `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${stable(v[k])}`).join(',')}}`;
}
const passFile = `${root}/src/generators/people/councilOfTheKind.js`;
const probed = existsSync(passFile) && readFileSync(passFile, 'utf8').includes('globalThis.__D4');
const { generateSettlementPipeline } = await import(pathToFileURL(`${root}/src/generators/generateSettlementPipeline.js`).href);
const { goldenCorpus, keyOf } = await import(pathToFileURL(`${root}/tests/helpers/goldenMasterCorpus.js`).href);
const res = { tree: root, probed, golden: {}, fence: {}, hooks: {} };
const run = (fn) => { globalThis.__D4 = []; const s = fn(); const m = globalThis.__D4.reduce((a, b) => a + b, 0); return [s, probed ? m : null]; };
const t0 = Date.now();
for (const config of goldenCorpus()) {
  const { _seed, ...cfg } = config;
  const [s, m] = run(() => generateSettlementPipeline(cfg, null, { seed: _seed, customContent: {} }));
  res.golden[keyOf(config)] = { h: sha(JSON.stringify(s)), d4: m };
}
for (const tier of ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']) {
  for (const route of ['road', 'isolated', 'port', 'crossroads']) {
    for (let i = 0; i < 15; i += 1) {
      const seed = `SUBw4-fence1-${tier}-${route}-${String(i).padStart(3, '0')}`;
      const [s, m] = run(() => generateSettlementPipeline({ settType: tier, tier, tradeRouteAccess: route, culture: 'germanic' }, null, { seed }));
      res.fence[seed] = { h: sha(stable(s)), d4: m, tier };
    }
  }
}
for (const tier of ['hamlet', 'village', 'town', 'city', 'metropolis']) {
  for (let i = 0; i < 12; i += 1) {
    const seed = `hk-probe-${tier}-${i}`;
    const [s, m] = run(() => generateSettlementPipeline(
      { settType: tier, tradeRouteAccess: 'random_trade', terrainOverride: 'auto', monsterThreat: 'random_threat', culture: 'random_culture' },
      null, { seed, customContent: {} }));
    res.hooks[seed] = { h: sha(JSON.stringify(s)), d4: m };
  }
}
// The proofs that the spelling is the stores' own: the golden manifest's bytes sha and the fence corpus sha.
const manifest = Object.fromEntries(Object.entries(res.golden).map(([k, v]) => [k, v.h]));
res.goldenManifestSha = sha(JSON.stringify(manifest, Object.keys(manifest).sort(), 2) + '\n');
const fenceRows = Object.entries(res.fence).map(([seed, v]) => {
  const [, , tier, route] = seed.split('-'); return `${tier}\t${route}\t${seed}\t${v.h}`; });
res.fenceCorpusSha = sha(fenceRows.join('\n'));
res.seconds = Math.round((Date.now() - t0) / 1000);
writeFileSync(out, JSON.stringify(res));
console.log(JSON.stringify({ tree: root, probed, goldenManifestSha: res.goldenManifestSha, fenceCorpusSha: res.fenceCorpusSha, seconds: res.seconds }));
