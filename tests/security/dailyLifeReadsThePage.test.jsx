/** @vitest-environment jsdom */
/**
 * ON A READER'S PAGE EVERY PART OF A DOSSIER'S PAGE DRAWS FROM THE RECORD THE PAGE IS HANDED AND NOTHING ELSE; on the
 * maker's own page, not a shared one, a part reads as today (N-16). The Daily Life tab: on both faces of a shared page and on
 * the players' link, every group and tab walked, in every state of the app's own store this file makes, what prints (its
 * text and its attributes) is what an empty store prints; the maker's own page is the control.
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
import { useStore } from '../../src/store/index.js';
import { preloadCampaignRuntimeForStore } from '../../src/store/campaignRuntimeBridge.js';
import PublicDossierView from '../../src/components/PublicDossierView.jsx';
import { loadVoices } from '../../src/components/primitives/CardVoice.jsx';
import { loadPowerSays } from '../../src/lib/powerSays.js';
import PartyLinkView from '../../src/components/PartyLinkView.jsx';
import OutputContainer from '../../src/components/OutputContainer.jsx';

window.matchMedia = window.matchMedia || /** @type {any} */ ((q) => ({ media: q, matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));

const SID = 'sav_page';
const ACCOUNT = Object.freeze({
  dawn: 'Lanterns gutter along the quay of the narrated hour.',
  morning: 'The narrated market fills with brine sellers.',
  midday: 'At the narrated noon the bell keeper sleeps.',
  evening: 'The narrated taverns argue over the toll.',
  night: 'The narrated watch walks the walls in pairs.',
});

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
      await settled(container);
      out.push(`${g}/${i}\n${norm(container.innerHTML)}`);
    }
  }
  return out.join('\n');
}

/** @type {any} */ let BASE;
/** @param {React.ReactElement} element @param {() => void} [made] */
async function shown(element, made) {
  act(() => { useStore.setState(BASE, true); made?.(); });
  const { container, unmount } = render(element);
  const page = await walked(container);
  unmount();
  return page;
}

afterEach(() => { cleanup(); act(() => { useStore.setState(BASE, true); }); });

describe('the Daily Life tab draws from the record a page is handed and nothing else', () => {
  /** @type {any} */ let page;
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    await loadVoices(); // a settlement shared whole speaks since 2026-12-25 (SAMPLE WORDS I7), and its lines are fetched by the first page drawn: here before it
    await loadPowerSays(); // and so do its powers (POWER SAYS), by a file of their own
    await preloadCampaignRuntimeForStore(useStore);
    const row = TOWNS.find((t) => t.plan === 'C' && t.seed === 'dp-town-36');
    page = { ...generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} }), id: SID };
    BASE = useStore.getState();
  }, 240000);

  /** @param {string} id @param {any} settlement */
  const saved = (id, settlement) => () => useStore.getState().hydrateFromSave({ id, settlement, aiData: { aiDailyLife: { ...ACCOUNT } } });
  const STATES = /** @type {Array<[string, () => () => void]>} */ ([
    ['a save of the page\'s own town, narrated', () => saved(SID, page)],
    ['a save of another town, narrated', () => saved('sav_other', { ...page, id: 'sav_other', name: 'Other Haven' })],
  ]);

  /** @param {boolean} shareDm */
  const dossierOf = (shareDm) => atRestDossier({ id: SID, public_slug: 'p', name: page.name, tier: page.tier, data: page, gallery_share_dm: shareDm });
  const FACES = /** @type {Array<[string, () => React.ReactElement]>} */ ([
    ['a shared page, the full face', () => <PublicDossierView dossier={dossierOf(true)} showHeader={false} />],
    ['a shared page, the players\' face', () => <PublicDossierView dossier={dossierOf(false)} showHeader={false} />],
    ['the players\' link', () => <PartyLinkView dossier={{ ...dossierOf(false), unlisted: true }} auth={{ tier: 'anon' }} onReport={vi.fn()} reportBusy={false} />],
  ]);

  for (const [face, make] of FACES) {
    test(`${face}: what prints in every state of the store is what an empty store prints`, async () => {
      const empty = await shown(make());
      expect(empty, 'anti-vacuity: the page prints its own town').toContain(String(page.name));
      expect(empty, 'anti-vacuity: the walk reaches the Daily Life tab').toContain('sf-tab-daily_life');
      for (const [state, made] of STATES) expect(await shown(make(), made()), state).toBe(empty);
    }, 900000);
  }

  test("the maker's own page (the control): the saved account prints as today", async () => {
    const own = <OutputContainer settlement={page} readOnly saveId={SID} />;
    const empty = await shown(own);
    const narrated = await shown(own, STATES[0][1]());
    expect(empty.length, 'anti-vacuity: the empty store\'s page prints').toBeGreaterThan(0);
    for (const line of Object.values(ACCOUNT)) {
      expect(empty, line).not.toContain(line); // anchored: empty is asserted to print above, and the next line prints the line in a fuller store
      expect(narrated, line).toContain(line);
    }
  }, 900000);
});
