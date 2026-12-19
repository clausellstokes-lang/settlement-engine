/**
 * launchControlsShown.test.js - the one switch that hides the launch-locked controls (the owner,
 * 2026-12-18: "For now we can hide the purple buttons because that's for launch"; the chair's
 * ruling of 00:08 UTC on 2026-12-19, point 6).
 *
 * HIDDEN UNLESS EXPLICITLY SHOWN: only VITE_LAUNCH_CONTROLS_SHOWN === 'true' draws them while
 * purchases are closed. ONCE PURCHASES ARE OPEN IT HIDES NOTHING: at launch the one value of
 * VITE_PURCHASES_OPEN opens everything, as before. The purchase gate itself is untouched.
 */
import { describe, it, expect } from 'vitest';
import { launchControlsShown, purchasesOpen } from '../../src/lib/launchGate.js';

describe('launchControlsShown: hidden unless explicitly shown, never hidden once purchases open', () => {
  it('is shown for the exact string "true"', () => {
    expect(launchControlsShown({ VITE_LAUNCH_CONTROLS_SHOWN: 'true' })).toBe(true);
  });

  it('is hidden for a missing, empty, misspelled or truthy-looking value while purchases are closed', () => {
    for (const value of [undefined, '', 'false', 'TRUE', 'True', '1', 'yes', ' true']) {
      expect(launchControlsShown({ VITE_LAUNCH_CONTROLS_SHOWN: value }), String(value)).toBe(false);
    }
    expect(launchControlsShown({})).toBe(false);
    expect(launchControlsShown(undefined)).toBe(false);
    expect(launchControlsShown(null)).toBe(false);
  });

  it('hides nothing once purchases are open, whatever its own value', () => {
    for (const value of [undefined, '', 'false', 'true']) {
      expect(launchControlsShown({ VITE_PURCHASES_OPEN: 'true', VITE_LAUNCH_CONTROLS_SHOWN: value }), String(value)).toBe(true);
    }
  });

  it('opens nothing: the switch on leaves purchases closed', () => {
    const env = { VITE_LAUNCH_CONTROLS_SHOWN: 'true' };
    expect(launchControlsShown(env)).toBe(true);
    expect(purchasesOpen(env)).toBe(false);
  });

  it('this test build (neither value) hides them', () => {
    expect(launchControlsShown()).toBe(false);
  });
});
