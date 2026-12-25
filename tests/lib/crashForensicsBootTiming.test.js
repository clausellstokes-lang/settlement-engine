/** @vitest-environment jsdom */
/**
 * crashForensicsBootTiming.test.js - a crash right after the store is made already names its settlement.
 *
 * The reader is armed SYNCHRONOUSLY by the body of src/store/index.js: no warm-up is awaited here and no idle
 * callback, so a reader that was loaded late would give no seed and red this pin.
 * Set to the new truth on 2026-12-25: a report holds the settlement's seed, no clock and no flags (crashForensics.js).
 * And again that day: a seed of a made-up form does not leave (lib/errorReporter.js, plainSeed), so the two here are of the form the site mints.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';

const ENDPOINT = 'https://sink.test/boot-report';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  vi.resetModules();
});

describe('the reader of the open settlement is armed SYNCHRONOUSLY at store boot', () => {
  it('a crash immediately after the store is imported carries the seed of the settlement that stands open', async () => {
    // The address is read at module-eval, so it is set before the store and its errorReporter are evaluated.
    vi.resetModules();
    vi.stubEnv('VITE_ERROR_REPORT_URL', ENDPOINT);
    const beacon = vi.fn(() => true);
    Object.defineProperty(globalThis.navigator, 'sendBeacon', { value: beacon, configurable: true });

    const { useStore } = await import('../../src/store/index.js');
    const { reportError } = await import('../../src/lib/errorReporter.js');
    useStore.setState({ settlement: { _seed: 'mox1k2x4001a1b2c3d4e5f6g', name: 'Kelder' }, lastSeed: 'mox1k2x4002a1b2c3d4e5f6g' });

    reportError(new Error('crash one tick after boot'));

    expect(beacon).toHaveBeenCalledTimes(1);
    const body = JSON.parse(beacon.mock.calls[0][1]);
    expect(body.forensics).toEqual({ seed: 'mox1k2x4001a1b2c3d4e5f6g' });
    expect(beacon.mock.calls[0][1]).not.toContain('Kelder');
  });
});
