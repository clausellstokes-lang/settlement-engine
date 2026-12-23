/** @vitest-environment jsdom */
/**
 * safetyCrimeWaveExcludes.test.jsx — SURVEY S-D Y2 (the chair's ruling of 15:45 UTC, 2026-11-28): THREE LINES THAT SAY CRIME
 * IS KEPT DOWN, OR THE STRETCH IS QUIET, TAKE `excludes: crime wave` (the vocabulary's own rule for the atom: "A line that
 * says crime is kept down or the streets are quiet presumes its absence"):
 *   DS-DEF-3 Safe#4 "Visitors feel safe at {settlement}, and it is plain that somebody keeps it that way."
 *   DS-DEF-3 Very Safe#5 "The town's record of crimes at {settlement} is short: there is little crime to write down, …"
 *   RECENT_CHANGES calm C3 "It has been a quiet stretch, with nothing out of the ordinary to report."
 * The towns that printed them beside a live crime wave (the census of 900 C + 900 V owner pages): V:dp-town-100 (Safe#4, on the
 * Defense tab), C:dp-metropolis-22 (C3). Very Safe#5 printed on no page of either corpus: its exclude is held by the declaration.
 */
import React from 'react';
import { describe, it, expect, beforeAll, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import TOWNS from '../fixtures/surveyFinalTowns.json';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { DOSSIER_STATE_PROSE_DEFENSE } from '../../src/data/dossierStateProse/defense.generated.js';
import { variantByVid } from '../helpers/drawnProse.js';
import { RECENT_CHANGES } from '../../src/data/dailyLife/recentChanges.js';
import { deriveDailyLife } from '../../src/domain/dailyLife.js';
import { factsOf } from '../../src/domain/facts/factsOf.js';
import { DefenseTab } from '../../src/components/new/tabs/DefenseTab.jsx';

// the two DS-DEF-3 rows by their frozen vids (`poolMeta.vids`: the field that names a variant across a rewrite)
const SAFE4 = { leaf: 'defense', blockId: 'DS-DEF-3', poolKey: 'Safe', vid: 4 };
const VERY5 = { leaf: 'defense', blockId: 'DS-DEF-3', poolKey: 'Very Safe', vid: 5 };
const C3 = 'It has been a quiet stretch, with nothing out of the ordinary to report.';

afterEach(() => cleanup());

/** @param {{ poolKey: string, vid: number }} row @returns {any} the row as the leaf holds it */
function defenseVariant(row) {
  return (/** @type {any[]} */ (DOSSIER_STATE_PROSE_DEFENSE['DS-DEF-3'].pools[row.poolKey]) || []).find((v) => v && v.vid === row.vid) ?? null;
}
// RE-AIMED 2026-12-23 (the forge's figures set for the opening: safe or dangerous, d2c40b09df): V:dp-town-100 and C:dp-metropolis-22 hold no live crime
// wave now. Each arm takes the lowest of its plan and size that holds one AND prints the very line once the row's `no crime wave` is taken away
// (measured with the two marks lifted): V:dp-town-135 (Safe, the one of the plan's 150 towns) and C:dp-metropolis-37. A plan's config is one for a size, so
// the config is the census row's of the same plan and size
const born = (plan, seed, like) => {
  const row = TOWNS.find((t) => t.plan === plan && t.seed === like);
  const b = generateSettlementPipeline(birthConfig(row.config), null, { seed, customContent: {} });
  return withPublicProse(b, composePublicProse(b));
};

describe('S-D Y2: the quiet lines exclude a crime wave', () => {
  /** @type {any} */ let ledgerTown; /** @type {any} */ let calmTown;
  beforeAll(async () => { await loadGenerationLawPayloads(); ledgerTown = born('V', 'dp-town-135', 'dp-town-100'); calmTown = born('C', 'dp-metropolis-37', 'dp-metropolis-22'); }, 180000);

  it('the three rows declare it', () => {
    expect(defenseVariant(SAFE4)?.marks).toContain('no crime wave');
    expect(defenseVariant(VERY5)?.marks).toContain('no crime wave');
    const c3 = RECENT_CHANGES.calm.find((r) => r.id === 'C3');
    expect(c3.text).toBe(C3);
    expect(c3.excludes || []).toContain('crime wave');
  });

  it('V:dp-town-135 (a live crime wave): the Defense tab does not say visitors feel safe and somebody keeps it that way', () => {
    expect(factsOf(ledgerTown).crimeWave).toBe(true);
    const { container, unmount } = render(<DefenseTab settlement={ledgerTown} narrativeNote={null} publicDossier={false} playerView={false} />);
    const text = container.textContent || '';
    unmount();
    expect(text).toContain(ledgerTown.name);
    expect(text).not.toContain(variantByVid({ ...SAFE4, slots: { settlement: ledgerTown.name } })); // anchored: the town holds the wave (above)
  });

  it('C:dp-metropolis-37 (a live crime wave): the recent-changes line is not the quiet stretch', () => {
    expect(factsOf(calmTown).crimeWave).toBe(true);
    const text = deriveDailyLife(calmTown, { audience: 'owner' }).slots.recent_changes?.text;
    expect(text).not.toBe(C3); // anchored: the town holds the wave (above)
  });
});
