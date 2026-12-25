/** @vitest-environment jsdom */
/**
 * ON A READER'S PAGE EVERY PART OF A DOSSIER'S PAGE DRAWS FROM THE RECORD THE PAGE IS HANDED AND NOTHING ELSE; on the
 * maker's own page, not a shared one, a part reads as today (N-16 point 4 (a)). The dossier's session notices and its
 * regeneration overlay: on both faces of a shared page, every group and tab walked, in every state of the app's own
 * store this file makes, what prints (its text and its attributes) is what an empty store prints; the maker's own page
 * is the control.
 */
import React from 'react';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
vi.mock('../../src/lib/supabase.js', async (importOriginal) => ({ ...(await importOriginal()), isConfigured: true }));
vi.mock('../../src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
vi.mock('../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));
import { act, cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import TOWNS from '../fixtures/surveyFinalTowns.json';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { atRestDossier } from '../../src/lib/gallery.js';
import { deriveRegenerationDelta } from '../../src/domain/regenerationDelta.js';
import { useStore } from '../../src/store/index.js';
import PublicDossierView from '../../src/components/PublicDossierView.jsx';
import { loadVoices } from '../../src/components/primitives/CardVoice.jsx';
import OutputContainer from '../../src/components/OutputContainer.jsx';

window.matchMedia = window.matchMedia || /** @type {any} */ ((q) => ({ media: q, matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));

const born = (plan, seed) => {
  const row = TOWNS.find((t) => t.plan === plan && t.seed === seed);
  return generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
};
const ERROR = 'An error of the viewer\'s own session; not enough credits.';
const PROGRESS = 'A progress line of the viewer\'s own session.';
const EMPTY = { settlement: null, aiSettlement: null, aiError: null, aiRegenerating: false, aiProgress: '', aiPartialFailure: null, aiViolations: null, lastRegenerationDelta: null, showNarrative: false };

/** A read waits for the page to settle: two looks a beat apart print the same page (at most forty looks of 150 ms). @param {Element} container */
async function settled(container) {
  let before = container.innerHTML;
  for (let look = 0; look < 40; look++) {
    await act(async () => { await new Promise((r) => setTimeout(r, 150)); });
    const now = container.innerHTML;
    if (now === before) return;
    before = now;
  }
}

/** The page's lines and attributes, every group and tab, as one string. @param {Element} container */
async function walked(container) {
  const norm = (/** @type {string} */ h) => h.replace(/[:«»]r[0-9a-z]+[:«»]|_r_[0-9a-z]+_/g, '·id·');
  const groups = () => [...container.querySelectorAll('[aria-label="Dossier sections"] [role="tab"]')];
  const subs = () => [...container.querySelectorAll('[aria-label="Dossier pages"] [role="tab"]')];
  await waitFor(() => expect(groups().length).toBeGreaterThan(0));
  const out = [];
  for (let g = 0; g < groups().length; g++) {
    fireEvent.click(groups()[g]);
    for (let i = 0; i < subs().length; i++) {
      const tab = subs()[i];
      fireEvent.click(tab);
      const id = (tab.id || '').replace(/^sf-tab-/, '');
      try { await waitFor(() => expect((container.querySelector(`#sf-panel-${id}`)?.textContent || '').length).toBeGreaterThan(15), { timeout: 10000 }); } catch { /* read as it is */ }
      await settled(container);
      out.push(`${g}/${i}\n${norm(container.innerHTML)}`);
    }
  }
  return out.join('\n');
}

/** @param {React.ReactElement} element @param {Record<string, unknown>} store */
async function shown(element, store) {
  act(() => { useStore.setState({ ...EMPTY, ...store }); });
  const { container, unmount } = render(element);
  const page = await walked(container);
  unmount();
  return page;
}

afterEach(() => { cleanup(); act(() => { useStore.setState(EMPTY); }); });

describe('the session notices and the regeneration overlay draw from the record a page is handed and nothing else', () => {
  /** @type {any} */ let page; /** @type {any} */ let viewer; /** @type {Array<[string, Record<string, unknown>]>} */ let STATES;
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    await loadVoices(); // a settlement shared whole speaks since 2026-12-25 (SAMPLE WORDS I7), and its lines are fetched by the first page drawn: here before it
    page = born('C', 'dp-town-36'); viewer = born('V', 'dp-city-104');
    const delta = deriveRegenerationDelta(viewer, { ...viewer, npcs: viewer.npcs.slice(1) });
    STATES = [
      ['an error and a delta', { lastRegenerationDelta: delta, aiError: ERROR }],
      ['a regeneration under way', { aiRegenerating: true, aiProgress: PROGRESS }],
      ['every notice of a session, another town and its narration in the store', {
        settlement: viewer, aiSettlement: viewer, showNarrative: true, lastRegenerationDelta: delta, aiError: ERROR,
        aiRegenerating: true, aiProgress: PROGRESS, aiPartialFailure: { failedFields: ['economy'] },
        aiViolations: { ok: false, violations: [{ kind: 'invented_entity', detail: 'x' }] },
      }],
    ];
  }, 240000);

  for (const [face, shareDm] of /** @type {const} */ ([['the full face', true], ['the players\' face', false]])) {
    test(`a shared page, ${face}: what prints in every state of the store is what an empty store prints`, async () => {
      const dossier = atRestDossier({ id: 'p', public_slug: 'p', name: page.name, tier: page.tier, data: page, gallery_share_dm: shareDm });
      const el = <PublicDossierView dossier={dossier} showHeader={false} />;
      const empty = await shown(el, {});
      expect(empty, 'anti-vacuity: the page prints its own town').toContain(String(page.name));
      for (const [state, store] of STATES) expect(await shown(el, store), state).toBe(empty);
    }, 600000);
  }

  test("the maker's own page (the control): the session's notices and the overlay print as today", async () => {
    act(() => { useStore.setState({ ...EMPTY, ...STATES[0][1], ...STATES[1][1] }); });
    const { container } = render(<OutputContainer settlement={page} />);
    const text = container.textContent || '';
    expect(text).toContain(ERROR);
    expect([...container.querySelectorAll('span')].map((s) => (s.textContent || '').trim()), "the rerun card's own heading").toContain('What changed');
    expect(text).not.toContain(PROGRESS); // row 476: on a desk the bookmark's own line says it // anchored: the same text is found to hold the error's line above
  }, 120000);
});
