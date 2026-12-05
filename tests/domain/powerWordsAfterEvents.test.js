/**
 * powerWordsAfterEvents.test.js — POWER WORDS (the fifteenth chair's ruling M3 (a) of 2026-12-05): AFTER AN EVENT WRITES A SHARE,
 * THE WORD ON THE RECORD IS THE LADDER OF THE STORED SHARE, in the same session, without a reload. The writers of a share after
 * birth, each by its real door, on a born town (pw-city-1, calm):
 *   - `domain/rulingPower.js :: transferRulingPower` (the winner's +6), through the store's own path (`applyEvent`
 *     CHANGE_RULING_POWER, `events/mutateWorld.js :: changeRulingPower`) and through the world pulse's power transfer;
 *   - `worldPulse/applyWorldPulseFactionRoster.js` :: bumpRosterFactionPower (institution_capture) and
 *     :: shiftRosterFactionPower (faction_power_shift), through `applyWorldPulseOutcomes`;
 *   - `worldPulse/applyWorldPulseOccupationAuthority.js :: installOccupationAuthority` and `:: liftOccupationAuthority`;
 *   - `domain/timeProgression.js :: advanceTime` (a faction's power delta).
 * The word only: whether the shares sum to 100 after such an event is not this file's (the chair's M3 (b), measured apart).
 * An old-shape family (a word in `power`, the saves of 2026-04..07) is relabelled by none of them; see powerWordsAtLoad.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { createSettlementSlice } from '../../src/store/settlementSlice.js';
import { applyWorldPulseOutcomes } from '../../src/domain/worldPulse/applyWorldPulse.js';
import { installOccupationAuthority, liftOccupationAuthority } from '../../src/domain/worldPulse/applyWorldPulseOccupationAuthority.js';
import { advanceTime } from '../../src/domain/timeProgression.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { keepOneDominant, powerLabelOf } from '../../src/domain/factions/powerBands.js';

const NOW = '2026-12-05T00:00:00.000Z';
const stub = () => ({ auth: { user: null, tier: 'free', loading: false }, config: { settType: 'city' }, institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {}, customContent: {}, importedNeighbour: null, campaigns: [], campaignsLoaded: true, setCampaignRegionalGraph: () => {}, isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {} });
const makeStore = () => create(immer((/** @type {any[]} */ ...a) => ({ ...stub(), .../** @type {any} */ (createSettlementSlice)(...a) })));
/** @param {any} s @param {any} outcome @param {any} [worldState] */
const pulse = (s, outcome, worldState = {}) => applyWorldPulseOutcomes(/** @type {any} */ ({
  snapshot: { regionalGraph: { edges: [], channels: [] }, settlements: [{ id: 's1', name: s.name, settlement: s }], campaign: {} },
  worldState: { stressors: [], npcStates: {}, proposals: [], ...worldState },
  regionalGraph: { edges: [], channels: [] },
  settlementMap: new Map([['s1', { saveId: 's1', save: { name: s.name }, settlement: s }]]),
  outcomes: [outcome], tick: 4, now: NOW, advanceNewsTick: false, advanceRegionalImpacts: false,
})).settlementUpdates.find((/** @type {any} */ e) => e.saveId === 's1')?.settlement;
/** Rows whose word is not the ladder of their stored share (then one Dominant). @param {any} s */
const staleOf = (s) => {
  const rows = s?.powerStructure?.factions || [];
  const want = rows.map((/** @type {any} */ f) => ({ power: f.power, powerLabel: powerLabelOf(f.power) }));
  keepOneDominant(want);
  return rows.filter((/** @type {any} */ f, /** @type {number} */ i) => f.powerLabel !== want[i].powerLabel).map((/** @type {any} */ f) => `${f.faction} ${f.power} ${f.powerLabel}`);
};
/** @type {any} */ let town;
/** @type {any} */ let rival;
/** @type {any} */ let weakest;
const copy = () => JSON.parse(JSON.stringify(town));

