/**
 * HOW A TYPED WORD STANDS IN A THING (the lane SEARCH WORDS of 2026-12-25; src/domain/dossier/dossierSearchMatch.js).
 *   S3  a typed word counts from the start of a word; in a name it may also stand at a compound's end;
 *   S5  the thing itself (by its name, its office, its kind) stands before a text that only mentions it, and a plot hook never before
 *       the person, the house or the power it is about;
 *   S1  a question, a verb's form, the other number: read as the word a player means; and every row of the catalogue is reached.
 */
import { describe, it, expect } from 'vitest';
import { searchDossier, matchScore, rankDossierObjects, enumerateDossierObjects, foldSearchText } from '../../../src/domain/dossier/dossierSearch.js';
import { STEP, MATCH, readingsOf, singularOf, pluralOf, stemsOf, ownWordsOf, ownWordScore } from '../../../src/domain/dossier/dossierSearchMatch.js';
import { SEARCH_WORD_GROUPS, SEARCH_HELD_ROWS } from '../../../src/domain/dossier/dossierSearchWords.js';
import { institutionalCatalog, catalogIdForName } from '../../../src/data/institutionalCatalog.js';
import { INSTITUTION_SERVICES } from '../../../src/data/institutionServices.js';
import { POOL_BY_TITLE } from '../../../src/generators/people/poolMap.js';
import { OFFICE_WORDS } from '../../../src/data/officeTitles.js';
import { SUPPLY_GOODS } from '../../../src/data/supplyGoods.js';
import { TRADITION_ACTS, TRADITION_ELEMENTS } from '../../../src/data/traditionCorpus.js';
import { institutionDisplayName } from '../../../src/domain/display/institutionDisplayName.js';
import { readFileSync } from 'node:fs';

const names = (result) => result.groups.flatMap((g) => g.objects.map((o) => o.names[0]));
const thing = (type, name, text = '', kinds = []) => ({ type, names: [name], text: [text], kinds });

describe('S3: inside a word', () => {
  it('in a text a typed word counts from the start of a word alone', () => {
    expect(matchScore(thing('npc', 'Ada', 'They wait for judgement.'), 'gem')).toBe(MATCH.NONE);
    expect(matchScore(thing('npc', 'Ada', 'They wait for judgement.'), 'judge')).toBe(STEP.TEXT_PART); // anchored: from the start it counts
    expect(matchScore(thing('service', 'Repairs', 'A blacksmith mends it.'), 'smith')).toBe(MATCH.NONE); // a compound's end counts in a name alone
  });
  it('in a name it may stand at a compound\'s end, and at no other place inside', () => {
    expect(matchScore(thing('institution', 'Blacksmiths (3-10)'), 'smith')).toBe(STEP.END);
    expect(matchScore(thing('institution', 'Almshouse'), 'alms')).toBe(STEP.PART);
    for (const [name, word] of [['Constable post', 'stable'], ['Forest camp', 'rest'], ['Contracted forces', 'acted'], ['Steward', 'ward'], ['Judgement hall', 'gem']]) {
      expect(matchScore(thing('institution', name), word), `${word} in ${name}`).toBe(MATCH.NONE); // anchored: the compounds above are found
    }
  });
  it('a word of three letters ends no compound, in its plural either: "tans" is not in "charlatan"', () => {
    for (const word of ['tan', 'tans']) expect(matchScore(thing('institution', 'Charlatan fortune tellers'), word), word).toBe(MATCH.NONE);
    expect(matchScore(thing('institution', 'Dyeworks'), 'works')).toBeGreaterThan(MATCH.NONE); // the rule itself stands
  });
  it('a person\'s name is no compound', () => {
    for (const type of ['npc', 'tie', 'neighbour', 'conflict']) expect(matchScore(thing(type, 'Balderat Stellmacher'), 'rats'), type).toBe(MATCH.NONE);
    expect(matchScore(thing('institution', 'Paperrat'), 'paperrat')).toBe(MATCH.EXACT); // anchored: a name typed whole is found
    expect(singularOf('axes')).toBe('axe');
  });
  it('the singular and the plural find alike, with a possessive mark or without', () => {
    for (const [one, many] of [['thief', 'thieves'], ['smith', 'smiths'], ['ally', 'allies'], ['watchman', 'watchmen'], ['church', 'churches']]) { expect(pluralOf(one)).toBe(many); expect(singularOf(many)).toBe(one); }
    expect(matchScore(thing('faction', 'Thieves\' Guild'), 'thieves guild')).toBe(STEP.NUMBER);
    expect(matchScore(thing('faction', 'Thieves\' Guild'), 'thief')).toBe(MATCH.PREFIX);
  });
});

