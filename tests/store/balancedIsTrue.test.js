/**
 * balancedIsTrue.test.js: BALANCED IS WHAT THE FORM SHOWS AND WHAT IT FORGES WITH (the owner, 23:47 UTC on 2026-12-21:
 * "The default chosen option with the ink blot should be balanced").
 *
 * The real config slice, the real action and the real pipeline, by the road the press takes: the form's own (`form`), and
 * the one press of the first screen and the home page (no `form`), which shows no archetype and stays drawn by chance.
 */
import { createHash } from 'node:crypto';
import { describe, test, expect } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { createSettlementSlice } from '../../src/store/settlementSlice.js';
import { createConfigSlice, DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { mergePersistedState } from '../../src/store/persistMerge.js';
import { partializeStoreState } from '../../src/store/persistProjection.js';
import { archetypePatch } from '../../src/components/generate/characterPresets.js';
import { activeChipKey } from '../../src/components/generate/CharacterPresetCard.jsx';

const SEED = 'balanced-is-true';
const FORM = { form: true };

function aStore({ signedIn = true } = {}) {
  const stub = () => ({
    auth: { user: signedIn ? { id: 'maker' } : null, tier: signedIn ? 'free' : 'anon', loading: false },
    institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {}, customContent: {},
    importedNeighbour: null, campaigns: [], campaignsLoaded: true, setCampaignRegionalGraph: () => {},
    isTierAllowed: () => true, canCustomizePreGeneration: () => signedIn, canSave: () => signedIn, maxSaves: () => 50,
    setPurchaseModalOpen: () => {},
  });
  return create(immer((...a) => ({ ...stub(), ...createConfigSlice(...a), ...createSettlementSlice(...a) })));
}

/** One forge: what is pressed on a fresh store, then the road's options. The world, its clock and marks aside. */
async function forge(press, options, maker) {
  const store = aStore(maker);
  press?.(store.getState());
  const town = await store.getState().generateSettlement(SEED, options);
  expect(town, 'the forge refused').toBeTruthy();
  return { bytes: createHash('sha256').update(JSON.stringify(town)).digest('hex'), dials: town.economicState.priorities };
}
const pressBalanced = (s) => {
  const { monsterThreat: _threat, ...five } = archetypePatch('balanced'); // the threat stays its own choice
  s.setRandomSliderMode(false);
  s.updateConfig(five);
};
const pressRandom = (s) => s.setRandomSliderMode(true);

describe('Balanced is what a settlement is forged with unless the maker chooses otherwise', () => {
  test('nothing pressed: the form stands on Balanced, and the threat is still left to chance', () => {
    const s = aStore().getState();
    expect(activeChipKey(s.config, s.randomSliderMode, s.customSlidersExplicit)).toBe('balanced');
    expect(s.config.monsterThreat).toBe('random_threat');
  });

  test('the default form\'s settlement is the settlement of Balanced pressed by hand, same seed', async () => {
    const byDefault = await forge(null, FORM);
    expect(byDefault.bytes).toBe((await forge(pressBalanced, FORM)).bytes);
    expect(byDefault.dials).toEqual({ economy: 50, military: 50, magic: 50, religion: 50, criminal: 50 });
  });

  test('the one press (no form on the screen) is still drawn by chance, as Random draws it, signed in and signed out', async () => {
    for (const maker of [{ signedIn: true }, { signedIn: false }]) {
      const onePress = await forge(null, undefined, maker);
      expect(onePress.bytes).toBe((await forge(pressRandom, undefined, maker)).bytes);
      expect(new Set(Object.values(onePress.dials)).size, 'five rolled dials').toBeGreaterThan(1);
    }
  });

  test('Random pressed by hand rolls on the form as it does on the one press', async () => {
    const random = await forge(pressRandom, FORM);
    expect(random.bytes).toBe((await forge(pressRandom, undefined)).bytes);
    // anchored: the case above proves the default form resolves to five fifties, so a differing roll is a real roll
    expect(random.dials).not.toEqual({ economy: 50, military: 50, magic: 50, religion: 50, criminal: 50 });
  });

  test('an archetype pressed by hand holds on both roads, as today', async () => {
    const press = (s) => { s.setRandomSliderMode(false); s.updateConfig(archetypePatch('theocracy')); };
    const onForm = await forge(press, FORM);
    expect(onForm.bytes).toBe((await forge(press, undefined)).bytes);
    expect(onForm.dials.religion).toBe(92);
  });

  test('a browser that still holds the old default reads Balanced at its next visit', () => {
    const fresh = aStore().getState();
    // what a visit under the old default left in the browser: Random was the slice's, and is no key of what is kept
    const kept = partializeStoreState({ ...fresh, randomSliderMode: true });
    expect(kept.config.priorityEconomy).toBe(50);
    expect(Object.keys(kept)).not.toContain('randomSliderMode'); // anchored: the line above proves the envelope was built
    const back = mergePersistedState(JSON.parse(JSON.stringify(kept)), fresh);
    expect(activeChipKey(back.config, back.randomSliderMode, back.customSlidersExplicit)).toBe('balanced');
  });
});
