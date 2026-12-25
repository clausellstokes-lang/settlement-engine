/**
 * bookOfWorkings.test.js: THE BOOK OF WORKINGS (EDIT SERVICE, 2026-12-23): `houseWorking.js :: withWorkings` laid round one call of the
 * door. The guarantee: a change worked with a book, whole or cut after every working and carried on from JSON, is the change worked with
 * none: so nothing is read of a working but what the book keeps of it. A short book says so whatever the door makes of the throw, the
 * book handed in is never changed, and the book is taken away again when the call ends or throws.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { withWorkings, workTown } from '../../../src/domain/townEdit/houseWorking.js';
import { quarrelChoices } from '../../../src/domain/townEdit/setQuarrel.js';
import { CARD_KINDS } from '../../../src/domain/display/galleryVeil.js';
import { loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { getFullCatalogWithTierMeta } from '../../../src/data/institutionLookups.js';
import { TOWN_CHANGE_REQUESTS } from '../../../src/lib/engineRemote.js';
import { collectSeedFailures, expectNoSeedFailures } from '../../helpers/seedFailures.js';
import { ADDS_THAT_TAKE_IN, bornAs, everyKind, savedRow, takesIn, underAnotherRuler, wire } from '../../helpers/townChangeRuns.js';

/** @type {any} */
let town;
beforeAll(async () => { await loadGenerationLawPayloads(); town = bornAs({ settType: 'village' }, 'book-of-workings'); }, 60_000);

/** One change with a book that is cut after every single working. @param {any} save @param {any} change */
function cutAnswer(save, change) {
  /** @type {any[]} */
  let kept = [];
  for (let turns = 1; turns <= TOWN_CHANGE_REQUESTS; turns += 1) {
    let left = 1;
    const { answer, short, workings } = withWorkings(kept, () => (left -= 1) >= 0, () => applyTownChange(save, change));
    if (!short) return { answer, turns };
    expect(workings).toHaveLength(kept.length + 1);
    kept = wire(workings);
  }
  throw new Error('no answer');
}

