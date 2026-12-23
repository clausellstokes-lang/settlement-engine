// seedfind.mjs: the lowest seeds of a family whose town shows a thing. Plain node, no vitest, three workers.
//   node seedfind.mjs <checkout> '<family, # is the number>' '<JS on t, s, has>' [--to 400] [--first 5] [--show '<JS>'] [--cfg '<JSON over DEFAULT_CONFIG>'] [--raw]
// t = the record as born; s = its JSON text; has(/re/) = an institution's name matches; pow(/re/) = a power's name matches.
// Families with their own birth: r2r-<tier>-#, r2s-<stress>-<tier>-#, bar0-<tier>-<stress|calm|a+b>-<route|rand>-#. Any other family: give --cfg.
//   e.g. node seedfind.mjs . 'r2r-village-#' "has(/Tavern/) && !has(/[Ii]nn/)" --show "t.name + ', ' + t.population"
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const TIERS = 'thorp|hamlet|village|town|city|metropolis';
async function load(root) {
  const at = (p) => import(pathToFileURL(resolve(root, p)).href);
  const [{ generateSettlementPipeline }, { birthConfig, loadGenerationLawPayloads }, { DEFAULT_CONFIG }] = await Promise.all([
    at('src/generators/generateSettlementPipeline.js'), at('src/domain/density/densityCreateBoundary.js'), at('src/store/configSlice.js')]);
  await loadGenerationLawPayloads();
  return { generateSettlementPipeline, birthConfig, DEFAULT_CONFIG };
}
function cfgFor(seed, over, { birthConfig, DEFAULT_CONFIG }) {
  if (over) return birthConfig({ ...DEFAULT_CONFIG, ...over });
  const dials = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true };
  let m = seed.match(new RegExp(`^r2r-(${TIERS})-\\d+$`));
  if (m) return birthConfig({ ...DEFAULT_CONFIG, ...dials, settType: m[1] });
  m = seed.match(new RegExp(`^bar0-(${TIERS})-([a-z_+]+)-([a-z_]+)-\\d+$`));
  if (m) return birthConfig({ ...DEFAULT_CONFIG, ...(m[3] === 'rand' ? {} : { tradeRouteAccess: m[3] }), settType: m[1], selectedStressesRandom: false, selectedStresses: m[2] === 'calm' ? [] : m[2].split('+'), _randomizePriorities: true });
  m = seed.match(new RegExp(`^r2s-(\\w+)-(${TIERS})-\\d+$`));
  if (m) return birthConfig({ ...DEFAULT_CONFIG, ...dials, selectedStresses: [m[1]], selectedStressesRandom: false, settType: m[2] });
  throw new Error(`no birth known for ${seed}: give --cfg`);
}
if (isMainThread) {
  const a = process.argv.slice(2); const opt = (n, d) => { const i = a.indexOf(`--${n}`); return i < 0 ? d : a.splice(i, 2)[1]; };
  const to = Number(opt('to', 400)); const first = Number(opt('first', 5)); const show = opt('show', "t.name"); const cfg = opt('cfg', null);
  const [root, family, pred] = a; const W = 3; const hits = []; let next = 0; let done = 0; const seen = new Set(); let stop = false;
  const finish = () => { hits.sort((x, y) => x.n - y.n); for (const h of hits.slice(0, first)) console.log(`${h.seed}  ${h.show}`); console.log(`${hits.length ? '' : 'NONE '}(${seen.size} seeds read of ${to})`); process.exit(hits.length ? 0 : 1); };
  const enough = () => { if (hits.length < first) return false; const top = hits.map((h) => h.n).sort((x, y) => x - y)[first - 1]; for (let i = 0; i <= top; i += 1) if (!seen.has(i)) return false; return true; };
  for (let w = 0; w < W; w += 1) {
    const k = new Worker(new URL(import.meta.url), { workerData: { root, family, pred, show, cfg: cfg ? JSON.parse(cfg) : null } });
    const give = () => { if (stop || next >= to) { done += 1; if (done === W) finish(); return; } k.postMessage(next); next += 1; };
    k.on('message', (m) => { if (m.ready) return give(); if (m.error) { console.error(m.error); process.exit(2); } seen.add(m.n); if (m.hit) hits.push(m); if (enough()) { stop = true; finish(); } give(); });
    k.on('error', (e) => { console.error(e); process.exit(2); });
  }
} else {
  const { root, family, pred, show, cfg } = workerData; const G = await load(root);
  const P = new Function('t', 's', 'has', 'pow', `return (${pred});`); const S = new Function('t', 's', 'has', 'pow', `return (${show});`);
  parentPort.on('message', (n) => {
    const seed = family.replace('#', String(n));
    try {
      const t = G.generateSettlementPipeline(cfgFor(seed, cfg, G), null, { seed, customContent: {} }); const s = JSON.stringify(t);
      const has = (re) => (t.institutions || []).some((i) => re.test(i.name)); const pow = (re) => (t.powerStructure?.factions || []).some((f) => re.test(f.faction || f.name || ''));
      const hit = Boolean(P(t, s, has, pow)); parentPort.postMessage({ n, seed, hit, show: hit ? String(S(t, s, has, pow)) : '' });
    } catch (e) { parentPort.postMessage({ error: `${seed}: ${e?.stack || e}` }); }
  });
  parentPort.postMessage({ ready: true });
}
