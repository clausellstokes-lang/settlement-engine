/**
 * round2Persons.test.js: NO TWO LINES ABOUT PERSONS, THEIR TIES AND THE VOICES OF A PLACE THAT CANNOT BOTH BE TRUE, AT A BIRTH (round 2 of
 * 2026-12-25, docs/chair/2026-12-25/round-2/persons.md; what each class says stands there). Sixty births of every size as the Forge button
 * sends them, and some under each crisis whose lines the classes speak of; what a settlement saved before prints; and the tables that were
 * marked by reading, each held to the lists it was read from. After a change: round2PersonsChanged.test.js.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { slipsOfPersons, wantsOfPersons } from '../../helpers/round2Persons.js';
import { bornAsTheButtonDoes, SIZES } from '../../helpers/round2PersonsBirths.js';
import { personOf } from '../../../src/components/new/tabs/peopleView.js';
import { printRecordOf } from '../../../src/domain/display/printRecord.js';
import { churchLineShown } from '../../../src/domain/display/churchLinesElsewhere.js';
import { castReasonShown } from '../../../src/domain/crisis/crisisHooks.js';
import { dmPowerViewOf } from '../../../src/domain/people/patronage.js';
import { DEALING_SHOWS } from '../../../src/data/people/dealingsShow.js';
import { FLAWS_CONTRARY_TO } from '../../../src/data/people/contraryTraits.js';
import { MONEY_RUN_OUT, MONEY_TO_SPARE } from '../../../src/data/people/secretsOfMoney.js';
import { NPC_DEALING_LINES } from '../../../src/data/people/dealingLines.js';
import { NPC_CRIMINAL_SECRETS_BY_HOLDER, NPC_PRESENTATION_MODES, STRESS_ECONOMIC_EFFECTS, HANDLER_TIE_ARCHETYPES } from '../../../src/data/npcData.js';
import { STRESS_INSTITUTION_EFFECTS } from '../../../src/data/stressInstitutionEffects.js';
import { TENSIONS_ALONE } from '../../../src/data/people/tensionsThatStandAlone.js';
import { tiePairPool } from '../../../src/data/people/tiePairPool.js';
import { TITLE_LINE_DECLARATIONS, TITLE_LINE_TWINS, TITLE_PRESENTATIONS, TITLE_SECRETS } from '../../../src/data/people/titleSecretsPresentations.js';
import { PUTS_SOMEBODY_ABOVE, TOO_CLOSE_FOR_A_HUNT } from '../../../src/domain/people/tieBesideTheRest.js';
import { POWER_LINES } from '../../../src/data/powerSays/index.js';
import { SAYS_HUNTED, SAYS_LEFT_ALONE } from '../../../src/domain/display/powerSaysNeeds.js';

const PER_SIZE = 10;
const UNDER = Object.freeze(['famine', 'wartime', 'politically_fractured', 'famine', 'wartime', 'politically_fractured']);
/** @type {Array<Record<string, any>>} */ const births = [];
/** @type {Array<{ class: number, slip: string, of: string }>} */ const slips = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const size of SIZES) for (let i = 1; i <= PER_SIZE; i += 1) births.push(bornAsTheButtonDoes(`round-2-persons-${size}-${i}`, size));
  UNDER.forEach((crisis, i) => births.push(bornAsTheButtonDoes(`round-2-persons-${crisis}-${i}`, ['village', 'town', 'city'][i % 3], crisis)));
  for (const s of births) slips.push(...slipsOfPersons(s));
}, 240000);

const NAMES = Object.freeze({
  1: 'one past event is told with one set of words', 2: 'who hunts the criminals is not close to one of them', 3: 'nobody speaks for a bloc that does not stand',
  4: 'the arrival scene takes nothing from the whole place', 5: 'nobody stands above the one who rules', 6: 'a trade names no keeper who is not here', 8: 'a tie is not told by its second sentence alone',
  10: 'nobody whose money has run out has some to spare', 11: '"it" is the settlement only where the settlement was spoken of', 12: 'what is said of the criminals goes with the hunt', 13: 'a way of dealing goes with the flaw and the temperament',
});

