/** tieLineShown.test.js: the line under a tie between two powers, beside the other ties (SLIPS POWER, the second round: a settlement saved before). */
import { expect, test } from 'vitest';
import { tieLineShown } from '../../../src/domain/display/tieLineShown.js';

const LINE = 'The Merchants and the Artisans vote together against the Gentry, then fight over who keeps the profit.';
const VOTE = { pair: ['Merchants', 'Artisans'], type: 'tense', narrative: LINE };
const town = (...ties) => ({ powerStructure: { factionRelationships: [VOTE, ...ties] } });

test('nobody votes against a power they are bound to', () => {
  for (const type of ['dependent', 'symbiotic']) for (const pair of [['Gentry', 'Merchants'], ['Artisans', 'Gentry']]) {
    expect(tieLineShown(LINE, VOTE, town({ pair, type }))).toBe('The Merchants and the Artisans vote together whenever trade is at stake, then fight over who keeps the profit.');
  }
});
test('beside any other tie, and where no settlement is handed, the line stands', () => {
  expect(tieLineShown(LINE, VOTE, town({ pair: ['Gentry', 'Merchants'], type: 'tense' }, { pair: ['Gentry', 'Religion'], type: 'dependent' }))).toBe(LINE);
  expect(tieLineShown(LINE)).toBe(LINE);
  expect(tieLineShown(undefined)).toBeUndefined();
});
