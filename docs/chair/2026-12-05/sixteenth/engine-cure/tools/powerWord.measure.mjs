/**
 * ENGINE-CURE 17, UNIT 2 (a measure; nothing built): THE STRENGTH WORD ON POWER. A stored word that is
 * the band of a stored figure should be the band of the figure as stored. Over the golden master's
 * reference towns (`tests/helpers/goldenMasterCorpus.js`, the 525 configurations, each with its seed),
 * each town is made by the pipeline with its own `onStep` hook, which snapshots after every step each
 * faction's stored share (`power`) and stored word (`powerLabel`). Read per town: every faction's final
 * word beside the engine's band of its final share; where they differ, the step that last wrote the
 * word and every step after it that moved the share (the pass that leaves the earlier word, traced).
 * A second scan names every other stored pair of a number and a word beside it (`x` and `xLabel` /
 * `xBand`), with counts, for the class.
 *
 * Not a test. Run:
 *   MEASURE=powerWord.measure.mjs OUT=<file.json> npx vitest run \
 *     --config docs/chair/2026-12-05/sixteenth/engine-cure/tools/vitest.tools.config.mjs
 * Optional LIMIT=<n> for the first n configurations; BIRTH=1 for the product's create boundary.
 */
import { describe, it, beforeAll, vi } from 'vitest';

// THE TRACE: the two passes of the assembly step that write the roster after the power step's label pass
// (`steps/assembleSettlement.js`: the density law's roster resize, then its seat-power conservation) are
// wrapped, each call recording every faction's share and word before and after it. The wrappers call the
// real functions and return their answers unchanged.
const passLog = [];
vi.mock('../../../../../../src/generators/density/applyDensityLaw.js', async (importOriginal) => {
  const real = await importOriginal();
  const snap = (ps) => new Map((ps?.factions || []).map((f, i) => [String(f?.faction ?? f?.name ?? `#${i}`), { power: f?.power, word: f?.powerLabel }]));
  const wrap = (name) => (input, ...rest) => {
    const before = snap(input?.powerStructure);
    const answer = real[name](input, ...rest);
    const ps = answer && typeof answer === 'object' && 'factions' in answer ? answer : answer?.powerStructure;
    passLog.push({ name, before, after: snap(ps) });
    return answer;
  };
  return { ...real, resizePoliticalRoster: wrap('resizePoliticalRoster'), conserveSeatPower: wrap('conserveSeatPower') };
});
import { writeFileSync } from 'node:fs';
import { generateSettlementPipeline } from '../../../../../../src/generators/generateSettlementPipeline.js';
import { goldenCorpus } from '../../../../../../tests/helpers/goldenMasterCorpus.js';
import { severityBand } from '../../../../../../src/domain/activeConditions.js';
import { derivePowerStrata } from '../../../../../../src/domain/dossier/powerStrata.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../../../../src/domain/density/densityCreateBoundary.js';

// BIRTH=1: each configuration is passed through the product's create boundary (`birthConfig`, the laws a
// newly made town is minted with), the same seed; BIRTH unset: the configuration as the golden master runs it.
const BIRTH = process.env.BIRTH === '1';

const OUT = process.env.OUT || 'powerWord.rows.json';
const LIMIT = Number(process.env.LIMIT || 0);
// The engine's bands (factionDynamics.powerLabelOf, economyReconciliation.powerLabelFor,
// neighbourFactions.powerLabelFor: one table).
const band = (p) => (p >= 35 ? 'Dominant' : p >= 25 ? 'Strong' : p >= 18 ? 'Significant' : p >= 10 ? 'Minor' : 'Suppressed');
const keyOfFaction = (f, i) => String(f?.faction ?? f?.name ?? `#${i}`);

function factionsIn(obj) {
  const f = obj?.powerStructure?.factions;
  return Array.isArray(f) ? f : null;
}

/** Every object path holding a number `x` beside a string `xLabel` / `xBand` / `xWord`. */
function pairScan(root, counts) {
  const seen = new Set();
  const walk = (node, path) => {
    if (!node || typeof node !== 'object' || seen.has(node)) return;
    seen.add(node);
    if (Array.isArray(node)) { node.forEach((n) => walk(n, `${path}[]`)); return; }
    for (const [k, v] of Object.entries(node)) {
      const m = /^(.*?)(Label|Band|Word)$/.exec(k);
      if (m && typeof v === 'string' && m[1] && typeof node[m[1]] === 'number') {
        const key = `${path}.${m[1]} / ${k}`;
        counts[key] = (counts[key] || 0) + 1;
      }
      walk(v, `${path}.${k}`);
    }
  };
  walk(root, '$');
}

