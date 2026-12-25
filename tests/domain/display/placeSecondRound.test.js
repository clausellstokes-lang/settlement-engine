/**
 * placeSecondRound.test.js: THE SECOND ROUND ON THE SLIPS OF THE PLACE (2026-12-25, docs/chair/2026-12-25/slips/STATE-place.md, "Second
 * round"): each test is one of its points, named by its number there, and is red on the lane as the first round left it.
 */
import { describe, expect, test } from 'vitest';
import { generalDeskLines } from '../../../src/components/new/generalDeskRead.js';
import { CHURCH_PHRASES_ELSEWHERE, churchLineShown, constraintShown, houseNameShownIn } from '../../../src/domain/display/churchLinesElsewhere.js';
import { chainServiceShown } from '../../../src/domain/display/chainNeedShown.js';
import { deriveGuardAssessment } from '../../../src/domain/display/defenseDisplay.js';
import { withHistoryShown } from '../../../src/domain/display/historyShown.js';
import { DESC_CHURCH_TWIN_SETS, poolLineOf } from '../../../src/domain/display/institutionDescChurchTwins.js';
import { institutionDescShown } from '../../../src/domain/display/institutionDescShown.js';
import { saidOfMany } from '../../../src/domain/display/oneHouseOrMany.js';
import { defenseForcesProse } from '../../../src/domain/display/stateProse/defenseStateProse.js';
import { servicesShownOf } from '../../../src/domain/display/townOffers.js';
import { collectPlotHooksShown } from '../../../src/domain/dossier/storedHookShown.js';
import { enumerateDossierObjects } from '../../../src/domain/dossier/dossierSearch.js';
import { applyUserEdit } from '../../../src/domain/userEdits.js';
import * as CONSTRAINTS from '../../../src/data/npcStructureVariants.js';

const CULTURES = ['germanic', 'latin', 'celtic', 'norse', 'slavic', 'greek', 'arabic', 'east_asian', 'mesoamerican', 'south_asian', 'steppe', 'west_african', 'east_african', 'mixed'];
/** @param {string} culture @param {string} [tier] @param {any[]} [institutions] @param {object} [more] @returns {any} */
const place = (culture, tier = 'town', institutions = [], more = {}) => ({ name: 'Testholm', tier, population: 900, config: { culture }, institutions, ...more });
const GUILDS = [{ name: "Multiple adventurers' guilds", status: 'active' }, { name: 'City walls and gates' }];
/** @param {unknown} v @returns {string[]} */
const strings = (v) => (typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : []);