describe('at a birth', () => {
  test('there is something to read', () => {
    expect(births.length).toBe(SIZES.length * PER_SIZE + UNDER.length);
    expect(births.reduce((n, s) => n + s.npcs.length, 0)).toBeGreaterThan(1500);
    expect(births.reduce((n, s) => n + s.relationships.length, 0)).toBeGreaterThan(1500);
  });
  test('no class of the list has a slip, each named by its rule', () => {
    expect(slips.map(({ class: n, slip, of }) => `class ${n}, ${/** @type {Record<number, string>} */ (NAMES)[n]}: ${slip}: ${of}`)).toEqual([]);
  });
  test('class 7: a post is said once on the line of a card', () => {
    const twice = births.flatMap((record) => {
      const s = printRecordOf(record, { audience: 'owner' });
      return s.npcs.filter((npc) => {
        const c = personOf(npc, { page: s, town: s, reader: false, placeNames: null, canAuthorNpc: false, editMode: false });
        const line = [c.titled || (!c.cardDoor && npc.title) || '', c.hasSubline ? c.honorific : '', c.born || c.nativeRole].map((x) => String(x || '').toLowerCase()).filter(Boolean);
        return new Set(line).size !== line.length;
      }).map((npc) => npc.title);
    });
    expect(twice).toEqual([]);
  });
  test('class 9: whoever is first in one power does not hope to be heard in another', () => {
    expect(births.flatMap(wantsOfPersons)).toEqual([]);
  });
  test('class 2: the two lines of the clerk that no friend bears out are never said', () => {
    const said = births.map((s) => JSON.stringify(dmPowerViewOf(s)));
    expect(said.some((line) => /Nobody at (?:its|their) head answers to the criminals/.test(line))).toBe(true);
    expect(said.filter((line) => /are openly at odds|no friend among the head/.test(line))).toEqual([]);
  });
});

