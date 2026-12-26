/**
 * round2Defence.test.js: THE SWEEP OF ROUND 2, defence (docs/chair/2026-12-25/round-2/again-defence.md, and the chair's word on stored food).
 * Settlements are born as the Forge button sends them, and each is then changed once through the one door (applyTownChange), the kinds of
 * change in turn. Both are read off the functions their pages read; the drawn lines under four picks each.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { rulerChoicesOf } from '../../../src/domain/townEdit/rulerChoose.js';
import { governmentChoicesOf } from '../../../src/domain/townEdit/governmentChoose.js';
import { DEFAULT_CONFIG } from '../../../src/store/configSlice.js';
import { composePublicProse } from '../../../src/components/new/publicProseCompose.js';
import { criminalRingNoteRead, defenseDeskRead } from '../../../src/components/new/defenseDeskRead.js';
import { SMALL_DEALING_NOTES, crisisNoteOnDefence, deriveCriminalStructure, deriveDefenseReadiness, deriveGuardAssessment, deriveSafetyLine, deriveSupportingCapabilities } from '../../../src/domain/display/defenseDisplay.js';
import { crimeDescShown, crimeKindsShown } from '../../../src/domain/display/crimeKindsShown.js';
import { foundationRowsShown } from '../../../src/domain/display/foundationRowsShown.js';
import { governanceAccountOf } from '../../../src/domain/display/governanceAccount.js';
import { safetyLineAsPrinted } from '../../../src/domain/display/guardLineUnderTheLaw.js';
import { institutionDescShown } from '../../../src/domain/display/institutionDescShown.js';
import { crisisNoteFor } from '../../../src/domain/crisis/crisisHooks.js';
import { crisisSummaryForSurface } from '../../../src/domain/crisis/crisisSummaryVantage.js';
import { pickKeyOf } from '../../../src/domain/display/pickKey.js';
import { STRESS_TYPE_MAP } from '../../../src/data/stressTypes.js';
import { verySafeLineShown } from '../../../src/domain/display/verySafeLineShown.js';
import { houseBacksOnPageOf } from '../../../src/domain/dossier/powerSupport.js';
import { seatLensOf } from '../../../src/domain/spatial/cohesionWeave.js';
import { deriveDailyLife } from '../../../src/domain/dailyLife.js';
import { COMMONER_RESENTMENTS } from '../../../src/data/dailyLife/commonerResentments.js';
import { OUTSIDER_IMPRESSIONS } from '../../../src/data/dailyLife/outsiderImpressions.js';

/** What the Forge button sends for a size, all else left to chance. */
const BUTTON = Object.freeze({ tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', contentProfile: 'grounded', settlementAgeMode: 'auto',
  settlementAgeYears: 0, priorityEconomy: 50, priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, _randomizePriorities: true, magicExists: true,
  nearbyResourcesRandom: true, nearbyResources: null, nearbyResourcesDepleted: [], nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true,
  customInstitutions: [], customResources: [], customTradeRoutes: [] });
