/** @vitest-environment jsdom */
/**
 * LISTS 3, part 28: the Library's lists in the order printed. The sort box with the starting choice first; the shelf by the name
 * printed, a leading article and an accent not counted; what a campaign's import asks, and what it did not add, A to Z.
 */
import { afterEach, expect, test } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import LibraryToolbar, { applyLibraryFilters } from '../../src/components/library/LibraryToolbar.jsx';
import LivingWorldGates from '../../src/components/settlements/LivingWorldGates.jsx';
import { ImportMembershipTransfers } from '../../src/components/settlements/StructuredCampaignReconciliationParts.jsx';

afterEach(cleanup);
const noop = () => {};
const words = (els) => [...els].map((e) => e.textContent.trim());

test('the sort box: Recent first, then A to Z', () => {
  render(<LibraryToolbar query="" setQuery={noop} sort="recent" setSort={noop} filters={{}} setFilters={noop} totalCount={9} visibleCount={9} />);
  expect(words(screen.getByRole('combobox').querySelectorAll('option')).map((w) => w.replace(/^Sort: ?/, ''))).toEqual(['Recent', 'Name', 'Needs attention', 'Size']);
});

test('the shelf by name: capitals, accents and a leading article not counted', () => {
  const saves = ['The Wren', 'aldermoor', 'Éastwick', 'Farrow', 'Dunmere'].map((name, i) => ({ id: String(i), name, settlement: {} }));
  expect(applyLibraryFilters(saves, { sort: 'name' }).map((s) => s.name)).toEqual(['aldermoor', 'Dunmere', 'Éastwick', 'Farrow', 'The Wren']);
});

test('the living world\'s switches: A to Z, Map geography after them', () => {
  const { container } = render(<LivingWorldGates campaign={{ id: 'c', worldState: {} }} canWrite />);
  const text = container.textContent;
  // RE-AIMED 2026-12-22 (RUN 2, row 851): "Relationship drift" reads "Diplomacy", "War layer" reads "War"
  const at = ['Diplomacy', 'Faith spread', 'War', 'Map geography'].map((w) => text.indexOf(w));
  expect(at.every((n) => n >= 0), text).toBe(true);
  expect(at).toEqual([...at].sort((a, b) => a - b));
});

test('who moves: the settlements A to Z, and the campaigns each leaves A to Z', () => {
  const session = {
    proposals: [{ proposalId: 'p1', sourceName: 'Wren' }, { proposalId: 'p2', sourceName: 'Aldermoor' }],
    preview: { membershipTransfers: [
      { proposalId: 'p1', saveId: 's1', fromCampaigns: [{ campaignName: 'North' }, { campaignName: 'East' }] },
      { proposalId: 'p2', saveId: 's2', fromCampaigns: [{ campaignName: 'East' }] },
    ] },
  };
  const { container } = render(<ImportMembershipTransfers session={session} />);
  expect(words(container.querySelectorAll('li')).map((w) => w.split(' and belong')[0])).toEqual(['Aldermoor will leave East', 'Wren will leave East, North']);
});
