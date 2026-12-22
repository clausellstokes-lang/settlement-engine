/** @vitest-environment jsdom */
/**
 * THE SEAM'S WARNINGS (TOWN PAGES 3; the twenty-third chair, 10:33 UTC on 2026-12-19): `not_fit` and `larger_hold_most` are
 * warnings, printed first in what a pick changes, under its heading "What changes", which stands at the column's top from the start
 * (LISTS 1), and above its lists, with no heading of their own, in the form of the fit's warning. Their words: "{Count} institutions are too big for {town}." (the count in words, Two to Nine, "Ten or more" from ten)
 * and "Institutions too big for {town} hold most of its power."
 */
import { beforeAll, describe, expect, test, vi } from 'vitest';
import { fireEvent, render, waitFor } from '@testing-library/react';

const watch = vi.hoisted(() => ({ store: null }));
vi.mock('../../src/store/campaignSliceShared.js', async (importOriginal) => ({ ...(await importOriginal()), persistSaveUpdate: async () => true }));
vi.mock('../../src/store/index.js', async () => {
  const { create } = await import('zustand');
  const { immer } = await import('zustand/middleware/immer');
  const useStore = create(immer(() => ({})));
  watch.store = useStore;
  return { useStore };
});
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));

import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { applyTownChange } from '../../src/domain/townEdit/door.js';
import { sizesFromTown } from '../../src/domain/townEdit/weightSizes.js';
import { backingRowFor } from '../../src/data/institutionBacking.js';
import { institutionLadderEvicts } from '../../src/data/institutionLadders.js';
import { ALL_CATALOG_NAMES } from '../../src/domain/institutions/institutionCategory.js';
import { isCriminalInstitution } from '../../src/domain/people/cardVeil.js';
import DossierRail from '../../src/components/organic/DossierRail.jsx';
import TownAddingPage from '../../src/components/townPages/TownAddingPage.jsx';
import { leftPlace, countWords } from '../../src/copy/townPages.js';

beforeAll(() => {
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  Element.prototype.scrollIntoView = () => {};
});

describe('the seam\'s words', () => {
  test('the count in words from Two to Nine, "Ten or more" from ten; the power line', () => {
    expect(leftPlace('not_fit', 'Institutions', 'Goldbach', '2')).toEqual({ warn: 'Two institutions are too big for Goldbach.' });
    expect(leftPlace('not_fit', 'Institutions', 'Goldbach', '9')).toEqual({ warn: 'Nine institutions are too big for Goldbach.' });
    expect(leftPlace('not_fit', 'Institutions', 'Goldbach', '10')).toEqual({ warn: 'Ten or more institutions are too big for Goldbach.' });
    expect(leftPlace('not_fit', 'Institutions', 'Goldbach', '14')).toEqual({ warn: 'Ten or more institutions are too big for Goldbach.' });
    expect(countWords(5)).toBe('Five');
    expect(leftPlace('larger_hold_most', 'Power', 'Goldbach')).toEqual({ warn: 'Institutions too big for Goldbach hold most of its power.' });
  });
});

/** Catalogue institutions two sizes too big for the town, with political weight, in no ladder with the town's. */
function tooBig(town, count) {
  const held = new Set(town.institutions.map((i) => i.name));
  const out = [];
  for (const name of ALL_CATALOG_NAMES) {
    if (out.length === count) break;
    if (held.has(name) || /slave/i.test(name) || isCriminalInstitution({ name })) continue;
    const sizes = sizesFromTown(name, town.tier);
    const row = backingRowFor(name);
    if (!sizes || sizes.above !== 2 || !row || !(Number(row.weight) > 0) || Object.keys(row.shares || {}).join() === 'government') continue;
    if ([...held, ...out].some((h) => institutionLadderEvicts(h, name) || institutionLadderEvicts(name, h))) continue;
    out.push(name);
  }
  return out;
}

describe('the warnings on the page', () => {
  test('printed first in what a pick changes, under its heading and above its lists, in the fit warning\'s form', async () => {
    let settlement = generateSettlementPipeline({ settType: 'village', terrainOverride: 'plains', tradeRouteAccess: 'road', culture: 'germanic', monsterThreat: 'moderate' },
      null, { seed: 'weight-seam-1', customContent: {} });
    for (const name of tooBig(settlement, 2)) {
      const r = applyTownChange({ id: 's1', settlement }, { kind: 'add-institution', name, keepApart: true });
      expect(r.ok).toBe(true);
      settlement = r.town.settlement;
    }
    watch.store.setState((d) => {
      d.savedSettlements = [{ id: 's1', name: settlement.name, timestamp: '2026-12-19T00:00:00.000Z', settlement }];
      d.activeSaveId = 's1';
      d.settlement = settlement;
      d.townEdit = null;
      d.updateSavedSettlement = () => ({ ok: true });
    });
    const { container } = render(<DossierRail name="Institutions" settlement={settlement}><TownAddingPage kind="institution" saveId="s1" onClose={() => {}} /></DossierRail>);
    const page = await waitFor(() => { const p = container.querySelector('[data-town-page]'); expect(p).toBeTruthy(); return p; });
    const choice = [...page.querySelectorAll('[data-town-choice]')].find((b) => !b.hasAttribute('data-town-red'));
    fireEvent.click(choice);
    const warn = await waitFor(() => { const w = page.querySelector('.tp-pick [data-town-warn]'); expect(w).toBeTruthy(); return w; }, { timeout: 60_000 });
    expect(warn.classList.contains('tp-warn')).toBe(true);
    expect([...warn.querySelectorAll('.tp-warning')].map((p) => p.textContent)[0]).toBe(`Two institutions are too big for ${settlement.name}.`);
    const head = page.querySelector('.tp-changes__head');
    expect(head.compareDocumentPosition(warn) & Node.DOCUMENT_POSITION_FOLLOWING, 'under the column\'s heading').toBeTruthy();
    const parts = [...page.querySelectorAll('.tp-changes .tp-changes__part')];
    expect(parts.length, 'NOT VACUOUS: a list stands').toBeGreaterThan(0);
    expect(warn.compareDocumentPosition(parts[0]) & Node.DOCUMENT_POSITION_FOLLOWING, 'over the lists').toBeTruthy();
    // anchored: the same parts are found standing on the lines above
    expect([...page.querySelectorAll('.tp-changes__part')].map((p) => p.textContent).join(' ')).not.toMatch(/are too big for/); // not again under a heading
  }, 120_000);
});
