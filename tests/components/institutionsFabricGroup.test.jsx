/** @vitest-environment jsdom */
/**
 * X-46 car 3 — THE FABRIC ON THE INSTITUTIONS TAB (the chair's ruling, 2026-11-04, X46-3 hand-back
 * ruling 3): no Overview fabric line is built. The fabric rows (institutionalCatalog.js ::
 * isFabricInstitution) stay on the Institutions tab, in their own group at the BOTTOM of the
 * list headed "The fabric of the settlement", without a Backs row; the houses' list above holds houses
 * only. Pinned on a real village seed, rendered.
 */
import React from 'react';
import { describe, it, expect, afterEach, beforeAll, vi } from 'vitest';
import { render, cleanup } from '@testing-library/react';

vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));

import InstitutionsTab from '../../src/components/new/tabs/InstitutionsTab.jsx';
import { isFabricInstitution } from '../../src/data/institutionalCatalog.js';
import { institutionHouseLabelShownIn } from '../../src/domain/display/institutionDisplayNameShown.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

/** @type {any} */
let village;
beforeAll(async () => {
  if (typeof window !== 'undefined' && !window.matchMedia) {
    window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  }
  await loadGenerationLawPayloads();
  village = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: 'village' }), null, { seed: 'x46-fabric-village-1' });
}, 120_000);
afterEach(() => cleanup());

// RE-AIMED 2026-12-22 (RUN 2, TABS SWITCH D 1, T-19 point 2 (c)): the switched page is one roll with no wrapper of its own round
// the houses or the fabric; the fabric's group is what stands after its printed head, the houses what stands before it.
const labelsIn = (cards) => cards.map((card) => card.querySelector('.lk-entry__name span[title], .lk-entry__name span')?.textContent);

describe('X-46 car 3 — the fabric of the place, its own group at the foot of the Institutions tab', () => {
  it('the village seed carries fabric rows and houses (the premise of the render below)', () => {
    expect(village.tier).toBe('village');
    // Re-keyed by identity 2026-11-04 (rung-1 pins, unit 1): x46-2 renamed the village Dwellings row
    // "Dwellings (80-180)" → "Dwellings (15-100)" (4ecd7f3, the owner's household column); same row.
    expect(village.institutions.filter(isFabricInstitution).map((i) => i.name).sort()).toEqual(['Dwellings (15-100)', 'Multiple water sources']);
    expect(village.institutions.filter((i) => !isFabricInstitution(i)).length).toBeGreaterThan(4);
  });

  it('lists houses only in the houses\' stack, and the fabric in its own group headed "The fabric of the settlement", last, with no Backs row', () => {
    const { container } = render(<InstitutionsTab settlement={village} />);
    const heads = [...container.querySelectorAll('h3.lk-group')];
    expect(heads.map((h) => h.textContent)).toEqual(['The fabric of the settlement']);
    const cards = [...container.querySelectorAll('[data-testid="institution-card"]')];
    // the group sits after the houses: a card belongs to it only where it follows the head
    const fabric = cards.filter((c) => heads[0].compareDocumentPosition(c) & Node.DOCUMENT_POSITION_FOLLOWING);
    const stack = cards.filter((c) => heads[0].compareDocumentPosition(c) & Node.DOCUMENT_POSITION_PRECEDING);
    expect(fabric.length + stack.length).toBe(cards.length);

    // RE-KEYED (R2-CODE-B round 3, ruling (a)): the card names its house by the house label, the one
    // display leaf ("Dwellings (15-100)" reads "Dwellings"); same cards, same order of groups.
    // RE-AIMED 2026-12-22 (RUN 2, NAMES BUILD 1 unit 2 (CN-4) and row 336): by the label this village prints it under, its culture's name and
    // the curled mark with it.
    const labelOf = (i) => institutionHouseLabelShownIn(i, village);
    const houseLabels = village.institutions.filter((i) => !isFabricInstitution(i)).map(labelOf).sort();
    const fabricLabels = village.institutions.filter(isFabricInstitution).map(labelOf).sort();
    expect(labelsIn(stack).sort()).toEqual(houseLabels);
    expect(labelsIn(fabric).sort()).toEqual(fabricLabels);

    // no Backs row on a fabric card — anchored: the houses above do carry Backs rows
    expect(stack.filter((c) => c.querySelector('[data-testid="institution-backs"]')).length).toBeGreaterThan(0);
    expect(fabric.filter((c) => c.querySelector('[data-testid="institution-backs"]')).length).toBe(0);
  });

  it('prints no fabric group for a roster with no fabric rows', () => {
    const housesOnly = { ...village, institutions: village.institutions.filter((i) => !isFabricInstitution(i)) };
    const { container } = render(<InstitutionsTab settlement={housesOnly} />);
    // re-aimed (TABS SWITCH D 1, T-19 point 2 (c)): the roll's houses, and no group label (the fabric's head) on the page
    expect(container.querySelectorAll('[data-testid="institution-card"]').length).toBeGreaterThan(0);
    expect(container.querySelector('h3.lk-group')).toBeNull();
  });
});