describe('S5: the order of what is found', () => {
  it('the steps, best first: a whole name, an office, a name\'s beginning, a kind, the table, the past, a beginning, a compound, a hook, a text', () => {
    const own = ownWordsOf(['apothecary']);
    const steps = [
      matchScore(thing('npc', 'Healer'), 'healer'), matchScore(thing('npc', 'Ada', '', ['the healer']), 'healer'), matchScore(thing('institution', 'Healer (divine)'), 'healer'),
      matchScore(thing('npc', 'Ada', '', ['the senior healer']), 'healer'), matchScore(thing('institution', 'The old healer hall'), 'healer'), matchScore(thing('service', 'Healer visits'), 'healer'),
      ownWordScore(thing('institution', 'Apothecary'), own), matchScore(thing('event', 'The Healer Riot'), 'healer'), matchScore(thing('institution', 'Healerwick'), 'healer'), matchScore(thing('institution', 'Bonehealer'), 'healer'),
      matchScore(thing('hook', 'A healer is missing'), 'healer'), matchScore(thing('tie', 'Ada', 'The healer saved him.'), 'healer'), matchScore(thing('npc', 'Ada', 'Hates the healer.'), 'healer'),
      ownWordScore(thing('npc', 'Ada', 'Hates the apothecary.'), own),
    ];
    expect(steps).toEqual([...steps].sort((a, b) => b - a));
    expect(new Set(steps).size).toBe(steps.length);
    expect(steps.at(-1)).toBeGreaterThan(MATCH.NONE);
  });
  const town = {
    name: 'Testford', tier: 'town',
    institutions: [{ name: 'Apothecary', category: 'Economy', desc: 'Sells what a healer needs.' }, { name: 'Healer (divine)', category: 'Religious', desc: '' }],
    npcs: [{ id: 'n1', name: 'Odo Penn', title: 'the healer', role: 'Healer', plotHooks: ['Odo Penn the healer is poisoning the well.'] }, { id: 'n2', name: 'Mara Voss', title: 'the smith', role: 'Smith', goal: { short: 'Marry the healer.' } }],
    powerStructure: { factions: [] }, relationships: [],
  };
  it('a text that only mentions the thing follows the thing; a plot hook follows who it is about, whatever it is found by', () => {
    const healer = names(searchDossier(town, 'healer'));
    expect(healer[0]).toBe('Odo Penn');
    for (const q of ['healer', 'odo penn', 'penn', 'poisoning', 'doctor', 'who can heal us']) {
      const hits = rankDossierObjects(enumerateDossierObjects(town, {}), q).groups.flatMap((g) => g.objects);
      const hook = hits.findIndex((o) => o.type === 'hook'); const person = hits.findIndex((o) => o.type === 'npc' && o.names[0] === 'Odo Penn');
      expect(hook, `${q}: the hook is found`).toBeGreaterThan(-1);
      if (q === 'poisoning') { expect(person, 'the hook alone says it').toBe(-1); continue; }
      expect(person, `${q}: he is found`).toBeGreaterThan(-1);
      expect(hook, q).toBeGreaterThan(person);
    }
  });
  it('a hook asked for as a hook is the thing itself', () => {
    expect(searchDossier(town, 'quest').groups[0].objects[0].type).toBe('hook');
    expect(searchDossier(town, 'plot hooks').groups[0].objects[0].type).toBe('hook');
  });
  it('a word of the table is typed whole, so it begins no other word of a text; another word does', () => {
    const t = { ...town, npcs: [{ id: 'n1', name: 'Odo Penn', role: 'Clerk', goal: { short: 'Answer every question of the auditor.' } }] };
    expect(names(searchDossier(t, 'quest'))).toEqual([]);
    expect(names(searchDossier(t, 'audit'))).toEqual(['Odo Penn']); // anchored: the beginning of a word of that same text
  });
});

