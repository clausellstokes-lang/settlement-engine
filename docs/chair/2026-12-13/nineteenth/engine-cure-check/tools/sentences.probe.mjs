/**
 * ENGINE-CURE CHECK 1, item (iii): THE SENTENCES, AS A PERSON READS THEM. Over the 525 reference configurations through the
 * product's create boundary (`birthConfig`, as the builder's BIRTH=1 mode), and the bar5 law's r2r-metropolis-3 (the builder's
 * third table town), each town is made by the pipeline with two seams wrapped (the real functions, their answers unchanged):
 * the power step's settler (`claimStanding.js :: settleClaimsToLabel`), to record each rung it writes and the word it wrote it
 * for; and the conservation (`applyDensityLaw.js :: conserveSeatPower`), to record every row's word before and after it. Read
 * on the final record, as the Power tab is handed it (`derivePowerStrata`'s roster: the stored share, word and description):
 *   K1  a word off the band of its share (the one table, the one-Dominant rule after)
 *   K2  a commanding claim beside Minor or Suppressed (the two laws' patterns: powerDescClaimLabel's CLAIMS, law1c's weights)
 *   K3  THE NAMED KIND: a rung the settler wrote for a lower word, still printed beside a word that ROSE across the conservation
 *   K4  a line of little say (claimStanding's own list) beside Significant or above, whatever wrote it
 *   K5  the underworld's line against the seat's word, both ways
 *   K6  the clergy's two lines against the word and the seat (the tail settler's own predicate), both ways
 *   K7  a noble body's face below the band its power's final word gives (the 109), and what of it prints
 * For the sixty towns of the even stride and the builder's three: law1c and law1d over the record's printed lines (as
 * bar5PowersStanding reads them), the declared lines that read a power's word against the final facts (as the builder's
 * readers measure reads them), and every power's row written to ROWS for reading.
 * Not a test. PROBE=sentences.probe.mjs OUT=<file.json> ROWS=<file.jsonl> npx vitest run --config <this folder>/vitest.check.config.mjs
 */
import { describe, it, beforeAll, vi } from 'vitest';

const settlerLog = [];
const passLog = [];
vi.mock('../../../../../../src/generators/power/claimStanding.js', async (importOriginal) => {
  const real = await importOriginal();
  return { ...real, settleClaimsToLabel: (factions, ...rest) => {
    const before = (factions || []).map((f) => ({ faction: f?.faction, word: f?.powerLabel, desc: f?.desc }));
    const answer = real.settleClaimsToLabel(factions, ...rest);
    (factions || []).forEach((f, i) => { if (f && typeof f.desc === 'string' && f.desc !== before[i]?.desc) settlerLog.push({ faction: f.faction, word: f.powerLabel, was: before[i]?.desc, now: f.desc }); });
    return answer;
  } };
});
vi.mock('../../../../../../src/generators/density/applyDensityLaw.js', async (importOriginal) => {
  const real = await importOriginal();
  const snap = (ps) => (ps?.factions || []).map((f) => ({ faction: f?.faction, word: f?.powerLabel, power: f?.power, desc: f?.desc }));
  return { ...real, conserveSeatPower: (input, ...rest) => {
    const before = snap(input?.powerStructure);
    const answer = real.conserveSeatPower(input, ...rest);
    passLog.push({ before, after: snap(answer), moved: answer !== input?.powerStructure });
    return answer;
  } };
});
import { writeFileSync, appendFileSync } from 'node:fs';
import { generateSettlementPipeline } from '../../../../../../src/generators/generateSettlementPipeline.js';
import { goldenCorpus } from '../../../../../../tests/helpers/goldenMasterCorpus.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../../../../src/store/configSlice.js';
import { powerLabelOf, keepOneDominant } from '../../../../../../src/domain/factions/powerBands.js';
import { derivePowerStrata } from '../../../../../../src/domain/dossier/powerStrata.js';
import { NOBLE_BODY_FACE } from '../../../../../../src/generators/people/castPowers.js';
import { cardStandingLine } from '../../../../../../src/domain/display/cardStandingRead.js';
import { law1c, law1d } from '../../../../../../tests/helpers/pageLaws/law1.mjs';
import { POSITION_VARIANTS, CONSTRAINT_VARIANTS } from '../../../../../../src/data/npcStructureVariants.js';
import { TENSION_CAUSES } from '../../../../../../src/data/tensionCauses.js';
import * as V from '../../../../../../src/domain/facts/factVocabulary.js';
import { factsOf } from '../../../../../../src/domain/facts/factsOf.js';

