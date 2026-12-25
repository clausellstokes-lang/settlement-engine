/** @vitest-environment jsdom */
/**
 * curatedForgeOwnChoices.test.jsx: A VISIT TO A SAMPLE READS NOTHING OF THE READER'S AND LEAVES NOTHING BEHIND
 * (MEND 2 (A) and (B)).
 *
 * The samples and "Visit Cnocby" once wrote their config into the stored form, which is
 * persisted: every later forge was a "Cnocby" on a mountain road, a second sample kept the first
 * one's resources, and the reader's forced and excluded institutions travelled into a forge that
 * promised the exact settlement. RE-AIMED 2026-12-25 (SAMPLE WORDS I8): a visit forges nothing, so
 * the cases press the real "Visit", over the real store, and read the page it opens.
 */
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import VisitSample from '../../src/components/primitives/VisitSample.jsx';
import { fetchPublicDossier } from '../../src/lib/gallery.js';
import { sampleNamed } from '../../src/lib/sampleAddress.js';
import { useStore } from '../../src/store/index.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { SAMPLE_SETTLEMENTS } from '../../src/data/sampleSettlements.js';

const LONG = 60000;
const clone = (/** @type {any} */ v) => JSON.parse(JSON.stringify(v));
const sampleOf = (/** @type {string} */ id) => SAMPLE_SETTLEMENTS.find((s) => s.id === id);

/** The reader's own form, every part of it set. */
const OWN = {
  config: {
    ...DEFAULT_CONFIG, settType: 'hamlet', customName: 'Ownstead', culture: 'arabic', terrainOverride: 'desert',
    tradeRouteAccess: 'river', nearbyResourcesRandom: false, nearbyResources: ['fishing_grounds'],
    selectedStressesRandom: false, selectedStresses: ['famine'], priorityMagic: 90, population: 77,
  },
  configExplicitFields: {},
  institutionToggles: {
    'village::Economy::Mill': { allow: false, require: false, forceExclude: true },
    'village::Economy::Common grazing land': { allow: false, require: false, forceExclude: true },
  },
  categoryToggles: { 'village::Religious': false },
  goodsToggles: { 'village::Grain': false },
  servicesToggles: { inn_service_Lodging: false },
  importedNeighbour: { name: 'Nextdoor', tier: 'town', config: { culture: 'germanic' }, institutions: [], npcs: [] },
  randomSliderMode: false,
  wizardMode: 'advanced',
};
const EMPTY = {
  config: { ...DEFAULT_CONFIG }, configExplicitFields: {}, institutionToggles: {}, categoryToggles: {},
  goodsToggles: {}, servicesToggles: {}, importedNeighbour: null, randomSliderMode: true, wizardMode: null,
};
const KEYS = Object.keys(OWN);
const formNow = () => Object.fromEntries(KEYS.map((k) => [k, clone(/** @type {any} */ (useStore.getState())[k])]));
const setForm = (/** @type {any} */ form) => useStore.setState({ ...clone(form), settlement: null, activeSaveId: null, lastRefusal: null });

/** Presses the sample's real "Visit" and answers with the settlement of the page it opens. */
async function press(/** @type {any} */ sample) {
  window.scrollTo = () => {};
  render(<VisitSample name={sample.name} />);
  fireEvent.click(screen.getByRole('link', { name: `Visit ${sample.name}` }));
  cleanup();
  const { slug, settlement } = await fetchPublicDossier(location.pathname.replace('/gallery/', ''));
  expect(slug, 'the page of the sample that was pressed').toBe(sampleNamed(sample.name).slug);
  expect(useStore.getState().settlement, 'the visit laid a settlement on Create').toBeNull();
  return clone(settlement);
}

beforeEach(() => {
  localStorage.clear();
  useStore.setState({ auth: { ...useStore.getState().auth, user: { id: 'u-own', email: 'own@example.test' }, tier: 'premium' } });
  setForm(EMPTY);
});
afterEach(cleanup);

describe('(A) a sample leaves nothing behind', () => {
  test('the reader\'s own form stands as it was after a sample, every part of it', async () => {
    setForm(OWN);
    const seen = await press(sampleOf('sample-cnocby'));
    expect(seen.name).toBe('Cnocby');
    expect(formNow()).toEqual(clone(OWN));
  }, LONG);

  test('a sample pressed after another is the one an empty form gives', async () => {
    const alone = await press(sampleOf('sample-mossgate'));
    setForm(EMPTY);
    await press(sampleOf('sample-cnocby'));
    useStore.setState({ settlement: null });
    expect(await press(sampleOf('sample-mossgate'))).toEqual(alone);
  }, LONG);

  test('signed out too: the second sample keeps nothing of the first', async () => {
    useStore.setState({ auth: { ...useStore.getState().auth, user: null, tier: 'anon' } });
    await press(sampleOf('sample-cnocby'));
    const second = await press(sampleOf('sample-mossgate'));
    expect(second.name).toBe('Mossgate');
    expect(formNow()).toEqual(clone(EMPTY));
  }, LONG);
});

describe('(B) exact is exact', () => {
  test('every sample is the same with an empty designer and with a full one, and the full one stands', async () => {
    for (const sample of SAMPLE_SETTLEMENTS) {
      setForm(EMPTY);
      const empty = await press(sample);
      setForm(OWN);
      expect(await press(sample)).toEqual(empty);
      expect(formNow()).toEqual(clone(OWN));
    }
  }, LONG);
});
