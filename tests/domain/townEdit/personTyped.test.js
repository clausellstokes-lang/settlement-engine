/**
 * THE MAKER'S OWN WORDS ON A PERSON'S LINES ((PT), the twenty-third chair's ruling of 17:05 UTC on 2026-12-19, re-ruled on the
 * owner's word of about 17:39 UTC; bounds and words passed at 17:25 UTC): src/domain/townEdit/personAttribute.js (`typed`) and
 * src/domain/townEdit/addPerson.js (`roleTyped`). Words equal to an option offered on the line are that option, the engine's
 * own; other words are printed as written at the option's place and read by nothing downstream, under the guard a typed name
 * passes, the line's bound never cutting an option; empty words empty the line. A typed role draws nothing, and the options
 * that need a known role are not offered under it.
 */
import { beforeAll, describe, expect, test, vi } from 'vitest';

vi.mock('../../../src/lib/civility.js', async (load) => {
  const real = await load();
  return { ...real, checkCivility: (t) => (String(t).includes('REFUSED-WORD') ? { blocked: true, version: 'test' } : real.checkCivility(t)) };
});

const { applyTownChange } = await import('../../../src/domain/townEdit/door.js');
const { personAttributeOptions } = await import('../../../src/domain/townEdit/personAttribute.js');
const { TYPED_BOUNDS, typedBound } = await import('../../../src/domain/townEdit/addPerson.js');
const { unlistedDifferences } = await import('../../helpers/townEditProof.js');
const { forgeTowns, frozenSave } = await import('./townEditTowns.js');

let s;
beforeAll(() => { s = forgeTowns()[5].settlement; }, 120_000);

/** The town with a blank person added; its id. */
function withBlank(change = { kind: 'add-person', role: 'the fishmonger', institution: null, name: 'Hilde Brook' }) {
  const added = applyTownChange(frozenSave(s), change);
  expect(added.ok, added.code).toBe(true);
  return { town: added.town.settlement, id: added.delta[0].thing.id };
}
const card = (town, id) => town.npcs.find((n) => n.id === id);
const step = (town, change) => applyTownChange(frozenSave(town), change);

