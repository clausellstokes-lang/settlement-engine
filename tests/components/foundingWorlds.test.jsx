/** @vitest-environment jsdom */
/**
 * foundingWorlds.test.jsx — the create-landing sample strip pins.
 *
 * The cards render the Mossgate / Black Crag / Cnocby sample trio (imported
 * from src/data/sampleSettlements.js — the same source the Library empty-state
 * uses), and 'Visit <name>' (the owner's copy, 2026-10-30) drives the SAME fork wiring as the Library
 * (hooks/useSampleFork.js): the sample's config loaded WITHOUT its seed, then
 * generateSettlement(seed) with the sample's own seed, then navigate. (Walk W1, owner
 * order 2026-07-21, ledger 13da1e95; the seed the same for everybody since the owner's word of 2026-12-25.) The seed left the config patch on 2026-09-16:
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
import { FORK_PRIORITIES_ROLLED, GENERATION_INTENT_SAMPLE_FORK } from '../../src/lib/generationIntent.js';
import { REFUSAL_SURFACES } from '../../src/lib/refusalReasons.js';
import { fixture } from '../../src/components/home/landingFixture.js';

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
    expect(screen.getAllByRole('button', { name: /^Visit / })).toHaveLength(SAMPLE_SETTLEMENTS.length);
  });

  test('visiting a sample opens its own settlement: the village of the home page, by its seed and its settings', async () => {
    installMatchMedia();
    const onNavigate = vi.fn();
    const FoundingWorlds = await load();
    const { SAMPLE_SETTLEMENTS } = await import('../../src/data/sampleSettlements.js');
    const first = SAMPLE_SETTLEMENTS[0];

    render(<FoundingWorlds onNavigate={onNavigate} />);
    const forkButtons = screen.getAllByRole('button', { name: /^Visit / });
    fireEvent.click(forkButtons[0]);

    // RE-AIMED 2026-12-25 (the owner, 2026-12-25: a sample is visited, the same one for everybody): was a seed
    // suffixed by who pressed. Cnocby's is the home page's own, with that page's recorded settings.
    expect(first.name).toBe('Cnocby');
    const seed = fixture.seed;
    // RE-AIMED (MEND 2 (A)): OLD the sample's config was a patch of the stored form; NEW it is the forge's own argument.
    const config = { ...fixture.forge.config, _forkedFromSample: first.id };
    await waitFor(() => expect(actions.generateSettlement).toHaveBeenCalled());
    expect(actions.updateConfig).not.toHaveBeenCalled();
    // The seed is the generation ARGUMENT and never rides the config.
    const patch = actions.generateSettlement.mock.calls.at(-1)[1].config;
    expect(Object.hasOwn(patch, 'seed')).toBe(false);
    expect(Object.hasOwn(patch, 'intent'), 'the intent rode the PERSISTED config').toBe(false);
    // The options bag carries TWO facts about the click now: WHO is asking (the
    // curated-seed intent, ODQ §934.24(b)) and WHERE they clicked (REVIEW-P F12, so
    // this strip and the hero beside it stop painting one refusal twice).
    await waitFor(() => expect(actions.generateSettlement)
      .toHaveBeenCalledWith(seed, { intent: GENERATION_INTENT_SAMPLE_FORK, config, forkPriorities: FORK_PRIORITIES_ROLLED, at: REFUSAL_SURFACES.FOUNDING_WORLDS }));
    await waitFor(() => expect(onNavigate).toHaveBeenCalledWith('generate'));
  });
});

describe('FoundingWorlds: the Visit face (site-page landing step 4, 2026-12-08)', () => {
  // RE-AIMED (CURES AFTER 18, unit (R18)): the blot's ink is read from `--blot-ink`; the box's own fill is empty at
  // first paint by `f06cdb496a` (BLOT EACH 1 (B1), the owner's words of 2026-12-19: no button shows its box).
  const faces = () => screen.getAllByRole('button', { name: /^Visit / }).map((b) => b.style.getPropertyValue('--blot-ink'));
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

// RE-AIMED 2026-12-25 (the owner, 2026-12-25: a sample is visited, the same one for everybody): the button reads "Visit <name>"
// and opens the sample's own settlement; was "Forge your own <name>", a new draft under the presser's own seed (row 33).
describe('FoundingWorlds: "Visit <name>" names the act', () => {
  for (const face of ['create', 'landing']) {
    test(`${face}: each button reads "Visit <name>" and opens that sample's own seed, named as the sample`, async () => {
      installMatchMedia();
      const FoundingWorlds = await load();
      const { SAMPLE_SETTLEMENTS } = await import('../../src/data/sampleSettlements.js');
      render(<FoundingWorlds onNavigate={() => {}} face={face} />);
      const buttons = screen.getAllByRole('button', { name: /^Visit / });
      expect(buttons.map((b) => b.textContent)).toEqual(['Visit Cnocby', 'Visit Mossgate', 'Visit Black Crag']);
      expect(screen.queryAllByRole('button', { name: /forge/i })).toHaveLength(0);
      for (const sample of SAMPLE_SETTLEMENTS) {
        actions.generateSettlement.mockClear();
        fireEvent.click(await screen.findByRole('button', { name: `Visit ${sample.name}` }));
        await waitFor(() => expect(actions.generateSettlement).toHaveBeenCalledTimes(1));
        const [seed, options] = actions.generateSettlement.mock.calls[0];
        expect(seed).toBe(sample.name === fixture.town.name ? fixture.seed : sample.config.seed);
        expect(options.config.customName).toBe(sample.name);
        await waitFor(() => expect(screen.getByRole('button', { name: `Visit ${sample.name}` })).toBeTruthy()); // the press has ended
      }
    });
  }
});
