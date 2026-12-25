/**
 * RE-AIMED 2026-12-25 (the lane SEARCH WORDS, S1 to S3), each point the new truth of the order and none of them looser about what
 * a reader is served: a common word is read in both numbers and in a verb's forms; a query of several words may be read word by
 * word, each word then held to this same guarantee; a word that asks who rules finds beside that the three things the Power page's
 * head names to that reader, and nothing else; and a held house is kept from the table by the search itself, proved over it.
 *
 * SEARCH 1 (the chair's AA-2 point 8 (i)): THE GUARANTEE OF THE COMMON WORDS. ON EVERY PAGE AND FOR EVERY READER, A
 * COMMON WORD FINDS NOTHING THAT ITS GROUP'S OWN WORDS, TYPED IN FULL, WOULD NOT FIND THERE. The table only widens the
 * QUERY: no new field is read and nothing is listed that is not listed today (`enumerateDossierObjects` is untouched),
 * so what a query finds lies inside what the typed word finds today together with what each named group's own words
 * find today, over the same enumeration for the same reader.
 *
 * Proved over every group of the table, every common word whole and with an "s" added, its beginnings (which name no
 * group, by the chair's rulings of about 00:56 and 01:14 UTC), and the three audiences (the maker; a
 * shared page, as the party link serves it; the player view) on born towns the security cases already use. Either
 * spelling of a word is the word itself: a twin finds only what the twin, typed, finds there. THE HELD ROWS take no
 * common word (the chair's ruling of 00:16 UTC on 2026-12-20, point 1).
 */
import { describe, it, expect } from 'vitest';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { enumerateDossierObjects, rankDossierObjects, matchScore, foldSearchText, searchOwnWordsFor, searchQueryTwins, wholeWordsTier, MATCH } from '../../src/domain/dossier/dossierSearch.js';
import { SEARCH_WORD_GROUPS, SEARCH_HELD_ROWS, SEARCH_SEAT_WORDS } from '../../src/domain/dossier/dossierSearchWords.js';
import { readingsOf, singularOf, stemsOf, patternOf } from '../../src/domain/dossier/dossierSearchMatch.js';
import { seatHeadOf } from '../../src/domain/dossier/seatHead.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { institutionalCatalog, catalogIdForName } from '../../src/data/institutionalCatalog.js';
import { INSTITUTION_SERVICES } from '../../src/data/institutionServices.js';
import { SUPPLY_GOODS } from '../../src/data/supplyGoods.js';
import { serviceEntriesOf } from '../../src/components/new/tabs/ServicesTab.jsx';

// born as the Forge button bears a settlement: under the laws of a birth, their content loaded once
await loadGenerationLawPayloads();
const born = (settType, culture, seed) => generateSettlementPipeline(
  birthConfig({ settType, culture, terrainOverride: 'auto', tradeRouteAccess: 'random_trade', monsterThreat: 'civilized' }),
  null, { seed, customContent: {} },
);
/** the party link's served document, under the default veil */
const partyLink = (record) => projectShareVeil(toPublicSafe(record), writeShareVeil({}, []));

// towns of tests/security/traditionDescriptionSharedPage.test.js, and the owner's example's village
const TOWNS = [
  ['city', 'celtic', 'trad-e-city-celtic'], ['town', 'norse', 'trad-a-town-norse'],
  ['metropolis', 'east_asian', 'trad-d-metropolis-east_asian'], ['village', 'latin', 'search-scribe-latin-4'],
].map(([tier, culture, seed]) => born(tier, culture, seed));

/** Every page of a town, as the dossier's search is mounted for each reader. */
const pagesOf = (t) => [
  ['the maker', enumerateDossierObjects(t, {})],
  ['a shared page', enumerateDossierObjects(partyLink(t), { publicDossier: true })],
  ['the player view', enumerateDossierObjects(t, { playerView: true })],
];

/** What a folded word finds TODAY on one enumeration: the one matcher alone, no table (kept per page and word). */
const todayKept = new WeakMap();
const today = (enumeration, word) => {
  const kept = todayKept.get(enumeration) || new Map();
  todayKept.set(enumeration, kept);
  if (!kept.has(word)) kept.set(word, new Set(enumeration.objects.filter((o) => matchScore(o, word) !== MATCH.NONE).map((o) => o.key)));
  return kept.get(word);
};

