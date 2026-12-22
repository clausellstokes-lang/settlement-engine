/** @vitest-environment jsdom */
/**
 * ON A READER'S PAGE THE TAB THE PAGE OPENS ON IS THE PAGE'S OWN CHOICE AND THE READER'S, WHATEVER THE APP'S OWN STORE HOLDS
 * (N-55 point 1 (d)). On both faces of a shared page and on the players' link, the tab the page opens on in every state of
 * the app's own store this file makes is the tab it opens on with an empty store; a reader's own click on a link inside the
 * page still lands; the maker's own page is the control.
 */
import React from 'react';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
vi.mock('../../src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
vi.mock('../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));
import { act, cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import TOWNS from '../fixtures/surveyFinalTowns.json';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { atRestDossier } from '../../src/lib/gallery.js';
import { buildDossierEntityIndex } from '../../src/domain/dossier/entityLinks.js';
import { useStore } from '../../src/store/index.js';
import { preloadCampaignRuntimeForStore } from '../../src/store/campaignRuntimeBridge.js';
import PublicDossierView from '../../src/components/PublicDossierView.jsx';
import PartyLinkView from '../../src/components/PartyLinkView.jsx';
import OutputContainer from '../../src/components/OutputContainer.jsx';

window.matchMedia = window.matchMedia || /** @type {any} */ ((q) => ({ media: q, matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));

const SID = 'sav_page';
const EMPTY = { campaigns: [], savedSettlements: [], settlement: null, aiSettlement: null, focusedEntity: null };
const groups = (/** @type {Element} */ c) => [...c.querySelectorAll('[aria-label="Dossier sections"] [role="tab"]')];
const subs = (/** @type {Element} */ c) => [...c.querySelectorAll('[aria-label="Dossier pages"] [role="tab"]')];
/** The group and the tab the page stands on. @param {Element} c */
const standing = (c) => `${groups(c).find((t) => t.getAttribute('aria-selected') === 'true')?.id || ''} / ${subs(c).find((t) => t.getAttribute('aria-selected') === 'true')?.id || ''}`;
const settle = () => act(async () => { await new Promise((r) => setTimeout(r, 250)); });

/** @param {React.ReactElement} element @param {Record<string, unknown>} store */
async function opened(element, store) {
  act(() => { useStore.setState({ ...EMPTY, ...store }); });
  const view = render(element);
  await waitFor(() => expect(groups(view.container).length).toBeGreaterThan(0), { timeout: 20000 });
  await settle();
  return view;
}

afterEach(() => { cleanup(); act(() => { useStore.setState(EMPTY); }); });

describe("the tab a reader's page opens on is the page's own choice and the reader's, whatever the app's own store holds", () => {
  /** @type {any} */ let town; /** @type {any} */ let person;
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    await preloadCampaignRuntimeForStore(useStore);
    const row = TOWNS.find((t) => t.plan === 'C' && t.seed === 'dp-town-36');
    town = { ...generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} }), id: SID };
    person = buildDossierEntityIndex(atRestDossier({ id: SID, public_slug: 'p', name: town.name, tier: town.tier, data: town, gallery_share_dm: false }).settlement).npcs[0];
  }, 240000);

  /** @param {boolean} shareDm */
  const dossierOf = (shareDm) => atRestDossier({ id: SID, public_slug: 'p', name: town.name, tier: town.tier, data: town, gallery_share_dm: shareDm });
  const FACES = /** @type {Array<[string, () => React.ReactElement]>} */ ([
    ['a shared page, the full face', () => <PublicDossierView dossier={dossierOf(true)} showHeader={false} />],
    ['a shared page, the players\' face', () => <PublicDossierView dossier={dossierOf(false)} showHeader={false} />],
    ['the players\' link', () => <PartyLinkView dossier={{ ...dossierOf(false), unlisted: true }} auth={{ tier: 'anon' }} onReport={vi.fn()} reportBusy={false} />],
  ]);
  const target = () => ({ focusedEntity: { id: person.id, ts: Date.now() } });

  for (const [face, make] of FACES) {
    test(`${face}: the page opens where an empty store opens it`, async () => {
      expect(person?.id, 'anti-vacuity: the record holds a person').toBeTruthy();
      const empty = await opened(make(), {});
      const control = standing(empty.container);
      expect(control, 'anti-vacuity: the page stands on a tab').toMatch(/sf-group-.+ \/ sf-tab-.+/);
      expect(control).not.toContain(`sf-tab-${person.tab}`); // anchored: the line above proves the subject is there to be searched
      empty.unmount();
      const held = await opened(make(), target());
      expect(standing(held.container), 'a focus target the page did not set').toBe(control);
    }, 300000);

    test(`${face}: a reader's own click on a link inside the page still lands`, async () => {
      const { container } = await opened(make(), {});
      let link = null;
      for (let g = 0; g < groups(container).length && !link; g++) {
        fireEvent.click(groups(container)[g]);
        for (let i = 0; i < subs(container).length && !link; i++) {
          fireEvent.click(subs(container)[i]);
          await settle();
          link = container.querySelector('[id^="sf-panel-"] [role="link"][data-entity-type="npc"]');
        }
      }
      expect(link, 'anti-vacuity: the page holds a link to a person').toBeTruthy();
      fireEvent.click(/** @type {Element} */ (link));
      await settle();
      expect(standing(container)).toContain(`sf-tab-${person.tab}`);
    }, 300000);
  }

  test("the maker's own page (the control): the same focus target lands on the person's tab", async () => {
    const { container } = await opened(<OutputContainer settlement={town} readOnly saveId={SID} />, target());
    await waitFor(() => expect(standing(container)).toContain(`sf-tab-${person.tab}`), { timeout: 10000 });
  }, 300000);
});
