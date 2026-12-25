/**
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
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { enumerateDossierObjects, rankDossierObjects, matchScore, foldSearchText, searchOwnWordsFor, searchQueryTwins, wholeWordsTier, MATCH } from '../../src/domain/dossier/dossierSearch.js';
import { SEARCH_WORD_GROUPS, SEARCH_HELD_ROWS } from '../../src/domain/dossier/dossierSearchWords.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { institutionalCatalog, catalogIdForName } from '../../src/data/institutionalCatalog.js';
import { INSTITUTION_SERVICES } from '../../src/data/institutionServices.js';
import { SUPPLY_GOODS } from '../../src/data/supplyGoods.js';
import { serviceEntriesOf } from '../../src/components/new/tabs/ServicesTab.jsx';

const born = (settType, culture, seed) => generateSettlementPipeline(
  { settType, culture, terrainOverride: 'auto', tradeRouteAccess: 'random_trade', monsterThreat: 'civilized' },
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
  });

  it('every group, every common word whole, with an "s" added and its beginnings, three readers, four towns: what is found lies inside what the typed word and the named groups\' own words find today', () => {
    const leaks = [];
    let widened = 0;
    for (const t of TOWNS) {
      for (const [who, page] of pagesOf(t)) {
        for (const q of QUERIES) {
          const allowed = todayTyped(page, q);
          for (const v of searchQueryTwins(q)) for (const w of searchOwnWordsFor(v)) for (const k of today(page, w)) allowed.add(k);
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

  it('the named groups are exactly the groups of which the query is a common word, whole, or one with an "s" added', () => {
    for (const q of QUERIES) {
      const names = (c) => c === q || `${c}s` === q;
      const own = new Set(SEARCH_WORD_GROUPS.filter((g) => g.common.some((c) => names(foldSearchText(c)))).flatMap((g) => g.own.map(foldSearchText)));
      own.delete(q);
      expect(new Set(searchOwnWordsFor(q)), q).toEqual(own);
    }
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
    const reach = [];
    for (const g of SEARCH_WORD_GROUPS) for (const w of g.own) for (const n of heldNames) {
      if (foldSearchText(w).includes(foldSearchText(n)) || matchScore({ names: [n], text: [n] }, foldSearchText(w)) !== MATCH.NONE) reach.push(`${w} -> ${n}`);
    }
    expect(reach).toEqual([]);
  });

  it('(b) no common word of the table is a word for any of them', () => {
    const reach = [];
    for (const g of SEARCH_WORD_GROUPS) for (const c of g.common) for (const n of heldNames) {
      if (wholeWordsTier(foldSearchText(n), foldSearchText(c)) !== MATCH.NONE) reach.push(`${c} -> ${n}`);
    }
    expect(reach).toEqual([]);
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
