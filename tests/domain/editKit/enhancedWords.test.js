/**
 * tests/domain/editKit/enhancedWords.test.js: which texts an enhancement writes anew, and how they are laid back. The settlement is the one that holds every
 * text of the one table (tests/security/newWordsBench.js names them), its persons with every line their page lets a maker write.
 */
import { describe, expect, it } from 'vitest';
import { makerTexts, takenOver, TEXT_PAGES, withEnhancedWords } from '../../../src/domain/editKit/enhancedWords.js';
import { PERSON_LINES } from '../../../src/domain/editKit/personLines.js';
import { PART_KINDS, partFields } from '../../../src/domain/editKit/partFields.js';
import { MAKERS_WORDS } from '../../../src/domain/display/makersWords.js';
import { ROWS, TOWN } from '../../security/newWordsBench.js';

const PERSON = { id: 'n1', name: 'Ana', role: 'Ferry warden', activeConstraint: 'HELD BY A DEBT', goal: { short: 'WISH NOW', long: 'WISH IN LIFE', intent: { short: { key: 'a' } } }, secret: { what: 'HID A LETTER', stakes: 'HER POST' },
  presentation: { impression: 'CURT AT FIRST', disposition: 'cautious' }, plotHooks: ['A BOAT IS MISSING', 'ANOTHER HOOK'] };
const RECORD = { ...TOWN, npcs: [PERSON, { id: 'n2', name: 'Bo', role: 'Toll keeper' }] };
const at = (o, path) => path.reduce((x, k) => x?.[k], o);
const ALL = makerTexts(RECORD, []);
const named = (part, field) => ALL.find((t) => t.part === part && t.field.join() === field.join());

describe('the texts of an enhancement', () => {
  it('are every text of the one table but its two names, and the six lines of a person', () => {
    for (const [k, r] of Object.entries(ROWS)) expect([k, named(r.part, r.field)?.words]).toEqual([k, k === 'issue' ? undefined : r.forged]);
    expect(ALL.filter((t) => t.part === 'card:npc:n1').map((t) => t.words)).toEqual(['WISH NOW', 'WISH IN LIFE', 'HID A LETTER', 'CURT AT FIRST', 'A BOAT IS MISSING', 'HELD BY A DEBT']);
    const table = Object.entries(PART_KINDS).filter(([kind]) => kind !== 'person').flatMap(([kind, k]) => {
      const parts = new Set(ALL.filter((t) => t.kind === kind).map((t) => t.part));
      return [...parts].flatMap((part) => partFields(RECORD, part)).filter((f) => f.field[0] !== { event: 'name', quarrel: 'issue' }[kind]).map((f) => `${k.heading} ${f.words}`);
    });
    expect(ALL.filter((t) => t.kind !== 'person')).toHaveLength(table.length);
    expect(ALL.some((t) => /The Fair|FORGED ISSUE/.test(t.words))).toBe(false);
  });
  it('stand each on one page, every kind of the table on one', () => {
    expect(TEXT_PAGES.flatMap((p) => p.kinds).sort()).toEqual(Object.keys(PART_KINDS).sort());
  });
  it('are read from the maker\'s words where they wrote some, and not at all where they took the text out or it cannot be read', () => {
    const edits = [{ part: ROWS.reason.part, field: ['reason'], html: '<p>Mine <b>own</b> &amp; plain</p>' }, { part: ROWS.arrival.part, field: ['arrivalScene'], html: '' }, { part: ROWS.guard.part, field: ['guardEffectivenessDesc'], html: 'a &nosuch; b' }];
    const texts = makerTexts(RECORD, edits);
    const of = (r) => texts.find((t) => t.part === r.part && t.field[0] === r.field[0]);
    expect(of(ROWS.reason)).toMatchObject({ was: 'FORGED FOUNDING REASON', words: 'Mine own & plain', own: true });
    expect([of(ROWS.arrival), of(ROWS.guard)]).toEqual([undefined, undefined]);
    expect(texts).toHaveLength(ALL.length - 2);
  });
  it('a card that two answer to is no text, and a settlement with nothing in it has none', () => {
    const twice = { ...RECORD, history: { ...TOWN.history, historicalEvents: [TOWN.history.historicalEvents[0], TOWN.history.historicalEvents[0]] } };
    expect(makerTexts(twice, []).some((t) => t.kind === 'event')).toBe(false);
    for (const none of [{}, null, { npcs: 'x', history: [] }]) expect(makerTexts(none, null)).toEqual([]);
  });
});

