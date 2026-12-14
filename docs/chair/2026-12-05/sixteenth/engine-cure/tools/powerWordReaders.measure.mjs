/**
 * ENGINE-CURE 19 (a measure): THE READERS OF A POWER'S WORD THAT RUN BEFORE THE CONSERVATION. The density law's seat-power
 * conservation (`steps/assembleSettlement.js` :: `conserveSeatPower`) moves shares, and with the cure sets each moved
 * share's word again. Every reader of the word that ran before it read the earlier word. Per town, the roster is taken just
 * before and just after the conservation (the real function, wrapped, its answer unchanged), and each reader's own
 * predicate is read on both: where the two answers differ, a sentence that reader settled before the conservation was
 * settled to a word the town no longer stores. Also counted: the rows whose word moved, and the rows whose description the
 * second reading (`claimsReadAfterConserve`) changed, by the line it wrote.
 *
 * Not a test. Run:
 *   MEASURE=powerWordReaders.measure.mjs OUT=<file.json> [BIRTH=1] [LIMIT=<n>] npx vitest run \
 *     --config docs/chair/2026-12-05/sixteenth/engine-cure/tools/vitest.tools.config.mjs
 */
import { describe, it, beforeAll, vi } from 'vitest';

const passLog = [];
vi.mock('../../../../../../src/generators/density/applyDensityLaw.js', async (importOriginal) => {
  const real = await importOriginal();
  const snap = (ps) => (ps?.factions || []).map((f) => ({ ...f }));
  return { ...real, conserveSeatPower: (input, ...rest) => {
    const before = snap(input?.powerStructure);
    const answer = real.conserveSeatPower(input, ...rest);
    passLog.push({ before, after: snap(answer), moved: answer !== input?.powerStructure });
    return answer;
  } };
});
import { writeFileSync } from 'node:fs';
import { generateSettlementPipeline } from '../../../../../../src/generators/generateSettlementPipeline.js';
import { goldenCorpus } from '../../../../../../tests/helpers/goldenMasterCorpus.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../../../../src/domain/density/densityCreateBoundary.js';
import { rivalPowerOf } from '../../../../../../src/domain/facts/rivalPower.js';
import { seatOutrankedOf } from '../../../../../../src/domain/facts/seatOutranked.js';
import { NOBLE_BODY_FACE, raiseToBand } from '../../../../../../src/generators/people/castPowers.js';
import { theocraticEconomyStands } from '../../../../../../src/generators/safetyLineTruth.js';
import { POSITION_VARIANTS, CONSTRAINT_VARIANTS } from '../../../../../../src/data/npcStructureVariants.js';
import { TENSION_CAUSES } from '../../../../../../src/data/tensionCauses.js';
import * as V from '../../../../../../src/domain/facts/factVocabulary.js';
import { factsOf } from '../../../../../../src/domain/facts/factsOf.js';

// THE STALE ON THE FINAL RECORD: every declared line of the two pools written before the conservation whose declaration
// names an atom that reads a power's word, matched in the stored town and read against the final record's facts.
const WORD_ATOMS = ['rival power', 'seat outranked'];
const declared = [];
const walk = (o, pool) => { if (Array.isArray(o)) o.forEach((x) => walk(x, pool)); else if (o && typeof o === 'object') {
  if (typeof o.text === 'string' && [...(o.needs || []), ...(o.excludes || [])].some((a) => WORD_ATOMS.includes(a))) {
    const re = new RegExp(`${o.text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\\\{[a-z]+\\\}/gi, '.+')}`);
    declared.push({ pool, line: o, re });
  }
  Object.values(o).forEach((x) => walk(x, pool)); } };
walk(POSITION_VARIANTS, 'npcStructureVariants'); walk(CONSTRAINT_VARIANTS, 'npcStructureVariants (constraint)'); walk(TENSION_CAUSES, 'tensionCauses');
const stringsOf = (o, out = []) => { if (typeof o === 'string') out.push(o); else if (Array.isArray(o)) o.forEach((x) => stringsOf(x, out)); else if (o && typeof o === 'object') Object.values(o).forEach((x) => stringsOf(x, out)); return out; };

