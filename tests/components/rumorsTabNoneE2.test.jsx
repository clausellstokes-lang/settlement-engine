/** @vitest-environment jsdom */
/**
 * tests/components/rumorsTabNoneE2.test.jsx: "No rumours at present." ON THE MAKER'S OWN PAGE ONLY WHEN THE TAB SHOWS NO RUMOUR AT
 * ALL (LIFT 2, unit E2, the chair's order after the owner's words of 2026-12-21).
 *
 * Guaranteed: on the maker's own page the line is drawn only where the tab shows no rumour of the town and no word of a
 * campaign's ledger; a campaign's word of the realm, with no rumour of the town's own, draws no such line.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

const H = vi.hoisted(() => ({ realm: /** @type {any[]} */ ([]) }));
vi.mock('../../src/domain/display/settlementRumors.js', async (orig) => {
  const real = /** @type {any} */ (await orig());
  return { ...real, settlementRumors: () => H.realm };
});
const { default: RumorsTab } = await import('../../src/components/new/tabs/RumorsTab.jsx');
const { useStore } = await import('../../src/store/index.js');

const LINE = 'No rumours at present.';
const EMPTY = { id: 'r-0', name: 'Ashby', tier: 'town' };
const CAMPAIGN = { id: 'c-1', settlementIds: ['r-0'], worldState: { spatialLedgers: { rumorLedgers: {} } } };
const WORD = { id: 'w-1', headline: 'The river road is closed.', whereId: 'elsewhere', subjectIds: [], freshness: 'fresh', distance: 'two days',
  confidence: 'credible', agoTicks: 1, significance: 'minor' };
afterEach(() => { cleanup(); H.realm = []; });

describe('the maker\'s own page: the line only where the tab shows no rumour at all', () => {
  test('a campaign\'s word of the realm and no rumour of the town\'s own: no line', () => {
    H.realm = [WORD];
    useStore.setState({ campaigns: [CAMPAIGN], savedSettlements: [] });
    render(<RumorsTab settlement={EMPTY} saveId="r-0" />);
    expect(screen.getByText(WORD.headline)).toBeTruthy();
    expect(screen.queryByText(LINE)).toBe(null);
  });
  test('a campaign\'s ledger with no word, and no rumour of the town\'s own: the line', () => {
    useStore.setState({ campaigns: [CAMPAIGN], savedSettlements: [] });
    render(<RumorsTab settlement={EMPTY} saveId="r-0" />);
    expect(screen.getAllByText(LINE)).toHaveLength(1);
  });
  test('no campaign and no rumour of the town\'s own: the line', () => {
    useStore.setState({ campaigns: [], savedSettlements: [] });
    render(<RumorsTab settlement={EMPTY} saveId="r-0" />);
    expect(screen.getAllByText(LINE)).toHaveLength(1);
  });
});
