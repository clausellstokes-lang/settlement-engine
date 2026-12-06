/**
 * tests/security/playersPoliticsAtRest.test.js — A BRIEF OR A SLICE MADE FOR PLAYERS NAMES NO POWER ITS SETTLEMENT'S RECORD HIDES.
 *
 * A settlement's blocs (`domain/display/politicsRead.js`) carry their member powers in each bloc's presence line, and an
 * open bloc can hold a power the settlement's record stamps hidden. Every players' read of the politics
 * (`domain/briefs/composers.js :: playerSafeBrief`, `:: factionBrief` for the player, and the player slices of
 * `domain/ai/stateSlicers.js :: selectSlices`, which the analyst, the interview and the Surveyor's write send) passes the
 * players' feed over the members' records (`domain/display/playersFeedAtRest.js`), and so does the Power tab's desk in the player view
 * (`components/new/powerDeskRead.js :: powerDeskReadings`): a hidden power's name, in any letter
 * case, reads as the record's own phrase; a settlement whose record is not in hand keeps no bloc on a players' face. The
 * DM's briefs and slices do not read the players' feed. A players' bloc carries only the fields one list names
 * (`domain/display/playersPoliticsAtRest.js :: PLAYERS_BLOC_FIELDS`); a hidden name is searched in any letter case and in
 * the forms an identifier gives it (`tests/fixtures/hiddenNameForms.js`). The record: one birth that hides a power; a second member is the
 * same record with a second hidden power of its own. Every loop collects its cases and asserts once.
 */
import { beforeAll, describe, expect, test, vi } from 'vitest';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { HIDDEN_POWER_MASK, foldCase, hiddenPowerNamesOf } from '../../src/domain/display/publicSafe.js';
import { blocId } from '../../src/domain/worldPulse/settlementPolitics.js';
import { namesIn } from '../fixtures/hiddenNameForms.js';

const FEED = '../../src/domain/display/playersFeedAtRest.js';
const COMPOSERS = '../../src/domain/briefs/composers.js';
const SLICERS = '../../src/domain/ai/stateSlicers.js';
const json = (v) => JSON.parse(JSON.stringify(v));
const QUESTIONS = Object.freeze(['tell the players about the factions and blocs', 'what can the players know about who holds power?', 'what is the party able to share about the blocs here?']);

let A = null;
let B = null;
let worldState = null;
let hidden = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  const sv = json(generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: 'city', priorityCriminal: 80, selectedStressesRandom: false, selectedStresses: ['infiltrated'] }), null, { seed: 'feedcure-birth-2', customContent: {} }));
  const [h] = hiddenPowerNamesOf(sv);
  const shown = sv.powerStructure.factions.filter((f) => f.hidden !== true).map((f) => f.faction);
  // The second member: the same record holding a second hidden power of its own.
  const second = json(sv);
  second.powerStructure.factions.push({ faction: 'The Ninefold Veil', hidden: true, power: 12 });
  A = { id: 'save-a', name: 'Aldmere', settlement: sv };
  B = { id: 'save-b', name: 'Brackwater', settlement: second };
  hidden = [h, 'The Ninefold Veil'];
  const bloc = (members, extra = {}) => ({ id: blocId(members), members, glue: [{ type: 'concession', detail: 'seats traded' }], end: 'seats', strain: 0.2, sinceTick: 1, ...extra });
  worldState = {
    tick: 6,
    politicsLedgers: {
      'save-a': { blocs: [bloc([h, shown[0]]), bloc([shown[0], shown[1]]), bloc([foldCase(h).toUpperCase(), shown[1]]), bloc([h, shown[1]], { covert: true })] },
      'save-b': { blocs: [bloc([h, 'The Ninefold Veil']), bloc([shown[1], 'The Ninefold Veil'])] },
    },
  };
}, 600000);

/** Every hidden name the case's text carries, in any letter case or in a form an identifier gives it. */
const named = (v) => namesIn(JSON.stringify(v), hidden);
const names = () => [A, B].map((m) => ({ id: m.id, name: m.name }));

