/**
 * THE READY TEXTS (QUILLS 2, R114): for every kind, on a dozen settlements of every size: five for each field, all different, none printed
 * already, each passing its kind's own check, none longer than a field may hold; the same call twice answers the same; the settlement is
 * read and never changed.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { readyTexts } from '../../../src/domain/editKit/ready/index.js';
import { bare, handfulOf, printedIn, speltSo } from '../../../src/domain/editKit/ready/handful.js';
import { kindOfPower, ready as readyOfAPower } from '../../../src/domain/editKit/ready/power.js';
import { cardPartAddress } from '../../../src/domain/editKit/partFields.js';
import { fnv1a32 } from '../../../src/kernel/proseHash.js';
import { HISTORICAL_EVENTS_DATA, EVENT_TYPE_NAMES } from '../../../src/data/historyData.js';
import { TIMELINE_CATEGORY_TYPES } from '../../../src/generators/history/historyPolicyData.js';
import { SMALL_PLACE_TIER_LINES } from '../../../src/generators/narrativeGenerator.js';
import { BASE_ISSUES, STRESS_ISSUES } from '../../../src/generators/power/conflictIssues.js';
import { POWER_DESCRIPTION_LINES } from '../../../src/data/powerDescriptionLines.js';
import { EVENT_TELLING_LINES } from '../../../src/data/readyLines/eventTellings.js';
import { ORIGIN_SIZE_LINES } from '../../../src/data/readyLines/origin.js';
import { OTHER_POWER_LINES } from '../../../src/data/readyLines/powerOthers.js';
import { QUARREL_KINDS } from '../../../src/data/readyLines/quarrels.js';
import { curly } from '../../../src/domain/display/townText.js';
import { churchLineShown } from '../../../src/domain/display/churchLinesElsewhere.js'; // the place's line is offered in this culture's words, as the page prints it (2026-12-25, slips-place)
import { SMALL_PLACE_PRESSURES } from '../../../src/data/smallPlacePressures.js';
import { standingToday } from '../../../src/generators/power/rosterText.js';
import { recordBatteryFindings } from '../../../src/generators/recordBatteryFindings.js';
import { expectAbsentWithAnchor } from '../../helpers/anchoredNegatives.js';

const TOWNS = [
  ['thorp', 'germanic', null], ['thorp', 'norse', 'famine'], ['hamlet', 'celtic', null], ['hamlet', 'arabic', 'plague_onset'],
  ['village', 'slavic', null], ['village', 'latin', 'under_siege'], ['town', 'germanic', null], ['town', 'east_asian', 'indebted'],
  ['city', 'mesoamerican', 'occupied'], ['city', 'germanic', null], ['metropolis', 'south_asian', 'politically_fractured'], ['metropolis', 'steppe', null],
];
/** @type {any[]} */
let towns = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  towns = TOWNS.map(([settType, culture, crisis], i) => JSON.parse(JSON.stringify(generateSettlementPipeline({
    ...birthConfig({ settType, culture, ...(crisis ? { selectedStresses: [crisis], selectedStressesRandom: false } : {}) }), _seatLawVersion: 3,
  }, null, { seed: `ready-${i}-${settType}`, customContent: {} }))));
}, 60000);

const mark = (words) => (fnv1a32(words) >>> 0).toString(16).padStart(8, '0');
const cards = (kind, list, n = 2) => (list || []).slice(0, n).map((c) => [cardPartAddress(kind, c), c]);
const same = (address, field, check) => (s) => [[address, field, null, check]].map((x) => [...x, s]);
const issues = [...BASE_ISSUES, ...Object.values(STRESS_ISSUES).flat(), ...Object.values(QUARREL_KINDS).flatMap((kind) => kind.lines)];
const template = (type) => HISTORICAL_EVENTS_DATA.find((t) => t.type === type);
/** A stored line as a ready text prints it, and every line of some tables so printed. */
const shown = (line) => curly(speltSo(line));
const linesOf = (...tables) => tables.flatMap((table) => Object.values(table).flat()).map((line) => shown(line.text ?? line));
/** Every kind a timeline tells, of whatever category: the owner's word of 2026-12-22, about 13:58 UTC, "drawn from all available pools". */
const EVENT_KINDS = [...new Set(Object.values(TIMELINE_CATEGORY_TYPES).flat())];

