/** @vitest-environment jsdom */
/**
 * tests/components/voicesShareSilent.test.jsx — A PAGE SHARED WITH ITS SECRETS HIDDEN SHOWS NO QUOTE (S-G1; the chair's ruling E28 point 12:
 * "the plan is empty for a reader's audience on a share … A TEST HOLDS IT, with a plant").
 *
 * THE PLANT: a born village whose OWNER's page, rendered through the real OutputContainer and walked (every group,
 * sub-tab and disclosure: the page census's own walk), prints its quotes. Its SHARED page (`toPublicSafe` →
 * `projectShareVeil`, rendered read-only as PublicDossierView renders it) prints none of them and no signature, under
 * every veil marker: a share before the veil (unmarked), a marked share with no delta, and a marked share hiding a
 * person's card. The PLAYER VIEW inside the owner's app prints none either.
 *
 * AND A SETTLEMENT SHARED WHOLE SPEAKS (the chair's order of 2026-12-25): where the maker shows the secrets the page prints the quotes
 * of the record as it is served, whatever rites the visitor's own library holds (tests/security/voicesSharedWhole.test.js: whoever is hidden).
 *
 * R3-5 (c) (READER VOICES 4; the thirteenth chair's V-R3-5b): the owner's page plans with the DM's custom rites (V-4 (F)).
 * The plant's store holds none, so the provider dropping them (`voicesAudience.customTraditions` nulled) survived every
 * test. The last case walks the owner's page of C dp-city-4, whose rite's own card speaks, with one rite in the store: the
 * page prints the quotes only the plan WITH the rite gives, and none that only the plan without it gives.
 */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
// The custom content page is closed (src/lib/underDevelopment.js). This file pins its pages as they are
// with it opened, by the shared helper (tests/helpers/openDoors.js); every assertion is held. The closed
// page is held by tests/components/doorsCuresShownTraditions.test.jsx.
vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) =>
  (await import('../helpers/openDoors.js')).openDoors(await importOriginal(), ['custom-content']));
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import React from 'react';
import { storeFor, walkDossier } from './pageCensusWalk.shared.mjs';

