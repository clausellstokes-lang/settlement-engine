/**
 * WHAT FOLLOWS FROM A CHANGE OF THE PEOPLE, TRUE TO THE LETTER (WHAT CHANGES; the owner's words of 2026-12-25: "every add or edit page should have that what
 * changes column ... noting that adding then introduces things like new ties for NPCs").
 *
 * HELD, over sixty-six settlements of the six sizes, a third under a crisis and some occupied: for an NPC added, edited and deleted, a tie and a conflict given another kind or deleted, a backing, an institution and
 * a crisis added and removed, and another size, the lines of
 * the column (townPages/followsTold.js) are exactly the differences the stored record then shows, none missing and none that does not happen, worked out
 * by a reader that shares none of the column's code (tests/helpers/whatChangesRead.js). A change taken back gives the record as it was, and tells nothing.
 */
import { describe, expect, test } from 'vitest';
import { applyTownChange } from '../../src/domain/townEdit/door.js';
import { composeCrisisPage } from '../../src/domain/crisis/crisisPage.js';
import { seatCandidatesOf } from '../../src/domain/dossier/seatHolder.js';
import { rulersTold } from '../../src/components/townPages/heldNames.js';
import { followsTold, saidOnce } from '../../src/components/townPages/followsTold.js';
import { toldWhole } from '../../src/components/townPages/toldWhole.js';
import { summary } from '../../src/components/townPages/changeSummary.js';
import { changesOf, movedAsTold, movedBetween, SIZES, townsOf } from '../helpers/whatChangesRead.js';

const TOWNS = 11;
const EMPTY = { cards: { added: [], changed: [], removed: [] }, parts: [] };
const crisesOf = (/** @type {any} */ s) => composeCrisisPage(s);
const asOne = (cards) => Object.fromEntries(Object.entries(cards).map(([name, parts]) => [name, [...parts].sort()]));

describe('the lines are the record\'s own differences, no more and no less', () => {
  test.each(SIZES)('%s', (size) => {
    /** @type {Record<string, number>} */
    const seen = {};
    let occupied = 0;
    townsOf(size, TOWNS).forEach((s, i) => {
      if ([s.stress].flat().some((c) => c?.type === 'occupied')) occupied += 1;
      for (const [kind, change] of changesOf(s, i, size === 'city' || size === 'metropolis' ? 2 : 3)) {
        const at = `${size} ${i} ${kind} ${JSON.stringify(change).slice(0, 160)}`;
        const done = applyTownChange({ id: 'x', settlement: s }, change);
        if (!done.ok) { expect(['name_taken', 'not_an_option', 'words_refused', 'nothing_to_change'], at).toContain(done.code); continue; }
        const after = done.town.settlement;
        const told = followsTold(s, after);
        const [want, got] = [movedBetween(s, after), movedAsTold(told, crisesOf(after).map((c) => c.label))];
        // whoever comes or goes is told by name and role, and with what goes along; the rest, person by person
        const came = after.npcs.filter((p) => !s.npcs.some((q) => q.id === p.id));
        const gone = s.npcs.filter((p) => !after.npcs.some((q) => q.id === p.id));
        for (const p of came) {
          expect(told.cards.added.filter((l) => l.startsWith(`${p.name}, `)), at).toHaveLength(1);
          // and with every part their card has
          const own = [['Temperament', p.personality?.dominant], ['Flaw', p.personality?.flaw], ['Wants now', p.goal?.short], ['Wants in life', p.goal?.long], ['Secret', p.secret?.what], ['How they deal', p.presentation?.behaviour], ['Hook', p.plotHooks?.join('')], ['Constraint', p.activeConstraint]].filter(([, w]) => w).map(([k]) => k);
          expect(got.cards[p.name] ?? [], at).toEqual(own);
          delete got.cards[p.name];
        }
        for (const p of gone) {
          const along = [['Wants now', p.goal?.short], ['Wants in life', p.goal?.long], ['Secret', p.secret?.what], ['Hook', p.plotHooks?.join('')]].filter(([, w]) => w).map(([k]) => k);
          expect(got.cards[p.name] ?? [], at).toEqual(along);
          delete got.cards[p.name];
        }
        expect({ ...got, cards: asOne(got.cards) }, at).toEqual({ ...want, cards: asOne(want.cards) });
        // a crisis whose hook another person has in it now, by the words the Crisis page prints
        const hooks = crisesOf(after).filter((c) => crisesOf(s).some((o) => o.type === c.type && o.hook !== c.hook)).map((c) => c.label);
        if (kind !== 'name') expect(told.cards.changed.filter((l) => crisesOf(after).some((c) => l.startsWith(`${c.label}: `)) && /Hook/.test(l)).map((l) => l.replace(/: .*$/, '')), at).toEqual(hooks);
        // the line that no power's influence moves stands exactly where people or conflicts move and none does
        const powers = told.parts.find((p) => p.id === 'powers')?.lines ?? [];
        const moves = [...want.tiesNew, ...want.tiesEnded, ...want.tiesChanged, ...want.conflictsNew, ...want.conflictsEnded, ...want.conflictsChanged, ...want.houses, ...want.places].length > 0;
        expect(powers.includes('No power gains or loses influence.'), at).toBe(moves && !want.influence.length);
        // and nothing is said twice: what the column says in figures is no line of the door's beside it
        const door = saidOnce(done, told);
        for (const l of door.delta.filter((x) => x.thing.kind === 'power' && x.op !== 'change')) expect(powers.some((p) => p.startsWith(`${l.thing.name}: influence`)), at).toBe(false);
        if (door.left.some((l) => l.cause === 'lever_empty')) expect(told.parts.flatMap((p) => p.lines).some((l) => /held by .*, now nobody$/.test(l)), at).toBe(false);
        for (const part of told.parts) expect(new Set(part.lines).size, at).toBe(part.lines.length);
        const whole = toldWhole(done, () => false, s, after, summary);
        const ruled = whole.rulers.map(([, line]) => line);
        expect(whole.follows.parts.flatMap((part) => part.lines).filter((line) => ruled.includes(line)), at).toEqual([]);
        seen[kind] = (seen[kind] ?? 0) + 1;
      }
    });
    expect(Object.keys(seen).length, JSON.stringify(seen)).toBeGreaterThan(21);
    expect(occupied, 'some stand occupied').toBeGreaterThan(0);
  }, 120_000);
});

