/** @vitest-environment jsdom */
/**
 * pdfCurePreviewAudience.test.jsx — PDF-CURE PREVIEW-AUDIENCE (the fifteenth chair's ruling, 2026-12-05).
 *
 * THE OWNER'S "VIEW AS PLAYER" SCREEN SHOWS WHAT THE PLAYERS SEE, ON EVERY TAB. The Services tab answered the players'
 * audience on that screen (`servicesShownOf(..., { audience: publicDossier || playerView ? 'player' : 'owner' })`) while
 * the Institutions tab answered the owner's (`publicDossier ? 'player' : 'owner'`), so the preview's house cards showed rows
 * the players' page does not print (READER CLOSE: 5 rows of 583 over 120 owner records, e.g. "Land claims" under
 * Subsistence farming; none the other way). No player is served by that screen; it mis-told the owner. Display only.
 */
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';

vi.mock('../../src/store/index.js', () => {
  const data = { campaigns: [] };
  function useStore(selector) { return selector(data); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => data;
  return { useStore, default: useStore };
});

import React from 'react';
import { cleanup, render } from '@testing-library/react';
import InstitutionsTab from '../../src/components/new/tabs/InstitutionsTab.jsx';
import { ServicesTab } from '../../src/components/new/tabs/ServicesTab.jsx';
import { townOffersOf } from '../../src/domain/display/townOffers.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

const RIDERS = { _institutionToggles: {}, _categoryToggles: {}, _goodsToggles: {}, _servicesToggles: {}, _randomizePriorities: true };
/** @param {React.ReactElement} el */
const textOf = (el) => { const { container } = render(el); const x = container.textContent || ''; cleanup(); return x; };

afterEach(() => cleanup());

describe('PREVIEW-AUDIENCE: the owner\'s player-view screen answers the players\' audience on both tabs', () => {
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    window.matchMedia = window.matchMedia || (() => /** @type {any} */ ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
  });

  // RE-KEYED 2026-12-23 (RUN 23, the forge's figures set for the opening, 3d53e4737e to d4c98b156a): pdfcure-thorp-0's Informal elder consensus offers land claims to both audiences now; thorp-3 is the lowest of
  // the family whose claims the owner's audience alone holds (was pdfcure-thorp-0, Víkvik)
  test('Hammerfjeld: the owner\'s own view lists "Land claims" on both tabs; the preview lists it on neither', () => {
    const t = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...RIDERS, settType: 'thorp' }), null, { seed: 'pdfcure-thorp-3', customContent: {} });
    const derived = (/** @type {'owner' | 'player'} */ audience) => townOffersOf(t, { audience }).filter((r) => r.derived).map((r) => r.name);
    expect(derived('owner'), 'the owner\'s audience holds it (non-vacuity)').toContain('Land claims');
    expectAbsentWithAnchor(derived('player').concat(['(players)']), 'Land claims', '(players)', 'the players\' audience');
    const tabs = (/** @type {boolean} */ playerView) => ({
      institutions: textOf(<InstitutionsTab settlement={t} playerView={playerView} />),
      services: textOf(<ServicesTab services={t.availableServices} settlement={t} narrativeNote={null} playerView={playerView} />),
    });
    const own = tabs(false);
    expect(own.institutions, 'the owner\'s Institutions tab').toContain('Land claims');
    expect(own.services, 'the owner\'s Services tab').toContain('Land claims');
    const preview = tabs(true);
    expectAbsentWithAnchor(preview.institutions, 'Land claims', 'Subsistence farming', 'the preview\'s Institutions tab');
    const firstStored = Object.values(t.availableServices || {}).flat().map((/** @type {any} */ r) => r?.name).find(Boolean);
    expectAbsentWithAnchor(preview.services, 'Land claims', firstStored, 'the preview\'s Services tab');
  }, 120000);
});
