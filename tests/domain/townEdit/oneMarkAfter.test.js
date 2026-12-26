/**
 * oneMarkAfter.test.js: WHAT A STEP'S END ASKS AGAIN, AND THE ONE MARK OF A MAKER'S LINE (src/domain/townEdit/linesToday.js, src/domain/people/chosenLines.js).
 * A want its maker chose stays beside one that is dealt again; a line left empty by hand stays empty; a remembered line goes by today's names and has its
 * mark again; a card that leaves with its house comes back with its mark; no page, and no shared copy, says another line in a chosen one's place.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { personAttributeOptions } from '../../../src/domain/townEdit/personAttribute.js';
import { toPublicSafe } from '../../../src/domain/display/publicSafe.js';
import { isChosen, isPicked, markChosen } from '../../../src/domain/people/chosenLines.js';
import { withPeopleShown } from '../../../src/domain/people/linesThatFit.js';
import { isListedCardLine } from '../../../src/generators/npcStructure.js';
import { wantOf, wantsStandOn } from '../../../src/generators/people/wantsStand.js';
import { CHANGES, SIZES, changedBy, forged, loadForge, takeBack } from '../../helpers/changedSettlements.js';

/** @typedef {Record<string, any>} Rec */
/** @type {Rec[]} */ let births = [];
beforeAll(async () => { await loadForge(); births = [1, 2].flatMap((i) => SIZES.map((size) => forged(`one-mark-${size}-${i}`, size))); }, 120000);
const cardOf = (/** @type {Rec} */ s, /** @type {unknown} */ id) => s.npcs.find((/** @type {Rec} */ n) => n.id === id);
const set = (/** @type {Rec} */ s, /** @type {unknown} */ id, /** @type {Rec} */ change) => { const done = /** @type {any} */ (applyTownChange({ id: 'save-1', settlement: s }, { kind: 'set-person-attribute', id, ...change })); expect(done.ok, `${JSON.stringify(change)} ${done.code}`).toBe(true); return JSON.parse(JSON.stringify(done.town.settlement)); };
const optionsOf = (/** @type {Rec} */ s, /** @type {string} */ id, /** @type {string} */ attribute, /** @type {Rec} */ opts = {}) => /** @type {any} */ (personAttributeOptions(s, id, attribute, opts)).options ?? [];
const through = (/** @type {Rec} */ s, /** @type {readonly string[]} */ kinds) => kinds.reduce((t, kind) => changedBy(t, CHANGES[kind](t, 1)) ?? t, s);
const TURNS = Object.freeze(['crisis in', 'road cut', 'other ruler', 'watch out', 'crisis out']); // a change of size gives a power its name of that size, in a maker's words too

