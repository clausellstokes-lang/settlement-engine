/**
 * historyOfToday.test.js: WHAT THE PAST LEFT, ASKED OF THE RECORD, AND EVENTS TOLD AT THEIR OWN MOMENT (the four points of 2026-12-25,
 * docs/chair/2026-12-25/slips/STATE-place.md): at the tables, and as the page and the hooks print a settlement saved before.
 */
import { describe, expect, test } from 'vitest';
import { HISTORICAL_EVENTS_DATA, HISTORY_DESC_SIBLINGS } from '../../../src/data/historyData.js';
import { HISTORY_DESC_VARIANTS } from '../../../src/data/historyDescVariants.js';
import { HISTORY_KIND_SAID_BEFORE } from '../../../src/data/historyDescBefore.js';
import { EVENTS_RETOLD, RESIDUES, STANDING_EFFECTS } from '../../../src/data/historySaidOfToday.js';
import { characterBeside, effectBeside, eventAtItsMoment, legacyNoteBeside } from '../../../src/domain/display/historyBesideItself.js';
import { eventAsPrinted, withHistoryShown } from '../../../src/domain/display/historyShown.js';
import { standsToday } from '../../../src/domain/display/standsToday.js';
import { collectPlotHooks } from '../../../src/domain/dossier/plotHooks.js';
import { STRESSOR_CATALOG } from '../../../src/domain/worldPulse/stressorsCore.js';
import { applyUserEdit } from '../../../src/domain/userEdits.js';

/** @param {any[]} events @param {object} [more] @returns {any} */
const place = (events, more = {}) => ({ name: 'Testholm', tier: 'town', population: 1650, config: { culture: 'latin' }, institutions: [], history: { age: 300, founding: {}, historicalEvents: events, currentTensions: [], ...(/** @type {any} */ (more).history || {}) }, ...Object.fromEntries(Object.entries(more).filter(([k]) => k !== 'history')) });
/** @param {any} town @returns {any} */
const first = (town) => /** @type {any} */ (withHistoryShown(town)).history.historicalEvents[0];
const said = (/** @type {string} */ effect, /** @type {object} */ more = {}) => first(place([{ name: 'The Event', yearsAgo: 28, lastingEffects: [effect] }], more)).lastingEffects[0];
/** Words for a thing that stands and that another page would have to show. */
const STANDING = /\b(?:office|council|assembly|archive|court|charter|ordinance|licen[cs]ed?|curfew|watch\b|watch towers|roster|congregations|guilds?|compact|ceilings|law|legally|bands|warded)\b/i;