describe('the book of workings', () => {
  it('each of the twelve kinds: with a book, whole or cut after every working, the answer is the door\'s own', () => {
    for (const [settlement, change] of everyKind(town)) {
      const save = savedRow(settlement);
      const own = JSON.stringify(applyTownChange(save, change));
      const whole = withWorkings([], () => true, () => applyTownChange(save, change));
      expect([change.kind, whole.short, JSON.stringify(whole.answer) === own]).toEqual([change.kind, false, true]);
      const cut = cutAnswer(save, change);
      expect([change.kind, cut.turns >= 2, JSON.stringify(cut.answer) === own]).toEqual([change.kind, true, true]);
    }
  }, 60_000);

  it('an institution that takes in smaller ones, one or more: three more workings for each, and the answer is the door\'s own', () => {
    const failures = collectSeedFailures(ADDS_THAT_TAKE_IN, ([settType, seed, name, forms, plain, ruled]) => {
      const born = bornAs({ settType }, seed);
      expect([name, takesIn(born, name)]).toEqual([name, forms]);
      for (const [settlement, count] of /** @type {Array<[any, number]>} */ ([[born, plain], [underAnotherRuler(born), ruled]])) {
        const [save, change] = [savedRow(settlement), { kind: 'add-institution', name }];
        const own = applyTownChange(save, change);
        const whole = withWorkings([], () => true, () => applyTownChange(save, change));
        const cut = cutAnswer(save, change);
        expect([name, own.ok, whole.workings.length, cut.turns]).toEqual([name, true, count, count]);
        expect([name, JSON.stringify(whole.answer) === JSON.stringify(own), JSON.stringify(cut.answer) === JSON.stringify(own)]).toEqual([name, true, true]);
      }
    });
    expectNoSeedFailures(failures, 'an add that takes in smaller institutions is worked to its end');
  }, 120_000);

  it('a conflict its maker changed stays while its crisis goes on, whatever power leaves with the institution', () => {
    // the book keeps what a working says of the crises: without it every crisis read as ended, and the conflict left with its power
    const must = (/** @type {any} */ s, /** @type {any} */ change) => { const done = /** @type {any} */ (applyTownChange({ settlement: s }, change)); expect([change.kind, done.ok]).toEqual([change.kind, true]); return wire(done.town.settlement); };
    // RE-AIMED 2026-12-25 (CONFLICT PEOPLE: the pairs of powers that come into conflict are chosen by their people's places): tq-19 is the lowest
    // hamlet of its family whose one conflict under a famine has a party that leaves with an institution (was tq-0 and the charcoal burner)
    const famine = must(bornAs({ settType: 'hamlet' }, 'tq-19'), { kind: 'add-crisis', type: 'famine' });
    const id = CARD_KINDS.conflict.idOf(famine.powerStructure.conflicts[0]);
    const may = /** @type {any} */ (quarrelChoices(famine, id));
    const about = may.kinds.find((/** @type {any} */ k) => k.fits && k.key !== may.about).key;
    const theirs = must(famine, { kind: 'set-quarrel', id, from: may.from, to: may.to, about });
    const parties = theirs.powerStructure.conflicts.map((/** @type {any} */ c) => c.parties);
    expect(parties, 'the premise: one conflict, and a party of it leaves with the institution').toEqual([[expect.any(String), 'Artisans']]);
    const [save, change] = [savedRow(theirs), { kind: 'remove-institution', name: 'Carpenter (part-time)' }];
    const own = /** @type {any} */ (applyTownChange(save, change));
    const { conflicts, factions } = own.town.settlement.powerStructure;
    expect(factions.map((/** @type {any} */ f) => f.faction)).not.toContain('Artisans'); // anchored: a party of the conflict that stands
    expect(conflicts.map((/** @type {any} */ c) => c.parties)).toEqual(parties); // the other party moved with the ties' ranks (RANKS C), so it is read from the record
    expect(JSON.stringify(withWorkings([], () => true, () => applyTownChange(save, change)).answer)).toBe(JSON.stringify(own));
    expect(JSON.stringify(cutAnswer(save, change).answer)).toBe(JSON.stringify(own));
  }, 60_000);

  it('the longest ladder of the catalogue stays within the requests one change is asked by', () => {
    const names = [...new Set(Object.values(getFullCatalogWithTierMeta()).flatMap((rows) => Object.keys(rows)))];
    const most = Math.max(...names.map((name) => takesIn({ institutions: names.map((n) => ({ name: n })) }, name)));
    expect(most).toBeGreaterThan(2);
    // six for the change (the sixth in a crisis: crisisWeighed.js) and three for each smaller institution; the server takes a book of one fewer than the requests
    expect(6 + 3 * most).toBeLessThanOrEqual(TOWN_CHANGE_REQUESTS - 1);
  });

  it('a book that holds every working makes none, and is not changed', () => {
    const save = savedRow(town);
    const change = { kind: 'add-crisis', type: 'famine' };
    const { workings } = withWorkings([], () => true, () => applyTownChange(save, change));
    const kept = wire(workings);
    const before = JSON.stringify(kept);
    const again = withWorkings(kept, () => { throw new Error('asked for one more'); }, () => applyTownChange(save, change));
    expect([again.short, again.workings.length, kept.length, JSON.stringify(kept) === before]).toEqual([false, workings.length, workings.length, true]);
    expect(JSON.stringify(again.answer) === JSON.stringify(applyTownChange(save, change))).toBe(true);
  }, 60_000);

  it('a short book says so, and is taken away when the call ends or throws', () => {
    const save = savedRow(town);
    const { answer, short, workings } = withWorkings([], () => false, () => applyTownChange(save, { kind: 'add-crisis', type: 'famine' }));
    expect([short, workings.length, /** @type {any} */ (answer).ok]).toEqual([true, 0, false]);
    expect(() => withWorkings([], () => false, () => { throw new Error('mine'); })).toThrow('mine');
    // with no book, a working is a whole record again
    expect(Object.keys(workTown(town, town.institutions))).toContain('npcs');
  }, 60_000);
});