/** Each kind: the parts of a settlement it is asked of, [address, field, the thing itself, its own check of one answer]. */
const KINDS = {
  'a past event': (s) => cards('event', s.history.historicalEvents, 3).map(([a, e]) => [a, ['description'], e, (r) => {
    const name = r.lay.find((l) => l.field[0] === 'name').words;
    expect(r.lead).toBe(name);
    if (name === shown(e.name) && linesOf(EVENT_TELLING_LINES).includes(r.lay[1].words)) return expect(r.lay).toHaveLength(2); // the same event told another way
    const type = EVENT_KINDS.find((t) => shown(template(t)?.name || EVENT_TYPE_NAMES[t]) === name);
    expect([template(type).severity || 'major'].flat()).toContain(e.severity);
    const told = s.history.historicalEvents.map((x) => shown(x.name));
    expect(told).toContain(shown(e.name));
    if (name !== shown(e.name)) expect(told).not.toContain(name); // anchored: the same list is found to hold the event's own name, one line above
    expect(r.lay.filter((l) => l.field[0] === 'lastingEffects')).toHaveLength(e.lastingEffects.length);
    expect(r.lay.filter((l) => l.field[0] === 'plotHooks')).toHaveLength(e.plotHooks.length);
  }]),
  "an event's hook": (s) => cards('event', s.history.historicalEvents.filter((e) => e.plotHooks.length)).map(([a, e]) => [a, ['plotHooks', 0], e]),
  'a tension': (s) => cards('tension', s.history.currentTensions).map(([a, t]) => [a, ['description'], t]),
  "a tension's hook": (s) => cards('tension', s.history.currentTensions).map(([a, t]) => [a, ['plotHooks', 0], t]),
  'the founding': (s) => ['reason', 'foundedBy', 'initialChallenge', 'overcoming', 'stressNote'].filter((f) => s.history.founding[f]).map((f) => ['part:history.founding', [f], null]),
  'the line at the head': same('part:history.character', ['historicalCharacter']),
  'the arrival scene': same('part:overview.arrival', ['arrivalScene']),
  'the origin': (s) => s.settlementReason.map((_, i) => ['part:overview.origin', ['settlementReason', i], null, (r) => {
    if (i === 1) expect([...SMALL_PLACE_TIER_LINES.map(shown), ...linesOf(ORIGIN_SIZE_LINES)]).toContain(r.words);
    else expect(r.words.split(/[.;:,]/)[0].length).toBeGreaterThan(8);
  }]),
  // a quiet village with no quarrel may be told no such line (2026-12-25, the lanes joined): the page prints none there, and nothing is offered (below)
  'the pressure line': (s) => (s.pressureSentence ? same('part:overview.pressure', ['pressureSentence'])(s) : []),
  'a power': (s) => cards('faction', s.powerStructure.factions, 9).map(([a, f]) => [a, ['desc'], f, (r) => {
    const place = standingToday(s.powerStructure, s.institutions, f.faction, s.npcs);
    const kind = kindOfPower(f, s.tier);
    expect((kind ? POWER_DESCRIPTION_LINES[kind].map(shown) : linesOf(OTHER_POWER_LINES)).some((l) => r.words === (place ? `${l} ${shown(churchLineShown(place, s))}` : l))).toBe(true);
    expect(f.desc.endsWith(place)).toBe(true);
  }]),
  'the recent conflict': same('part:power.conflict', ['recentConflict']),
  'a quarrel': (s) => cards('conflict', s.conflicts).map(([a, c]) => [a, ['issue'], c, (r) => {
    const [issue, stakes, hook] = r.lay.map((l) => l.words);
    const row = issues.find((x) => shown(x.issue) === issue);
    expect(shown(row.stakes)).toBe(stakes);
    if (row.hooks?.length) expect(hook).toBeTruthy();
    expect(shown(r.choice.take)).toBe(issue); // a pick is the conflict itself, chosen so (R121)
  }]),
  "a quarrel's hook": (s) => cards('conflict', s.conflicts).map(([a, c]) => [a, ['plotHooks', 0], c]),
  'a tie': (s) => cards('relationship', s.relationships, 3).map(([a, t]) => [a, ['description'], t, (r) => {
    expect(r.lay.map((l) => l.field[0])).toEqual(['description', 'tension'].filter((k) => t[k]));
  }]),
  'public order': same('part:defense.order', ['safetyDesc']),
  'the guard': same('part:defense.guard', ['guardEffectivenessDesc']),
  'an income source': (s) => s.economicState.incomeSources.map((r) => [`item:economicState.incomeSources:${mark(r.source)}`, ['desc'], r]),
  "Defence's hook": (s) => s.economicState.safetyProfile.plotHooks.map((h) => [`item:economicState.safetyProfile.plotHooks:${mark(h)}`, ['line'], h]),
  'a pattern of crime': (s) => s.economicState.safetyProfile.crimeTypes.map((c) => [`item:economicState.safetyProfile.crimeTypes:${mark(c.type)}`, ['desc'], c]),
  "the outlook's hook": (s) => s.economicViability.plotHooks.map((h) => [`item:economicViability.plotHooks:${mark(h.hook)}`, ['hook'], h]),
  'a tie between two powers': (s) => s.powerStructure.factionRelationships.map((t) => [`item:powerStructure.factionRelationships:${mark(`${t.pair[0]}|${t.pair[1]}`)}`, ['narrative'], t]),
};
/** The one tie with fewer than five: a form of rule and the power that holds it, where the seat is empty (the forge's own few lines are the only true ones). */
const FEWER = ({ type } = {}) => type === 'subordinate';

