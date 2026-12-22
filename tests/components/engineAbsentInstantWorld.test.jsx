/**
 * @vitest-environment jsdom
 */
/**
 * engineAbsentInstantWorld.test.jsx — instant world in a build that carries no engine
 * (ENGINE-5 unit 2, path b).
 *
 * `composeInstantWorld` is synchronous by design and runs the whole pipeline per member, so a
 * VITE_ENGINE_REMOTE build cannot build a realm. The realm builder's Generate control is the
 * launch teaser for a non-staff viewer and says the path's one plain sentence to staff,
 * composing nothing either way. Never a crash, never a blank. (The shared world's page, its
 * second subject, is retired with the /world route, point 129, 2026-12-01.)
 */
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import.meta.env.VITE_LAUNCH_CONTROLS_SHOWN = 'true'; // the launch-locked controls drawn (lib/launchGate.js :: launchControlsShown; the owner's word of 2026-12-18)

const { storeRef, composer } = vi.hoisted(() => ({ storeRef: { current: {} }, composer: { loads: 0 } }));
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(storeRef.current); }
  useStore.getState = () => storeRef.current;
  return { useStore };
});
vi.mock('../../src/lib/instantWorld/composeInstantWorld.js', () => {
  composer.loads += 1;
  return {
    loadGenerationLawPayloads: async () => {},
    composeInstantWorld: () => { throw Object.assign(new Error('no engine'), { code: 'engine_local_absent' }); },
  };
});

import InstantWorldEntry from '../../src/components/instant/InstantWorldEntry.jsx';
import { AVAILABLE_AT_LAUNCH } from '../../src/components/primitives/AvailableAtLaunchPill.jsx';
import { INSTANT_WORLD_ABSENT } from '../../src/lib/engineAbsentPaths.js';

afterEach(() => { cleanup(); vi.unstubAllEnvs(); });

function mountEntry({ staff }) {
  const instantWorld = vi.fn().mockResolvedValue({ ok: true });
  storeRef.current = {
    auth: { tier: 'premium' },
    isElevated: () => staff,
    instantWorld,
    instantWorldBusy: false,
    setPurchaseModalOpen: vi.fn(),
    setActivePricingMoment: vi.fn(),
    displayPrefs: { realmMagicChoice: 'yes' },
    setRealmMagicChoice: vi.fn(),
  };
  render(<InstantWorldEntry />);
  fireEvent.click(screen.getByTestId('instant-world-open'));
  return { instantWorld };
}

describe('the realm builder in a build without an engine', () => {
  it('non-staff: Generate is the launch teaser; its click opens the dialog with the path sentence and composes nothing', async () => {
    vi.stubEnv('VITE_ENGINE_REMOTE', 'true');
    const { instantWorld } = mountEntry({ staff: false });
    const cta = screen.getByTestId('instant-world-generate');
    expect(cta.getAttribute('data-launch-gated')).toBe('');
    fireEvent.click(cta);
    // RE-AIMED 2026-12-22 (RUN 2): the sign-in is the one pop-up (the owner, 13:01:52 UTC on 2026-12-20, POP-UPS 8 $3); the words stand in the page's flow.
    const dialog = await screen.findByRole('region', { name: AVAILABLE_AT_LAUNCH });
    expect(dialog.textContent).toContain(AVAILABLE_AT_LAUNCH);
    expect(dialog.textContent).toContain(INSTANT_WORLD_ABSENT);
    expect(screen.queryByRole('dialog', { name: 'Does magic exist in these lands?' })).toBeNull();
    expect(instantWorld).not.toHaveBeenCalled();
  });

  it('staff: Generate says the path sentence and composes nothing', () => {
    vi.stubEnv('VITE_ENGINE_REMOTE', 'true');
    const { instantWorld } = mountEntry({ staff: true });
    const cta = screen.getByTestId('instant-world-generate');
    expect(cta.hasAttribute('data-launch-gated')).toBe(false);
    fireEvent.click(cta);
    expect(screen.getByRole('alert').textContent).toBe(INSTANT_WORLD_ABSENT);
    expect(screen.queryByRole('dialog', { name: 'Does magic exist in these lands?' })).toBeNull();
    expect(instantWorld).not.toHaveBeenCalled();
  });

  it('flag off: Generate asks the magic question as before', () => {
    mountEntry({ staff: false });
    const cta = screen.getByTestId('instant-world-generate');
    expect(cta.hasAttribute('data-launch-gated')).toBe(false);
    fireEvent.click(cta);
    expect(screen.getByRole('dialog', { name: 'Does magic exist in these lands?' })).toBeTruthy();
  });
});
