/**
 * THE SWEEP OF ROUND 2'S LANE "AFTER", CLASSES 1 TO 4 (docs/chair/2026-12-25/round-2/after.md), a third of the births a file. Each settlement is born
 * as the forge button sends it, every third in a crisis, and is then changed in four ways, so that every kind of change is made many times over.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { applyTownChange } from '../../src/domain/townEdit/door.js';
import { CHANGES, KINDS, SIZES, changedBy, forged, loadForge, takeBack } from './changedSettlements.js';
import { linesOf, movedForNothing, refusedLines } from './linesOfAfter.js';

const CRISES = Object.freeze(['under_siege', 'famine', 'occupied', 'plague_onset', 'insurgency', 'monster_pressure', 'politically_fractured', 'indebted']);
/** What leaves the settlement's facts as they were once it is taken back. */
const GIVES_ALL_BACK = new Set(['import out', 'export out', 'import in', 'export in', 'larger', 'smaller', 'road cut']);
/** The maker's own words, a line for each part of a card. */
const OWN = Object.freeze([['constraint', {}, (c) => c.activeConstraint], ['goal', { part: 'short' }, (c) => c.goal.short], ['goal', { part: 'long' }, (c) => c.goal.long],
  ['hook', {}, (c) => c.plotHooks[0]], ['secret', {}, (c) => c.secret.what], ['presentation', {}, (c) => c.presentation.behaviour]]);

/** @param {number} from @param {number} to the births of this file @param {number} [each] how many changes of each */
export function sweepOfAfter(from, to, each = 3) {
  describe(`births ${from} to ${to - 1}, each changed in ${each} ways`, () => {
    beforeAll(async () => { await loadForge(); });
    const made = new Set();
    for (let i = from; i < to; i += 1) test(`settlement ${i}`, () => {
      const born = forged(`round2-after-${i}`, SIZES[i % SIZES.length], i % 3 === 2 ? CRISES[Math.floor(i / 3) % CRISES.length] : null);
      expect(refusedLines(born), 'the birth itself').toEqual([]);
      for (let k = 0; k < each; k += 1) {
        const kind = KINDS[(i * each + k * 5 + Math.floor(i / KINDS.length)) % KINDS.length];
        const change = CHANGES[kind](born, i);
        const after = changedBy(born, change);
        if (!after) continue;
        made.add(kind);
        expect(refusedLines(after), kind).toEqual([]);
        expect(movedForNothing(born, after), `${kind}: only a refused line moves`).toEqual([]);
        const undo = GIVES_ALL_BACK.has(kind) ? takeBack(born, change) : null;
        const back = undo && changedBy(after, undo);
        if (back) expect(linesOf(back), `${kind}, taken back`).toEqual(linesOf(born));
      }
    }, 90000);
    test('what a maker wrote stays through a change that moves everything', () => {
      const born = forged(`round2-after-own-${from}`, 'town');
      const card = born.npcs.find((/** @type {any} */ c) => c.structuralPosition && c.goal?.intent?.short && c.plotHooks?.length && c.secret?.what);
      let row = { id: 'save-1', settlement: born };
      for (const [attribute, part] of OWN) {
        const done = /** @type {any} */ (applyTownChange(row, { kind: 'set-person-attribute', id: card.id, attribute, ...part, typed: 'Has promised the ferryman a new rope.' }));
        expect(done.ok, `${attribute} ${done.code}`).toBe(true);
        row = done.town;
      }
      for (const kind of ['crisis in', 'smaller', 'other ruler', 'road cut']) row = { ...row, settlement: changedBy(row.settlement, CHANGES[kind](row.settlement, 0)) ?? row.settlement };
      const now = row.settlement.npcs.find((/** @type {any} */ c) => c.id === card.id);
      for (const [attribute, , read] of OWN) expect(read(now), attribute).toBe('Has promised the ferryman a new rope.');
    }, 90000);
    test('a limit and a want a maker chose stay likewise', () => {
      const born = forged(`round2-after-chosen-${from}`, 'city');
      const card = born.npcs.find((/** @type {any} */ c) => c.activeConstraint && c.goal?.intent?.long);
      const chosen = {};
      let row = { id: 'save-1', settlement: born };
      for (const [attribute, part, read] of [OWN[0], OWN[2]]) {
        const { options } = personAttributeOptions(row.settlement, card.id, attribute, part);
        if (!options?.length) continue;
        const done = /** @type {any} */ (applyTownChange(row, { kind: 'set-person-attribute', id: card.id, attribute, ...part, value: options[options.length - 1] }));
        expect(done.ok, `${attribute} ${done.code}`).toBe(true);
        row = done.town;
        chosen[attribute] = read(row.settlement.npcs.find((/** @type {any} */ c) => c.id === card.id));
      }
      expect(Object.keys(chosen).length).toBeGreaterThan(0);
      for (const kind of ['crisis in', 'smaller', 'road cut']) row = { ...row, settlement: changedBy(row.settlement, CHANGES[kind](row.settlement, 0)) ?? row.settlement };
      const now = row.settlement.npcs.find((/** @type {any} */ c) => c.id === card.id);
      if (chosen.constraint) expect(now.activeConstraint).toBe(chosen.constraint);
      if (chosen.goal) expect(now.goal.long).toBe(chosen.goal);
    }, 90000);
    test('a crisis, a house, a ruler and a power taken back, a chosen and a typed line standing on the way', () => {
      const seen = new Set();
      for (let i = from; i < to; i += 3) {
        const born = forged(`round2-after-back-${i}`, SIZES[2 + ((i / 3) | 0) % 4]);
        const [one, two] = born.npcs.filter((/** @type {any} */ c) => c.activeConstraint && c.goal?.intent?.short);
        let mine = born;
        for (const [card, how] of [[one, 'chosen'], [two, 'typed']]) for (const [attribute, part] of [OWN[0], OWN[1]]) {
          const value = card && how === 'chosen' ? personAttributeOptions(mine, card.id, attribute, part).options?.[0] : null;
          const done = card && (how === 'typed' || value) ? /** @type {any} */ (applyTownChange({ id: 'save-1', settlement: mine }, { kind: 'set-person-attribute', id: card.id, attribute, ...part, ...(value ? { value } : { typed: 'Has promised the ferryman a new rope.' }) })) : null;
          if (done?.ok) mine = JSON.parse(JSON.stringify(done.town.settlement));
        }
        for (const kind of ['crisis in', 'institution out', 'church out', 'watch out', 'other ruler']) {
          const change = CHANGES[kind](mine, i);
          const undo = change && takeBack(mine, change);
          const back = undo && changedBy(changedBy(mine, change) ?? mine, undo);
          if (!back) continue;
          seen.add(kind);
          const marks = (/** @type {any} */ s) => Object.fromEntries(s.npcs.filter((/** @type {any} */ c) => c._userEdits).map((/** @type {any} */ c) => [c.id, c._userEdits]));
          expect(linesOf(back), `${kind}, taken back`).toEqual(linesOf(mine));
          expect(marks(back), `${kind}: the marks`).toEqual(marks(mine));
        }
      }
      expect(seen.size).toBeGreaterThan(3);
    }, 240000);
    test('the file made enough kinds of change', () => { expect(made.size).toBeGreaterThan(12); });
  });
}
import { personAttributeOptions } from '../../src/domain/townEdit/personAttribute.js';