describe('a brief or a slice made for players names no power its settlement\'s record hides', () => {
  test('the players\' briefs and slices: no hidden power, in any letter case or any form an identifier gives it; the blocs are kept, the names masked', async () => {
    const { playerSafeBrief, factionBrief } = await import(COMPOSERS);
    const { selectSlices } = await import(SLICERS);
    const cases = {
      'playerSafeBrief, a save': playerSafeBrief({ settlement: A, worldState, tick: 6 }),
      'playerSafeBrief, a record': playerSafeBrief({ settlement: { ...A.settlement, id: A.id }, worldState, tick: 6 }),
      'playerSafeBrief, the second save': playerSafeBrief({ settlement: B, worldState, tick: 6 }),
      'factionBrief, the members handed': factionBrief({ worldState, settlements: names(), members: [A, B], audience: 'player' }),
      'factionBrief, ids and names only': factionBrief({ worldState, settlements: names(), audience: 'player' }),
    };
    for (const q of QUESTIONS) {
      cases[`slices, settlement scope: ${q}`] = selectSlices({ question: q, worldState, settlements: names(), settlement: A, tick: 6, audience: 'dm' });
      cases[`slices, campaign scope: ${q}`] = selectSlices({ question: q, worldState, settlements: names(), tick: 6, audience: 'dm', scope: 'campaign', campaignSettlements: [A, B] });
    }
    const found = Object.entries(cases).flatMap(([k, v]) => named(v).map((n) => `${k}: ${n}`));
    expect(found).toEqual([]);
    // Not vacuous: every case is a player's, and the blocs a hidden member sits in are kept with the record's phrase.
    expect(Object.entries(cases).filter(([k, v]) => k.startsWith('slices') && v.audience !== 'player').map(([k]) => k)).toEqual([]);
    const lines = (brief) => brief.sections.filter((s) => s.id === 'blocs').flatMap((s) => s.items).flatMap((i) => (Array.isArray(i.blocs) ? i.blocs : [i])).map((b) => b.presence);
    expect(lines(cases['playerSafeBrief, a save']).filter((l) => l.includes(HIDDEN_POWER_MASK))).toHaveLength(2);
    expect(lines(cases['factionBrief, the members handed']).filter((l) => l.includes(HIDDEN_POWER_MASK))).toHaveLength(4);
    expect(lines(cases['factionBrief, the members handed']).filter((l) => l.split(HIDDEN_POWER_MASK).length === 3)).toHaveLength(1);
    expect(lines(cases['factionBrief, ids and names only'])).toEqual([]);
    expect(Object.entries(cases).filter(([k, v]) => k.includes('campaign scope') && !lines({ sections: v.slices.map((s) => ({ id: s.id.split(':').pop(), items: s.data })) }).length).map(([k]) => k)).toEqual([]);
  }, 120000);

  test('the DM\'s briefs and slices never read the players\' feed, and still name what the players\' faces mask', async () => {
    const run = async () => {
      const { settlementBrief, factionBrief, weeklyDigest, dramaticIronyBrief, playerSafeBrief } = await import(COMPOSERS);
      const { selectSlices } = await import(SLICERS);
      return {
        dm: JSON.stringify([
          settlementBrief({ settlement: A, worldState, tick: 6 }), settlementBrief({ settlement: B, worldState, tick: 6 }),
          factionBrief({ worldState, settlements: names(), members: [A, B], audience: 'dm' }), weeklyDigest({ worldState, settlements: names(), tick: 6 }),
          dramaticIronyBrief({ settlement: A, worldState, tick: 6 }),
          selectSlices({ question: 'which blocs hold power?', worldState, settlements: names(), settlement: A, tick: 6, audience: 'dm' }),
          selectSlices({ question: 'which blocs hold power?', worldState, settlements: names(), tick: 6, audience: 'dm', scope: 'campaign', campaignSettlements: [A, B] }),
        ]),
        player: JSON.stringify([
          playerSafeBrief({ settlement: A, worldState, tick: 6 }),
          factionBrief({ worldState, settlements: names(), members: [A, B], audience: 'player' }),
        ]),
      };
    };
    const before = await run();
    vi.resetModules();
    vi.doMock(FEED, () => ({ playersFeedAtRest: () => [{ presence: 'end' }] }));
    const after = await run();
    vi.doUnmock(FEED);
    vi.resetModules();
    expect(before.player).not.toBe(after.player);
    expect(before.dm).toBe(after.dm);
    expect(hidden.filter((n) => !before.dm.includes(n))).toEqual([]);
  }, 120000);

  test('a players\' bloc carries only the fields its one list names: a field a bloc gains tomorrow does not ride', async () => {
    const READ = '../../src/domain/display/politicsRead.js';
    vi.resetModules();
    vi.doMock(READ, async () => {
      const real = await vi.importActual(READ);
      const gain = (view) => (view ? { ...view, blocs: view.blocs.map((b) => ({ ...b, tomorrow: { by: hidden.map((n) => n.toLowerCase()) } })) } : view);
      return { ...real, settlementBlocs: (a) => gain(real.settlementBlocs(a)), realmPolitics: (a) => real.realmPolitics(a).map(gain) };
    });
    const { playerSafeBrief, factionBrief, settlementBrief } = await import(COMPOSERS);
    const { PLAYERS_BLOC_FIELDS } = await import('../../src/domain/display/playersPoliticsAtRest.js');
    const blocsOf = (brief) => brief.sections.filter((s) => s.id === 'blocs').flatMap((s) => s.items).flatMap((i) => (Array.isArray(i.blocs) ? i.blocs : [i]));
    const players = [playerSafeBrief({ settlement: A, worldState, tick: 6 }), factionBrief({ worldState, settlements: names(), members: [A, B], audience: 'player' })].flatMap(blocsOf);
    const dm = blocsOf(settlementBrief({ settlement: A, worldState, tick: 6 }));
    vi.doUnmock(READ);
    vi.resetModules();
    expect(players.flatMap((b) => Object.keys(b)).filter((k) => !(k in PLAYERS_BLOC_FIELDS))).toEqual([]);
    expect(namesIn(JSON.stringify(players), hidden)).toEqual([]);
    // Not vacuous: the players' blocs are there, and the DM's still carry what a bloc gains.
    expect(players.length).toBeGreaterThan(0);
    expect(dm.filter((b) => 'tomorrow' in b && 'id' in b).length).toBe(dm.length);
  }, 120000);

  test('the Power tab\'s desk in the player view holds the politics the players\' composers hold, and no other', async () => {
    const { playerSafeBrief } = await import(COMPOSERS);
    const { powerDeskReadings } = await import('../../src/components/new/powerDeskRead.js');
    const apart = [];
    for (const m of [A, B]) { // member-loop: collected
      const held = powerDeskReadings(m.settlement, { playerView: true, worldState, settlementId: m.id }).politics;
      const composed = playerSafeBrief({ settlement: m, worldState, tick: 6 }).sections.filter((s) => s.id === 'blocs').flatMap((s) => s.items);
      if (JSON.stringify(held?.blocs ?? []) !== JSON.stringify(composed)) apart.push(`${m.id}: the desk holds other blocs than the players' brief`);
      for (const n of namesIn(JSON.stringify(held), hidden)) apart.push(`${m.id}: ${n}`);
    }
    expect(apart).toEqual([]);
    // Not vacuous: the desk holds blocs in the player view, and the owner's own desk still holds its whole projection.
    expect(powerDeskReadings(A.settlement, { playerView: true, worldState, settlementId: A.id }).politics.blocs.length).toBeGreaterThan(0);
    expect(namesIn(JSON.stringify(powerDeskReadings(A.settlement, { worldState, settlementId: A.id }).politics), hidden)).toEqual([hidden[0]]);
  }, 120000);
});
