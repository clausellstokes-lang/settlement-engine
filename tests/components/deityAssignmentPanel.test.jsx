/** @vitest-environment jsdom */
/**
 * DeityAssignmentPanel — Phase 5 W-C4 patron/cult assignment control.
 *
 * Pins the TIER MATRIX (the constitutional walls):
 *   • PREMIUM        — the write picker: assign a patron, "No patron (latent)"
 *                      clears back to dormant (setPrimaryDeity(null)).
 *   • FREE / ANON    — the in-place upsell (never a dead control), naming NO deity.
 *   • LAPSED premium — the OWNED embed with SHED-ONLY controls (R-5b): Remove
 *                      dispatches setPrimaryDeity(null); no assign control exists.
 *   • NO-LIVE-FAITH-FOR-FREE — a free viewer of a latent-only settlement never
 *                      sees a deity name (the panel reads primaryDeitySnapshot
 *                      only, never config.latentPantheon).
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// The custom content page is closed (src/lib/underDevelopment.js). This file's arms
// run with it opened by the shared helper (tests/helpers/openDoors.js); an arm that
// sets `doors.open = false` reads the closed page.
const doors = vi.hoisted(() => ({ open: true }));
vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  const opened = (await import('../helpers/openDoors.js')).openDoors(actual, ['custom-content']);
  return {
    ...actual,
    doorClosed: (name) => (doors.open ? opened.doorClosed(name) : actual.doorClosed(name)),
  };
});
beforeEach(() => { doors.open = true; });
import { render, screen, cleanup, fireEvent } from '@testing-library/react';

// Purchases OPEN for this file: these pins hold the post-launch behavior of the
// upgrade CTA (enabled, clickable, exact name). The closed pre-launch state is
// pinned in tests/components/launchLock.upsells.test.jsx.
vi.mock('../../src/lib/launchGate.js', async (importOriginal) => ({ ...(await importOriginal()), purchasesOpen: () => true }));

vi.mock('../../src/store/index.js', () => {
  const data = {};
  function useStore(selector) { return selector(data); }
  useStore.__set = (next) => Object.assign(data, next);
  useStore.__reset = () => {
    for (const k of Object.keys(data)) delete data[k];
    Object.assign(data, {
      settlement: null,
      customContent: { deities: [] },
      setPrimaryDeity: vi.fn(),
      imposeCult: vi.fn(),
      canUseCustomContent: () => false,
      setPurchaseModalOpen: vi.fn(),
    });
  };
  return { useStore };
});

import { useStore } from '../../src/store/index.js';
import DeityAssignmentPanel from '../../src/components/settlement/DeityAssignmentPanel.jsx';

const DEITY = { name: 'Aurelion', localUid: 'lu_aur', alignmentAxis: 'good', rankAxis: 'major', lawAxis: 'lawful', domain: 'sun' };
const DEITY_REF = 'custom:lu_aur';
const LATENT_NAME = 'Zzyraxil the Unnamed';

beforeEach(() => useStore.__reset());
afterEach(() => cleanup());

describe('DeityAssignmentPanel — tier matrix', () => {
  it('PREMIUM renders the write picker with the clear option and the authored deity', () => {
    const setPrimaryDeity = vi.fn();
    useStore.__set({
      settlement: { tier: 'town', config: {} },
      customContent: { deities: [DEITY] },
      canUseCustomContent: () => true,
      setPrimaryDeity,
    });
    const { container } = render(<DeityAssignmentPanel />);
    const select = screen.getByTestId('patron-deity-select');
    expect(select).toBeTruthy();
    expect(container.textContent).toMatch(/No patron \(latent\)/);
    expect(container.textContent).toMatch(/Aurelion/);

    // Assign the deity → setPrimaryDeity(refId).
    fireEvent.change(select, { target: { value: DEITY_REF } });
    expect(setPrimaryDeity).toHaveBeenCalledWith(DEITY_REF);

    // "No patron (latent)" clears back to dormant → setPrimaryDeity(null).
    fireEvent.change(select, { target: { value: '' } });
    expect(setPrimaryDeity).toHaveBeenCalledWith(null);
  });

  it('FREE renders the in-place upsell (no picker, no deity name)', () => {
    useStore.__set({
      settlement: { tier: 'town', config: {} },
      customContent: { deities: [DEITY] },
      canUseCustomContent: () => false,
    });
    const { container } = render(<DeityAssignmentPanel />);
    expect(screen.getByTestId('deity-assignment-upsell')).toBeTruthy();
    expect(screen.queryByTestId('patron-deity-select')).toBeNull();
    expect(container.textContent).toMatch(/Deities of your own come with Cartographer\./);
    // A free user is never shown an authored deity name in the control.
    expect(container.textContent).not.toContain('Aurelion');
  });

  // RE-AIMED (2026-12-21, POP-UPS 10, unit (e)): THE OWNER'S WORD on the "Buy credits" part, "Remove this entirely".
  // OLD the upgrade button opened the purchase modal; NEW it goes to the pricing page, its words kept.
  it('FREE upgrade button goes to the pricing page', () => {
    useStore.__set({ settlement: { config: {} }, canUseCustomContent: () => false });
    window.history.replaceState(null, '', '/');
    render(<DeityAssignmentPanel />);
    fireEvent.click(screen.getByText(/^See Cartographer/));
    expect(window.location.pathname).toBe('/pricing');
  });

  it('LAPSED premium (not premium, but owns a live embed) is SHED-ONLY: the patron can be removed, never assigned', () => {
    // R-5b (owner-ratified 2026-07-27): the shed controls are SURFACED. The store
    // seam always allowed them (deityWriteGate({shed:true}) passes for an
    // unentitled owner of a live embed — tests/store/deityWriteGate.test.js); the
    // panel used to hide them, locking a lapsed subscriber INTO deity content.
    const setPrimaryDeity = vi.fn();
    useStore.__set({
      settlement: { tier: 'town', config: { primaryDeityRef: 'deity:lu_aur:aurelion', primaryDeitySnapshot: { name: 'Aurelion', alignmentAxis: 'good', rankAxis: 'major', lawAxis: 'lawful', domain: 'sun' } } },
      canUseCustomContent: () => false,
      setPrimaryDeity,
    });
    const { container } = render(<DeityAssignmentPanel />);
    expect(screen.getByTestId('deity-assignment-readonly')).toBeTruthy();
    // The owned embed IS still shown (lapsed keeps its data) with the renew note.
    expect(container.textContent).toMatch(/Aurelion/);
    expect(container.textContent).toMatch(/Your Cartographer plan has ended\./);
    // The SHED direction is live and really dispatches the clear.
    const clear = screen.getByTestId('lapsed-clear-patron');
    expect(clear.getAttribute('aria-label')).toBe('Remove Aurelion');
    fireEvent.click(clear);
    expect(setPrimaryDeity).toHaveBeenCalledTimes(1);
    expect(setPrimaryDeity).toHaveBeenCalledWith(null);
    // The ASSIGN direction stays closed: no picker of any kind, and no upsell
    // branch (a lapsed owner gets the renew prompt, not the free-tier pitch).
    expect(screen.queryByTestId('patron-deity-select')).toBeNull();
    expect(screen.queryByTestId('cult-deity-select')).toBeNull();
    expect(screen.queryByTestId('deity-assignment-upsell')).toBeNull();
  });

  it('translates embedded deity axes through the canonical authored labels', () => {
    useStore.__set({
      settlement: {
        tier: 'town',
        config: {
          primaryDeityRef: 'deity:lu_aur:aurelion',
          primaryDeitySnapshot: {
            name: 'Aurelion',
            alignmentAxis: 'good',
            rankAxis: 'major',
            lawAxis: 'lawful',
            domain: 'sun',
          },
        },
      },
      canUseCustomContent: () => false,
    });

    const { container } = render(<DeityAssignmentPanel />);
    expect(container.textContent).toContain('Good · Major · Lawful · sun');
    expect(container.textContent).not.toContain('good · major · lawful');
  });

  it('omits an unknown legacy axis instead of exposing its stored enum key', () => {
    useStore.__set({
      settlement: {
        tier: 'town',
        config: {
          primaryDeitySnapshot: {
            name: 'Old Star',
            alignmentAxis: 'legacy_moral_key',
            rankAxis: 'minor',
            lawAxis: 'neutral',
          },
        },
      },
      canUseCustomContent: () => false,
    });

    const { container } = render(<DeityAssignmentPanel />);
    expect(container.textContent).toContain('Old Star · Minor');
    expect(container.textContent).not.toContain('legacy_moral_key');
  });

  it('NO-LIVE-FAITH-FOR-FREE: a free viewer of a latent-only settlement never sees a deity name', () => {
    useStore.__set({
      settlement: { config: { latentPantheon: { patron: { name: LATENT_NAME } } } },
      customContent: { deities: [] },
      canUseCustomContent: () => false,
    });
    const { container } = render(<DeityAssignmentPanel />);
    // The upsell (latent gives no live embed), and the latent name never leaks.
    expect(screen.getByTestId('deity-assignment-upsell')).toBeTruthy();
    expect(container.textContent).not.toContain(LATENT_NAME);
  });
});

describe('DeityAssignmentPanel — while the custom content page is closed', () => {
  const CARRIED = { primaryDeityRef: 'deity:lu_aur:aurelion', primaryDeitySnapshot: { name: 'Aurelion', alignmentAxis: 'good', rankAxis: 'major', lawAxis: 'lawful', domain: 'sun' } };

  it('closed: premium with nothing carried sees no picker, no empty state and no upgrade line', () => {
    doors.open = false;
    useStore.__set({ settlement: { tier: 'town', config: {} }, customContent: { deities: [DEITY] }, canUseCustomContent: () => true });
    const { container } = render(<DeityAssignmentPanel />);
    expect(container.firstChild).toBeNull();
  });

  it('closed: a free account sees no upsell', () => {
    doors.open = false;
    useStore.__set({ settlement: { tier: 'town', config: {} }, canUseCustomContent: () => false });
    const { container } = render(<DeityAssignmentPanel />);
    expect(container.firstChild).toBeNull();
  });

  it('closed: what the town carries shows with its remove control, without the renew line; the remove dispatches', () => {
    doors.open = false;
    const setPrimaryDeity = vi.fn();
    useStore.__set({ settlement: { tier: 'town', config: { ...CARRIED } }, customContent: { deities: [DEITY] }, canUseCustomContent: () => true, setPrimaryDeity });
    const { container } = render(<DeityAssignmentPanel />);
    expect(container.textContent).toMatch(/Aurelion/);
    expect(screen.queryByTestId('patron-deity-select')).toBeNull();
    expect(container.textContent).not.toMatch(/See Cartographer|plan has ended/); // anchored: this same textContent matches /Aurelion/ two lines up, so the panel rendered
    fireEvent.click(screen.getByTestId('lapsed-clear-patron'));
    expect(setPrimaryDeity).toHaveBeenCalledWith(null);
  });

  it('opened: premium carrying a patron gets the write picker back', () => {
    useStore.__set({ settlement: { tier: 'town', config: { ...CARRIED } }, customContent: { deities: [DEITY] }, canUseCustomContent: () => true });
    render(<DeityAssignmentPanel />);
    expect(screen.getByTestId('patron-deity-select')).toBeTruthy();
  });
});
