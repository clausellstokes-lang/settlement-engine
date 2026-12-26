/**
 * crisisQuarrels.test.js: A CRISIS THAT COMES AND GOES GIVES BACK THE CONFLICTS THERE WERE (domain/townEdit/crisisQuarrels.js). The rules on
 * records made by hand; then through the one door on forged settlements: every kind of crisis on every size, added and removed, gives back
 * the conflicts word for word, with the same people on the same sides and everybody in the same ranks; what the maker did in between stays
 * and what they did not touch comes back; a save older than the memory comes back to conflicts whose powers stand.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { forged } from '../../helpers/forgedTown.js';
import { unlistedDifferences } from '../../helpers/townEditProof.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { STRESS_TYPE_MAP } from '../../../src/data/stressTypes.js';
import { CARD_KINDS } from '../../../src/domain/display/cardKinds.js';
import { pointPeopleOf, pairsAtOdds } from '../../../src/domain/people/pointPeople.js';
import { goalOfQuarrelGone, issuesOfCrisis, quarrelChoices } from '../../../src/domain/townEdit/setQuarrel.js';
import { calledAnewBetween } from '../../../src/domain/seat/majorPowers.js';
import { oneStepOfEach } from './oneStepOfEach.js';
import { CRISIS_QUARRELS, keptQuarrelsOf, quarrelsBack, quarrelsKept, quarrelsUnder } from '../../../src/domain/townEdit/crisisQuarrels.js';

const wire = (/** @type {any} */ v) => JSON.parse(JSON.stringify(v));
const idOf = (/** @type {any} */ c) => String(CARD_KINDS.conflict.idOf(c));

