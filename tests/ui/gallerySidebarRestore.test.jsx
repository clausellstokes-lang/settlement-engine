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
// AS A PERSON SEES IT (SITE-PAGE GALLERY 7, 2026-12-09, the reader AMENDS CHECK 2, row 2.1): the attribute and the fold
// are not all a page can hide a thing by. Read also, through the computed style (jsdom cascades inline and sheet
// styles and inherits `visibility`, measured in this seat): the element's own `visibility` hidden or collapse; on the
// element or any ancestor, `display: none`, `opacity: 0`, a zero box (width, height, max-width or max-height `0px`)
// whose overflow is not visible, or a `transform` that scales to nothing; on any ancestor, `content-visibility: hidden`.
function seen(el) {
  const own = getComputedStyle(el);
  if (own.visibility === 'hidden' || own.visibility === 'collapse') return false;
  for (let n = el; n && n !== document.body; n = n.parentElement) {
    if (n.hidden || n.getAttribute('aria-hidden') === 'true') return false;
    const fold = n.parentElement;
    if (fold?.tagName === 'DETAILS' && !fold.open && n !== fold.querySelector(':scope > summary')) return false;
    const cs = getComputedStyle(n);
    if (cs.display === 'none' || cs.opacity === '0') return false;
    const zero = [cs.width, cs.height, cs.maxWidth, cs.maxHeight].includes('0px');
    if (zero && cs.overflow && cs.overflow !== 'visible') return false;
    if (/scale[XY]?\(\s*0(?:\.0*)?\s*[,)]/.test(cs.transform || '')) return false;
    if (n !== el && cs.getPropertyValue('content-visibility') === 'hidden') return false;
  }
  return true;
}

// EVERY EVENT THE PRESS SET OFF, TIMERS INCLUDED, TO A STATED BOUND (SITE-PAGE GALLERY 7, 2026-12-09, the reader
// AMENDS CHECK 2, row 2.1). A fold's `toggle` is queued and runs after the press returns; a page may answer it there, or
// later still, from a timer it sets in answer (the reader's own probe read at 5 ms and at 205 ms). Settling on two quiet
// turns of the queue (SITE-PAGE GALLERY 6) ended the read before such a timer came due. So `press` clicks, then reads
// the fold at EVERY turn of the queue from the press until SETTLE_MS of real time have passed (every timer, frame and
// event the press set off that comes due inside that bound has run by the last read), and returns how many toggles the
// press set off and the first read, if any, at which `shown` was false. THE BOUND: a timer set by the press to fire
// later than SETTLE_MS (800 ms, four times the reader's latest probe) is outside this arm, and said so here.
const SETTLE_MS = 800;
async function press(el, fold, shown) {
  let toggles = 0;
  const count = () => { toggles += 1; };
  fold.addEventListener('toggle', count);
  fireEvent.click(el);
  const t0 = performance.now();
  let lapse = null;
  let reads = 0;
  for (;;) {
    await new Promise((r) => setTimeout(r, 0));
    const at = Math.round(performance.now() - t0);
    reads += 1;
    if (lapse === null && !shown()) lapse = `not shown at ${at} ms after the press (read ${reads})`;
    if (at >= SETTLE_MS) break;
  }
  fold.removeEventListener('toggle', count);
  return { toggles, lapse, reads };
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
  // TO A BOUND, AS A PERSON SEES (SITE-PAGE GALLERY 7, 2026-12-09, the reader AMENDS CHECK 2, row 2.1): the facets are
  // read at every turn from the press to SETTLE_MS, timers included, and `seen` reads the computed style too; a fold
  // shut by a timer the press set, or facets hidden by a style, is red.
  test('mobile keeps the facet wall behind one Filters fold: closed on opening, and pressing "Filters" shows the facets to a person and they stay shown, read at every turn to the stated bound', async () => {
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
    const shown = () => fold.open && heads.every(seen) && seen(screen.getByText('Size'));
    const { toggles, lapse, reads } = await press(trigger, fold, shown);
    expect(toggles, 'the press delivered the fold\'s toggle before the arm reads').toBeGreaterThanOrEqual(1);
    expect(reads, 'the fold was read at more than one turn after the press').toBeGreaterThan(1);
    expect(lapse, `the facets stay shown at every read to ${SETTLE_MS} ms after the press`).toBeNull();
    expect(fold.open).toBe(true);
    expect(heads.filter(seen)).toEqual(heads);
    expect(seen(screen.getByText('Size'))).toBe(true);
  });
});
