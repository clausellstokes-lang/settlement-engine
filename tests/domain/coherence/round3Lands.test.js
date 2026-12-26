/**
 * round3Lands.test.js: A LAND, A ROAD, A SIZE AND AN AGE ARE ASKED BEFORE A LINE NAMES THEM, AT A BIRTH (docs/chair/2026-12-26/round-3/lands.md, classes
 * 4 to 6, 8, 11 to 14 and 16 to 19). Seventy-two settlements are born as the Forge button sends them and their lines read as their pages print them.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { churchLineShown, placeLineShown } from '../../../src/domain/display/churchLinesElsewhere.js';
import { deriveSupportingCapabilities, criminalOpNote } from '../../../src/domain/display/defenseDisplay.js';
import { withHistoryShown } from '../../../src/domain/display/historyShown.js';
import { institutionDescShown } from '../../../src/domain/display/institutionDescShown.js';
import { deriveDailyLife } from '../../../src/domain/dailyLife.js';
import { withPeopleShown } from '../../../src/domain/people/linesThatFit.js';
import { rootsOf } from '../../../src/domain/voices/roots.js';
import { flowFiltersOf } from '../../../src/components/new/tabs/economicsView.js';
import { chainsOnPage } from '../../../src/domain/display/chainsOnPage.js';
import { TITLE_SECRETS } from '../../../src/data/people/titleSecretsPresentations.js';
import { SECRETS_DENIED_BY_TEMPERAMENT } from '../../../src/data/npcData.js';
import { landBirths } from './round3LandsBirths.js';

const BOATS = /dock|harbour|wharf|quay|\bport\b/i;
const BIG = ['city', 'metropolis'];

/** What one settlement's pages say, by page. @param {any} s */
function pagesOf(s) {
  const say = (/** @type {unknown} */ line) => String(churchLineShown(line, s) ?? '');
  const h = withHistoryShown(s).history;
  const people = withPeopleShown(s);
  return {
    history: [h.founding?.reason, h.founding?.initialChallenge, ...h.historicalEvents.map((/** @type {any} */ e) => e.description), ...h.currentTensions.map((/** @type {any} */ t) => t.description)].map(say).join('\n'),
    hooks: [...h.currentTensions, ...h.historicalEvents].flatMap((/** @type {any} */ t) => t.plotHooks || []).map((/** @type {any} */ x) => say(typeof x === 'string' ? x : x?.text)).join('\n'),
    people: people.npcs.flatMap((/** @type {any} */ n) => [n.secret?.what, n.secret?.stakes, n.presentation?.behaviour, n.presentation?.impression, n.behaviour]).join('\n'),
    houses: s.institutions.map((/** @type {any} */ i) => institutionDescShown(i, s, { audience: 'owner' })).join('\n'),
    services: Object.values(s.availableServices || {}).flat().map((/** @type {any} */ r) => say(r?.desc)).join('\n'),
    incomes: s.economicState.incomeSources.map((/** @type {any} */ r) => say(r.desc)).join('\n'),
    pressure: [say(s.pressureSentence), say(s.arrivalScene)].join('\n'),
    daily: ['a', 'b', 'c'].map((p) => JSON.stringify(deriveDailyLife({ ...s, id: `${s.id}-${p}` }).slots)).join('\n'),
    ruled: say(s.powerStructure?.seat?.desc ?? ''),
  };
}

/** @type {Array<{ key: string, field: string, s: any, p: ReturnType<typeof pagesOf> }>} */
let ALL;
beforeAll(async () => { ALL = (await landBirths('b')).map((b) => ({ ...b, p: pagesOf(b.s) })); }, 180000);

