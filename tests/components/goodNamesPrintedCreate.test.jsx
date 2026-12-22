/** @vitest-environment jsdom */
/**
 * goodNamesPrintedCreate.test.jsx: CREATE AND THE PICKERS PRINT A GOOD'S NAME IN BRITISH SPELLING (SPELLING 5, group
 * (E), the commit of Create and the pickers; the chair's ruling of 09:59 UTC on 2026-12-20, AA-13 point 10 (a), B 2 (e)
 * and B 3 of the seating of SPELLING 5).
 *
 * A PRINT READS THE TABLE (`src/domain/display/goodNamesPrinted.js`), A KEY OR A MATCH KEEPS THE STORED NAME. Create's
 * goods panel (`TradeDynamicsPanel.jsx`) prints a card's name through the table; the card's toggle key stays the stored
 * name. The catalogue picker (`EntityPicker.jsx`) prints a chip's and a suggestion's name through the table; the refId
 * stays. WHERE A PERSON TYPES into a filter over the names the same page prints, the filter compares against the stored
 * name and the printed word both: what is found today stays found, and what is printed is found. A maker's own words
 * (a custom entry) are never re-spelt.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';

vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false, getIsMobile: () => false }));

import { useStore } from '../../src/store/index.js';
import TradeDynamicsPanel, { goodKeyOf, goodsMatching, goodsOfTier } from '../../src/components/TradeDynamicsPanel.jsx';
import EntityPicker from '../../src/components/EntityPicker.jsx';
import { prebuiltRefId } from '../../src/lib/customRegistry.js';
import { GOOD_NAMES_PRINTED } from '../../src/domain/display/goodNamesPrinted.js';

const INITIAL = useStore.getState();
afterEach(() => { cleanup(); useStore.setState(INITIAL, true); });

/** The names Create's goods panel prints for a typed text, at the city's tier. @param {string} q */
const cardNames = (q) => {
  useStore.setState((s) => ({ config: { ...s.config, settType: 'city' } }));
  const { container, unmount } = render(<TradeDynamicsPanel query={q} />);
  const names = [...container.querySelectorAll('.cr-good-name')].map((e) => e.textContent || '');
  unmount();
  return names;
};

describe('Create and the pickers print a good\'s name in British spelling; a key or a match keeps the stored name', () => {
  test('Create\'s goods panel: a city holding each of the table\'s goods prints the British word, never the stored one', () => {
    const held = goodsOfTier('city').map((g) => g.name).filter((n) => Object.hasOwn(GOOD_NAMES_PRINTED, n));
    expect(held.sort(), 'anchored: the city\'s goods hold these stored names').toEqual(['Advanced weapons and armor', 'Fine metalwork and jewelry']);
    for (const stored of held) {
      const printed = GOOD_NAMES_PRINTED[stored];
      const word = printed.split(' ').pop() || '';
      expect(cardNames(word)).toContain(printed);
      expect(cardNames(word)).not.toContain(stored); // anchored: the same names are found to hold the British word on the line above
    }
  });

  test('Create\'s filter: the stored word and the printed word both find the good; the toggle\'s key keeps the stored name', () => {
    expect(cardNames('jewelry')).toContain('Fine metalwork and jewellery');
    expect(cardNames('jewellery')).toContain('Fine metalwork and jewellery');
    expect(cardNames('armor')).toContain('Advanced weapons and armour');
    expect(cardNames('armour')).toContain('Advanced weapons and armour');
    const good = goodsOfTier('city').find((g) => g.name === 'Fine metalwork and jewelry');
    expect(goodsMatching([good], 'jewellery').length).toBe(1);
    expect(goodKeyOf('city', 'Fine metalwork and jewelry')).toBe('city_good_Fine metalwork and jewelry');
  });

  test('the picker (the catalogue\'s goods hold two of the table\'s names): a chip and a suggestion print the British word; the refId stays; both typed forms find it', () => {
    const refId = prebuiltRefId('tradeGoods', 'Fine metalwork and jewelry');
    const onChange = vi.fn();
    const { container } = render(<EntityPicker category="tradeGoods" value={[refId]} onChange={onChange} />);
    expect(container.textContent).toContain('Fine metalwork and jewellery');
    expect(container.textContent).not.toContain('Fine metalwork and jewelry'); // anchored: the same text is found to hold the British word on the line above
    cleanup();
    for (const typed of ['metalwork and jewelry', 'metalwork and jewellery']) {
      const r = render(<EntityPicker category="tradeGoods" value={[]} onChange={onChange} />);
      const input = /** @type {HTMLInputElement} */ (r.container.querySelector('input'));
      fireEvent.focus(input);
      fireEvent.change(input, { target: { value: typed } });
      expect(r.container.textContent, typed).toContain('Fine metalwork and jewellery');
      expect(r.container.textContent, typed).not.toContain('Fine metalwork and jewelry'); // anchored: the same text is found to hold the British word on the line above
      cleanup();
    }
  });
});
