/** @vitest-environment jsdom */
/**
 * tests/security/screenLetterFeedAtRest.test.jsx — THE SCREEN'S PLAYER FACE READS THE REALM FEED AS A FILE MADE FOR PLAYERS DOES.
 *
 * The DM Screen (`components/screen/DmScreen.jsx`) shows the Chronicler's Letter on both faces. Its player face reads the
 * campaign's feed through the same leaf as the Player Book (`domain/display/playersFeedAtRest.js`), over the campaign's
 * member records, after the audience projection; its DM face never reads the leaf. Rendered: constructed campaigns over born
 * towns and real campaigns advanced from births; every expectation is computed in the same run. Every loop collects its
 * cases and asserts once.
 */
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { HIDDEN_POWER_MASK, hiddenPowerNamesOf } from '../../src/domain/display/publicSafe.js';
import { printRecordOf } from '../../src/domain/display/printRecord.js';
import { playersRecordAtRest } from '../../src/domain/display/playersRecordAtRest.js';
import { advanceCampaignWorld } from '../../src/domain/worldPulse/index.js';
import { ensureRegionalGraph } from '../../src/domain/region/index.js';

/** The store the screen reads; each render sets it. `leaf` switches the players' feed leaf: 'real', or 'empty' (returns nothing). */
const H = vi.hoisted(() => ({ state: /** @type {any} */ (null), leaf: 'real', calls: 0 }));
// This file reads the DM Screen's letter, which shows only while the Realm is open (the
// census row D10); opened by the one helper (tests/helpers/openDoors.js), the Realm door only.
vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) =>
  (await import('../helpers/openDoors.js')).openDoors(await importOriginal(), ['realm']));
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(H.state); }
  useStore.getState = () => H.state;
  useStore.subscribe = () => () => {};
  return { useStore };
});
vi.mock('../../src/domain/display/playersFeedAtRest.js', async (importOriginal) => {
  const real = /** @type {any} */ (await importOriginal());
  return { playersFeedAtRest: (entries, members) => { H.calls += 1; return H.leaf === 'empty' ? [] : real.playersFeedAtRest(entries, members); } };
});
vi.mock('../../src/components/tableLedger/TableLedgerPanel.jsx', () => ({ default: () => null }));
vi.mock('../../src/components/auspice/AuspicePanel.jsx', () => ({ default: () => null }));
vi.mock('../../src/components/temperament/TemperamentPicker.jsx', () => ({ default: () => null }));

import { playersFeedAtRest } from '../../src/domain/display/playersFeedAtRest.js';
import DmScreen from '../../src/components/screen/DmScreen.jsx';

afterEach(cleanup);

const saved = (s) => withPublicProse(s, composePublicProse(s));
/** The older law: a settlement saved under it may hold a hidden power of the forge's own; one of today holds none. The rule stands for the older ones. */
const OLDER = { _seatLawVersion: 2 };
const born = (seed, tier, priorityCriminal = 50, law = {}) => saved(generateSettlementPipeline({ ...birthConfig({ ...DEFAULT_CONFIG, settType: tier, priorityCriminal }), ...law }, null, { seed }));
const houses = (r) => (r.institutions || []).map((i) => i.name);
/** The houses the owner's record holds that the players' record at rest does not. */
const hiddenHouses = (r) => { const shown = new Set(houses(playersRecordAtRest(r))); return houses(r).filter((n) => !shown.has(n)); };
const entry = (tick, headline, extra = {}) => ({ id: `wn.${tick}`, tick, headline, summary: '', significance: 'major', score: 80, settlementIds: [], tags: [], ...extra });

/** Both faces of the screen for one campaign: the whole page's text and the Letter's markup on each. */
function faces(saves, wizardNews) {
  H.state = {
    settlement: saves[0].settlement,
    campaigns: [{ id: 'camp', name: 'Realm', settlementIds: saves.map((s) => s.id), lastReadTick: 0, flagsSeen: null, worldState: { simulationRules: {} }, wizardNews }],
    activeCampaignId: 'camp',
    savedSettlements: saves,
    markCampaignLettersRead: () => {},
  };
  const view = render(<DmScreen />);
  const letter = () => view.getByTestId('chroniclers-letter').outerHTML;
  const dm = { text: document.body.textContent, letter: letter() };
  fireEvent.click(view.getByRole('button', { name: 'Player view' }));
  const player = { text: document.body.textContent, letter: letter() };
  cleanup();
  return { dm, player };
}

/** @type {Record<string, any>} */
const T = {};
beforeAll(async () => {
  await loadGenerationLawPayloads();
  T.display = born('pf-city-1', 'city');
  T.power = born('pf-crim-53', 'metropolis', 62, OLDER);
  T.plain = born('pf-thorp-0', 'thorp');
}, 600000);

