/**
 * round1DefenceLines.test.js: ROUND 1, defence, the readings themselves. Every printed name of every people is held against the fact it
 * speaks of; the rarer lines are read off records made for them; and an older save prints today's words and keeps its own.
 */
import { describe, expect, test } from 'vitest';
import { HOUSE_NAMES_BY_CULTURE } from '../../../src/data/houseNamesByCulture.js';
import { institutionDisplayNameShownIn } from '../../../src/domain/display/institutionDisplayNameShown.js';
import { defenseFactsOf } from '../../../src/domain/defense/defenseFacts.js';
import { deskFactsOf } from '../../../src/domain/facts/factsAnswered.js';
import { casesHeardHere, comesByWater, courtOfLaw, courtSaidByItsName, judgesByNameOf, musterThins, openHarbour, smallDealingOnly, someoneArmed, someoneMetHere, tollTakenHere, whyPassedBy } from '../../../src/domain/display/defenceTruths.js';
import { gatesAndTheWater, guardLineUnderTheLaw, safetyLineAsPrinted } from '../../../src/domain/display/guardLineUnderTheLaw.js';
import { crimeDescShown } from '../../../src/domain/display/crimeKindsShown.js';
import { SMALL_DEALING_NOTES, deriveCriminalStructure, deriveSupportingCapabilities, deriveDefenseReadiness } from '../../../src/domain/display/defenseDisplay.js';
import { foundationRowsShown } from '../../../src/domain/display/foundationRowsShown.js';
import { declarationAdmits, declarationOfTags } from '../../../src/domain/facts/factVocabulary.js';
import { DEFENCE_LINE_DISQUALIFIERS, corpusAdmittingDefenceLines } from '../../../src/domain/display/stateProse/defenceLineDisqualifiers.js';
import { corpusAdmittingPostureLines } from '../../../src/domain/display/stateProse/postureLineDisqualifiers.js';
import { DOSSIER_STATE_PROSE_DEFENSE } from '../../../src/data/dossierStateProse/defense.generated.js';

const PEOPLES = ['germanic', 'latin', 'celtic', 'arabic', 'norse', 'slavic', 'east_asian', 'mesoamerican', 'south_asian', 'steppe', 'greek', 'west_african', 'east_african'];
/** @param {string[]} names @param {object} [rest] @returns {any} */
const place = (names, rest = {}) => ({ name: 'Here', institutions: names.map((name) => ({ name })), config: { culture: 'latin', tradeRouteAccess: 'road' }, ...rest });

/** What a printed name says that stands, and the reader of it. @type {Record<string, [RegExp, (r: any) => boolean]>} */
const SAYS = {
  'a court, or a court of another kind': [/\bcourts?\b(?!yard)|judge|magistrat/i, (r) => casesHeardHere(r) || defenseFactsOf(r).hasCourt || courtOfLaw('There is no court here.', r) === 'There is no court of law here.'],
  'walls or a keep': [/\bwalls?\b|rampart|palisade|castle|citadel|stronghold|hillfort/i, (r) => defenseFactsOf(r).hasWalls],
  'people under arms': [/garrison|barrack|warband|retinue|warrior|militia|levy/i, (r) => someoneArmed(r)],
  'somewhere to treat the sick': [/hospital|healing|infirm/i, (r) => { const f = defenseFactsOf(r); return f.hasHospital || f.hasHealer; }],
  'a temple': [/^(?!access to\b).*(?:temple|shrine|prayer hall|sacred enclosure)s?$/i, (r) => deskFactsOf(r).sacredHouse === true],
};

describe('D1: no line denies what a printed name says', () => {
  test.each(Object.entries(SAYS))('%s: every people, every house', (_what, [says, stands]) => {
    const wrong = [], met = [];
    for (const stored of Object.keys(HOUSE_NAMES_BY_CULTURE)) for (const culture of PEOPLES) {
      const r = place([stored], { config: { culture } });
      const printed = String(institutionDisplayNameShownIn(stored, r) || stored);
      if (says.test(printed)) (stands(r) ? met : wrong).push(`${culture}: ${printed}`);
    }
    expect(wrong).toEqual([]);
    expect(met.length).toBeGreaterThan(0);
  });
  test('the magistrates hear cases, and what is missing is named alone', () => {
    const r = place(['Mayor and council']);
    expect(judgesByNameOf(r)).toEqual({ who: 'the magistrates', word: 'Magistrates', many: true });
    expect(judgesByNameOf(place(['Mayor and council'], { config: { culture: 'germanic' } }))).toBeNull();
    expect(judgesByNameOf(place(["Lord's appointee"], { config: { culture: 'east_asian' } }))?.who).toBe('the county magistrate');
    expect(judgesByNameOf(place(['Mayor and council', 'Courthouse']))).toBeNull();
    const legal = deriveSupportingCapabilities(r).find((c) => c.label === 'Legal Infrastructure');
    expect(legal).toMatchObject({ status: 'Magistrates only', note: 'Cases are heard; with no prison, the sentence can only be a fine or exile.' });
    expect(courtSaidByItsName('X. Without a court or a prison, wrongdoers are fined, driven out or beaten.', r)).toBe('X. The magistrates hear cases, but there is nowhere to hold the guilty.');
    expect(courtSaidByItsName('X. With no court, quarrels are settled with fists and knives.', r)).toBe('X. Quarrels are settled with fists and knives before the magistrates hear of them.');
  });
});

