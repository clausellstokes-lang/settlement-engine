/** @vitest-environment jsdom */
/**
 * tests/ui/gallerySidebarRestore.test.jsx — RESTORATION #14 pins.
 *
 * The composite dropped GallerySidebar's mobile BottomSheet filter chrome and
 * the FilterChips selected-state a11y (aria-pressed + a Check glyph). These pin
 * both back.
 */
import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import { TIER_OPTIONS } from '../../src/components/gallery/galleryUtils.js';

let mobile = false;
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => mobile }));

afterEach(() => { cleanup(); mobile = false; });

const noop = () => {};

describe('GallerySidebar — restored affordances (RESTORATION #14)', () => {
  // RE-KEYED (SITE-PAGE GALLERY 2, 2026-12-08): the accepted composition (sample 5) draws the values as tick boxes
  // in folds, where they were chips in a bordered box; the phone keeps the facets behind ONE "Filters" control, now a
  // fold (`details`) where it was a bottom sheet. The same two promises, read from the new form: a selected value
  // says it is on (a checked tick box, its fold open on load), and the phone shows no facet until "Filters" opens.
  test('desktop: the selected facet is a checked tick box, its fold open on load', async () => {
    mobile = false;
    const GallerySidebar = (await import('../../src/components/gallery/GallerySidebar.jsx')).default;
    render(<GallerySidebar filters={{ tier: [TIER_OPTIONS[0]] }} onToggleArray={noop} onToggleBool={noop} isSignedIn={false} />);
    const checked = screen.getAllByRole('checkbox', { checked: true, hidden: true });
    expect(checked.length).toBeGreaterThanOrEqual(1);
    expect(checked[0].closest('details').open).toBe(true);
  });

  test('mobile keeps the facet wall behind one Filters fold, closed on opening', async () => {
    mobile = true;
    const GallerySidebar = (await import('../../src/components/gallery/GallerySidebar.jsx')).default;
    const { container } = render(<GallerySidebar form="phone" filters={{}} onToggleArray={noop} onToggleBool={noop} isSignedIn={false} />);
    const fold = container.querySelector('details.gx-phonefilters');
    expect(fold.querySelector(':scope > summary').textContent).toBe('Filters');
    expect(fold.open).toBe(false);
    fireEvent.click(fold.querySelector(':scope > summary'));
    expect(screen.getByText('Size')).toBeTruthy();
  });
});
