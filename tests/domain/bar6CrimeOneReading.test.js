/**
 * bar6CrimeOneReading.test.js — BAR6-CRIME (BRIEF-BAR6's BAR6-CRIME section and B2/L4; vetoable by the owner): CRIME AND THE
 * FORCE THAT KEEPS ORDER HAVE ONE READING, kept as a guard. The auditors' rules (`tests/helpers/pageLaws/law9.mjs`: 9a.wave,
 * 9a.structure, 9a.contested, 9a.watch, 9a.militia, 9a.lawless, 9a.pay; seat D's 8e.crime; seat F's 10b and 10e-pay; seat C's
 * 6d-paid), their claims spelled as those detectors spell them, read over births on the lines the page prints (the Defense
 * display's readers, the stored hooks and services), against the one fact each now reads:
 *   `facts/lawBand.js :: crimeWaveStands` and `crimeWaveCoordinated`; `facts/criminalStructureKey.js :: criminalStructureKeyOf`;
 *   `facts/orderForce.js :: orderForceOf`; `display/crisisStoppedRow.js :: rowMarkText`; `facts/defence.js :: defenceOf`.
 *   (a) ZERO over the wide read's 150 towns (seeds `bar0-<shape>-rand-<27..41>`, the population whose standing rows are the
 *       controls);
 *   (b) A POSITIVE CONTROL from each rule's real row: the STORED line (the draw is not moved) still fires the claim beside its
 *       fact; the printed line is the twin; a DM's own line prints as written;
 *   (c) KEEP: where the fact does not refuse the line, the drawn line prints as drawn.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';
import { criminalOpMark, deriveCriminalStructure, deriveDefenseVulnerabilities, deriveGuardAssessment, deriveSafetyLine } from '../../src/domain/display/defenseDisplay.js';
import { DIFFUSE_NOTE_COORDINATED, FUNDED_EMBATTLED_SHOWN, MILITIA_TURNS_OUT, guardLineUnderTheForce, safetyLineAsPrinted } from '../../src/domain/display/guardLineUnderTheLaw.js';
import { crimeWaveCoordinated, crimeWaveStands } from '../../src/domain/facts/lawBand.js';
import { crimeWaveStands as crimeWaveShown } from '../../src/domain/display/foundationBandShown.js';
import { criminalStructureKeyOf } from '../../src/domain/facts/criminalStructureKey.js';
import { orderForceOf } from '../../src/domain/facts/orderForce.js';
import { courtHoldersOf, defenceOf } from '../../src/domain/facts/defence.js';
import { rowMarkText } from '../../src/domain/display/crisisStoppedRow.js';
import { liveInstitutions } from '../../src/domain/institutions/institutionRoster.js';
import { FUNDED_EMBATTLED } from '../../src/generators/structuralValidator.js';
import { applyUserEdit } from '../../src/domain/userEdits.js';
import { atomHolds } from '../../src/domain/facts/factVocabulary.js';
import { factsOf } from '../../src/domain/facts/factsOf.js';

const SIZE = '(thorp|hamlet|village|town|city|metropolis)';
/** CENSUS-3 seedcfg.mjs, its bar0 arm verbatim (as `bar5SafetyLawBand.test.js` spells it). @param {string} seed */
const cfgFor = (seed) => {
  const m = /** @type {RegExpMatchArray} */ (seed.match(new RegExp(`^bar0-${SIZE}-([a-z_+]+)-([a-z_]+)-(\\d+)$`)));
  const st = m[2] === 'calm' ? [] : m[2].split('+');
  const route = m[3] === 'rand' ? {} : { tradeRouteAccess: m[3] };
  return birthConfig({ ...DEFAULT_CONFIG, ...route, settType: m[1], selectedStressesRandom: false, selectedStresses: st, _randomizePriorities: true });
};
/** @type {Map<string, any>} */ const towns = new Map();
const town = (/** @type {string} */ seed) => {
  if (!towns.has(seed)) towns.set(seed, generateSettlementPipeline(cfgFor(seed), null, { seed, customContent: {} }));
  return towns.get(seed);
};
const SHAPES = ['thorp-calm', 'hamlet-calm', 'hamlet-under_siege', 'village-famine', 'village-calm', 'town-calm', 'town-occupied', 'city-under_siege+famine', 'city-wartime', 'metropolis-calm'];
/** The wide read's 150 (BRIEF-BAR6-AUDIT "The populations"). */
const WIDE = SHAPES.flatMap((s) => Array.from({ length: 15 }, (_, i) => `bar0-${s}-rand-${27 + i}`));

