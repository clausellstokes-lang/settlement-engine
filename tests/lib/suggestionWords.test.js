/**
 * THE WORDS BEHIND THE CODES (USAGE 2): on sixty settlements of every size and culture, every kind of suggested line is opened, and the code
 * its page would send is looked up in the list. A line of a table finds its words under its field; one the forge composed at the moment finds none.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { readyTexts } from '../../src/domain/editKit/ready/index.js';
import { cardPartAddress, itemMark, partKindOf } from '../../src/domain/editKit/partFields.js';
import { personAttributeOptions } from '../../src/domain/townEdit/personAttribute.js';
import { readyRumoursOf } from '../../src/domain/rumors/rumorWords.js';
import { addablePersonRoles } from '../../src/domain/townEdit/addPerson.js';
import { curly } from '../../src/domain/display/townText.js';
import { partCode } from '../../src/lib/usageReasons.js';
import { asCode, namesOf, suggestionCode } from '../../src/lib/suggestionTally.js';
import { suggestionWords } from '../../src/lib/suggestionWords.js';

const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const CULTURES = ['germanic', 'latin', 'celtic', 'slavic', 'norse', 'arabic', 'east_asian', 'mesoamerican', 'south_asian', 'steppe'];
const CRISES = [null, 'famine', null, 'plague_onset', 'under_siege', null, 'indebted', 'occupied', null, 'politically_fractured'];
const PERSON = [['temperament', 'temperament', 'temperament'], ['flaw', 'temperament', 'flaw'], ['goal_short', 'goal', 'short'], ['goal_long', 'goal', 'long'],
  ['secret', 'secret'], ['presentation', 'presentation'], ['hook', 'hook'], ['constraint', 'constraint']];

/** Every field with ready lines, one part of each kind. @param {any} s */
function opened(s) {
  const cards = (/** @type {string} */ kind, /** @type {any[]} */ list, /** @type {any[][]} */ ...fields) => (list || []).slice(0, 1).flatMap((c) => fields.map((f) => [cardPartAddress(kind, c), f]));
  const items = (/** @type {string} */ at, /** @type {any[]} */ list, /** @type {(x: any) => string} */ mark, /** @type {string} */ field) => (list || []).slice(0, 1).map((x) => [`item:${at}:${itemMark(mark(x))}`, [field]]);
  return [
    ...cards('event', s.history.historicalEvents, ['description'], ['plotHooks', 0], ['lastingEffects', 0]), ...cards('tension', s.history.currentTensions, ['description'], ['plotHooks', 0]),
    ...['reason', 'foundedBy', 'initialChallenge', 'overcoming', 'stressNote'].filter((f) => s.history.founding[f]).map((f) => ['part:history.founding', [f]]),
    ['part:history.character', ['historicalCharacter']], ['part:overview.arrival', ['arrivalScene']], ['part:overview.pressure', ['pressureSentence']],
    ...s.settlementReason.map((/** @type {any} */ _, /** @type {number} */ i) => ['part:overview.origin', ['settlementReason', i]]),
    ...cards('faction', s.powerStructure.factions, ['desc']), ['part:power.conflict', ['recentConflict']], ...cards('conflict', s.conflicts, ['issue'], ['plotHooks', 0]), ...cards('relationship', s.relationships, ['description']),
    ['part:defense.order', ['safetyDesc']], ['part:defense.guard', ['guardEffectivenessDesc']],
    ...items('economicState.incomeSources', s.economicState.incomeSources, (r) => r.source, 'desc'), ...items('economicState.safetyProfile.plotHooks', s.economicState.safetyProfile.plotHooks, (h) => h, 'line'),
    ...items('economicState.safetyProfile.crimeTypes', s.economicState.safetyProfile.crimeTypes, (c) => c.type, 'desc'), ...items('economicViability.plotHooks', s.economicViability.plotHooks, (h) => h.hook, 'hook'),
    ...items('powerStructure.factionRelationships', s.powerStructure.factionRelationships, (t) => `${t.pair[0]}|${t.pair[1]}`, 'narrative'),
  ];
}