const only = (/** @type {string} */ crisis) => ({ selectedStresses: [crisis], selectedStressesRandom: false });
/** @type {Array<[string, string, object]>} [seed, size, what the maker chose] */
const BIRTHS = [
  ...['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'].flatMap((size) => Array.from({ length: 8 }, (_, i) => /** @type {[string, string, object]} */ ([`r2d-${size}-${i}`, size, {}]))),
  ...['under_siege', 'famine'].flatMap((crisis) => ['hamlet', 'village', 'town', 'city', 'metropolis'].map((size) => /** @type {[string, string, object]} */ ([`r2x-${crisis}-${size}`, size, only(crisis)]))),
  ...['wartime', 'occupied', 'politically_fractured'].flatMap((crisis) => ['village', 'city'].map((size) => /** @type {[string, string, object]} */ ([`r2x-${crisis}-${size}`, size, only(crisis)]))),
  ['r1c-arabic-village', 'village', { culture: 'arabic' }], ['r1c-steppe-town', 'town', { culture: 'steppe' }], // a quarrel over a curfew
];
const last = (/** @type {any[]} */ rows) => rows.filter((r) => !r.on).at(-1)?.id;
const crisisOf = (/** @type {any} */ s) => [s.stress].flat().find((x) => x?.type)?.type;
/** The changes, one a settlement, in turn. @type {Array<(s: any) => any>} */
const CHANGES = [
  () => ({ kind: 'add-crisis', type: 'under_siege' }), () => ({ kind: 'add-crisis', type: 'famine' }), () => ({ kind: 'change-place', route: 'isolated' }),
  (s) => ({ kind: 'choose-government', name: last(governmentChoicesOf(s)) }), (s) => ({ kind: 'choose-ruler', power: last(rulerChoicesOf(s)) }),
  (s) => ({ kind: 'change-place', ...(s.population > 3000 ? { size: 'village', population: 380 } : { size: 'city', population: 9000 }) }),
  (s) => ({ kind: 'remove-institution', name: s.institutions.map((/** @type {any} */ i) => i.name).find((/** @type {string} */ n) => /watch|garrison|militia|church|shrine/i.test(n)) ?? s.institutions[0].name }),
  () => ({ kind: 'change-place', threat: 'plagued' }), (s) => (crisisOf(s) ? { kind: 'remove-crisis', type: crisisOf(s) } : { kind: 'add-crisis', type: 'wartime' }),
];
/** Every line of a drawn lens. @param {unknown} v @returns {string[]} */
const sentencesOf = (v) => (!v || typeof v !== 'object' ? [] : Object.entries(v).flatMap(([k, x]) => ((k === 'sentence' || k === 'beside') && typeof x === 'string' ? [x] : k === 'field' ? [] : sentencesOf(x))));

/** The Defence page's sentences, the Food endurance line apart. @param {any} s */
function defenceOf(s) {
  const safety = deriveSafetyLine(s, { audience: 'owner' }) || ''; const crime = deriveCriminalStructure(s);
  const crisis = [s.stress].flat().find((x) => x?.type);
  // the crisis box: its line, and the note that a player's page and a shared page print there
  const box = crisis ? [crisisSummaryForSurface(crisis, s.name, 'defence', undefined, pickKeyOf(s, s.name), s) || '', crisisNoteOnDefence(crisisNoteFor(s, crisis))] : [];
  return [...box, deriveGuardAssessment(s, { audience: 'owner' }) || '', safety, crime?.note || '', ...deriveDefenseReadiness(s).map((r) => r.assess), ...crimeKindsShown(s, safety).map((k) => k.said),
    ...deriveSupportingCapabilities(s).map((c) => c.note), ...['a', 'b', 'c', 'd'].flatMap((p) => sentencesOf(defenseDeskRead({ ...s, id: `${s.id}-${p}` }, { tier: s.tier, crimStructure: crime?.key ?? null })))].join('\n');
}
/** The words a pool's lines keep around their slots. @param {ReadonlyArray<{ text: string }>} lines @returns {RegExp} */
const anyOf = (lines) => new RegExp(lines.map((l) => l.text.split(/\{[^}]*\}/).filter((x) => x.trim().length > 12).sort((a, b) => b.length - a.length)[0]).filter(Boolean).map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'));
const GRIEVANCE = anyOf(COMMONER_RESENTMENTS.legitimacy);
const LONG_WAIT = anyOf(OUTSIDER_IMPRESSIONS['services.administrative']);

/** @param {any} s */
function read(s) {
  const life = JSON.stringify(deriveDailyLife(s));
  const criminal = (s.powerStructure?.factions || []).filter((/** @type {any} */ f) => f.category === 'criminal');
  const gang = s.institutions.map((/** @type {any} */ i) => i.name).filter((/** @type {string} */ n) => /multiple criminal/i.test(n));
  const gangLines = s.institutions.filter((/** @type {any} */ i) => gang.includes(i.name)).flatMap((/** @type {any} */ i) => ['owner', 'reader'].map((audience) => institutionDescShown(i, s, { audience: /** @type {'owner' | 'reader'} */ (audience) })));
  return { gangLines, curfew: /curfew/i.test(JSON.stringify([s.conflicts, s.relationships, s.availableServices])) || ['wartime', 'occupied', 'monster_pressure'].some((t) => [s.stress].flat().some((x) => x?.type === t)), defence: defenceOf(s), life, account: governanceAccountOf(s)?.text || '', order: foundationRowsShown(s).find((r) => r.key === 'faction_power')?.word ?? '', standing: s.powerStructure?.publicLegitimacy?.label,
    quick: seatLensOf(s)?.rulingPower === 'autocrat', served: criminal.length === 1 && gang.length > 0 && gang.every((/** @type {string} */ n) => (houseBacksOnPageOf(s).get(n) || []).some((b) => b.faction === criminal[0].faction)) };
}

