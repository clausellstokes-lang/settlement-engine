/**
 * chosenLinesPoints.test.js: ONE CASE FOR EACH WAY A MAKER'S LINE WAS LOST. A chosen hook whose guard is gone, a chosen want beside a crisis, a want for life
 * beside a new want for now, a want beside a new secret, a line that names whom a change took away; and what the page offers, the door takes.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { listedAlike } from '../../../src/components/townPages/readyHand.js';
import { collectPlotHooksShown } from '../../../src/domain/dossier/storedHookShown.js';
import { constraintShown } from '../../../src/domain/display/churchLinesElsewhere.js';
import { dealingShown } from '../../../src/domain/display/dealingShown.js';
import { npcOnImportsOf } from '../../../src/domain/display/npcInteriorityRead.js';
import { isChosen, isPicked, markChosen } from '../../../src/domain/people/chosenLines.js';
import { withPeopleShown } from '../../../src/domain/people/linesThatFit.js';
import { personAttributeOptions } from '../../../src/domain/townEdit/personAttribute.js';
import { DEALING_TWINS } from '../../../src/data/people/dealingTwins.js';
import { TITLE_PRESENTATIONS } from '../../../src/data/people/titleSecretsPresentations.js';
import { SIZES, bornAs, loadGenerationLawPayloads } from '../../helpers/round1Births.js';
import { cardOf, stepOf } from '../../helpers/chosenWalk.js';
import { collectSeedFailures, expectNoSeedFailures } from '../../helpers/seedFailures.js';

/** @typedef {Record<string, any>} Rec */
/** @type {Rec[]} */ let births = [];
beforeAll(async () => { await loadGenerationLawPayloads(); births = [1, 2].flatMap((i) => SIZES.map((size) => bornAs(size, `points-${size}-${i}`, { selectedStressesRandom: false }))); }, 120000);
const set = (/** @type {Rec} */ s, /** @type {string} */ id, /** @type {Rec} */ change) => { const done = stepOf(s, { kind: 'set-person-attribute', id, ...change }); expect(done, JSON.stringify(change)).not.toBeNull(); return /** @type {NonNullable<typeof done>} */ (done); };
const wants = (/** @type {Rec} */ s, /** @type {string} */ id, /** @type {'short' | 'long'} */ part) => /** @type {any} */ (personAttributeOptions(s, id, 'goal', { part })).options;
const people = () => births.flatMap((s) => s.npcs.filter((/** @type {Rec} */ n) => n.category && n.goal?.short).map((/** @type {Rec} */ n) => ({ s, id: String(n.id) })));