// ── the auditors' claims, spelled as their detectors spell them (law9.mjs; D's 8e.crime; F's 10b, 10e-pay; C's 6d-paid) ──
const CRIME_KEPT_DOWN = /\b(enforcement keeps it down and keeps it from growing|keeps the streets quiet because trouble brings the law|Crime exists but is well-managed)\b/;
const NO_ORG = /\b(organized crime has found no foothold|comes from lone thieves, not a gang|There is no gang at .+?, only lone thieves|The thieves at .+? work alone|there is no boss to threaten or to bribe|with no gang behind it|with nothing to threaten and nobody to buy|with nobody in charge to threaten or buy off)\b/;
const LIMITED_ORG = /\borganized crime has a limited foothold\b/;
const PAPER = /\bexists? on paper\b/;
const MILITIA_PRESENT = /\bThe militia is present and responsive\b/;
const WELL_PAID = /\b(are well paid, well equipped|watch are well paid|is well paid, well equipped)\b/;
const PRESENT_AND_PAID = /\bforces are present and paid\b/;
const HOOK_HIS_SEX = /\bthe same man\b|\bHe's authorizing\b/;
const OUTBID = /\bThe law here is slow and easily outbid\b/;

/** The lines one town prints that these rules read. @param {any} t */
const printed = (t) => {
  const structure = deriveCriminalStructure(t);
  return {
    safety: String(deriveSafetyLine(t, { audience: 'owner' }) ?? ''),
    guard: String(deriveGuardAssessment(t, { audience: 'owner' }) ?? ''),
    structureKey: structure?.key ?? null,
    note: String(structure?.note ?? ''),
    reasons: deriveDefenseVulnerabilities(t).map((v) => String(v.reason ?? '')),
    hooks: (t.economicState?.safetyProfile?.plotHooks || []).map((h) => String(typeof h === 'string' ? h : h?.text ?? '')),
    services: Object.values(t.availableServices || {}).flat().filter((s) => s && typeof s === 'object'),
  };
};
/** Every instance of the rules on one town (empty is the law). @param {any} t */
const instances = (t) => {
  const p = printed(t);
  /** @type {string[]} */ const out = [];
  const key = criminalStructureKeyOf(t) ?? 'none';
  const f = orderForceOf(t);
  if (crimeWaveStands(t) && CRIME_KEPT_DOWN.test(`${p.safety} ${p.note}`) && /keeps the streets quiet/.test(p.note)) out.push(`9a.wave: ${p.note}`);
  if ((key === 'organized' || key === 'semi-organized') && NO_ORG.test(p.safety)) out.push(`9a.structure: ${p.safety}`);
  if (key === 'organized' && LIMITED_ORG.test(p.safety)) out.push(`9a.structure: ${p.safety}`);
  if (crimeWaveCoordinated(t) && (NO_ORG.test(p.safety) || NO_ORG.test(p.note))) out.push(`9a.contested: ${p.safety} | ${p.note}`);
  if (PAPER.test(p.guard) && f.kept && f.houses.some((h) => !rowMarkText(t, 'house', /** @type {never} */ (h)))) out.push(`9a.watch: ${p.guard}`);
  if (MILITIA_PRESENT.test(p.safety) && f.count.militia > 0 && f.count.garrison + f.count.watch === 0) out.push(`9a.militia: ${p.safety}`);
  if (f.payCut && WELL_PAID.test(p.guard)) out.push(`9a.pay: ${p.guard}`);
  for (const r of p.reasons) if (PRESENT_AND_PAID.test(r) && !f.paid) out.push(`6d-paid: ${r}`);
  for (const h of p.hooks) if (HOOK_HIS_SEX.test(h)) out.push(`10b: ${h}`);
  const d = defenceOf(t);
  // the court that SITS, the fact the row itself reads since BAR8-K-WATCH (`serviceRollMaterialization.js :: lawlessRow`), never a hall's name
  for (const s of p.services) if (courtHoldersOf(t).length > 0 && d.prison && OUTBID.test(String(/** @type {any} */ (s).desc ?? ''))) out.push(`9a.lawless: ${/** @type {any} */ (s).desc}`);
  for (const name of t.economicState?.safetyProfile?.criminalInstitutions || []) {
    const house = liveInstitutions(t).find((h) => String(h?.name ?? '').toLowerCase() === String(name).toLowerCase());
    const mark = house ? rowMarkText(t, 'house', /** @type {never} */ (house)) : null;
    if (mark && criminalOpMark(t, name) !== mark) out.push(`8e.crime: ${name}`);
  }
  return out;
};

beforeAll(async () => { await loadGenerationLawPayloads(); }, 120_000);