describe('another name is not another person', () => {
  test.each(SIZES)('%s: whoever is renamed is told on their card alone: no ruler, no tie, no place and no part of a crisis by it', (size) => {
    townsOf(size, 4).forEach((s, i) => {
      for (const p of [s.npcs[i % s.npcs.length], s.npcs.find((x) => x.id === seatCandidatesOf(s)[0]?.id)].filter(Boolean)) {
        const done = applyTownChange({ id: 'x', settlement: s }, { kind: 'set-person-attribute', id: p.id, attribute: 'name', value: 'Oswin Thackeray' });
        expect(done.ok).toBe(true);
        const after = done.town.settlement;
        expect([followsTold(s, after).parts, rulersTold(s, after)], `${size} ${i} ${p.name}`).toEqual([[], []]);
        expect(followsTold(s, after).cards.changed.some((l) => l.startsWith('Oswin Thackeray: Name'))).toBe(true);
      }
    });
  }, 60_000);
});

describe('taken back', () => {
  test('the settlement the page was opened on is never written, and a settlement held against itself tells nothing', () => {
    const [s] = townsOf('town', 1);
    const before = JSON.stringify(s);
    for (const [, change] of changesOf(s, 0, 2)) applyTownChange({ id: 'x', settlement: s }, change);
    expect(JSON.stringify(s)).toBe(before);
    expect(followsTold(s, s)).toMatchObject(EMPTY);
    expect(followsTold(s, JSON.parse(before))).toMatchObject(EMPTY);
  });
  test.each(SIZES)('%s: an NPC added and deleted again leaves the people, the ties, the powers and the crises as they stood', (size) => {
    townsOf(size, 4).forEach((s, i) => {
      const house = s.institutions[(i * 2) % s.institutions.length].name;
      const added = applyTownChange({ id: 'x', settlement: s }, { kind: 'add-person', role: 'the miller', institution: house });
      expect(added.ok).toBe(true);
      const id = added.delta.find((l) => l.op === 'add' && l.thing.kind === 'person').thing.id;
      const back = applyTownChange(added.town, { kind: 'remove-person', id });
      expect(back.ok).toBe(true);
      const told = followsTold(s, back.town.settlement);
      // a want of rank that was dealt again while the newcomer stood is not the one it was: told, and nothing else is
      expect([told.parts, told.cards.added, told.cards.removed], `${size} ${i} ${house}`).toEqual([[], [], []]);
    });
  }, 60_000);
});
