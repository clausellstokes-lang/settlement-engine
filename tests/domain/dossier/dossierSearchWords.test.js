/**
 * SEARCH 1 (the owner's order of 2026-12-19; the chair's AA-2 point 8 (i) and its ruling of 00:16 UTC on 2026-12-20):
 * THE DOSSIER'S SEARCH FINDS A THING ALSO BY THE COMMON WORDS A PERSON AT THE TABLE TYPES FOR IT, AND STANDS WHAT IT
 * FINDS IN ORDER OF RELEVANCE.
 *   (W2) a common word typed whole (or with an "s" added) also searches its group's own words through the one
 *        matcher, an own word counting only as whole words;
 *   (W3) from the top: the typed word in a NAME (today's four steps); an own word in a NAME or a person's role, title
 *        or office; the typed word in the text; an own word in the text. What the typed word finds today keeps its order;
 *   (W4) either spelling finds both: a twin is matched as the query itself;
 *   (W1) the table's own words are words the source can print, and no common word stands twice.
 * RE-AIMED 2026-12-25 (the lane SEARCH WORDS, S1, S3, S5), each case the new truth of the order: a thing found by the table stands with
 * the things found by name, under a whole word of a name and over a text; a word counts from its start; "forge" is the smiths' word.
 * The steps themselves stand in tests/domain/dossier/dossierSearchMatch.test.js.
 * The guarantee for every reader, and the held rows, stand in tests/security/dossierSearchWords.test.js.
 */
import { describe, it, expect } from 'vitest';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { searchDossier, enumerateDossierObjects, rankDossierObjects, matchScore, MATCH, foldSearchText, wholeWordsTier, searchQueryTwins, searchOwnWordsFor } from '../../../src/domain/dossier/dossierSearch.js';
import { SEARCH_WORD_GROUPS } from '../../../src/domain/dossier/dossierSearchWords.js';
import { STEP, patternOf } from '../../../src/domain/dossier/dossierSearchMatch.js';
import { SEARCH_SPELLING_PAIRS } from '../../../src/domain/dossier/dossierSearchSpellings.js';
import { institutionalCatalog } from '../../../src/data/institutionalCatalog.js';
import { INSTITUTION_SERVICES } from '../../../src/data/institutionServices.js';
import { HOUSE_NAMES_BY_CULTURE } from '../../../src/data/houseNamesByCulture.js';
import { POOL_BY_TITLE } from '../../../src/generators/people/poolMap.js';
import { OFFICE_WORDS } from '../../../src/data/officeTitles.js';
import { SUPPLY_GOODS } from '../../../src/data/supplyGoods.js';
import { RESOURCE_DATA, SPECIAL_RESOURCES } from '../../../src/data/resourceData.js';
import { institutionDisplayName } from '../../../src/domain/display/institutionDisplayName.js';
import { resourceDisplayName } from '../../../src/domain/display/resourceDisplayName.js';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

// born as the Forge button bears a settlement: under the laws of a birth, their content loaded once
await loadGenerationLawPayloads();
const born = (settType, culture, seed) => generateSettlementPipeline(
  birthConfig({ settType, culture, terrainOverride: 'auto', tradeRouteAccess: 'random_trade', monsterThreat: 'civilized' }),
  null, { seed, customContent: {} },
);

/** Every found object of one search, best first, as `type:name@score`. */
const found = (result) => result.groups.flatMap((g) => g.objects.map((o) => `${o.type}:${o.names[0]}@${o.score}`));
/** The score of a thing found by an own word of the table in its name, its office or its kind: under any whole word of a name, over any text. */
const byTable = (score) => score < STEP.NOUN && score > MATCH.NAME;

