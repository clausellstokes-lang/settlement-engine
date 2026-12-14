/** @vitest-environment jsdom */
/**
 * liveFaultsMarkAndPrice.test.jsx — SITE-DEFECTS J, unit 4: two small faults of the live app.
 *
 * (a) THE MARK PRINTS AS THE MARK, OR IS NOT PRINTED (the eighteenth chair's E-66 point 2 (e)).
 * A neighbour card on the Relationships tab prints each plot hook through `PlotHook`
 * (src/components/new/Primitives.jsx), whose mark was written as JSX text `❆`: JSX text
 * reads no escapes, so the six characters printed before every hook, on the owner's face and
 * the reader's alike (both mount the one card, RelationshipsTab.jsx). Red at 428c104c3d.
 *
 * (b) A SENTENCE THAT STATES A PRICE IS TRUE OR IS NOT PRINTED (E-81 point 4 (viii)). The live
 * edit mode's inline card (src/components/settlement/AIInlineCard.jsx) printed "Costs 1 credit"
 * by its own default, and its one caller (SettlementDetail.jsx) hands it no price. Where the
 * card is handed a price it prints that price; where it is not, it prints none. Red at 428c104c3d.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';

const mocks = vi.hoisted(() => ({ store: { aiSettlement: null } }));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => (selector ? selector(mocks.store) : mocks.store);
  useStore.subscribe = () => () => {}; useStore.getState = () => mocks.store; useStore.setState = () => {};
  return { useStore, default: useStore };
});

import { NeighbourLinkCard } from '../../src/components/new/neighbourComponents.jsx';
import AIInlineCard from '../../src/components/settlement/AIInlineCard.jsx';

afterEach(() => cleanup());

const HOOK = 'A caravan from the hill town never arrived.';
const styleFor = () => ({ color: '#555555', bg: '#eeeeee', border: '#cccccc' });

describe('(a) a neighbour card prints a plot hook\'s mark as the mark, or not at all', () => {
  test('the open card\'s hook row reads the hook and no escape code', () => {
    const link = { neighbourName: 'Hillcrest', relationshipType: 'trade_partner', plotHooks: [HOOK] };
    const { container, getByRole } = render(<NeighbourLinkCard link={link} settlement={{ name: 'Home' }} styleFor={styleFor} />);
    fireEvent.click(getByRole('button', { expanded: false }));
    const row = [...container.querySelectorAll('p')].find((p) => p.textContent === HOOK);
    expect(row, 'anti-vacuity: the open card prints the hook').toBeTruthy();
    const rowText = row.parentElement.parentElement.textContent;
    expect([...rowText.matchAll(/\\u[0-9a-fA-F]{4}/g)].map((m) => m[0]), 'the hook\'s mark printed as the characters of its code').toEqual([]);
    expect(rowText, 'the hook row prints something beside the hook and its mark').toMatch(new RegExp(`^(\\u2746)?${HOOK}$`));
  });
});

describe('(b) the inline card states a price only where it is handed one', () => {
  test('handed no price, the card prints none', () => {
    const { container } = render(<AIInlineCard settlement={{ name: 'Home' }} onPolish={() => {}} />);
    const text = container.textContent;
    expect(text, 'anti-vacuity: the card is drawn').toMatch(/Polish this draft with AI\./);
    expect(text.match(/credits?\b/g), 'handed no price, the card states one').toBeNull();
  });
  test('handed a price, the card prints that price', () => {
    // The price alone, beside nothing of the working or of reassurance (N-136 point 2 (g)).
    const said = (c) => [...c.querySelectorAll('p')].find((el) => el.textContent.includes('Costs'))?.textContent;
    const { container } = render(<AIInlineCard settlement={{ name: 'Home' }} onPolish={() => {}} creditCost="5" />);
    expect(said(container)).toBe('Polish this draft with AI. Costs 5 credits.');
    cleanup();
    const one = render(<AIInlineCard settlement={{ name: 'Home' }} onPolish={() => {}} creditCost="1" />);
    expect(said(one.container)).toBe('Polish this draft with AI. Costs 1 credit.');
  });
});
