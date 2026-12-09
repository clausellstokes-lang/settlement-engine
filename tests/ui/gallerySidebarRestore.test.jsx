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

// WHAT A PERSON SEES (SITE-PAGE GALLERY 5, 2026-12-09, the chair's ruling on the reader's finding 2.1). jsdom lays
// nothing out and keeps a closed fold's contents in the page as if it were open, so presence in the page says nothing
// of what a visitor sees. This reads the HTML rendering rule itself: a closed `details` shows its own summary and
// nothing else, and a hidden element shows nothing.
function seen(el) {
  for (let n = el; n && n !== document.body; n = n.parentElement) {
    if (n.hidden || n.getAttribute('aria-hidden') === 'true') return false;
    const fold = n.parentElement;
    if (fold?.tagName === 'DETAILS' && !fold.open && n !== fold.querySelector(':scope > summary')) return false;
  }
  return true;
}

// THE PRESS SETTLED (SITE-PAGE GALLERY 6, 2026-12-09, the reader AMENDS CHECK 1, row 2.1). A fold's `toggle` is not
// delivered inside the press: it is queued, and runs after the press returns. A page that answers it (a fold shut again
// as it opens) does so there, after any read made at the instant of the press. So `press` clicks, then lets the queue
// run until a turn of it passes with no further toggle, and returns how many toggles the press set off; the arm reads
// only then, as a person sees the fold once the page has answered.
async function press(el, fold) {
  let toggles = 0;
  const count = () => { toggles += 1; };
  fold.addEventListener('toggle', count);
  fireEvent.click(el);
  const turn = () => new Promise((r) => setTimeout(r, 0));
  for (let last = -1, quiet = 0, i = 0; quiet < 2 && i < 50; i += 1) {
    await turn();
    if (toggles === last) quiet += 1;
    else { last = toggles; quiet = 0; }
  }
  fold.removeEventListener('toggle', count);
  return toggles;
}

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

  // RE-CAST (SITE-PAGE GALLERY 5, 2026-12-09, the chair's ruling on the reader's finding 2.1): the guarantee is that ON
  // A PHONE, PRESSING "Filters" SHOWS THE FACETS TO A PERSON. The facets are in the page inside the closed fold from
  // the start, so the arm reads what a person sees (`seen`, above), not presence: a fold that cannot open is red.
  // SETTLED (SITE-PAGE GALLERY 6, 2026-12-09, the reader AMENDS CHECK 1, row 2.1): every read after the press is made
  // once the press has settled (`press`, above: the fold's toggle delivered and the queue quiet), so a fold that opens
  // and does not stay open is red too.
  test('mobile keeps the facet wall behind one Filters fold: closed on opening, and pressing "Filters" shows the facets, read once the press has settled', async () => {
    mobile = true;
    const GallerySidebar = (await import('../../src/components/gallery/GallerySidebar.jsx')).default;
    const { container } = render(<GallerySidebar form="phone" filters={{}} onToggleArray={noop} onToggleBool={noop} isSignedIn={false} />);
    const fold = container.querySelector('details.gx-phonefilters');
    const trigger = fold.querySelector(':scope > summary');
    expect(trigger.textContent).toBe('Filters');
    expect(seen(trigger)).toBe(true);
    const heads = [...fold.querySelectorAll('details details > summary')];
    expect(heads.map((h) => h.textContent)).toContain('Size');
    expect(fold.open).toBe(false);
    expect(heads.filter(seen)).toEqual([]);
    const toggles = await press(trigger, fold);
    expect(fold.open).toBe(true);
    expect(toggles, 'the press delivered the fold\'s toggle before the arm reads').toBeGreaterThanOrEqual(1);
    expect(heads.filter(seen)).toEqual(heads);
    expect(seen(screen.getByText('Size'))).toBe(true);
  });
});