describe('SEARCH 1 (W2, W3): the owner\'s own example, "forger" finds the scriveners', () => {
  // a village of the latin culture that holds the Village scribe and its face, the scribe (seed found by a sweep of
  // born villages; nothing of it holds the letters "forger")
  const town = born('village', 'latin', 'search-scribe-latin-4');
  // one thing that holds the typed letters in its text alone: an event of the town's history
  const planted = {
    ...town,
    history: { ...town.history, historicalEvents: [...(town.history?.historicalEvents || []), { name: 'The Hanging at the Ford', type: 'crime', description: 'A forger was hanged at the ford.' }] },
  };

  it('the town holds the scrivener\'s house and its face', () => {
    expect(town.name).toBe('Novemaria'); // RE-AIMED 2026-12-22: the same seed's town name, was Campovicus
    expect(town.institutions.map((i) => i.name)).toContain('Village scribe');
    expect(town.npcs.some((n) => n.title === 'the scribe')).toBe(true);
  });

  it('"forger" finds the Village scribe, its services and its face, which the typed word alone does not reach', () => {
    const hits = searchDossier(town, 'forger').groups.flatMap((g) => g.objects);
    const face = town.npcs.find((n) => n.title === 'the scribe');
    for (const [type, name] of [['institution', 'Village scribe'], ['service', 'Letter writing'], ['npc', face.name]]) { // a person found by role stands with the names
      const hit = hits.find((o) => o.type === type && o.names.includes(name));
      expect(hit, name).toBeTruthy();
      expect(byTable(hit.score), `${name}@${hit.score}`).toBe(true);
    }
  });

  it('the scriveners stand above a thing that holds "forger" only in its text, and the page leads with them', () => {
    const result = searchDossier(planted, 'forger');
    const all = result.groups.flatMap((g) => g.objects);
    const house = all.find((o) => o.type === 'institution' && o.names.includes('Village scribe'));
    const hanging = all.find((o) => o.type === 'event' && o.names[0] === 'The Hanging at the Ford');
    expect(house && hanging).toBeTruthy();
    expect(house.score).toBeGreaterThan(hanging.score);
    expect(hanging.score).toBe(MATCH.TEXT);
    expect(result.groups[0].objects[0]).toBe(house);
  });

  it('a thing found by a common word alone never opens as a typed name does (never MATCH.EXACT)', () => {
    const hits = searchDossier(town, 'forger').groups.flatMap((g) => g.objects);
    expect(hits.length).toBeGreaterThan(0);
    for (const o of hits) expect(o.score, o.names[0]).toBeLessThan(STEP.NOUN); // under every whole word of a name, so under EXACT
  });
});

