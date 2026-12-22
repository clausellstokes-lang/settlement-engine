/** @vitest-environment jsdom */
/**
 * servicesTabHeader.test.jsx — the Services tab's counts strip, and (since the
 * owner's word of 02:22 UTC on 2026-12-20) the absence of a field of its own, at
 * both widths.
 *
 * Two phone-legibility repairs (2026-09-18):
 *   • the counts strip's two spans were separated by MARGIN ALONE, so the strip
 *     read "15 servicesacross 8 categories" to a screen reader and to anyone who
 *     copied it. The gap is now a real text node as well.
 *   • the search placeholder named four examples and was cut off mid-word on a
 *     375px field ('…"horse", "fenc'), which reads as a rendering fault rather
 *     than a hint. Two examples on a phone, four on a desktop.
 *
 * jsdom has no matchMedia, so a controllable fake is installed and the modules
 * are reset per case — useIsMobile keeps one shared store per breakpoint, and it
 * would otherwise leak the previous case's answer into this one.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

function installMatchMedia(matches) {
  window.matchMedia = vi.fn((query) => ({
    media: query,
    matches,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
  }));
}

const SERVICES = {
  healing: [{ name: 'Herbalist', institution: 'The Green Door' }, { name: 'Bonesetter' }],
  smithing: [{ name: 'Farrier', institution: 'Iron Row' }],
  lodging: [{ name: 'Common room' }],
};

const SETTLEMENT = { id: 'settlement.spacetest', name: 'Spacetest', tier: 'town' };

async function renderServices() {
  vi.resetModules();
  const { ServicesTab } = await import('../../src/components/new/tabs/ServicesTab.jsx');
  return render(<ServicesTab services={SERVICES} settlement={SETTLEMENT} narrativeNote={null} />);
}

beforeEach(() => installMatchMedia(false));
afterEach(cleanup);

describe('ServicesTab — the header strip', () => {
  it('carries the page\'s ? pill and no count line (X-38/X-42, the owner 2026-11-02), and the absence once', async () => {
    const { container } = await renderServices();
    // The strip's only furniture is the ? pill; the "N services across M categories" line is gone.
    // RE-AIMED (2026-12-21, POP-UPS 4; the owner's order "Remove the ? And their associated text"): the strip carries no "?" pill, no tip and no tooltip; the count line stays gone.
    expect(container.querySelector('.lk-pill')).toBeNull();
    expect(container.querySelector('.lk-pill__tip')).toBeNull();
    expect(container.querySelector('[role="tooltip"]')).toBeNull();
    expect(container.querySelector('[aria-label="What this shows"]')).toBeNull();
    // RE-AIMED 2026-12-22 (RUN 2, row 545)
    expect(container.textContent).toContain('Usual in a town, missing here:');
    expect(container.textContent).not.toContain('services across'); // anchored: the strip's own line is asserted present on this container one line above

    // RS-15..RS-17 (chair rulings 2026-10-30): the strip is ONE line and an absence is
    // said ONCE. A town expects food, healing, goods, information and lodging; this one
    // lacks three, and the Not-available line is their only home on the page: no
    // "missing" chip, no Category Status grid with "not available" cards, no coaching
    // sentence after it, no "No impairments" chip, no footer repeating the strip.
    const text = container.textContent;
    expect(text).toContain('Usual in a town, missing here: Food and drink, Goods and crafts, Information.');
    expect(text.split('missing here').length - 1, 'the absence is said more than once').toBe(1);
    for (const cut of ['3 missing', 'Category Status', 'not available', 'Not available', 'No impairments',
      'look elsewhere', '4 services · 3 categories', '4 services across 3 categories']) {
      // anchored: the strip is proven above to render its exact missing-here line, said once.
      expect(text, `the cut block "${cut}" is back`).not.toContain(cut);
    }
  });
});

// THE PAGE'S OWN FIELD LEFT (the owner's word of 02:22 UTC on 2026-12-20, AA-8 point 6: "the search bar at the top should
// now be the only search bar in the entire dossier"). The two cases that pinned its placeholder at each width are re-aimed
// to its absence at each width, and to the page printing every row there, which the field no longer narrows.
describe('ServicesTab — no field of its own, at either width', () => {
  for (const [width, phone] of [['a desktop', false], ['a phone', true]]) {
    it(`draws no field and prints every row, on ${width}`, async () => {
      installMatchMedia(phone);
      const { container } = await renderServices();
      expect(container.querySelector('input'), 'a field on the Services page').toBeNull();
      expect(screen.queryByLabelText('Search services')).toBeNull();
      expect(screen.queryByRole('button', { name: 'Clear search' })).toBeNull();
      const rows = [...container.querySelectorAll('[data-testid="service-row"]')].map((el) => el.textContent);
      for (const name of ['Herbalist', 'Bonesetter', 'Farrier', 'Common room']) {
        expect(rows.some((t) => t.includes(name)), `the row "${name}" is printed`).toBe(true);
      }
      expect(rows).toHaveLength(4);
    });
  }
});