describe('S1: a player\'s question, and the reach of the table', () => {
  it('a question leaves what it asks for', () => {
    expect(readingsOf('where can we sleep').phrases).toContain('sleep');
    expect(readingsOf('who can heal us').phrases).toContain('heal');
    expect(readingsOf('where in ashford can we buy a horse', new Set(['ashford'])).phrases).toContain('horse');
    expect(readingsOf('sell stolen goods').phrases[0]).toBe('sell stolen goods'); // as typed first
    for (const said of ['who is in charge of the guard', 'who is the head of the guard', 'who leads the guard', 'where does the guard come from', 'leader of the guard']) expect(readingsOf(said).phrases, said).toContain('guard');
    expect(stemsOf('gambling')).toContain('gamble');
    expect(stemsOf('robbed')).toContain('rob');
  });
  it('the words the order names, each a word of the table', () => {
    const common = new Set(SEARCH_WORD_GROUPS.flatMap((g) => g.common));
    for (const w of ['healer', 'wizard', 'cleric', 'mayor', 'guard', 'captain', 'sleep', 'stay', 'eat', 'drink', 'buy', 'sell', 'hire', 'heal', 'cure', 'mend', 'pray', 'gamble', 'bribe', 'hide', 'steal',
      'married', 'wife', 'husband', 'brother', 'lover', 'enemy', 'friend', 'owe']) expect(common.has(w), w).toBe(true);
  });
  it('every house, service, title, office, good, kind of tie and kind of feast of the catalogue is reached by a common word, but the held rows', () => {
    const heldHouses = new Set(SEARCH_HELD_ROWS.houseNames);
    const houses = Object.values(institutionalCatalog).flatMap((t) => Object.values(t).flatMap((shelf) => Object.keys(shelf)));
    for (const h of houses) if (SEARCH_HELD_ROWS.ids.includes(catalogIdForName(h))) heldHouses.add(h);
    const services = new Set(Object.entries(INSTITUTION_SERVICES).flatMap(([house, menu]) => (heldHouses.has(house) ? [] : Object.keys(menu))));
    // the kinds of tie, as the people's data labels them
    const ties = [...readFileSync('src/data/npcData.js', 'utf8').matchAll(/^ {4}label: '([^']+)'/gm)].map((m) => m[1]);
    expect(ties.length).toBeGreaterThan(15);
    const all = [...houses.filter((h) => !heldHouses.has(h)), ...services, ...Object.keys(POOL_BY_TITLE), ...OFFICE_WORDS, ...Object.values(SUPPLY_GOODS).flatMap((g) => [g.name, ...(g.names || [])]), ...ties, ...TRADITION_ACTS.map((a) => a.noun), ...TRADITION_ELEMENTS.map((e) => e.noun)];
    const own = ownWordsOf([...new Set(SEARCH_WORD_GROUPS.flatMap((g) => g.own.map(foldSearchText)))]);
    const commons = [...new Set(SEARCH_WORD_GROUPS.flatMap((g) => g.common.map(foldSearchText)))];
    const unreached = [...new Set(all.filter(Boolean))].filter((n) => { const o = { names: [n, institutionDisplayName(n)], text: [] }; return !ownWordScore(o, own) && !commons.some((c) => matchScore(o, c) >= STEP.KIND); });
    // the faces and the goods of the held rows, which take no word; two services whose names hold a held one ("Brokerage"), found by their
    // own other word as typed; and two keys no page prints
    expect(unreached.sort()).toEqual(['Enslaved persons', 'Plot brokerage', 'Slave registration', 'Trade brokerage', 'maritime_access', 'the ringleader', 'the slaver', 'the trafficker', 'trade_access']);
    expect(all.length).toBeGreaterThan(1500);
  }, 60_000);
});