describe('one house or many', () => {
  test('1: the force lines say several guilds for every caller, the print among them', () => {
    const said = (/** @type {any[]} */ houses, /** @type {string} */ seed) => Object.values(defenseForcesProse({ ...place('latin', 'city', houses, { _seed: seed, config: { culture: 'latin', monsterThreat: 'plagued' } }),
      economicState: { compound: { inst: { hasCharterHall: true } } } }, { seed, audience: 'dm', tierNoun: 'city' })).map((/** @type {any} */ rung) => rung?.sentence ?? '').join(' ');
    const seeds = Array.from({ length: 12 }, (_, i) => `forces-${i}`);
    expect(seeds.map((s) => said(GUILDS, s)).filter((t) => /charter(?:ed)? hall/i.test(t))).toEqual([]);
    expect(seeds.filter((s) => /adventurers' guild/.test(said(GUILDS, s))).length).toBeGreaterThan(6);
    expect(seeds.filter((s) => /charter(?:ed)? hall/i.test(said([{ name: "Adventurers' charter hall" }], s))).length).toBeGreaterThan(6);
  });
  test('7: the guard\'s three lines of a charter hall', () => {
    const many = place('latin', 'city', GUILDS);
    expect(saidOfMany("The adventurers' charter hall sends people out against threats. It deals with monsters and serious trouble, but seldom with ordinary crime.", many))
      .toBe("The adventurers' guilds send people out against threats. They deal with monsters and serious trouble, but seldom with ordinary crime.");
    expect(saidOfMany("The adventurers' charter hall takes bounty work against threats, as far as the purse runs.", many)).toBe("The adventurers' guilds take bounty work against threats, as far as the purse runs.");
    expect(saidOfMany("The adventurers' charter hall takes the jobs that need hunters.", many)).toBe("The adventurers' guilds take the jobs that need hunters.");
  });
  test('6: a guard line its maker wrote is printed as written', () => {
    const mine = 'The charter hall sends its best, and the charter hall is paid for it.';
    const town = place('latin', 'city', GUILDS, { economicState: { safetyProfile: { guardEffectivenessDesc: 'x' } } });
    const edited = applyUserEdit(town, 'economicState.safetyProfile.guardEffectivenessDesc', mine);
    expect(deriveGuardAssessment(edited, { audience: 'owner' })).toBe(mine);
  });
});

describe('the house of worship in its own word', () => {
  test('3: no row makes a compound of a prayer hall, a shrine or an enclosure', () => {
    const COMPOUND = /\b(?:prayer halls?|shrines?|sacred enclosures?)(?:-|\s(?:endowment|dues|foundation|offerings|tithes|sway|guidance|repairs|run)\b)/i;
    const wrong = [];
    for (const culture of CULTURES) for (const audience of /** @type {const} */ (['owner', 'reader'])) {
      const s = place(culture, 'town', [{ name: 'Parish church' }, { name: 'Priest (resident)' }]);
      for (const id of Object.keys(DESC_CHURCH_TWIN_SETS)) {
        const said = institutionDescShown({ name: 'A house', desc: poolLineOf(id) }, s, { audience });
        if (COMPOUND.test(said)) wrong.push(`${culture} ${audience}: ${said}`);
      }
      for (const l of ['Temple tithes and rents', 'Temple tithes', 'church sway', 'church guidance']) if (COMPOUND.test(churchLineShown(l, s))) wrong.push(`${culture}: ${churchLineShown(l, s)}`);
    }
    expect(wrong).toEqual([]);
    expect(CHURCH_PHRASES_ELSEWHERE.length).toBeGreaterThan(30);
    const arabic = place('arabic', 'town', [{ name: 'Parish church' }]);
    expect([churchLineShown('Temple tithes and rents', arabic), churchLineShown('church sway', arabic)]).toEqual(['Offerings and rents', 'faith sway']);
    expect(churchLineShown('Temple tithes and rents', place('steppe', 'town', [{ name: 'Parish church' }]))).toBe('Temple offerings and rents');
    const foundlings = { name: 'Foundling home', desc: poolLineOf('catalog:town/Religious/Foundling home') };
    expect(institutionDescShown(foundlings, arabic, { audience: 'owner' })).toContain('Usually run by the clergy.');
  });
  test('4: a shared page says the size a place has', () => {
    const shrine = { name: 'Wayside shrine', desc: poolLineOf('catalog:village/Religious/Wayside shrine') };
    for (const audience of /** @type {const} */ (['owner', 'reader'])) expect(institutionDescShown(shrine, place('arabic', 'village', [shrine]), { audience })).toBe("A roadside prayer marker at the edge of the village's lands. No clergy of its own.");
  });
  test('8, 13: an enclosure has upkeep and no roof, and the Celtic great house is a sanctuary where its stone is needed', () => {
    const roof = "There is not enough coin for both the church's roof and the poor box.";
    expect(constraintShown(roof, place('celtic', 'village', [{ name: 'Parish church' }]))).toBe("There is not enough coin for both the sacred enclosure's upkeep and the poor box.");
    expect(constraintShown(roof, place('arabic', 'village', [{ name: 'Parish church' }]))).toBe("There is not enough coin for both the prayer hall's roof and the poor box.");
    expect(['celtic', 'latin', 'arabic'].map((c) => chainServiceShown('cathedral repairs', place(c)))).toEqual(['sanctuary repairs', 'temple repairs', 'temple repairs']);
  });
  test('9: the settlement\'s own name is no part of the line', () => {
    const lines = Array.from({ length: 16 }, (_, i) => generalDeskLines(place('celtic', 'metropolis', [{ name: 'Great cathedral' }], { name: 'Great Temple', _seed: `great-${i}`, economicState: { compound: { inst: { hasCathedral: true } } } }), { tier: 'metropolis' }))
      .flatMap((desk) => strings(desk.overview)).filter((l) => /great sanctuary/i.test(l));
    expect(lines.length).toBeGreaterThan(4);
    for (const l of lines) { expect(l).toContain('Great Temple'); expect(l).toContain('great sanctuary'); expect(l).not.toContain('Great sanctuary'); }
  });
});

describe('the maker\'s own words stand', () => {
  const TYPED = "Buys for the townsfolk, owes the parish priest and the abbot, and can only ask. The real arsonist still lives in town, collected by officials of crown or town.";
  test('11: a service of the maker\'s own making, on the owner\'s page and on a shared one', () => {
    for (const culture of CULTURES) for (const audience of /** @type {const} */ (['owner', 'player'])) {
      const mine = { name: 'Druidic consultation', desc: 'Hot meals for the townsfolk', institution: 'Inn', custom: true, source: 'custom' };
      const rows = Object.values(/** @type {any} */ (servicesShownOf(place(culture, 'village', [], { availableServices: { food: [mine] } }), { audience })) || {}).flat();
      expect(rows[0], culture).toEqual(mine);
    }
  });
  test('11: a constraint typed on the person\'s page, though the record does not mark it; and the writer\'s own two are still said', () => {
    for (const culture of CULTURES) expect(constraintShown(TYPED, place(culture)), culture).toBe(TYPED);
    const pool = [...new Set(strings(CONSTRAINTS))];
    const moved = pool.filter((l) => CULTURES.some((c) => constraintShown(l, place(c, 'town', [{ name: 'Parish church' }])) !== l));
    const wouldMove = pool.filter((l) => CULTURES.some((c) => churchLineShown(l, place(c, 'town', [{ name: 'Parish church' }])) !== l));
    expect(moved.length).toBeGreaterThanOrEqual(2); expect(moved).toEqual(wouldMove); // each whole line the one door would say again, and no other
  });
  test('11: a house of the maker\'s own making keeps its words and its name; the catalogue\'s two offices follow the size', () => {
    for (const culture of CULTURES) for (const audience of /** @type {const} */ (['owner', 'reader'])) {
      expect(institutionDescShown(/** @type {any} */ ({ name: 'Soup house', desc: TYPED, source: 'custom', isCustom: true }), place(culture, 'hamlet'), { audience }), culture).toBe(TYPED);
    }
    const mine = { name: 'Village headman', source: 'custom', isCustom: true }, theirs = { name: 'Village headman' };
    expect(houseNameShownIn(mine, place('latin', 'town', [mine]))).toBe('Village headman');
    expect(houseNameShownIn('Village headman', place('latin', 'town', [mine]))).toBe('Village headman');
    expect(houseNameShownIn('Village militia', place('latin', 'town', [{ name: 'Village militia', source: 'custom' }]))).toBe('Village militia');
    expect(houseNameShownIn(theirs, place('latin', 'hamlet', [theirs]))).toBe('Headman');
    expect(houseNameShownIn('Citizen militia', place('east_asian', 'town', [{ name: 'Citizen militia' }]))).toBe('Militia');
  });
  test('11, the third hole: a maker\'s sentence in the history and its hooks is not taken for the writer\'s', () => {
    const line = 'Newcomers and the old population fell out over the well.';
    const hooks = ['A creditor\'s agent is in town, finding out who the abbot is.', 'The baker swears it names people still in office.'];
    for (const culture of CULTURES) {
      const s = place(culture, 'town', [], { history: { age: 30, historicalEvents: [{ name: 'The Well', type: 'social', description: line, yearsAgo: 45, plotHooks: hooks, lastingEffects: [] }], currentTensions: [] } });
      const shown = /** @type {any} */ (withHistoryShown(s));
      expect(shown.history.historicalEvents[0].description).toBe(line);
      expect(collectPlotHooksShown(s).filter((h) => h.category === 'history').map((h) => h.text)).toEqual(hooks);
      const typed = { npcs: [{ id: 'n', name: 'Aia', plotHooks: ['A parishioner confessed something to them last night.'] }] };
      expect(collectPlotHooksShown(place(culture, 'town', [], typed)).filter((h) => h.category === 'npc').map((h) => h.text)).toEqual(typed.npcs[0].plotHooks);
    }
  });
});

describe('the history and the search', () => {
  test('12: newcomers met the first families where the place is young, in the words of a quarrel that lives on', () => {
    const shown = (/** @type {number} */ age) => /** @type {any} */ (withHistoryShown(place('latin', 'town', [], { history: { age, historicalEvents: [], currentTensions: [{ type: 'population_friction', description: 'Newcomers and the old population are always quarrelling over small things', factions: [] }] } }))).history.currentTensions[0].description;
    expect(shown(40)).toBe('Newcomers and the first families are always quarrelling over small things');
    expect(shown(41)).toBe('Newcomers and the old population are always quarrelling over small things');
  });
  test('10: the search finds a power, a tie and a service by the words their page prints, also under the house that offers it, and by none it does not', () => {
    const s = place('latin', 'city', [{ id: 'i1', name: 'Parish churches (10-30)', category: 'Religious', desc: 'Religious life.' }], {
      npcs: [{ id: 'a', name: 'Aia' }, { id: 'b', name: 'Bo' }],
      relationships: [{ from: 'a', to: 'b', npc1Name: 'Aia', npc2Name: 'Bo', type: 'rival', description: 'Merchants pay for churches, charities and indulgences, and they set the terms.', tension: '' }],
      powerStructure: { factions: [{ faction: 'Religious Authorities', category: 'religious', power: 20, desc: 'Major church institutions hold structural influence.' }] },
      availableServices: { religious: [{ name: 'Full religious coverage', desc: 'Every parish served. The rites are open to all.', institution: 'Parish churches (10-30)' }] },
    });
    for (const viewer of [{}, { playerView: true }, { publicDossier: true, playerView: true }]) {
      const objects = enumerateDossierObjects(s, viewer).objects;
      const text = (/** @type {string} */ type) => objects.filter((o) => o.type === type).flatMap((o) => o.text).join(' | ');
      expect(text('faction')).toContain('The great houses of the faith hold structural influence.');
      expect(text('service')).toContain('Every quarter served.');
      expect(text('institution')).toContain('Every quarter served.');
      expect(['faction', 'service', 'institution', 'tie'].filter((t) => /\bchurch(?:es)? (?:institutions|, )|Every parish|pay for churches/.test(text(t)))).toEqual([]);
      if (text('tie')) expect(text('tie')).toContain('Merchants pay for temples');
    }
    expect(enumerateDossierObjects(s, {}).objects.filter((o) => o.type === 'tie')).toHaveLength(1);
  });
});
