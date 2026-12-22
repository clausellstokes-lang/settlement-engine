/** @vitest-environment jsdom */
/**
 * tests/security/mapShareFeedAtRest.test.jsx — THE CHRONICLE A MAP SHARE PUBLISHES IS READ THROUGH THE PLAYERS' FEED.
 *
 * A campaign's map share (`components/gallery/MapShareEditor.jsx`) publishes a living-world snapshot built by
 * `components/gallery/mapShareSnapshot.js :: mapShareWorldSnapshot`. Its chronicle is read through the players' feed
 * (`domain/display/playersFeedAtRest.js`) over the campaign's member records, by the same function the player export
 * calls (`domain/display/playersChronicleAtRest.js`); the owner's faces never read it. Read here as a gallery page prints
 * it: the snapshot through the publish call's parameters (`lib/gallery.js :: publishMapParams`), the campaign's player
 * view adapter (`lib/galleryUnlisted.js :: adaptUnlistedCampaign`) and the page itself (`CampaignPlayerView.jsx`).
 * Constructed campaigns and real campaigns advanced from births; every expectation is computed in the same run. Every
 * loop collects its cases and asserts once.
 */
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { HIDDEN_POWER_MASK, hiddenPowerNamesOf } from '../../src/domain/display/publicSafe.js';
import { playersRecordAtRest } from '../../src/domain/display/playersRecordAtRest.js';
import { advanceCampaignWorld } from '../../src/domain/worldPulse/index.js';
import { ensureRegionalGraph } from '../../src/domain/region/index.js';
import { publishMapParams } from '../../src/lib/gallery.js';
import { adaptUnlistedCampaign } from '../../src/lib/galleryUnlisted.js';
import CampaignPlayerView from '../../src/components/gallery/CampaignPlayerView.jsx';

/** `leaf` switches the players' feed: 'real', or 'empty' (returns nothing). */
const H = vi.hoisted(() => ({ leaf: 'real' }));
vi.mock('../../src/domain/display/playersFeedAtRest.js', async (importOriginal) => {
  const real = /** @type {any} */ (await importOriginal());
  return { playersFeedAtRest: (entries, members) => (H.leaf === 'empty' ? [] : real.playersFeedAtRest(entries, members)) };
});

import { mapShareWorldSnapshot } from '../../src/components/gallery/mapShareSnapshot.js';
import { buildWorldExport } from '../../src/lib/worldExport.js';

afterEach(() => { cleanup(); H.leaf = 'real'; });

const saved = (s) => withPublicProse(s, composePublicProse(s));
/** The older law: a settlement saved under it may hold a hidden power of the forge's own; one of today holds none. The rule stands for the older ones. */
const OLDER = { _seatLawVersion: 2 };
const born = (seed, tier, priorityCriminal = 50, law = {}) => saved(generateSettlementPipeline({ ...birthConfig({ ...DEFAULT_CONFIG, settType: tier, priorityCriminal }), ...law }, null, { seed }));
const houses = (r) => (r.institutions || []).map((i) => i.name);
/** The houses the owner's record holds that the players' record at rest does not. */
const hiddenHouses = (r) => { const shown = new Set(houses(playersRecordAtRest(r))); return houses(r).filter((n) => !shown.has(n)); };
/** A pulse outcome the snapshot's chronicle prints (auto-applied). */
const outcome = (i, headline, summary = '', targetSaveId = 'a') => ({ id: `o.${i}`, applyMode: 'auto', headline, summary, targetSaveId });
const SECTIONS = ['worldClock', 'chronicle', 'pantheon', 'warNetwork', 'dashboard'];
/** The member view the share editor is handed (`MapShareEditorOverlay.jsx`): `{ name, tier, settlement }`. */
const shareMembers = (saves) => saves.map((s) => ({ name: s.name, tier: s.settlement.tier, settlement: s.settlement }));

/**
 * What a gallery page prints of the snapshot a share publishes, every section on. Since SHARE 2 the client sends no
 * chronicle section (the server stores none), so the sections a row holding one serves are handed to the page as such:
 * this file reads the maker's chronicle (the client half a later lane serves) as the page prints it.
 */
function pagePrints(saves, worldState, regionalGraph = null) {
  const snapshot = mapShareWorldSnapshot(worldState, regionalGraph, shareMembers(saves), Object.fromEntries(SECTIONS.map((k) => [k, true])));
  const params = publishMapParams({ kind: 'map_with_campaign', shareWorld: true, worldSections: SECTIONS, worldSnapshot: snapshot });
  const campaign = adaptUnlistedCampaign({ share_kind: params.p_kind, name: 'Realm', slug: 's', world_snapshot: params.p_world_snapshot, world_sections: SECTIONS });
  const { container } = render(<CampaignPlayerView campaign={campaign} />);
  const text = container.textContent || '';
  cleanup();
  return text;
}
/** The owner's export's realm snapshot (the owner's face of the same realm layer). */
const ownersSnapshot = (saves, worldState, regionalGraph = null) => JSON.stringify(buildWorldExport({ name: 'Realm', seed: 'realm-seed', settlements: saves, worldState, regionalGraph }, { variant: 'dm', generatedAt: 'T' }).realm.snapshot);