const BIRTH = process.env.BIRTH === '1';
const LIMIT = Number(process.env.LIMIT || 0);
const rec = (factions) => ({ powerStructure: { factions } });
/** Each reader's own predicate over a roster (the reader named, its file). */
const READERS = {
  'facts/rivalPower.js :: rivalPowerOf (the `rival power` atom)': (f) => rivalPowerOf(rec(f)),
  'facts/seatOutranked.js :: seatOutrankedOf (the `seat outranked` atom)': (f) => seatOutrankedOf(rec(f)),
  'facts/criminalStructureKey.js (a criminal seat governing or Dominant)': (f) => f.some((x) => x?.category === 'criminal' && (x?.isGoverning === true || x?.powerLabel === 'Dominant')),
  'safetyLineTruth.js :: theocraticEconomyStands (a religious power Strong or Dominant)': (f) => f.some((x) => x?.category === 'religious' && ['Strong', 'Dominant'].includes(String(x?.powerLabel ?? ''))),
  'people/castPowers.js :: nobleFacesAtStanding (each row\'s face band)': (f) => f.map((x) => NOBLE_BODY_FACE.standingBand[String(x?.powerLabel || '')] || 'low').join(','),
  'power/claimStanding.js :: settleClaimsToLabel (each row low or not)': (f) => f.map((x) => ['Minor', 'Suppressed'].includes(x?.powerLabel) ? x.powerLabel : '-').join(','),
};

describe('ENGINE-CURE 19: the readers of the word before the conservation (a measure)', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); }, 180_000);
  it('counts', () => {
    const corpus = goldenCorpus();
    const rows = LIMIT ? corpus.slice(0, LIMIT) : corpus;
    const out = { mode: BIRTH ? 'birthConfig' : 'golden master', towns: 0, townsConserved: 0, wordsMoved: 0, readers: {}, secondReading: {} };
    for (const k of Object.keys(READERS)) out.readers[k] = { towns: 0, examples: [] };
    out.stale = { declaredLines: declared.length, theocraticFlag: 0, nobleFaceUnderRisenWord: 0, nobleCardsUnderRaised: 0, matchedLines: 0, refusedLines: {} };
    for (const config of rows) {
      const { _seed, ...raw } = config;
      passLog.length = 0;
      const town = generateSettlementPipeline(BIRTH ? birthConfig(raw) : raw, null, { seed: _seed, customContent: {} });
      out.towns += 1;
      const finalRows = town.powerStructure?.factions || [];
      const es = town.economicState;
      if (es?.safetyProfile?.flags?.theocraticEconomy === true && !theocraticEconomyStands(es?.incomeSources, finalRows)) out.stale.theocraticFlag += 1;
      const facts = factsOf(town);
      for (const text of [...stringsOf(town.npcs || []), ...stringsOf(town.history?.currentTensions)]) {
        for (const d of declared) {
          if (!d.re.test(text)) continue;
          out.stale.matchedLines += 1;
          if (V.declarationAdmits(V.declarationOf(d.line), facts).admitted === false) { const id = `${d.pool} :: ${d.line.text}`; out.stale.refusedLines[id] = (out.stale.refusedLines[id] || 0) + 1; }
        }
      }
      for (const f of finalRows) {
        if (f?.category !== 'noble' || f.isGoverning) continue;
        const first = (town.npcs || []).find((c) => Array.isArray(c?.memberships) && c.memberships.some((m) => m.power === f.faction && m.rank === 1));
        if (!first) continue;
        const copy = { ...first }; raiseToBand(copy, NOBLE_BODY_FACE.standingBand[String(f.powerLabel || '')] || 'low');
        if (copy.influence !== first.influence) out.stale.nobleCardsUnderRaised += 1;
      }
      const pass = passLog.find((p) => p.moved);
      if (!pass) continue;
      const rank = { low: 0, moderate: 1, high: 2 };
      for (const a of pass.after) { const b = pass.before.find((x) => x.faction === a.faction); if (b && a.category === 'noble' && !a.isGoverning && rank[NOBLE_BODY_FACE.standingBand[a.powerLabel] || 'low'] > rank[NOBLE_BODY_FACE.standingBand[b.powerLabel] || 'low']) out.stale.nobleFaceUnderRisenWord += 1; }
      out.townsConserved += 1;
      const key = `${raw.settType}|${raw.culture}|${_seed}`;
      for (const a of pass.after) { const b = pass.before.find((x) => x.faction === a.faction); if (b && b.powerLabel !== a.powerLabel) out.wordsMoved += 1; }
      for (const [k, read] of Object.entries(READERS)) {
        if (String(read(pass.before)) !== String(read(pass.after))) { out.readers[k].towns += 1; if (out.readers[k].examples.length < 3) out.readers[k].examples.push(key); }
      }
      for (const a of pass.after) {
        const final = (town.powerStructure?.factions || []).find((x) => x.faction === a.faction);
        if (!final || final.desc === a.desc) continue;
        // the second reading's own change, read off the description's opening sentence as it stands after the conservation
        const id = `${String(a.desc).split(/(?<=\.)\s/)[0]} => ${String(final.desc).split(/(?<=\.)\s/)[0]}`;
        out.secondReading[id] = (out.secondReading[id] || 0) + 1;
      }
    }
    writeFileSync(process.env.OUT || 'powerWordReaders.json', JSON.stringify(out, null, 1));
  }, 3_600_000);
});
