/** @vitest-environment jsdom */
/** The second pass, sheet 8, row 798: what went wrong with a settlement stands under it, a plain line with no box. */
import { describe, test, expect, afterEach, beforeEach } from 'vitest';
import { render, cleanup, screen } from '@testing-library/react';
import { SettlementCard } from '../../src/components/settlements/SettlementCard.jsx';
import { RowError } from '../../src/components/settlements/rowError.js';
import { useStore } from '../../src/store/index.js';

afterEach(cleanup);
beforeEach(() => { useStore.setState({ getSettlementDeletionBlock: () => null, getCampaignMembershipBlock: () => null }); });
const save = (id) => ({ id, name: id, tier: 'village', settlement: { name: id } });

describe('a row\'s own error', () => {
  test('stands under the row it names and no other', () => {
    const { container } = render(
      <RowError.Provider value={{ saveId: 'b', text: 'That change could not be saved.' }}>
        <table><tbody>
          {['a', 'b'].map((id) => <SettlementCard key={id} s={save(id)} allModifiers={new Map()} campaigns={[]} />)}
        </tbody></table>
      </RowError.Provider>,
    );
    const alert = screen.getByRole('alert');
    expect(alert.textContent).toBe('That change could not be saved.');
    expect(alert.style.border, 'no box').toBe('');
    const rows = [...container.querySelectorAll('tbody > tr')];
    expect(rows.indexOf(alert.closest('tr'))).toBe(2);
  });
});
