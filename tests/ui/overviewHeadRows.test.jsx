// @vitest-environment jsdom
/**
 * THE OVERVIEW'S SHEET HEAD, ITS ROWS AND ITS MARKS (FIXES 6, (GB) and (T7)).
 * (GB) the owner's word of 2026-12-19, "Governed by should be in its own row": the culture's sentence keeps its row, and "Governed
 * by:" with the governing name and the stability stands on a row of its own under it, in the head's own line, the words as served;
 * where only one of the two exists, one row. Drawing alone: a reader's page prints the line shipped at the save, in the same rows.
 * (T7) the owner's word of 2026-12-19, "Do fix 7": (a) the separating dot of the governing row is held to the word before it (its
 * own run, which holds no letter), so a fold never begins with it; the browser case (e2e/overview-head-folds.spec.js) reads where
 * each line begins at 390 and 320; (b) the town's character is quoted in curly marks, the words inside letter for letter.
 */
import React from 'react';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
vi.mock('../../src/lib/supabase.js', async () => (await import('./lookPatternGuard.js')).supabaseStub());
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { OverviewTab } from '../../src/components/new/tabs/OverviewTab.jsx';
import { HistoryTab } from '../../src/components/new/tabs/HistoryTab.jsx';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';

let town = null;
beforeAll(async () => {
  if (!window.matchMedia) window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  await loadGenerationLawPayloads();
  town = structuredClone(generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: 'town' }), null, { seed: 'fixes-6-head', customContent: {} }));
}, 600000);
afterEach(() => cleanup());

const variant = (over) => { const T = structuredClone(town); over(T); return T; };
const rowsOf = (c) => ({
  scope: c.querySelector('[data-testid="overview-identity-line"]'),
  governs: c.querySelector('[data-testid="overview-identity-governs"]'),
});

// RE-AIMED 2026-12-22 (RUN 2, the law of the seat, GOVERNMENT ONE 4): the line names the settlement's government (`powerStructure.government`),
// which stands apart from the power in the seat (`governingName`), so the two cases of a government hand it by that field.
describe('(GB) "GOVERNED BY" ON A ROW OF ITS OWN', () => {
  test('the maker\'s page: two rows, the culture\'s first, each the head\'s own line; the words as before, the dot held to the word before it', () => {
    const T = variant((t) => { t.powerStructure = { ...(t.powerStructure || {}), government: 'The Burgher Council of the Seven Wards', stability: 'Stable' }; });
    const { container } = render(<OverviewTab settlement={T} />);
    const { scope, governs } = rowsOf(container);
    expect(scope, 'positive control: the culture\'s row').not.toBeNull();
    expect(governs).not.toBeNull();
    expect(scope.nextElementSibling).toBe(governs);
    expect(scope.textContent).toMatch(/\S/);
    expect(scope.textContent).not.toContain('Governed by'); // anchored: the same row is found to hold words on the line above
    expect(governs.textContent).toBe('Governed by: The Burgher Council of the Seven Wards · Stable');
    for (const p of [scope, governs]) expect([p.tagName, p.className]).toEqual(['P', 'lk-head__line']);
    const dots = governs.querySelectorAll('.lk-overview-dot');
    expect([...dots].map((d) => d.textContent)).toEqual([' ·']);
    expect(dots[0].previousSibling.textContent, 'the dot follows the governing name').toBe('The Burgher Council of the Seven Wards');
    expect(dots[0].nextSibling.textContent, 'a plain space after the dot: the fold falls there').toBe(' ');
  });
  test('only the governing line: one row; only the culture\'s sentence: one row', () => {
    const noScope = variant((t) => { t.culturalIdentity = { key: 'mixed', label: 'Mixed' }; t.config = { ...t.config, culture: 'mixed' }; t.powerStructure = { governingName: 'The Reeve', stability: 'Tense', factions: [] }; });
    const a = render(<OverviewTab settlement={noScope} />).container;
    const ra = rowsOf(a);
    if (ra.scope) expect(ra.scope.textContent.length).toBeGreaterThan(0); // a culture with a phrase keeps its row
    expect(ra.governs.textContent).toBe('Governed by: The Reeve · Tense');
    cleanup();
    const noGov = variant((t) => { t.powerStructure = { factions: [] }; });
    const b = render(<OverviewTab settlement={noGov} />).container;
    const rb = rowsOf(b);
    expect(rb.governs, 'no governing line: no row for it').toBeNull();
    expect(rb.scope, 'positive control: the culture\'s row stands alone').not.toBeNull();
    expect(b.textContent).not.toContain('Governed by'); // anchored: the culture's row is found drawn in this same render on the line above
  });
  test('a reader\'s page: the line shipped at the save, in the same two rows', () => {
    const T = variant((t) => { t.powerStructure = { ...(t.powerStructure || {}), government: 'The Burgher Council', stability: 'Stable' }; });
    const shipped = withPublicProse(T, composePublicProse(T));
    const { container } = render(<OverviewTab settlement={shipped} publicDossier playerView={false} />);
    const { scope, governs } = rowsOf(container);
    expect(scope).not.toBeNull();
    expect(governs.textContent).toBe('Governed by: The Burgher Council · Stable');
  });
});

describe('(T7) (b) THE CHARACTER IN CURLY MARKS', () => {
  test('the opening and the closing curly mark, the words inside letter for letter; no straight mark', () => {
    const T = variant((t) => { t.history = { ...(t.history || {}), historicalCharacter: 'It has come through the Purge and simply continued' }; });
    const { container } = render(<OverviewTab settlement={T} />);
    const q = [...container.querySelectorAll('.lk-head .lk-head__line.lk-i')].find((p) => p.textContent.includes('Purge'));
    expect(q, 'positive control: the character\'s line').toBeTruthy();
    expect(q.textContent).toBe('\u201CIt has come through the Purge and simply continued.\u201D');
    expect(q.textContent).not.toContain('"'); // anchored: the same line is held to its whole quoted sentence on the line above
  });
  // (T7b) (the twenty-fourth chair's order of 01:36 UTC on 2026-12-20, by the owner's word "Do fix 7"): the History tab's character
  // line takes the same marks
  test('the History tab\'s character line: the opening and the closing curly mark, no straight mark', () => {
    const T = variant((t) => { t.history = { ...(t.history || {}), historicalCharacter: 'It has come through the Purge and simply continued' }; });
    const { container } = render(<HistoryTab settlement={T} />);
    const q = container.querySelector('.lk-history-character');
    expect(q, 'positive control: the character\'s line').toBeTruthy();
    expect(q.textContent).toBe('\u201CIt has come through the Purge and simply continued.\u201D');
    expect(q.textContent).not.toContain('"'); // anchored: the same line is held to its whole quoted sentence on the line above
  });
});
