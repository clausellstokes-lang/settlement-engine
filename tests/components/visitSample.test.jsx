/** @vitest-environment jsdom */
/**
 * tests/components/visitSample.test.jsx: "VISIT <NAME>" OPENS ONE SETTLEMENT, THE SAME FOR EVERYBODY, AND SAVES NOTHING (the owner, 2026-12-25).
 *
 * THE GUARANTEES, on the real store and the real forge, each at the button itself:
 *   1. a button pressed twice, and pressed by two visitors and by a member, opens the same settlement, letter for letter;
 *   2. the Cnocby of the home page, of About, of the cards on the home page and on Forge, and of an empty Library is one settlement;
 *   3. a visit writes no row;
 *   4. whichever button opened a sample and whichever way it is then first saved, its Chronicle begins "From the sample settlement <name>.";
 *      a settlement of the reader's own never does, though an older visit left its mark in the form's stored settings.
 *
 * A PREMIUM member's settlement has its faiths told from the first day, as every settlement they forge has (store/settlementGenerateAction.js,
 * activateFaithIfEntitled): that is the plan's, not the visit's, so the member here is a free one.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';

const db = vi.hoisted(() => ({ save: vi.fn(), list: vi.fn() }));
vi.mock('../../src/lib/saves.js', async (importOriginal) => {
  const real = await importOriginal();
  return { ...real, saves: { ...real.saves, list: db.list, save: db.save } };
});
vi.mock('../../src/store/saveMoments.js', () => ({ recordSaveMomentForActiveSave: vi.fn(async () => {}) }));
vi.mock('../../src/config/buyThisDossier.js', () => ({ BUY_THIS_DOSSIER_ON: true })); // hidden for release; its save is held all the same

import { registerAuthIntentHandlers, useStore } from '../../src/store/index.js';
import { MiniDossierCard } from '../../src/components/home/LandingArtifacts.jsx';
import { ForgeExactButton } from '../../src/components/howto/ForgeExactDemo.jsx';
import FoundingWorlds from '../../src/components/generate/FoundingWorlds.jsx';
import FoundingWorldsCards from '../../src/components/generate/FoundingWorldsCards.jsx';
import SettlementsPanel from '../../src/components/SettlementsPanel.jsx';
import { SaveToLibraryButton } from '../../src/components/generate/SaveToLibraryButton.jsx';
import BuyThisDossier from '../../src/components/BuyThisDossier.jsx';
import { logSettled } from '../../src/components/changeLog/changeLogWriter.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { listChanges } from '../../src/lib/settlementChanges.js';
import { sampleOf, visitOf } from '../../src/lib/sampleVisit.js';
import { SAMPLE_SETTLEMENTS } from '../../src/data/sampleSettlements.js';

const LONG = 90_000;
const clone = (/** @type {any} */ v) => JSON.parse(JSON.stringify(v));
const go = () => {};
/** Every place a sample's button stands. @type {Array<[string, () => import('react').ReactElement]>} */
const CARDS = [
  ['the cards of the home page', () => <FoundingWorlds onNavigate={go} face="landing" />],
  ['the cards of Forge', () => <FoundingWorldsCards onNavigate={go} onPaper />],
  ['an empty Library', () => <SettlementsPanel onNavigate={go} />],
];
/** @type {typeof CARDS} */
const EVERYWHERE = [['the home page', () => <MiniDossierCard onNavigate={go} />], ['About', () => <ForgeExactButton />], ...CARDS];

/** A person at a browser of their own. @param {string | null} id @param {string} tier */
const arrives = (id, tier) => {
  localStorage.clear();
  useStore.setState((/** @type {any} */ s) => ({ auth: { ...s.auth, tier, role: 'user', user: id ? { id, email: `${id}@example.test` } : null },
    config: { ...DEFAULT_CONFIG }, settlement: null, activeSaveId: null, lastRefusal: null, lastSeed: null, savedSettlements: [], savedSettlementsLoaded: Boolean(id) }));
};
/** One press, and what stands on the settlement's page after it. @param {() => import('react').ReactElement} place @param {string} name */
async function visit(place, name) {
  useStore.setState({ settlement: null });
  render(place());
  const button = await screen.findByRole('button', { name: `Visit ${name}` });
  await act(async () => { fireEvent.click(button); });
  await waitFor(() => expect(useStore.getState().settlement).toBeTruthy(), { timeout: LONG });
  cleanup();
  return clone(useStore.getState().settlement);
}
/** The settlement without the card's own mark, which says only which button was pressed. @param {any} v @returns {any} */
const unmarked = (v) => JSON.parse(JSON.stringify(v, (key, value) => (key === '_forkedFromSample' ? undefined : value)));

beforeEach(() => {
  db.save.mockReset().mockImplementation(async () => `save-${db.save.mock.calls.length}`);
  db.list.mockReset().mockResolvedValue([]);
});
afterEach(async () => { cleanup(); await logSettled(); });