describe('BAR6-CRIME: crime and the force that keeps order have one reading', () => {
  test('(a) zero instances over the wide read\'s 150, rule by rule', () => {
    const failures = collectSeedFailures(WIDE, (seed) => {
      expect(instances(town(seed)), seed).toEqual([]);
    });
    expectNoSeedFailures(failures);
  }, 900_000);

  test('(b) the crime wave has ONE exported reading, and the vocabulary reads it', () => {
    const wave = { history: { currentTensions: [{ type: 'crime_wave', plotHooks: ['The crime wave is coordinated by someone who needs a pretext'] }] } };
    const calm = { history: { currentTensions: [{ type: 'famine' }] } };
    expect(crimeWaveShown, 'the display re-exports the fact').toBe(crimeWaveStands);
    expect([crimeWaveStands(wave), crimeWaveCoordinated(wave), crimeWaveStands(calm), crimeWaveCoordinated(calm)]).toEqual([true, true, false, false]);
    expect([atomHolds('crime wave', factsOf(/** @type {never} */ (wave))), atomHolds('crime wave', factsOf(/** @type {never} */ (calm)))]).toEqual([true, false]);
  });

  test('(c) the positive controls: each real row\'s stored line fires; the printed line is its twin', () => {
    // C131929 / C143085 (9a.structure): the stored Safe line's "limited foothold" beside an organised syndicate
    // RE-KEYED 2026-12-25: rand-36 -> rand-2, why: 36 draws another of the pool's lines now; the lowest of its family with one ring that draws this one
    const m36 = town('bar0-metropolis-calm-rand-2');
    expect(criminalStructureKeyOf(m36)).toBe('organized');
    expect(m36.economicState.safetyProfile.safetyDesc, 'C131929: the draw is not moved').toMatch(LIMITED_ORG);
    expect(deriveSafetyLine(m36, { audience: 'owner' })).toContain('organized crime answers to one ring.');
    // a DM's own line is printed as written
    const edited = structuredClone(m36);
    applyUserEdit(edited, 'economicState.safetyProfile.safetyDesc', m36.economicState.safetyProfile.safetyDesc);
    expect(deriveSafetyLine(edited, { audience: 'owner' }), 'a DM\'s own line').toBe(m36.economicState.safetyProfile.safetyDesc);
    // C154050 (9a.contested, HK1): the diffuse note beside the coordinated hook speaks of appearances
    // HOOKS-CURES-C2 step 6 (PAGE-12's ruling 13): reseated from bar0-thorp-calm-rand-34, whose stored hooks no longer hold
    // the coordinated line (the pool draws it by key, mixed since cure C); rand-8 is the first of thorp-calm 0..599 born
    // diffuse AND coordinated (14 of 600: 8, 28, 54, 115, 154, 182, 247, 310, 315, 347, 551, 552, 587, 594).
    // RE-AIMED 2026-12-23 (81215189b0: every major power that something supports stands): a criminal power is counted in every place of today that keeps
    // a coordinated crime (0 of 600 thorp-calm, 320 hamlet-calm, 207 village-calm diffuse AND coordinated), so the thorp is born under the seat
    // law before, where it is still the first of its family
    const t8 = generateSettlementPipeline({ ...cfgFor('bar0-thorp-calm-rand-8'), _seatLawVersion: 2 }, null, { seed: 'bar0-thorp-calm-rand-8', customContent: {} });
    expect([criminalStructureKeyOf(t8), crimeWaveCoordinated(t8)]).toEqual(['diffuse', true]);
    expect(deriveCriminalStructure(t8)?.note).toBe(DIFFUSE_NOTE_COORDINATED);
    // C200637 (9a.watch): the stored guard line "exists on paper" beside a working rota watch
    const v28 = town('bar0-village-calm-rand-28');
    expect(v28.economicState.safetyProfile.guardEffectivenessDesc, 'C200637: the draw is not moved').toMatch(PAPER);
    expect(deriveGuardAssessment(v28, { audience: 'owner' })).toMatch(/^The local watch is thinly kept\b/);
    // C199950 (9a.militia): the Safe line beside a militia alone
    // RE-AIMED 2026-12-23 (3d53e4737e: what stands where): was bar0-village-calm-rand-27, which draws another line now; the lowest of its family with a militia alone that draws it
    // RE-KEYED 2026-12-25: rand-24 -> rand-31, why: 24 draws another line now; the lowest of its family with a militia alone that draws it
    const v27 = town('bar0-village-calm-rand-31');
    expect(v27.economicState.safetyProfile.safetyDesc).toMatch(MILITIA_PRESENT);
    expect(deriveSafetyLine(v27, { audience: 'owner' })).toContain(MILITIA_TURNS_OUT);
    // C51048 (9a.pay, 10e-pay): "well paid" beside the commander's own pay cut
    // BORN UNDER LAW 1 (THE FLIP, CLOSE-6 F-JOIN-2, 2026-11-23; the chair's ruling on the STOP, the bar4 (e2) form): this control's
    // case, a person under arms saying the pay is cut beside a stored "well paid" guard line, is extinct lit: it holds on none of
    // 2,700 lit births searched (bar0-city-wartime-rand 0..899, and 0..199 of each other shape of the wide read: thorp-calm,
    // hamlet-calm, hamlet-under_siege, village-famine, village-calm, town-calm, town-occupied, city-under_siege+famine,
    // metropolis-calm). PLAUSIBLE, by reading: the fortune law's purse lifts the pay where it was cut, so the pay-cut card and the
    // well-paid line no longer meet. Under both laws at 1 the city is the one the row was read on. The other controls stay lit.
    const w31 = generateSettlementPipeline({ ...cfgFor('bar0-city-wartime-rand-31'), _seatLawVersion: 1, _fortuneLawVersion: 1 }, null, { seed: 'bar0-city-wartime-rand-31', customContent: {} });
    expect(orderForceOf(w31).payCut, 'C51048: a person under arms says the pay is cut').toBe(true);
    expect(w31.economicState.safetyProfile.guardEffectivenessDesc).toMatch(WELL_PAID);
    expect(deriveGuardAssessment(w31, { audience: 'owner' })).toContain('though the pay for keeping order is being cut');
    // C203044 (6d-paid): "present and paid" where only volunteers stand
    const v31 = town('bar0-village-calm-rand-31');
    expect(FUNDED_EMBATTLED_SHOWN).toBe(FUNDED_EMBATTLED);
    expect((v31.structuralViolations || []).some((v) => String(v?.reason).startsWith(FUNDED_EMBATTLED)), 'C203044: the stored reason').toBe(true);
    expect(orderForceOf(v31).volunteers).toBe(true);
    expect(deriveDefenseVulnerabilities(v31).map((v) => String(v.reason)).find((r) => r.startsWith('Embattled region.'))).toMatch(/^Embattled region\. Fortification is kept and volunteers turn out\b/);
    // C8633 (8e.crime): the smuggling network listed under a siege takes its card's mark, and that is none: RE-AIMED (SIEGE 1;
    // the owner's word of 02:36 UTC on 2026-12-22), a siege does not stop smuggling
    const s30 = town('bar0-city-under_siege+famine-rand-30');
    expect(s30.economicState.safetyProfile.criminalInstitutions).toContain('Smuggling Network');
    expect(criminalOpMark(s30, 'Smuggling Network')).toBe(null);
    // C43177 (9a.wave): the ring's "keeps the streets quiet" is refused beside a crime wave; the next vantage in rank
    // prints (point 121: the town's rank heads with the streets vantage, RING-2 > RING-4 > RING-1 > RING-3)
    // RE-AIMED 2026-12-23 (3f08e515fe: the past): was bar0-city-wartime-rand-28, which holds no crime wave now; the lowest of its family with a wave and one
    // ring whose rank heads with the streets vantage and holds this one next (read below: without the wave, the streets vantage prints)
    const w42 = town('bar0-city-wartime-rand-42');
    const calm42 = { ...w42, history: { ...w42.history, currentTensions: w42.history.currentTensions.filter((x) => x?.type !== 'crime_wave') } };
    expect(deriveCriminalStructure(calm42)?.note, 'the rank heads with the streets vantage').toMatch(/keeps the streets quiet/);
    expect([crimeWaveStands(w42), criminalStructureKeyOf(w42)]).toEqual([true, 'organized']);
    // ROUND 1 (2026-12-25): every vantage claims quiet for fear of the law, so beside a crime wave the note that claims none prints
    expect(deriveCriminalStructure(w42)?.note).toMatch(/^One criminal ring decides what crime is allowed here\. Its rules are predictable and it can be bargained with; it lives on protection money\.$/);
  }, 600_000);

  test('(d) KEEP: where the fact does not refuse the line, the drawn line prints as drawn', () => {
    const quiet = { history: { currentTensions: [] }, institutions: [{ name: 'Garrison' }], npcs: [] };
    for (const line of ['Crime exists but is well-managed. There is a garrison to call on. Petty theft is the primary risk; organized crime has found no foothold.',
      'The garrison is well paid, well equipped and patrols properly. They come when called, and though some take bribes, it is not the custom.']) {
      expect(guardLineUnderTheForce(line, quiet), line).toBe(line);
    }
    expect(safetyLineAsPrinted('Petty theft is the primary risk; organized crime has found no foothold.', quiet)).toBe('Petty theft is the primary risk; organized crime has found no foothold.');
  });
});