describe('laid back', () => {
  const texts = ALL.map((t, i) => ({ part: t.part, field: t.field, text: `NEW ${i} & <so>\nand on` }));
  const out = withEnhancedWords(RECORD, texts);
  const say = JSON.stringify(out);
  it('each stands in its place in plain words, in every home and twin, and none of the old ones is left but in the prose stamped at a save', () => {
    texts.forEach((_, i) => expect(say).toContain(`NEW ${i} & so\\nand on`));
    const { publicProse: _p, economicViability, ...rest } = out;
    for (const t of ALL) if (t.was !== 'FORGED DUES DESCRIPTION') expect(JSON.stringify([rest, economicViability.plotHooks]), t.was).not.toContain(t.was); // anchored: every new text is found in the same record above
    expect(out.powerStructure.conflicts[0].stakes).toBe(out.conflicts[0].stakes);
    expect(out.npcs[0]).toMatchObject({ secret: { stakes: 'HER POST' }, goal: { intent: { short: { key: 'a' } } }, presentation: { disposition: 'cautious' } });
    expect(out.npcs[0].plotHooks[1]).toBe('ANOTHER HOOK');
  });
  it('leaves the record handed in as it was, every other text as it is, and no list of its own words', () => {
    expect(makerTexts(RECORD, [])).toEqual(ALL);
    expect(MAKERS_WORDS in out).toBe(false);
    expect([out.name, out.institutions, out.npcs[1]]).toEqual([RECORD.name, RECORD.institutions, RECORD.npcs[1]]);
    expect(withEnhancedWords(RECORD, [])).toEqual(RECORD);
  });
  it('no card moves to another address, an event known by its whole value neither', () => {
    const nameless = { description: 'FORGED WORDS OF AN EVENT WITHOUT A NAME', yearsAgo: 4 };
    const record = { ...RECORD, history: { ...TOWN.history, historicalEvents: [nameless] } };
    const [event] = makerTexts(record, []).filter((t) => t.kind === 'event');
    const laid = withEnhancedWords(record, [{ part: event.part, field: event.field, text: 'New.' }]);
    expect(laid.history.historicalEvents[0].description).toBe('New.');
    expect(makerTexts(laid, []).find((t) => t.kind === 'event').part).toBe(event.part);
  });
  it('a person\'s line lands on that person alone, and nowhere where the person or the line is not there', () => {
    const one = withEnhancedWords(RECORD, [{ part: 'card:npc:n1', field: ['goal', 'short'], text: 'New wish.' }, { part: 'card:npc:n2', field: ['goal', 'short'], text: 'None.' }, { part: 'card:npc:n9', field: ['activeConstraint'], text: 'None.' }]);
    expect(one).toEqual({ ...RECORD, npcs: [{ ...PERSON, goal: { ...PERSON.goal, short: 'New wish.' } }, RECORD.npcs[1]] });
  });
  it('the entries taken over are those whose place has a new text, as they stand', () => {
    const edits = [{ part: ROWS.reason.part, field: ['reason'], html: 'a', ink: 'red' }, { part: ROWS.arrival.part, field: ['arrivalScene'], html: 'b' }, 'no entry', { part: ROWS.origin.part, field: ['settlementReason', 1], html: 'c' }];
    expect(takenOver(edits, [{ part: ROWS.reason.part, field: ['reason'] }, { part: ROWS.origin.part, field: ['settlementReason', '1'] }])).toEqual([edits[0], edits[3]]);
    expect(takenOver(null, [])).toEqual([]);
  });
});

it('every line of a person that is read is one a person\'s card holds', () => {
  for (const { field, lead } of PERSON_LINES) expect([lead, typeof at(PERSON, field)]).toEqual([lead, 'string']);
});
