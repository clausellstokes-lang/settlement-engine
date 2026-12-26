/**
 * round1TiesChosen.test.js: A WANT ITS MAKER PICKED OR TYPED STANDS WORD FOR WORD, on the person's page, on the People page and in the print, whatever
 * the road, the trade or the places become. One picked is dealt again only where what it names is gone, and one typed never is; the maker is told.
 * And the page of one person offers no want that the settlement's prices would say otherwise.
 */
import { beforeAll, describe, expect, test, vi } from 'vitest';
import { npcGoalShownOf } from '../../../src/domain/display/npcInteriorityRead.js';
import { printRecordOf } from '../../../src/domain/display/printRecord.js';
import { wantOnPrices } from '../../../src/domain/display/wantOnPrices.js';
import { isChosen } from '../../../src/domain/people/chosenLines.js';
import { withPeopleShown } from '../../../src/domain/people/linesThatFit.js';
import { isLineOfIntent } from '../../../src/domain/people/wantsThatFit.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { rulerChoicesOf } from '../../../src/domain/townEdit/rulerChoose.js';
import { personAttributeOptions, typedWant } from '../../../src/domain/townEdit/personAttribute.js';
import { applyUserEdit } from '../../../src/domain/userEdits.js';
import { personOf } from '../../../src/components/new/tabs/peopleView.js';
import { buildViewModel } from '../../../src/pdf/lib/viewModel.js';
import { bornAs, bornUnder, loadGenerationLawPayloads } from '../../helpers/round1Births.js';

/** @type {any[]} */ let towns = [];
/** @type {any[]} */ let onTheRoad = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  towns = Array.from({ length: 12 }, (_, i) => bornAs('town', `chosen-want-${i + 1}`));
  onTheRoad = [6, 12, 14].map((i) => bornAs('city', `chosen-road-${i}`, { tradeRouteAccess: 'crossroads' }));
}, 90000);

vi.setConfig({ testTimeout: 90000 }); // each case takes many settlements through the door
const cardOf = (/** @type {any} */ s, /** @type {string} */ id) => s.npcs.find((/** @type {any} */ n) => n.id === id);
const change = (/** @type {any} */ s, /** @type {any} */ asked) => { const r = /** @type {any} */ (applyTownChange({ id: 'save-1', settlement: s }, asked)); expect(r.ok, JSON.stringify(asked) + r.code).toBe(true); return r; };
const step = (/** @type {any} */ s, /** @type {any} */ asked) => change(s, asked).town.settlement;
const setGoal = (/** @type {any} */ s, /** @type {string} */ id, /** @type {'short' | 'long'} */ part, /** @type {Record<string, string>} */ to) => step(s, { kind: 'set-person-attribute', id, attribute: 'goal', part, ...to });
const offered = (/** @type {any} */ s, /** @type {string} */ id, /** @type {'short' | 'long'} */ part) => /** @type {string[]} */ (/** @type {any} */ (personAttributeOptions(s, id, 'goal', { part })).options ?? []);
/** A want of now as the person's page, the People page and the print say it. */
const printed = (/** @type {any} */ s, /** @type {string} */ id) => {
  const page = /** @type {any} */ (withPeopleShown(s));
  const print = /** @type {any} */ (printRecordOf(s, { audience: 'owner' }));
  const row = /** @type {any} */ (buildViewModel({ settlement: print, phase: 'canon' })).npcs;
  const of = (Array.isArray(row) ? row : Object.values(row).flat()).find((/** @type {any} */ n) => n?.id === id || n?.name === cardOf(s, id).name);
  return [/** @type {any} */ (npcGoalShownOf(page, cardOf(page, id))).goal.short, personOf(cardOf(page, id), { page, town: page, reader: false, placeNames: null, canAuthorNpc: true, editMode: false }).wants[0], JSON.stringify(of)];
};
const stands = (/** @type {any} */ s, /** @type {string} */ id, /** @type {string} */ words) => {
  const [page, people, print] = printed(s, id);
  expect([page, people]).toEqual([words, words]);
  expect(print).toContain(JSON.stringify(words).slice(1, -1));
};