const mocks = vi.hoisted(() => ({ store: {} }));
vi.mock('../../src/store/index.js', () => {
  const useStore = (/** @type {(s: any) => any} */ selector) => selector(mocks.store);
  useStore.subscribe = () => () => {}; useStore.getState = () => mocks.store;
  return { useStore };
});
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
vi.mock('../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));

import OutputContainer from '../../src/components/OutputContainer.jsx';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { VEIL_OVERRIDE_KEY, projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { fetchPublicDossier } from '../../src/lib/gallery.js';
import PublicDossierView from '../../src/components/PublicDossierView.jsx';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { loadVoices } from '../../src/components/primitives/CardVoice.jsx';

const viewport = { matches: false, listeners: new Set() };
window.matchMedia = Object.assign(vi.fn((q) => ({ media: q, get matches() { return viewport.matches; }, addEventListener: (_t, f) => viewport.listeners.add(f), removeEventListener: (_t, f) => viewport.listeners.delete(f), addListener: (f) => viewport.listeners.add(f), removeListener: (f) => viewport.listeners.delete(f) })), { SF_CONTROLLED: true });
afterEach(cleanup);

/** @type {any} */ let town;
/** @type {string[]} */ let quoteTexts = [];
/** @type {any} */ let voicesMod;
/** R3-8 (chair 2d243dac6): a quote as it prints, signed: the line in quotation marks, then on its own line its byline
 *  `Name, role` (no dash); the walk breaks a line at each block @param {any} s @returns {string[]} */
const signedOf = (s) => [...voicesMod.voicePlanOf(s, { audience: 'owner' }).quotes.values()]
  .map((q) => `“${q.text}”\n${q.speaker.role ? `${q.speaker.name}, ${q.speaker.role}` : q.speaker.name}`);
beforeAll(async () => {
  await loadGenerationLawPayloads();
  const born = generateSettlementPipeline(birthConfig({ settType: 'village' }), null, { seed: 'dp-village-5', customContent: {} });
  town = withPublicProse(born, composePublicProse(born));
  const voices = await loadVoices();
  voicesMod = voices;
  quoteTexts = [...voices.voicePlanOf(town, { audience: 'owner' }).quotes.values()].map((q) => `“${q.text}”`);
}, 120_000);

/** The page as the walk reads it, one string. @param {React.ReactElement} el @param {any} s */
async function pageOf(el, s) {
  mocks.store = storeFor(s, vi.fn);
  const { container, unmount } = render(el);
  const views = await walkDossier(container, { fireEvent, waitFor, expect });
  unmount();
  return Object.values(views).flat().join('\n');
}

describe('the shared page and the player view print no quote; the owner\'s page prints them (the plant)', () => {
  it('THE PLANT: the owner\'s page prints its quotes', async () => {
    expect(quoteTexts.length, 'the plant town has quotes').toBeGreaterThan(0);
    const page = await pageOf(<OutputContainer settlement={town} />, town);
    const printed = quoteTexts.filter((q) => page.includes(q));
    expect(printed.length, 'the owner\'s walked page prints the plan\'s quotes').toBeGreaterThan(0);
    // the signed form (R3-8: the quote, then its byline), which the shared page and the player view below must not print
    expect(signedOf(town).filter((q) => page.includes(q)).length, 'the owner\'s page prints a quote signed by its byline').toBeGreaterThan(0);
  }, 180_000);

  const someNpc = () => town.npcs[0].id;
  const MARKERS = /** @type {const} */ ([
    ['an unmarked share (before the veil)', () => null],
    ['a marked share, no delta', () => ({ [VEIL_OVERRIDE_KEY]: { deltas: [] } })],
    ['a marked share hiding a person\'s card', () => ({ [VEIL_OVERRIDE_KEY]: { deltas: [] }, [someNpc()]: { revealDm: false } })],
  ]);
  for (const [name, overrides] of MARKERS) {
    it(`the shared page, ${name}: no quote, no signature`, async () => {
      const shared = projectShareVeil(toPublicSafe(town), overrides());
      const page = await pageOf(<OutputContainer settlement={shared} readOnly playerView />, shared);
      expect(page, 'the shared page was walked and printed').toContain(String(town.name));
      expect(quoteTexts.filter((q) => page.includes(q))).toEqual([]);
      // anchored: the page holds the town's name (above), and THE PLANT holds the owner's page printing this signed form;
      // the shared record's own plan's signed quotes too (R3-8 re-pointed from "” — ")
      expect([...signedOf(town), ...signedOf(shared)].filter((q) => page.includes(q))).toEqual([]);
    }, 180_000);
  }

  it('the player view inside the owner\'s app: no quote', async () => {
    const page = await pageOf(<OutputContainer settlement={town} saveId="save-1" playerView />, town);
    expect(page, 'the player view was walked and printed').toContain(String(town.name));
    expect(quoteTexts.filter((q) => page.includes(q))).toEqual([]);
    // anchored: the page holds the town's name (above), and THE PLANT holds the owner's page printing this signed form
    expect(signedOf(town).filter((q) => page.includes(q))).toEqual([]);
  }, 180_000);
});

describe('a settlement shared with its secrets shown speaks', () => {
  it('its page prints the quotes of the record as it is served, with their bylines, and the visitor\'s own rites give it none', async () => {
    const dossier = await fetchPublicDossier('', { answer: { id: 'row-1', public_slug: 'shared-1', name: town.name, tier: town.tier, data: town, gallery_share_dm: true, pressed: true, gallery_member_overrides: writeShareVeil({}, []) } });
    const CUSTOM = [{ id: 'lantern-night', name: 'Lantern Night', motifElement: 'harvest', motifAct: 'feast' }];
    const plan = voicesMod.voicePlanOf(dossier.settlement, { audience: 'owner', shared: true });
    // a tradition's row on a shared page is the sentence its maker's save drew, with no card to speak on (TraditionsTab.jsx)
    const own = [...plan.quotes.values()].filter((/** @type {any} */ q) => q.kind !== 'tradition').map((/** @type {any} */ q) => `“${q.text}”`);
    expect(own.length).toBeGreaterThan(0);
    /** @param {any} d */
    const walked = async (d) => {
      mocks.store = { ...storeFor(d.settlement, vi.fn), customContent: { traditions: CUSTOM } };
      const { container, unmount } = render(<PublicDossierView dossier={d} />);
      const page = Object.values(await walkDossier(container, { fireEvent, waitFor, expect })).flat().join('\n');
      unmount();
      return page;
    };
    const page = await walked(dossier);
    const mine = await pageOf(<OutputContainer settlement={town} />, town);
    // the same quotes stand in both pages where both plans hold them: the walk opens no card that the maker's page keeps shut
    const both = own.filter((q) => quoteTexts.includes(q));
    expect(both.length, 'positive control').toBeGreaterThan(0);
    expect(both.filter((q) => page.includes(q))).toEqual(both.filter((q) => mine.includes(q)));
    expect(own.filter((q) => page.includes(q)).length).toBeGreaterThan(0);
    expect(page).not.toContain('Lantern Night'); // anchored: the page printed its quotes, on the line above
    // and the same page with its secrets hidden prints none
    const hidden = await walked({ ...dossier, shareDm: false });
    expect(own.filter((q) => hidden.includes(q))).toEqual([]);
  }, 240_000);
});

describe('R3-5 (c): the owner\'s page plans with the DM\'s rites in the store (the provider, V-4 (F))', () => {
  it('C dp-city-4, one custom rite in the store: the walked page prints every quote only the plan WITH the rite gives, and none only the plan without it gives', async () => {
    const CUSTOM = Object.freeze([{ id: 'lantern-night', name: 'Lantern Night', motifElement: 'harvest', motifAct: 'feast' }]);
    const born = generateSettlementPipeline(birthConfig({ settType: 'city' }), null, { seed: 'dp-city-4', customContent: {} });
    const rt = withPublicProse(born, composePublicProse(born));
    const planWith = voicesMod.voicePlanOf(rt, { audience: 'owner', customTraditions: CUSTOM });
    const planWithout = voicesMod.voicePlanOf(rt, { audience: 'owner' });
    /** the quotes' printed texts @param {any} plan */
    const textsOf = (plan) => [...plan.quotes.values()].map((q) => `“${q.text}”`);
    const onlyWith = textsOf(planWith).filter((q) => !textsOf(planWithout).includes(q));
    const onlyWithout = textsOf(planWithout).filter((q) => !textsOf(planWith).includes(q));
    // THE CASE BITES: the rite moves the plan, because its own card speaks
    const lantern = planWith.cards.find((c) => c.kind === 'tradition' && c.label === 'Lantern Night');
    expect(planWith.quotes.has(`tradition:${lantern?.id}`), 'why: the rite\'s own card speaks').toBe(true);
    expect(onlyWith.length, 'the DM\'s rite gives dp-city-4 quotes the plan without it does not').toBeGreaterThan(0);
    mocks.store = { ...storeFor(rt, vi.fn), customContent: { traditions: CUSTOM } };
    const { container, unmount } = render(<OutputContainer settlement={rt} />);
    const page = Object.values(await walkDossier(container, { fireEvent, waitFor, expect })).flat().join('\n');
    unmount();
    expect(page, 'the owner\'s page was walked and printed').toContain(String(rt.name));
    expect(onlyWith.filter((q) => !page.includes(q)), 'every quote only the plan with the rite gives is printed').toEqual([]);
    // anchored: the page prints the plan-with-the-rite's own quotes (above)
    expect(onlyWithout.filter((q) => page.includes(q)), 'no quote only the plan without the rite gives').toEqual([]);
  }, 240_000);
});