describe('POWER WORDS · the word after an event writes a share', () => {
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    town = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: 'city', selectedStressesRandom: false, selectedStresses: [], _randomizePriorities: true }), null, { seed: 'pw-city-1', customContent: {} });
    const rows = town.powerStructure.factions;
    // the birth's own words set to the ladder here (by the two exported pieces), so a stale word after an event is the event's
    for (const f of rows) f.powerLabel = powerLabelOf(f.power);
    keepOneDominant(rows);
    expect(staleOf(town)).toEqual([]);
    rival = [...rows].filter((f) => !f.isGoverning).sort((a, b) => b.power - a.power)[0];
    weakest = [...rows].sort((a, b) => a.power - b.power)[0];
  }, 120000);

  it('the store\'s CHANGE_RULING_POWER (transferRulingPower): the word is the ladder\'s, in the same session', () => {
    const store = makeStore();
    store.setState((/** @type {any} */ st) => { st.settlement = copy(); st.lastSeed = 'pw-city-1'; });
    const r = store.getState().applyEvent({ id: 'pw-ev', type: 'CHANGE_RULING_POWER', targetId: rival.faction, payload: { cause: 'coup' }, cause: 'player_action' });
    expect(r.ok).toBe(true);
    const after = store.getState().settlement;
    expect(after.powerStructure.factions.find((/** @type {any} */ f) => f.faction === rival.faction).power).toBe(rival.power + 6);
    expect(staleOf(after)).toEqual([]);
  });

  it('the world pulse: a power transfer, an institution capture, a power shift', () => {
    const coup = pulse(copy(), { id: 'coup.pw', type: 'power_transfer', candidateType: 'coup_succeeded', applyMode: 'auto', targetSaveId: 's1', severity: 0.6, headline: 'x', summary: 'x', reasons: [], powerTransfer: { toPowerName: rival.faction, cause: 'coup', tick: 4, losers: [] } });
    const capture = pulse(copy(), { id: 'cap.pw', type: 'faction', candidateType: 'faction_institution_capture', applyMode: 'auto', targetSaveId: 's1', severity: 0.6, headline: 'x', summary: 'x', reasons: [], proposalPayload: { kind: 'institution_capture', settlementId: 's1', factionId: 'a' }, metadata: { factionName: weakest.faction } });
    const shift = pulse(copy(), { id: 'fps.pw', type: 'faction', candidateType: 'faction_power_shift', applyMode: 'auto', targetSaveId: 's1', severity: 0.6, headline: 'x', summary: 'x', reasons: [], proposalPayload: { kind: 'faction_power_shift', settlementId: 's1', factionId: 'a', rivalFactionId: 'b' }, metadata: { factionName: weakest.faction } }, { factionStates: { b: { name: rival.faction } } });
    for (const [name, s] of /** @type {Array<[string, any]>} */ ([['transfer', coup], ['capture', capture], ['shift', shift]])) {
      expect(s, name).toBeTruthy();
      expect(JSON.stringify(s.powerStructure.factions.map((/** @type {any} */ f) => f.power)), `${name} moved a share`).not.toBe(JSON.stringify(town.powerStructure.factions.map((/** @type {any} */ f) => f.power)));
      expect(staleOf(s), name).toEqual([]);
    }
  });

  it('an occupation installed and lifted', () => {
    const held = installOccupationAuthority(copy(), 'The Iron Legion');
    expect(held.powerStructure.factions.some((/** @type {any} */ f) => f.faction === 'The Iron Legion')).toBe(true);
    expect(staleOf(held)).toEqual([]);
    const lifted = liftOccupationAuthority(held, { toPowerName: 'The Iron Legion' });
    expect(staleOf(lifted)).toEqual([]);
  });

  it('time advanced under a condition that moves a power (advanceTime\'s faction deltas)', () => {
    // a criminal power planted at a share a month of plague lifts across a rung (the black-market line: power +4)
    const s = copy();
    s.powerStructure.factions.push({ faction: "Thieves' Guild", category: 'criminal', power: 8, powerLabel: 'Suppressed', isGoverning: false });
    expect(staleOf(s)).toEqual([]);
    const { newSettlement } = advanceTime(s, { activeConditions: ['plague'], interval: 'one_month' });
    const thieves = newSettlement.powerStructure.factions.find((/** @type {any} */ f) => f.faction === "Thieves' Guild");
    expect(thieves.power).toBeGreaterThanOrEqual(10);
    expect(staleOf(newSettlement)).toEqual([]);
  });
});
