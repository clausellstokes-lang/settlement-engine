/** @vitest-environment jsdom */
/**
 * curatedForgeOwnChoices.test.jsx: A CURATED FORGE READS NOTHING OF THE READER'S AND LEAVES NOTHING BEHIND
 * (MEND 2 (A) and (B)).
 *
 * The samples and "Forge this exact settlement" wrote their config into the stored form, which is
 * persisted: every later forge was a "Cnocby" on a mountain road, a second sample kept the first
 * one's resources, and the reader's forced and excluded institutions travelled into a forge that
 * promised the exact settlement. These cases press the real doors over the real store and lane.
 */
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';
import useSampleFork from '../../src/hooks/useSampleFork.js';
import ForgeExactDemo from '../../src/components/howto/ForgeExactDemo.jsx';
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

async function press(/** @type {any} */ sample) {
  const { result, unmount } = renderHook(() => useSampleFork({ onNavigate: () => {} }));
  await act(async () => { await result.current.forkSample(sample)(); });
  unmount();
  const s = useStore.getState().settlement;
  expect(s, `${sample.id} was not forged`).toBeTruthy();
  return clone(s);
}
async function pressExact() {
  render(<ForgeExactDemo />);
  fireEvent.click(screen.getByRole('button', { name: 'Forge this exact settlement' }));
  await waitFor(() => expect(useStore.getState().settlement).toBeTruthy(), { timeout: LONG });
  cleanup();
  return clone(useStore.getState().settlement);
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
    const forged = await press(sampleOf('sample-cnocby'));
    expect(forged.name).toBe('Cnocby');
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
    expect(second.config.nearbyResourcesRandom).toBe(true);
    expect(formNow()).toEqual(clone(EMPTY));
  }, LONG);
});

describe('(B) exact is exact', () => {
  test('the exact settlement is the same with an empty designer and with a full one, and the full one stands', async () => {
    const empty = await pressExact();
    setForm(OWN);
    const full = await pressExact();
    expect(full).toEqual(empty);
    expect(formNow()).toEqual(clone(OWN));
  }, LONG);

  test('a sample is the same with an empty designer and with a full one', async () => {
    const empty = await press(sampleOf('sample-cnocby'));
    setForm(OWN);
    expect(await press(sampleOf('sample-cnocby'))).toEqual(empty);
  }, LONG);
});
