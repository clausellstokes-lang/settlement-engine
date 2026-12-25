/** @vitest-environment jsdom */
/**
 * refusalNotice.test.jsx — EVERY REGISTERED REASON, THROUGH THE STORE AND ONTO A
 * SURFACE.
 *
 * The sibling walker (tests/lint/refusalNoticeCoverage.walker.test.js) proves the
 * WIRING is total: every registered reason has copy, a raiser and a render site. It
 * cannot prove that a reason actually reaches a reader, because it never runs the
 * lane and never mounts a component. That is this file.
 *
 * ── WHAT IS RUN, AND WHAT IS NOT MOCKED ────────────────────────────────────────
 * The generation lane is the REAL module (store/settlementGenerateAction.js) driven
 * against a hand-built store, so the gates under test are the gates that ship. The
 * anonymous counter is the REAL module too (lib/anonGenCounter.js) reading real
 * localStorage: a stubbed `anonAtCap: () => true` would pass just as happily against
 * a lane that had stopped asking it, which is the vacuity this whole car is about.
 *
 * Only the ENGINE is stubbed (`runGeneration`), because a real pipeline run per case
 * would put a minute on the gate and prove nothing about refusals.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

import { REFUSAL_REASONS, REFUSAL_REASON_IDS, refusalOf } from '../../src/lib/refusalReasons.js';
import { t } from '../../src/copy/index.js';
import RefusalNotice, { refusalCopy } from '../../src/components/primitives/RefusalNotice.jsx';
import {
  DEFAULT_DAILY_REROLL_CAP, anonAtCap, getAnonFullCount, getAnonRerollCount,
  incrementAnonFull, incrementAnonReroll, resetAnonGenCounter,
} from '../../src/lib/anonGenCounter.js';

// The engine, stubbed at the transport seam the lane actually calls.
const engine = vi.hoisted(() => ({ run: vi.fn() }));
vi.mock('../../src/lib/generationClient.js', () => ({
  runGeneration: (...args) => engine.run(...args),
}));

beforeEach(() => {
  window.localStorage.clear();
  resetAnonGenCounter();
  engine.run = vi.fn(async () => ({
    result: {
      settlement: { name: 'Forged', tier: 'town' },
      preservation: null,
      resolvedConfig: { settType: 'town' },
      pipelineHistory: [],
    },
  }));
});
afterEach(() => { cleanup(); window.localStorage.clear(); vi.restoreAllMocks(); });

/**
 * A store the lane can drive: immer-free `set(fn)` over a plain object, which is all
 * the lane uses it for.
 */
function makeStore({
  tier = 'anon', maxTier = 'town', minTier = tier === 'anon' ? 'hamlet' : 'thorp', settType = 'town',
} = {}) {
  const RANK = { thorp: 0, hamlet: 1, village: 2, town: 3, city: 4, capital: 5, metropolis: 5 };
  const sentinel = (t) => t === 'random' || t === 'custom';
  const state = {
    config: { settType },
    institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {},
    importedNeighbour: null, settlement: null, locks: null, activeSaveId: null,
    randomSliderMode: false, auth: { tier, user: null }, lastRefusal: null,
    maxAllowedTier: () => maxTier,
    // ⛔ THE GATE IS A RANGE (§934.34). Modelled here as a range rather than a ceiling
    // so this store cannot accidentally prove a sentence the shipped gate never raises.
    minAllowedTier: () => minTier,
    isTierAllowed: (t) => sentinel(t) || (RANK[t] >= RANK[minTier] && RANK[t] <= RANK[maxTier]),
    isTierBelowFloor: (t) => !sentinel(t) && RANK[t] !== undefined && RANK[t] < RANK[minTier],
  };
  const set = (fn) => { fn(state); };
  const get = () => state;
  return { state, set, get };
}

async function runLane(store, seed, options) {
  const { generateSettlementAction } = await import('../../src/store/settlementGenerateAction.js');
  try {
    return await generateSettlementAction(store.set, store.get, seed, options);
  } catch {
    return null;                               // the lane re-throws; the record is what matters
  }
}

