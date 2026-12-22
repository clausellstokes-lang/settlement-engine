/**
 * tests/domain/editKit/readyLines.test.js: THE HOUSE'S OWN READY LINES (`src/data/readyLines/`), the part of the law of a line a machine can
 * read (the owner, 2026-12-22, about 16:00 UTC: "individual editable places should have their own corresponding selection of 5 ready texts").
 * What a field is offered on a settlement is `readyTexts.test.js`'s.
 */
import { describe, expect, it } from 'vitest';
import { HISTORICAL_EVENTS_DATA } from '../../../src/data/historyData.js';
import { HANDLER_TIE_ARCHETYPES, STRESS_ECONOMIC_EFFECTS } from '../../../src/data/npcData.js';
import { BASE_ISSUES, STRESS_ISSUES } from '../../../src/generators/power/conflictIssues.js';
import { CRISIS_KIND_WORDS, TERRAIN_WORDS, TIER_WORDS, parseAtom } from '../../../src/domain/facts/factVocabulary.js';

/** Every table of the folder by its name, and every line in it with the place it stands in and the row that declares it. */
const TABLES = Object.assign({}, ...Object.values(import.meta.glob('../../../src/data/readyLines/*.js', { eager: true })));
const LINES = Object.entries(TABLES).filter(([, table]) => typeof table === 'object').flatMap(function walk([place, value, row]) {
  if (typeof value === 'string') return [{ place, text: value, row }];
  if (Array.isArray(value)) return value.flatMap((item) => walk([place, item, item && typeof item === 'object' ? item : row]));
  if (typeof value.text === 'string') return [{ place, text: value.text, row: value }];
  return Object.entries(value).filter(([key]) => key !== 'needs' && key !== 'excludes').flatMap(([key, item]) => walk([`${place}.${key}`, item, row]));
});
const bare = (text) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const AMERICAN = /\b(?:colors?|gray|honors?|harbors?|labors?|laborers?|neighbors?|neighborhood|favors?|favorites?|rumors?|centers?|theaters?|travelers?|quarreled|plows?|judgment|armor|armory|defense|gotten|skeptics?|jewelry|canceled|counselors?)\b/i;

describe('the house\'s own ready lines', () => {
  it('are plain: no sign beyond the keyboard\'s, no dash, no figure, British spelling, and none is long', () => {
    expect(LINES.length).toBeGreaterThan(3000);
    const faults = LINES.filter(({ text }) => /[^\x20-\x7e]|--|\s-\s|\d/.test(text) || AMERICAN.test(text) || text.split(/\s+/).length > 42);
    expect(faults.map(({ place, text }) => `${place}: ${text}`)).toEqual([]);
  });

  it('declare what they need in the settlement\'s own words of fact', () => {
    const atoms = new Set(LINES.flatMap(({ row }) => [...(row?.needs || []), ...(row?.excludes || [])]));
    expect(atoms.size).toBeGreaterThan(5);
    expect([...atoms].filter((atom) => !parseAtom(atom))).toEqual([]);
  });

  it('stand once each, but for the four that are true of a new faith and of a breakaway one', () => {
    const seen = new Map();
    const twice = LINES.filter(({ place, text }) => {
      if (/\.(?:stakes|issues)$/.test(place)) return false; // what a conflict is over: words a name of another conflict may share
      const at = seen.get(bare(text));
      seen.set(bare(text), at ?? place);
      return at !== undefined;
    });
    expect(twice.map(({ place }) => place)).toEqual(Array(4).fill('OTHER_POWER_LINES.breakaway'));
  });

  it('answer to names the engine has: its events, its crises, its lands, its sizes, its ties, its conflicts', () => {
    const events = HISTORICAL_EVENTS_DATA.map((template) => template.type).sort();
    for (const name of ['TENSION_LINES', 'TENSION_HOOK_LINES']) expect([name, Object.keys(TABLES[name]).sort()]).toEqual([name, events]);
    for (const name of ['EVENT_EFFECT_LINES', 'EVENT_HOOK_LINES']) expect([name, Object.keys(TABLES[name]).sort()]).toEqual([name, ['any', ...events].sort()]);
    expect(Object.keys(TABLES.EVENT_TELLING_LINES).filter((key) => !events.includes(key))).toEqual([]);
    for (const name of ['FOUNDING_NOTE_LINES', 'PRESSURE_LINES', 'RECENT_CONFLICT_LINES']) {
      expect([name, Object.keys(TABLES[name]).filter((key) => ![...CRISIS_KIND_WORDS, 'departures', 'any'].includes(key))]).toEqual([name, []]);
      expect([name, CRISIS_KIND_WORDS.filter((key) => !Object.hasOwn(TABLES[name], key))]).toEqual([name, []]);
    }
    expect(Object.keys(TABLES.ORIGIN_LAND_LINES).sort()).toEqual([...TERRAIN_WORDS].sort());
    expect(Object.keys(TABLES.FOUNDED_BY_LINES).sort()).toEqual(['any', ...TIER_WORDS].sort());
    expect(Object.keys(TABLES.TIE_LINES).filter((key) => !STRESS_ECONOMIC_EFFECTS[key] && !HANDLER_TIE_ARCHETYPES[key])).toEqual([]);
    const issues = [...BASE_ISSUES, ...Object.values(STRESS_ISSUES).flat()].map((issue) => issue.issue);
    expect(issues.filter((issue) => !TABLES.quarrelKindOf(issue))).toEqual([]);
  });
});