describe('the rules, on records made by hand', () => {
  const q = (/** @type {string} */ a, /** @type {string} */ b, /** @type {string} */ issue, more = {}) => ({ parties: [a, b], issue, stakes: 's', intensity: 'moderate', desc: `${a} and ${b} over ${issue}.`, plotHooks: [], ...more });
  const town = (/** @type {any[]} */ conflicts, places = {}, powers = ['A', 'B', 'C', 'D'], crises = []) => ({ _seed: 'x', npcs: [], relationships: [], stress: crises.map((type) => ({ type })), conflicts: wire(conflicts),
    powerStructure: { factions: powers.map((p) => (typeof p === 'string' ? { faction: p } : p)), conflicts: wire(conflicts) }, ...(Object.keys(places).length ? { townPlaces: places } : {}) });
  /** The record before the step that takes the crisis away, and that step's answer. */
  const leave = (/** @type {any} */ before, type = 'famine', road = before.conflicts, last = type, after = before.powerStructure.factions, standing = []) => { const s = town(road, before.townPlaces, after, standing); const lines = quarrelsBack(s, type, before, last); return { s, lines }; };
  const mark = (/** @type {any} */ c) => ({ parties: c.parties, issue: c.issue });
  const kept = (/** @type {any[]} */ was, /** @type {any[]} */ under, type = 'famine') => ({ [CRISIS_QUARRELS]: [{ type, was, under: under.map(mark) }] });

  test('a crisis that comes keeps the conflicts before it; at the step\'s end it notes which stand under it', () => {
    const before = town([q('A', 'B', 'x')]);
    const s = town([q('A', 'B', 'y')]);
    expect(quarrelsKept(s, 'famine', before)).toEqual([{ op: 'change', thing: { kind: 'part', name: 'townPlaces' }, cause: 'crisis_added' }]);
    expect(s.townPlaces).toEqual({ [CRISIS_QUARRELS]: [{ type: 'famine', was: [q('A', 'B', 'x')] }] });
    expect(quarrelsUnder(s).townPlaces[CRISIS_QUARRELS][0].under).toEqual([{ parties: ['A', 'B'], issue: 'y' }]);
    const whole = quarrelsUnder(s);
    expect(quarrelsUnder(whole)).toBe(whole);
  });
  test('the conflict the crisis took out comes back in its place, word for word; the one it brought leaves; the memory is gone', () => {
    const before = town([q('A', 'B', 'y'), q('C', 'D', 'w')], kept([q('A', 'B', 'x'), q('C', 'D', 'w')], [q('A', 'B', 'y'), q('C', 'D', 'w')]));
    // whatever the working made of them on its own road
    const { s, lines } = leave(before, 'famine', [q('A', 'C', 'z')]);
    expect([s.conflicts, s.powerStructure.conflicts]).toEqual([[q('A', 'B', 'x'), q('C', 'D', 'w')], [q('A', 'B', 'x'), q('C', 'D', 'w')]]);
    expect(s.townPlaces).toBe(undefined);
    expect(lines.map((l) => [l.thing.name, l.field ?? null, l.cause])).toEqual([['townPlaces', null, 'crisis_removed'], ['conflicts', null, 'crisis_removed'], ['powerStructure', 'conflicts', 'crisis_removed']]);
  });
  test('one that stood before and stands still is as it was before; where its maker chose it meanwhile it stays as they made it', () => {
    const under = q('A', 'B', 'x', { desc: 'In the crisis\'s words.' });
    expect(leave(town([under], kept([q('A', 'B', 'x')], [under]))).s.conflicts).toEqual([q('A', 'B', 'x')]);
    const mine = town([under], { ...kept([q('A', 'B', 'x')], [under]), madeQuarrels: [{ issue: 'x' }] });
    expect(leave(mine).s.conflicts).toEqual([under]);
  });
  test('a conflict its maker made of the crisis\'s own stays, and nothing comes back between its two powers or over its issue', () => {
    const made = town([q('A', 'B', 'z'), q('C', 'D', 'x')], { ...kept([q('A', 'B', 'x')], [q('A', 'B', 'y')]), madeQuarrels: [{ issue: 'z' }, { issue: 'x' }] });
    expect(leave(made).s.conflicts).toEqual([q('A', 'B', 'z'), q('C', 'D', 'x')]);
  });
  test('one that stood before it and under it and is gone since is not brought back', () => {
    const before = town([q('C', 'D', 'w')], kept([q('A', 'B', 'x'), q('C', 'D', 'w')], [q('A', 'B', 'x'), q('C', 'D', 'w')]));
    expect(leave(before).s.conflicts).toEqual([q('C', 'D', 'w')]);
  });
  test('one that came since by another road stays, after those that were there', () => {
    const before = town([q('B', 'C', 'n'), q('A', 'B', 'y')], kept([q('A', 'B', 'x')], [q('A', 'B', 'y')]));
    expect(leave(before).s.conflicts).toEqual([q('A', 'B', 'x'), q('B', 'C', 'n')]);
  });
  test('one drawn later under the crisis over a matter of that crisis leaves with it, unless it is the maker\'s, stood before, or another crisis that stands opens the matter', () => {
    const [matter] = [...issuesOfCrisis('famine')];
    expect(matter).toMatch(/\S/);
    const later = q('C', 'D', matter);
    const kept0 = kept([q('A', 'B', 'x')], [q('A', 'B', 'x')]);
    expect(leave(town([q('A', 'B', 'x'), later], kept0)).s.conflicts).toEqual([q('A', 'B', 'x')]);
    // one drawn later over any other matter stays
    expect(leave(town([q('A', 'B', 'x'), q('C', 'D', 'n')], kept0)).s.conflicts).toEqual([q('A', 'B', 'x'), q('C', 'D', 'n')]);
    // the maker's own stays, and one that stood before the crisis
    expect(leave(town([q('A', 'B', 'x'), later], { ...kept0, madeQuarrels: [{ issue: matter }] })).s.conflicts).toEqual([q('A', 'B', 'x'), later]);
    expect(leave(town([later], kept([later], [later]))).s.conflicts).toEqual([later]);
    // a matter that two crises open stays while the other of them stands
    const shared = Object.keys(STRESS_TYPE_MAP).flatMap((a) => Object.keys(STRESS_TYPE_MAP).filter((b) => b !== a).flatMap((b) => [...issuesOfCrisis(a)].filter((i) => issuesOfCrisis(b).has(i)).map((i) => [a, b, i])))[0];
    if (shared) {
      const [a, b, issue] = shared;
      const both = town([q('C', 'D', issue)], kept([], [], a));
      expect(leave(both, a, both.conflicts, a, both.powerStructure.factions, [b]).s.conflicts).toEqual([q('C', 'D', issue)]);
      expect(leave(both, a, both.conflicts, a, both.powerStructure.factions, []).s.conflicts).toEqual([]);
    }
  });
  test('a conflict goes for want of a power only where that power leaves in this very step', () => {
    // the maker's conflict, its power gone before the crisis came: it stood before the crisis, stands under it, and stays
    const mine = q('A', 'Z', 'x');
    const before = town([mine, q('A', 'B', 'y')], { ...kept([mine], [mine, q('A', 'B', 'y')]), madeQuarrels: [{ issue: 'x' }] });
    expect(leave(before).s.conflicts).toEqual([mine]);
    // a power that leaves with the crisis takes its conflicts along, the maker's too
    const theirs = q('A', 'D', 'x');
    const occupied = town([theirs, q('A', 'B', 'w')], { ...kept([q('A', 'B', 'w')], [q('A', 'B', 'w')]), madeQuarrels: [{ issue: 'x' }] });
    expect(leave(occupied, 'famine', occupied.conflicts, 'famine', ['A', 'B', 'C']).s.conflicts).toEqual([q('A', 'B', 'w')]);
    expect(leave(occupied, 'famine', occupied.conflicts, 'famine', ['A', 'B', 'C', 'D']).s.conflicts).toEqual([q('A', 'B', 'w'), theirs]);
  });
  test('no conflict comes back whose power is gone; a power renamed meanwhile is read by its name of today', () => {
    const gone = town([], kept([q('A', 'Z', 'x')], []));
    expect(leave(gone).s.conflicts).toEqual([]);
    const renamed = town([], kept([q('A', 'Z', 'x')], []), ['A', 'B', { faction: 'Zed', formerNames: ['Z'] }]);
    const [back] = leave(renamed).s.conflicts;
    expect([back.parties, back.issue]).toEqual([['A', 'Zed'], 'x']);
    expect(back.desc).toBe('A and Zed over x.');
    // and the one the crisis brought, which bears the new name by now, leaves all the same
    const brought = town([q('A', 'Zed', 'y')], kept([q('A', 'Z', 'x')], [q('A', 'Z', 'y')]), ['A', 'B', { faction: 'Zed', formerNames: ['Z'] }]);
    expect(leave(brought).s.conflicts.map((/** @type {any} */ c) => [c.parties, c.issue])).toEqual([[['A', 'Zed'], 'x']]);
  });
  test('only the crisis that came last gives back; one that leaves from under it hands on what the settlement would have without both', () => {
    // a famine took x for y; a plague took y for z and brought n
    const two = { [CRISIS_QUARRELS]: [{ type: 'famine', was: [q('A', 'B', 'x')], under: [mark(q('A', 'B', 'y'))] }, { type: 'plague_onset', was: [q('A', 'B', 'y')], under: [mark(q('A', 'B', 'z')), mark(q('C', 'D', 'n'))] }] };
    const from = leave(town([q('A', 'B', 'z'), q('C', 'D', 'n')], two), 'famine', [q('C', 'D', 'road')], 'plague_onset');
    expect(from.s.conflicts).toEqual([q('C', 'D', 'road')]); // the working's own road
    expect(from.s.townPlaces).toEqual({ [CRISIS_QUARRELS]: [{ type: 'plague_onset', was: [q('A', 'B', 'x')] }] });
    // and the plague, the later one, gone first: what stood under the famine alone; the famine keeps what it kept
    const later = leave(town([q('A', 'B', 'z'), q('C', 'D', 'n')], two), 'plague_onset', [q('C', 'D', 'road')], 'plague_onset');
    expect([later.s.conflicts, later.s.townPlaces]).toEqual([[q('A', 'B', 'y')], { [CRISIS_QUARRELS]: [two[CRISIS_QUARRELS][0]] }]);
  });
  test('three crises, the first taken off first: each later one keeps its list with that part taken out', () => {
    // a famine took x for y; a plague took y for z; a war brought n
    const three = { [CRISIS_QUARRELS]: [{ type: 'famine', was: [q('A', 'B', 'x')], under: [mark(q('A', 'B', 'y'))] }, { type: 'plague_onset', was: [q('A', 'B', 'y')], under: [mark(q('A', 'B', 'z'))] },
      { type: 'wartime', was: [q('A', 'B', 'z')], under: [mark(q('A', 'B', 'z')), mark(q('C', 'D', 'n'))] }] };
    const from = leave(town([q('A', 'B', 'z'), q('C', 'D', 'n')], three), 'famine', [q('C', 'D', 'road')], 'wartime');
    expect(from.s.conflicts).toEqual([q('C', 'D', 'road')]);
    expect(from.s.townPlaces[CRISIS_QUARRELS]).toEqual([{ type: 'plague_onset', was: [q('A', 'B', 'x')], under: [mark(q('A', 'B', 'z'))] }, { type: 'wartime', was: [q('A', 'B', 'z')] }]);
  });
  test('a crisis nothing is kept of leaves by the working, and what later ones kept under it is forgotten; nothing kept, nothing told', () => {
    const one = { [CRISIS_QUARRELS]: [{ type: 'plague_onset', was: [q('A', 'B', 'y')], under: [] }] };
    const unknown = leave(town([q('A', 'B', 'z')], one), 'wartime', [q('C', 'D', 'road')], 'plague_onset');
    expect([unknown.s.conflicts, unknown.s.townPlaces]).toEqual([[q('C', 'D', 'road')], undefined]);
    // one whose memory is the last, while a crisis that came after it stands with nothing kept: by the working too
    const under = leave(town([q('A', 'B', 'z')], one), 'plague_onset', [q('C', 'D', 'road')], 'wartime');
    expect([under.s.conflicts, under.s.townPlaces]).toEqual([[q('C', 'D', 'road')], undefined]);
    const none = leave(town([q('A', 'B', 'z')]), 'famine', [q('C', 'D', 'road')]);
    expect([none.s.conflicts, none.lines]).toEqual([[q('C', 'D', 'road')], []]);
    expect(keptQuarrelsOf(null)).toEqual([]);
  });
});

