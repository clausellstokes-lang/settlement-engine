/**
 * A HOOK FALSE ON ITS OWN RECORD IS NOT STORED (lane RUNG1-TRUTH unit A, 2026-11-04;
 * docs/SOAK_1000_RUNG1_2026-11-04.md §2 row 11, the dry run's row 11).
 *
 * Rung 1 found 216 of 1,000 records storing a hook the record itself contradicts: "The
 * settlement is starving. Villagers are turning to banditry…" on fed places and in cities,
 * "Someone is paying their soldiers…" with no armed force, a blockade's "21 days of reserves"
 * over 6.5 months in store. The page refused every one (`hook-truth-page` 0); the record kept
 * them. The assembly step now runs the record-level check (`hookTruthRecord.js ::
 * withoutFalseHooks`, the same walk and classifier as `hookTruthFindings`) before it stores
 * the hooks, after every draw: a false hook leaves the list's next candidate, or none.
 *
 * Seeds are the de-aliased corpus's (`scripts/audit/soak-review/corpus.mjs :: birth`).
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { birth, ensureLaws } from '../../scripts/audit/soak-review/corpus.mjs';
import { hookTruthFindings, storeTrueHooksOnly, withoutFalseHooks } from '../../src/domain/coherence/hookTruthRecord.js';
import { settlementHookFacts } from '../../src/domain/coherence/hookTruth.js';
import { rulingBodyOf } from '../../src/domain/facts/rulingBody.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { recordInvariants } from '../../src/domain/edit/recordInvariants.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { goldenCorpus, keyOf } from '../helpers/goldenMasterCorpus.js';
import { birthConfig } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';

const STARVING = 'The settlement is starving. Villagers are turning to banditry, and a merchant has offered to supply food at a price the settlement cannot pay in coin.';
const SOLDIERS = "Someone is paying their soldiers more than their salary. The soldiers aren't saying who.";

/** Every stored hook's text, the walk `hookTruthFindings` makes (crisis hooks excluded). */
function storedTexts(s) {
  const out = [];
  const take = (list) => { if (Array.isArray(list)) for (const h of list) out.push(typeof h === 'string' ? h : (h?.hook ?? h?.text ?? '')); };
  (s.npcs || []).forEach((n) => take(n?.plotHooks));
  (s.conflicts || []).forEach((c) => take(c?.plotHooks));
  (s.history?.currentTensions || []).forEach((t) => take(t?.plotHooks));
  (s.history?.historicalEvents || []).forEach((e) => take(e?.plotHooks));
  take(s.economicViability?.plotHooks);
  take(s.economicState?.safetyProfile?.plotHooks);
  return out;
}

