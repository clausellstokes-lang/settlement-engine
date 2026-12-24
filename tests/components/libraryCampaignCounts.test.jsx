/** @vitest-environment jsdom */
/**
 * The second pass, sheet 8, rows 769, 770, 771, 775 and 778: a campaign under a search says and prints what it holds, not
 * what the search left.
 */
import { describe, test, expect, afterEach, beforeEach } from 'vitest';
import { render, cleanup, fireEvent, screen } from '@testing-library/react';
import { CampaignFolder } from '../../src/components/settlements/CampaignFolder.jsx';
import { useStore } from '../../src/store/index.js';

afterEach(cleanup);
beforeEach(() => { useStore.setState({ getSettlementDeletionBlock: () => null, getCampaignMutationBlock: () => null, getCampaignMembershipBlock: () => null }); });

const four = ['a', 'b', 'c', 'd'].map((id) => ({ id, name: id, settlement: { name: id } }));
const folder = (props) => render(
  <CampaignFolder campaign={{ id: 'c1', name: 'The river campaign' }} settlements={[]} allSettlements={four}
    allModifiers={new Map()} campaigns={[]} canManageCampaigns {...props} />,
);

describe('a campaign under a search', () => {
  test('counts what it holds and says that none match', () => {
    const { container } = folder();
    expect(container.textContent).toContain('0 of 4 settlements');
    expect(container.textContent).toContain('No settlements in this campaign match.');
    // anchored: this file reads words that stand in this same rendering or source, so an empty one reds there.
    expect(container.textContent).not.toContain('Add one from');
  });
  test('its delete question counts all four', () => {
    const { container } = folder();
    fireEvent.click(screen.getByRole('button', { name: 'Delete The river campaign' }));
    expect(container.textContent).toContain('Its 4 settlements stay in your Library. This cannot be undone.');
  });
  test('an empty campaign asks without a count, and names the map and events only when it has them', () => {
    const { container } = folder({ allSettlements: [], campaign: { id: 'c1', name: 'x', mapState: {} } });
    fireEvent.click(screen.getByRole('button', { name: 'Delete x' }));
    expect(container.textContent).toContain('Its map and its events are deleted with it. This cannot be undone.');
    // anchored: this file reads words that stand in this same rendering or source, so an empty one reds there.
    expect(container.textContent).not.toContain('settlements stay');
  });
  test('with nothing saved at all it says so', () => {
    const { container } = folder({ allSettlements: [], noSettlementSaved: true });
    // RE-AIMED (the owner, 2026-12-24): a settlement's row has no "Actions"; into a campaign it goes by "Select" and "Add to campaign".
    expect(container.textContent).toContain('No saved settlements. Save one, then press “Select” to add it to a campaign.');
  });
});