const land = (/** @type {any} */ s) => s.config.terrainType, road = (/** @type {any} */ s) => s.config.tradeRouteAccess;
const boatsLand = (/** @type {any} */ s) => ['port', 'river'].includes(road(s)) || s.institutions.some((/** @type {any} */ i) => BOATS.test(i.name));
/** The births of a state on which a page says what it can't, by key. @param {(s: any) => boolean} of @param {(x: any) => unknown} wrong */
const failing = (of, wrong) => ALL.filter((x) => of(x.s)).filter(wrong).map((x) => x.key);

describe('the sea, where no boat lands (5)', () => {
  const dry = (/** @type {any} */ s) => !boatsLand(s);
  test('nobody came by sea or by the river', () => {
    expect(ALL.filter((x) => dry(x.s) && ['coastal', 'riverside'].includes(land(x.s))).length).toBeGreaterThan(3);
    expect(failing(dry, (x) => [...rootsOf(x.s).values()].some((r) => r.how === 'sea' || r.how === 'river'))).toEqual([]);
  });
  test('no harbour, no dock and no ship stands in the history', () => {
    expect(failing(dry, (x) => /harbour|dockside|dock buildings|\bships\b|maritime ports|wharf buildings/.test(x.p.history))).toEqual([]);
  });
  test('nobody buys what was stolen from ships', () => {
    expect(failing(dry, (x) => /ship's stores|every ship and household/.test(x.p.people))).toEqual([]);
  });
});

describe('a desert (6)', () => {
  const desert = (/** @type {any} */ s) => land(s) === 'desert';
  test('has no stream to foul, no woods to talk of and no water to drive a hammer', () => {
    expect(failing(desert, (x) => /into the stream|or the stream\.|downstream|about the woods/.test(x.p.people) || /water power|^Timber houses/m.test(x.p.houses))).toEqual([]);
  });
  test('calls no forest its own', () => {
    expect(failing(desert, (x) => /Local forest/.test(x.p.incomes))).toEqual([]);
  });
});

describe('a place no road reaches (8)', () => {
  const cutOff = (/** @type {any} */ s) => road(s) === 'isolated';
  test('has no second supply route, no crossroads and no merchants from far away', () => {
    expect(failing(cutOff, (x) => /other supply route/.test(x.p.hooks) || /at the crossroads/.test(x.p.people + x.p.hooks) || /merchants from (?:distant regions|across the region)/.test(x.p.services))).toEqual([]);
  });
  test('has no fair that merchants from other lands come to', () => {
    expect(failing(cutOff, (x) => /^(?:Merchants come from other lands, and|Merchants from abroad\.|Foreign traders attend)/m.test(x.p.houses))).toEqual([]);
  });
  test('lost no mountain trade where no mountain is', () => {
    expect(failing((s) => !['mountain', 'hills'].includes(land(s)), (x) => /mountain trade/.test(x.p.history))).toEqual([]);
  });
});

describe('the sizes (11 to 13)', () => {
  const big = (/** @type {any} */ s) => BIG.includes(s.tier);
  test('nobody knows everybody in a city, and its houses are not told as the only ones', () => {
    expect(failing(big, (x) => /knows every family by its children|Knows every household by the bread/.test(x.p.people) || /most people cross paths/.test(x.p.daily))).toEqual([]);
    expect(failing((s) => big(s) && s.institutions.filter((/** @type {any} */ i) => /smith/i.test(i.name) && /s \(|smiths/i.test(i.name)).length > 0, (x) => /and the smithy buys the metal/.test(x.p.houses) || /Local ore feeds the smithy,/.test(x.p.incomes))).toEqual([]);
  });
  test('a thorp and a hamlet have no body of officials to bribe', () => {
    const lines = ['Powerful people are resisting an inquiry into officials whose corruption has come to light', 'There is proof that officials took bribes, and the ones named are blocking any inquiry', 'Corruption among officials has been exposed, but those in power are stifling the investigation'];
    expect(failing((s) => ['thorp', 'hamlet'].includes(s.tier), (x) => lines.some((l) => /officials/.test(placeLineShown(l, x.s))) || /inquiry into officials|proof that officials|Corruption among officials/.test(x.p.history))).toEqual([]);
    expect(failing((s) => !['thorp', 'hamlet'].includes(s.tier), (x) => lines.some((l) => placeLineShown(l, x.s) !== l))).toEqual([]);
  });
  test('no guard goes up and down by turns where nobody is paid to keep watch', () => {
    expect(failing((s) => !s.institutions.some((/** @type {any} */ i) => /watch|garrison|guard|barracks/i.test(i.name)), (x) => /night(?:'|’)s guard comes down off the walls/.test(x.p.daily))).toEqual([]);
  });
});

describe('the years (14)', () => {
  const young = (/** @type {any} */ s) => s.history?.age <= 60;
  test('nothing is older than memory in a place whose founding people still remember', () => {
    expect(ALL.filter((x) => young(x.s)).length).toBeGreaterThan(8);
    expect(failing(young, (x) => /lost their names to the weather|filled generations (?:ago|back)/.test(x.p.houses) || /longer than anyone can remember/.test(x.p.pressure) || /as long as anyone remembers/.test(x.p.ruled))).toEqual([]);
  });
});

describe('one page against itself (16 to 19)', () => {
  test('a hedge wizard wards no place and answers no spell', () => {
    const lone = (/** @type {any} */ s) => /^(?:Hedge wizard|Travelling hedge wizard):/.test(deriveSupportingCapabilities(s).find((c) => c.label === 'Arcane Support')?.note ?? '');
    expect(ALL.filter((x) => lone(x.s)).length).toBeGreaterThan(0);
    expect(failing(lone, (x) => /wards and counterspells/.test(deriveSupportingCapabilities(x.s).find((c) => c.label === 'Arcane Support')?.note ?? ''))).toEqual([]);
  });
  test('the head of the supply chains counts as many at work as the filters under it', () => {
    expect(failing(() => true, (x) => {
      const f = flowFiltersOf({ chains: chainsOnPage(x.s), institutionalServices: x.s.economicState.institutionalServices || [], incomeSources: [], town: x.s, flowFilter: 'all' });
      const of = (/** @type {string} */ word) => Number(f.filters.map((c) => new RegExp(`^${word} \\((\\d+)\\)$`).exec(c.label)?.[1]).find(Boolean) ?? 0);
      const atWork = of('Running') + of('Transit') + of('Magically sustained'); // what passes through and what magic keeps up are at work too
      return atWork > 0 && !f.countWords.includes(`${atWork} active`);
    })).toEqual([]);
  });
  test('no secret that sells what is owed to all stands beside a temperament that denies it', () => {
    const wrongs = ["Sells the college's places to the children of rich families who cannot sing a note", 'Buys stolen horses and sells them on far from where they were taken', 'Lets families off the road work and the hauling if they bring gifts, and sends the others twice',
      'Takes coin to let certain ships dock without inspection', 'Carves false seals for a buyer who never says what they are for'];
    const table = Object.values(TITLE_SECRETS).flat().map((r) => r.secret);
    expect(wrongs.filter((w) => !table.includes(w))).toEqual([]);
    expect(wrongs.filter((w) => !SECRETS_DENIED_BY_TEMPERAMENT.incorruptible.test(w))).toEqual([]);
    expect(SECRETS_DENIED_BY_TEMPERAMENT.conscientious.test('Sells the meat of animals that died of sickness, cut so the signs do not show')).toBe(true);
    expect(failing(() => true, (x) => x.s.npcs.some((/** @type {any} */ n) => SECRETS_DENIED_BY_TEMPERAMENT[n.personality?.dominant]?.test(n.secret?.what ?? '') && !/^Knows\b/.test(n.secret.what)))).toEqual([]);
  });
  test('a gang is no rule of violence over the streets of a safe place', () => {
    expect(criminalOpNote('Street gang')).not.toMatch(/held by violence/);
  });
});