describe('what a maker set on a card', () => {
  test('a hook that needs a guard stands on Plot hooks when the guard is gone', () => {
    const line = 'They have not told the guard that they know who committed the crime it is looking into.';
    const s = births.find((x) => x.tier === 'town'); const n = s?.npcs[0];
    const card = { ...n, plotHooks: [line] };
    markChosen(card, ['plotHooks.0'], n, { picked: true });
    const bare = { ...s, institutions: s?.institutions.filter((/** @type {Rec} */ i) => !/watch|garrison|guard|militia|barracks|mercenar|hired|citadel|patrol|warden/i.test(i.name)) };
    const shown = (/** @type {Rec} */ c) => collectPlotHooksShown(withPeopleShown({ ...bare, npcs: [c, ...(s?.npcs ?? []).slice(1)] })).some((/** @type {Rec} */ h) => h.text === line);
    expect(shown(card)).toBe(true);
  });
  test('a manner, and a limit of what must be bought in, stand under a siege and on other imports', () => {
    const [look, twin] = /** @type {[string, any]} */ (Object.entries(DEALING_TWINS).find(([, t]) => t.excludes?.includes('crisis: under_siege')));
    const behaviour = Object.values(TITLE_PRESENTATIONS).flat().find((/** @type {any} */ r) => r.impression === look)?.behaviour;
    const n = { presentation: { impression: look, behaviour }, activeConstraint: 'Must buy in timber at prices set somewhere else.' };
    const mine = structuredClone(n);
    markChosen(mine, ['presentation.behaviour', 'activeConstraint'], n, { picked: true });
    const s = { stress: [{ type: 'under_siege' }], stressors: [{ type: 'under_siege' }], config: { stressTypes: ['under_siege'] }, economicState: { primaryImports: [] } };
    expect([dealingShown(n, s), npcOnImportsOf(s, n).activeConstraint]).toEqual([twin.behaviour, '']);
    expect([dealingShown(mine, s), npcOnImportsOf(s, mine).activeConstraint]).toEqual([behaviour, n.activeConstraint]);
    expect(constraintShown(mine.activeConstraint, /** @type {any} */ (s), mine)).toBe(n.activeConstraint);
  });
  test('a chosen want stands when a crisis comes to the settlement', () => {
    let read = 0;
    expectNoSeedFailures(collectSeedFailures(births.map((_, i) => i), (i) => {
      let s = births[i];
      /** @type {Array<[string, string]>} */ const chosen = [];
      for (const n of s.npcs.slice(0, 10)) { const value = n.goal?.short && wants(s, n.id, 'short')[3]; if (value) { s = set(s, n.id, { attribute: 'goal', part: 'short', value }).s; chosen.push([n.id, cardOf(s, n.id).goal.short]); } }
      const after = stepOf(s, { kind: 'add-crisis', type: 'plague_onset' });
      if (!after) return;
      read += chosen.length;
      expect(chosen.map(([id]) => [id, cardOf(after.s, id).goal.short])).toEqual(chosen);
    }), 'no chosen want gives way to a crisis');
    expect(read).toBeGreaterThan(40);
  }, 120000);
  test('a chosen want for life stands beside a want for now of its own family, and is named as what is left', () => {
    let read = 0;
    for (const { s, id } of people()) {
      for (const value of wants(s, id, 'long').slice(0, 12)) {
        const one = set(s, id, { attribute: 'goal', part: 'long', value }).s;
        const family = cardOf(one, id).goal.intent.long.family;
        const short = wants(one, id, 'short').find((/** @type {string} */ v) => cardOf(set(one, id, { attribute: 'goal', part: 'short', value: v }).s, id).goal.intent.short.family === family);
        if (!short) continue;
        const two = set(one, id, { attribute: 'goal', part: 'short', value: short });
        expect(cardOf(two.s, id).goal.long).toBe(cardOf(one, id).goal.long);
        expect(isPicked(cardOf(two.s, id), 'goal.long')).toBe(true);
        expect(two.left.map((l) => l.cause)).toContain('goal_unfit');
        read += 1;
        break;
      }
      if (read >= 6) break;
    }
    expect(read).toBeGreaterThanOrEqual(6);
  }, 120000);
  test('a chosen want stands beside a new secret that the forge would refuse it for', () => {
    let refused = 0;
    for (const { s, id } of people()) {
      const card = cardOf(s, id);
      if (card.goal.intent?.short?.family !== 'PERSONALITY') continue;
      const own = /** @type {Rec} */ (structuredClone(s)); markChosen(cardOf(own, id), ['goal.short'], card, { picked: true });
      for (const value of /** @type {any} */ (personAttributeOptions(s, id, 'secret')).options) {
        if (cardOf(set(s, id, { attribute: 'secret', value }).s, id).goal.short === card.goal.short) continue;
        const done = set(own, id, { attribute: 'secret', value });
        expect(cardOf(done.s, id).goal.short).toBe(card.goal.short);
        expect(done.left.map((l) => l.cause)).toContain('goal_unfit');
        refused += 1;
        break;
      }
      if (refused >= 2) break;
    }
    expect(refused).toBeGreaterThan(0);
  }, 120000);
  test('a line that names whom a change took away: a typed one stands and is told, a chosen secret is dealt again and its mark goes', () => {
    const s = /** @type {Rec} */ (births.find((x) => x.tier === 'town'));
    const [a, b, gone] = s.npcs.filter((/** @type {Rec} */ n) => n.secret?.what).slice(-3);
    const words = `Owes ${gone.name} more than anybody knows`;
    const typed = set(s, a.id, { attribute: 'secret', typed: words }).s;
    const chosen = { ...typed, npcs: typed.npcs.map((/** @type {Rec} */ n) => { if (n.id !== b.id) return n; const c = structuredClone({ ...n, secret: { what: `${words}, and pays in silence`, stakes: 'Their good name' } }); markChosen(c, ['secret.what', 'secret.stakes'], n, { picked: true }); return c; }) };
    const after = /** @type {NonNullable<ReturnType<typeof stepOf>>} */ (stepOf(chosen, { kind: 'remove-person', id: gone.id }));
    expect(cardOf(after.s, a.id).secret.what).toBe(words);
    expect(after.left).toContainEqual({ thing: { kind: 'person', id: a.id }, cause: 'makers_words_name_removed', where: 'secret.what' });
    expect(String(cardOf(after.s, b.id).secret?.what)).not.toContain(gone.name);
    expect(isChosen(cardOf(after.s, b.id), 'secret.what')).toBe(false);
  });
  test('typed words that name an institution that is gone stand, and are told', () => {
    const s = /** @type {Rec} */ (births.find((x) => x.tier === 'town'));
    const [a, b] = s.npcs; const house = s.institutions.find((/** @type {Rec} */ i) => ![a, b].some((n) => n.institution?.key === i.name) && /^[A-Z][a-z]+(?: [a-z]+)*$/.test(i.name) && !i.required);
    const words = `Wants to buy ${house.name} before winter`;
    const after = /** @type {NonNullable<ReturnType<typeof stepOf>>} */ (stepOf(set(s, a.id, { attribute: 'hook', typed: words }).s, { kind: 'remove-institution', name: house.name }));
    expect(cardOf(after.s, a.id).plotHooks[0]).toBe(words);
    expect(after.left).toContainEqual({ thing: { kind: 'person', id: a.id }, cause: 'makers_words_name_removed', where: 'plotHooks.0' });
  });
});