const STORED_FOOD = /granar|\bstores\b|\bin store\b|stored (?:food|grain)|food would not last|food runs down|put(?:ting)? by|provisions|long siege|what food there is|guarding the food|as long as food|less to hold out|share of what is left|eked out|rationed|what it stores/i;
/** Each class, and what may not stand in one settlement. @type {Array<[string, (p: ReturnType<typeof read>) => boolean]>} */
const CLASSES = [
  ['stored food: no sentence of the Defence page speaks of it but the Food endurance line', (p) => STORED_FOOD.test(p.defence.replace(/grain and provisions sold to the army|money it had put by/g, ''))],
  ['1: nobody holds a grievance against those who rule where Power prints that they are put up with, or better', (p) => GRIEVANCE.test(p.life) && !['Contested', 'Legitimacy Crisis'].includes(p.standing)],
  ['1: a grievance is not hidden where Power prints that the rule is contested', (p) => ['Contested', 'Legitimacy Crisis'].includes(p.standing) && !GRIEVANCE.test(p.life)],
  ['1: visitors do not wait long where Power says that the hall is quick', (p) => p.quick && LONG_WAIT.test(p.life)],
  ['2: the order among the powers is not good where one of them takes no more orders', (p) => /no longer takes? the hall's orders|takes? no more orders from the hall/.test(p.account) && ['Adequate', 'Surplus', 'Strong'].includes(p.order)],
  ['a curfew: nobody walks at any hour where a quarrel, a tie, a service or a crisis names one', (p) => p.curfew && /at any hour|walk about after dark/.test(p.defence)],
  ['3: gangs that back the power at the head of the crime are not its rivals', (p) => p.gangLines.some((/** @type {string} */ l) => !/among themselves|one another/.test(l)) || p.served && /rival gangs contest|Rival gangs dispute|Rival crews|fighting over who runs/.test(p.defence)],
];

/** @type {any} */ let BORN_TOWN = null;
/** @type {Array<{ seed: string, page: ReturnType<typeof read> }>} */ const BORN = []; /** @type {typeof BORN} */ const CHANGED = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  BIRTHS.forEach(([seed, settType, more], i) => {
    const s = /** @type {any} */ (generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...BUTTON, settType, ...more }), null, { seed, customContent: {} }));
    if (seed === 'r2d-town-0') BORN_TOWN = s;
    BORN.push({ seed, page: read({ ...s, id: s.id ?? seed }) });
    for (let k = 0; k < CHANGES.length; k++) { // the next kind where this one is refused here
      const row = { id: 'save-1', settlement: s }; const change = CHANGES[(i + k) % CHANGES.length](s);
      const done = applyTownChange(row, change);
      if (done.ok) { CHANGED.push({ seed: `${seed} after ${change.kind}`, page: read({ ...done.town.settlement, id: 'save-1' }) }); break; }
    }
  });
}, 240000);