describe('one settlement for everybody', () => {
  /** Every button of one set of cards. @param {[string, () => import('react').ReactElement]} set */
  const eachOpensOne = async ([where, place]) => {
    for (const { name, tier } of SAMPLE_SETTLEMENTS) {
      const people = tier === 'city' ? [['m1', 'free'], ['m2', 'free']] : [[null, 'anon'], [null, 'anon'], ['m1', 'free']];
      /** @type {any[]} */
      const seen = [];
      for (const [id, plan] of people) {
        arrives(/** @type {any} */ (id), /** @type {string} */ (plan));
        seen.push(await visit(place, name));
        if (seen.length === 1) seen.push(await visit(place, name)); // the same person, once more
      }
      expect(seen[0].name).toBe(name);
      for (const other of seen.slice(1)) expect(other, `${where}: ${name} is another settlement`).toEqual(seen[0]);
    }
    expect(db.save).not.toHaveBeenCalled();
    expect(useStore.getState().activeSaveId).toBeNull();
  };
  test('the cards of the home page: each opens the same settlement twice in a row, for two visitors and for a member, and writes no row', () => eachOpensOne(CARDS[0]), LONG);
  test('the cards of Forge: each opens the same settlement twice in a row, for two visitors and for a member, and writes no row', () => eachOpensOne(CARDS[1]), LONG);
  test('an empty Library: each opens the same settlement twice in a row, for two visitors and for a member, and writes no row', () => eachOpensOne(CARDS[2]), LONG);

  test('Cnocby is one and the same wherever its button stands', async () => {
    arrives(null, 'anon');
    const home = unmarked(await visit(EVERYWHERE[0][1], 'Cnocby'));
    expect(home._seed).toBe('lf-033');
    for (const [where, place] of EVERYWHERE.slice(1)) {
      arrives(where === 'an empty Library' ? 'm1' : null, where === 'an empty Library' ? 'free' : 'anon');
      expect(unmarked(await visit(place, 'Cnocby')), where).toEqual(home);
    }
    expect(db.save).not.toHaveBeenCalled();
  }, LONG);
});

describe('the Chronicle of a visited sample says where it came from', () => {
  /** The first entry's own lines. @param {string} saveId */
  const firstOf = async (saveId) => {
    /** @type {any} */ let entry;
    await waitFor(async () => { await logSettled(); entry = (await listChanges(saveId)).entries.find((/** @type {any} */ e) => e.id === 'created'); expect(entry).toBeTruthy(); }, { timeout: 10_000 });
    return entry.own.map((/** @type {any} */ l) => l.now);
  };
  /** The three ways a settlement on its page is first saved. @type {Array<[string, (s: any) => Promise<void>]>} */
  const WAYS = [
    ['"Save to Library"', async (s) => { render(<SaveToLibraryButton settlement={s} canSave onSignIn={go} />); fireEvent.click(screen.getByRole('button', { name: /save to library/i })); }],
    ['the save before a dossier is bought', async (s) => {
      const { container } = render(<BuyThisDossier settlement={s} saveId={null} onSignIn={go} />);
      fireEvent.click(within(container).getByRole('button', { name: /save this settlement first/i }));
    }],
    ['the save kept through the sign-in', async (s) => {
      /** @type {any} */ let keep;
      registerAuthIntentHandlers({ INTENTS: { SAVE_SETTLEMENT: 'save' }, registerHandler: (/** @type {string} */ kind, /** @type {any} */ fn) => { if (kind === 'save') keep = fn; } });
      await act(async () => { await keep({ name: s.name, tier: s.tier, settlement: clone(s), config: s._config }, { user: { id: 'm1' } }); });
    }],
  ];
  const [home, , , forge, library] = EVERYWHERE;
  /** @type {Array<[string, [string, () => import('react').ReactElement]]>} */
  const OPENED = [['Cnocby', home], ['Cnocby', library], ['Mossgate', forge], ['Black Crag', library]];

  /** Samples opened by several buttons, each then saved in one way. @param {typeof WAYS[number]} one */
  const saidWhenSavedBy = async ([way, save]) => {
    useStore.setState({ canExport: () => false, isElevated: () => false });
    for (const [name, [where, place]] of OPENED) {
      arrives('m1', 'free');
      const town = await visit(place, name);
      const n = db.save.mock.calls.length;
      await save(town);
      await waitFor(() => expect(db.save).toHaveBeenCalledTimes(n + 1));
      expect(await firstOf(`save-${n + 1}`), `${name}, visited on ${where}, by ${way}`).toEqual([`From the sample settlement ${name}.`]);
      cleanup();
    }
  };
  test('saved by "Save to Library"', () => saidWhenSavedBy(WAYS[0]), LONG);
  test('saved before a dossier is bought', () => saidWhenSavedBy(WAYS[1]), LONG);
  test('saved through the sign-in', () => saidWhenSavedBy(WAYS[2]), LONG);

  test('a settlement is a sample by its seed; the mark counts only beside a seed of that sample', () => {
    for (const sample of SAMPLE_SETTLEMENTS) {
      const { seed, options } = visitOf(sample);
      expect(sampleOf({ _seed: seed, _config: options.config })).toBe(sample);
      expect(sampleOf({ _seed: seed, _config: {} }), 'the buttons that lay no mark').toBe(sample);
      // a sample opened before 2026-12-25 had its presser's own seed beside the mark
      expect(sampleOf({ _seed: `${sample.config.seed}-0a1b2c3d4e5f`, _config: { _forkedFromSample: sample.id } })).toBe(sample);
      // the form's stored settings kept the mark of an older visit, and the next settlement forged there is the reader's own
      expect(sampleOf({ _seed: 'mbz1k2x4a1b2c3', _config: { _forkedFromSample: sample.id } })).toBeNull();
    }
    for (const nothing of [null, undefined, {}, { _config: null }]) expect(sampleOf(/** @type {any} */ (nothing))).toBeNull();
  });
});