describe('what the page of one person offers', () => {
  test('is what the door takes, in a settlement whose lines are printed anew', () => {
    let [pressed, onOneAlone] = [0, 0];
    const offers = (/** @type {Rec} */ x, /** @type {string} */ id, /** @type {string} */ attribute) => /** @type {any} */ (personAttributeOptions(x, id, attribute));
    for (const born of births.filter((x) => x.npcs.length > 3)) for (const [attribute, lay] of /** @type {Array<[string, (n: Rec, o: string) => Rec]>} */ ([['hook', (n, o) => ({ ...n, plotHooks: [o] })], ['secret', (n, o) => ({ ...n, secret: { ...n.secret, what: o } })]])) {
      // as saved before: a second person holds a line that the first is offered and that every page prints otherwise on the second
      const [a, b] = [born.npcs[0], born.npcs[2]];
      const withLine = (/** @type {string} */ o) => ({ ...born, npcs: born.npcs.map((/** @type {Rec} */ n) => (n === b ? lay(n, o) : n)) });
      const held = offers(born, a.id, attribute).options.slice(0, 60).find((/** @type {string} */ o) => { const page = cardOf(withPeopleShown(withLine(o)), b.id); return JSON.stringify(lay(page, o)) !== JSON.stringify(page); });
      if (!held) continue;
      const s = withLine(held);
      const [shown, stored] = [withPeopleShown(s), s].map((x) => offers(x, a.id, attribute));
      const offered = shown.options.filter((/** @type {string} */ o) => listedAlike(o, shown, stored));
      onOneAlone += shown.options.length - offered.length;
      for (const value of offered.filter((/** @type {string} */ _, /** @type {number} */ k) => k % 7 === 0)) { set(s, a.id, { attribute, value }); pressed += 1; }
      for (const value of shown.options.filter((/** @type {string} */ o) => !offered.includes(o))) expect(stepOf(s, { kind: 'set-person-attribute', id: a.id, attribute, value }), value).toBeNull();
    }
    expect(onOneAlone, 'lines that only the printed one lists, which the door would refuse').toBeGreaterThan(2);
    expect(pressed).toBeGreaterThan(20);
  }, 180000);
});
