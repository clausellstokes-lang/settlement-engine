#!/usr/bin/env node
/**
 * H4's ONE MEASURE (the seventeenth chair's T-5; FEED-CURE 8, part 2). Over the births, does the guard line's maker
 * (`src/generators/safetyProfile.js :: generateSafetyProfile`, its branches on `flags.militaryEffective`) reproduce the
 * value the record stores (`economicState.safetyProfile.guardEffectivenessDesc`)?
 *
 * Each birth is made by the pipeline as a save is born. The maker is then called again on the record's own config,
 * tier and roster, under the stream the economy was derived in. `pipeline.js` forks one stream per step: the economy is
 * derived in `<seed>::generateEconomy`, and derived AGAIN in `<seed>::economyReconcilePass` when the roster changed after
 * it (`economyReconcilePass.js`, `ctx._rosterChangedAfterEconomy`, which the record does not keep). The maker reads the
 * stream's seed only, for its voice, and takes no roll. The first stream is tried, then the second; the row names the
 * stream that reproduced it. Its line is
 * compared with the stored one twice: as the maker returns it (RAW), and after the one later pass that rewrites the
 * guard line at birth, `assembleSettlement.js :: withGuardPaidFromDefence` (`keptGuardLine`), called as that pass
 * calls it on the record (KEPT). A birth counts as reproduced when the KEPT line equals the stored line byte for byte.
 *
 *   node docs/chair/2026-12-05/sixteenth/feed-cure-8/tools/h4GuardMeasure.mjs [perTier=100] [out.json]
 *
 * Run from the tree root. Writes nothing in the tree; the optional out file takes the per-birth rows.
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = process.cwd();
const imp = (rel) => import(pathToFileURL(join(ROOT, rel)).href);
const { loadGenerationLawPayloads, birthConfig } = await imp('src/domain/density/densityCreateBoundary.js');
await loadGenerationLawPayloads();
const { generateSettlementPipeline } = await imp('src/generators/generateSettlementPipeline.js');
const { DEFAULT_CONFIG } = await imp('src/store/configSlice.js');
const { generateSafetyProfile, keptGuardLine, purseWordOfBand } = await imp('src/generators/safetyProfile.js');
const { economicSurvivalBandOf } = await imp('src/domain/display/defenseScoreBands.js');
const { standingLabelOf } = await imp('src/domain/facts/keep.js');
const { getInstFlags } = await imp('src/generators/helpers.js');
const { setActiveRng } = await imp('src/kernel/rngContext.js');
const { createPRNG } = await imp('src/kernel/prng.js');

const PER_TIER = Number(process.argv[2] || 100);
const OUT = process.argv[3] || '';
const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const ROUTES = ['road', 'river', 'crossroads', 'port', 'isolated'];
/** The lane's corpus form: the six tiers in turn, the sliders and the route varied by the index. */
const corpus = Array.from({ length: PER_TIER * TIERS.length }, (_, i) => ({
  seed: `fc8-h4-${i}`, tier: TIERS[i % TIERS.length],
  priorityMilitary: (i * 17) % 101, priorityCriminal: (i * 29 + 13) % 101, priorityEconomy: (i * 41 + 7) % 101,
  tradeRouteAccess: ROUTES[Math.floor(i / TIERS.length) % ROUTES.length],
}));

const STREAMS = ['generateEconomy', 'economyReconcilePass'];
/** @type {Record<string, number>} */ const byStream = {};
const rows = [];
let reproducedKept = 0, reproducedRaw = 0, noLine = 0;
const t0 = Date.now();
for (const c of corpus) {
  const { seed, ...over } = c;
  const cfg = birthConfig({ ...DEFAULT_CONFIG, settType: c.tier, priorityMilitary: c.priorityMilitary, priorityCriminal: c.priorityCriminal, priorityEconomy: c.priorityEconomy, tradeRouteAccess: c.tradeRouteAccess });
  const s = generateSettlementPipeline(cfg, null, { seed });
  const stored = s?.economicState?.safetyProfile?.guardEffectivenessDesc;
  if (typeof stored !== 'string') { noLine++; rows.push({ seed, tier: s?.tier, stored: null }); continue; }
  const config = s.config ?? cfg;
  const institutions = s.institutions || [];
  const es = s.economicState;
  const pay = purseWordOfBand(economicSurvivalBandOf(s), standingLabelOf(es));
  const makeUnder = (/** @type {string} */ step) => {
    const prev = setActiveRng(createPRNG(seed).fork(step));
    try {
      const raw = generateSafetyProfile(config, s.tier, institutions).guardEffectivenessDesc;
      const kept = keptGuardLine(raw, institutions, pay, { survivalBand: economicSurvivalBandOf(s), forceScore: s.defenseProfile?.scores?.military, tradeDependencies: es.tradeDependencies, militaryGate: s.defenseProfile?.economicGates?.military });
      return { raw, kept, militaryEffective: getInstFlags(config, institutions).militaryEffective };
    } finally { setActiveRng(prev); }
  };
  const tries = STREAMS.map((step) => ({ step, ...makeUnder(step) }));
  const hit = tries.find((t) => t.kept === stored) ?? tries[0];
  const { raw, kept, militaryEffective } = hit;
  const okRaw = raw === stored, okKept = kept === stored;
  reproducedRaw += okRaw ? 1 : 0; reproducedKept += okKept ? 1 : 0;
  if (okKept) byStream[hit.step] = (byStream[hit.step] || 0) + 1;
  rows.push({ seed, tier: s.tier, over, militaryEffective, stream: okKept ? hit.step : null, okRaw, okKept, ...(okKept ? {} : { stored, tries }) });
}
const n = corpus.length;
const byTier = Object.fromEntries(TIERS.map((t) => [t, rows.filter((r) => r.tier === t).length]));
console.log(JSON.stringify({ births: n, byTier, noLine, reproducedKept, reproducedRaw, byStream, seconds: Math.round((Date.now() - t0) / 1000) }));
for (const r of rows.filter((x) => x.stored !== null && !x.okKept).slice(0, 3)) console.log('NOT REPRODUCED', JSON.stringify(r));
if (OUT) writeFileSync(OUT, JSON.stringify(rows, null, 1));
process.exit(reproducedKept === n - noLine && noLine === 0 ? 0 : 1);