describe('(PT) the maker\'s own words on a person\'s lines', () => {
  const LINES = [
    ['temperament', 'temperament', 'quietly stubborn', (c) => c.personality.dominant],
    ['temperament', 'flaw', 'holds a grudge', (c) => c.personality.flaw],
    ['goal', 'short', 'Mend the north wall before the rains', (c) => c.goal.short],
    ['goal', 'long', 'Raise a grandchild who never has to fish', (c) => c.goal.long],
    ['secret', null, 'Buried a stranger under the smokehouse floor', (c) => c.secret.what],
    ['presentation', null, 'Smells of brine and woodsmoke; laughs too loudly', (c) => c.presentation.behaviour],
    ['hook', null, 'Wants someone to find out who keeps cutting the nets', (c) => c.plotHooks[0]],
  ];
  test('each line takes the maker\'s words, printed as written at the option\'s place; nothing the delta does not list changes', () => {
    const { town, id } = withBlank();
    for (const [attribute, part, words, at] of LINES) {
      const result = step(town, { kind: 'set-person-attribute', id, attribute, ...(part ? { part } : {}), typed: `  ${words}  ` });
      expect(result.ok, `${attribute} ${part}: ${result.code}`).toBe(true);
      expect(at(card(result.town.settlement, id)), `${attribute} ${part}`).toBe(words);
      // round 2, after: words a maker wrote for a line that a change would deal again are marked as theirs beside it (`townPlaces.chosen`)
      const marked = result.delta.filter((l) => l.thing.name === 'townPlaces');
      expect(result.delta.filter((l) => !marked.includes(l))).toEqual([expect.objectContaining({ op: 'change', thing: { kind: 'person', id }, cause: 'attribute_typed' })]);
      expect(marked).toHaveLength(['goal', 'constraint', 'secret', 'presentation', 'hook'].includes(attribute) ? 1 : 0);
      expect(unlistedDifferences(town, result.town.settlement, result.delta), `${attribute} ${part}`).toEqual([]);
    }
  });

  test('a typed secret holds only its words, and a typed goal part drops that part\'s intent: read by nothing downstream', () => {
    const born = s.npcs.find((n) => n.secret?.stakes && n.goal?.intent?.short);
    const sec = step(s, { kind: 'set-person-attribute', id: born.id, attribute: 'secret', typed: 'Owes the ferryman a life' });
    expect(card(sec.town.settlement, born.id).secret).toEqual({ what: 'Owes the ferryman a life' });
    const goal = step(s, { kind: 'set-person-attribute', id: born.id, attribute: 'goal', part: 'short', typed: 'Sell the boat by midsummer' });
    const g = card(goal.town.settlement, born.id).goal;
    expect(g.short).toBe('Sell the boat by midsummer');
    expect(g.intent?.short).toBeUndefined();
    expect(g.long).toBe(born.goal.long);
  });

  test('words equal to an option offered on the line are that option, the engine\'s own, with all that follows', () => {
    const born = s.npcs.find((n) => (personAttributeOptions(s, n.id, 'temperament', { part: 'flaw' }).options || []).length);
    const option = personAttributeOptions(s, born.id, 'temperament', { part: 'flaw' }).options[0];
    const typed = step(s, { kind: 'set-person-attribute', id: born.id, attribute: 'temperament', part: 'flaw', typed: ` ${option} ` });
    const picked = step(s, { kind: 'set-person-attribute', id: born.id, attribute: 'temperament', part: 'flaw', value: option });
    expect(typed.ok).toBe(true);
    expect(typed.town.settlement).toEqual(picked.town.settlement);
    expect(typed.delta).toEqual(picked.delta);
  });

  test('empty words empty the line, which prints nothing', () => {
    const born = s.npcs.find((n) => n.plotHooks?.length && n.secret?.what);
    const hook = step(s, { kind: 'set-person-attribute', id: born.id, attribute: 'hook', typed: '   ' });
    expect(card(hook.town.settlement, born.id).plotHooks).toBeUndefined();
    const secret = step(s, { kind: 'set-person-attribute', id: born.id, attribute: 'secret', typed: '' });
    expect(card(secret.town.settlement, born.id).secret).toBeUndefined();
  });

  test('the guard a typed name passes: a line break, a control or an unseen character; past the bound; the civility guard', () => {
    const { town, id } = withBlank();
    const typed = (attribute, words, part) => step(town, { kind: 'set-person-attribute', id, attribute, ...(part ? { part } : {}), typed: words });
    expect(typed('hook', 'two\nlines').code).toBe('bad_words');
    expect(typed('hook', 'un\u200Bseen').code).toBe('bad_words');
    expect(typed('hook', 'bell\u0007').code).toBe('bad_words');
    expect(typed('hook', 'Ada REFUSED-WORD').code).toBe('words_refused');
    for (const [attribute, part, line] of [['temperament', 'temperament', 'temperament'], ['temperament', 'flaw', 'flaw'], ['goal', 'short', 'goal-short'], ['goal', 'long', 'goal-long'], ['secret', null, 'secret'], ['presentation', null, 'presentation'], ['hook', null, 'hook']]) {
      const bound = TYPED_BOUNDS[line];
      expect(typed(attribute, 'x'.repeat(bound), part).ok, line).toBe(true);
      expect(typed(attribute, 'x'.repeat(bound + 1), part), line).toEqual({ ok: false, code: 'words_too_long', detail: bound });
    }
    expect(TYPED_BOUNDS).toEqual({ role: 40, temperament: 120, flaw: 120, 'goal-short': 160, 'goal-long': 160, secret: 200, presentation: 160, hook: 180, constraint: 180 }); // RE-AIMED (REMOVING 1, (z)): the constraint's line joins them; (TRAIT CHOICES) a temperament's and a flaw's line holds several words
  });

  test('a bound never cuts an option: the line\'s bound is the longest option offered there where that is longer', () => {
    expect(typedBound('role', ['short'])).toBe(40);
    expect(typedBound('role', ['y'.repeat(44)])).toBe(44);
  });

  test('the hook: words typed or an option picked replace only the hook the line shows (the first); the others stay (the twenty-third chair, 18:13 UTC)', () => {
    const born = s.npcs.find((n) => n.plotHooks?.length && (personAttributeOptions(s, n.id, 'hook').options || []).length);
    const two = structuredClone(s);
    const held = two.npcs.find((n) => n.id === born.id);
    held.plotHooks = [born.plotHooks[0], 'A second hook the line does not show'];
    const typed = step(two, { kind: 'set-person-attribute', id: born.id, attribute: 'hook', typed: 'Owes the miller a favour' });
    expect(card(typed.town.settlement, born.id).plotHooks).toEqual(['Owes the miller a favour', 'A second hook the line does not show']);
    const option = personAttributeOptions(two, born.id, 'hook').options[0];
    const picked = step(two, { kind: 'set-person-attribute', id: born.id, attribute: 'hook', value: option });
    expect(card(picked.town.settlement, born.id).plotHooks).toEqual([option, 'A second hook the line does not show']);
    const emptied = step(two, { kind: 'set-person-attribute', id: born.id, attribute: 'hook', typed: '' });
    expect(card(emptied.town.settlement, born.id).plotHooks).toEqual(['A second hook the line does not show']);
  });

  test('the tie has no line of words: its other end stays a choice of person', () => {
    const { town, id } = withBlank();
    expect(step(town, { kind: 'set-person-attribute', id, attribute: 'tie', typed: 'anyone' }).code).toBe('not_an_option');
  });
});