describe('a line its maker set, at a step\'s end', () => {
  test('one want chosen stays, and the other is the settlement\'s to deal again', () => {
    let [read, dealt] = [0, 0];
    for (const [i, s] of births.entries()) for (const card of s.npcs.filter((/** @type {Rec} */ n) => n.goal?.intent?.short && n.goal?.intent?.long).slice(0, 2)) {
      const [mine, other] = i % 2 ? ['short', 'long'] : ['long', 'short'];
      const value = optionsOf(s, card.id, 'goal', { part: mine })[1];
      if (!value) continue;
      const chosen = set(s, card.id, { attribute: 'goal', part: mine, value });
      const words = cardOf(chosen, card.id).goal[mine];
      const now = cardOf(through(chosen, TURNS), card.id);
      if (!now) continue;
      read += 1;
      if (!isChosen(now, `goal.${mine}`)) continue; // its own words named somebody or something that is gone, and its mark went with them
      expect(now.goal[mine]).toBe(words);
      expect(isChosen(now, `goal.${other}`)).toBe(false);
      if (now.goal[other] !== cardOf(chosen, card.id).goal[other]) dealt += 1;
    }
    expect(read).toBeGreaterThan(12);
    expect(dealt).toBeGreaterThan(1);
  }, 240000);

  test('a line left empty by hand stays empty', () => {
    let read = 0;
    for (const s of births) {
      const card = s.npcs.find((/** @type {Rec} */ n) => n.activeConstraint && n.goal?.short && n.goal?.long);
      if (!card) continue;
      let t = set(s, card.id, { attribute: 'constraint', typed: '' });
      for (const part of ['short', 'long']) t = set(t, card.id, { attribute: 'goal', part, typed: '' });
      const at = cardOf(t, card.id);
      expect(['activeConstraint', 'goal.short', 'goal.long'].map((path) => [isChosen(at, path), isPicked(at, path)])).toEqual([[true, false], [true, false], [true, false]]);
      const now = cardOf(through(t, TURNS), card.id);
      if (!now) continue;
      read += 1;
      expect([now.activeConstraint, now.goal?.short, now.goal?.long].map((x) => x ?? '')).toEqual(['', '', '']);
    }
    expect(read).toBeGreaterThan(5);
  }, 240000);

  test('a place or a limit in words that no list has is its maker\'s, marked or not; every line of a birth is a list\'s', () => {
    for (const s of births) for (const n of s.npcs) {
      if (n.structuralPosition) expect(isListedCardLine('position', n.structuralPosition), n.structuralPosition).toBe(true);
      if (n.activeConstraint) expect(isListedCardLine('constraint', n.activeConstraint), n.activeConstraint).toBe(true);
    }
    let read = 0;
    for (const s of births.slice(0, 8)) {
      const card = s.npcs.find((/** @type {Rec} */ n) => n.structuralPosition && n.activeConstraint);
      if (!card) continue;
      const old = { ...s, npcs: s.npcs.map((/** @type {Rec} */ n) => (n === card ? { ...n, structuralPosition: 'Sits nearest the stove.', activeConstraint: 'May not cross the bridge after dark.' } : n)) };
      const now = cardOf(through(old, TURNS), card.id);
      if (!now) continue;
      read += 1;
      expect([now.structuralPosition, now.activeConstraint]).toEqual(['Sits nearest the stove.', 'May not cross the bridge after dark.']);
    }
    expect(read).toBeGreaterThan(5);
  }, 240000);

  test('a limit, chosen or typed, comes back with its house and its mark', () => {
    let read = 0;
    for (const s of births) for (const card of s.npcs.filter((/** @type {Rec} */ n) => n.institution?.kind === 'house' && n.structuralPosition).slice(0, 2)) {
      const value = optionsOf(s, card.id, 'constraint')[0];
      for (const change of [{ typed: 'May not cross the bridge after dark.' }, ...(value ? [{ value }] : [])]) {
        const mine = set(s, card.id, { attribute: 'constraint', ...change });
        const out = changedBy(mine, { kind: 'remove-institution', name: card.institution.key });
        if (!out || cardOf(out, card.id)) continue;
        const back = changedBy(out, { kind: 'add-institution', name: card.institution.key });
        const now = back && cardOf(back, card.id);
        if (!now) continue;
        read += 1;
        expect(now.activeConstraint).toBe(cardOf(mine, card.id).activeConstraint);
        expect([isChosen(now, 'activeConstraint'), isPicked(now, 'activeConstraint')]).toEqual([true, 'value' in change]);
      }
    }
    expect(read).toBeGreaterThan(4);
  }, 240000);
});

