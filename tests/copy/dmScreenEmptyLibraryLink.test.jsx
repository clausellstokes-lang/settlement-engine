/** @vitest-environment jsdom */
/**
 * dmScreenEmptyLibraryLink.test.jsx — THE EMPTY DM SCREEN LINKS TO THE LIBRARY.
 *
 * The sixteenth chair's site-defects lane, section B, P28: "The DM Screen, when empty,
 * gives no link to the Library. One link." Measured before the cure (STATE-B, P28): a free
 * account on /screen with nothing open, at 1440 and at 390, read "Open a settlement from
 * your library to set the table" and offered no way there.
 *
 * The cure adds no word: "your library", already printed, is the link, carrying the
 * Library's own address, in the paragraph's own ink and underlined (the house law for a
 * link in running text). A plain click navigates in place.
 */
import { describe, it, expect, vi, afterEach } from 'vitest';
import React from 'react';
import { render, screen, cleanup } from '@testing-library/react';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

const mocks = vi.hoisted(() => ({ state: {}, navigate: vi.fn() }));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(mocks.state);
  useStore.getState = () => mocks.state;
  return { useStore };
});
vi.mock('../../src/hooks/useRoute.js', async (importOriginal) => ({
  ...(await importOriginal()),
  navigate: (...a) => mocks.navigate(...a),
}));
vi.mock('../../src/components/tableLedger/TableLedgerPanel.jsx', () => ({ default: () => null }));
vi.mock('../../src/components/auspice/AuspicePanel.jsx', () => ({ default: () => null }));
vi.mock('../../src/components/temperament/TemperamentPicker.jsx', () => ({ default: () => null }));
vi.mock('../../src/components/map/ChroniclersLetterPanel.jsx', () => ({ default: () => null }));

import DmScreen from '../../src/components/screen/DmScreen.jsx';
import { viewToPath } from '../../src/lib/routes.js';

afterEach(() => { cleanup(); mocks.navigate.mockReset(); });

/** The empty card's paragraph, whole. */
const a_text = (/** @type {HTMLElement} */ c) => (c.querySelector('a')?.parentElement?.textContent || '').trim();

describe('the empty DM Screen offers one link to the Library (P28)', () => {
  it('nothing open: "the Library" is a link to the Library, and a click goes there', () => {
    mocks.state = { settlement: null, campaigns: [], activeCampaignId: null };
    const { container } = render(<DmScreen />);
    // Anchor: the empty card is on the page.
    expect(screen.getByText(/Open a settlement from/)).toBeTruthy();
    const links = [...container.querySelectorAll('a')];
    expect(links.map((a) => a.textContent.trim()), 'the empty card offers no link').toEqual(['the Library']);
    // RULED-7 D6: the sentence names the page by its nav label.
    expect(a_text(container)).toBe('Open a settlement from the Library to show it here.');
    const a = links[0];
    expect(a.getAttribute('href')).toBe(viewToPath('settlements'));
    // The house law for a link in running text: underlined, in the paragraph's own ink.
    expect(a.style.textDecoration).toBe('underline');
    expect(a.style.color).toBe('inherit');
    a.click();
    expect(mocks.navigate).toHaveBeenCalledWith('settlements');
  });

  it('a settlement open: the empty card and its link are not drawn', () => {
    mocks.state = { settlement: { name: 'Anyuan', tier: 'village', population: 624, institutions: [], npcs: [] }, campaigns: [], activeCampaignId: null };
    const { container } = render(<DmScreen />);
    const texts = [...container.querySelectorAll('a')].map((x) => x.textContent.trim());
    texts.push('(the screen rendered)');
    expect(screen.getByText('Anyuan')).toBeTruthy();
    expectAbsentWithAnchor(texts, 'the Library', '(the screen rendered)', 'the empty card\'s link drawn over an open settlement');
  });
});
