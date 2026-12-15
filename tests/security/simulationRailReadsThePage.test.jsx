/** @vitest-environment jsdom */
/**
 * ON A READER'S PAGE EVERY PART OF A DOSSIER'S PAGE DRAWS FROM THE RECORD THE PAGE IS HANDED AND NOTHING ELSE; on the
 * maker's own page, not a shared one, a part reads as today (N-16 point 4 (a)). The dossier's "How this was simulated"
 * rail, handed the page's record as a shared page hands it, in every state of the app's own store this file makes, with
 * the maker's own mounting (handed nothing) as the control.
 */
import { afterEach, beforeAll, describe, expect, test } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';
import TOWNS from '../fixtures/surveyFinalTowns.json';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { useStore } from '../../src/store/index.js';
import PipelineRail from '../../src/components/PipelineRail.jsx';

const born = (plan, seed) => {
  const row = TOWNS.find((t) => t.plan === plan && t.seed === seed);
  return generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
};
const VIEWER_STEP = 'A step summary of the viewer\'s own session.';
const HISTORY = [{ id: 'resolveConfig', ts: 1, summary: VIEWER_STEP }, { id: 'assembleInstitutions', ts: 2, summary: 'Another of the viewer\'s steps.' }];
const STORE_EMPTY = { pipelineHistory: [], settlement: null };

const shown = (element, store) => {
  act(() => { useStore.setState({ ...STORE_EMPTY, ...store }); });
  const { container, unmount } = render(element);
  const text = container.textContent || '';
  unmount();
  return text;
};

afterEach(() => { cleanup(); act(() => { useStore.setState(STORE_EMPTY); }); });

describe('the simulation rail handed a page\'s record draws from that record and nothing else', () => {
  /** @type {any} */ let page; /** @type {any} */ let other;
  beforeAll(async () => { await loadGenerationLawPayloads(); page = born('C', 'dp-town-36'); other = born('V', 'dp-city-104'); }, 240000);

  test('handed the page\'s record: what prints in every state of the store is what an empty store prints', () => {
    const empty = shown(<PipelineRail compact={false} settlement={page} />, {});
    expect(empty.length, 'anti-vacuity: the rail prints the page\'s own spine').toBeGreaterThan(0);
    expect(empty).not.toContain(VIEWER_STEP); // anchored: the line above proves the subject is there to be searched
    for (const [state, store] of [['a pipeline history', { pipelineHistory: HISTORY }], ['a pipeline history and another town', { pipelineHistory: HISTORY, settlement: other }]]) {
      expect(shown(<PipelineRail compact={false} settlement={page} />, store), state).toBe(empty);
    }
  });

  test("the maker's own mounting (the control, handed nothing): the session's steps print as today", () => {
    const own = shown(<PipelineRail compact={false} />, { pipelineHistory: HISTORY, settlement: page });
    expect(own).toContain(VIEWER_STEP);
  });
});