describe('the record stores only hooks true of it', () => {
  beforeAll(async () => { await ensureLaws(); });

  // R3-CODE-C-2, ROUND-3-CUT-INCREMENT #ww-4 (HIGH): the reader's own town, born in the app's shape
  // (the stress panel off, nothing ticked). Its Great Construction stored "Something was sealed inside
  // the walls during construction, deliberately" in a thorp with no walls; the walls arm now reads
  // "inside the walls" (hookTruth.js :: WORDS.walls), so the hook is not stored and the event keeps
  // its other one. THE GUARD TOWN for the cure.
  // RE-KEYED BY IDENTITY (TAIL-CLOSE-POOLS-2, 2026-11-15): W2-FIX-DATA-5 item 3a (58376910a, ww-25) declared
  // The Great Construction `tier: ≥ village`, so no thorp is born with it and rww-thorp-calm-1 now holds no
  // event at all. The guard's identity is an unwalled town whose Great Construction stands: rww-village-calm-14,
  // the smallest app-shape town that holds it (no walls; the foreman's hook kept), found by a search of
  // rww-{hamlet,village,town,city}-calm-0..29.
  it('rww-village-calm-14: the sealed-walls hook is not stored where no walls stand, and its event keeps a hook', () => {
    const seed = 'rww-village-calm-14';
    const config = birthConfig({ ...DEFAULT_CONFIG, settType: 'village', selectedStressesRandom: false, selectedStresses: [], _randomizePriorities: true });
    const settlement = generateSettlementPipeline(config, null, { seed, customContent: {} });
    const event = (settlement.history?.historicalEvents || []).find((e) => e?.name === 'The Great Construction');
    expect(event?.plotHooks?.length).toBeGreaterThan(0);
    expect(storedTexts(settlement).filter((t) => /inside the walls during construction/.test(t))).toEqual([]);
    expect(hookTruthFindings(settlement)).toEqual([]);
  });

  // R3-CODE-C-3, ROUND-3-CUT-INCREMENT #ww-868: the reader's own towns, born in the app's shape. THE
  // GUARD TOWNS for the ruler and physician arms (hookTruth.js :: WORDS.ruler, WORDS.physician).
  const appShape = (seed) => {
    const m = seed.match(/^rww-(\w+)-([a-z_]+)-(\d+)$/);
    const config = birthConfig({ ...DEFAULT_CONFIG, settType: m[1], selectedStressesRandom: false, selectedStresses: m[2] === 'calm' ? [] : [m[2]], _randomizePriorities: true });
    return generateSettlementPipeline(config, null, { seed, customContent: {} });
  };
  const POISONING = /poisoning the ruler slowly/;
  const PHYSICIAN = /\bthe physician\b/i;
  // RE-PICKED 2026-12-22 (the grid of governments): thorp-plague_onset-1 -> -4 and metropolis-under_siege-1 -> metropolis-famine-5, the lowest of today that hold the case; the city's one lord is a crown today
  // RE-KEYED 2026-12-23 (RUN 15; the forge's figures were set for the opening, 3d53e4737e to d4c98b156a, so every seed deals another settlement): thorp-plague_onset-4 -> -101 (an Elder
  // Council whose event is The Succession Crisis, so the poisoning hook is there to refuse); city-insurgency-1 -> -81 (one lord, a Temple Steward; no Royal
  // Authority of four hundred holds the case, so the premise "one lord" is read from the ruling body); metropolis-famine-5 -> -38 (a crown and a hospital)
  it('rww-thorp-plague_onset-101 (an Elder Council): the poisoning hook is not stored, though its row excludes only `ruler: council`', () => {
    const settlement = appShape('rww-thorp-plague_onset-101');
    expect(settlement.powerStructure?.government).toBe('Elder Council');
    expect(storedTexts(settlement).filter((t) => POISONING.test(t))).toEqual([]);
    expect(hookTruthFindings(settlement)).toEqual([]);
  });
  // RE-KEYED BY IDENTITY (TAIL-CLOSE-POOLS-2, 2026-11-15): W2-FIX-DATA (b91fcfe11, "five history lines reworded
  // to presume nothing false") moved the succession hook's "and the physician knows" to "and someone in the
  // household knows". No line of the history names the physician now, so this town's poisoning hook is TRUE (one
  // lord rules, and the line presumes no healer) and is stored. The physician arm's claim, kept here: in the town
  // with one lord and no care house, no stored hook names the physician, the poisoning hook stands beside it
  // (the same event's hooks, the same filter), and the filter left nothing false. The arm itself is executed on
  // its old words in tests/domain/coherence/hookTruth.test.js.
  it('rww-city-insurgency-81 (one lord, no healer or hospital): no stored hook names the physician, and the poisoning hook, true now, is kept', () => {
    const settlement = appShape('rww-city-insurgency-81');
    expect(settlement.powerStructure?.government).toBe('Temple Stewardship');
    expect(rulingBodyOf(settlement), 'premise: one lord rules, no body').toBe(false);
    const facts = settlementHookFacts(settlement);
    expect(facts.rosterKnown && !facts.hasPhysician).toBe(true);
    const kinds = storedTexts(settlement).map((t) => (PHYSICIAN.test(t) ? 'names the physician' : POISONING.test(t) ? 'the poisoning hook' : 'another hook'));
    expectAbsentWithAnchor(kinds, 'names the physician', 'the poisoning hook', 'the physician arm at birth');
    expect(hookTruthFindings(settlement)).toEqual([]);
  });
  it('rww-metropolis-famine-38 (a crown and a hospital): the poisoning hook is still stored', () => {
    const settlement = appShape('rww-metropolis-famine-38');
    expect(settlement.powerStructure?.government).toBe('Royal Authority');
    expect(storedTexts(settlement).filter((t) => POISONING.test(t))).toHaveLength(1);
  });

  it('soak1k-28: the starving hook on a fed place is not stored, and the place keeps hooks', () => {
    const { settlement } = birth(28);
    const texts = storedTexts(settlement);
    expect(texts).not.toContain(STARVING); // anchored: the next line proves the stored hooks are non-empty
    expect(texts.length).toBeGreaterThan(0);
    expect(hookTruthFindings(settlement)).toEqual([]);
  });

  it('soak1k-476: "paying their soldiers" with no armed force is not stored', () => {
    const { settlement } = birth(476);
    expect(storedTexts(settlement).length).toBeGreaterThan(0);
    expect(storedTexts(settlement)).not.toContain(SOLDIERS); // anchored: the line above proves the place keeps stored hooks
    expect(hookTruthFindings(settlement)).toEqual([]);
  });

  it('soak1k-556: a blockade hook whose days contradict the store is not stored', () => {
    const { settlement } = birth(556);
    expect(storedTexts(settlement).some((t) => /blockades the port/.test(t))).toBe(false);
    expect(hookTruthFindings(settlement)).toEqual([]);
  });

  // V-SUMMARY-HOOKS (LANDING-6, record 28): the golden corpus's coastal-port village stored 1 viability hook
  // under a summary saying "2 plot hooks available" (the filter dropped one and left the count; TRUTH 7eb0bf0ba).
  // MOVED 2026-12-13 (STAPLE BUILD 4; signed by the nineteenth chair, N-13 point 3, under N-10 point 7 (c)): the village's
  // true summary form is now the provisioning strain's, which states no count of hooks (old: "✓ VIABLE: ... 1 operational
  // dependency ... 0 plot hooks available."; new: its own line below, its record 2 lb of 428 uncovered). The case asserts
  // the stored count where the form states one and pins the village's line where it states none; the count is still
  // proved on `village|germanic|mountain|road`, whose dependency form states "1 plot hook available" beside 1 stored hook.
  it('village|germanic|coastal|port: the viability summary states the stored hook count where its form states one', () => {
    const born = (/** @type {string} */ key) => {
      const row = goldenCorpus().find((each) => keyOf(each) === key);
      const { _seed: grain, ...cfg } = row;
      return generateSettlementPipeline(cfg, null, { seed: grain, customContent: {} });
    };
    const village = born('village|germanic|coastal|port|civilized|golden-master-v3');
    expect(village.economicViability.summary).toBe('△ VIABLE WITH PROVISIONING STRAIN: 1% of daily food need remains uncovered.');
    expect(village.economicViability.summary).not.toMatch(/plot hooks? available/); // anchored: the line above pins the village's form
    const counted = born('village|germanic|mountain|road|civilized|golden-master-v3');
    const stated = Number(/(\d+)\s+plot hooks? available/.exec(counted.economicViability.summary)?.[1]);
    expect(counted.economicViability.plotHooks.length).toBeGreaterThan(0);
    expect(stated).toBe(counted.economicViability.plotHooks.length);
    for (const settlement of [village, counted]) expect(recordInvariants(settlement).map((each) => each.id)).not.toContain('V-SUMMARY-HOOKS'); // anchored: the lines above prove one summary states the stored hook count, the very thing V-SUMMARY-HOOKS checks
  });

  it('the receipt\'s battery no longer finds a record hook on soak1k-28', () => {
    const { settlement } = birth(28);
    const battery = settlement.generationCoherenceReceipt.judgments.find((j) => j.id === 'record_coherence_battery');
    expect(battery).toBeTruthy();
    expect((battery?.findings || []).map((f) => f.path)).not.toContain('battery.hook-truth-record'); // anchored: the line above proves the battery judgment is on the receipt
  });
});

