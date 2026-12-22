/** @vitest-environment jsdom */
/**
 * ON A READER'S PAGE WHAT STANDS OPEN WHEN THE PAGE OPENS IS THE PAGE'S OWN CHOICE, AND AFTER THAT THE READER'S, WHATEVER THE
 * APP'S OWN STORE HOLDS (N-75 point 1). The Table View: on both faces of a shared page and on the players' link, what stands
 * mounted when the page opens in every state of the app's own store this file makes is what stands mounted with an empty
 * store; a reader's own press on the page's own button still opens it; the maker's own page is the control.
 *
 * THE SESSION VIEW'S SWITCH (CURES AFTER 1, job (A); the twenty-second chair's word, Y-3 point 3): the owner's word of
 * 2026-12-16 hides the Table View behind `src/config/sessionView.js`. This file turns the switch on for its own run, so every
 * case above stands exactly as before, and gains one case: with the switch off no face draws the press and no Table View
 * stands open, whatever the store holds.
 */
import React from 'react';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
vi.mock('../../src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
vi.mock('../../src/config/sessionView.js', async () => (await import('../helpers/sessionViewSwitch.js')).SWITCH_MODULE);
vi.mock('../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));
import { act, cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import TOWNS from '../fixtures/surveyFinalTowns.json';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { atRestDossier } from '../../src/lib/gallery.js';
import { TONIGHT_COPY } from '../../src/domain/summary/tonightSheet.js';
import { useStore } from '../../src/store/index.js';
import { setSessionViewShown } from '../helpers/sessionViewSwitch.js';
import { preloadCampaignRuntimeForStore } from '../../src/store/campaignRuntimeBridge.js';
import PublicDossierView from '../../src/components/PublicDossierView.jsx';
import PartyLinkView from '../../src/components/PartyLinkView.jsx';
import OutputContainer from '../../src/components/OutputContainer.jsx';

window.matchMedia = window.matchMedia || /** @type {any} */ ((q) => ({ media: q, matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));

const SID = 'sav_page';
const EMPTY = { campaigns: [], savedSettlements: [], settlement: null, aiSettlement: null, focusedEntity: null };
const groups = (/** @type {Element} */ c) => [...c.querySelectorAll('[aria-label="Dossier sections"] [role="tab"]')];
const settle = () => act(async () => { await new Promise((r) => setTimeout(r, 250)); });
const norm = (/** @type {string} */ h) => h.replace(/[:«»]r[0-9a-z]+[:«»]|_r_[0-9a-z]+_/g, '·id·');
const overlay = () => document.querySelector(`[role="dialog"][aria-label^="${TONIGHT_COPY.title}:"]`);
/** @param {boolean} open */
const pref = (open) => act(() => { useStore.getState().setUserPref('tableViewOpen', open); });

/** @param {React.ReactElement} element @param {boolean} held */
async function opened(element, held) {
  act(() => { useStore.setState(EMPTY); });
  pref(held);
  const view = render(element);
  await waitFor(() => expect(groups(view.container).length).toBeGreaterThan(0), { timeout: 20000 });
  await settle();
  return view;
}

afterEach(() => { cleanup(); pref(false); act(() => { useStore.setState(EMPTY); }); });

describe("what stands open when a reader's page opens is the page's own choice and the reader's, whatever the app's own store holds", () => {
  /** @type {any} */ let town;
  beforeAll(async () => {
    setSessionViewShown(true); // the switch on for this file's run: every case stands as before the session view was hidden
    await loadGenerationLawPayloads();
    await preloadCampaignRuntimeForStore(useStore);
    await import('../../src/components/TableView.jsx'); // the lazy chunk loaded, so a page that mounts it shows it at once
    const row = TOWNS.find((t) => t.plan === 'C' && t.seed === 'dp-town-36');
    town = { ...generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} }), id: SID };
  }, 240000);

  /** @param {boolean} shareDm */
  const dossierOf = (shareDm) => atRestDossier({ id: SID, public_slug: 'p', name: town.name, tier: town.tier, data: town, gallery_share_dm: shareDm });
  const FACES = /** @type {Array<[string, () => React.ReactElement]>} */ ([
    ['a shared page, the full face', () => <PublicDossierView dossier={dossierOf(true)} showHeader={false} />],
    ['a shared page, the players\' face', () => <PublicDossierView dossier={dossierOf(false)} showHeader={false} />],
    ['the players\' link', () => <PartyLinkView dossier={{ ...dossierOf(false), unlisted: true }} auth={{ tier: 'anon' }} onReport={vi.fn()} reportBusy={false} />],
  ]);

  // THE PAGES' LAZY PARTS LOADED BEFORE ANY CASE READS A PAGE (CURES AFTER 1, the chair's Y-8 point 7). On a cold run the
  // first page a case drew still stood on its lazy parts' fallbacks (the shared page's "Opening..." band and the tabs'
  // chunks) where the second, drawn after, held them loaded, so "the same page" differed by module loading alone. Each face
  // and the maker's page is drawn once here, until its Overview's head stands, and taken down; no case waits longer and no
  // assertion changes.
  beforeAll(async () => {
    for (const make of [...FACES.map(([, m]) => m), () => <OutputContainer settlement={town} readOnly saveId={SID} />]) {
      const view = render(make());
      await waitFor(() => expect(view.container.querySelector('.lk-head')).toBeTruthy(), { timeout: 60000 });
      await waitFor(() => expect(view.container.querySelector('[role="status"]')?.textContent || '').not.toMatch(/^Opening/), { timeout: 60000 }); // anchored: the page's own head is found drawn on the line above; a page with no status line is a pass
      view.unmount();
    }
    cleanup();
  }, 300000);

  for (const [face, make] of FACES) {
    test(`${face}: what stands open when the page opens is what an empty store opens`, async () => {
      const empty = await opened(make(), false);
      const control = norm(empty.container.innerHTML);
      expect(control, 'anti-vacuity: the page prints its own town').toContain(String(town.name));
      expect(overlay(), 'an empty store opens no Table View').toBeNull();
      empty.unmount();
      const held = await opened(make(), true);
      expect(overlay(), 'a Table View the page did not open').toBeNull();
      expect(norm(held.container.innerHTML)).toBe(control);
    }, 300000);

    test(`${face}: a reader's own press on the page's own button still opens it`, async () => {
      for (const held of [false, true]) {
        const { container, unmount } = await opened(make(), held);
        const press = [...container.querySelectorAll('button')].find((b) => b.textContent === TONIGHT_COPY.open);
        expect(press, `anti-vacuity: the page holds its own button (${held})`).toBeTruthy();
        fireEvent.click(/** @type {Element} */ (press));
        await waitFor(() => expect(overlay(), `the reader's press opens it (${held})`).toBeTruthy(), { timeout: 20000 });
        unmount();
        pref(false);
      }
    }, 300000);
  }

  test("the maker's own page (the control): a Table View the store holds open stands open as today", async () => {
    const empty = await opened(<OutputContainer settlement={town} readOnly saveId={SID} />, false);
    expect(overlay()).toBeNull();
    empty.unmount();
    await opened(<OutputContainer settlement={town} readOnly saveId={SID} />, true);
    await waitFor(() => expect(overlay()).toBeTruthy(), { timeout: 20000 });
  }, 300000);

  test('the switch off (as shipped): no face draws the press, and no Table View stands open whatever the store holds', async () => {
    const pages = /** @type {Array<[string, () => React.ReactElement]>} */ ([...FACES, ['the maker\'s own page', () => <OutputContainer settlement={town} readOnly saveId={SID} />]]);
    setSessionViewShown(false);
    try {
      for (const [face, make] of pages) {
        for (const held of [false, true]) {
          const { container, unmount } = await opened(make(), held);
          expect(container.textContent, `anti-vacuity: ${face} prints its own town (${held})`).toContain(String(town.name));
          await waitFor(() => expect(container.querySelector('.lk-head'), `anti-vacuity: ${face} draws the Overview's head, where the press stood (${held})`).toBeTruthy(), { timeout: 20000 });
          const press = [...container.querySelectorAll('button')].find((b) => b.textContent === TONIGHT_COPY.open);
          expect(press, `${face}: no press opens the hidden view (${held})`).toBeUndefined();
          expect(overlay(), `${face}: no Table View, whatever the store holds (${held})`).toBeNull();
          unmount();
          pref(false);
        }
      }
    } finally {
      setSessionViewShown(true);
    }
  }, 600000);
});