const RANK = { Suppressed: 0, Minor: 1, Significant: 2, Strong: 3, Dominant: 4 };
const FACE = { low: 0, moderate: 1, high: 2 };
// claimStanding.js's own lines (copied, not imported: the module keeps them private), as the tip writes them
const UNDERWORLD_CLAIM = 'Underworld effectively controls vice, smuggling, and key officials; the nominal government tolerates this because it cannot currently change it.';
const UNDERWORLD_UNDER_STRONGER_SEAT = 'Underworld effectively controls vice and key officials; the seat is stronger, but has not moved to break its hold.';
const CLERGY_AT_MARGINS = 'Clergy are present but operate at the margins of civic life; their moral authority is real but their political leverage is limited.';
const CLERGY_WITH_WEIGHT = 'The faith holds no office in the hall, but its moral authority is real and its word carries political weight here.';
const LITTLE_SAY = {
  'Merchants with local reach; a consistent civic presence, though other powers set the course here.': 'LEADING_LOCAL_MERCHANTS',
  'Merchants with local reach; they trade here, but have little say in how the place is run.': 'MERCHANTS_AT_MARGINS',
  'The trades regulate their own production and apprenticeships, but carry little weight beyond the workshops.': 'CRAFT_AT_MARGINS',
  'Minor landed families with limited political reach; present in civic life but rarely decisive.': 'LESSER_LANDED',
  'Hereditary landowners with genuine but not dominant feudal claims; they shape decisions at the margins more than they command them.': 'NOBLE_AT_MARGINS',
  'Noble families with residual feudal claims; the formal obligations are real, but other powers set the practical agenda day to day.': 'NOBLE_RESIDUAL',
  [CLERGY_AT_MARGINS]: 'CLERGY_AT_MARGINS',
};
// the two laws' patterns (powerDescClaimLabel's CLAIMS, law1c's weights)
const CLAIMS = [/^International merchant houses controlling/, /^Dominant commercial class/, /^Church institutions hold direct temporal power/,
  /^Church holds substantial temporal power/, /^Arcane institutions hold substantial political leverage/, /^Wizard towers and mage guilds hold genuine political weight/,
  /^Underworld effectively controls/, /^Criminal organisations have captured significant influence/,
  /^Hereditary landowners whose land rights and military obligations are structurally embedded/, /^Landed noble families whose hereditary rights/];
const WORD_ATOMS = ['rival power', 'seat outranked'];
const declared = [];
const walk = (o, pool) => { if (Array.isArray(o)) o.forEach((x) => walk(x, pool)); else if (o && typeof o === 'object') {
  if (typeof o.text === 'string' && [...(o.needs || []), ...(o.excludes || [])].some((a) => WORD_ATOMS.includes(a))) {
    declared.push({ pool, line: o, re: new RegExp(`${o.text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\\\{[a-z]+\\\}/gi, '.+')}`) });
  }
  Object.values(o).forEach((x) => walk(x, pool)); } };
walk(POSITION_VARIANTS, 'npcStructureVariants'); walk(CONSTRAINT_VARIANTS, 'npcStructureVariants (constraint)'); walk(TENSION_CAUSES, 'tensionCauses');
const stringsOf = (o, out = []) => { if (typeof o === 'string') out.push(o); else if (Array.isArray(o)) o.forEach((x) => stringsOf(x, out)); else if (o && typeof o === 'object') Object.values(o).forEach((x) => stringsOf(x, out)); return out; };
const firstSentence = (d) => String(d || '').split(/(?<=\.)\s/)[0];
const recordTabs = (s) => ({
  'Systems/Power': (s?.powerStructure?.factions || []).map((f) => String(f?.desc || '')),
  'Summary/People': (s?.npcs || []).flatMap((n) => { const st = cardStandingLine(n, s); return [`${n.name} ●`, String(n.structuralPosition || ''), ...(st ? [`Standing ${st}`] : [])]; }),
});

