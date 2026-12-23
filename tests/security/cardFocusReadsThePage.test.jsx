/** @vitest-environment jsdom */
/**
 * ON A READER'S PAGE A CARD PRINTS WHAT A VISITOR'S PAGE PRINTS TODAY, WHATEVER THE APP'S OWN STORE HOLDS (N-17 point 4);
 * WHAT STANDS OPEN WHEN A READER'S PAGE OPENS, A CARD AND A ROW OF A TAB'S ROSTER ALIKE, IS THE PAGE'S OWN CHOICE AND AFTER
 * THAT THE READER'S. On both faces of a shared page and on the players' link, every group and tab walked and the dossier's
 * search, in every state of the app's own store this file makes, what prints (its text and its attributes) and what scrolls
 * is what an empty store gives; a reader's own click on a link inside the page still opens its card or its row; the maker's
 * own page is the control.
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
import { powerSentenceName } from '../../src/domain/display/powerSentenceName.js';
import { buildDossierEntityIndex } from '../../src/domain/dossier/entityLinks.js';
import { useStore } from '../../src/store/index.js';
import { preloadCampaignRuntimeForStore } from '../../src/store/campaignRuntimeBridge.js';
import PublicDossierView from '../../src/components/PublicDossierView.jsx';
import PartyLinkView from '../../src/components/PartyLinkView.jsx';
import OutputContainer from '../../src/components/OutputContainer.jsx';

window.matchMedia = window.matchMedia || /** @type {any} */ ((q) => ({ media: q, matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
const scrolled = vi.fn();
/** @type {any} */ (Element.prototype).scrollIntoView = scrolled;

const SID = 'sav_page';
const EMPTY = { campaigns: [], savedSettlements: [], settlement: null, aiSettlement: null, focusedEntity: null };
const groups = (/** @type {Element} */ c) => [...c.querySelectorAll('[aria-label="Dossier sections"] [role="tab"]')];
const subs = (/** @type {Element} */ c) => [...c.querySelectorAll('[aria-label="Dossier pages"] [role="tab"]')];
const settle = () => act(async () => { await new Promise((r) => setTimeout(r, 250)); });
const norm = (/** @type {string} */ h) => h.replace(/[:«»]r[0-9a-z]+[:«»]|_r_[0-9a-z]+_/g, '·id·');

/** The page's lines and attributes, every group and tab, and the scrolls asked, as one string. @param {Element} container */
async function walked(container) {
  await waitFor(() => expect(groups(container).length).toBeGreaterThan(0), { timeout: 20000 });
  const out = [];
  for (let g = 0; g < groups(container).length; g++) {
    fireEvent.click(groups(container)[g]);
    for (let i = 0; i < subs(container).length; i++) {
      const tab = subs(container)[i];
      fireEvent.click(tab);
      const id = (tab.id || '').replace(/^sf-tab-/, '');
      try { await waitFor(() => expect((container.querySelector(`#sf-panel-${id}`)?.textContent || '').length).toBeGreaterThan(15), { timeout: 10000 }); } catch { /* read as it is */ }
      await new Promise((r) => setTimeout(r, 0));
      out.push(`${g}/${i}\n${norm(container.innerHTML)}`);
    }
  }
  return `${out.join('\n')}\nscrolls: ${scrolled.mock.calls.length}`;
}

/** The dossier's search for a query, its results as printed, and the scrolls asked. @param {Element} container @param {string} query */
async function searched(container, query) {
  const box = await waitFor(() => { const el = container.querySelector('input[aria-label="Search this dossier"]'); expect(el).toBeTruthy(); return /** @type {HTMLInputElement} */ (el); }, { timeout: 20000 });
  fireEvent.change(box, { target: { value: query } });
  await waitFor(() => expect(container.querySelector('[role="region"][aria-label^="Search results"] .lk-entry')).toBeTruthy(), { timeout: 20000 });
  await settle();
  return `${norm(container.querySelector('[role="region"][aria-label^="Search results"]')?.outerHTML || '')}\nscrolls: ${scrolled.mock.calls.length}`;
}

/** @param {React.ReactElement} element @param {Record<string, unknown>} store @param {(c: Element) => Promise<string>} read */
async function shown(element, store, read) {
  act(() => { useStore.setState({ ...EMPTY, ...store }); });
  scrolled.mockClear();
  const { container, unmount } = render(element);
  const page = await read(container);
  unmount();
  return page;
}

afterEach(() => { cleanup(); act(() => { useStore.setState(EMPTY); }); });

describe("a card on a reader's page prints what a visitor's page prints, whatever the app's own store holds", () => {
  /** @type {any} */ let town; /** @type {any} */ let person; /** @type {any} */ let power;
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    await preloadCampaignRuntimeForStore(useStore);
    await import('../../src/domain/voices/voicePlan.js'); // the cards' lazy voices loaded, so none is in flight when a case ends
    const row = TOWNS.find((t) => t.plan === 'C' && t.seed === 'dp-town-36');
    town = { ...generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} }), id: SID };
    const index = buildDossierEntityIndex(atRestDossier({ id: SID, public_slug: 'p', name: town.name, tier: town.tier, data: town, gallery_share_dm: false }).settlement);
    person = index.npcs[0];
    power = index.factions[0];
    // the first walk brings in every part that loads late (the search bar, the panels); its reading is thrown away, so no later one is read before them
    await shown(<PublicDossierView dossier={dossierOf(true)} showHeader={false} />, {}, walked);
  }, 240000);

  /** @param {boolean} shareDm */
  const dossierOf = (shareDm) => atRestDossier({ id: SID, public_slug: 'p', name: town.name, tier: town.tier, data: town, gallery_share_dm: shareDm });
  const FACES = /** @type {Array<[string, () => React.ReactElement]>} */ ([
    ['a shared page, the full face', () => <PublicDossierView dossier={dossierOf(true)} showHeader={false} />],
    ['a shared page, the players\' face', () => <PublicDossierView dossier={dossierOf(false)} showHeader={false} />],
    ['the players\' link', () => <PartyLinkView dossier={{ ...dossierOf(false), unlisted: true }} auth={{ tier: 'anon' }} onReport={vi.fn()} reportBusy={false} />],
  ]);
  /** @param {any} entry */
  const held = (entry) => ({ focusedEntity: { id: entry.id, ts: Date.now() } });
  const STATES = () => /** @type {Array<[string, Record<string, unknown>]>} */ ([
    ['a focus target on a person of the page\'s town', held(person)],
    ['a focus target on a power of the page\'s town', held(power)],
  ]);
  /** The person's name cut short, so the search's exact-name rule does not open the card by itself. */
  const query = () => String(person.label || person.name).slice(0, -1);

  for (const [face, make] of FACES) {
    test(`${face}: what prints and scrolls in every state of the store is what an empty store gives`, async () => {
      expect(person?.id && power?.id, 'anti-vacuity: the record holds a person and a power').toBeTruthy();
      const empty = await shown(make(), {}, walked);
      expect(empty, 'anti-vacuity: the page prints its own town').toContain(String(town.name));
      for (const [state, store] of STATES()) expect(await shown(make(), store, walked), state).toBe(empty);
      const emptySearch = await shown(make(), {}, (c) => searched(c, query()));
      for (const [state, store] of STATES()) expect(await shown(make(), store, (c) => searched(c, query())), `the search, ${state}`).toBe(emptySearch);
    }, 900000);

    test(`${face}: a reader's own click on a link inside the page still opens its card or its row`, async () => {
      const index = buildDossierEntityIndex(dossierOf(true).settlement);
      const ps = dossierOf(true).settlement.powerStructure;
      /** @type {Array<[string, any, (c: Element, name: string) => Element|null|undefined]>} */
      const KINDS = [
        // RE-AIMED (10), by the chair's word of 01:59 UTC on 2026-12-22: the person whose label is the printed name, or ends it after the title
        ['npc', power, (c, name) => c.querySelector(`[id="${index.npcs.find((/** @type {any} */ n) => [n.label, n.currentName].some((l) => l && (l === name || name.endsWith(` ${l}`))))?.anchor}"] > .lk-fold--open`)],
        // RE-AIMED (10), by the chair's word of 02:25 UTC: likewise the power: the one whose label is the printed name, or is printed so in a sentence (powerSentenceName)
        ['faction', person, (c, name) => [...c.querySelectorAll('.lk-power-roster .lk-power-at > .lk-fold--open')].find((el) => {
          const label = String(el.querySelector('.lk-entry__name')?.textContent);
          // the government's own name in a sentence leads to the power that holds the seat
          const asked = name === ps.government ? ps.governingName : name;
          return label === asked || powerSentenceName(label) === asked;
        })],
      ];
      for (const [kind, other, open] of KINDS) {
        act(() => { useStore.setState({ ...EMPTY, ...held(other) }); });
        const { container, unmount } = render(make());
        await waitFor(() => expect(groups(container).length).toBeGreaterThan(0), { timeout: 20000 });
        let link = null;
        for (let g = 0; g < groups(container).length && !link; g++) {
          fireEvent.click(groups(container)[g]);
          for (let i = 0; i < subs(container).length && !link; i++) {
            fireEvent.click(subs(container)[i]);
            await settle();
            link = container.querySelector(`[id^="sf-panel-"] [role="link"][data-entity-type="${kind}"]`);
          }
        }
        expect(link, `anti-vacuity: the page holds a link (${kind})`).toBeTruthy();
        const name = String(/** @type {Element} */ (link).getAttribute('aria-label')).replace(/^Go to /, '');
        expect(open(container, name), `not drawn before the click (${kind})`).toBeFalsy();
        fireEvent.click(/** @type {Element} */ (link));
        await settle();
        await waitFor(() => expect(open(container, name), `the reader's click opens it (${kind})`).toBeTruthy(), { timeout: 10000 });
        unmount();
        act(() => { useStore.setState(EMPTY); });
      }
    }, 600000);
  }

  test("the maker's own page (the control): a focus target in the store opens the person's card and the power's row", async () => {
    for (const [entry, open] of /** @type {Array<[() => any, (c: Element) => Element|null|undefined]>} */ ([
      [() => person, (c) => c.querySelector(`[id="${person.anchor}"]`)?.querySelector(':scope > .lk-fold--open')],
      [() => power, (c) => [...c.querySelectorAll('.lk-power-roster .lk-power-at > .lk-fold--open')].find((el) => el.querySelector('.lk-entry__name')?.textContent === power.label)],
    ])) {
      act(() => { useStore.setState({ ...EMPTY, ...held(entry()) }); });
      const { container, unmount } = render(<OutputContainer settlement={town} readOnly saveId={SID} />);
      await waitFor(() => expect(open(container)).toBeTruthy(), { timeout: 20000 });
      unmount();
      window.history.replaceState(null, ''); // RE-AIMED (2026-12-23): the next page is opened new; one come back to stands on the tab it was left on
    }
  }, 600000);
});
