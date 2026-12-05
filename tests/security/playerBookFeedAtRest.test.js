/**
 * tests/security/playerBookFeedAtRest.test.js — A FILE MADE FOR PLAYERS IS MADE FROM THE SAME RECORD AS THE PLAYERS' PAGE AT REST.
 *
 * The Player Book's realm feed, in both places it prints (the chronicle chapter and the realm chapter's major headlines),
 * through `domain/display/playersFeedAtRest.js`. Constructed campaigns over born towns; every expectation is computed in the
 * same run. Every loop collects its cases and asserts once.
 */
import { beforeAll, describe, expect, test, vi } from 'vitest';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { HIDDEN_POWER_MASK } from '../../src/domain/display/publicSafe.js';
import { printRecordOf } from '../../src/domain/display/printRecord.js';
import { playersRecordAtRest } from '../../src/domain/display/playersRecordAtRest.js';
import { institutionDisplayName, institutionHouseLabel } from '../../src/domain/display/institutionDisplayName.js';
import { realmFactionPulseId } from '../../src/domain/dossier/realmEntityWeb.js';

const LEAF = '../../src/domain/display/playersFeedAtRest.js';
const BOOK = '../../src/utils/generateWorldBook.js';
const saved = (s) => withPublicProse(s, composePublicProse(s));
const born = (seed, tier, priorityCriminal = 50) => saved(generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: tier, priorityCriminal }), null, { seed }));
const houses = (r) => (r.institutions || []).map((i) => i.name);
const hiddenHouses = (r) => { const shown = new Set(houses(playersRecordAtRest(r))); return (r.institutions || []).filter((i) => !shown.has(i.name)); };
const CUSTOM = 'The Ashen Knives';

/** @type {Record<string, any>} */
const T = {};
beforeAll(async () => {
  await loadGenerationLawPayloads();
  T.display = born('pf-city-1', 'city');
  T.label = born('pf-metropolis-2', 'metropolis');
  T.custom = born('pf-town-4', 'town');
  const gang = T.custom.institutions.find((i) => i.name === 'Street gang');
  gang.name = CUSTOM;
  T.power = born('pf-crim-53', 'metropolis', 62);
  T.plain = born('pf-thorp-0', 'thorp');
}, 600000);

const entry = (tick, headline, extra = {}) => ({ id: `wn.${tick}`, tick, headline, summary: '', significance: 'major', score: 80, settlementIds: ['p'], tags: [], ...extra });
const campaignOf = (members, entries) => ({
  name: 'Realm', settlementIds: members.map(([id]) => id),
  worldState: { canonizedAt: '2026-01-01T00:00:00.000Z', tick: 10 },
  wizardNews: { currentTick: 10, entries },
});
const savesOf = (members) => members.map(([id, s]) => ({ id, name: s.name, settlement: printRecordOf(s, { audience: 'owner' }) }));
const book = async (members, entries, mode) => (await import(BOOK)).collectWorldBook(campaignOf(members, entries), savesOf(members), { mode, faithUnlocked: true });
const printed = (b) => ({ chronicle: b.chronicle.map((e) => e.headline), majors: (b.realm?.majors || []).map(String) });