describe('round 2, defence: one page does not deny another, at a birth and after a change', () => {
  test('the settlements hold what the classes are read from', () => {
    expect([BORN.length, CHANGED.length].map((n) => n >= 60)).toEqual([true, true]);
    const all = [...BORN, ...CHANGED].map((t) => t.page);
    expect([all.some((p) => GRIEVANCE.test(p.life)), all.some((p) => LONG_WAIT.test(p.life)), all.some((p) => p.quick), all.some((p) => p.served), all.some((p) => /no longer takes? the hall's orders|takes? no more orders/.test(p.account)), all.some((p) => p.order === 'Adequate'), all.some((p) => p.curfew && /by day/.test(p.defence))]).toEqual(Array(7).fill(true));
  });
  describe.each(CLASSES)('%s', (_name, stands) => {
    test('at a birth', () => expect(BORN.filter((t) => stands(t.page)).map((t) => t.seed)).toEqual([]));
    test('after a change', () => expect(CHANGED.filter((t) => stands(t.page)).map((t) => t.seed)).toEqual([]));
  });
  test('a settlement saved before prints the siege\'s order without the food, in every form the forge has written', () => {
    const at = (/** @type {string} */ x) => safetyLineAsPrinted(x, { institutions: [], stress: [{ type: 'under_siege' }] });
    for (const line of ['The garrison keeps order, and more harshly as the food runs down.', 'Those holding the place keep order, and more harshly as the food runs down.',
      'The military command has taken charge of the streets, and its rule grows harsher as the food runs down.', 'No one is set to keep order here, and it frays as the food runs down.']) expect(at(line)).toMatch(/^[^.]*(?:harshly|harsher|frays|worse)\.$/);
    expect(at('People are hungry and stealing to eat. The garrison spends its days guarding the food.')).toBe('People are hungry and stealing to eat. The garrison spends its days on thefts of food.');
    expect(crimeDescShown("What food there is goes to whoever can pay the holder's price.", { institutions: [] })).toBe('Food is sold to whoever can pay the most.');
  });
  test('the note of a siege ends before the food on the Defence page, in both its forms, and stands whole on the crisis page', () => {
    for (const route of ['road', 'port']) {
      const s = { name: 'Here', config: { tradeRouteAccess: route }, institutions: [] }; const note = crisisNoteFor(s, STRESS_TYPE_MAP.under_siege);
      expect(note).toMatch(/ The settlement can hold out as long as food and water last\.$/);
      expect(crisisNoteOnDefence(note)).toBe(note.replace(' The settlement can hold out as long as food and water last.', ''));
    }
  });
  test('a curfew that a tie or a house names keeps visitors to the day, as a quarrel does', () => {
    const line = 'Visitors can walk anywhere at any hour, and there is little crime.';
    const said = (/** @type {object} */ more) => verySafeLineShown(line, { institutions: [], ...more }, { audience: 'owner' });
    expect(said({})).toBe(line);
    for (const more of [{ relationships: [{ description: 'Ada sets a curfew, and Bern enforces it or not. They have not agreed on one in a year.' }] }, { availableServices: { legal: [{ name: 'Curfew enforcement' }] } },
      { conflicts: [{ issue: 'Exemption from the curfew' }] }, { stress: [{ type: 'wartime' }] }]) expect(said(more)).toBe('Visitors can walk anywhere by day, and there is little crime.');
  });
  test('a page that is not its maker\'s own says nothing of the trade the crime here lives by', () => {
    const at = (/** @type {string} */ name) => ({ ...BORN_TOWN, institutions: [{ name, category: 'Criminal', priorityCategory: 'criminal' }], powerStructure: { ...BORN_TOWN.powerStructure, factions: BORN_TOWN.powerStructure.factions.filter((/** @type {any} */ f) => f.category !== 'criminal') } });
    for (const [house, own] of /** @type {const} */ ([['Gambling den', 'gambling'], ['Black market', 'goods'], ["Assassins' guild", 'other']])) {
      const s = at(house); const row = deriveCriminalStructure(s);
      expect(row?.note).toBe(SMALL_DEALING_NOTES[own]);
      expect(composePublicProse(s)?.blocks?.['defense:criminal']?.ringNote, `${house}: what is shared`).toBe(SMALL_DEALING_NOTES.other);
      expect(criminalRingNoteRead(s, row, { playerView: true }), `${house}: the players' view`).toBe(SMALL_DEALING_NOTES.other);
      expect(criminalRingNoteRead({ ...s, publicProse: { blocks: { 'defense:criminal': { ringNote: SMALL_DEALING_NOTES[own] } } } }, row, { publicDossier: true }), `${house}: a copy shared before`).toBe(SMALL_DEALING_NOTES.other);
      expect(criminalRingNoteRead(s, row, {})).toBe(SMALL_DEALING_NOTES[own]);
    }
  });
});
