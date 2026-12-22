/** @vitest-environment jsdom */
/**
 * The second pass, sheet 8, rows 767, 768, 785, 786 and 803: what the Library says of a frozen settlement and a frozen
 * campaign. A promise about deletion: the date is the row's own, and a settlement whose PDF was bought is never told it
 * will be deleted (migrations 024 and 165).
 */
import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest';
const reading = vi.hoisted(() => ({ answer: () => Promise.resolve(false) }));
vi.mock('../../src/lib/dossierEntitlements.js', () => ({
  fetchDossierBought: () => reading.answer(),
  fetchHasDossierEntitlement: () => reading.answer().then((a) => a === true),
}));
import { render, cleanup, screen, waitFor } from '@testing-library/react';
import { SettlementCard } from '../../src/components/settlements/SettlementCard.jsx';
import { CampaignFolder } from '../../src/components/settlements/CampaignFolder.jsx';
import { useStore } from '../../src/store/index.js';

// The campaign runtime is not loaded here; the card asks it only whether a delete is blocked.
beforeEach(() => { useStore.setState({ getSettlementDeletionBlock: () => null, getCampaignMembershipBlock: () => null }); });
afterEach(() => { cleanup(); reading.answer = () => Promise.resolve(false); });

const frozen = {
  id: 's1', name: 'Ashford', tier: 'village', accessState: 'inactive_plan', inactiveReason: 'plan_downgraded',
  retentionExpiresAt: '2027-03-21T14:05:00Z', settlement: { name: 'Ashford' },
};
const card = (props = {}) => render(
  <table><tbody>
    <SettlementCard s={frozen} allModifiers={new Map()} campaigns={[]} canReactivate={false} {...props} />
  </tbody></table>,
);

describe('a frozen settlement says what happens to it', () => {
  const kept = 'Frozen. Reactivate it before 21 March 2027, or it is deleted, unless you bought its PDF.';

  test('not bought: reactivate before the date, or it is deleted', async () => {
    const { container } = card();
    await waitFor(() => expect(container.textContent).toContain('Frozen. Reactivate it before 21 March 2027, or it is deleted.'));
  });

  test('bought: never told it is deleted', async () => {
    reading.answer = () => Promise.resolve(true);
    const { container } = card();
    // anchored: this file reads words that stand in this same rendering or source, so an empty one reds there.
    await waitFor(() => expect(container.textContent).not.toContain('deleted'));
    expect(container.textContent).toContain('Frozen.');
  });

  test('a reading still on its way, or failed, is not a "no"', async () => {
    reading.answer = () => new Promise(() => {});
    expect(card().container.textContent).toContain(kept);
    cleanup();
    reading.answer = () => Promise.resolve(null);
    const { container } = card();
    await Promise.resolve();
    expect(container.textContent).toContain(kept);
  });

  test('the row is not faded, so its lines are in the body\'s ink (row 803)', () => {
    const { container } = card();
    expect(container.querySelector('tr').style.opacity).toBe('1');
  });

  test('with the places taken, the line says how to get one back, and no Upgrade stands before launch', () => {
    card();
    expect(screen.getByText('You have 3 active settlements, the limit. Delete one, then reactivate this one.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /upgrade/i })).toBeNull();
  });
});

describe('a frozen campaign says what happens to it', () => {
  test('under its name: subscribe again before the date, or it is deleted', () => {
    const { container } = render(
      <CampaignFolder
        campaign={{ id: 'c1', name: 'The river campaign', accessState: 'inactive_plan', retentionExpiresAt: '2027-03-21T14:05:00Z' }}
        settlements={[]} allModifiers={new Map()} campaigns={[]} canManageCampaigns={false}
      />,
    );
    expect(container.textContent).toContain('Frozen. Subscribe to Cartographer again before 21 March 2027, or it is deleted.');
  });
});
