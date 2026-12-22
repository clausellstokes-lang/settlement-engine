/** @vitest-environment jsdom */
/**
 * PlaceInRegionCard — W4f. The birth-time campaign + patron-deity picker and its
 * PREMIUM GATE. A non-premium (free / anon) user sees a read-only teaser with an
 * Upgrade CTA and NEVER an interactive control; only a premium user
 * (canUseCustomContent) gets the campaign / deity selects.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import.meta.env.VITE_LAUNCH_CONTROLS_SHOWN = 'true'; // the launch-locked controls drawn (lib/launchGate.js :: launchControlsShown; the owner's word of 2026-12-18)

// The custom content page is closed (src/lib/underDevelopment.js). This file's arms
// run with it opened by the shared helper (tests/helpers/openDoors.js); an arm that
// sets `doors.open = false` reads the closed page.
const doors = vi.hoisted(() => ({ open: true }));
vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  const opened = (await import('../helpers/openDoors.js')).openDoors(actual, ['realm', 'custom-content']);
  return {
    ...actual,
    doorClosed: (name) => (doors.open ? opened.doorClosed(name) : actual.doorClosed(name)),
  };
});
beforeEach(() => { doors.open = true; });
import { render, screen, cleanup } from '@testing-library/react';

vi.mock('../../src/store/index.js', () => {
  const data = {};
  function useStore(selector) { return selector(data); }
  useStore.__set = (next) => Object.assign(data, next);
  useStore.__reset = () => {
    for (const k of Object.keys(data)) delete data[k];
    Object.assign(data, {
      config: {},
      updateConfig: () => {},
      campaigns: [],
      customContent: {},
      canUseCustomContent: () => false,
      setPurchaseModalOpen: () => {},
    });
  };
  return { useStore };
});

import { useStore } from '../../src/store/index.js';
import PlaceInRegionCard from '../../src/components/generate/PlaceInRegionCard.jsx';

beforeEach(() => useStore.__reset());
afterEach(() => cleanup());

describe('PlaceInRegionCard — premium gate', () => {
  it('free / non-premium sees the teaser + Upgrade, and NO interactive control', () => {
    useStore.__set({ canUseCustomContent: () => false });
    render(<PlaceInRegionCard />);
    expect(screen.getByTestId('place-in-region-card')).toBeTruthy();
    expect(screen.getByText('Upgrade')).toBeTruthy();
    // The interactive deity/campaign controls must NOT render for a free user.
    expect(document.getElementById('place-campaign')).toBeNull();
    expect(document.getElementById('place-deity')).toBeNull();
  });

  it('premium sees the interactive campaign + patron-deity selects', () => {
    useStore.__set({ canUseCustomContent: () => true });
    render(<PlaceInRegionCard />);
    expect(document.getElementById('place-campaign')).toBeTruthy();
    expect(document.getElementById('place-deity')).toBeTruthy();
    // No upgrade CTA for a premium user.
    expect(screen.queryByText('Upgrade')).toBeNull();
  });
});

describe('PlaceInRegionCard — while the Realm or custom content page is closed', () => {
  const DEITY = { id: 'd1', localUid: 'd1', name: 'Oru of the Ford', alignmentAxis: 'good', rankAxis: 'lesser', domain: 'rivers' };

  it('closed: a free account sees nothing, neither the teaser nor its Upgrade', () => {
    doors.open = false;
    useStore.__set({ canUseCustomContent: () => false });
    const { container } = render(<PlaceInRegionCard />);
    expect(container.firstChild).toBeNull();
    expect(screen.queryByText('Upgrade')).toBeNull();
  });

  it('closed: premium keeps the campaign select, without the patron picker or a stored patron named', async () => {
    doors.open = false;
    const { buildRegistry } = await import('../../src/lib/customRegistry.js');
    const ref = buildRegistry({ deities: [DEITY] }).listCustom('deities')[0].refId;
    const config = { primaryDeityRef: ref };
    useStore.__set({ canUseCustomContent: () => true, customContent: { deities: [DEITY] }, config });
    render(<PlaceInRegionCard />);
    expect(document.getElementById('place-campaign')).toBeTruthy();
    expect(document.getElementById('place-deity')).toBeNull();
    expect(screen.queryByText(/Oru of the Ford/)).toBeNull();
    expect(screen.getByText('No campaigns yet. Create one in the Library.')).toBeTruthy();
    expect(config).toEqual({ primaryDeityRef: ref });
  });

  it('opened: the stored patron is named in the footer again', async () => {
    const { buildRegistry } = await import('../../src/lib/customRegistry.js');
    const ref = buildRegistry({ deities: [DEITY] }).listCustom('deities')[0].refId;
    useStore.__set({ canUseCustomContent: () => true, customContent: { deities: [DEITY] }, config: { primaryDeityRef: ref } });
    render(<PlaceInRegionCard />);
    expect(document.getElementById('place-deity')).toBeTruthy();
    expect(screen.getAllByText('Oru of the Ford').length).toBeGreaterThan(0);
  });
});
