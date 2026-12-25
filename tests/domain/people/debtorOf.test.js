/**
 * debtorOf.test.js: who owes, read off a stored tie, is the one the tie's own sentence names as owing: for every kind of debt, whichever end
 * it is stored from and whichever way round it is written.
 */
import { describe, expect, test } from 'vitest';
import { HANDLER_TIE_ARCHETYPES, REVERSED_TIE, STRESS_ECONOMIC_EFFECTS } from '../../../src/data/npcData.js';
import { debtorFirst, debtorOf } from '../../../src/data/people/debtorOf.js';
import { debtTruthOf } from '../../../src/domain/rumors/rumourEdits.js';

const KINDS = Object.entries({ ...STRESS_ECONOMIC_EFFECTS, ...HANDLER_TIE_ARCHETYPES }).filter(([, kind]) => kind.type === 'debtor_creditor');
const card = (/** @type {string} */ id, /** @type {string} */ category, /** @type {string} */ owes = '') => ({ id, name: `${id} of here`, category, secret: owes ? { what: `Owes ${owes} of here a debt nobody knows of` } : null });

describe('who owes', () => {
  test('is the one the sentence names first, for every kind, category, direction and secret', () => {
    expect(KINDS.length).toBeGreaterThan(5);
    let read = 0;
    for (const [archetypeKey, kind] of KINDS) for (const [x, y] of [['government', 'economy'], ['economy', 'government'], ['religious', 'economy']]) for (const secret of ['', 'a', 'b']) for (const proseVariant of [0, 3, REVERSED_TIE, REVERSED_TIE + 5]) {
      const [a, b] = [card('a', x, secret === 'a' ? 'b' : ''), card('b', y, secret === 'b' ? 'a' : '')];
      const tie = { from: 'a', to: 'b', type: kind.type, archetypeKey, proseVariant };
      const debtor = kind.desc.ends(a, b, proseVariant)[0].id;
      expect(debtorOf(tie, (id) => ({ a, b })[id]), `${archetypeKey} ${x}>${y} ${secret} ${proseVariant}`).toBe(debtor);
      expect(debtorFirst([tie], [a, b])[0].from).toBe(debtor);
      read += 1;
    }
    expect(read).toBeGreaterThan(150);
  });
  test('the stored tie is not written on, and a tie of another kind comes back as it is', () => {
    const [a, b] = [card('a', 'economy'), card('b', 'government')];
    const debt = Object.freeze({ from: 'a', to: 'b', type: 'debtor_creditor', archetypeKey: 'gov_econ_dependence', proseVariant: 1 });
    const other = Object.freeze({ from: 'a', to: 'b', type: 'ally', archetypeKey: 'wary_alliance', proseVariant: 1 });
    const [turned, same] = debtorFirst([debt, other], [a, b]);
    expect([turned.from, turned.to, debt.from]).toEqual(['b', 'a', 'a']);
    expect(same).toBe(other);
    // a rumour that the ruler owes the lender is true; the other way round it is not
    expect(debtTruthOf(debtorFirst([debt], [a, b]), 'b', 'a').kind).toBe('true');
    expect(debtTruthOf(debtorFirst([debt], [a, b]), 'a', 'b').kind).not.toBe('true');
  });
});