describe('ENGINE-CURE 17 unit 2: the strength word on power', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); }, 180_000);
  it('measures', () => {
    const corpus = goldenCorpus();
    const rows = LIMIT ? corpus.slice(0, LIMIT) : corpus;
    const out = { byTier: {}, tiers: {}, severity: { rows: 0, agree: 0, disagree: 0, examples: [] }, printed: {}, printedExamples: [], towns: 0, factions: 0, agree: 0, disagree: 0, townsWithDisagreement: 0, byPair: {}, byPass: {}, lastWordStep: {}, dominantDemoted: 0, examples: [], pairs: {} };
    for (const config of rows) {
      const { _seed, ...raw } = config;
      const cfg = BIRTH ? birthConfig(raw) : raw;
      const steps = [];
      passLog.length = 0;
      const settlement = generateSettlementPipeline(cfg, null, {
        seed: _seed,
        customContent: {},
        onStep: (name, ctx) => {
          const f = factionsIn(ctx);
          steps.push({ name, factions: f ? f.map((x, i) => ({ key: keyOfFaction(x, i), power: x?.power, word: x?.powerLabel })) : null });
        },
      });
      out.towns += 1;
      out.tiers[cfg.settType] = (out.tiers[cfg.settType] || 0) + 1;
      pairScan(settlement, out.pairs);
      const final = factionsIn(settlement) || [];
      let any = false;
      final.forEach((f, i) => {
        if (typeof f?.power !== 'number' || typeof f?.powerLabel !== 'string') return;
        out.factions += 1;
        const want = band(f.power);
        if (want === f.powerLabel) { out.agree += 1; return; }
        // The one-Dominant rule (domain/factions/powerBands.js): "Strong" at a Dominant share is that rule's
        // word only where another power of the town holds "Dominant".
        if (want === 'Dominant' && f.powerLabel === 'Strong' && final.some((g) => g !== f && g?.powerLabel === 'Dominant')) { out.dominantDemoted += 1; return; }
        out.disagree += 1;
        out.byTier[cfg.settType] = (out.byTier[cfg.settType] || 0) + 1;
        any = true;
        const pair = `${f.powerLabel} at a share banded ${want}`;
        out.byPair[pair] = (out.byPair[pair] || 0) + 1;
        const key = keyOfFaction(f, i);
        // Trace: the last step after which this faction's word took its final value (it was set there),
        // and every later step that moved its share.
        let lastWord = null;
        let prevWord;
        let prevPower;
        const moved = [];
        for (const s of steps) {
          const row = s.factions?.find((x) => x.key === key);
          if (!row) continue;
          if (row.word !== prevWord) { lastWord = s.name; moved.length = 0; }
          else if (row.power !== prevPower && lastWord) moved.push(`${s.name} (${prevPower}->${row.power})`);
          prevWord = row.word;
          prevPower = row.power;
        }
        out.lastWordStep[lastWord] = (out.lastWordStep[lastWord] || 0) + 1;
        // The assembly's two roster passes (wrapped above): which moved this faction's share.
        const inPasses = passLog.filter((c) => c.before.has(key) && c.after.has(key) && c.before.get(key).power !== c.after.get(key).power)
          .map((c) => `assembleSettlement :: ${c.name}`);
        const pass = [...moved.map((m) => m.replace(/ \(.*$/, '')), ...inPasses].join(' + ') || '(not found)';
        out.byPass[pass] = (out.byPass[pass] || 0) + 1;
        if (out.examples.length < 12) out.examples.push({ config: `${cfg.settType}|${cfg.culture}|${_seed}`, faction: key, share: f.power, word: f.powerLabel, want, wordSetAt: lastWord, movedAfter: moved });
      });
      if (any) out.townsWithDisagreement += 1;
      // The class's other stored pair: an active condition's severity beside its band word.
      for (const c of settlement.activeConditions || []) {
        if (typeof c?.severity !== 'number' || typeof c?.severityBand !== 'string') continue;
        out.severity.rows += 1;
        if (severityBand(c.severity) === c.severityBand) out.severity.agree += 1;
        else { out.severity.disagree += 1; if (out.severity.examples.length < 6) out.severity.examples.push({ severity: c.severity, word: c.severityBand, want: severityBand(c.severity) }); }
      }
      // What the dossier's Power page prints: each power's share beside its word (derivePowerStrata, the
      // page's own model). Read per role: the word beside the share printed, and the faction's stored share.
      const strata = derivePowerStrata(settlement);
      const byName = new Map(final.map((f, i) => [keyOfFaction(f, i), f]));
      for (const [list, rows2] of [['powers', strata?.powers || []], ['roster', strata?.roster || []]]) {
        for (const p of rows2) {
          if (!p?.powerLabel || typeof p.power !== 'number') continue;
          const role = list === 'powers' ? `powers:${p.role}` : 'roster';
          const slot = (out.printed[role] ||= { rows: 0, agree: 0, dominantDemoted: 0, disagree: 0, storedShareDiffers: 0, wordIsBandOfStoredShare: 0 });
          slot.rows += 1;
          const want = band(p.power);
          if (want === p.powerLabel) { slot.agree += 1; continue; }
          if (want === 'Dominant' && p.powerLabel === 'Strong' && final.some((g) => keyOfFaction(g, 0) !== p.name && g?.powerLabel === 'Dominant')) { slot.dominantDemoted += 1; continue; }
          slot.disagree += 1;
          const stored = byName.get(p.name);
          if (stored && stored.power !== p.power) slot.storedShareDiffers += 1;
          if (stored && band(stored.power) === p.powerLabel) slot.wordIsBandOfStoredShare += 1;
          if (out.printedExamples.length < 16) out.printedExamples.push({ config: `${cfg.settType}|${cfg.culture}|${_seed}`, role, name: p.name, printed: p.power, word: p.powerLabel, want, storedShare: stored?.power ?? null, rawPower: stored?.rawPower ?? null });
        }
      }
    }
    writeFileSync(OUT, JSON.stringify(out, null, 1));
  }, 3_600_000);
});
