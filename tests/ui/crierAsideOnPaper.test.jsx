/** @vitest-environment jsdom */

/**
 * tests/ui/crierAsideOnPaper.test.jsx: THE CRIER'S LINE OF PRICES IS ON NO PAGE (the owner's orders of 2026-12-24). CARDS 3 wrote the line on
 * the paper as the kit's quotation, inside the section "Market prices" of Economics. The section has left the page, and the line with it:
 * what a good costs is said on Services. `domain/display/marketPrices.js` still composes the line, for the Realm.
 */

import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';

vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));

import { EconomicsTab } from '../../src/components/new/tabs/EconomicsTab.jsx';
import { deriveMarketPrices } from '../../src/domain/display/marketPrices.js';
import { useStore } from '../../src/store/index.js';

const initialCampaigns = useStore.getState().campaigns;
afterEach(() => { cleanup(); useStore.setState({ campaigns: initialCampaigns }); });

describe("the crier's aside is on no page", () => {
  test('a settlement of a campaign whose grain is dear: Economics draws, and neither the line nor its quotation stands on it', () => {
    const eco = { prosperity: 'Modest', economicComplexity: 'a market town', tradeAccess: 'road', primaryExports: ['Grain', 'Timber'], primaryImports: ['Salt'], tradeDependencies: [], activeChains: [], incomeSources: [] };
    const worldState = { spatialLedgers: { commodityStocks: { s1: { grain: 1 } } } };
    const { highlight } = deriveMarketPrices({ economicState: eco, worldState, settlementId: 's1' });
    expect(highlight?.crierLine, 'the Realm\'s reader still composes the line').toBeTruthy();
    useStore.setState({ campaigns: [{ id: 'c1', settlementIds: ['s1'], worldState }] });
    const { container } = render(<EconomicsTab economicState={eco} settlement={{ id: 's1', name: 'Forge Town', economicState: eco }} saveId="s1" />);
    expect(container.textContent).toContain('Timber');
    expect(container.textContent).not.toContain(highlight.crierLine); // anchored: toContain('Timber') on this render
    expect([...container.querySelectorAll('blockquote.lk-quote')].filter((q) => /price/i.test(q.textContent))).toEqual([]);
  });
});