describe('the screen\'s player face reads the realm feed as a file made for players does', () => {
  test('a two-member campaign: a hidden house and a hidden power, absent on the player face, present on the DM face', () => {
    const house = hiddenHouses(T.display).find((n) => n === 'Black market');
    const power = hiddenPowerNamesOf(T.power)[0];
    const shownHouse = houses(playersRecordAtRest(T.plain))[0];
    expect([!!house, !!power, !!shownHouse]).toEqual([true, true, true]);
    expect(hiddenPowerNamesOf(T.display), 'a settlement of today holds no hidden power').toEqual([]);
    const saves = [{ id: 'a', name: T.display.name, settlement: T.display }, { id: 'c', name: T.power.name, settlement: T.power }, { id: 'p', name: T.plain.name, settlement: T.plain }];
    const lines = [
      entry(1, `Word spreads of the ${house} at the river gate.`, { settlementIds: ['a'] }),
      entry(2, `${power} buys favour in ${T.plain.name}.`, { settlementIds: ['p'] }),
      entry(3, `The fairs turn on a quiet hand.`, { summary: `Control of the fairs is passing to ${power}.`, settlementIds: ['c'] }),
      entry(4, `The ${shownHouse.toLowerCase()} opens early this season.`, { settlementIds: ['p'] }),
    ];
    const { dm, player } = faces(saves, { schemaVersion: 1, currentTick: 10, entries: lines });
    const seen = (text) => [house, power, HIDDEN_POWER_MASK, `opens early this season`].map((w) => text.includes(w));
    expect(seen(dm.text)).toEqual([true, true, false, true]);
    expect(seen(player.text)).toEqual([false, false, true, true]);
  });

  test('real campaigns from births: no hidden house by its exact name and no hidden power by its real name on the player face', () => {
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
      // The arm is not vacuous: one planted line per hidden name, on top of the campaign's own feed.
      const tick = Number(campaign.wizardNews.currentTick) || 1;
      const planted = [...hiddenH.map((n) => `Word spreads of the ${n} at the river gate.`), ...hiddenP.map((n) => `${n} buys favour at the fairs.`)]
        .map((h, i) => entry(tick, h, { id: `planted.${i}`, settlementIds: ['a'] }));
      const feed = { ...campaign.wizardNews, entries: [...planted, ...campaign.wizardNews.entries] };
      campaigns += 1;
      powers += hiddenP.length;
      lines += campaign.wizardNews.entries.length;
      const { dm, player } = faces(saves, feed);
      for (const n of [...hiddenH, ...hiddenP]) {
        if (!dm.text.includes(n)) missing.push(`${cid}: ${n}`);
        if (player.text.includes(n)) found.push(`${cid}: ${n}`);
      }
      if (hiddenH.length + hiddenP.length === 0) missing.push(`${cid}: nothing hidden`);
    }
    expect(campaigns).toBe(4);
    expect(lines).toBeGreaterThan(100);
    expect(powers).toBeGreaterThanOrEqual(4);
    expect(missing).toEqual([]);
    expect(found).toEqual([]);
  }, 600000);

  test('the DM face never reads the players\' feed: byte-equal whatever the leaf returns; the player face reads it', () => {
    const power = hiddenPowerNamesOf(T.power)[0];
    const saves = [{ id: 'a', settlement: T.display }, { id: 'c', settlement: T.power }];
    const feed = { schemaVersion: 1, currentTick: 10, entries: [entry(1, 'Word spreads of the Black market.'), entry(2, `${power} buys favour.`), entry(3, 'The harvest is in.')] };
    H.leaf = 'real';
    const real = faces(saves, feed);
    H.leaf = 'empty';
    H.calls = 0;
    const empty = faces(saves, feed);
    H.leaf = 'real';
    expect(empty.dm.letter).toBe(real.dm.letter);
    expect(empty.player.letter).not.toBe(real.player.letter);
    expect(H.calls).toBeGreaterThan(0);
  });

  test('the leaf reads the owner\'s record as the Player Book hands it', () => {
    const power = hiddenPowerNamesOf(T.power)[0];
    const entries = [entry(1, 'Word spreads of the Black market.'), entry(2, `${power} buys favour.`), entry(3, 'The harvest is in.')];
    const raw = [{ id: 'a', settlement: T.display }, { id: 'c', settlement: T.power }];
    const book = raw.map((m) => ({ ...m, settlement: printRecordOf(m.settlement, { audience: 'owner' }) }));
    expect(playersFeedAtRest(entries, raw)).toEqual(playersFeedAtRest(entries, book));
  });
});
