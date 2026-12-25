/** @vitest-environment jsdom */
/**
 * crashForensics.test.js - which settlement a crash report names when its caller names none.
 *
 * Set to the new truth on 2026-12-25: a report names a settlement's seed and no more (the Privacy page), so the
 * realm's clock, the flags and a realm's own seed are not read any longer; the settlement that stands open comes
 * before the last one forged, and a shared copy has no seed to give.
 */
import { describe, expect, it } from 'vitest';
import { buildCrashForensics } from '../../src/lib/crashForensics.js';

const OPEN = { _seed: 'open-0001', name: "Kelder's Reach", npcs: [{ name: 'Reeve', secret: 'covert' }], population: 9999 };

describe('buildCrashForensics', () => {
  it('names the settlement that stands open before the last one forged', () => {
    expect(buildCrashForensics({ settlement: OPEN, lastSeed: 'last-0002' }, '/forge')).toEqual({ seed: 'open-0001' });
    expect(buildCrashForensics({ settlement: { name: 'an older one' }, lastSeed: 'last-0002' }, '/forge')).toEqual({ seed: 'last-0002' });
    expect(buildCrashForensics({ settlement: null, lastSeed: 'last-0002' }, '/forge')).toEqual({ seed: 'last-0002' });
  });

  it('names none on a shared copy, whatever of the visitor\'s own the store still holds', () => {
    for (const page of ['/gallery', '/gallery/:id', '/gallery/by/:id']) {
      expect(buildCrashForensics({ settlement: OPEN, lastSeed: 'last-0002' }, page), page).toEqual({ seed: null });
    }
    window.history.pushState({}, '', '/gallery/some-copy');
    expect(buildCrashForensics({ settlement: OPEN })).toEqual({ seed: null });
    window.history.pushState({}, '', '/');
  });

  it("never gives a realm's own seed, nor anything else of the state", () => {
    const state = {
      settlement: OPEN, activeCampaignId: 'c1', auth: { user: { id: 'auth-uuid', email: 'p@example.com' } },
      campaigns: [{ id: 'c1', map: { seed: 'map-seed' }, worldState: { rngSeed: 'world-pulse:My realm', tick: 3 } }],
    };
    expect(buildCrashForensics(state, '/realm')).toEqual({ seed: 'open-0001' });
    expect(buildCrashForensics({ ...state, settlement: null }, '/realm')).toEqual({ seed: null });
  });

  it('never throws on a malformed / partial state', () => {
    for (const state of [null, undefined, {}, { settlement: 'x' }, { settlement: { _seed: { a: 1 } } }]) {
      expect(buildCrashForensics(state, '/forge')).toEqual({ seed: null });
    }
    expect(buildCrashForensics(null, undefined)).toEqual({ seed: null });
  });
});
