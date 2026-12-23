/** @vitest-environment jsdom */
/**
 * ON A READER'S PAGE EVERY PART OF A DOSSIER'S PAGE DRAWS FROM THE RECORD THE PAGE IS HANDED AND NOTHING ELSE; on the
 * maker's own page, not a shared one, a part reads as today (N-16 point 4 (a)). The Overview's steadings, the Economics,
 * Rumors & News and War tabs and the strip's teasers: on both faces of a shared page and on the players' link, every group and
 * tab walked, in every state of the app's own store this file makes, what prints (its text and its attributes) is what
 * an empty store prints; the maker's own page is the control.
 */
import React from 'react';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
// CURES LOOK 2, unit (29) (the chair's ruling of 04:03 UTC on 2026-12-16): this file needs the War and Faith tabs, so it turns their
// switches on for its own run (src/config/dossierWorldTabs.js ships both off); nothing else of the file changes.
vi.mock('../../src/config/dossierWorldTabs.js', async () => (await import('../helpers/worldTabsSwitch.jsx')).SWITCHES_MODULE);
import { worldTabsHiddenCase } from '../helpers/worldTabsSwitch.jsx';
vi.mock('../../src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
vi.mock('../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));
import { act, cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import TOWNS from '../fixtures/surveyFinalTowns.json';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { atRestDossier } from '../../src/lib/gallery.js';
import { useStore } from '../../src/store/index.js';
import { preloadCampaignRuntimeForStore } from '../../src/store/campaignRuntimeBridge.js';
import PublicDossierView from '../../src/components/PublicDossierView.jsx';
import PartyLinkView from '../../src/components/PartyLinkView.jsx';
import OutputContainer from '../../src/components/OutputContainer.jsx';

window.matchMedia = window.matchMedia || /** @type {any} */ ((q) => ({ media: q, matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));

const SID = 'sav_page';
const born = (plan, seed) => {
  const row = TOWNS.find((t) => t.plan === plan && t.seed === seed);
  return { ...generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} }), id: SID };
};
const EMPTY = { campaigns: [], savedSettlements: [], settlement: null, aiSettlement: null, focusedEntity: null };
const STEADING = { id: 'st1', name: 'Mossford Steading', tier: 'hamlet', population: 41, resourceKey: 'peat_bog', provenance: 'forced', charterPending: true };
/** @param {Record<string, unknown>} more */
const campaign = (more = {}) => ({
  id: 'camp-2', settlementIds: [SID, 'save-harrow'],
  worldState: {
    canonizedAt: '2026-11-01T00:00:00Z', tick: 12, simulationRules: { npcConsequencesEnabled: true },
    spatialLedgers: { rumorLedgers: {}, satellites: { [SID]: { steadings: { st1: STEADING } } } },
    ...more,
  },
});
const STATES = /** @type {Array<[string, Record<string, unknown>]>} */ ([
  ['a campaign world that owns the page\'s id', { campaigns: [campaign()] }],
  ['a campaign world at war that owns the page\'s id', { campaigns: [campaign({ warPosture: { [SID]: { state: 'mobilized' } } })] }],
  ['a campaign world trading with the page\'s id', { campaigns: [campaign({ spatialLedgers: { rumorLedgers: {}, tradeFlow: { [SID]: { in: 40, out: 25 } } } })] }],
]);

/** The page's lines and attributes, every group and tab, as one string. @param {Element} container */
async function walked(container) {
  const norm = (/** @type {string} */ h) => h.replace(/[:«»]r[0-9a-z]+[:«»]|_r_[0-9a-z]+_/g, '·id·');
  const groups = () => [...container.querySelectorAll('[aria-label="Dossier sections"] [role="tab"]')];
  const subs = () => [...container.querySelectorAll('[aria-label="Dossier pages"] [role="tab"]')];
  await waitFor(() => expect(groups().length).toBeGreaterThan(0), { timeout: 20000 });
  const out = [];
  for (let g = 0; g < groups().length; g++) {
    fireEvent.click(groups()[g]);
    for (let i = 0; i < subs().length; i++) {
      const tab = subs()[i];
      fireEvent.click(tab);
      const id = (tab.id || '').replace(/^sf-tab-/, '');
      try { await waitFor(() => expect((container.querySelector(`#sf-panel-${id}`)?.textContent || '').length).toBeGreaterThan(15), { timeout: 10000 }); } catch { /* read as it is */ }
      await new Promise((r) => setTimeout(r, 0));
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

describe('the steadings, the Economics, Rumors & News and War tabs and their teasers draw from the record a page is handed and nothing else', () => {
  /** @type {any} */ let page;
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    await preloadCampaignRuntimeForStore(useStore);
    page = born('C', 'dp-town-36');
    // the first walk brings in every part that loads late (the search bar, the panels); its reading is thrown away, so no later one is read before them
    await shown(<PublicDossierView dossier={dossierOf(true)} showHeader={false} />, {});
  }, 240000);

  /** @param {boolean} shareDm */
  const dossierOf = (shareDm) => atRestDossier({ id: SID, public_slug: 'p', name: page.name, tier: page.tier, data: page, gallery_share_dm: shareDm });
  const FACES = /** @type {Array<[string, () => React.ReactElement]>} */ ([
    ['a shared page, the full face', () => <PublicDossierView dossier={dossierOf(true)} showHeader={false} />],
    ['a shared page, the players\' face', () => <PublicDossierView dossier={dossierOf(false)} showHeader={false} />],
    ['the players\' link', () => <PartyLinkView dossier={{ ...dossierOf(false), unlisted: true }} auth={{ tier: 'anon' }} onReport={vi.fn()} reportBusy={false} />],
  ]);

  for (const [face, make] of FACES) {
    test(`${face}: what prints in every state of the store is what an empty store prints`, async () => {
      const empty = await shown(make(), {});
      expect(empty, 'anti-vacuity: the page prints its own town').toContain(String(page.name));
      for (const [state, store] of STATES) expect(await shown(make(), store), state).toBe(empty);
    }, 900000);
  }

  test("the maker's own page (the control): the steadings, the live trade flow, the Rumors & News view and the War tab print as today", async () => {
    const own = <OutputContainer settlement={page} readOnly saveId={SID} />;
    const empty = await shown(own, {});
    const world = await shown(own, STATES[1][1]);
    expect(empty.length, 'anti-vacuity: the empty store\'s page prints').toBeGreaterThan(0);
    for (const line of ['Steadings (1)', 'Mossford Steading', 'founded by decree', 'a charter awaits', 'Concerning this settlement', 'Word from the wider realm', 'fully mobilized']) {
      expect(empty, line).not.toContain(line); // anchored: empty is asserted to print above, and the next line prints the line in a fuller store
      expect(world, line).toContain(line);
    }
    const trading = await shown(own, STATES[2][1]);
    expect(empty, 'the live trade flow').not.toContain('Live trade flow'); // anchored: empty is asserted to print above, and the next line prints it in a fuller store
    expect(trading, 'the live trade flow').toContain('Live trade flow');
  }, 900000);
});

// CURES LOOK 2, unit (29): with its two switches off, a settlement's page registers neither the War nor the Faith tab.
test('with the War and Faith switches off, the page registers neither tab (CURES LOOK 2, unit (29))', () => worldTabsHiddenCase());