/** @type {Map<string, { words: string, field: string }>} */
let known;
/** @type {Record<string, { shown: number, found: number, other: Record<string, number> }>} what each field showed, and how much of it is in the list */
const count = {};
/** @type {Array<[string, any]>} */
const hits = []; // each line found, and the settlement it was shown in
beforeAll(async () => {
  await loadGenerationLawPayloads();
  known = await suggestionWords();
  const note = (/** @type {string} */ field, /** @type {string} */ words, /** @type {any} */ s) => {
    const row = (count[field] ??= { shown: 0, found: 0, other: {} });
    const hit = known.get(suggestionCode(words, namesOf(s)));
    row.shown += 1;
    if (!hit) return;
    row.found += 1;
    if (hit.field !== field) row.other[hit.field] = (row.other[hit.field] || 0) + 1;
    hits.push([hit.words, s]);
  };
  for (let i = 0; i < 60; i += 1) {
    const crisis = CRISES[(i * 7 + Math.floor(i / 10)) % 10];
    const s = JSON.parse(JSON.stringify(generateSettlementPipeline({
      ...birthConfig({ settType: SIZES[i % 6], culture: CULTURES[(i + Math.floor(i / 10)) % 10], ...(crisis ? { selectedStresses: [crisis], selectedStressesRandom: false } : {}) }), _seatLawVersion: 3,
    }, null, { seed: `usage-words-${i}`, customContent: {} })));
    for (const [address, field] of opened(s)) {
      const { texts } = await readyTexts({ settlement: s, address, field });
      for (const t of texts) note(asCode(`${partCode(partKindOf(address))}_${field[0]}`), t.words, s);
    }
    for (const card of s.npcs.slice(0, 3)) {
      for (const [key, attribute, part] of PERSON) {
        const listed = personAttributeOptions(s, card.id, attribute, part ? { part } : {});
        const options = listed.ok ? listed.options : [];
        for (const at of [...new Set([0, 1, 2, 3, 4].map((n) => Math.floor((n * options.length) / 5)))].filter((n) => n < options.length)) note(`npc_${key}`, curly(attribute === 'presentation' ? listed.rows[at].behaviour : options[at]), s);
      }
    }
    for (const r of readyRumoursOf(s).slice(0, 5)) note('rumour_words', curly(r.words), s);
    for (const role of addablePersonRoles().slice(i, i + 5)) note('npc_role', role.replace(/^the /, ''), s);
  }
}, 240000);

/** The kinds a line of which the forge composes at the moment (out of sentences, or with a good, a quarrel or a role named in it), and the least share of them a table holds. */
const COMPOSED = {
  arrival_arrival_scene: 0, // the scene is put together of five parts
  character_historical_character: 0.4, // it tells of this settlement's own events
  event_description: 0.4, // its season, its ground and its wares are filled in
  power_desc: 0.5, // where the power stands today follows the line
  tie_description: 0.5, // a person named a second time is named by office
  pressure_pressure_sentence: 0.6, defense_hook_line: 0.6, npc_constraint: 0.6, power_tie_narrative: 0.7, // the forge's own beside the tables'
  founding_founded_by: 0.95, // the forge's own founders stand beside the tables': the wording pass of 2026-12-25 deals them by their new words, and 14 of the 60 settlements hold one (6 before)
  npc_goal_short: 0.75, npc_goal_long: 0.75, // a quarrel's ground, a good or a second house named in them
  founding_initial_challenge: 0.75, founding_overcoming: 0.75, order_safety_desc: 0.75, guard_guard_effectiveness_desc: 0.75,
};

describe('sixty settlements, every kind of suggested line', () => {
  test('a line of a table finds its words, a composed one is of a kind named above', () => {
    const rows = Object.entries(count);
    expect(rows.length).toBeGreaterThan(30);
    for (const [field, { shown, found }] of rows) expect([field, found / shown >= (/** @type {Record<string, number>} */ (COMPOSED)[field] ?? 0.96)]).toEqual([field, true]);
    const [found, shown] = rows.reduce(([a, b], [, r]) => [a + r.found, b + r.shown], [0, 0]);
    expect(shown).toBeGreaterThan(10000);
    expect(found / shown).toBeGreaterThan(0.87);
  });
  test('it is filed under the field its page sends', () => {
    // a trouble's hook that a past event of its kind has too is filed once, and so is a pressing line that is a tie's own two sentences (R2 PERSONS, class 8)
    expect(Object.entries(count).flatMap(([field, r]) => Object.keys(r.other).map((other) => [field, other]))).toEqual([['tension_plot_hooks', 'event_plot_hooks'], ['pressure_pressure_sentence', 'tie_description']]);
    expect(Object.keys(count).filter((field) => !(/** @type {any} */ (COMPOSED)[field] === 0) && ![...known.values()].some((k) => k.field === field))).toEqual([]);
  });
  test("a code's words name nobody and no place of a settlement", () => {
    expect(hits.length).toBeGreaterThan(10000);
    const named = hits.filter(([words, s]) => [s.name, ...s.npcs.map((/** @type {any} */ p) => p.name)].some((name) => name && curly(words).includes(curly(name))));
    expect(named.map(([words]) => words)).toEqual([]);
  });
  test('every code is one an event takes', () => {
    expect([...known.keys()].filter((code) => !/^[a-z0-9]{11}$/.test(code))).toEqual([]);
    expect([...known.values()].filter((k) => !k.words || !/^[a-z_]+$/.test(k.field))).toEqual([]);
  });
});