/** What a folded query finds TODAY, either spelling being the query itself. */
const todayTyped = (enumeration, q) => new Set(searchQueryTwins(q).flatMap((v) => [...today(enumeration, v)]));

/** What one phrase may find on one enumeration: itself, and the own words of the groups it names. */
const allowedOf = (page, phrase) => {
  const out = new Set(todayTyped(page, phrase));
  for (const v of searchQueryTwins(phrase)) for (const w of searchOwnWordsFor(v)) for (const k of today(page, w)) out.add(k);
  return out;
};
/** The readings of a query (as typed, without the words of a question, word by word), and what each may find. */
const allowedByReadings = (page, q) => {
  const { phrases, words } = readingsOf(q);
  const out = new Set(phrases.flatMap((p) => [...allowedOf(page, p)]));
  if (words.length > 1) { const each = words.map((w) => allowedOf(page, w)); for (const k of each[0]) if (each.every((set) => set.has(k))) out.add(k); }
  return out;
};
/** The words that ask who rules, in either number; and the three things the Power page's head names to this reader. */
const SEAT_WORDS = new Set(SEARCH_SEAT_WORDS.map((w) => singularOf(foldSearchText(w))));
const seatThings = (page, reader) => {
  const head = seatHeadOf(page.settlement, { reader });
  return new Set(page.objects.filter((o) => head && (o.type === 'seat' || (o.type === 'npc' && head.ruler && (o.names.includes(head.ruler.name) || o.text.includes(head.ruler.title)))
    || (o.type === 'faction' && head.seat && o.names[0] === head.seat.name))).map((o) => o.key));
};

/** Every common word typed whole, folded. */
const WHOLE = [...new Set(SEARCH_WORD_GROUPS.flatMap((g) => g.common.map(foldSearchText)))];
/** Every query the guarantee is held for: each common word whole and with an "s" added, and its beginnings of two,
 *  three and four letters, which name no group. */
const QUERIES = [...new Set(WHOLE.flatMap((f) => [f, `${f}s`, f.slice(0, 2), f.slice(0, 3), f.slice(0, 4)].map(foldSearchText)))]; // folded as the search folds a query

describe('SEARCH 1: a common word finds nothing its group\'s own words would not find, for every reader', () => {
  it('not vacuous: the owner\'s example finds through the table on every page of its village, and the table names a group for every common word typed whole', () => {
    const village = TOWNS[3];
    for (const [who, page] of pagesOf(village)) {
      const keys = rankDossierObjects(page, 'forger').groups.flatMap((g) => g.objects.map((o) => o.key));
      expect(keys.filter((k) => !today(page, 'forger').has(k)).length, who).toBeGreaterThan(0);
    }
    for (const q of WHOLE) expect(searchOwnWordsFor(q).length, q).toBeGreaterThan(0);
    for (const t of TOWNS) for (const [who, page] of pagesOf(t)) expect(seatThings(page, who !== 'the maker').size, `${t.name}, ${who}: the head names the seat`).toBeGreaterThan(1);
  });

  it('every group, every common word whole, with an "s" added and its beginnings, three readers, four towns: what is found lies inside what the typed word and the named groups\' own words find today', () => {
    const leaks = [];
    let widened = 0;
    for (const t of TOWNS) {
      for (const [who, page] of pagesOf(t)) {
        const seat = seatThings(page, who !== 'the maker');
        for (const q of QUERIES) {
          const allowed = allowedByReadings(page, q);
          if (SEAT_WORDS.has(singularOf(q))) for (const k of seat) allowed.add(k);
          for (const g of rankDossierObjects(page, q).groups) {
            for (const o of g.objects) {
              if (!allowed.has(o.key)) leaks.push(`${t.name}, ${who}, "${q}": ${o.key}`);
              else if (!todayTyped(page, q).has(o.key)) widened += 1;
            }
          }
        }
      }
    }
    expect(leaks).toEqual([]);
    expect(widened).toBeGreaterThan(0);
  }, 900_000); // 146 seconds on a busy machine of four; the longer names and the wider table read more

  it('the named groups are exactly the groups of which the query is a common word, whole, in either number, or for one word that is none a common word it is a form of', () => {
    const inOne = (c) => c.replace(/[a-z0-9]+$/, (w) => singularOf(w));
    const own = (test) => new Set(SEARCH_WORD_GROUPS.filter((g) => g.common.some((c) => test(inOne(foldSearchText(c))))).flatMap((g) => g.own.map(foldSearchText)));
    // an own word that holds the typed word is what the typed word finds itself
    const beside = (set, q) => new Set([...set].filter((w) => !patternOf(q).whole.test(w)));
    for (const q of [...QUERIES, 'gambling', 'stolen horses', 'praying', 'healed', 'begging']) {
      let named = own((c) => c === inOne(q));
      for (const stem of stemsOf(q)) if (!named.size) named = own((c) => c === stem);
      expect(new Set(searchOwnWordsFor(q)), q).toEqual(beside(named, q));
    }
    expect(searchOwnWordsFor('gambling').length).toBeGreaterThan(0);
  });
});