describe('each kind, on twelve settlements of every size', () => {
  test('where no pressure line stands none is offered', async () => {
    const none = towns.filter((s) => !s.pressureSentence);
    expect(none.length).toBeGreaterThan(0);
    for (const s of none) expect(await readyTexts({ settlement: s, address: 'part:overview.pressure', field: ['pressureSentence'] })).toEqual({ texts: [], more: false });
  });
  test.each(Object.keys(KINDS))('%s', async (kind) => {
    let answers = 0;
    for (const s of towns) {
      const was = JSON.stringify(s);
      const printed = printedIn(s);
      const known = new Set(recordBatteryFindings(s).map((f) => JSON.stringify(f)));
      for (const [address, field, thing, check] of KINDS[kind](s)) {
        const first = await readyTexts({ settlement: s, address, field });
        const next = await readyTexts({ settlement: s, address, field, turn: 1 });
        expect(await readyTexts({ settlement: s, address, field })).toEqual(first);
        if (kind === 'a tie between two powers' && FEWER(thing)) expect(first.texts.length).toBeLessThanOrEqual(5);
        else expect([s.name, address, first.texts.length]).toEqual([s.name, address, 5]);
        expect(first.more).toBe(next.texts.length > 0);
        const all = [...first.texts, ...next.texts];
        answers += all.length;
        expect(new Set(all.map((r) => bare(r.words))).size).toBe(all.length);
        for (const r of all) {
          expect(printed.has(r.words)).toBe(false);
          expect(r.lay.some((l) => l.words && String(l.field) === String(field) && r.words.includes(l.words))).toBe(true);
          for (const l of r.lay) expect(l.words.length).toBeLessThanOrEqual(4000);
          expect(r.words).not.toMatch(/[{}]|undefined|\bnull\b/); // anchored: the same words are found to hold a laid line's words above
          check?.(r);
        }
        if (all.length) expect(recordBatteryFindings({ ...s, picked: all[0].lay.map((l) => l.words) }).filter((f) => !known.has(JSON.stringify(f)))).toEqual([]);
      }
      expect(JSON.stringify(s)).toBe(was);
    }
    expect(answers).toBeGreaterThan(0);
  }, 60000);
});

test('an old hook told by another voice is no other hook', async () => {
  const tale = (line) => line.replace(/^.*?: (?=[a-z])/, '').toLowerCase();
  let asked = 0;
  for (const s of towns) for (const e of s.history.historicalEvents.filter((x) => x.plotHooks.length)) {
    const { texts } = await readyTexts({ settlement: s, address: cardPartAddress('event', e), field: ['plotHooks', 0] });
    const tales = [...e.plotHooks, ...texts.map((r) => r.words)].map(tale);
    expect(new Set(tales).size).toBe(tales.length);
    asked += texts.length;
  }
  expect(asked).toBeGreaterThan(0);
}, 60000);