describe('a remembered line', () => {
  /** @type {Rec[] | null} */ let made = null;
  /** Every remembered want that names somebody, or a power, after a change that can be taken back. @param {'npc' | 'power'} kind */
  function* remembered(kind) {
    /** @type {Rec[]} */ const steps = (made ??= births.flatMap((s) => ['road cut', 'crisis in', 'institution out', 'other ruler'].map((turn) => {
      const change = CHANGES[turn](s, 1);
      const after = change && changedBy(s, change);
      return { s, after, undo: after && takeBack(s, change) };
    }).filter((x) => x.undo)));
    for (const { s, after, undo } of steps) {
      for (const m of after.townPlaces?.lines ?? []) {
        const target = m.was?.intent?.target;
        if (target?.kind !== kind) continue;
        const name = kind === 'npc' ? cardOf(after, target.id)?.name : target.id;
        if (name && String(m.was.line).includes(name.replace(/^The /, ''))) yield { s, after, undo, m, id: target.id, name };
      }
    }
  }
  const wantAt = (/** @type {Rec | null} */ s, /** @type {Rec} */ m) => s && cardOf(s, m.id)?.goal?.[m.part];

  test('goes by the new name of a person renamed in between', () => {
    let read = 0;
    for (const { after, undo, m, id, name } of remembered('npc')) {
      if (wantAt(changedBy(after, undo), m) !== m.was.line) continue; // it comes back
      read += 1;
      const back = changedBy(set(after, id, { attribute: 'name', value: 'Wilmot Farrow' }), undo);
      expect(wantAt(back, m)).toBe(m.was.line.replaceAll(name, 'Wilmot Farrow'));
      expect(cardOf(/** @type {Rec} */ (back), m.id).goal.intent[m.part].target.id).toBe(id);
      if (read > 5) break;
    }
    expect(read).toBeGreaterThan(1);
  }, 240000);

  test('goes by the new name of a power renamed in between, in its aim too', () => {
    let read = 0;
    for (const { after, undo, m, id } of remembered('power')) {
      if (wantAt(changedBy(after, undo), m) !== m.was.line) continue;
      const named = changedBy(after, { kind: 'rename-powers', renames: [[id, 'Lantern League']] });
      if (!named) continue;
      read += 1;
      const kept = named.townPlaces.lines.find((/** @type {Rec} */ x) => x.id === m.id && x.part === m.part);
      expect([kept.was.intent.target.id, kept.was.line.includes('Lantern League')]).toEqual(['Lantern League', true]);
      const back = changedBy(named, undo);
      expect(wantAt(back, m)).toBe(kept.was.line);
      if (read > 5) break;
    }
    expect(read).toBeGreaterThan(1);
  }, 240000);

  test('goes by the name its power has at another size', () => {
    let read = 0;
    for (const { after, m, id } of remembered('power')) for (const turn of read ? [] : ['larger', 'smaller']) {
      const sized = changedBy(after, CHANGES[turn](after, 0));
      const powers = (sized?.powerStructure?.factions ?? []).map((/** @type {Rec} */ f) => f.faction);
      const kept = (sized?.townPlaces?.lines ?? []).find((/** @type {Rec} */ x) => x.id === m.id && x.part === m.part);
      if (!kept || powers.includes(id) || kept.was?.intent?.target?.kind !== 'power' || kept.was.line === m.was.line) continue;
      read += 1;
      expect(powers).toContain(kept.was.intent.target.id);
    }
    expect(read).toBeGreaterThan(0);
  }, 240000);

  test('of a good, or of the matter of a conflict, is asked for that good and that matter', () => {
    let read = 0;
    for (const s of births) {
      const stands = wantsStandOn(s);
      for (const n of s.npcs) for (const part of /** @type {const} */ (['short', 'long'])) {
        const want = wantOf(n, part);
        const ofQuarrel = want?.intent?.family === 'POWER' && want.intent.kind === 'conflict';
        const good = want?.intent?.kind === 'dependency' && /supply of ([a-z ]+?)(?: from|[,.]| for | should)/.exec(want.line)?.[1];
        const matter = ofQuarrel && s.conflicts.map((/** @type {Rec} */ c) => c.issue.toLowerCase()).find((/** @type {string} */ issue) => want.line.toLowerCase().includes(issue));
        const named = good || matter;
        if (!named || !stands(n, part, want, true)) continue;
        read += 1;
        const at = want.line.toLowerCase().indexOf(named);
        expect(stands(n, part, { ...want, line: `${want.line.slice(0, at)}glass eyes${want.line.slice(at + named.length)}` }, true)).toBe(false);
      }
    }
    expect(read).toBeGreaterThan(3);
  });
});

describe('a chosen line that the settlement no longer bears', () => {
  test('is said by the maker\'s page and by a full copy of it, and an unmarked one is said otherwise', () => {
    const FIELDS = /** @type {const} */ ([['plotHooks.0', (/** @type {Rec} */ c) => c.plotHooks?.[0]], ['secret.what', (/** @type {Rec} */ c) => c.secret?.what], ['presentation.impression', (/** @type {Rec} */ c) => c.presentation?.impression], ['presentation.behaviour', (/** @type {Rec} */ c) => c.presentation?.behaviour]]);
    /** @type {Record<string, number>} */ const read = {};
    for (const s of births) for (const turn of ['crisis in', 'road cut', 'watch out', 'other ruler']) {
      const after = changedBy(s, CHANGES[turn](s, 0));
      if (!after) continue;
      const shown = withPeopleShown(after);
      for (const [path, read1] of FIELDS) for (const n of after.npcs) {
        if (read1(n) === read1(cardOf(shown, n.id))) continue;
        read[path] = (read[path] ?? 0) + 1;
        const card = structuredClone(n);
        markChosen(card, [path], n, { picked: true });
        const mine = { ...after, npcs: after.npcs.map((/** @type {Rec} */ x) => (x === n ? card : x)) };
        expect(read1(cardOf(withPeopleShown(mine), n.id)), path).toBe(read1(n));
        const copy = /** @type {Rec} */ (toPublicSafe(mine, { full: true }));
        expect(copy.townPlaces).toBeUndefined();
        expect(read1(cardOf(withPeopleShown(copy), n.id)), `${path}, a full copy`).toBe(read1(n));
      }
    }
    expect(Object.keys(read).length, JSON.stringify(read)).toBeGreaterThan(2);
  }, 240000);
});