describe('SEARCH 1 (W3): the order of relevance, step for step, on a town where one word is answered both ways', () => {
  const house = (name, desc = '') => ({ name, category: 'Crafts', desc });
  const town = {
    name: 'Testford', tier: 'town',
    institutions: [
      house('Old Notary Hall'), // own word in the name
      house('Wool Yard', 'Kept by a scrivener.'), // own word in the text
      house('Village scribe'), // own word in the name, the first of its row
      house('Rope Walk', 'They say the rope-maker is a forger.'), // typed word in the text: 1
      house('Notary Lane', 'A forger once lived here.'), // typed word in the text and an own word in the name: the name's place
      house('Brightforgery'), // typed word inside a longer word, at no end of it: not found (S3)
      house('Notary Row'), // own word in the name
      house('The Forger Arms'), // typed word, a word of the name: 3
      house('Notaryhouse'), // the own word inside a longer word: not found
      house('Forgerwick'), // the beginning of a word of the name: 2.2
      house('Forger'), // typed word, the whole name: 5
      house('Mill', 'Nothing here.'), // found by neither
    ],
    npcs: [{ id: 'n1', name: 'Tullia Pen', title: 'the clerk', role: 'Notary/Scrivener' }], // own word in a person's role
  };

  it('the typed word whole in a name, then an own word in a name or a role by its place in its row, then the beginning of a word, then the typed word in the text, then an own word in the text', () => {
    const group = searchDossier(town, 'forger').groups.find((g) => g.tab === 'institutions');
    expect(group.objects.map((o) => o.names[0])).toEqual([
      'Forger', 'The Forger Arms', 'Village scribe', 'Old Notary Hall', 'Notary Lane', 'Notary Row', 'Forgerwick', 'Rope Walk', 'Wool Yard',
    ]);
    const score = (name) => group.objects.find((o) => o.names[0] === name).score;
    expect(score('Forger')).toBe(MATCH.EXACT);
    expect(score('The Forger Arms')).toBe(MATCH.PREFIX); // "the" is no word of the name's beginning
    for (const name of ['Village scribe', 'Old Notary Hall', 'Notary Lane', 'Notary Row']) expect(byTable(score(name)), name).toBe(true);
    expect(score('Forgerwick')).toBe(STEP.PART);
    expect(score('Rope Walk')).toBe(MATCH.TEXT);
    expect(score('Wool Yard')).toBeLessThanOrEqual(STEP.OWN_TEXT);
    expect(byTable(searchDossier(town, 'forger').groups.flatMap((g) => g.objects).find((o) => o.names[0] === 'Tullia Pen').score)).toBe(true);
  });

  it('A QUERY NAMES A GROUP ONLY AS A WHOLE COMMON WORD, OR ONE WITH AN "s" ADDED (the chair\'s rulings of about 00:56 and 01:14 UTC); a beginning names none, at any length, nor a common word with its last "s" taken off', () => {
    const names = (q) => searchDossier(town, q).groups.flatMap((g) => g.objects.map((o) => o.names[0]));
    expect(names('forger')).toContain('Village scribe');
    expect(names('forgers')).toContain('Village scribe'); // a typed plural of a listed word
    expect(searchOwnWordsFor('doctors')).toEqual(searchOwnWordsFor('doctor'));
    expect(searchOwnWordsFor('doctor').length).toBeGreaterThan(0);
    for (const q of ['fo', 'for', 'forg', 'pu', 'lodg', 'sorcer', 'new', 'pres']) expect(searchOwnWordsFor(q), q).toEqual([]);
    expect(searchOwnWordsFor('news').length).toBeGreaterThan(0);
    expect(searchOwnWordsFor('hire')).not.toContain('plot hook'); // to hire is no plot hook; "work" and "quest" are
    expect(searchOwnWordsFor('quest')).toContain('plot hook');
    expect(searchOwnWordsFor('press').length).toBeGreaterThan(0);
    expect(searchOwnWordsFor('pub').length).toBeGreaterThan(0);
  });

  it('"forge", the site\'s own word and a house\'s, does not bring up the scribes', () => {
    const names = searchDossier(town, 'forge').groups.flatMap((g) => g.objects.map((o) => o.names[0]));
    expect(names).toContain('Forger'); // the typed word\'s own steps stay as they are
    expect(names).not.toContain('Village scribe'); // anchored: the same names are found to hold "Forger" on the line above
    // "forge" is a word of the smiths' row since 2026-12-25 (S1), and of no scribe's
    expect(searchOwnWordsFor('forge')).toContain('blacksmith');
    expect(searchOwnWordsFor('forge').filter((w) => /scribe|scriv|notary/.test(w))).toEqual([]);
  });

  it('a query that is no common word and begins none finds what it found before, and nothing by the table', () => {
    const names = searchDossier(town, 'rope').groups.flatMap((g) => g.objects.map((o) => o.names[0]));
    expect(names).toEqual(['Rope Walk']);
  });

  it('THE INVARIANT: on born towns, what the typed word finds today keeps its order among itself, under every query of the table', () => {
    const queries = [...new Set(SEARCH_WORD_GROUPS.flatMap((g) => g.common.map(foldSearchText)))];
    for (const t of [born('city', 'celtic', 'trad-e-city-celtic'), born('village', 'latin', 'search-scribe-latin-4')]) {
      const page = enumerateDossierObjects(t, {});
      for (const q of queries) {
        const typed = searchQueryTwins(q);
        const todayKeys = new Set(page.objects.filter((o) => typed.some((v) => matchScore(o, v) !== MATCH.NONE)).map((o) => o.key));
        // the seat stays in the page: who rules is read off the record (S2), and "lord" asks for it where a council sits too
        const before = rankDossierObjects({ ...page, objects: page.objects.filter((o) => todayKeys.has(o.key) || o.type === 'seat') }, q);
        const after = rankDossierObjects(page, q);
        for (const g of before.groups) {
          const kept = after.groups.find((a) => a.tab === g.tab).objects.filter((o) => todayKeys.has(o.key)).map((o) => o.key);
          expect(kept, `${t.name} "${q}" ${g.tab}`).toEqual(g.objects.map((o) => o.key).filter((key) => todayKeys.has(key)));
        }
      }
    }
  }, 120000);
});