describe('a want its maker set', () => {
  test('picked of growth, it stands when the road is cut', () => {
    let read = 0;
    for (const s of onTheRoad) {
      const keeper = s.npcs.find((/** @type {any} */ n) => n.institution?.key === 'Coaching inn');
      const picked = keeper && offered(s, keeper.id, 'short').find((o) => /good times at|more hands at|one more pair of hands|^Win new business/.test(o));
      if (!picked) continue;
      read += 1;
      const after = step(setGoal(s, keeper.id, 'short', { value: picked }), { kind: 'change-place', route: 'isolated' });
      stands(after, keeper.id, picked);
      expect(isChosen(cardOf(after, keeper.id), 'goal.short')).toBe(true);
      // the same want, dealt and not picked, is said otherwise there
      const { _userEdits: _own, ...dealt } = cardOf(after, keeper.id);
      expect(/** @type {any} */ (npcGoalShownOf(after, cardOf(withPeopleShown({ ...after, npcs: after.npcs.map((/** @type {any} */ n) => (n.id === keeper.id ? dealt : n)) }), keeper.id))).goal.short).not.toBe(picked);
    }
    expect(read).toBeGreaterThan(0);
  });

  test('typed in the words of good times, it stands where trade is slow', () => {
    let read = 0;
    const words = 'Take on more hands at the kilns by the ford, and keep them busy all season.';
    for (const s of towns) {
      const slow = s.npcs.find((/** @type {any} */ n) => n.institution?.kind === 'house' && wantOnPrices(words, s, n.institution.key) !== words);
      if (!slow) continue;
      read += 1;
      stands(setGoal(s, slow.id, 'short', { typed: words }), slow.id, words);
      // one typed before the mark was kept has no intent beside it, and stands too
      const older = { ...slow, goal: { long: slow.goal.long, short: words, intent: { long: slow.goal.intent.long } } };
      expect(/** @type {any} */ (npcGoalShownOf(s, older)).goal.short).toBe(words);
      expect(/** @type {any} */ (npcGoalShownOf(s, { ...slow, goal: { ...slow.goal, short: words } })).goal.short).not.toBe(words);
    }
    expect(read).toBeGreaterThan(0);
  });

  test('picked of a place in a power, it stands when the places move, and is dealt again only where the one it names is gone', () => {
    let read = 0;
    let gone = 0;
    for (const s of towns) for (const f of s.powerStructure.factions) {
      const at = (/** @type {number} */ rank) => s.npcs.find((/** @type {any} */ n) => n.memberships?.some((/** @type {any} */ m) => m.power === f.faction && m.rank === rank));
      const [first, second, third] = [at(1), at(2), at(3)];
      const line = gone < 2 && third && offered(s, second.id, 'short').find((o) => o.includes(first.name) && isLineOfIntent(o, { family: 'RANK', kind: 'climb' }, 'short'));
      if (!line) continue;
      read += 1;
      const mine = setGoal(s, second.id, 'short', { value: line });
      // the one it names is gone: it is dealt again, bears no mark, and the maker is told
      const r = change(mine, { kind: 'remove-person', id: first.id });
      const anew = cardOf(r.town.settlement, second.id);
      expect(anew.goal.short).not.toBe(line);
      expect(isChosen(anew, 'goal.short')).toBe(false);
      expect(r.delta.some((/** @type {any} */ l) => l.thing.kind === 'person' && l.thing.id === second.id && l.field === 'goal')).toBe(true);
      // the places have moved: the one it names is here, and stands above them no more
      const words = line.replaceAll(first.name, third.name);
      const card = cardOf(mine, second.id);
      const moved = { ...card, goal: { ...card.goal, short: words, intent: { ...card.goal.intent, short: { ...card.goal.intent.short, target: { kind: 'npc', id: third.id } } } } };
      const { _userEdits: _own, _authored: _by, ...dealt } = moved;
      const withCard = (/** @type {any} */ x) => ({ ...mine, npcs: mine.npcs.map((/** @type {any} */ n) => (n.id === second.id ? x : n)) });
      // a step that moves somebody's place, by which a dealt want of that place goes
      for (const asked of [{ kind: 'add-crisis', type: 'politically_fractured' }, { kind: 'choose-ruler', power: rulerChoicesOf(mine).filter((/** @type {any} */ o) => !o.on).at(-1)?.id }, ...s.institutions.slice(-3).map((/** @type {any} */ i) => ({ kind: 'remove-institution', name: i.name }))]) {
        const [one, two] = [dealt, moved].map((x) => /** @type {any} */ (applyTownChange({ id: 'save-1', settlement: withCard(x) }, asked)));
        const there = one.ok && [second, third].every((n) => cardOf(one.town.settlement, n.id)) && one.town.settlement.powerStructure.factions.some((/** @type {any} */ x) => x.faction === f.faction);
        if (!there || cardOf(one.town.settlement, second.id).goal.short === words) continue;
        gone += 1;
        expect(cardOf(two.town.settlement, second.id).goal.short, asked.kind).toBe(words);
      }
    }
    expect(read).toBeGreaterThan(0);
    expect(gone).toBeGreaterThan(0);
  });

  test('beside one that is dealt again, the other that its maker picked stands, and the two are of two families', () => {
    let read = 0;
    for (const s of towns) for (const n of s.npcs) {
      const target = n.goal?.intent?.short?.target;
      if (target?.kind !== 'npc' || target.id === n.id || read >= 5) continue;
      const long = offered(s, n.id, 'long').find((o) => !o.includes(cardOf(s, target.id).name));
      if (!long) continue;
      read += 1;
      const mine = setGoal(s, n.id, 'long', { value: long });
      const after = cardOf(step(mine, { kind: 'remove-person', id: target.id }), n.id);
      expect(after.goal.long).toBe(long);
      expect(isChosen(after, 'goal.long')).toBe(true);
      expect(after.goal.short).not.toBe(n.goal.short);
      expect(after.goal.intent.short.family).not.toBe(after.goal.intent.long.family);
    }
    expect(read).toBeGreaterThan(2);
  });

  test('picked, and aimed at one it does not name, it stands when they go', () => {
    let read = 0;
    for (const s of towns) for (const f of s.powerStructure.factions) {
      const [first, second] = [1, 2].map((rank) => s.npcs.find((/** @type {any} */ n) => n.memberships?.some((/** @type {any} */ m) => m.power === f.faction && m.rank === rank)));
      const line = read < 3 && second && offered(s, first.id, 'long').find((o) => /^Stay at the head of/.test(o));
      if (!line) continue;
      const mine = setGoal(s, first.id, 'long', { value: line });
      if (cardOf(mine, first.id).goal.intent.long.target?.id !== second.id) continue;
      read += 1;
      expect(cardOf(step(mine, { kind: 'remove-person', id: second.id }), first.id).goal.long).toBe(line);
    }
    expect(read).toBeGreaterThan(0);
  });

  test('typed, it is never dealt again: over a want of one who goes, and naming them, which is told', () => {
    const s = towns[0];
    const n = s.npcs.find((/** @type {any} */ p) => p.goal?.intent?.short?.target?.kind === 'npc' && p.goal.intent.short.target.id !== p.id) ?? towns[1].npcs[0];
    const target = n.goal.intent.short.target.id;
    // as the page's inline line writes it: the forge's intent stays beside the maker's words
    for (const words of ['Plant a pear tree by the wall', `Dance with ${cardOf(s, target).name} at midsummer`]) {
      const mine = structuredClone(s);
      applyUserEdit(cardOf(mine, n.id), 'goal.short', words, { editedAt: '2026-01-01T00:00:00.000Z' });
      expect(typedWant(cardOf(mine, n.id), 'short')).toBe(true);
      const r = change(mine, { kind: 'remove-person', id: target });
      expect(cardOf(r.town.settlement, n.id).goal.short).toBe(words);
      expect(r.left.some((/** @type {any} */ l) => l.cause === 'makers_words_name_removed' && l.thing.id === n.id)).toBe(/midsummer/.test(words));
    }
  });

  test('picked or typed in a crisis, it stands when who the crisis touches is cast again, and a typed one when the crisis is lifted', () => {
    let [cast, moved, inline, lifted] = [0, 0, 0, 0];
    const typed = 'Mend the old boat';
    for (const [i, type] of /** @type {Array<[number, string]>} */ ([[1, 'under_siege'], [2, 'famine'], [3, 'occupied'], [4, 'infiltrated'], [7, 'recently_betrayed']])) {
      const s = bornUnder('town', `chosen-crisis-${i}`, type);
      const roles = (/** @type {any} */ x) => JSON.stringify([x.stress].flat().map((/** @type {any} */ e) => e?.cast?.roles));
      const isPart = (/** @type {any} */ n) => String(n?.goal?.intent?.short?.kind).startsWith(`${type}:`);
      for (const gone of s.npcs.filter((/** @type {any} */ p) => p.memberships?.some((/** @type {any} */ m) => m.rank === 1)).slice(0, 8)) {
        const after = step(s, { kind: 'remove-person', id: gone.id });
        if (roles(after) === roles(s)) continue;
        cast += 1;
        // whom the recast gives a want because of the crisis, or takes one from: the same step leaves them the one their maker set
        for (const n of s.npcs.filter((/** @type {any} */ p) => p.id !== gone.id && isPart(p) !== isPart(cardOf(after, p.id))).slice(0, 2)) {
          const picked = offered(s, n.id, 'short').find((o) => !o.includes(gone.name));
          if (!picked) continue;
          moved += 1;
          for (const [words, to] of /** @type {Array<[string, Record<string, string>]>} */ ([[picked, { value: picked }], [typed, { typed }]])) {
            expect(cardOf(step(setGoal(s, n.id, 'short', to), { kind: 'remove-person', id: gone.id }), n.id).goal.short).toBe(words);
          }
        }
        // and typed on the page's inline line, with the crisis's own want still stored beside it, by one who has no part in it any more
        for (const n of s.npcs.filter((/** @type {any} */ p) => p.id !== gone.id && isPart(p) && !isPart(cardOf(after, p.id)))) {
          const mine = structuredClone(s);
          applyUserEdit(cardOf(mine, n.id), 'goal.short', typed, { editedAt: '2026-01-01T00:00:00.000Z' });
          inline += 1;
          expect(cardOf(step(mine, { kind: 'remove-person', id: gone.id }), n.id).goal.short).toBe(typed);
        }
      }
      // as the page's inline line writes it: the crisis's own want is stored beside the maker's words
      for (const n of s.npcs.filter(isPart)) {
        const mine = structuredClone(s);
        applyUserEdit(cardOf(mine, n.id), 'goal.short', typed, { editedAt: '2026-01-01T00:00:00.000Z' });
        const calm = /** @type {any} */ (applyTownChange({ id: 'save-1', settlement: mine }, { kind: 'remove-crisis', type }));
        const there = calm.ok && cardOf(calm.town.settlement, n.id);
        if (!there) continue;
        lifted += 1;
        expect(there.goal.short).toBe(typed);
      }
    }
    expect(cast).toBeGreaterThan(1);
    expect(moved).toBeGreaterThan(1);
    expect(inline).toBeGreaterThan(0);
    expect(lifted).toBeGreaterThan(2);
  });
});

describe('the page of one person', () => {
  test('offers no want that the prices of the settlement would say otherwise', () => {
    let slow = 0;
    /** @type {string[]} */ const moved = [];
    for (const s of towns) for (const n of s.npcs) {
      const house = n.institution?.key;
      if (n.institution?.kind !== 'house' || wantOnPrices('Win new business for the house beyond the people who already come.', s, house) === 'Win new business for the house beyond the people who already come.') continue;
      slow += 1;
      for (const part of /** @type {const} */ (['short', 'long'])) for (const o of offered(s, n.id, part)) if (wantOnPrices(o, s, house) !== o) moved.push(`${n.title}: ${o}`);
    }
    expect(slow).toBeGreaterThan(3);
    expect(moved).toEqual([]);
  });
});