describe('a file made for players is made from the same record as the players\' page at rest', () => {
  test('the houses: every name form, any case, dropped whole in both places', async () => {
    const disp = hiddenHouses(T.display).find((i) => institutionDisplayName(i) !== i.name);
    const lab = hiddenHouses(T.label).find((i) => institutionHouseLabel(i) !== i.name);
    const cat = hiddenHouses(T.display).find((i) => i.name === 'Black market');
    const shownName = houses(playersRecordAtRest(T.plain))[0];
    expect([!!disp, !!lab, !!cat, hiddenHouses(T.custom).some((i) => i.name === CUSTOM), !!shownName]).toEqual([true, true, true, true, true]);
    const lines = {
      catalogue: `Word spreads of the ${cat.name} at the river gate.`,
      display: `${institutionDisplayName(disp)} fight over the docks.`,
      label: `Coin moves through ${institutionHouseLabel(lab).toLowerCase()} by night.`,
      custom: `${CUSTOM} were seen at the gate.`,
      shown: `The ${shownName.toLowerCase()} opens early this season.`,
    };
    const members = [['a', T.display], ['b', T.label], ['d', T.custom], ['p', T.plain]];
    const entries = Object.values(lines).map((h, i) => entry(i + 1, h));
    const owner = printed(await book(members, entries, 'dm'));
    const player = printed(await book(members, entries, 'player'));
    expect(owner.chronicle).toEqual(Object.values(lines));
    expect(owner.majors.length).toBe(Object.values(lines).length);
    expect(player).toEqual({ chronicle: [lines.shown], majors: [lines.shown] });
  });

  test('a hidden power: its exact name, the union across members, and its id', async () => {
    const name = T.power.powerStructure.factions.find((f) => f.hidden === true).faction;
    const index = T.power.powerStructure.factions.findIndex((f) => f.hidden === true);
    const id = realmFactionPulseId('c', T.power.powerStructure.factions[index], index);
    const members = [['p', T.plain], ['c', T.power]];
    const entries = [
      entry(1, `${name} buys favour in ${T.plain.name}.`, { settlementIds: ['p'] }),
      entry(2, `${name} captures an institution`, { summary: `Control of the fairs is passing to ${name}.`, settlementIds: ['c'], factionIds: [id], sourceEventId: id }),
    ];
    const b = await book(members, entries, 'player');
    const text = JSON.stringify(b);
    expect([text.includes(name), text.includes(id)]).toEqual([false, false]);
    expect(printed(b).chronicle).toEqual([`${HIDDEN_POWER_MASK} buys favour in ${T.plain.name}.`, `${HIDDEN_POWER_MASK} captures an institution`]);
    expect(b.chronicle[1].summary).toBe(`Control of the fairs is passing to ${HIDDEN_POWER_MASK}.`);
    expect(JSON.stringify(await book(members, entries, 'dm'))).toContain(name);
  });

  test('accepted: a line whose words are a hidden house\'s name is dropped, whatever it means', async () => {
    const line = `The Hidden Hand is pushing for black market tolerance in ${T.display.name}.`;
    expect(printed(await book([['a', T.display]], [entry(1, line)], 'player')).chronicle).toEqual([]);
  });

  test('a campaign with nothing hidden prints its feed as before', async () => {
    const members = [['p', T.plain]];
    const entries = houses(T.plain).slice(0, 4).map((n, i) => entry(i + 1, `The ${n.toLowerCase()} is busy.`));
    const now = JSON.stringify(await book(members, entries, 'player'));
    vi.resetModules();
    vi.doMock(LEAF, () => ({ playersFeedAtRest: (e) => e }));
    const without = JSON.stringify(await book(members, entries, 'player'));
    vi.doUnmock(LEAF);
    vi.resetModules();
    expect(now).toBe(without);
  });

  test('the owner\'s book never reads the players\' feed', async () => {
    const members = [['a', T.display], ['c', T.power], ['p', T.plain]];
    const entries = [entry(1, 'Word spreads of the Black market.'), entry(2, `${T.power.powerStructure.factions.find((f) => f.hidden).faction} buys favour.`)];
    const before = JSON.stringify(await book(members, entries, 'dm'));
    vi.resetModules();
    vi.doMock(LEAF, () => ({ playersFeedAtRest: () => [] }));
    const after = JSON.stringify(await book(members, entries, 'dm'));
    const playerMocked = JSON.stringify(await book(members, entries, 'player'));
    vi.doUnmock(LEAF);
    vi.resetModules();
    expect(after).toBe(before);
    expect(JSON.parse(playerMocked).chronicle).toEqual([]);
  });
});