describe('SEARCH 1 (ruling 3): an own word counts only as whole words', () => {
  it('whole words, a plural\'s s allowed, never inside a longer word', () => {
    expect(wholeWordsTier('inn', 'inn')).toBe(MATCH.EXACT);
    expect(wholeWordsTier('inns', 'inn')).toBe(MATCH.EXACT);
    expect(wholeWordsTier('inn (multiple)', 'inn')).toBe(MATCH.PREFIX);
    expect(wholeWordsTier('wayside inn', 'inn')).toBe(MATCH.WORD);
    expect(wholeWordsTier('the inns of the road', 'inns')).toBe(MATCH.WORD);
    expect(wholeWordsTier('the inn of the road', 'inns')).toBe(MATCH.WORD);
    expect(wholeWordsTier('notary/scrivener', 'scrivener')).toBe(MATCH.WORD);
    expect(wholeWordsTier("enchanter's shop", 'enchanter')).toBe(MATCH.PREFIX);
    for (const s of ['a skinner', 'the spinner', 'a beginning', 'innkeeper']) expect(wholeWordsTier(s, 'inn'), s).toBe(MATCH.NONE);
    expect(wholeWordsTier('glass', 'glass')).toBe(MATCH.EXACT);
    expect(wholeWordsTier('glas', 'glass')).toBe(MATCH.NONE);
  });

  it('on a town, an own word inside a longer word finds nothing by the table', () => {
    const town = { name: 'Testford', tier: 'town', institutions: [{ name: 'Skinner Yard', category: 'Crafts', desc: 'A spinner and an innless beginning.' }, { name: 'Wayside inn', category: 'Economy', desc: '' }] };
    // the text's "inn-less" was written "innless" here: a hyphen parts two words ("the coaching-inn keeper" is found by the inn)
    expect(searchDossier(town, 'hotel').groups.flatMap((g) => g.objects.map((o) => o.names[0]))).toEqual(['Wayside inn']);
  });
});

