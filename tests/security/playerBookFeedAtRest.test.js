/**
 * tests/security/playerBookFeedAtRest.test.js — A FILE MADE FOR PLAYERS IS MADE FROM THE SAME RECORD AS THE PLAYERS' PAGE AT REST.
 *
 * The Player Book's realm feed, in both places it prints (the chronicle chapter and the realm chapter's major headlines),
 * through `domain/display/playersFeedAtRest.js`. Constructed campaigns over born towns; every expectation is computed in the
 * same run. Every loop collects its cases and asserts once.
 */
import { rmSync } from 'node:fs';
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
import { stablePart } from '../../src/domain/worldPulse/stablePart.js';
import { advanceCampaignWorld } from '../../src/domain/worldPulse/index.js';
import { ensureRegionalGraph } from '../../src/domain/region/index.js';
import { paintedText } from '../helpers/jsPdfPaintedText.js';
import { loadBookFace as loadFace } from '../helpers/bookFaceLoader.js';

const LEAF = '../../src/domain/display/playersFeedAtRest.js';
const BOOK = '../../src/utils/generateWorldBook.js';
const saved = (s) => withPublicProse(s, composePublicProse(s));
/** The older law: a settlement saved under it may hold a hidden power of the forge's own; one of today holds none. The rule stands for the older ones. */
const OLDER = { _seatLawVersion: 2 };
const born = (seed, tier, priorityCriminal = 50, law = {}) => saved(generateSettlementPipeline({ ...birthConfig({ ...DEFAULT_CONFIG, settType: tier, priorityCriminal }), ...law }, null, { seed }));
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
  T.power = born('pf-crim-53', 'metropolis', 62, OLDER);
  T.plain = born('pf-thorp-0', 'thorp');
  T.powers = [['pf-metropolis-70', 50], ['pf-crim-53', 62], ['pf-crim-137', 76]].map(([seed, c]) => born(seed, 'metropolis', c, OLDER));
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
    expect(T.display.powerStructure.factions.filter((f) => f.hidden), 'a settlement of today holds no hidden power').toEqual([]);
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

  test('a ruined house hidden at rest is withheld as a standing one is, in both places', async () => {
    const ruined = structuredClone(T.display);
    const house = ruined.institutions.find((i) => institutionDisplayName(i) !== i.name && !houses(playersRecordAtRest(T.display)).includes(i.name));
    house.status = 'ruined';
    expect([houses(ruined).includes(house.name), houses(playersRecordAtRest(ruined)).includes(house.name)]).toEqual([true, false]);
    const line = `${institutionDisplayName(house)} were seen at the gate.`;
    const members = [['a', ruined], ['p', T.plain]];
    expect(printed(await book(members, [entry(1, line)], 'dm')).chronicle).toEqual([line]);
    expect(printed(await book(members, [entry(1, line)], 'player'))).toEqual({ chronicle: [], majors: [] });
  });

  test('accepted: a line whose words are a hidden house\'s name is dropped, whatever it means', async () => {
    const line = `The Hidden Hand is pushing for black market tolerance in ${T.display.name}.`;
    expect(printed(await book([['a', T.display]], [entry(1, line)], 'player')).chronicle).toEqual([]);
  });

  test('every string an entry carries, at any depth', async () => {
    const { playersFeedAtRest } = await import(LEAF);
    const name = T.power.powerStructure.factions.find((f) => f.hidden === true).faction;
    const index = T.power.powerStructure.factions.findIndex((f) => f.hidden === true);
    const id = realmFactionPulseId('c', T.power.powerStructure.factions[index], index);
    const e = entry(1, `${name} moves`, { id: `wizard_news.1.applied.${id}`, summary: `${name} again`, reasons: [`${name}'s hold grows`], source: name,
      factionIds: [id, 'c:merchant_guilds'], sourceEventId: id, extra: { deep: [`by ${name}`, id] } });
    const [out] = playersFeedAtRest([e], [{ id: 'c', settlement: printRecordOf(T.power, { audience: 'owner' }) }]);
    const text = JSON.stringify(out);
    expect([text.includes(name), text.includes(id), text.includes(stablePart(name))]).toEqual([false, false, false]);
    expect(out.reasons).toEqual([`${HIDDEN_POWER_MASK}'s hold grows`]);
    expect([out.factionIds, out.sourceEventId]).toEqual([['c:merchant_guilds'], null]);
  });

  test('the printed book: no hidden power by name or by its stable part, in either place', async () => {
    const { generateWorldBook } = await import(BOOK);
    const FILE = 'world-book-realm-player.pdf';
    const found = [];
    let masks = 0;
    try {
      for (const s of T.powers) { // seed-loop: collected
        const index = s.powerStructure.factions.findIndex((f) => f.hidden === true);
        const name = s.powerStructure.factions[index].faction;
        const id = realmFactionPulseId('c', s.powerStructure.factions[index], index);
        const members = [['p', T.plain], ['c', s]];
        const entries = [
          entry(1, `${name} buys favour.`, { id: `wizard_news.1.applied.${id}`, factionIds: [id], sourceEventId: id, reasons: [`${name} grows.`] }),
          entry(2, `${name} moves on the fairs.`, { settlementIds: ['c'] }),
        ];
        await generateWorldBook(campaignOf(members, entries), savesOf(members), { mode: 'player', faithUnlocked: true, now: '1/1/2026', loadFace });
        const text = paintedText(FILE);
        if (text.includes(name)) found.push(`${s.name}: name`);
        if (text.includes(stablePart(name))) found.push(`${s.name}: stable part`);
        masks += text.split(HIDDEN_POWER_MASK).length - 1;
      }
    } finally {
      rmSync(FILE, { force: true });
    }
    expect(found).toEqual([]);
    // Both places print the masked lines: two lines in the chronicle and two in the realm chapter, for each town.
    expect(masks).toBeGreaterThanOrEqual(T.powers.length * 4);
  }, 600000);

  test('real campaigns: the lines a players\' book drops are the accepted ones', async () => {
    const { playersFeedAtRest } = await import(LEAF);
    const TOPO = [
      ['trade', [['trade_dependency', 'a', 'b'], ['trade_route', 'b', 'c'], ['trade_route', 'c', 'd'], ['trade_dependency', 'd', 'e']], [{ id: 'ws.route.a', type: 'trade_disruption', severity: 0.7, affectedSettlementIds: ['a', 'b'] }]],
      ['political', [['political_authority', 'a', 'b'], ['political_authority', 'a', 'c'], ['military_protection', 'a', 'd'], ['military_protection', 'b', 'e']], [{ id: 'ws.auth.a', type: 'succession_crisis', severity: 0.75, affectedSettlementIds: ['a'] }]],
      ['resource', [['trade_route', 'a', 'b'], ['resource_competition', 'b', 'c'], ['trade_route', 'c', 'd'], ['resource_competition', 'd', 'e']], []],
      ['underworld', [['trade_dependency', 'a', 'b'], ['trade_route', 'b', 'c'], ['political_authority', 'c', 'd'], ['military_protection', 'd', 'e']], [{ id: 'ws.crime.c', type: 'racket', severity: 0.6, affectedSettlementIds: ['c'] }]],
      ['conflict', [['war_front', 'a', 'b'], ['military_protection', 'b', 'c'], ['trade_route', 'c', 'd'], ['political_authority', 'd', 'e']], [{ id: 'ws.war.a', type: 'war', severity: 0.8, affectedSettlementIds: ['a', 'b'] }]],
    ];
    const IDS = ['a', 'b', 'c', 'd', 'e'];
    const TIERS = ['village', 'town', 'city', 'town', 'hamlet'];
    const dropped = [];
    const accepted = [];
    let lines = 0;
    for (let rep = 0; rep < 2; rep++) for (const crim of [50, 85]) for (const [tid, channels, stressors] of TOPO) { // seed-loop: collected
      const cid = `${tid}-${crim}-r${rep}`;
      let saves = IDS.map((id, i) => ({ id, name: `${cid}-${id}`, phase: 'canon', campaignState: { phase: 'canon', eventLog: [], locks: {} }, settlement: born(`ch-${cid}-${id}`, TIERS[i], crim) }));
      let campaign = { id: cid, name: cid, settlementIds: IDS, worldState: { rngSeed: `${cid}-seed`, tick: 0, stressors },
        regionalGraph: ensureRegionalGraph({ channels: channels.map(([type, from, to]) => ({ type, from, to, status: 'confirmed' })) }), wizardNews: { currentTick: 0, entries: [] } };
      for (let i = 0; i < 24; i++) {
        const r = advanceCampaignWorld({ campaign, saves, interval: 'one_month', now: `2026-03-01T00:${String(i).padStart(2, '0')}:00.000Z` });
        if (!r) break;
        campaign = { ...campaign, worldState: r.worldState, regionalGraph: r.regionalGraph, wizardNews: r.wizardNews };
        saves = saves.map((x) => { const u = r.settlementUpdates.find((y) => String(y.saveId) === String(x.id)); return u ? { ...x, settlement: u.settlement } : x; });
      }
      const entries = campaign.wizardNews.entries;
      lines += entries.length;
      const kept = new Set(playersFeedAtRest(entries, saves.map((s) => ({ id: s.id, settlement: printRecordOf(s.settlement, { audience: 'owner' }) }))).map((e) => e.id));
      const markets = saves.some((s) => hiddenHouses(printRecordOf(s.settlement, { audience: 'owner' })).some((i) => i.name === 'Black market'));
      for (const e of entries) {
        const line = `${e.headline} — ${e.summary}`;
        if (!kept.has(e.id)) dropped.push(line);
        if (markets && /black market tolerance/.test(line)) accepted.push(line);
      }
    }
    expect(lines).toBeGreaterThan(3000);
    expect(dropped.filter((l) => !/black market tolerance/.test(l))).toEqual([]);
    // 5 -> 2: in settlements of today no "Hidden Hand" and no guild stands as a power, so three such lines are not written
    // RE-RECORDED 2026-12-23 (3d53e4737e, what stands where): 2 -> 3, each the accepted black market line (the line above), of a power that stands there
    // RE-KEYED 2026-12-25: 3 -> the lines the same campaigns print of that kind, found by their own words (1 today): the forge moves how many powers of the trade
    // push for it, and the feed drops every one of them where a member hides its Black market, and no other line
    expect(dropped).toEqual(accepted);
    expect(accepted.length, 'NOT VACUOUS: a line was dropped').toBeGreaterThan(0);
  }, 600000);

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