describe('ENGINE-CURE CHECK 1: the sentences as a person reads them', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); }, 180000);
  it('reads', () => {
    const corpus = goldenCorpus();
    const stride = new Set(Array.from({ length: 60 }, (_, i) => Math.floor(i * corpus.length / 60)));
    const builders = new Set();
    corpus.forEach((c, i) => {
      if (c._seed === 'golden-master-v3' && c.culture === 'germanic' && c.monsterThreat === 'civilized'
        && ((c.settType === 'hamlet' && c.terrainOverride === 'forest' && c.tradeRouteAccess === 'isolated')
          || (c.settType === 'city' && c.terrainOverride === 'plains' && c.tradeRouteAccess === 'road'))) builders.add(i);
    });
    const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
    const jobs = corpus.map((c, i) => { const { _seed, ...raw } = c; return { i, key: `${raw.settType}|${raw.culture}|${raw.terrainOverride}|${raw.tradeRouteAccess}|${raw.monsterThreat}|${_seed}`, cfg: birthConfig(raw), seed: _seed, read: stride.has(i) || builders.has(i), in525: true }; });
    jobs.push({ i: 525, key: 'metropolis|r2r-metropolis-3 (the bar5 law\'s census shape)', cfg: birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: 'metropolis' }), seed: 'r2r-metropolis-3', read: true, in525: false });
    const K = { K1: [], K2: [], K3: [], K4: [], K5: [], K6: [], K7: [] };
    const read = { towns: 0, tiers: {}, cultures: {}, powers: 0, law1: {}, declaredMatched: 0, declaredRefused: {} };
    const ROWS = process.env.ROWS || '/dev/null';
    writeFileSync(ROWS, '');
    for (const job of jobs) {
      settlerLog.length = 0; passLog.length = 0;
      const s = generateSettlementPipeline(job.cfg, null, { seed: job.seed, customContent: {} });
      const tag = { town: job.key, in525: job.in525 };
      const { roster } = derivePowerStrata(s);
      const finalRows = s.powerStructure?.factions || [];
      const seat = finalRows.find((f) => f?.isGoverning);
      // K1: the word against the one table (the one-Dominant rule after), on a copy
      const want = finalRows.map((f) => ({ power: f.power, powerLabel: powerLabelOf(f.power) })); keepOneDominant(want);
      finalRows.forEach((f, i) => { if (f.powerLabel !== want[i].powerLabel) K.K1.push({ ...tag, faction: f.faction, share: f.power, word: f.powerLabel, band: want[i].powerLabel }); });
      for (const r of roster) {
        const f = r.faction; const desc = String(f?.desc || ''); const word = r.powerLabel;
        // K2
        if ((word === 'Minor' || word === 'Suppressed') && CLAIMS.some((re) => re.test(desc))) K.K2.push({ ...tag, faction: r.name, share: r.power, word, desc: firstSentence(desc) });
        // K4
        for (const [line, name] of Object.entries(LITTLE_SAY)) if (desc.includes(line) && RANK[word] >= RANK.Significant && !(name === 'CLERGY_AT_MARGINS' && f.isGoverning)) K.K4.push({ ...tag, faction: r.name, share: r.power, word, line: name, gov: f.isGoverning === true });
        // K5 the underworld's line against the seat (only off the seat)
        if (!f.isGoverning && seat) {
          const seatAbove = (RANK[seat.powerLabel] ?? -1) > (RANK[word] ?? 99);
          if (desc.startsWith(UNDERWORLD_CLAIM) && seatAbove) K.K5.push({ ...tag, kind: 'says the seat cannot change it, the seat above', faction: r.name, word, seat: `${seat.faction} ${seat.power} ${seat.powerLabel}` });
          if (desc.startsWith(UNDERWORLD_UNDER_STRONGER_SEAT) && !seatAbove) K.K5.push({ ...tag, kind: 'says the seat is stronger, the seat not above', faction: r.name, share: r.power, word, seat: `${seat.faction} ${seat.power} ${seat.powerLabel}` });
        }
        // K6 the clergy's two lines, by the tail settler's own predicate (a non-governing card)
        if (!f.isGoverning) {
          const weighty = (RANK[word] ?? 0) >= RANK.Significant || (!!seat && Number(f.power || 0) >= Number(seat.power || 0));
          if (desc.includes(CLERGY_AT_MARGINS) && weighty) K.K6.push({ ...tag, kind: 'margins beside weight', faction: r.name, share: r.power, word, seat: seat ? `${seat.power} ${seat.powerLabel}` : null });
          if (desc.includes(CLERGY_WITH_WEIGHT) && !weighty) K.K6.push({ ...tag, kind: 'weight beside no weight', faction: r.name, share: r.power, word, seat: seat ? `${seat.power} ${seat.powerLabel}` : null });
        }
      }
      // K3: a rung the power step's settler wrote for a low word, beside a word that rose across the conservation
      const pass = passLog.find((p) => p.moved);
      for (const w of settlerLog) {
        if (w.word !== 'Minor' && w.word !== 'Suppressed') continue;
        const rung = firstSentence(w.now);
        if (rung === firstSentence(w.was)) continue;
        const fin = finalRows.find((f) => f.faction === w.faction);
        if (!fin || (RANK[fin.powerLabel] ?? -1) <= RANK[w.word] || !String(fin.desc || '').includes(rung)) continue;
        const across = pass ? pass.before.find((b) => b.faction === w.faction) : null;
        K.K3.push({ ...tag, faction: w.faction, share: fin.power, settledAt: w.word, wordBeforeConservation: across?.word ?? null, word: fin.powerLabel, rung, claimWas: firstSentence(w.was), rose: !!across && across.word !== fin.powerLabel });
      }
      // K7: a noble body's face below the band of its power's final word (the builder's census predicate), and what prints of it
      for (const f of finalRows) {
        if (f?.category !== 'noble' || f.isGoverning) continue;
        const first = (s.npcs || []).find((c) => Array.isArray(c?.memberships) && c.memberships.some((m) => m.power === f.faction && m.rank === 1));
        if (!first) continue;
        const band = NOBLE_BODY_FACE.standingBand[String(f.powerLabel || '')] || 'low';
        if ((FACE[first.influence] ?? 0) < FACE[band]) {
          const across = pass ? pass.before.find((b) => b.faction === f.faction) : null;
          K.K7.push({ ...tag, faction: f.faction, share: f.power, word: f.powerLabel, wordBefore: across?.word ?? null, face: first.name, influence: first.influence, figure: first.power, wants: band, hooks: (first.plotHooks || []).length, standingLine: cardStandingLine(first, s) });
        }
      }
      if (!job.read) continue;
      read.towns += 1;
      const [tier, culture] = job.key.split('|');
      read.tiers[tier] = (read.tiers[tier] || 0) + 1; read.cultures[culture] = (read.cultures[culture] || 0) + 1;
      read.powers += roster.length;
      for (const x of [...law1c({ record: s, tabs: recordTabs(s), town: job.key }), ...law1d({ record: s, tabs: recordTabs(s), town: job.key })]) {
        read.law1[x.law] = (read.law1[x.law] || 0) + 1;
        (K[`law1:${x.law}`] ||= []).push({ ...tag, line: String(x.line?.line || x.line || '').slice(0, 160), against: x.against, why: x.why });
      }
      const facts = factsOf(s);
      for (const text of [...stringsOf(s.npcs || []), ...stringsOf(s.history?.currentTensions)]) {
        for (const d of declared) {
          if (!d.re.test(text)) continue;
          read.declaredMatched += 1;
          if (V.declarationAdmits(V.declarationOf(d.line), facts).admitted === false) { const id = `${d.pool} :: ${d.line.text}`; read.declaredRefused[id] = (read.declaredRefused[id] || 0) + 1; }
        }
      }
      appendFileSync(ROWS, `${JSON.stringify({ town: job.key, seat: seat ? seat.faction : null, rows: roster.map((r) => ({ name: r.name, share: r.power, word: r.powerLabel, role: r.powerRole, desc: String(r.faction?.desc || '') })) })}\n`);
    }
    const counts = Object.fromEntries(Object.entries(K).map(([k, v]) => [k, { all: v.length, in525: v.filter((x) => x.in525).length }]));
    writeFileSync(process.env.OUT || '/dev/stdout', JSON.stringify({ counts, read, K }, null, 1));
  }, 3600000);
});
