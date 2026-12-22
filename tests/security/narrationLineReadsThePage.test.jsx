/** @vitest-environment jsdom */
/**
 * THE NARRATION'S LINE AT A PHONE'S WIDTH DRAWS ON THE MAKER'S OWN PAGE ALONE (row 476; beside sessionNoticesReadThePage.test.jsx,
 * which reads the same store at a desk's width). While a settlement is narrated the bookmark's line says how it goes; on a phone,
 * where that line stands inside the closed menu "Actions", one line of plain text at the head of the page says it. THE GUARANTEE:
 * on both faces of a shared page nothing of the viewer's own session prints at that width either, whatever their own store holds.
 */
import React from 'react';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
const W = vi.hoisted(() => ({ phone: true }));
vi.mock('../../src/lib/supabase.js', async (importOriginal) => ({ ...(await importOriginal()), isConfigured: true }));
vi.mock('../../src/hooks/useIsMobile.js', async (importOriginal) => ({ ...(await importOriginal()), default: () => W.phone }));
vi.mock('../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));
import { act, cleanup, render, waitFor } from '@testing-library/react';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { atRestDossier } from '../../src/lib/gallery.js';
import { useStore } from '../../src/store/index.js';
import PublicDossierView from '../../src/components/PublicDossierView.jsx';
import OutputContainer from '../../src/components/OutputContainer.jsx';

window.matchMedia = window.matchMedia || /** @type {any} */ ((q) => ({ media: q, matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));

const PROGRESS = 'A progress line of the viewer\'s own session.';
const EMPTY = { settlement: null, aiSettlement: null, aiError: null, aiLoading: false, aiRegenerating: false, aiProgress: '', showNarrative: false };
const RUNNING = [
  ['a narration again', { aiLoading: true, aiRegenerating: true, aiProgress: PROGRESS }],
  ['a first narration', { aiLoading: true, aiRegenerating: false, aiProgress: PROGRESS }],
];
afterEach(() => { cleanup(); W.phone = true; act(() => { useStore.setState(EMPTY); }); });

describe('the narration\'s line at the head of the page', () => {
  /** @type {any} */ let town;
  beforeAll(() => { town = generateSettlementPipeline(/** @type {any} */ ({ settType: 'village' }), null, { seed: 'narration-line', customContent: {} }); }, 60000);
  const drawn = async (/** @type {React.ReactElement} */ el, /** @type {any} */ store) => {
    act(() => { useStore.setState({ ...EMPTY, ...store }); });
    const { container } = render(el);
    await waitFor(() => expect(container.querySelector('[role="tab"]')).toBeTruthy(), { timeout: 20000 });
    return container;
  };

  test('the maker\'s own page: at a phone\'s width one line of plain text, no box; at a desk\'s none, and no floating box', async () => {
    for (const [what, store] of RUNNING) {
      W.phone = true;
      const line = (await drawn(<OutputContainer settlement={town} />, store)).querySelector('[data-narration-line]');
      expect(line?.textContent, what).toBe(PROGRESS);
      for (const k of ['background', 'border', 'borderRadius', 'boxShadow', 'position']) expect(/** @type {any} */ (line).style[k], `${what}: ${k}`).toBe('');
      cleanup();
      W.phone = false;
      const desk = await drawn(<OutputContainer settlement={town} />, store);
      expect(desk.textContent, 'positive control: the page is drawn').toContain(town.name);
      expect(desk.textContent, `${what}, at a desk`).not.toContain(PROGRESS); // anchored: the same store prints it at a phone's width, above
      cleanup();
    }
  }, 120000);

  for (const [face, shareDm] of /** @type {const} */ ([['the full face', true], ['the players\' face', false]])) {
    test(`a shared page, ${face}, at a phone's width: nothing of the viewer's own narration prints`, async () => {
      const dossier = atRestDossier({ id: 'p', public_slug: 'p', name: town.name, tier: town.tier, data: town, gallery_share_dm: shareDm });
      for (const [what, store] of RUNNING) {
        const page = await drawn(<PublicDossierView dossier={dossier} showHeader={false} />, { settlement: town, aiSettlement: town, showNarrative: true, ...store });
        expect(page.textContent, 'positive control: the shared page is drawn').toContain(town.name);
        expect(page.querySelector('[data-narration-line]'), what).toBeNull();
        expect(page.textContent, what).not.toContain(PROGRESS); // anchored: the maker's page prints it from the same store, above
        cleanup();
      }
    }, 120000);
  }
});
