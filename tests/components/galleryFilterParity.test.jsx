/**
 * @vitest-environment jsdom
 *
 * galleryFilterParity.test.jsx — owner order (2026-07-22): the Settlements, Maps,
 * and Campaigns gallery tabs must share ONE filter-panel design. Both the
 * settlements and the maps/campaigns sidebars now render through the shared
 * GalleryFilterShell (a bordered CARD_ALT aside with a "Filters" header on
 * desktop), and the gallery empty states share one EmptyState treatment.
 *
 * The pins: both sidebars render the SAME shell chrome (the bordered aside + the
 * Filters header the maps tab used to lack), and EmptyState renders its surviving
 * channels.
 *
 * UPDATED BY LANE LU-2 (icons-off burn-down), and the reason matters. Three of
 * these assertions used `querySelector('svg')` as the PROXY for "this panel has
 * the shared chrome" — the shell's SlidersHorizontal glyph and EmptyState's gold
 * accent glyph. Both glyphs were lucide rendered OUTSIDE the map Provider, i.e.
 * exactly what the ratified icons-off redesign suppresses, so the proxy pinned a
 * violation in place. The owner order being protected here is parity of DESIGN
 * across the three tabs, not the presence of artwork; the parity assertions now
 * ride the channels that survive icons-off (the bordered aside, the "Filters"
 * heading, the note's heading/body/CTA). The svg checks are INVERTED rather than
 * deleted, so the removal is pinned and a re-added glyph reds here as well as in
 * tests/lint/lucideTotality.test.js.
 */
import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';

afterEach(cleanup);
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));

import GallerySidebar from '../../src/components/gallery/GallerySidebar.jsx';
import GalleryMapsSidebar from '../../src/components/gallery/GalleryMapsSidebar.jsx';
import EmptyState from '../../src/components/primitives/EmptyState.jsx';

const noop = () => {};

describe('gallery filter panels: one design for the three tabs', () => {
  // RE-KEYED (SITE-PAGE GALLERY 2, 2026-12-08): the owner accepted the Gallery's list in the site grammar (sample
  // 5), so the Settlements filters leave the shared bordered shell for the grammar's folded filters: a column named
  // "Filters", each group a fold, no border or fill of its own, still no glyph. The Maps and Campaigns panels (behind
  // their doors) keep the shell below.
  test('the Settlements panel renders the grammar\'s folded filters in a column named Filters', () => {
    const { container } = render(
      <GallerySidebar filters={{}} onToggleArray={noop} onToggleBool={noop} isSignedIn={false} />,
    );
    const panel = container.querySelector('aside.gx-side');
    expect(panel).toBeTruthy();
    expect(panel.getAttribute('style')).toBeNull();      // no border, fill or corner of its own
    expect(panel.querySelector('.sg-filters details summary')).toBeTruthy();
    expect(panel.querySelector('svg')).toBeNull();        // icons-off: no glyph survives here
    expect(screen.getByRole('complementary', { name: 'Filters' })).toBeTruthy();
  });

  // RE-AIMED (NEW WORDS 3, the second pass's row 194): the Maps and Campaigns panels left the bordered shell for the same folded filters, so the owner's order
  // (one design for the three tabs) holds again; the shell is gone.
  test('the Maps panel and the Campaigns panel render the same column, folds and tick boxes', () => {
    for (const campaigns of [false, true]) {
      const { container } = render(
        <GalleryMapsSidebar filters={{}} tagVocabulary={['coastal']} onToggleArray={noop} onToggleBool={noop} showHasSettlements={campaigns} />,
      );
      const panel = container.querySelector('aside.gx-side');
      expect(panel).toBeTruthy();
      expect(panel.getAttribute('style')).toBeNull();
      expect([...panel.querySelectorAll('.sg-filters details > summary')].map((el) => el.textContent)).toEqual(['Backdrop', 'Show only', 'Tags']);
      expect(panel.querySelectorAll('input[type="checkbox"]')).toHaveLength(campaigns ? 5 : 4);
      expect(panel.querySelector('svg, button')).toBeNull();
      expect(screen.getByRole('complementary', { name: 'Filters' })).toBeTruthy();
      cleanup();
    }
  });
});

describe('gallery empty states — one shared EmptyState treatment', () => {
  test('the gallery empty renders a centered note with heading, body, and CTA', () => {
    const onClick = vi.fn();
    render(
      <EmptyState
        align="center"
        heading="No shared maps yet."
        body="Premium DMs can publish a world map from the toolbar."
        action={{ label: 'Forge your own', onClick }}
      />,
    );
    const note = screen.getByRole('note', { name: 'No shared maps yet.' });
    expect(note).toBeTruthy();
    expect(note.style.textAlign).toBe('center');
    expect(screen.getByText('Premium DMs can publish a world map from the toolbar.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Forge your own' })).toBeTruthy();
  });

  test('EmptyState carries NO leading-glyph channel (lane LU-2)', () => {
    // The `Icon`/`accent` pair rendered lucide ungated on all four of its call
    // sites, every one of them a gallery surface outside the map Provider. The
    // channel was deleted with them; this pin stops it being quietly restored,
    // and would also catch an inline <svg> smuggled in as a replacement.
    const { container } = render(
      <EmptyState align="center" heading="No shared maps yet." body="Nothing here." />,
    );
    expect(container.querySelector('svg')).toBeNull();
    expect(screen.getByRole('note', { name: 'No shared maps yet.' })).toBeTruthy();
  });
});