describe('the reasons, the way in and the force', () => {
  test('D2: a place is passed by only for a reason its record holds', () => {
    expect(whyPassedBy(place([], { economicState: { prosperity: 'Comfortable' } }))).toBe('');
    expect(whyPassedBy(place([], { config: { tradeRouteAccess: 'isolated' } }))).toBe(', but few would come this far');
    expect(whyPassedBy(place([], { economicState: { prosperity: 'Poor' } }))).toBe(', but there is little here worth taking');
    expect(whyPassedBy(place([], { economicState: { prosperity: 'Poor' }, resourceAnalysis: { strategicValue: 'High - it lies on the coast' } })), 'the Resources page says that others want it').toBe('');
  });
  test('2: smugglers alone share no ground out, and no line of theirs says so', () => {
    const texts = (/** @type {string[]} */ names) => /** @type {any} */ (corpusAdmittingDefenceLines({ 'DS-DEF-4': /** @type {any} */ (DOSSIER_STATE_PROSE_DEFENSE)['DS-DEF-4'] }, 'DS-DEF-4', place(names)))['DS-DEF-4'].pools['structure semi-organized'].length;
    expect([texts(['Smuggling operation']) < texts(['Street gang']), texts(['Smuggling operation']) > 0]).toEqual([true, true]);
  });
  test('4: tolls are counted at the gates only where one is taken', () => {
    const counted = 'Tolls are counted at the gates';
    const texts = (/** @type {string} */ wall) => /** @type {any} */ (corpusAdmittingDefenceLines({ 'DS-DEF-5': /** @type {any} */ (DOSSIER_STATE_PROSE_DEFENSE)['DS-DEF-5'] }, 'DS-DEF-5', place([wall])))['DS-DEF-5'].pools['FIXTURE: gates'].map((/** @type {any} */ v) => v.text);
    expect(['Town walls', 'City walls and gates', 'Gates (if walled)', 'Massive walls and fortifications'].map((w) => texts(w).some((/** @type {string} */ t) => t.startsWith(counted)))).toEqual([true, true, true, false]);
    expect(texts('Massive walls and fortifications').length).toBeGreaterThan(0);
  });
  test('3, 4: the water and the toll are read off the route and the houses', () => {
    expect([comesByWater(place([])), comesByWater(place([], { config: { tradeRouteAccess: 'river' } })), comesByWater(place(["Fisher's landing"]))]).toEqual([false, true, true]);
    expect(openHarbour(place([], { config: { tradeRouteAccess: 'port' }, economicState: { compound: { inst: { hasPort: true, hasNavy: true } } } }))).toBe(false);
    // a ferry asks a fare and a harbour master a due: somebody is met there, and no toll is taken
    expect(['Toll bridge', 'Customs house', 'River ferry', "Harbour master's office", 'Inn'].map((n) => [tollTakenHere(place([n])), someoneMetHere(place([n]))]))
      .toEqual([[true, true], [true, true], [false, true], [false, true], [false, false]]);
    // a wall with a gate where a toll is taken counts as a toll house does; a wall without one takes none
    const GATES = ['Town walls', 'City walls and gates', 'Gates (if walled)'];
    const WALLS = ['Massive walls and fortifications', 'Palisade'];
    expect([...GATES, ...WALLS].map((n) => tollTakenHere(place([n])))).toEqual([true, true, true, false, false]);
    const easy = 'Smugglers move contraband overland. There are no gates, so goods come and go easily.';
    expect(crimeDescShown(easy, place(['River ferry']))).toBe(easy);
    expect(crimeDescShown(easy, place(['Toll bridge']))).toBe('Smugglers move contraband overland. There are no gates, and they know how to slip past the toll.');
    const river = place([], { config: { tradeRouteAccess: 'river' } });
    expect(gatesAndTheWater('A. Everyone comes and goes by the gates, so smugglers have to get past the town watch.', river)).toBe('A. Everyone who comes by road comes through the gates; what comes by water is another matter.');
    expect(gatesAndTheWater('A. The walls keep most trouble outside.', place([]))).toBe('A. The walls keep most trouble outside.');
  });
  test('5: a place with walls and nobody on them does not stop a raid', () => {
    const r = place(['Town walls'], { defenseProfile: { scores: { military: 45 } } });
    expect(deriveDefenseReadiness(r).find((x) => x.label === 'Invasion & War')?.assess).toBe('There are walls, but nobody is organized to man them. They would slow a raid and no more.');
  });
  test('2: a few dealers are no gang, and a street gang is one', () => {
    const crime = { powerStructure: { factions: [{ faction: 'Organized Crime', category: 'criminal', power: 3 }] } };
    expect([smallDealingOnly(place(['Pawnbroker'], crime)), smallDealingOnly(place(['Street gang'], crime))]).toEqual([true, false]);
    // each case by the note that prints: people who deal in goods, people who live by gambling, houses of another kind or of several, and a gang
    const loose = { economicState: { safetyProfile: { criminalInstitutions: ['Stolen goods'] } } }; // what makes the structure "semi-organized"
    const noteOf = (/** @type {string[]} */ names) => deriveCriminalStructure(place(names, loose))?.note;
    const { goods, gambling, other, routes } = SMALL_DEALING_NOTES;
    expect(['Smuggling waypoint', 'Smuggling operation', 'Smuggling network', 'Underground network'].map((n) => noteOf([n]))).toEqual([routes, routes, routes, routes]);
    expect(noteOf(['Smuggling operation', 'Street gang'])).not.toBe(routes);
    expect([['Pawnbroker'], ['Black market'], ['Black market', 'Pawnbroker'], ['Gambling den'], ['Gambling halls'], ["Assassins' guild"], ['Pawnbroker', 'Gambling den'], ['Black market', "Assassins' guild"], []].map(noteOf))
      .toEqual([goods, goods, goods, gambling, gambling, other, other, other, other]);
    expect(noteOf(['Street gang'])).toMatch(/^The criminals are organized enough to hold routes and streets, but nobody rules them all\. Gangs may be at odds/);
  });
});

