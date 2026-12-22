/**
 * tests/security/playersFeedFactionIdTwin.test.js — THE PLAYERS' FEED TAKES THE REALM'S OWN FACTION ID (JOIN-DEBTS, the
 * sixteenth chair's ruling of 2026-12-06 on the observed-shape reds of the fourth join).
 *
 * `realmEntityWeb.js` splits the id's FORM (`realmFactionPulseIdOfName`: a plain name and the index, no object read) from
 * its READS (`realmFactionPulseId`: the row's id, faction, name, label, then the form). The players' feed
 * (`playersFeedAtRest.js`) hands the form a power's own `faction` and no longer hands the helper a powers row, so the
 * observed-shape detector keeps seeing the helper's reads on the one shape it was built for. This file proves the split
 * moved no id, on born towns and on pulsed campaigns: (1) for EVERY `powerStructure.factions` row, the form over the row's
 * `faction` equals the helper over the row; (2) for EVERY hidden power, the feed strips the helper's id from a list and
 * empties a field that is it. Every loop collects its cases and asserts once.
 *
 * @manifest scripts/mutation-coverage-manifest.json (the sweep plant hands the feed the power's `name` instead of its
 * `faction`; arm (2) must red)
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { printRecordOf } from '../../src/domain/display/printRecord.js';
import { playersFeedAtRest } from '../../src/domain/display/playersFeedAtRest.js';
import { realmFactionPulseId, realmFactionPulseIdOfName } from '../../src/domain/dossier/realmEntityWeb.js';
import { advanceCampaignWorld } from '../../src/domain/worldPulse/index.js';
import { ensureRegionalGraph } from '../../src/domain/region/index.js';

/** The older law: a settlement saved under it may hold a hidden power of the forge's own; one of today holds none. The rule stands for the older ones. */
const OLDER = { _seatLawVersion: 2 };
const born = (seed, tier, priorityCriminal = 50, law = {}) => generateSettlementPipeline({ ...birthConfig({ ...DEFAULT_CONFIG, settType: tier, priorityCriminal }), ...law }, null, { seed });
const BIRTHS = [['pf-crim-53', 'metropolis', 62], ['pf-crim-137', 'metropolis', 76], ['pf-metropolis-70', 'metropolis', 50],
  ['twin-city-1', 'city', 85], ['twin-town-2', 'town', 85], ['twin-village-3', 'village', 50]];
const TOPO = [
  ['trade', [['trade_dependency', 'a', 'b'], ['trade_route', 'b', 'c'], ['trade_route', 'c', 'd']], [{ id: 'ws.route.a', type: 'trade_disruption', severity: 0.7, affectedSettlementIds: ['a', 'b'] }]],
  ['underworld', [['trade_dependency', 'a', 'b'], ['political_authority', 'b', 'c'], ['military_protection', 'c', 'd']], [{ id: 'ws.crime.c', type: 'racket', severity: 0.6, affectedSettlementIds: ['c'] }]],
];
const IDS = ['a', 'b', 'c', 'd'];
const TIERS = ['town', 'city', 'metropolis', 'village'];

/**
 * The sample, DERIVED from the producers (births, then pulsed campaigns): every member as the feed reads it, the owner's
 * print record. @returns {Promise<Array<{ id: string, settlement: any }>>}
 */
async function sampleOf() {
  await loadGenerationLawPayloads();
  const members = [];
  for (const [seed, tier, crim] of BIRTHS) members.push({ id: `birth-${seed}`, settlement: born(seed, tier, crim, OLDER) }); // seed-loop: collected
  for (const crim of [62, 85]) for (const [tid, channels, stressors] of TOPO) { // seed-loop: collected
    const cid = `twin-${tid}-${crim}`;
    let saves = IDS.map((id, i) => ({ id: `${cid}-${id}`, name: `${cid}-${id}`, phase: 'canon', campaignState: { phase: 'canon', eventLog: [], locks: {} }, settlement: born(`tw-${cid}-${id}`, TIERS[i], crim) }));
    const ids = saves.map((s) => s.id);
    let campaign = { id: cid, name: cid, settlementIds: ids, worldState: { rngSeed: `${cid}-seed`, tick: 0, stressors },
      regionalGraph: ensureRegionalGraph({ channels: channels.map(([type, from, to]) => ({ type, from: `${cid}-${from}`, to: `${cid}-${to}`, status: 'confirmed' })) }), wizardNews: { currentTick: 0, entries: [] } };
    for (let i = 0; i < 6; i++) {
      const r = advanceCampaignWorld({ campaign, saves, interval: 'one_month', now: `2026-03-01T00:${String(i).padStart(2, '0')}:00.000Z` });
      if (!r) break;
      campaign = { ...campaign, worldState: r.worldState, regionalGraph: r.regionalGraph, wizardNews: r.wizardNews };
      saves = saves.map((x) => { const u = r.settlementUpdates.find((y) => String(y.saveId) === String(x.id)); return u ? { ...x, settlement: u.settlement } : x; });
    }
    for (const s of saves) members.push({ id: s.id, settlement: s.settlement });
  }
  return members.map((m) => ({ id: m.id, settlement: printRecordOf(m.settlement, { audience: 'owner' }) }));
}

/** @type {Array<{ id: string, settlement: any }>} */
let MEMBERS;
beforeAll(async () => { MEMBERS = await sampleOf(); }, 600000);

const rowsOf = (m) => (Array.isArray(m.settlement?.powerStructure?.factions) ? m.settlement.powerStructure.factions : []);

describe('the players\' feed takes the realm\'s own faction id (the form split from the reads)', () => {
  test('(1) for every powers row, the form over the row\'s own `faction` is the helper over the row', () => {
    const differ = [];
    let rows = 0;
    for (const m of MEMBERS) {
      rowsOf(m).forEach((row, index) => {
        rows += 1;
        const form = realmFactionPulseIdOfName(m.id, row?.faction, index);
        const helper = realmFactionPulseId(m.id, row, index);
        if (form !== helper) differ.push(`${m.id}#${index}: form ${form} vs helper ${helper}`);
      });
    }
    expect(differ).toEqual([]);
    expect(rows, 'the sample holds powers rows').toBeGreaterThan(60);
  });

  test('(2) for every hidden power, the feed strips the helper\'s id from a list and empties a field that is it', () => {
    const leaked = [];
    let hidden = 0;
    for (const m of MEMBERS) {
      rowsOf(m).forEach((row, index) => {
        if (row?.hidden !== true) return;
        hidden += 1;
        const id = realmFactionPulseId(m.id, row, index);
        const e = { id: `wn.${m.id}.${index}`, tick: 1, headline: 'A quiet season at the crossroads.', summary: '', significance: 'major',
          factionIds: [id, 'elsewhere:keep'], sourceEventId: id };
        const [out] = playersFeedAtRest([e], [m]);
        if (!out || JSON.stringify(out.factionIds) !== JSON.stringify(['elsewhere:keep']) || out.sourceEventId !== null) {
          leaked.push(`${m.id}#${index} (${id}): ${JSON.stringify(out && { factionIds: out.factionIds, sourceEventId: out.sourceEventId })}`);
        }
      });
    }
    expect(leaked).toEqual([]);
    expect(hidden, 'the sample holds hidden powers').toBeGreaterThan(2);
    expect(MEMBERS.filter((m) => m.id.startsWith('twin-')).flatMap(rowsOf).filter((r) => r?.hidden), 'the campaigns are of today: none holds a hidden power').toEqual([]);
  });
});