describe('through the door, on forged settlements', () => {
  const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
  const TYPES = Object.keys(STRESS_TYPE_MAP);
  /** @type {Array<[string, any]>} */ const TOWNS = [];
  beforeAll(async () => { for (const size of SIZES) for (const n of [0, 1]) TOWNS.push([`${size} ${n}`, await forged(size, `seat-kept-${n}`)]); }, 180_000);

  /** One step through the door, held to the door's own proof. */
  const step = (/** @type {any} */ s, /** @type {any} */ change, where = '') => {
    const done = /** @type {any} */ (applyTownChange({ id: 'x', settlement: s }, change));
    expect(done.ok, `${where} ${JSON.stringify(change)}: ${done.code}`).toBe(true);
    expect(unlistedDifferences(s, done.town.settlement, done.delta), `${where} ${change.kind}`).toEqual([]);
    return wire(done.town.settlement);
  };
  /** The conflicts in both homes, who stands for each side and how, and everybody's places. */
  const read = (/** @type {any} */ s) => ({ conflicts: s.conflicts, homes: s.powerStructure.conflicts, sides: s.conflicts.map((/** @type {any} */ c) => pointPeopleOf(s, c)),
    ranks: s.npcs.map((/** @type {any} */ p) => [p.id, p.memberships]) });
  const lines = (/** @type {any} */ s) => s.conflicts.map((/** @type {any} */ c) => `${c.parties.join(' against ')}: ${c.issue}`);

  /** The people whose want speaks of a conflict that stands no more. */
  const stale = (/** @type {any} */ s) => s.npcs.filter((/** @type {any} */ p) => goalOfQuarrelGone(p.goal, s)).map((/** @type {any} */ p) => `${p.name}: ${p.goal.short} / ${p.goal.long}`);

  test('every kind of crisis, every size: added and removed, the conflicts there were, word for word, the same people, sides and ranks', () => {
    let moved = 0;
    const by = new Set();
    for (const [at, born] of TOWNS) {
      for (const type of TYPES) {
        const where = `${at}, ${type}`;
        const under = step(born, { kind: 'add-crisis', type }, where);
        expect(keptQuarrelsOf(under).map((m) => [m.type, m.was]), where).toEqual([[type, born.conflicts]]);
        if (String(lines(under)) !== String(lines(born))) { moved += 1; by.add(type); }
        expect(stale(under), `${where}: under it, no want speaks of a conflict that is gone`).toEqual([]);
        const back = step(under, { kind: 'remove-crisis', type }, where);
        expect(read(back), where).toEqual(read(born));
        expect(stale(back), `${where}: after it`).toEqual([]);
        expect(keptQuarrelsOf(back), where).toEqual([]);
      }
    }
    // NOT VACUOUS: the crises do move the conflicts, several kinds of them
    expect(moved).toBeGreaterThan(15);
    expect(by.size).toBeGreaterThan(2);
  }, 600_000);

  test('a save older than the memory: the crisis leaves by the working, to conflicts whose powers stand, and never to none where there were some', () => {
    let seen = 0;
    for (const [at, born] of TOWNS) {
      for (const type of ['occupied', 'insurgency', 'famine', 'slave_revolt']) {
        const under = step(born, { kind: 'add-crisis', type }, at);
        const { [CRISIS_QUARRELS]: _kept, ...rest } = under.townPlaces ?? {};
        const old = { ...under, townPlaces: rest };
        if (!Object.keys(rest).length) delete old.townPlaces;
        const back = step(old, { kind: 'remove-crisis', type }, `${at}, ${type}, an older save`);
        const powers = new Set(back.powerStructure.factions.map((/** @type {any} */ f) => f.faction));
        for (const c of back.conflicts) expect(c.parties.every((/** @type {string} */ name) => powers.has(name)), `${at}, ${type}: ${c.parties}`).toBe(true);
        expect(back.powerStructure.conflicts, `${at}, ${type}`).toEqual(back.conflicts);
        if (under.conflicts.length) { seen += 1; expect(back.conflicts.length, `${at}, ${type}`).toBeGreaterThan(0); }
        expect(keptQuarrelsOf(back)).toEqual([]);
      }
    }
    expect(seen).toBeGreaterThan(20);
  }, 300_000);

  test('the maker in between: a person taken away, a power renamed; what they did not touch comes back', () => {
    let people = 0, renamed = 0;
    for (const [at, born] of TOWNS) {
      if (!born.conflicts.length) continue;
      for (const type of ['occupied', 'insurgency']) {
        const under = step(born, { kind: 'add-crisis', type }, at);
        // somebody who stands at odds in no conflict of before or of now, and leads nothing
        const busy = new Set([born, under].flatMap((s) => s.conflicts.flatMap((/** @type {any} */ c) => [...pointPeopleOf(s, c).people, ...pairsAtOdds(s.npcs, s.relationships, c.parties[0], c.parties[1]).flatMap((p) => [p.a.id, p.b.id])])));
        const spare = under.npcs.find((/** @type {any} */ p) => !busy.has(p.id) && born.npcs.some((/** @type {any} */ x) => x.id === p.id) && !p.memberships.some((/** @type {any} */ m) => m.rank === 1));
        const gone = spare ? /** @type {any} */ (applyTownChange({ id: 'x', settlement: under }, { kind: 'remove-person', id: spare.id })) : null;
        if (gone?.ok) {
          const back = step(wire(gone.town.settlement), { kind: 'remove-crisis', type }, `${at}, ${type}, a person taken away`);
          expect([back.conflicts, back.powerStructure.conflicts], `${at}, ${type}`).toEqual([born.conflicts, born.conflicts]);
          expect(back.npcs.some((/** @type {any} */ p) => p.id === spare.id)).toBe(false);
          people += 1;
        }
        // a power of a conflict that stood before, under another name by the time the crisis leaves
        const old = born.conflicts[0].parties[0];
        if (!under.powerStructure.factions.some((/** @type {any} */ f) => f.faction === old)) continue;
        const named = /** @type {any} */ (applyTownChange({ id: 'x', settlement: under }, { kind: 'rename-powers', renames: [[old, 'The Quill Compact']] }));
        if (!named.ok) continue;
        const back = step(wire(named.town.settlement), { kind: 'remove-crisis', type }, `${at}, ${type}, a power renamed`);
        const today = (/** @type {string} */ name) => (name === old ? 'The Quill Compact' : name);
        expect(back.conflicts.map((/** @type {any} */ c) => [c.parties, c.issue, c.stakes, c.intensity]), `${at}, ${type}`).toEqual(born.conflicts.map((/** @type {any} */ c) => [c.parties.map(today), c.issue, c.stakes, c.intensity]));
        expect(JSON.stringify(back.conflicts).includes(JSON.stringify(old).slice(1, -1)), `${at}, ${type}: the old name`).toBe(false);
        renamed += 1;
      }
    }
    expect([people > 5, renamed > 5], JSON.stringify({ people, renamed })).toEqual([true, true]);
  }, 300_000);

  test('a conflict the maker set or took out under the crisis is theirs: never brought back, never lost', () => {
    let set = 0, out = 0;
    for (const [at, born] of TOWNS) {
      for (const type of ['occupied', 'insurgency', 'famine']) {
        const under = step(born, { kind: 'add-crisis', type }, at);
        // set: another cause for a conflict that stands under the crisis
        const theirs = under.conflicts.find((/** @type {any} */ c) => quarrelChoices(under, idOf(c))?.kinds.some((/** @type {any} */ k) => k.key !== quarrelChoices(under, idOf(c)).about));
        if (theirs) {
          const may = /** @type {any} */ (quarrelChoices(under, idOf(theirs)));
          const made = /** @type {any} */ (applyTownChange({ id: 'x', settlement: under }, { kind: 'set-quarrel', id: idOf(theirs), from: may.from, to: may.to, about: may.kinds.find((/** @type {any} */ k) => k.key !== may.about).key }));
          if (made.ok) {
            const mine = made.town.settlement.conflicts.find((/** @type {any} */ c) => String(c.parties) === String(theirs.parties));
            const back = step(wire(made.town.settlement), { kind: 'remove-crisis', type }, `${at}, ${type}, a conflict set`);
            const where = `${at}, ${type}: ${theirs.parties}`;
            expect(back.conflicts.filter((/** @type {any} */ c) => idOf(c) === idOf(mine)), where).toEqual([mine]);
            // no pair of powers in two conflicts, no issue twice
            const pairs = back.conflicts.map((/** @type {any} */ c) => [...c.parties].sort().join('~'));
            expect([new Set(pairs).size, new Set(back.conflicts.map((/** @type {any} */ c) => c.issue)).size], where).toEqual([pairs.length, pairs.length]);
            // every other conflict of before that it does not stand in the way of is back, word for word
            for (const c of born.conflicts) if ([...c.parties].sort().join('~') !== [...mine.parties].sort().join('~') && c.issue !== mine.issue && idOf(c) !== idOf(theirs)) expect(back.conflicts, where).toContainEqual(c);
            set += 1;
          }
        }
        // taken out: a conflict that stood before the crisis and under it
        const stays = born.conflicts.find((/** @type {any} */ c) => under.conflicts.some((/** @type {any} */ x) => idOf(x) === idOf(c)));
        if (!stays) continue;
        const less = step(under, { kind: 'remove-quarrel', id: idOf(stays) }, at);
        const back = step(less, { kind: 'remove-crisis', type }, `${at}, ${type}, a conflict taken out`);
        expect(back.conflicts.some((/** @type {any} */ c) => idOf(c) === idOf(stays)), `${at}, ${type}`).toBe(false);
        expect(back.conflicts, `${at}, ${type}`).toEqual(born.conflicts.filter((/** @type {any} */ c) => idOf(c) !== idOf(stays)));
        out += 1;
      }
    }
    expect([set > 5, out > 5], JSON.stringify({ set, out })).toEqual([true, true]);
  }, 300_000);

  test('a crisis in, an institution in, the crisis out: nothing stays that was drawn over a matter of that crisis', () => {
    let seen = 0;
    for (const [at, born] of TOWNS) {
      for (const type of ['occupied', 'insurgency', 'famine', 'wartime']) {
        const under = step(born, { kind: 'add-crisis', type }, at);
        const add = oneStepOfEach(under).find((/** @type {any} */ c) => c.kind === 'add-institution' && c.name);
        const more = add ? /** @type {any} */ (applyTownChange({ id: 'x', settlement: under }, add)) : null;
        if (!more?.ok) continue;
        const built = wire(more.town.settlement);
        const matters = issuesOfCrisis(type);
        const before = new Set(born.conflicts.map(idOf));
        const back = step(built, { kind: 'remove-crisis', type }, `${at}, ${type}, an institution in between`);
        expect(back.conflicts.filter((/** @type {any} */ c) => matters.has(c.issue) && !before.has(idOf(c))).map((/** @type {any} */ c) => c.issue), `${at}, ${type}`).toEqual([]);
        expect(stale(back), `${at}, ${type}`).toEqual([]);
        seen += 1;
      }
    }
    // what holds of every such settlement. The rule itself (one drawn later over a matter of the crisis leaves with it) is held by hand
    // above: in these settlements no step drew such a conflict, so this case guards and does not prove
    expect(seen).toBeGreaterThan(20);
  }, 300_000);

  test('a crisis in, the village made a town, the crisis out: the conflicts there were come back under the names the powers bear at that size', () => {
    let seen = 0, renamed = 0;
    for (const [at, born] of TOWNS.filter(([name]) => /^(?:hamlet|village)/.test(name))) {
      for (const type of ['occupied', 'insurgency', 'famine']) {
        const under = step(born, { kind: 'add-crisis', type }, at);
        const grown = /** @type {any} */ (applyTownChange({ id: 'x', settlement: under }, { kind: 'change-place', size: 'town', population: 2400 }));
        if (!grown.ok) continue;
        const town = wire(grown.town.settlement);
        const matters = issuesOfCrisis(type);
        const stood = new Set(born.conflicts.map((/** @type {any} */ c) => c.issue));
        const back = step(town, { kind: 'remove-crisis', type }, `${at}, ${type}, made a town`);
        expect(back.conflicts.filter((/** @type {any} */ c) => matters.has(c.issue) && !stood.has(c.issue)).map((/** @type {any} */ c) => c.issue), `${at}, ${type}: over a matter of the crisis`).toEqual([]);
        expect(stale(back), `${at}, ${type}`).toEqual([]);
        const names = new Map(calledAnewBetween(born, back));
        if (names.size) renamed += 1;
        const today = (/** @type {string} */ name) => names.get(name) ?? name;
        const powers = new Set(back.powerStructure.factions.map((/** @type {any} */ f) => f.faction));
        for (const c of back.conflicts) expect(c.parties.every((/** @type {string} */ name) => powers.has(name)), `${at}, ${type}: ${c.parties}`).toBe(true);
        // each conflict of before whose two powers stand at the new size, by their names there, and that the working of the new size did not replace
        for (const c of born.conflicts) {
          const parties = c.parties.map(today);
          if (!parties.every((/** @type {string} */ name) => powers.has(name)) || town.conflicts.some((/** @type {any} */ x) => !under.conflicts.some((/** @type {any} */ y) => y.issue === x.issue) && ([...x.parties].sort().join() === [...parties].sort().join() || x.issue === c.issue))) continue;
          expect(back.conflicts.map((/** @type {any} */ x) => [x.parties, x.issue]), `${at}, ${type}: ${c.issue}`).toContainEqual([parties, c.issue]);
          seen += 1;
        }
        expect(keptQuarrelsOf(back)).toEqual([]);
      }
    }
    expect([seen > 5, renamed > 0], JSON.stringify({ seen, renamed })).toEqual([true, true]);
  }, 300_000);

  test('three crises, the first taken off first, then the last, then the middle one: the conflicts there were', () => {
    let seen = 0;
    for (const [at, born] of TOWNS.filter(([, s]) => s.conflicts.length).slice(0, 6)) {
      let s = born;
      for (const type of ['famine', 'insurgency', 'occupied']) s = step(s, { kind: 'add-crisis', type }, at);
      for (const type of ['famine', 'occupied', 'insurgency']) s = step(s, { kind: 'remove-crisis', type }, at);
      expect([s.conflicts, s.powerStructure.conflicts], at).toEqual([born.conflicts, born.conflicts]);
      expect(keptQuarrelsOf(s)).toEqual([]);
      seen += 1;
    }
    expect(seen).toBeGreaterThan(3);
  }, 300_000);

  test('two crises: the later one gone gives back what stood under the first; the first gone from under the later one, then the later: as at first', () => {
    let seen = 0;
    for (const [at, born] of TOWNS.filter(([, s]) => s.conflicts.length)) {
      const one = step(born, { kind: 'add-crisis', type: 'insurgency' }, at);
      const two = step(one, { kind: 'add-crisis', type: 'occupied' }, at);
      const again = step(two, { kind: 'remove-crisis', type: 'occupied' }, at);
      expect([again.conflicts, again.powerStructure.conflicts], `${at}: the later one gone`).toEqual([one.conflicts, one.conflicts]);
      const under = step(two, { kind: 'remove-crisis', type: 'insurgency' }, at);
      expect(keptQuarrelsOf(under).map((m) => [m.type, m.was]), at).toEqual([['occupied', born.conflicts]]);
      const back = step(under, { kind: 'remove-crisis', type: 'occupied' }, at);
      expect([back.conflicts, back.powerStructure.conflicts], `${at}: both gone`).toEqual([born.conflicts, born.conflicts]);
      seen += 1;
    }
    expect(seen).toBeGreaterThan(5);
  }, 300_000);

  test('a settlement born under a crisis: another added and removed gives back the conflicts there were', async () => {
    let seen = 0;
    for (const size of ['village', 'town', 'city']) {
      const born = await forged(size, 'seat-kept-0', ['famine']);
      for (const type of ['occupied', 'insurgency']) {
        const back = step(step(born, { kind: 'add-crisis', type }, size), { kind: 'remove-crisis', type }, `${size}, ${type}`);
        expect(read(back), `${size}, born in a famine, ${type}`).toEqual(read(born));
        seen += 1;
      }
    }
    expect(seen).toBe(6);
  }, 300_000);
});