test('an address with no ready texts, or one the settlement does not hold, answers an empty list', async () => {
  const none = { texts: [], more: false };
  const s = towns[8];
  for (const address of ['item:economicViability.plotHooks:00000000', 'item:powerStructure.factionRelationships:00000000', 'item:economicState.safetyProfile.crimeTypes:00000000',
    'card:event:nobody', 'card:event:', 'card:tension:nobody', 'card:faction:nobody', 'card:conflict:nobody', 'card:relationship:nobody', 'item:economicState.incomeSources:00000000', 'part:nowhere', '', null]) {
    expect(await readyTexts({ settlement: s, address, field: ['description'] })).toEqual(none);
  }
  expect(await readyTexts({ settlement: null, address: 'part:overview.arrival', field: ['arrivalScene'] })).toEqual(none);
  for (const address of ['part:history.founding', 'part:history.character', 'part:overview.pressure', 'part:defense.order', 'part:power.conflict']) {
    expect((await readyTexts({ settlement: { tier: 'town', name: 'X' }, address, field: ['x'] })).more).toBe(false);
  }
});

test('the fifty-four lines: six for each of the nine kinds, no two alike, no figure, true at any size', () => {
  const kinds = Object.values(POWER_DESCRIPTION_LINES);
  expect(kinds.map((k) => k.length)).toEqual(Array(9).fill(6));
  const lines = kinds.flat();
  expect(new Set(lines).size).toBe(54);
  expect(lines.filter((l) => /\d|\b(?:town|city|village|hamlet|street|market|council|guild|temple|church|garrison|watch|walls?)\b/i.test(l))).toEqual([]);
  expect(SMALL_PLACE_PRESSURES).toHaveLength(7);
});

test('a ruined house holds nothing: what is ready is read off the houses that stand', async () => {
  const s = structuredClone(towns[9]);
  const asked = { settlement: s, address: 'part:defense.guard', field: ['guardEffectivenessDesc'] };
  expect((await readyTexts(asked)).texts.length).toBeGreaterThan(0);
  for (const house of s.institutions) if (/garrison|watch|barracks|militia|citadel|court|prison|merc/i.test(house.name)) house.status = 'ruined';
  expect((await readyTexts(asked)).texts.filter((r) => /garrison|city watch/.test(r.words))).toEqual([]);
});

test('five that differ: where the first five by the settlement\'s order repeat a sentence and later ones do not, the five share none', () => {
  const s = { ...towns[4] };
  const own = ['Larks rise over barley.', 'Smoke leans east.', 'Geese cross low.', 'Rain stands in ruts.', 'Mist holds until noon.', 'Boys race hoops.'];
  const shared = ['Bracken', 'Heather', 'Clover', 'Thistle', 'Nettle', 'Sorrel', 'Yarrow', 'Tansy', 'Burdock', 'Foxglove'].map((plant) => `Old carts creak past. ${plant} grows beside every gate.`);
  const rows = [...shared, ...own.map((line, i) => `${line} ${['Dogs', 'Cats', 'Hens', 'Goats', 'Ducks', 'Mules'][i]} doze nearby.`)].map((words) => ({ lay: [{ field: ['words'], words }], words }));
  for (let i = 0; i < 6; i += 1) {
    const five = handfulOf({ settlement: s, address: `part:trial.${i}`, field: ['words'] }, rows, 0).texts.map((r) => r.words);
    const sentences = five.flatMap((words) => words.split(/(?<=\.)\s/));
    expect([five.length, sentences.length, new Set(sentences).size]).toEqual([5, 10, 10]);
  }
});

test('a ready line for a power keeps the sentences on the clergy where the only one of them is a person', () => {
  const factions = [['Merchants', 40], ['Religion', 20], ['Military', 18]].map(([faction, power], i) => ({ faction, power, powerLabel: 'Significant', isGoverning: i === 0, category: ['economy', 'religious', 'military'][i], desc: '' }));
  const settlement = { tier: 'village', config: { _seatLawVersion: 3 }, institutions: [{ name: 'Citizen militia', category: 'Defense' }], npcs: [{ name: 'Ana', role: 'the priest' }], powerStructure: { seat: { way: 'office' }, factions } };
  const said = (s) => readyOfAPower({ settlement: s, houses: s.institutions, address: cardPartAddress('faction', factions[2]), field: ['desc'] });
  const words = JSON.stringify(said(settlement));
  expect(words).toMatch(/the clergy with minds/);
  expect(JSON.stringify(said({ ...settlement, npcs: [] }))).not.toMatch(/the clergy with minds/);
});
