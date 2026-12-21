/**
 * tests/domain/legitimacyPlacePrecondition.test.js: THE ONE PRECONDITION OF THE PASS (POWER LAW; the chair's ruling of
 * 15:34 UTC on 2026-12-20, point 5). The pass is the ONLY writer of the `place` row, and a writer that derives the score
 * AFRESH writes the breakdown afresh with it (no `place` row carried over), so the cut is taken once: a legitimacy derived
 * afresh from the fares, with a ruler below first, takes the cut once, however often it is derived and the pass laid.
 */
import { describe, expect, test } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { computePublicLegitimacy } from '../../src/generators/factionDynamics.js';
import { PLACE_BREAKDOWN_KEY, withRulerPlaceCut } from '../../src/domain/factions/legitimacyPlace.js';

const record = (publicLegitimacy) => ({
  powerStructure: {
    publicLegitimacy,
    factions: [
      { faction: 'Town Council', isGoverning: true, power: 10, category: 'government' },
      { faction: 'Merchant Guilds', power: 30, category: 'economy' },
      { faction: 'Religious Authorities', power: 30, category: 'religious' },
    ],
  },
});
const ECONOMY = { prosperity: 'Comfortable', safetyProfile: { safetyLabel: 'Safe' }, foodSecurity: { label: 'Adequate' } };

describe('the pass is the only writer of the place row', () => {
  test('a legitimacy derived afresh, with the ruler third, takes the cut once', () => {
    const fresh = computePublicLegitimacy(ECONOMY, null, 'town');
    expect(Object.hasOwn(fresh.breakdown, PLACE_BREAKDOWN_KEY)).toBe(false);
    const once = withRulerPlaceCut(record(fresh));
    const L = once.powerStructure.publicLegitimacy;
    expect(L.score).toBe(Math.max(0, fresh.score - 6));
    // derived afresh again (the breakdown written afresh, no row carried over), then the pass: the same, the cut once
    const again = withRulerPlaceCut(record(computePublicLegitimacy(ECONOMY, null, 'town')));
    expect(JSON.stringify(again)).toBe(JSON.stringify(once));
    expect(JSON.stringify(withRulerPlaceCut(once))).toBe(JSON.stringify(once));
  });

  test('no source file but the pass writes the place row', () => {
    const files = [];
    const walk = (dir) => { for (const n of readdirSync(dir)) { const p = join(dir, n); if (statSync(p).isDirectory()) walk(p); else if (/\.(js|jsx|mjs)$/.test(n)) files.push(p); } };
    walk(new URL('../../src', import.meta.url).pathname);
    const writers = files.filter((f) => /\[PLACE_BREAKDOWN_KEY\]\s*:|\bplace\s*:\s*-/.test(readFileSync(f, 'utf8')));
    expect(writers.map((f) => f.slice(f.indexOf('src/')))).toEqual(['src/domain/factions/legitimacyPlace.js']);
  });
});