describe('SEARCH 1 (W4): either spelling finds both, as the query itself', () => {
  const town = {
    name: 'Testford', tier: 'town',
    institutions: [{ name: 'Harbour master\'s office', category: 'Economy', desc: 'Keeps the harbor book.' }, { name: 'Smithy', category: 'Crafts', desc: 'Armor repair and defence works.' }],
  };

  it('the twin is matched with the same matcher and the same rank as the typed word', () => {
    expect(found(searchDossier(town, 'harbor'))).toEqual(found(searchDossier(town, 'harbour')));
    expect(found(searchDossier(town, 'harbor'))).toEqual([`institution:Harbour master’s office@${MATCH.PREFIX}`]);
    expect(found(searchDossier(town, 'armour repair'))).toEqual([`institution:Smithy@${MATCH.TEXT}`]);
    expect(found(searchDossier(town, 'defense'))).toEqual([`institution:Smithy@${MATCH.TEXT}`]);
  });

  it('THE BOUND: a query\'s mixes of twins are at most sixteen; its first four twinned words are twinned, a later one matched as typed', () => {
    const six = searchQueryTwins('armour colour harbour honour labour rumour');
    expect(six.length).toBe(16);
    expect(six.every((v) => v.endsWith('labour rumour'))).toBe(true);
  });

  it('a query of several words takes every mix of its twins, and a part of a word takes none', () => {
    expect(new Set(searchQueryTwins('armour and colour'))).toEqual(new Set(['armour and colour', 'armor and colour', 'armour and color', 'armor and color']));
    expect(searchQueryTwins('harbo')).toEqual(['harbo']);
  });

  it('THE WALK: every pair is two different words, each spelling once, and one side at least occurs in the catalogue or the data\'s prose', () => {
    const words = new Set();
    const walk = (d) => {
      for (const f of readdirSync(d)) {
        const p = join(d, f);
        if (statSync(p).isDirectory()) walk(p);
        else if (/\.(js|jsx|json)$/.test(f)) {
          const src = readFileSync(p, 'utf8');
          for (const m of src.matchAll(/(['"`])((?:(?!\1)[^\\\n]|\\.){3,})\1/g)) for (const w of m[2].replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase().match(/[a-z]+/g) || []) words.add(w);
        }
      }
    };
    ['src/data', 'src/generators', 'src/domain', 'src/components'].forEach(walk);
    expect(words.has('armour') && words.has('harbour') && words.has('defense')).toBe(true); // not vacuous: the measure's own words
    const spellings = SEARCH_SPELLING_PAIRS.flat();
    expect(spellings.filter((s, i) => spellings.indexOf(s) !== i)).toEqual([]);
    expect(SEARCH_SPELLING_PAIRS.filter(([a, b]) => a === b)).toEqual([]);
    expect(SEARCH_SPELLING_PAIRS.filter(([a, b]) => !words.has(a) && !words.has(b))).toEqual([]);
  });
});

describe('SEARCH 1 (W1): the table is measured by the catalogue', () => {
  // every string the catalogue can print for a house, a service, a title or role, an office, a good or a resource
  const printable = new Set();
  const add = (s) => { if (typeof s === 'string' && s) printable.add(foldSearchText(s)); };
  for (const tier of Object.values(institutionalCatalog)) for (const shelf of Object.values(tier)) for (const name of Object.keys(shelf)) { add(name); add(institutionDisplayName(name)); }
  for (const cells of Object.values(HOUSE_NAMES_BY_CULTURE)) for (const v of Object.values(cells)) add(v);
  for (const menu of Object.values(INSTITUTION_SERVICES)) for (const name of Object.keys(menu)) { add(name); add(institutionDisplayName(name)); }
  for (const [title, entry] of Object.entries(POOL_BY_TITLE)) { add(title); if (Array.isArray(entry)) add(entry[0]); }
  for (const w of OFFICE_WORDS) add(w);
  for (const [id, good] of Object.entries(SUPPLY_GOODS)) { add(id.replace(/_/g, ' ')); add(good?.name); for (const a of good?.names || []) add(a); }
  for (const key of [...Object.keys(RESOURCE_DATA), ...Object.keys(SPECIAL_RESOURCES)]) { add(key.replace(/_/g, ' ')); add(resourceDisplayName(key)); }
  /** an own word is a printable string whole, or a run of whole words inside one */
  const printableAs = (w) => [...printable].some((p) => wholeWordsTier(p, w) !== MATCH.NONE);

  it('the walk is not vacuous: the catalogue prints the owner\'s example\'s own words', () => {
    expect(printable.size).toBeGreaterThan(1000);
    expect(printableAs('village scribe')).toBe(true);
    expect(printableAs('scrivener')).toBe(true);
    expect(printableAs('forger')).toBe(false);
  });

  it('every own word of every group is a word the pages can print: the catalogue\'s, or one the data, the generators or the domain write', () => {
    // since 2026-12-25 the table also names ties, crises, tensions, events, offices and the heads of the lists (S1, S4), whose words stand
    // in the source and in no one table of it: each own word is looked for in the source's own strings, comments and the search apart
    let source = '';
    const walk = (d) => {
      for (const f of readdirSync(d)) {
        const p = join(d, f);
        if (statSync(p).isDirectory()) walk(p);
        else if (/\.(js|jsx|json)$/.test(f) && !/earchWords|dossierSearch/.test(f)) source += `\n${readFileSync(p, 'utf8').split('\n').filter((l) => !/^\s*(\*|\/\/|\/\*)/.test(l)).join('\n')}`;
      }
    };
    ['src/data', 'src/generators', 'src/domain', 'src/components/new/tabs'].forEach(walk);
    const said = foldSearchText(source.replace(/\\'/g, "'").replace(/_/g, ' '));
    const inSource = (w) => patternOf(w).whole.test(said);
    expect(inSource('forger') && inSource('no such word of any page')).toBe(false); // not vacuous
    const stray = [...new Set(SEARCH_WORD_GROUPS.flatMap((g) => g.own))].filter((w) => !printableAs(foldSearchText(w)) && !inSource(foldSearchText(w)));
    expect(stray).toEqual([]);
  }, 60_000);

  it('THE COUNT: how many kinds of house and how many services hold at least one common word (an own word of a row stands as whole words in its name)', () => {
    const own = [...new Set(SEARCH_WORD_GROUPS.flatMap((g) => g.own.map(foldSearchText)))];
    const holds = (name) => [name, institutionDisplayName(name)].some((n) => own.some((w) => wholeWordsTier(foldSearchText(n), w) !== MATCH.NONE));
    const houses = new Set();
    for (const tier of Object.values(institutionalCatalog)) for (const shelf of Object.values(tier)) for (const name of Object.keys(shelf)) houses.add(name);
    const services = new Set(Object.values(INSTITUTION_SERVICES).flatMap((menu) => Object.keys(menu)));
    expect({ rows: SEARCH_WORD_GROUPS.length, houses: houses.size, housesHeld: [...houses].filter(holds).length, services: services.size, servicesHeld: [...services].filter(holds).length })
      .toEqual({ rows: 320, houses: 282, housesHeld: 278, services: 854, servicesHeld: 743 }); // 2026-12-25 (S1): was 113 rows, 251 houses, 220 services
  });

  it('an own word that holds the typed word is left to the typed word, and no common word stands twice', () => {
    // a player also types what a page prints ("repair", "tax"), so a common word may stand in an own word of its row (S1): the table then
    // adds the row's other words alone
    for (const g of SEARCH_WORD_GROUPS) for (const c of g.common) expect(searchOwnWordsFor(foldSearchText(c)).filter((w) => patternOf(foldSearchText(c)).whole.test(w)), c).toEqual([]);
    const all = SEARCH_WORD_GROUPS.flatMap((g) => g.common.map(foldSearchText));
    expect(all.filter((c, i) => all.indexOf(c) !== i)).toEqual([]);
  });
});
