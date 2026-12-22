/**
 * debtPaymentNotInTheList.test.js: the reader of an account's credit rows asks for no row of a debt's payment (migration
 * 246): the pair comes to nought, and is no gift and no use.
 */
import { expect, it, vi } from 'vitest';

const ROWS = [
  { id: '1', kind: 'grant', amount: 30, source: 'monthly_allowance' },
  { id: '2', kind: 'spend', amount: 20, source: 'debt_payment' },
  { id: '3', kind: 'grant', amount: 20, source: 'debt_payment' },
  { id: '4', kind: 'spend', amount: 5, source: 'narrative' },
];
vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  supabase: {
    auth: { getUser: async () => ({ data: { user: { id: 'u1' } } }) },
    from: () => {
      let rows = ROWS;
      const query = {
        select: () => query, eq: () => query, order: () => query,
        neq: (column, value) => { rows = rows.filter((r) => r[column] !== value); return query; },
        limit: async () => ({ data: rows, error: null }),
      };
      return query;
    },
  },
}));

it('the list of an account\'s credits holds its gifts and its uses alone', async () => {
  const { fetchRecentTransactions } = await import('../../src/lib/creditLedger.js');
  expect((await fetchRecentTransactions()).map((r) => r.id)).toEqual(['1', '4']);
});
