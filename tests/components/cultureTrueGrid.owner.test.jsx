/** @vitest-environment jsdom */
/**
 * cultureTrueGrid.owner.test.jsx — POINT 127, ARM B (the owner's page): the 25 towns of cultureTrueGrid.shared.mjs born
 * as the census births them, rendered through the real OutputContainer as the owner sees it, walked (every group, sub-tab
 * and disclosure: pageCensusWalk.shared.mjs :: walkDossier), and judged: no printed line holds a frozen word
 * (tests/helpers/cultureTrueWords.js) beyond a culture's own word and the named SHRINK-ONLY allowances (127b, 127c).
 * The ruling: the thirteenth chair's 127-2 (2026-11-30). Its twin for the players' page: cultureTrueGrid.players.test.jsx.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
// CURES LOOK 2, unit (29) (the chair's ruling of 04:03 UTC on 2026-12-16): this file needs the War and Faith tabs, so it turns their
// switches on for its own run (src/config/dossierWorldTabs.js ships both off); nothing else of the file changes.
vi.mock('../../src/config/dossierWorldTabs.js', async () => (await import('../helpers/worldTabsSwitch.jsx')).SWITCHES_MODULE);
import { worldTabsHiddenCase } from '../helpers/worldTabsSwitch.jsx';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { storeFor, walkDossier } from './pageCensusWalk.shared.mjs';
import { ALLOWANCES, ALLOWANCE_CEILING, ARM_B_ROWS as ROWS, ARM_B_WORD_RE, GRID, judgePage, printLinesOf, rowConfig, splitFaithViews, warFaithDeskVariants } from './cultureTrueGrid.shared.mjs';
import { FROZEN_WORD_RE } from '../helpers/cultureTrueWords.js';

const mocks = vi.hoisted(() => ({ store: {} }));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(mocks.store);
  useStore.subscribe = () => () => {}; useStore.getState = () => mocks.store;
  return { useStore };
});
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
vi.mock('../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));

import OutputContainer from '../../src/components/OutputContainer.jsx';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { deriveSystemState } from '../../src/domain/state/deriveSystemState.js';
import { resolveSettlementCulture } from '../../src/domain/resolveCulture.js';
import { printedQuotesOf } from '../../src/domain/voices/voicePlan.js';
import { buildPrintProse } from '../../src/domain/display/stateProse/printProse.js';
import { normalizeSettlement } from '../../src/domain/normalizeSettlement.js';
import { StateProse } from '../../src/pdf/primitives/StateProse.jsx';

const viewport = { matches: false, listeners: new Set() };
window.matchMedia = Object.assign(vi.fn((q) => ({ media: q, get matches() { return viewport.matches; }, addEventListener: (_t, f) => viewport.listeners.add(f), removeEventListener: (_t, f) => viewport.listeners.delete(f), addListener: (f) => viewport.listeners.add(f), removeListener: (f) => viewport.listeners.delete(f) })), { SF_CONTROLLED: true });
afterEach(cleanup);

const used = new Set(); let quotesSeen = 0;
describe('127 arm B, the owner\'s page: no frozen word prints in the grid (a culture\'s own word and the shrink-only allowances excepted)', () => {
  for (const row of ROWS) {
    test(`${row.seed} (${row.culture})`, async () => {
      await loadGenerationLawPayloads();
      const born = generateSettlementPipeline(birthConfig(rowConfig(row)), null, { seed: row.seed, customContent: {} });
      expect(resolveSettlementCulture(born), 'the grid row\'s culture is pinned').toBe(row.culture);
      const town = withPublicProse(born, composePublicProse(born));
      mocks.store = { ...storeFor(town, vi.fn), systemState: deriveSystemState(born) };
      const { container } = render(<OutputContainer settlement={town} />);
      const views = await walkDossier(container, { fireEvent, waitFor, expect });
      expect(Object.keys(views).length, 'anti-vacuity: the walk reached the tabs').toBeGreaterThanOrEqual(15);
      // THE VOICES (the thirteenth chair, 10:44 and 14:20, 2026-11-30: "arm B must walk the quotes"; point 126b): every quote the
      // owner's cards print and its byline "<Name>, <role>" (the byline reads the card's STORED title: voicePlan.js :: speakerOf),
      // judged by the same law; they load lazily on the page, so they are read from their one source here
      const quotes = Object.values(printedQuotesOf(town));
      quotesSeen += quotes.length;
      views.voices = quotes.flatMap((q) => [q.text, q.role ? `${q.name}, ${q.role}` : q.name]);
      // FAITH-CURE AR-8: the draft PDF's state-prose chapters, kickers and paragraphs, as the export builds them
      // (utils/generateSettlementPDF.js: the normalized record, the faith seam unlocked)
      Object.assign(views, printLinesOf(buildPrintProse(normalizeSettlement(town), { faithUnlocked: true }), StateProse));
      // the faith views on every row with arm B's words; the rest of a census row's page as before (isFaithView says why)
      const { faith, rest } = splitFaithViews(views);
      expect(Object.keys(faith), 'anti-vacuity: the Faith tab was walked').toContain('World/Faith');
      const judged = [judgePage(faith, row.culture, ARM_B_WORD_RE), ...(GRID.includes(row) ? [judgePage(rest, row.culture, FROZEN_WORD_RE)] : [])];
      const violations = judged.flatMap((j) => j.violations);
      for (const j of judged) for (const id of j.used) used.add(id);
      expect(violations.length, `the frozen words this page prints:\n${violations.join('\n')}`).toBe(0);
    }, 300000);
  }
  // FAITH-CURE AR-8 (3) and AR-8c: the war-and-faith desk's pools (DS-WAR-*, DS-FTH-*), every variant, in every culture of the
  // grid (they print alike in all)
  test('the war-and-faith desk (DS-WAR-*, DS-FTH-*), every variant, judged in every culture', () => {
    const pool = warFaithDeskVariants();
    expect(Object.keys(pool).some((k) => k.startsWith('DS-WAR-')) && Object.keys(pool).some((k) => k.startsWith('DS-FTH-4 ')), 'anti-vacuity: both desks').toBe(true);
    expect(Object.values(pool).flat().length, 'anti-vacuity: the pools hold their variants').toBeGreaterThanOrEqual(400);
    const found = [];
    for (const culture of new Set(GRID.map((r) => r.culture))) found.push(...judgePage(pool, culture, ARM_B_WORD_RE).violations.map((v) => `${culture}: ${v}`));
    expect(found.length, `the frozen words the pool prints:\n${found.join('\n')}`).toBe(0);
  });
  test('the allowances are shrink-only: never above the ceiling, and every one naming this page is read here', () => {
    expect(quotesSeen, 'anti-vacuity: the grid\'s owner pages print quotes').toBeGreaterThan(0);
    expect(ALLOWANCES.length).toBeLessThanOrEqual(ALLOWANCE_CEILING);
    expect(ALLOWANCES.filter((a) => a.pages.includes('owner') && !used.has(a.id)).map((a) => a.id)).toEqual([]);
  });
});

// CURES LOOK 2, unit (29): with its two switches off, a settlement's page registers neither the War nor the Faith tab.
test('with the War and Faith switches off, the page registers neither tab (CURES LOOK 2, unit (29))', () => worldTabsHiddenCase((town) => { mocks.store = storeFor(town, vi.fn); }));