describe('a settlement that was saved before', () => {
  const stored = (/** @type {Record<string, any>} */ over) => ({ id: 'save-1', name: 'Ashby', tier: 'city', npcs: [], relationships: [], institutions: [], powerStructure: { factions: [] }, ...over });
  test('a want to be heard that is stored stays as it was, whoever holds it (a birth refuses it, a saved settlement keeps it)', () => {
    const want = 'Be asked for an opinion by those who lead the Merchants, if only once.';
    const wants = (/** @type {number | null} */ rank) => printRecordOf(stored({ npcs: [{ id: 'npc-1', name: 'Ada', category: 'government', personality: { dominant: 'cautious', flaw: 'stubborn' },
      memberships: [{ power: 'Officials', rank }, { power: 'Merchants', rank: null }],
      goal: { short: want, long: 'Rest.', intent: { short: { family: 'RANK', kind: 'enter', key: 'x', target: { kind: 'power', id: 'Merchants' } } } } }] }), { audience: 'owner' }).npcs[0].goal.short;
    expect(wants(null)).toBe(want);
    expect(wants(1)).toBe(want);
  });
  test('class 6: a stored secret that needs no house stands, and the one that warned is told by no trade where no healer has a house', () => {
    const secretOf = (/** @type {string} */ title, /** @type {string[]} */ houses = []) => {
      const row = TITLE_SECRETS[title].at(-1);
      const card = { id: 'npc-1', name: 'Ada', title, category: 'economy', personality: { dominant: 'cautious', flaw: 'stubborn' }, memberships: [], secret: { what: row?.secret, stakes: row?.stakes } };
      return [printRecordOf(stored({ npcs: [card], institutions: houses.map((name) => ({ name })) }), { audience: 'owner' }).npcs[0].secret, card.secret];
    };
    for (const title of ['the ropemaker', 'the smith']) { const [said, was] = secretOf(title); expect(said, title).toEqual(was); }
    expect(secretOf('the hospitaller')[0].stakes).toBe('Whoever warned them still lives nearby');
    expect(secretOf('the hospitaller', ['Healer (divine, 1st level)'])[0].stakes).toBe('The healer who warned them still lives nearby');
    expect(secretOf('the fuller')[0].what).not.toMatch(/weaver/);
    expect(secretOf('the fuller', ['Weavers/Textile workers'])[0].what).toMatch(/^Lent money to a weaver/);
  });
  test('one event with two sets of words is told with one', () => {
    const printed = printRecordOf(stored({ history: { age: 300, historicalEvents: [{ name: 'The Uprising', templateType: 'popular_uprising', yearsAgo: 20, description: 'The common people rose against the ruling powers over better wages, and people here still bring it up' },
      { name: 'The Tyranny', templateType: 'tyranny', yearsAgo: 200, description: 'One person seized power through armed negotiation and ruled unchecked for a time, and people here still think of it before they trust anyone with authority' }],
    currentTensions: [{ type: 'popular_uprising', description: 'The commons and the ruling powers still do not trust each other after a revolt over docking rights and fair tariffs' },
      { type: 'tyranny', description: 'The city has been careful about its rulers since the season when one person took power by armed coercion and did as they pleased' }] } }), { audience: 'owner' });
    expect(printed.history.currentTensions[0].description).toContain('over better wages');
    expect(printed.history.historicalEvents[1].description).toContain('through armed coercion');
    expect(printed.history.currentTensions[1].description).not.toContain('since the season');
  });
  test('the voice of a split without a bloc', () => {
    const voice = { id: 'npc_crisis_politically_fractured_1', name: 'Wendel', title: "the bloc's speaker", role: "the bloc's speaker", memberships: [], temporary: true };
    const shown = (/** @type {Record<string, any>} */ over, card = voice) => printRecordOf(stored({ npcs: [card], ...over }), { audience: 'owner' }).npcs[0].title;
    expect(shown({})).toBe("the dissenters' speaker");
    const bloc = { powerStructure: { factions: [{ faction: 'The Independent Bloc', power: 20 }] } };
    expect(shown(bloc, { ...voice, memberships: [{ power: 'The Independent Bloc', rank: 1 }] })).toBe("the bloc's speaker");
    expect(shown({}, { ...voice, title: 'the envoy of the hills' })).toBe('the envoy of the hills');
    expect(castReasonShown('speaks for those who claim the right to govern by other means')).toBe('speaks for those who no longer accept the seat');
  });
  test('the scenes that took a thing out of the whole place', () => {
    const s = stored({ stress: { type: 'famine' }, arrivalScene: 'There are no dogs in Ashby any more, and nobody in the settlement will talk about it. The dogs here still run to meet anyone coming up from the water, and get little for it these days.' });
    expect(churchLineShown(s.arrivalScene, s)).toBe('No dog barks on the way into Ashby, and nobody in the settlement will talk about it. A gutting knife hangs by more than one doorway, and few of them have seen much use of late.');
    const war = stored({ arrivalScene: "Ashby's young men have left. The stalls and the fields of Ashby are worked by the old, the very young and the women, and the recruiting notice at the gate has gone soft with weather." });
    expect(churchLineShown(war.arrivalScene, war)).toBe("Most of Ashby's young men have left. The stalls and the fields are worked mostly by the old, the very young and the women, and the recruiting notice at the gate has gone soft with weather.");
  });
});

