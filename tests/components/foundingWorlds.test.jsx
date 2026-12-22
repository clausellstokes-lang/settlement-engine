/** @vitest-environment jsdom */
/**
 * foundingWorlds.test.jsx — the create-landing sample strip pins.
 *
 * The cards render the Mossgate / Black Crag / Cnocby sample trio (imported
 * from src/data/sampleSettlements.js — the same source the Library empty-state
 * uses), and 'Visit <name>' (the owner's copy, 2026-10-30) drives the SAME fork wiring as the Library
 * (SettlementsPanel.forkSample): the sample's config loaded WITHOUT its seed, then
 * generateSettlement(seed) with a user-suffixed seed, then navigate. (Walk W1, owner
 * order 2026-07-21, ledger 13da1e95.) The seed left the config patch on 2026-09-16:
 * a `seed` in the persisted config made the pipeline refuse every later generation
 * in that browser (tests/store/generateStrayConfigSeed.test.js runs the real path).
 *
 * ⚠ AND THE CALL GAINED A SECOND ARGUMENT ON 2026-09-19 (owner ruling, ODQ
 * §934.24(b)): a fork of a curated sample is a CURATED SEED, not a free generation,
 * so it declares `{ intent: 'sampleFork' }` and the generation lane reads that to
 * skip the anonymous daily cap AND to leave the day's allowance unspent. The intent
 * is an ARGUMENT and never a config key — the config is persisted, so an exemption
 * stamped there would outlive the fork that earned it, which is the same shape as
 * the `seed` bug above. The patch assertion below still refuses a `seed`, and now
 * refuses an `intent` beside it.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { GENERATION_INTENT_SAMPLE_FORK } from '../../src/lib/generationIntent.js';
import { REFUSAL_SURFACES } from '../../src/lib/refusalReasons.js';

const actions = {
  generateSettlement: vi.fn(() => Promise.resolve({ name: 'x', tier: 'town' })),
  updateConfig: vi.fn(),
  auth: { tier: 'premium' },
  lastRefusal: null,
  clearRefusal: vi.fn(),
};
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(actions); }
  useStore.getState = () => actions;
  return { useStore };
});
// The strip no longer reads the counter at all: the gate lives in the generation
// lane (ODQ §934.24(c) — four surfaces used to hand-roll this check, three of them
// answering a refusal by navigating with nothing said). The mock is kept so the
// module graph is unchanged if anything downstream still pulls it in.
vi.mock('../../src/lib/anonGenCounter.js', () => ({ anonAtCap: () => false }));

function installMatchMedia() {
  window.matchMedia = vi.fn((q) => ({ media: q, matches: false, addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {} }));
}

async function load() {
  vi.resetModules();
  return (await import('../../src/components/generate/FoundingWorlds.jsx')).default;
}

afterEach(cleanup);

describe('FoundingWorlds', () => {
  test('renders a card per sample settlement with its name and a fork control', async () => {
    installMatchMedia();
    const FoundingWorlds = await load();
    const { SAMPLE_SETTLEMENTS } = await import('../../src/data/sampleSettlements.js');
    render(<FoundingWorlds onNavigate={() => {}} />);
    for (const s of SAMPLE_SETTLEMENTS) {
      expect(screen.getByText(s.name)).toBeTruthy();
    }
    expect(screen.getAllByRole('button', { name: /^Forge your own /i })).toHaveLength(SAMPLE_SETTLEMENTS.length);
  });

  test('forking a sample drives the library fork path with the user-suffixed seed', async () => {
    installMatchMedia();
    const onNavigate = vi.fn();
    const FoundingWorlds = await load();
    const { SAMPLE_SETTLEMENTS, forkConfigFor, forkSeedFor } = await import('../../src/data/sampleSettlements.js');
    const { migrateConfig } = await import('../../src/components/settlements/helpers.js');
    const first = SAMPLE_SETTLEMENTS[0];

    render(<FoundingWorlds onNavigate={onNavigate} />);
    const forkButtons = screen.getAllByRole('button', { name: /^Forge your own /i });
    fireEvent.click(forkButtons[0]);

    // No auth.user in the mock, so the door resolves the suffix through
    // forkIdentity and gets THIS VISITOR'S salt (lib/anonForkSalt.js). It used to
    // get the constant 'anon', which is the same constant in every browser — two
    // anonymous visitors forked byte-identical worlds (REVIEW-P F1, ODQ §934.63).
    // Recomputed here through the same seam rather than pinned to a literal: the
    // salt is minted, and both sides read it from the one jsdom localStorage.
    const { forkIdentity } = await import('../../src/lib/anonForkSalt.js');
    const seed = forkSeedFor(first, forkIdentity(undefined));
    expect(seed).not.toBe(`${first.config.seed}-anon`);
    expect(actions.updateConfig).toHaveBeenCalledWith(
      expect.objectContaining({ ...migrateConfig(forkConfigFor(first)), _forkedFromSample: first.id }),
    );
    // The seed is the generation ARGUMENT and never rides the config patch.
    const patch = actions.updateConfig.mock.calls.at(-1)[0];
    expect(Object.hasOwn(patch, 'seed')).toBe(false);
    expect(Object.hasOwn(patch, 'intent'), 'the intent rode the PERSISTED config').toBe(false);
    // The options bag carries TWO facts about the click now: WHO is asking (the
    // curated-seed intent, ODQ §934.24(b)) and WHERE they clicked (REVIEW-P F12, so
    // this strip and the hero beside it stop painting one refusal twice).
    await waitFor(() => expect(actions.generateSettlement)
      .toHaveBeenCalledWith(seed, { intent: GENERATION_INTENT_SAMPLE_FORK, at: REFUSAL_SURFACES.FOUNDING_WORLDS }));
    await waitFor(() => expect(onNavigate).toHaveBeenCalledWith('generate'));
  });
});

describe('FoundingWorlds: the Visit face (site-page landing step 4, 2026-12-08)', () => {
  // RE-AIMED (CURES AFTER 18, unit (R18)): the blot's ink is read from `--blot-ink`; the box's own fill is empty at
  // first paint by `f06cdb496a` (BLOT EACH 1 (B1), the owner's words of 2026-12-19: no button shows its box).
  const faces = () => screen.getAllByRole('button', { name: /^Forge your own / }).map((b) => b.style.getPropertyValue('--blot-ink'));
  test('/create (no prop): the three Visit buttons stay the gold primary', async () => {
    installMatchMedia();
    const FoundingWorlds = await load();
    render(<FoundingWorlds onNavigate={() => {}} />);
    // the main action's ink by its token (CURES LOOK B 1, unit (18))
    expect(faces()).toEqual(Array(3).fill('var(--oc-btn-blotgold)'));
  });
  test('the landing (face="landing"): the three wear the plain face', async () => {
    installMatchMedia();
    const FoundingWorlds = await load();
    render(<FoundingWorlds onNavigate={() => {}} face="landing" />);
    expect(faces()).toEqual(['var(--oc-btn-blotsepia)', 'var(--oc-btn-blotsepia)', 'var(--oc-btn-blotsepia)']); // THE INK BLOTS (LOOK BUTTONS 1): the plain face's ink
  });
});

// THE CHAIR'S RULING ON ROW 33 OF THE STRICT PASS'S UNIT A (2026-12-15): THE CONTROL NAMES ITS ACT. Each card's one
// button forges a NEW draft from the sample's settings under the presser's own seed (forkSeedFor), named as the sample
// (its `customName`), so it reads "Forge your own <name>" on both faces, its spoken name equal to its printed words.
describe('FoundingWorlds: "Forge your own <name>" names the act (the strict pass, unit A, row 33)', () => {
  for (const face of ['create', 'landing']) {
    test(`${face}: each button reads "Forge your own <name>" and forges a new draft under the presser's seed, named as the sample`, async () => {
      installMatchMedia();
      actions.updateConfig.mockClear();
      actions.generateSettlement.mockClear();
      const FoundingWorlds = await load();
      const { SAMPLE_SETTLEMENTS, forkSeedFor } = await import('../../src/data/sampleSettlements.js');
      const { forkIdentity } = await import('../../src/lib/anonForkSalt.js');
      render(<FoundingWorlds onNavigate={() => {}} face={face} />);
      const buttons = screen.getAllByRole('button', { name: /^Forge your own / });
      expect(buttons.map((b) => b.textContent)).toEqual(SAMPLE_SETTLEMENTS.map((s) => `Forge your own ${s.name}`));
      expect(screen.queryAllByRole('button', { name: /^Visit / })).toHaveLength(0);
      const sample = SAMPLE_SETTLEMENTS[0];
      fireEvent.click(screen.getByRole('button', { name: `Forge your own ${sample.name}` }));
      const seed = forkSeedFor(sample, forkIdentity(undefined));
      expect(seed).not.toBe(sample.config.seed);
      await waitFor(() => expect(actions.generateSettlement).toHaveBeenCalledWith(seed, expect.anything()));
      expect(actions.updateConfig.mock.calls.at(-1)[0].customName).toBe(sample.name);
    });
  }
});

// Row 280 of the second pass: a sample above the signed-out ceiling asks a visitor to sign in, and says so.
describe('a sample a visitor may not forge says so, and opens the sign-in', () => {
  for (const [name, path] of [['the landing strip', '../../src/components/generate/FoundingWorlds.jsx'],
    ['the first screen cards', '../../src/components/generate/FoundingWorldsCards.jsx']]) {
    test(`${name}: "Sign in to forge <name>" for a visitor, and the press forges nothing`, async () => {
      installMatchMedia();
      const before = actions.auth;
      actions.auth = { tier: 'anon', user: null };
      actions.setAuthModalOpen = vi.fn();
      actions.generateSettlement.mockClear();
      try {
        vi.resetModules();
        const Strip = (await import(/* @vite-ignore */ path)).default;
        const { SAMPLE_SETTLEMENTS } = await import('../../src/data/sampleSettlements.js');
        const { ANON_MAX_TIER, SIZE_LADDER } = await import('../../src/config/tierFacts.js');
        render(<Strip onNavigate={() => {}} />);
        const gated = SAMPLE_SETTLEMENTS.filter((s) => SIZE_LADDER.indexOf(s.tier) > SIZE_LADDER.indexOf(ANON_MAX_TIER));
        expect(gated.map((s) => s.name)).toEqual(['Black Crag']);
        fireEvent.click(screen.getByRole('button', { name: 'Sign in to forge Black Crag' }));
        expect(actions.setAuthModalOpen).toHaveBeenCalledWith(true);
        expect(actions.generateSettlement).not.toHaveBeenCalled();
        expect(screen.getAllByRole('button', { name: /^Forge your own / })).toHaveLength(SAMPLE_SETTLEMENTS.length - 1);
      } finally {
        actions.auth = before;
      }
    });
  }
});