/** @type {Record<string, any>} */
const T = {};
beforeAll(async () => {
  await loadGenerationLawPayloads();
  T.display = born('pf-city-1', 'city');
  T.power = born('pf-crim-53', 'metropolis', 62, OLDER);
  T.plain = born('pf-thorp-0', 'thorp');
}, 600000);

describe('the chronicle a map share publishes is read through the players\' feed over the campaign\'s member records, as the player export\'s is; the owner\'s faces never read it', () => {
  test('a hidden house and a hidden power: absent from the page a share publishes, present in the owner\'s snapshot', () => {
    const house = hiddenHouses(T.display).find((n) => n === 'Black market');
    const power = hiddenPowerNamesOf(T.power)[0];
    const shownHouse = houses(playersRecordAtRest(T.plain))[0];
    expect([!!house, !!power, !!shownHouse]).toEqual([true, true, true]);
    expect(hiddenPowerNamesOf(T.display), 'a settlement of today holds no hidden power').toEqual([]);
    const saves = [{ id: 'a', name: T.display.name, settlement: T.display }, { id: 'c', name: T.power.name, settlement: T.power }, { id: 'p', name: T.plain.name, settlement: T.plain }];
    const shown = `The ${shownHouse.toLowerCase()} opens early this season.`;
    const worldState = { canonizedAt: '2026-01-01T00:00:00.000Z', tick: 4, pulseHistory: [
      { tick: 2, selectedOutcomes: [outcome(1, `Word spreads of the ${house} at the river gate.`)] },
      { tick: 3, selectedOutcomes: [outcome(2, `${power} buys favour in ${T.plain.name}.`, '', 'p'), outcome(3, 'The fairs turn on a quiet hand.', `Control of the fairs is passing to ${power}.`, 'c')] },
      { tick: 4, selectedOutcomes: [outcome(4, shown, '', 'p')] },
    ] };
    const owner = ownersSnapshot(saves, worldState);
    const page = pagePrints(saves, worldState);
    expect([owner.includes(house), owner.includes(power)]).toEqual([true, true]);
    expect([page.includes(house), page.includes(power), page.includes(HIDDEN_POWER_MASK), page.includes(shown), page.includes('The fairs turn on a quiet hand.')]).toEqual([false, false, true, true, true]);
  });

  test('real campaigns from births: the page a share publishes names no hidden house and no hidden power; the owner\'s snapshot names each', () => {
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
      // Member c is an infiltrated birth (a power stamped hidden), so every campaign carries one.
      let saves = IDS.map((id, i) => ({ id, name: `${cid}-${id}`, settlement: id === 'c' ? born('pf-crim-53', 'metropolis', 62, OLDER) : born(`sf-${cid}-${id}`, TIERS[i], crim) }));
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
      names += hiddenH.length + hiddenP.length;
      const owner = ownersSnapshot(saves, worldState, campaign.regionalGraph);
      const page = pagePrints(saves, worldState, campaign.regionalGraph);
      for (const n of [...hiddenH, ...hiddenP]) {
        if (!owner.includes(JSON.stringify(n).slice(1, -1))) missing.push(`${cid}: ${n}`);
        if (page.includes(n)) found.push(`${cid}: ${n}`);
      }
    }
    expect(campaigns).toBe(4);
    expect(names).toBeGreaterThan(20);
    expect(missing).toEqual([]);
    expect(found).toEqual([]);
  }, 600000);

  test('the owner\'s faces never read the players\' feed: the owner\'s export byte-equal whatever the feed returns; the share reads it', () => {
    const power = hiddenPowerNamesOf(T.power)[0];
    const saves = [{ id: 'a', name: T.display.name, settlement: T.display }, { id: 'c', name: T.power.name, settlement: T.power }];
    const worldState = { canonizedAt: '2026-01-01T00:00:00.000Z', tick: 3, pulseHistory: [
      { tick: 2, selectedOutcomes: [outcome(1, 'Word spreads of the Black market.'), outcome(2, `${power} buys favour.`), outcome(3, 'The harvest is in.')] },
    ] };
    const all = Object.fromEntries(SECTIONS.map((k) => [k, true]));
    const before = { owner: ownersSnapshot(saves, worldState), share: mapShareWorldSnapshot(worldState, null, shareMembers(saves), all) };
    H.leaf = 'empty';
    const after = { owner: ownersSnapshot(saves, worldState), share: mapShareWorldSnapshot(worldState, null, shareMembers(saves), all) };
    expect(after.owner).toBe(before.owner);
    expect(after.share.chronicle.flatMap((slot) => slot.headlines)).toEqual([]);
    expect(before.share.chronicle.flatMap((slot) => slot.headlines).map((h) => h.headline)).toEqual([`${HIDDEN_POWER_MASK} buys favour.`, 'The harvest is in.']);
  });
});