describe('what the past left', () => {
  test('every lasting effect a birth can write is either a habit or asked of the record', () => {
    const written = [...HISTORICAL_EVENTS_DATA.flatMap((/** @type {any} */ e) => e.lastingEffects || [])];
    const inTable = new Set(STANDING_EFFECTS.flatMap((r) => r.said));
    // the two that say a quarrel over ground or goods is still open claim no house and no force
    const OPEN = ['Wartime property seizures remain legally unresolved', 'The contested parcel remains legally unassigned and unbuilt'];
    expect(written.filter((l) => STANDING.test(l) && !inTable.has(l) && !OPEN.includes(l))).toEqual([]);
    // and each small place's twin of a line in the table is in the table, or is its habit
    const twins = STANDING_EFFECTS.flatMap((r) => (/** @type {any} */ (HISTORY_DESC_SIBLINGS)[r.said[0]] || []).map((/** @type {any} */ t) => t.text).filter((/** @type {string} */ t) => !r.said.includes(t) && t !== r.habit));
    expect(twins).toEqual(['Grain was put by against lean years after the shortage, and it has not been enough']); // a famine's own, true where it prints
  });
  test('no habit claims anything standing, and no two are the same', () => {
    const habits = STANDING_EFFECTS.map((r) => r.habit);
    expect(habits.filter((l) => STANDING.test(l))).toEqual([]);
    expect(new Set(habits).size).toBe(habits.length);
  });
  test('the security office of the port town is a habit, whatever stands there', () => {
    expect(said('There is still a security office here, with informants of its own')).toBe('Some people here still wonder who informed on whom');
    expect(said('There is still a security office here, with informants of its own', { institutions: [{ name: 'Listening post' }, { name: 'City hall' }] })).toBe('Some people here still wonder who informed on whom');
  });
  test('a court, a guild, an archive and the guards are said where they stand and nowhere else', () => {
    const line = 'Rival charters over the land are both still lodged with the court';
    expect(said(line)).toBe('Both sides still keep their papers for the land');
    expect(said(line, { institutions: [{ name: 'Courthouse' }] })).toBe(line);
    const records = 'Denunciation records from the panic remain sealed in the archive';
    expect(said(records)).toBe('Some families here are still known by what they were accused of then');
    expect(said(records, { institutions: [{ name: 'Town council' }] })).toBe('Some families here are still known by what they were accused of then');
    expect(said(records, { institutions: [{ name: 'Town council' }], availableServices: { civic: [{ name: 'Record of custom', institution: 'Town council' }] } })).toBe(records);
    expect(said('A standing levy roster kept ready in the city archive', { tier: 'city' })).toBe('The heads of the families still keep count of who could be called on to fight');
    expect(said("One guild's charter was revoked and never fully restored")).toBe("People in the trades here are still slow to trust one another's word");
    expect(said("One guild's charter was revoked and never fully restored", { institutions: [{ name: 'Merchant guilds (3-8)', category: 'Economy' }] })).toBe("One guild's charter was revoked and never fully restored");
    expect(said('Watch towers and muster drills maintained since the alarm')).toBe('Every household still knows where to run if the alarm is raised again');
  });
  test('two congregations want two houses and a quarrel of today', () => {
    const line = "Two rival congregations still divide the settlement's faithful";
    const HABIT = 'Some families here still know which side the others took';
    expect(said(line)).toBe(HABIT);
    expect(said(line, { institutions: [{ name: 'Parish church' }] })).toBe(HABIT);
    expect(said(line, { institutions: [{ name: 'Parish churches (2-5)' }] })).toBe(HABIT);
    expect(said(line, { institutions: [{ name: 'Parish church' }], history: { currentTensions: [{ type: 'religious_tension', description: 'x' }] } })).toBe(HABIT);
    expect(said(line, { institutions: [{ name: 'Parish churches (2-5)' }], history: { currentTensions: [{ type: 'religious_tension', description: 'x' }] } })).toBe(line);
  });
  test('the small place\'s stored twin is asked as well, and a line its maker wrote is left', () => {
    expect(said('Rival claims to the land are both still pressed, and no one here has the standing to settle them')).toBe('Both sides still keep their papers for the land');
    const town = place([{ name: 'The Purge', yearsAgo: 28, lastingEffects: ['x'] }]);
    const edited = applyUserEdit(town.history.historicalEvents[0], 'lastingEffects', ['An oversight office was established to audit officials afterwards']);
    expect(first({ ...town, history: { ...town.history, historicalEvents: [edited] } }).lastingEffects).toEqual(['An oversight office was established to audit officials afterwards']);
  });
  test('a settlement saved before the wording pass is asked the same', () => {
    expect(said('A standing security office and informant network persist')).toBe('Some people here still wonder who informed on whom');
    expect(said('Guild membership rolls now audited by an outside adjudicator')).toBe('People in the trades here still ask a newcomer who taught them');
    expect(said('Guild membership rolls now audited by an outside adjudicator', { institutions: [{ name: 'Merchant guilds (3-8)', category: 'Economy' }] })).toBe("The guilds' lists of members are now checked by an outsider");
  });
  test('the note on what an event left says the same', () => {
    const note = 'As of the founding survey, the Purge (28 years ago) set up ways of doing things that have since changed: the way the settlement is ruled today was largely settled then. What it left behind (there is still a security office here, with informants of its own) is still part of the place.';
    expect(legacyNoteBeside(note, {}, () => false)).toMatch(/What it left behind \(some people here still wonder who informed on whom\) is still part of the place\.$/);
    expect(legacyNoteBeside('The harvest: the offices raised to answer it never gave the standing back. That authority is still theirs.', {})).toBe('The harvest: people here still keep some of the habits of that time.');
  });
  test('what a crisis that ended in play left names no walls and no temple the place has not', () => {
    const event = { name: 'Siege', type: 'external_threat', yearsAgo: 0, campaignEra: true, description: 'Siege gripped the settlement not long ago and has passed into memory, and damaged walls, veteran unrest, defensive debt linger.', lastingEffects: ['damaged walls', 'veteran unrest', 'defensive debt'] };
    expect(first(place([event]))).toMatchObject({ lastingEffects: ['houses still under repair', 'veteran unrest', 'defensive debt'], description: 'Siege gripped the settlement not long ago and has passed into memory, and houses still under repair, veteran unrest, defensive debt linger.' });
    const walled = place([event], { institutions: [{ name: 'Town walls' }] });
    expect(first(walled)).toMatchObject({ lastingEffects: event.lastingEffects, description: event.description });
    const tokens = Object.values(STRESSOR_CATALOG).flatMap((/** @type {any} */ c) => c.residualEffects || []).map((t) => String(t).replace(/_/g, ' '));
    expect(tokens.filter((t) => /\b(?:walls?|defen[cs]es|temple|militia|guard|security|court|council|guild)\b/.test(t) && !RESIDUES.some(([words]) => words === t))).toEqual([]);
    for (const [words] of RESIDUES) expect(tokens, words).toContain(words);
  });
  test('the question is asked over what no maker can hide', () => {
    const asks = standsToday({ institutions: [{ name: 'Courthouse' }] });
    expect(asks('court')).toBe(true);
    expect(asks('archive')).toBe(false);
    expect(effectBeside('Some of the vigilante bands are still active', {}, () => true)).toBe('Some people here would still rather deal with a thief themselves');
  });
});