/**
 * EVERY FACT ANY REGISTERED REASON'S SENTENCE INTERPOLATES, in one bag.
 *
 * ⛔ THIS BAG IS THE ARM'S DENOMINATOR, SO IT GROWS WITH THE REGISTER. The arms below
 * assert that a reason's words RESOLVE — no dotted key, no `{placeholder}` reaching a
 * reader — and `t()` leaves a var it was not given as the literal `{name}`. So a reason
 * that names a new fact must be named here in the same edit, exactly as it must be given
 * a copy row and a raiser; a reason whose fact is missing here still reds, which is what
 * keeps this a measurement rather than a blanket.
 *
 * `page` and `path` joined on 2026-09-20 with `authRequired` and `pageNotFound`
 * (REVIEW-P F10 and F11). `holder` is deliberately ABSENT: RefusalNotice supplies it as a
 * default beside `{sizes}`, and leaving it out of this bag is what proves that default
 * is live.
 */
const EVERY_VAR = Object.freeze({
  size: 'city', max: 'Town', min: 'Hamlet', page: 'Account', path: '/this-page-does-not-exist',
  what: 'in a campaign',
});

describe('the refusal register reaches a reader', () => {
  test('every registered reason resolves to real words (no dotted key, no blank)', () => {
    expect(REFUSAL_REASON_IDS.length).toBeGreaterThanOrEqual(5);
    for (const reason of REFUSAL_REASON_IDS) {
      const copy = refusalCopy(reason, EVERY_VAR);
      expect(copy, `${reason} resolves to nothing`).not.toBeNull();
      expect(copy.rubric.length, `${reason} rubric is blank`).toBeGreaterThan(2);
      // The second pass, row 1031: the plain failed forge says its news in its heading and its one act here, exactly.
      if (reason === REFUSAL_REASONS.GENERATION_FAILED) expect(copy).toEqual({ rubric: 'Not forged', body: 'Try again.' });
      else expect(copy.body.length, `${reason} body is blank`).toBeGreaterThan(20);
      // A dotted key path is what `t()` renders when it cannot resolve.
      expect(/^[a-z]+(\.[a-zA-Z]+)+$/.test(copy.body), `${reason} body is a raw key`).toBe(false);
      // An un-substituted placeholder is loud on purpose in `t()`; it must not ship.
      // A miss here is a real absence of `{placeholder}` in a real body, never an empty string:
      // anchored: copy.body is proven present and longer than 20 characters three lines up.
      expect(copy.body, `${reason} body has an unfilled placeholder`).not.toMatch(/\{[a-z]+\}/i);
    }
  });

  test('every registered reason RENDERS as an announced notice', () => {
    for (const reason of REFUSAL_REASON_IDS) {
      const { unmount } = render(<RefusalNotice refusal={refusalOf(reason, EVERY_VAR)} />);
      const alert = screen.getByRole('alert');
      expect(alert.textContent, `${reason} rendered nothing`).toContain(refusalCopy(reason).rubric);
      unmount();
    }
  });

  test('an unknown reason renders NOTHING rather than a key or an empty alert', () => {
    const { container } = render(<RefusalNotice refusal={{ reason: 'notARegisteredReason' }} />);
    expect(container.textContent).toBe('');
    expect(screen.queryByRole('alert')).toBeNull();
  });

  test('no refusal at all renders nothing', () => {
    const { container } = render(<RefusalNotice refusal={null} />);
    expect(container.textContent).toBe('');
  });
});

