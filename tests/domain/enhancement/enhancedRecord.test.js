/**
 * tests/domain/enhancement/enhancedRecord.test.js: an enhancement on the living settlement. The settlement is one of the site's own examples, and every
 * text of it that a maker can write by hand has a new one.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { makerTexts } from '../../../src/domain/editKit/enhancedWords.js';
import { editsOverEnhanced, enhancedRecord, enhancedTextAt, enhancementFollows, keptEnhancement, plainAgain, withPeopleTold } from '../../../src/domain/enhancement/enhancedRecord.js';
import { writtenFor } from '../../../src/domain/display/writtenWords.js';
import { applyNpcRenameToSettlement } from '../../../src/domain/factionRename.js';
import { renameTownInRecord } from '../../../src/domain/townRename.js';

const RECORD = JSON.parse(readFileSync(new URL('../../../src/data/samples/mossgate.record.json', import.meta.url), 'utf8'));
const copy = () => structuredClone(RECORD);
const TEXTS = makerTexts(RECORD, []);
const WORDS = TEXTS.map((t, i) => ({ part: t.part, field: t.field, was: t.was, text: `New ${i}. ${t.was}` }));
const KEPT = keptEnhancement({ id: 'e1', made_at: '2026-12-26T09:00:00Z', choice: 'fine', words: WORDS, over: [], credits: 12 });
const NOTES = { thesis: 'The account.', dmCompass: { twist: 'A turn.' }, name: 'An older name', publicProse: { x: 1 } };
const goalOf = (record, i = 0) => record.npcs[i].goal.short;

describe('the settlement of today with the texts of its enhancement', () => {
  it('has every text in its place, the account and the notes, and nothing else of an earlier day', () => {
    const out = enhancedRecord(RECORD, KEPT, NOTES);
    expect(TEXTS.length).toBeGreaterThan(30);
    expect(goalOf(out)).toBe(`New ${WORDS.findIndex((w) => w.part === `card:npc:${RECORD.npcs[0].id}` && w.field.join() === 'goal,short')}. ${goalOf(RECORD)}`);
    expect([out.thesis, out.dmCompass, out.name, out.publicProse]).toEqual(['The account.', { twist: 'A turn.' }, RECORD.name, undefined]);
    expect(plainAgain(RECORD, KEPT)).toBe(0);
    expect(RECORD).toEqual(copy());
  });
  it('says the plain words where the facts have changed, takes in what is new, and has its text again once the change is taken back', () => {
    const now = copy();
    now.npcs[0].goal.short = 'Leave the town for good.';
    now.population = 9;
    const out = enhancedRecord(now, KEPT, NOTES);
    expect([goalOf(out), out.population, plainAgain(now, KEPT)]).toEqual(['Leave the town for good.', 9, 1]);
    expect(enhancedTextAt(now, KEPT, `card:npc:${now.npcs[0].id}`, ['goal', 'short'])).toBe(null);
    expect(enhancedTextAt(now, KEPT, `card:npc:${now.npcs[1].id}`, ['goal', 'short'])).toContain('New ');
    expect(goalOf(enhancedRecord(copy(), KEPT, NOTES))).toContain('New ');
  });
  it('a card that has gone takes its texts with it', () => {
    const now = copy();
    const [gone] = now.npcs.splice(0, 1);
    const lost = WORDS.filter((w) => w.part === `card:npc:${gone.id}`).length;
    expect(lost).toBeGreaterThan(0);
    expect(plainAgain(now, KEPT)).toBe(lost);
    expect(enhancedRecord(now, KEPT, NOTES).npcs).toHaveLength(RECORD.npcs.length - 1);
  });
});

it('a person\'s lines hang beside their own words for the page that changes them', () => {
  const told = withPeopleTold(RECORD, KEPT);
  expect(goalOf(told)).toBe(goalOf(RECORD));
  expect(writtenFor(told.npcs[0].goal, 'short')).toContain('New ');
  expect(withPeopleTold(RECORD, null)).toBe(RECORD);
});

describe('a new name', () => {
  it('of a person is in every text that says it, and no text goes back to plain words', () => {
    const now = copy();
    const old = now.npcs[0].name;
    expect(applyNpcRenameToSettlement(now, old, 'Odile Marrow', now, now.npcs[0].id).changed).toBe(true);
    const moved = enhancementFollows(KEPT, RECORD, now);
    const said = WORDS.filter((w) => w.was.includes(old));
    expect(plainAgain(now, moved)).toBe(0);
    for (const w of moved.words) expect(w.text).not.toContain(old); // anchored: the texts that said it are counted beneath
    expect(moved.words.filter((w) => w.text.includes('Odile Marrow'))).toHaveLength(said.length);
    // and back
    expect(enhancementFollows(moved, now, RECORD)).toEqual(KEPT);
  });
  it('of the settlement follows too', () => {
    const now = copy();
    const renamed = renameTownInRecord(now, RECORD.name, 'Highmoor');
    const after = renamed?.settlement ?? renamed?.record ?? (now.name === 'Highmoor' ? now : renamed);
    expect(after.name).toBe('Highmoor');
    expect(plainAgain(after, enhancementFollows(KEPT, RECORD, after))).toBe(0);
  });
  it('that moved nothing gives the same enhancement', () => {
    expect(enhancementFollows(KEPT, RECORD, copy())).toBe(KEPT);
  });
});

describe('the maker\'s own words', () => {
  const [first, second] = WORDS;
  const old = { part: first.part, field: first.field, html: 'Mine from before' };
  it('from before are not laid over the text written from them; those written since are', () => {
    const kept = { ...KEPT, over: [{ html: 'Mine from before', field: first.field, part: first.part }] };
    const since = { part: second.part, field: second.field, html: 'Mine since' };
    expect(editsOverEnhanced([old, since], kept)).toEqual([since]);
    expect(editsOverEnhanced([{ ...old, html: 'Mine, changed since' }], kept)).toHaveLength(1);
    expect(editsOverEnhanced([old], KEPT)).toEqual([old]);
    expect(editsOverEnhanced([old], null)).toEqual([old]);
  });
});

it('an answer without its texts keeps none', () => {
  for (const given of [null, undefined, {}, { id: 'x' }, { words: [] }]) expect(keptEnhancement(given)).toBe(null);
});