describe('the sentence of character', () => {
  test('claims no second congregation, no rules on magic and no precedents where the record has none', () => {
    const none = () => false; const h = { historicalEvents: [] };
    expect(characterBeside('There are more holy days here than an outsider can keep track of. Since the Pilgrimage two sides have claimed the same ones, and each keeps them as loudly as the other', h, none))
      .toBe('There are more holy days here than an outsider can keep track of. People will still tell you which of them were quarrelled over in the Pilgrimage');
    expect(characterBeside('The Heresy Trial split the faith here; its house of worship survived, but the congregation never came back together', h, none)).toBe('The Heresy Trial split the faith here for a time, and its house of worship came through it');
    expect(characterBeside('The Heresy Trial split the faith here; its house of worship survived, but the congregation never came back together', h, () => true)).toMatch(/never came back together$/);
    expect(characterBeside('Ask about the rules on magic here and you will get a long answer, most of it about the Wild Magic', h, none)).toBe('Ask about magic here and you will get a long answer, most of it about the Wild Magic');
    expect(characterBeside('Records here are kept carefully and disputes settled by precedent, after some bad experience of doing without', h, none)).toBe('People here like to settle a quarrel the way the last one was settled');
    expect(characterBeside('Outsiders see a busy market here. The people who live in the place know a good deal more about it', h, none)).toMatch(/^Outsiders see one side of this place\./);
  });
});

