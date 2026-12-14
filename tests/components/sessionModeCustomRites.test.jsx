/** @vitest-environment jsdom */
/**
 * tests/components/sessionModeCustomRites.test.jsx — POINT 128 U3 (c) (PAGE TRUTH; the chair's ruling of 06:42 UTC
 * 2026-11-30, RULINGS-128 "U3's shape", (c) SESSION): THE SESSION VIEW LISTS THE DM'S RITES WHERE THE TAB SHOWS THEM.
 *
 * The session view printed none of the rites the DM wrote, though the dossier's Traditions tab shows them. The cure: one
 * small section listing the DM's rites (name, motif chip, epithet), only where the tab shows them (an unlit town: the tab
 * merges them into its founding preview; a lit town's tab shows its mirror alone, the named residue (e)) and only when the
 * DM has some. Its title is the name the authoring form already gives these rows (the category's label), so the product
 * calls them one thing; no other new words. Its quick-nav entry comes and goes with it.
 * THE MUTANT: the section's gate opened to a lit town reds the third arm; the section removed reds the first.
 */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
// The custom content page is closed (src/lib/underDevelopment.js). This file pins its pages as they are
// with it opened, by the shared helper (tests/helpers/openDoors.js); every assertion is held. The closed
// page is held by tests/components/doorsCuresShownTraditions.test.jsx.
vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) =>
  (await import('../helpers/openDoors.js')).openDoors(await importOriginal(), ['custom-content']));
import { cleanup, render } from '@testing-library/react';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

vi.mock('../../src/store/index.js', () => {
  const data = { auth: { tier: 'anon' }, isElevated: () => false, setPurchaseModalOpen: () => {}, setActivePricingMoment: () => {},
    phase: 'draft', systemState: null, eventLog: [], campaigns: [], savedSettlements: [], customContent: { traditions: [] } };
  function useStore(selector) { return selector(data); }
  useStore.getState = () => data;
  useStore.subscribe = () => () => {};
  return { useStore, default: useStore, __data: data };
});

const { default: SessionMode } = await import('../../src/components/session/SessionMode.jsx');
const { CATEGORY_BY_KEY } = await import('../../src/components/compendium/customCategoryDefs.js');
const { shownTraditionsOf, motifChipOf } = await import('../../src/domain/traditions/shownTraditions.js');
const { adaptCustomTradition } = await import('../../src/domain/traditions/customFounding.js');
const { deriveFoundingTraditions } = await import('../../src/domain/traditions/genesis.js');

afterEach(cleanup);

const CUSTOM = Object.freeze([
  Object.freeze({ id: 't1', name: 'The Salt Vigil', motifElement: 'tide', motifAct: 'vigil', epithet: 'kept since the first tide turned' }),
  Object.freeze({ id: 'lantern-night', name: 'Lantern Night', motifElement: 'harvest', motifAct: 'feast' }),
]);
/** @type {any} */ let town;
/** @type {any} */ let store;
beforeAll(async () => {
  const pipe = await import('../../src/generators/generateSettlementPipeline.js');
  const dens = await import('../../src/domain/density/densityCreateBoundary.js');
  await dens.loadGenerationLawPayloads();
  town = pipe.generateSettlementPipeline(dens.birthConfig({ settType: 'town' }), null, { seed: 'dp-town-40', customContent: {} });
  store = (await import('../../src/store/index.js')).__data;
}, 120_000);

const TITLE = () => String(CATEGORY_BY_KEY.traditions?.label || 'Your traditions');
const sectionOf = (container) => container.querySelector('#sf-session-traditions');
const navLabelsOf = (container) => [...container.querySelectorAll('nav[aria-label="Session sections"] button')].map((b) => b.textContent);

describe('POINT 128 U3 (c): the session view lists the DM\'s rites where the tab shows them', () => {
  it('an unlit town with two rites of the DM\'s: one section, the form\'s name for its title, each rite\'s name, chip and epithet', () => {
    store.customContent = { traditions: CUSTOM };
    // PRECONDITION: the tab shows these rites here (an unlit town's preview merges them)
    const shown = shownTraditionsOf(town, CUSTOM);
    expect(shown.preview).toBe(true);
    expect(shown.recs.filter((r) => r.custom).map((r) => r.name)).toEqual(CUSTOM.map((c) => c.name));
    expect(TITLE()).toBe('Traditions'); // the authoring form's own name for these rows

    const { container } = render(<SessionMode settlement={town} onClose={() => {}} />);
    const section = sectionOf(container);
    expect(section, 'the DM\'s rites have their section').toBeTruthy();
    expect(section.getAttribute('aria-label')).toBe(TITLE());
    expect(section.textContent.startsWith(TITLE())).toBe(true);
    const items = [...section.querySelectorAll('[data-testid="session-dm-rite"]')];
    expect(items.map((n) => n.querySelector('[data-testid="session-dm-rite-name"]')?.textContent)).toEqual(CUSTOM.map((c) => c.name));
    for (const [i, c] of CUSTOM.entries()) {
      expect(items[i].textContent).toContain(motifChipOf(adaptCustomTradition(c)));
      if (c.epithet) expect(items[i].textContent).toContain(c.epithet);
    }
    // the generated founding preview is the tab's, not this section's
    for (const r of shown.recs.filter((x) => !x.custom)) expectAbsentWithAnchor(section.textContent, String(r.name), CUSTOM[0].name, 'a generated rite');
    expect(navLabelsOf(container)).toContain(TITLE());
  });

  it('no rite of the DM\'s: no section, no nav entry', () => {
    store.customContent = { traditions: [] };
    const { container } = render(<SessionMode settlement={town} onClose={() => {}} />);
    expect(sectionOf(container)).toBeNull();
    expectAbsentWithAnchor(navLabelsOf(container), TITLE(), navLabelsOf(container)[0], 'the nav entry');
  });

  it('a lit town (the tab shows its mirror alone, the named residue (e)): no section, the DM\'s rites in the store notwithstanding', () => {
    store.customContent = { traditions: CUSTOM };
    const lit = { ...town, traditions: deriveFoundingTraditions(town) };
    expect(shownTraditionsOf(lit, CUSTOM).preview).toBe(false);
    const { container } = render(<SessionMode settlement={lit} onClose={() => {}} />);
    expect(sectionOf(container)).toBeNull();
    expectAbsentWithAnchor(navLabelsOf(container), TITLE(), navLabelsOf(container)[0], 'the nav entry');
  });
});