describe('what was marked by reading is held to the lists it was read from', () => {
  const titleSecrets = Object.entries(TITLE_SECRETS).flatMap(([title, rows]) => rows.map((row) => ({ title, ...row })));
  test('a mark for the second sentence of every tie that may be told away from its card', () => {
    for (const [kind, archetype] of Object.entries(STRESS_ECONOMIC_EFFECTS)) {
      expect(TENSIONS_ALONE[kind], kind).toMatch(/^[yn]+$/);
      expect(TENSIONS_ALONE[kind].length, kind).toBe(tiePairPool(archetype).length);
    }
  });
  test('the numbers of the lines a tie may not say', () => {
    const sizeOf = (/** @type {string} */ kind) => tiePairPool(({ ...HANDLER_TIE_ARCHETYPES, ...STRESS_ECONOMIC_EFFECTS })[kind]).length;
    for (const table of [PUTS_SOMEBODY_ABOVE, MONEY_TO_SPARE]) for (const [kind, rows] of Object.entries(table)) for (const at of Object.keys(rows)) expect(Number(at)).toBeLessThan(sizeOf(kind));
    for (const [kind, rows] of Object.entries(TOO_CLOSE_FOR_A_HUNT)) { expect(Math.max(...rows)).toBeLessThan(sizeOf(kind)); expect(rows.length).toBeLessThan(sizeOf(kind)); }
  });
  test('the secrets of money', () => {
    const all = new Set([...titleSecrets, ...Object.values(STRESS_INSTITUTION_EFFECTS).flat(), ...Object.values(NPC_CRIMINAL_SECRETS_BY_HOLDER).flatMap((h) => Object.values(h).flat())].map((row) => String(row.secret).replace(/\{faction\} considers/, '{power}')));
    expect(MONEY_RUN_OUT.filter((line) => !all.has(line))).toEqual([]);
  });
  test('the ways of dealing, in the words of the one table of contraries', () => {
    const all = new Set([...Object.values(TITLE_PRESENTATIONS).flat().map((r) => r.behaviour), ...Object.values(NPC_PRESENTATION_MODES).flat().map((r) => r.behaviour), ...Object.values(NPC_DEALING_LINES).flatMap((f) => Object.values(f).flat())]);
    const words = new Set(Object.entries(FLAWS_CONTRARY_TO).flat(2));
    expect([...DEALING_SHOWS].filter(([line, traits]) => !all.has(line) || !traits.every((trait) => words.has(trait)))).toEqual([]);
  });
  test('the spoken lines of the hunt', () => {
    const all = new Set(Object.values(POWER_LINES).flatMap((s) => [...Object.values(s.pairs || {}).flatMap((c) => Object.values(c).flat()), ...Object.values(s.rest).flat()]));
    expect([...SAYS_LEFT_ALONE, ...SAYS_HUNTED].filter((line) => !all.has(line))).toEqual([]);
  });
  test('a trade that names another keeper of the place says which house it needs', () => {
    // one keeper, or all of a trade, as somebody who is here; a buyer told by what they bought ("the smiths who bought it") is anybody's
    const KEEPER = /\b(?:[Tt]he|an?) (miller|bakers?|brewers?|weaver|smiths?|healer|innkeeper|tanner|butcher|fishmonger|lender|carpenter|potter|cooper|dyer|tailor|cobbler|chandler|midwife|apothecary|steward|landlord's steward)\b(?! who bought)|\b(?:the|The) (market|watch|mill|tavern|bakery|granary)\b/g;
    // read by hand: the house's own words, and a place far away
    const OWN = [/^the (?:baker|master baker)$/];
    // a landlord's own man, and a lender, who may live anywhere: no house of the place is named (the reading of 2026-12-26, point 6)
    const NOBODYS_HOUSE = /^Owes rent on the rope walk|^Owes a lender more than the forge/;
    const bare = titleSecrets.filter(({ title, secret, stakes }) => {
      const named = [...`${secret}. ${stakes}`.matchAll(KEEPER)].map((m) => (m[1] || m[2]).replace(/s$/, '')).filter((word) => !title.includes(word) && !(word === 'bakery' && OWN.some((re) => re.test(title))));
      return named.length > 0 && !NOBODYS_HOUSE.test(secret) && !TITLE_LINE_DECLARATIONS.secret[secret]?.needs?.length && !TITLE_LINE_TWINS.secret[secret]?.needs?.length;
    });
    expect(bare.map(({ title, secret, stakes }) => `${title}: ${secret}. ${stakes}`)).toEqual([]);
  });
});
