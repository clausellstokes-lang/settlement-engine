/** @vitest-environment jsdom */
/**
 * ON A READER'S PAGE, DRAWN ON A PHONE, NO PERSON'S CARD IS OPENED BY THE APP'S OWN STORE (the sibling of
 * cardFocusReadsThePage.test.jsx; NO FOLDS F5, the chair's named addition after the reading of 835a8e572e). On a desk every
 * person's card stands open and nothing folds; on a phone each person keeps a fold, which a person's own press may open and
 * the store never may on a reader's page. On both faces of a shared page and on the players' link, every group and tab walked
 * and the dossier's search, in every state of the app's own store this file makes, what prints (its text and its attributes, a
 * fold's `open` among them) and what scrolls is what an empty store gives, and every person's card is drawn shut; a reader's
 * own press on a card, or on a link to a person, still opens it; the maker's own page is the control.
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

// THE PHONE'S FORM, set before the first render (the width is read once, hooks/useIsMobile.js): the site's own phone rule alone.
window.matchMedia = /** @type {any} */ ((/** @type {string} */ q) => ({ media: q, matches: q === '(max-width: 639px)', addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
const scrolled = vi.fn();
/** @type {any} */ (Element.prototype).scrollIntoView = scrolled;

const SID = 'sav_page';
const EMPTY = { campaigns: [], savedSettlements: [], settlement: null, aiSettlement: null, focusedEntity: null };
const groups = (/** @type {Element} */ c) => [...c.querySelectorAll('[aria-label="Dossier sections"] [role="tab"]')];
const subs = (/** @type {Element} */ c) => [...c.querySelectorAll('[aria-label="Dossier pages"] [role="tab"]')];
/** Every person's card on the page, and those of them that stand open. @param {Element} c */
const people = (c) => [...c.querySelectorAll('.lk-people-person')];
const openPeople = (/** @type {Element} */ c) => people(c).filter((el) => el.querySelector(':scope > details[open]'));
let drawn = 0;
/** @param {Element} c @param {string} at */
const allShut = (c, at) => { drawn += people(c).filter((el) => el.querySelector(':scope > details')).length; expect(openPeople(c), `${at}: a person's card stands open`).toHaveLength(0); };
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
      allShut(container, `tab ${id}`);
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
  allShut(container, 'the search');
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

describe("on a phone, a person's card on a reader's page is opened by the reader and never by the app's own store", () => {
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
      drawn = 0;
      const empty = await shown(make(), {}, walked);
      expect(drawn, 'anti-vacuity: the phone draws people whose cards fold').toBeGreaterThan(0);
      expect(empty, 'anti-vacuity: the page prints its own town').toContain(String(town.name));
      for (const [state, store] of STATES()) expect(await shown(make(), store, walked), state).toBe(empty);
      const emptySearch = await shown(make(), {}, (c) => searched(c, query()));
      for (const [state, store] of STATES()) expect(await shown(make(), store, (c) => searched(c, query())), `the search, ${state}`).toBe(emptySearch);
    }, 900000);

    test(`${face}: a reader's own press on a card, and on a link to a person, opens it`, async () => {
      const index = buildDossierEntityIndex(dossierOf(true).settlement);
      act(() => { useStore.setState({ ...EMPTY, ...held(person) }); });
      const { container, unmount } = render(make());
      await waitFor(() => expect(groups(container).length).toBeGreaterThan(0), { timeout: 20000 });
      /** Every tab in turn until `find` answers. @param {() => Element|null|undefined} find */
      const onSomeTab = async (find) => {
        for (let g = 0; g < groups(container).length; g++) {
          fireEvent.click(groups(container)[g]);
          for (let i = 0; i < subs(container).length; i++) {
            fireEvent.click(subs(container)[i]);
            await settle();
            const found = find();
            if (found) return found;
          }
        }
        return null;
      };
      const card = await onSomeTab(() => container.querySelector('.lk-people-person > details'));
      expect(card, 'anti-vacuity: the page draws a person whose card folds').toBeTruthy();
      expect(/** @type {HTMLDetailsElement} */ (card).open, 'shut before the press').toBe(false);
      fireEvent.click(/** @type {Element} */ (/** @type {Element} */ (card).querySelector('summary')));
      expect(/** @type {HTMLDetailsElement} */ (card).open, "the reader's press opens it").toBe(true);

      const link = await onSomeTab(() => container.querySelector('[id^="sf-panel-"] [role="link"][data-entity-type="npc"]'));
      expect(link, 'anti-vacuity: the page holds a link to a person').toBeTruthy();
      const name = String(/** @type {Element} */ (link).getAttribute('aria-label')).replace(/^Go to /, '');
      const anchor = index.npcs.find((/** @type {any} */ n) => [n.label, n.currentName].some((l) => l && (l === name || name.endsWith(` ${l}`))))?.anchor; // the person whose label is the printed name, or ends it after the title
      expect(container.querySelector(`[id="${anchor}"] > details[open]`), 'not open before the click').toBeNull();
      fireEvent.click(/** @type {Element} */ (link));
      await settle();
      await waitFor(() => expect(container.querySelector(`[id="${anchor}"] > details[open]`), "the reader's click opens it").toBeTruthy(), { timeout: 10000 });
      unmount();
    }, 600000);
  }

  test("the maker's own page (the control): a focus target in the store opens the person's card", async () => {
    act(() => { useStore.setState({ ...EMPTY, ...held(person) }); });
    const { container, unmount } = render(<OutputContainer settlement={town} readOnly saveId={SID} />);
    await waitFor(() => expect(container.querySelector(`[id="${person.anchor}"] > details[open]`)).toBeTruthy(), { timeout: 20000 });
    unmount();
  }, 600000);
});