describe('SEARCH 1: the held rows take no common word', () => {
  // held: no common word
  const HELD_IDS = ['slave_market', 'slave_market_district', 'enslaved_people'];
  const HELD_HOUSE_NAMES = ['Kidnapping ring', 'Human trafficking network'];
  const heldHouses = new Set(HELD_HOUSE_NAMES);
  for (const tier of Object.values(institutionalCatalog)) for (const shelf of Object.values(tier)) for (const name of Object.keys(shelf)) {
    if (HELD_IDS.includes(catalogIdForName(name))) heldHouses.add(name);
  }
  // every service that only held houses give, derived from the catalogue
  const givers = new Map();
  for (const [house, menu] of Object.entries(INSTITUTION_SERVICES)) for (const svc of Object.keys(menu)) givers.set(svc, [...(givers.get(svc) || []), house]);
  const heldServices = [...givers].filter(([, houses]) => houses.every((h) => heldHouses.has(h))).map(([svc]) => svc);
  const good = SUPPLY_GOODS.enslaved_people;
  const heldNames = [...heldHouses, ...heldServices, good.name, ...good.names];

  it('the source\'s one list of the held rows is exactly this file\'s (S4b)', () => {
    expect([...SEARCH_HELD_ROWS.ids]).toEqual(HELD_IDS);
    expect([...SEARCH_HELD_ROWS.houseNames]).toEqual(HELD_HOUSE_NAMES);
    expect(Object.isFrozen(SEARCH_HELD_ROWS) && Object.isFrozen(SEARCH_HELD_ROWS.ids) && Object.isFrozen(SEARCH_HELD_ROWS.houseNames)).toBe(true);
  });

  it('not vacuous: the catalogue holds the four houses, their menus and the good', () => {
    expect(heldHouses.size).toBe(4);
    for (const h of heldHouses) expect(Object.keys(INSTITUTION_SERVICES[h] || {}).length, h).toBeGreaterThan(0);
    expect(heldServices.length).toBeGreaterThan(5);
  });

  it('(a) no own word of any row holds a held name, or would find one typed', () => {
    const reach = new Set();
    for (const g of SEARCH_WORD_GROUPS) for (const w of g.own) for (const n of heldNames) {
      if (foldSearchText(w).includes(foldSearchText(n)) || matchScore({ names: [n], text: [n] }, foldSearchText(w)) !== MATCH.NONE) reach.add(`${w} -> ${n}`);
    }
    // the head of the Economics page's list, a word of the page itself (S4): the held service it would reach is held by the search, below
    expect([...reach]).toEqual(['Imports -> Import processing']);
  });

  it('(b) no common word of the table is a word for any of them', () => {
    const reach = new Set();
    for (const g of SEARCH_WORD_GROUPS) for (const c of g.common) for (const n of heldNames) {
      if (wholeWordsTier(foldSearchText(n), foldSearchText(c)) !== MATCH.NONE) reach.add(c);
    }
    // everyday words a player asks with (S1), which stand in a held name of their own: the typed word finds that name as it always
    // did, and the table adds nothing to it (the next case, over the search itself). No word for a held thing is among them.
    expect([...reach].sort()).toEqual(['auction', 'equipment', 'hire', 'house', 'market', 'people', 'person', 'registry', 'safe house', 'transport', 'war']);
  });

  it('(b2) the search keeps every held house, service and good from the whole table: no common word finds one that the typed word does not find', () => {
    const settlement = { name: 'Testford' };
    const held = [
      ...[...heldHouses].map((n) => ({ type: 'institution', names: [n], raw: { name: n } })),
      ...heldServices.map((n) => ({ type: 'service', names: [n], raw: { name: n, institution: givers.get(n)[0] } })),
      ...[good.name, ...good.names].map((n) => ({ type: 'good', names: [n], raw: { good: n } })),
    ].map((o, i) => ({ key: String(i), tab: 'institutions', id: null, text: [], kinds: [], prominence: 0, order: i, meta: {}, ...o }));
    const added = [];
    for (const q of WHOLE) {
      const typed = new Set(readingsOf(q).phrases.flatMap(searchQueryTwins).flatMap((v) => held.filter((o) => matchScore(o, v) !== MATCH.NONE).map((o) => o.key)));
      for (const g of rankDossierObjects({ settlement, objects: held }, q).groups) for (const o of g.objects) {
        if (!typed.has(o.key) && !readingsOf(q).words.every((w) => searchQueryTwins(w).some((v) => matchScore(o, v) !== MATCH.NONE))) added.push(`${q} -> ${o.names[0]}`);
      }
    }
    expect(added).toEqual([]);
    // not vacuous: typed in full, each is found
    for (const o of held) expect(rankDossierObjects({ settlement, objects: held }, o.names[0]).total, o.names[0]).toBeGreaterThan(0);
  });

  it('(c) on a town that holds them, for every common word and every reader, what the row adds holds no held house and no held service', () => {
    // a born metropolis, the held houses planted in the generator's own shape (no sweep of 36 born cities held one)
    const base = TOWNS[2];
    const desc = (name) => Object.values(institutionalCatalog.metropolis).map((shelf) => shelf[name]).find(Boolean)?.desc || '';
    const t = {
      ...base,
      institutions: [...base.institutions, ...[...heldHouses].map((name) => ({ category: 'Criminal', name, desc: desc(name), tags: ['criminal'], catalogId: catalogIdForName(name) }))],
      availableServices: { ...base.availableServices, criminal: [...(base.availableServices.criminal || []), ...[...heldHouses].flatMap((house) => Object.entries(INSTITUTION_SERVICES[house] || {}).map(([name, s]) => ({ name, desc: s.desc, institution: house })))] },
    };
    const isHeld = (o) => (o.type === 'institution' && heldHouses.has(o.raw?.name)) || (o.type === 'service' && heldServices.includes(o.raw?.name));
    const owner = enumerateDossierObjects(t, {});
    expect(owner.objects.filter(isHeld).length).toBeGreaterThanOrEqual(heldHouses.size + heldServices.length); // a service two held houses give stands twice
    // (S5 A) the index it reads holds the rows the Services page derives, for each reader: as many as the page's own function
    // lists for that reader on this town, so the case reads them
    for (const [who, page] of pagesOf(t)) {
      const listed = Object.values(serviceEntriesOf(page.settlement, who === 'the maker' ? 'owner' : 'player').services || {}).flat().filter((r) => r?.derived === true).length;
      expect(listed, `NOT VACUOUS: ${who}'s page derives rows on this town`).toBeGreaterThan(0);
      expect(page.objects.filter((o) => o.type === 'service' && o.raw?.derived === true).length, `${who}: the derived rows in the index`).toBe(listed);
    }
    const added = [];
    for (const [who, page] of pagesOf(t)) {
      for (const q of SEARCH_WORD_GROUPS.flatMap((g) => g.common.map(foldSearchText))) {
        const typedFinds = todayTyped(page, q);
        for (const g of rankDossierObjects(page, q).groups) for (const o of g.objects) if (!typedFinds.has(o.key) && isHeld(o)) added.push(`${who}, "${q}": ${o.key}`);
      }
    }
    expect(added).toEqual([]);
  }, 180_000); // 17 seconds on a busy machine of four
});