describe('withoutFalseHooks — the filter after the draw', () => {
  const fed = (hooks, npcHooks = []) => ({
    name: 'Testholm',
    tier: 'village',
    economicState: { foodSecurity: { label: 'Secure', storageMonths: 12 } },
    defenseProfile: { institutions: { militia: [{ name: 'Militia' }] } },
    institutions: [],
    config: { magicExists: true },
    npcs: [{ name: 'Ada', plotHooks: npcHooks }],
    economicViability: { plotHooks: hooks.map((hook) => ({ hook, severity: 'high' })) },
  });
  const TRUE = 'The miller and the smith have stopped speaking, and the whole place is taking sides.';

  it('keeps the true hooks in their order and drops the false one', () => {
    const record = fed([TRUE, STARVING, 'A second true line about the ferry.']);
    const next = storeTrueHooksOnly(record);
    expect(next.economicViability.plotHooks.map((h) => h.hook)).toEqual([TRUE, 'A second true line about the ferry.']);
    expect(record.economicViability.plotHooks).toHaveLength(3); // never mutated in place
  });

  it('a record whose hooks are all true comes back by reference, with no patch', () => {
    const record = fed([TRUE], [TRUE]);
    expect(withoutFalseHooks(record)).toEqual({ dropped: 0, patch: {} });
    expect(storeTrueHooksOnly(record)).toBe(record);
  });

  // V-SUMMARY-HOOKS (LANDING-6, record 28; the chair's ruling 2): the viability summary's "N plot hooks
  // available" is re-derived from the SURVIVING hooks, never left at the pre-filter count.
  it('the viability summary counts the hooks that survive the filter', () => {
    const record = fed([TRUE, STARVING]);
    record.economicViability = { ...record.economicViability, viable: true, issues: [],
      dependencies: [{ severity: 'dependency', title: 'Grain' }], metrics: { foodBalance: { dailyNeed: 10, deficit: 0 } },
      summary: '✓ VIABLE: Settlement can survive but has 1 operational dependency that require active management. 2 plot hooks available.' };
    const next = storeTrueHooksOnly(record);
    expect(next.economicViability.plotHooks).toHaveLength(1);
    expect(next.economicViability.summary).toBe('✓ VIABLE: Settlement can survive but has 1 operational dependency that require active management. 1 plot hooks available.');
  });

  it('an NPC row is copied only when its own hook leaves it', () => {
    const record = fed([TRUE], [STARVING, TRUE]);
    const next = storeTrueHooksOnly(record);
    expect(next.npcs[0].plotHooks).toEqual([TRUE]);
    expect(next.economicViability).toBe(record.economicViability);
  });
});