describe('the lane records a reason for every gate it closes', () => {
  test('DAILY CAP: an anon at cap is refused, and the reason is recorded', async () => {
    incrementAnonFull();
    for (let i = 0; i < DEFAULT_DAILY_REROLL_CAP; i += 1) incrementAnonReroll();
    expect(anonAtCap(), 'the real counter did not reach its cap').toBe(true);

    const store = makeStore();
    const result = await runLane(store);
    expect(result).toBeNull();
    expect(store.state.lastRefusal).toEqual(refusalOf(REFUSAL_REASONS.DAILY_CAP));
    expect(engine.run, 'the engine ran despite the cap').not.toHaveBeenCalled();
  });

  // ⛔ A FREE-FORM ANONYMOUS FORGE NO LONGER MEETS EITHER BOUND: the lane clamps it to a
  // Town first (the owner, 2026-10-30). The bounds still judge any account that may
  // configure its forge and has a ceiling, so the two sentences are driven there.
  // RE-AIMED 2026-12-25 (SAMPLE WORDS I8): was driven by a sample's visit, which forges nothing any more.
  test('TIER: a size above the ceiling is refused BEFORE the engine, naming the size and what is reached without an account', async () => {
    const store = makeStore({ settType: 'city', maxTier: 'town' });
    store.state.canCustomizePreGeneration = () => true;
    const result = await runLane(store);
    expect(result).toBeNull();
    expect(store.state.lastRefusal.reason).toBe(REFUSAL_REASONS.TIER);
    expect(store.state.lastRefusal.vars).toMatchObject({ size: 'city', max: 'Town' });
    expect(engine.run).not.toHaveBeenCalled();
    // …and it renders as words a reader can act on.
    render(<RefusalNotice refusal={store.state.lastRefusal} />);
    const said = screen.getByRole('alert').textContent;
    expect(said).toContain('A city needs an account. Without one you can forge a town. Sign in with a free account to forge any size.');
  });

  test('TIER TOO SMALL: the FLOOR refusal says the opposite of the ceiling\'s', async () => {
    // ⛔ THE CEILING'S SENTENCE WAS FALSE ON THE ONE RUNG THE FLOOR EXISTS FOR
    // (§934.34): a thorpe is refused BELOW the range, and the reader was told it was
    // "past what this account forges; it reaches up to a Town".
    // No shipped account meets a floor any more: a free-form anonymous forge is clamped to
    // a Town. The branch
    // stays armed for any account given a floor, so it is driven by a store that may
    // configure its forge and has one.
    const store = makeStore({ settType: 'thorp' });
    store.state.canCustomizePreGeneration = () => true;
    const result = await runLane(store);
    expect(result).toBeNull();
    expect(store.state.lastRefusal.reason).toBe(REFUSAL_REASONS.TIER_TOO_SMALL);
    expect(store.state.lastRefusal.vars).toMatchObject({ size: 'thorpe', min: 'Hamlet' });
    expect(engine.run, 'the engine ran despite the floor').not.toHaveBeenCalled();

    render(<RefusalNotice refusal={store.state.lastRefusal} />);
    const said = screen.getByRole('alert').textContent;
    // RE-AIMED (the second pass, row 1034): the sentence letter for letter.
    expect(said).toContain('A thorpe needs an account. Without one you can forge a town. Sign in with a free account to forge any size.');
    // `said` is proven one line up to carry the floor's whole sentence, so it is
    // anchored: a real sentence, and the absence below is a real absence in it.
    expect(said, 'the floor refusal still speaks the ceiling\'s sentence').not.toContain('past what this account forges');
  });

  test('GENERATION FAILED: a throw is recorded before it propagates', async () => {
    engine.run = vi.fn(async () => { throw new Error('the engine fell over'); });
    const store = makeStore({ tier: 'free', maxTier: 'capital' });
    await runLane(store);
    expect(store.state.lastRefusal.reason).toBe(REFUSAL_REASONS.GENERATION_FAILED);
  });

  test('STALE BUILD: a chunk failure is told apart from an ordinary one', async () => {
    // "Try once more" is FALSE advice for a tab that outlived a deploy.
    engine.run = vi.fn(async () => {
      throw new Error('Failed to fetch dynamically imported module: /assets/engine-abc.js');
    });
    const store = makeStore({ tier: 'free', maxTier: 'capital' });
    await runLane(store);
    expect(store.state.lastRefusal.reason).toBe(REFUSAL_REASONS.STALE_BUILD);
    render(<RefusalNotice refusal={store.state.lastRefusal} />);
    expect(screen.getByRole('alert').textContent).toMatch(/reload/i);
  });

  test('ENGINE VERSION RETIRED: the service\'s typed refusal says its own error and the reload, not the generic failure', async () => {
    // ENGINE-3 unit 3: the remote transport rejects with `engine_version_retired`
    // (lib/engineRemote.js :: ENGINE_VERSION_RETIRED_CODE) when the service no longer serves
    // the engine this page pinned. "Try once more" is false advice there; reloading is the cure.
    const { ENGINE_VERSION_RETIRED_CODE } = await import('../../src/lib/engineRemote.js');
    engine.run = vi.fn(async () => {
      throw Object.assign(new Error('engine version retired'), { code: ENGINE_VERSION_RETIRED_CODE });
    });
    const store = makeStore({ tier: 'free', maxTier: 'capital' });
    await runLane(store);
    expect(store.state.lastRefusal.reason).toBe(REFUSAL_REASONS.ENGINE_VERSION_RETIRED);
    render(<RefusalNotice refusal={store.state.lastRefusal} />);
    const said = screen.getByRole('alert').textContent;
    expect(said).toContain('SettlementForge was updated. Reload the page.');
    // anchored: `said` is proven above to carry the retired sentence; the generic one must not ride with it.
    expect(said).not.toContain(t('errors.forgeStart'));
  });

  // remote-path R3 (D3 of the chair's flagged-path walk): a 429 and an unreachable service each
  // printed the generic "The forge stalled … Try once more", which is false advice for a limit.
  // Literal titles over one helper (not a loop of registrations), so the lighting census can read them.
  async function engineRefusalSaysItsOwnSentence(code, reason, key) {
    engine.run = vi.fn(async () => {
      throw Object.assign(new Error(code), { code });
    });
    const store = makeStore({ tier: 'free', maxTier: 'capital' });
    await runLane(store);
    expect(REFUSAL_REASONS[reason], `${reason} is registered`).toBeTypeOf('string');
    expect(store.state.lastRefusal.reason).toBe(REFUSAL_REASONS[reason]);
    render(<RefusalNotice refusal={store.state.lastRefusal} />);
    const said = screen.getByRole('alert').textContent;
    expect(t(key)).not.toBe(key);
    expect(said).toContain(t(key));
    // anchored: `said` carries the reason's own sentence; the generic one must not ride with it.
    expect(said).not.toContain(t('errors.forgeStart'));
  }
  test('engine_rate_limited: the service\'s typed refusal records its own reason and says its own sentence', () =>
    engineRefusalSaysItsOwnSentence('engine_rate_limited', 'ENGINE_RATE_LIMITED', 'refusals.engineRateLimited.body'));
  test('engine_signed_out_busy: the service\'s typed refusal records its own reason and says its own sentence', () =>
    engineRefusalSaysItsOwnSentence('engine_signed_out_busy', 'ENGINE_SIGNED_OUT_BUSY', 'refusals.engineSignedOutBusy.body'));
  test('engine_unavailable: the service\'s typed refusal records its own reason and says its own sentence', () =>
    engineRefusalSaysItsOwnSentence('engine_unavailable', 'ENGINE_UNAVAILABLE', 'refusals.engineUnavailable.body'));

  // remote-path FU-3 (the chair, 2026-11-10): engine_remote_unsupported printed the generic
  // "The forge stalled … Try once more", false advice for each of its causes. Its own reason, one
  // sentence naming what was asked for, built from the error's own `inputs` (and `scope`).
  async function unsupportedSaysWhatWasAskedFor(inputs, scope, phrase) {
    engine.run = vi.fn(async () => {
      throw Object.assign(new Error('unsupported'), { code: 'engine_remote_unsupported', inputs, scope });
    });
    const store = makeStore({ tier: 'premium', maxTier: 'capital' });
    await runLane(store);
    expect(store.state.lastRefusal?.reason).toBe(REFUSAL_REASONS.ENGINE_UNSUPPORTED);
    render(<RefusalNotice refusal={store.state.lastRefusal} />);
    const said = screen.getByRole('alert').textContent;
    expect(said).toContain(phrase);
    // PLAIN REST 1 (ruling a): the machinery's name and the reassurance left the sentence.
    // anchored: `said` carries the unsupported sentence (the toContain of `phrase` above), so the absence is read on it.
    expect(said).not.toMatch(/build|no settlement was made/i);
    // anchored: `said` carries the unsupported sentence; the generic stall must not ride with it.
    expect(said).not.toContain(t('errors.forgeStart'));
  }
  // The chair's two examples (2026-11-10), as PLAIN REST 1 words them (rulings a and i), and the third phrase on its own.
  test('engine_remote_unsupported inside a campaign: the chair\'s first example, verbatim', () =>
    unsupportedSaysWhatWasAskedFor(['contentEnvironment'], 'campaign',
      'A settlement cannot be forged in a campaign yet. Leave that out, then forge again.'));
  test('engine_remote_unsupported with a neighbour and homebrew: the chair\'s second example, verbatim, in order', () =>
    unsupportedSaysWhatWasAskedFor(['customContent', 'neighbour'], 'standalone',
      'A settlement cannot be forged with a neighbour and with your custom content yet. Leave that out, then forge again.'));
  test('engine_remote_unsupported with an account\'s own environment names the custom content switch', () =>
    unsupportedSaysWhatWasAskedFor(['contentEnvironment'], 'standalone',
      'A settlement cannot be forged with your custom content yet. Leave that out, then forge again.'));

  // remote-path R3, kept after FU-4 struck the clause from the sentence:
  // a failed forge or regenerate leaves the draft that was on the page exactly in place.
  async function failedForgeKeepsTheDraft(code) {
    engine.run = vi.fn(async () => {
      throw Object.assign(new Error(code), { code });
    });
    const store = makeStore({ tier: 'free', maxTier: 'capital' });
    const draft = { name: 'Kept', tier: 'town', population: 1200, _seed: 'kept-seed' };
    store.state.settlement = draft;
    store.state.auth = { tier: 'free', user: { id: 'u-kept' } };
    const before = JSON.stringify(draft);
    await runLane(store);
    expect(store.state.lastRefusal?.reason, 'the lane ran and refused').toBeTypeOf('string');
    expect(store.state.settlement).toBe(draft);
    expect(JSON.stringify(store.state.settlement)).toBe(before);
  }
  test('engine_unavailable: a failed forge over an existing draft leaves that draft in place', () =>
    failedForgeKeepsTheDraft('engine_unavailable'));
  test('engine_rate_limited: a failed forge over an existing draft leaves that draft in place', () =>
    failedForgeKeepsTheDraft('engine_rate_limited'));

  test('a fresh attempt clears the previous reason', async () => {
    const store = makeStore({ settType: 'city', maxTier: 'town' });
    store.state.canCustomizePreGeneration = () => true;
    await runLane(store);
    expect(store.state.lastRefusal).not.toBeNull();
    store.state.config.settType = 'town';
    await runLane(store);
    expect(store.state.lastRefusal, 'a stale accusation survived a successful run').toBeNull();
  });
});

