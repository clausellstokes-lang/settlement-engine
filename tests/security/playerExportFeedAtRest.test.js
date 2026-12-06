/**
 * tests/security/playerExportFeedAtRest.test.js — THE PLAYER EXPORT'S REALM SNAPSHOT READS THE FEED AS A FILE MADE FOR PLAYERS DOES.
 *
 * The world export's 'player' variant (`lib/worldExport.js :: buildWorldExport`) carries the realm snapshot's chronicle. Its
 * lines go through the same leaf as the Player Book's feed (`domain/display/playersFeedAtRest.js`), over the campaign's
 * member records; the owner's export never reads the leaf. Constructed campaigns and real campaigns advanced from births;
 * every expectation is computed in the same run. Every loop collects its cases and asserts once.
 */
import { beforeAll, describe, expect, test, vi } from 'vitest';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { HIDDEN_POWER_MASK, hiddenPowerNamesOf } from '../../src/domain/display/publicSafe.js';
import { playersRecordAtRest } from '../../src/domain/display/playersRecordAtRest.js';
import { advanceCampaignWorld } from '../../src/domain/worldPulse/index.js';
import { ensureRegionalGraph } from '../../src/domain/region/index.js';

const LEAF = '../../src/domain/display/playersFeedAtRest.js';
const EXPORT = '../../src/lib/worldExport.js';
const saved = (s) => withPublicProse(s, composePublicProse(s));
const born = (seed, tier, priorityCriminal = 50) => saved(generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: tier, priorityCriminal }), null, { seed }));
const houses = (r) => (r.institutions || []).map((i) => i.name);
/** The houses the owner's record holds that the players' record at rest does not. */
const hiddenHouses = (r) => { const shown = new Set(houses(playersRecordAtRest(r))); return houses(r).filter((n) => !shown.has(n)); };
/** A pulse outcome the snapshot's chronicle prints (auto-applied). */
const outcome = (i, headline, summary = '', targetSaveId = 'a') => ({ id: `o.${i}`, applyMode: 'auto', headline, summary, targetSaveId });
const worldOf = (saves, worldState, regionalGraph = null) => ({ name: 'Realm', seed: 'realm-seed', settlements: saves, worldState, regionalGraph });
const both = async (world) => {
  const { buildWorldExport } = await import(EXPORT);
  return { dm: buildWorldExport(world, { variant: 'dm', generatedAt: 'T' }), player: buildWorldExport(world, { variant: 'player', generatedAt: 'T' }) };
};

/** @type {Record<string, any>} */
const T = {};
beforeAll(async () => {
  await loadGenerationLawPayloads();
  T.display = born('pf-city-1', 'city');
  T.power = born('pf-crim-53', 'metropolis', 62);
  T.plain = born('pf-thorp-0', 'thorp');
}, 600000);

