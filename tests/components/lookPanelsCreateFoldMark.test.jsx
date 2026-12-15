/** @vitest-environment jsdom */
/**
 * LOOK PANELS 8, unit (2): CREATE'S CATEGORY HEADS TAKE THE PAIR (`src/components/InstitutionalGrid.jsx`, the head's
 * mark; RULED by the chair at 19:11 UTC on 2026-12-15 and again in the seating message of LOOK PANELS 8).
 *
 * The fold's mark is one pair for the whole site: down-pointing while a part is open, up-pointing while it is folded,
 * never sideways. Create's category heads under Institutions print the large pair: a FOLDED head shows the large
 * up-pointing triangle, an OPEN head the large down-pointing triangle. Only the mark is read here; the head's words,
 * counts and wiring are pinned by the census and the frame's own tests.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';

vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false, getIsMobile: () => false }));
vi.mock('../../src/lib/analytics.js', () => ({
  track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }),
}));

import { useStore } from '../../src/store/index.js';
import GenerateWizard from '../../src/components/GenerateWizard.jsx';

const INITIAL = useStore.getState();
afterEach(() => { cleanup(); useStore.setState(INITIAL, true); });

const FOLDED = '▲'; // the large up-pointing triangle
const OPENED = '▼'; // the large down-pointing triangle

describe('Create\'s category heads: the large pair, folded up and open down', () => {
  test('every category head under Institutions: folded shows the up-pointing mark, open the down-pointing one', () => {
    useStore.setState({ ...INITIAL, settlement: null, wizardMode: 'advanced', auth: { ...INITIAL.auth, tier: 'premium', role: 'user', user: { id: 'u1' } } }, true);
    const { container } = render(<GenerateWizard isMobile={false} />);
    const fold = [...container.querySelectorAll('section.sheet-fold')].find((f) => /Institutions/.test(f.querySelector(':scope > button').textContent));
    fireEvent.click(fold.querySelector(':scope > button'));
    const body = fold.querySelector(':scope > .sheet-fold-body');
    const heads = () => [...body.querySelectorAll('button[aria-expanded]')].filter((b) => b.querySelector('.cr-group-name'));
    expect(heads().length, 'every category a head').toBeGreaterThan(3);
    const markOf = (b) => b.textContent.slice(-1);
    for (const h of heads()) {
      expect(h.getAttribute('aria-expanded'), h.textContent).toBe('false');
      expect(markOf(h), `folded: ${h.textContent}`).toBe(FOLDED);
    }
    const first = heads()[0];
    fireEvent.click(first);
    expect(first.getAttribute('aria-expanded')).toBe('true');
    expect(markOf(first), `open: ${first.textContent}`).toBe(OPENED);
    // the others stay folded and keep the folded mark
    expect(heads().slice(1).every((h) => markOf(h) === FOLDED)).toBe(true);
  });
});