// RE-AIMED 2026-12-25 (SAMPLE WORDS I8): was "a sample fork is a curated seed, not a free generation (ODQ §934.24(b))". A sample is not forged any more, so
// the lane's exemption for it is gone, and nothing a caller says opens the cap or the size.
describe('no word of a caller opens the anonymous allowance or a size', () => {
  const OLD_BAG = { intent: 'sampleFork', config: { settType: 'city', customName: 'Black Crag' }, forkPriorities: 'rolled' };
  test('UNDER AN EXHAUSTED CAP the old visit\'s options are refused, and the counter is as it was', async () => {
    incrementAnonFull();
    for (let i = 0; i < DEFAULT_DAILY_REROLL_CAP; i += 1) incrementAnonReroll();
    expect(anonAtCap()).toBe(true);
    const before = { full: getAnonFullCount(), reroll: getAnonRerollCount() };
    const store = makeStore();
    expect(await runLane(store, 'seed-x', OLD_BAG)).toBeNull();
    expect(store.state.lastRefusal.reason).toBe(REFUSAL_REASONS.DAILY_CAP);
    expect(engine.run).not.toHaveBeenCalled();
    expect({ full: getAnonFullCount(), reroll: getAnonRerollCount() }).toEqual(before);
  });

  test('THE TIER GATE judges the reader\'s own form, never a config handed in', async () => {
    const store = makeStore({ settType: 'city', maxTier: 'town' });
    store.state.canCustomizePreGeneration = () => true;
    expect(await runLane(store, 'seed-x', { intent: 'sampleFork', config: { settType: 'town' } })).toBeNull();
    expect(store.state.lastRefusal.reason).toBe(REFUSAL_REASONS.TIER);
  });

  test('A REAL GENERATION under the cap still refuses — and still says so', async () => {
    incrementAnonFull();
    for (let i = 0; i < DEFAULT_DAILY_REROLL_CAP; i += 1) incrementAnonReroll();
    const store = makeStore();
    const result = await runLane(store);            // no intent: an ordinary generation
    expect(result).toBeNull();
    expect(store.state.lastRefusal.reason).toBe(REFUSAL_REASONS.DAILY_CAP);
  });

  test('the exemption FAILS CLOSED: an unrecognised intent is still capped', async () => {
    incrementAnonFull();
    for (let i = 0; i < DEFAULT_DAILY_REROLL_CAP; i += 1) incrementAnonReroll();
    const store = makeStore();
    // A typo, or an options bag from an older build.
    const result = await runLane(store, 'seed-x', { intent: 'sample-fork' });
    expect(result, 'a mistyped intent bought an exemption').toBeNull();
    expect(store.state.lastRefusal.reason).toBe(REFUSAL_REASONS.DAILY_CAP);
  });

  test('an ORDINARY anonymous generation still SPENDS the allowance', async () => {
    // The other half of the exemption: it must not have un-capped everything.
    const store = makeStore();
    const forged = await runLane(store);
    expect(forged).not.toBeNull();
    expect(getAnonFullCount(), 'a real generation no longer spends the allowance').toBe(1);
  });
});