describe('a line is drawn only where both things it speaks of stand', () => {
  /** The lines of one pool that one place may draw, by its marks and the table. @param {string} block @param {string} pool @param {any} r */
  const may = (block, pool, r) => /** @type {any} */ (corpusAdmittingDefenceLines({ [block]: /** @type {any} */ (DOSSIER_STATE_PROSE_DEFENSE)[block] }, block, r))[block].pools[pool]
    .filter((/** @type {any} */ v) => declarationAdmits(declarationOfTags(v.marks || []), /** @type {any} */ (deskFactsOf(r))).admitted).map((/** @type {any} */ v) => v.vid);
  test('4: a gap in a wall, and an open place, are unwatched only where nobody keeps a guard', () => {
    expect([[], ['Town watch'], ['Garrison'], ['Toll bridge']].map((more) => may('DS-DEF-5', 'walls PRESENT', place(['Palisade', ...more])).includes(5))).toEqual([true, false, false, false]);
    expect([['Toll bridge'], ['Toll bridge', 'Town watch'], ['River ferry'], []].map((names) => may('DS-DEF-5', 'walls ABSENT', place(names)).includes(4))).toEqual([true, false, false, false]);
  });
  test('1: a strong place without walls is not said to have built well, in peace or in a war', () => {
    const strong = (/** @type {string[]} */ names, /** @type {any[]} */ stress = []) => {
      const r = place(names, { stress, defenseProfile: { readiness: { label: 'Strong', score: 80 }, scores: { military: 70 } } });
      return /** @type {any} */ (corpusAdmittingPostureLines(DOSSIER_STATE_PROSE_DEFENSE, r))['DS-DEF-1'].pools['readiness STRONG'].map((/** @type {any} */ v) => v.vid);
    };
    const war = [{ type: 'wartime' }];
    expect([strong(['Garrison']).includes(2), strong(['Garrison', 'Town walls']).includes(2), strong(['Garrison'], war).includes(8), strong(['Garrison', 'Town walls'], war).includes(8)]).toEqual([false, true, false, true]);
    expect(strong(['Garrison'], war)).toContain(7); // the pool still speaks
  });
  test('7: neither the wish nor the money is missing beside a watch or a company that is paid', () => {
    const poor = { economicState: { prosperity: 'Poor' } };
    expect([['Citizen militia'], ['Citizen militia', 'Town watch'], ['Citizen militia', 'Mercenary company']].map((names) => may('DS-DEF-5', 'militia PRESENT (no garrison)', place(names, poor)).filter((/** @type {number} */ v) => v > 2))).toEqual([[4], [], []]);
  });
  test('the works are not unmanned in a siege, and the country is not quiet under arms', () => {
    const under = (/** @type {string} */ type) => place([], { stress: [{ type }], defenseProfile: { scores: { military: 45 } }, config: { monsterThreat: 'heartland', tradeRouteAccess: 'road' } });
    expect(may('DS-DEF-2', 'Beasts & Monsters: settled, defenses beyond the need', { ...under('under_siege'), institutions: [{ name: 'Palisade' }] })).not.toContain(7);
    const said = (/** @type {any} */ r) => deriveDefenseReadiness(r).find((x) => x.label === 'Invasion & War')?.assess;
    expect(['under_siege', 'wartime'].map((t) => said(under(t)))).toEqual(Array(2).fill('No walls, and no force that could keep an army out.'));
    expect(said(under('occupied'))).toBe('The occupiers already hold the place.'); // 2026-12-26, the two joined (round 2, force, class 4): the army is inside already
    expect(said(under('monster_pressure'))).toBe('No walls, and nobody under arms. An army could not be kept out.');
    expect(said({ ...under(''), stress: [] })).toBe('No walls, and nobody under arms. The country around is quiet, but an army could not be kept out.');
  });
});