describe('(PT) a role in the maker\'s own words', () => {
  test('a typed role draws nothing: the card has no category; the hook, presentation and secret are not offered; the rest are', () => {
    const { town, id } = withBlank({ kind: 'add-person', role: '  Keeper of the eel weir ', roleTyped: true, institution: null, name: 'Hilde Brook' });
    const c = card(town, id);
    expect(c.role).toBe('Keeper of the eel weir');
    expect(c.title).toBe('Keeper of the eel weir');
    expect(c).not.toHaveProperty('category'); // anchored: the same card is found to hold the typed role and title above
    for (const attribute of ['hook', 'presentation', 'secret']) expect(personAttributeOptions(town, id, attribute).options, attribute).toEqual([]);
    expect(personAttributeOptions(town, id, 'temperament', { part: 'flaw' }).options.length).toBeGreaterThan(0);
    // the lines still take the maker's words
    expect(step(town, { kind: 'set-person-attribute', id, attribute: 'secret', typed: 'Sold the weir twice' }).ok).toBe(true);
  });

  test('a role the simulator knows stays its own, typed or picked; a typed role is held by the guard and its bound', () => {
    const known = withBlank({ kind: 'add-person', role: 'the fishmonger', roleTyped: true, institution: null, name: 'Hilde Brook' });
    expect(card(known.town, known.id).category).toBeTruthy();
    const add = (role) => applyTownChange(frozenSave(s), { kind: 'add-person', role, roleTyped: true, institution: null, name: 'Hilde Brook' });
    expect(add('two\nlines').code).toBe('bad_words');
    expect(add('Ada REFUSED-WORD').code).toBe('words_refused');
    expect(add('r'.repeat(41))).toEqual({ ok: false, code: 'words_too_long', detail: 40 });
    expect(add('r'.repeat(40)).ok).toBe(true);
    expect(add('   ').code).toBe('unknown_role');
    // without the maker's word that a role is typed, an unknown role is refused as before
    expect(applyTownChange(frozenSave(s), { kind: 'add-person', role: 'Keeper of the eel weir', institution: null }).code).toBe('unknown_role');
  });
});