describe('an event told at its own moment', () => {
  const tellings = (/** @type {string} */ type) => [/** @type {any} */ (HISTORICAL_EVENTS_DATA.find((e) => e.type === type)).description, .../** @type {any} */ (HISTORY_DESC_VARIANTS)[type]];
  test('the Occupation is the occupation, in every telling', () => {
    for (const line of [...tellings('occupation_legacy'), 'The last occupiers left, and when the new occupation came the people who had helped them still lived beside the people who had fought them']) {
      expect(eventAtItsMoment(line, { yearsAgo: 28 }), line).toMatch(/held (?:it|by an outside power|the settlement)/);
      expect(eventAtItsMoment(line, { yearsAgo: 28 }), line).not.toMatch(/^Years after|\bleft\b|\bended\b/);
    }
  });
  test('the Siege, the Migration and the Arcane Incident have theirs', () => {
    for (const line of tellings('external_threat')) expect(eventAtItsMoment(line, { yearsAgo: 40 }), line).toMatch(/^An enemy laid siege to the settlement/);
    for (const line of tellings('population_friction')) expect(eventAtItsMoment(line, { yearsAgo: 40 }), line).toMatch(/arrived in numbers|settled here|came to live here/);
    for (const line of tellings('magical_controversy')) expect(eventAtItsMoment(line, { yearsAgo: 40 }), line).toMatch(/spell cast here did harm/);
  });
  test('a siege that has its own ending keeps the news before it', () => {
    const line = 'News of approaching danger set people arguing about what to do. The siege came, and the walls held';
    expect(eventAtItsMoment(line, { yearsAgo: 40 })).toBe(line);
  });
  test('each row of the table is reached by a line a birth writes, and its slots are kept', () => {
    const lines = [...HISTORICAL_EVENTS_DATA.map((/** @type {any} */ e) => e.description), ...Object.values(HISTORY_DESC_VARIANTS).flat(), ...Object.keys(HISTORY_KIND_SAID_BEFORE), 'When the last occupiers left, they left behind a town of former collaborators and former resisters, and none of it was settled before the new occupation came', ...Object.values(HISTORY_DESC_SIBLINGS).flat().map((/** @type {any} */ t) => t.text)].map((l) => l.replace(/\{\w+\}/g, 'the salt tax').replace(/^The town has/, 'The village has'));
    for (const [re] of EVENTS_RETOLD) expect(lines.some((l) => re.test(l)), String(re)).toBe(true);
    expect(eventAtItsMoment('The village has been careful about its rulers since the season when one person took power by bribery and did as they pleased', {})).toBe('One person took power by bribery and did as they pleased, and the village has been careful about its rulers since');
  });
  test('a generation is counted only where one has passed', () => {
    const line = 'People speculated in salt and property until prices collapsed almost overnight. Many were ruined, and rich and poor stayed bitter for a generation';
    expect(eventAtItsMoment(line, { yearsAgo: 60 })).toBe(line);
    expect(eventAtItsMoment(line, { yearsAgo: 8 })).toMatch(/and rich and poor stayed bitter$/);
  });
  test('the page prints them for a settlement saved before, and a tension of today keeps its own words', () => {
    const town = place([{ name: 'The Occupation', type: 'political', templateType: 'occupation_legacy', yearsAgo: 28, description: 'Years after an occupation had ended, those who had collaborated and those who had resisted still lived as neighbours.' }]);
    expect(first(town).description).toBe('The settlement was held by an outside power, and some people here worked with it while others resisted.');
  });
  test('an event the editing page offers is told as the page would print it, its name the writer\'s own', () => {
    const offered = eventAsPrinted({ name: 'The Plague Years', yearsAgo: 28, description: 'The occupiers left, and the people who had helped them still had to live beside the people who had fought them', lastingEffects: ['There is still a security office here, with informants of its own'], plotHooks: ['One claimant has faked proof of a mandate'] }, place([]));
    expect(offered).toMatchObject({ name: 'The Plague Years', lastingEffects: ['Some people here still wonder who informed on whom'], plotHooks: ['One claimant faked proof of a mandate'] });
    expect(offered.description).toMatch(/^Occupiers held the settlement/);
  });
  test('its hook is past with it', () => {
    const hook = (/** @type {string} */ words, /** @type {number} */ yearsAgo) => collectPlotHooks(/** @type {never} */ (place([{ name: 'The Siege', type: 'political', yearsAgo, plotHooks: [words] }]))).map((/** @type {any} */ h) => h.text ?? h.hook).join('|');
    expect(hook('The threat has an agent already inside the settlement', 28)).toMatch(/The enemy had an agent inside the settlement, who was never found/);
    expect(hook('The threat has an agent already inside the settlement', 1)).toMatch(/already inside/);
  });
});