describe('an older save prints today\'s words and keeps its own', () => {
  test('the unreliable court, the newcomers, the militia that thins and the smugglers of a port', () => {
    const r = place([], { stress: [{ type: 'mass_migration', direction: 'influx' }] });
    expect(crimeDescShown('Petty theft. There is no reliable court or prison, and most offenders get away with it.', place([]))).toBe('Petty theft. There is no court or prison, and most offenders get away with it.');
    expect(guardLineUnderTheLaw('There is no watch here. A thief is known by name within a day, and everyone shuns them until they make it right.', r)).toBe('There is no watch. The neighbours settled quarrels before, and they do not know half the faces now.');
    expect(safetyLineAsPrinted('The place is full. Whoever keeps order cannot tell one stranger from the next.', r)).toBe('The place is full. Nobody can tell one stranger from the next.');
    const thin = place(['Palisade', 'Citizen militia'], { defenseProfile: { economicGates: { military: 0.8 } } });
    expect(musterThins(thin)).toBe(true);
    expect(safetyLineAsPrinted('There is a little crime. The militia can be counted on to turn out.', thin)).toBe('There is a little crime. The militia keeps no regular patrol.');
    // the ordinary state: a militia alone, whose guard line says "not for everyday crime"; paid in full it turns out, and says that it keeps no patrol
    const full = place(['Palisade', 'Citizen militia'], { defenseProfile: { economicGates: { military: 1 } } });
    const safe = 'There is a little crime. The militia is present and responsive.';
    expect([thin, full].map((x) => safetyLineAsPrinted(safe, x))).toEqual(['There is a little crime. The militia keeps no regular patrol.', 'There is a little crime. The militia turns out when called, but it keeps no regular patrol.']);
    expect(crimeDescShown('Smugglers move contraband through the port. They get past the gates and walls by bribing officials, by hidden ways in, or when the shift changes.', r)).toBe('Smugglers move contraband through the port. They get past the port officials with bribes, or when the shift changes.');
    const own = 'There is no reliable court or prison, and most offenders get away with it.';
    expect(crimeDescShown(` ${own}`, { ...place([]), economicState: {} })).not.toContain('reliable');
  });
  test('D3: Foundations takes the word of the defence badge, and a reader\'s page withholds the row whose input it lacks', () => {
    const r = place(['Street gang', 'Town watch'], { defenseProfile: { readiness: { label: 'Well-Defended', score: 60 } }, powerStructure: { factions: [], stability: 'Fractured, no stable governing authority' } });
    const words = Object.fromEntries(foundationRowsShown(r).map((x) => [x.key, x.word]));
    expect(words.defense_readiness).toBe('Well-defended');
    expect(words.criminal_opportunity).not.toBe('Contained');
    expect(foundationRowsShown(r, true).some((x) => x.key === 'criminal_opportunity')).toBe(false);
  });
});

test('every struck line is the line of the corpus that the table names', () => {
  for (const [key, lines] of Object.entries(DEFENCE_LINE_DISQUALIFIERS)) {
    const [block, pool] = [key.slice(0, key.indexOf('::')), key.slice(key.indexOf('::') + 2)];
    const variants = /** @type {any} */ (DOSSIER_STATE_PROSE_DEFENSE)[block]?.pools?.[pool] ?? [];
    for (const [vid, { opens }] of Object.entries(lines)) expect(variants.find((/** @type {any} */ v) => v.vid === Number(vid))?.text.replace('{town}', 'town'), `${key} ${vid}`).toMatch(new RegExp(`^${opens.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/town/g, '(?:town|\\{town\\})')}`));
  }
});