describe('the player export\'s realm snapshot reads the feed as a file made for players does', () => {
  test('a hidden house and a hidden power: absent from the player export, present in the owner\'s snapshot', async () => {
    const house = hiddenHouses(T.display).find((n) => n === 'Black market');
    const power = hiddenPowerNamesOf(T.power)[0];
    const shownHouse = houses(playersRecordAtRest(T.plain))[0];
    expect([!!house, !!power, !!shownHouse]).toEqual([true, true, true]);
    const saves = [{ id: 'a', name: T.display.name, settlement: T.display }, { id: 'c', name: T.power.name, settlement: T.power }, { id: 'p', name: T.plain.name, settlement: T.plain }];
    const shown = `The ${shownHouse.toLowerCase()} opens early this season.`;
    const worldState = { canonizedAt: '2026-01-01T00:00:00.000Z', tick: 4, pulseHistory: [
      { tick: 2, selectedOutcomes: [outcome(1, `Word spreads of the ${house} at the river gate.`)] },
      { tick: 3, selectedOutcomes: [outcome(2, `${power} buys favour in ${T.plain.name}.`, '', 'p'), outcome(3, 'The fairs turn on a quiet hand.', `Control of the fairs is passing to ${power}.`, 'c')] },
      { tick: 4, selectedOutcomes: [outcome(4, shown, '', 'p')] },
    ] };
    const { dm, player } = await both(worldOf(saves, worldState));
    const owner = JSON.stringify(dm.realm.snapshot.chronicle);
    const players = JSON.stringify(player);
    expect([owner.includes(house), owner.includes(power)]).toEqual([true, true]);
    expect([players.includes(house), players.includes(power), players.includes(HIDDEN_POWER_MASK), players.includes(shown)]).toEqual([false, false, true, true]);
    expect(player.realm.snapshot.chronicle.flatMap((slot) => slot.headlines.map((h) => h.headline))).toEqual([
      shown, `${HIDDEN_POWER_MASK} buys favour in ${T.plain.name}.`, 'The fairs turn on a quiet hand.',
    ]);
  });

  test('real campaigns from births: no hidden house by its exact name and no hidden power by its real name in the player export', async () => {
    const TOPO = [
      ['underworld', [['trade_dependency', 'a', 'b'], ['trade_route', 'b', 'c'], ['political_authority', 'c', 'd'], ['military_protection', 'd', 'e']], [{ id: 'ws.crime.c', type: 'racket', severity: 0.6, affectedSettlementIds: ['c'] }]],
      ['conflict', [['war_front', 'a', 'b'], ['military_protection', 'b', 'c'], ['trade_route', 'c', 'd'], ['political_authority', 'd', 'e']], [{ id: 'ws.war.a', type: 'war', severity: 0.8, affectedSettlementIds: ['a', 'b'] }]],
    ];
    const IDS = ['a', 'b', 'c', 'd', 'e'];
    const TIERS = ['city', 'town', 'metropolis', 'village', 'town'];
    const found = [];
    const missing = [];
    let campaigns = 0;
    let lines = 0;
    let powers = 0;
    for (const crim of [62, 85]) for (const [tid, channels, stressors] of TOPO) { // seed-loop: collected
      const cid = `${tid}-${crim}`;
      // Member c is an infiltrated birth (a power stamped hidden), so every campaign carries one.
      let saves = IDS.map((id, i) => ({ id, name: `${cid}-${id}`, settlement: id === 'c' ? born('pf-crim-53', 'metropolis', 62) : born(`sf-${cid}-${id}`, TIERS[i], crim) }));
      let campaign = { id: cid, name: cid, settlementIds: IDS, worldState: { rngSeed: `${cid}-seed`, tick: 0, stressors },
        regionalGraph: ensureRegionalGraph({ channels: channels.map(([type, from, to]) => ({ type, from, to, status: 'confirmed' })) }), wizardNews: { currentTick: 0, entries: [] } };
      for (let i = 0; i < 12; i++) {
        const r = advanceCampaignWorld({ campaign, saves: saves.map((s) => ({ ...s, phase: 'canon', campaignState: { phase: 'canon', eventLog: [], locks: {} } })), interval: 'one_month', now: `2026-03-01T00:${String(i).padStart(2, '0')}:00.000Z` });
        if (!r) break;
        campaign = { ...campaign, worldState: r.worldState, regionalGraph: r.regionalGraph, wizardNews: r.wizardNews };
        saves = saves.map((x) => { const u = r.settlementUpdates.find((y) => String(y.saveId) === String(x.id)); return u ? { ...x, settlement: u.settlement } : x; });
      }
      const hiddenH = [...new Set(saves.flatMap((s) => hiddenHouses(s.settlement)))];
      const hiddenP = [...new Set(saves.flatMap((s) => hiddenPowerNamesOf(s.settlement)))];
      // The arm is not vacuous: one planted outcome per hidden name, on top of the campaign's own pulse history, each on
      // its own tick after the campaign's (the snapshot keeps at most twelve lines a tick, the newest ticks first).
      const pulses = Array.isArray(campaign.worldState.pulseHistory) ? campaign.worldState.pulseHistory : [];
      const tick = Number(campaign.worldState.tick) || 1;
      const planted = [...hiddenH.map((n) => `Word spreads of the ${n} at the river gate.`), ...hiddenP.map((n) => `${n} buys favour at the fairs.`)]
        .map((h, i) => ({ tick: tick + 1 + i, selectedOutcomes: [outcome(`p${i}`, h)] }));
      const worldState = { ...campaign.worldState, canonizedAt: '2026-01-01T00:00:00.000Z', pulseHistory: [...pulses, ...planted] };
      campaigns += 1;
      powers += hiddenP.length;
      lines += pulses.reduce((n, p) => n + (Array.isArray(p?.selectedOutcomes) ? p.selectedOutcomes.length : 0), 0);
      const { dm, player } = await both(worldOf(saves, worldState, campaign.regionalGraph));
      const owner = JSON.stringify(dm.realm.snapshot.chronicle);
      const players = JSON.stringify(player);
      for (const n of [...hiddenH, ...hiddenP]) {
        if (!owner.includes(JSON.stringify(n).slice(1, -1))) missing.push(`${cid}: ${n}`);
        if (players.includes(JSON.stringify(n).slice(1, -1))) found.push(`${cid}: ${n}`);
      }
      if (hiddenH.length === 0) missing.push(`${cid}: no hidden house`);
    }
    expect(campaigns).toBe(4);
    expect(lines).toBeGreaterThan(20);
    expect(powers).toBeGreaterThanOrEqual(4);
    expect(missing).toEqual([]);
    expect(found).toEqual([]);
  }, 600000);

  test('real campaigns from births: the player export\'s realm snapshot names no hidden house and no hidden power; the owner\'s names each', async () => {
    // The feed's own guarantee on the same campaigns as the arm above, read in the realm snapshot alone.
    const TOPO = [
      ['underworld', [['trade_dependency', 'a', 'b'], ['trade_route', 'b', 'c'], ['political_authority', 'c', 'd'], ['military_protection', 'd', 'e']], [{ id: 'ws.crime.c', type: 'racket', severity: 0.6, affectedSettlementIds: ['c'] }]],
      ['conflict', [['war_front', 'a', 'b'], ['military_protection', 'b', 'c'], ['trade_route', 'c', 'd'], ['political_authority', 'd', 'e']], [{ id: 'ws.war.a', type: 'war', severity: 0.8, affectedSettlementIds: ['a', 'b'] }]],
    ];
    const IDS = ['a', 'b', 'c', 'd', 'e'];
    const TIERS = ['city', 'town', 'metropolis', 'village', 'town'];
    const found = [];
    const missing = [];
    let campaigns = 0;
    let names = 0;
    for (const crim of [62, 85]) for (const [tid, channels, stressors] of TOPO) { // seed-loop: collected
      const cid = `${tid}-${crim}`;
      let saves = IDS.map((id, i) => ({ id, name: `${cid}-${id}`, settlement: id === 'c' ? born('pf-crim-53', 'metropolis', 62) : born(`sf-${cid}-${id}`, TIERS[i], crim) }));
      let campaign = { id: cid, name: cid, settlementIds: IDS, worldState: { rngSeed: `${cid}-seed`, tick: 0, stressors },
        regionalGraph: ensureRegionalGraph({ channels: channels.map(([type, from, to]) => ({ type, from, to, status: 'confirmed' })) }), wizardNews: { currentTick: 0, entries: [] } };
      for (let i = 0; i < 12; i++) {
        const r = advanceCampaignWorld({ campaign, saves: saves.map((s) => ({ ...s, phase: 'canon', campaignState: { phase: 'canon', eventLog: [], locks: {} } })), interval: 'one_month', now: `2026-03-01T00:${String(i).padStart(2, '0')}:00.000Z` });
        if (!r) break;
        campaign = { ...campaign, worldState: r.worldState, regionalGraph: r.regionalGraph, wizardNews: r.wizardNews };
        saves = saves.map((x) => { const u = r.settlementUpdates.find((y) => String(y.saveId) === String(x.id)); return u ? { ...x, settlement: u.settlement } : x; });
      }
      const hiddenH = [...new Set(saves.flatMap((s) => hiddenHouses(s.settlement)))];
      const hiddenP = [...new Set(saves.flatMap((s) => hiddenPowerNamesOf(s.settlement)))];
      const pulses = Array.isArray(campaign.worldState.pulseHistory) ? campaign.worldState.pulseHistory : [];
      const tick = Number(campaign.worldState.tick) || 1;
      const planted = [...hiddenH.map((n) => `Word spreads of the ${n} at the river gate.`), ...hiddenP.map((n) => `${n} buys favour at the fairs.`)]
        .map((h, i) => ({ tick: tick + 1 + i, selectedOutcomes: [outcome(`p${i}`, h)] }));
      const worldState = { ...campaign.worldState, canonizedAt: '2026-01-01T00:00:00.000Z', pulseHistory: [...pulses, ...planted] };
      campaigns += 1;
      names += hiddenH.length + hiddenP.length;
      const { dm, player } = await both(worldOf(saves, worldState, campaign.regionalGraph));
      const owner = JSON.stringify(dm.realm);
      const players = JSON.stringify(player.realm);
      for (const n of [...hiddenH, ...hiddenP]) {
        if (!owner.includes(JSON.stringify(n).slice(1, -1))) missing.push(`${cid}: ${n}`);
        if (players.includes(JSON.stringify(n).slice(1, -1))) found.push(`${cid}: ${n}`);
      }
    }
    expect(campaigns).toBe(4);
    expect(names).toBeGreaterThan(20);
    expect(missing).toEqual([]);
    expect(found).toEqual([]);
  }, 600000);

  test('the owner\'s export never reads the players\' feed: byte-equal whatever the leaf returns; the player export reads it', async () => {
    const power = hiddenPowerNamesOf(T.power)[0];
    const saves = [{ id: 'a', name: T.display.name, settlement: T.display }, { id: 'c', name: T.power.name, settlement: T.power }];
    const worldState = { canonizedAt: '2026-01-01T00:00:00.000Z', tick: 3, pulseHistory: [
      { tick: 2, selectedOutcomes: [outcome(1, 'Word spreads of the Black market.'), outcome(2, `${power} buys favour.`), outcome(3, 'The harvest is in.')] },
    ] };
    const before = await both(worldOf(saves, worldState));
    vi.resetModules();
    vi.doMock(LEAF, () => ({ playersFeedAtRest: () => [] }));
    const after = await both(worldOf(saves, worldState));
    vi.doUnmock(LEAF);
    vi.resetModules();
    expect(JSON.stringify(after.dm)).toBe(JSON.stringify(before.dm));
    expect(after.player.realm.snapshot.chronicle.flatMap((slot) => slot.headlines)).toEqual([]);
    expect(before.player.realm.snapshot.chronicle.flatMap((slot) => slot.headlines).length).toBe(2);
  });
});
