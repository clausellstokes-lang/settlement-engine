/** @vitest-environment jsdom */
/**
 * createFirstScreen.guards.test.jsx: THE GUARDS OF CREATE'S FIRST SCREEN (SITE-PAGE CREATE FIRST,
 * the seventeenth chair's rulings 1 and 4; written before the hook, the cards and the cuts).
 *
 * 1. THE CENSUS, BY NAME. Every control the first screen draws (the render of GenerateWizard with
 *    no mode chosen and no town made: the hero, the mode picker and the sample towns), named as a
 *    reader of the page hears it. The shell's own controls (the header, the footer, the two floating
 *    scroll buttons) are outside this render and are not counted. A visitor and a member each.
 *
 * 2. THE ACT. A press of each "Visit <name>" hands the fork that sample's identity, its
 *    configuration and its seed (salted by who forks), with the sample-fork intent and the surface
 *    it was pressed on; then, and only on a town made, it navigates to the generator. The same
 *    values on every mount that draws the cards (the list below).
 *
 * 3. THE OLD COMPONENT'S MARKUP. `generate/FoundingWorlds.jsx` is the landing's commons fallback
 *    (home/LandingBelowFold.jsx mounts it lazily) and must not move by a byte while the act moves
 *    out of it: its rendered markup, idle and with a refusal shown, is held in a file beside this
 *    test, recorded at the base.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';

vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false, getIsMobile: () => false }));
vi.mock('../../src/lib/analytics.js', () => ({
  track: vi.fn(), Funnel: new Proxy({}, { get: () => () => {} }), EVENTS: new Proxy({}, { get: (_t, k) => String(k) }),
}));

const S = vi.hoisted(() => ({ state: null }));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(S.state);
  useStore.getState = () => S.state;
  useStore.setState = () => {};
  useStore.subscribe = () => () => {};
  return { useStore };
});

import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import GenerateWizard from '../../src/components/GenerateWizard.jsx';
import FoundingWorlds from '../../src/components/generate/FoundingWorlds.jsx';
import FoundingWorldsCards from '../../src/components/generate/FoundingWorldsCards.jsx';
import { CARD, GOLD } from '../../src/components/theme.js';
import { resolveViewBackground, VIEW_GROUNDS } from '../../src/config/pageBackgrounds.js';
import { SAMPLE_SETTLEMENTS, forkConfigFor, forkSeedFor } from '../../src/data/sampleSettlements.js';
import { forkIdentity } from '../../src/lib/anonForkSalt.js';
import { migrateSettlementConfig } from '../../src/lib/settlementConfigMigration.js';
import { GENERATION_INTENT_SAMPLE_FORK } from '../../src/lib/generationIntent.js';
import { REFUSAL_REASONS, REFUSAL_SURFACES, refusalOf } from '../../src/lib/refusalReasons.js';

/** The mounts that draw the sample towns' cards and run their act. */
const CARD_MOUNTS = [
  ['generate/FoundingWorlds.jsx (the landing\'s commons fallback)', FoundingWorlds],
  ['generate/FoundingWorldsCards.jsx (Create\'s first screen)', FoundingWorldsCards],
];

function state({ tier, user }) {
  return {
    config: { ...DEFAULT_CONFIG },
    updateConfig: vi.fn(),
    settlement: null,
    wizardMode: null,
    setWizardMode: vi.fn(),
    setWizardStep: vi.fn(),
    setSelectedSettlementId: vi.fn(),
    auth: { tier, role: 'user', user, displayName: user ? 'Wanderer' : undefined },
    canSave: () => tier !== 'anon',
    canUseCustomContent: () => tier !== 'anon',
    getCustomContentCount: () => 0,
    canCustomizePreGeneration: () => tier !== 'anon',
    isTierAllowed: () => true,
    lastSeed: null,
    lastRefusal: null,
    clearRefusal: vi.fn(),
    generateSettlement: vi.fn(() => Promise.resolve({ name: 'x', tier: 'town' })),
    setRandomSliderMode: vi.fn(),
    setCustomSlidersExplicit: vi.fn(),
    randomSliderMode: false,
    customSlidersExplicit: false,
    campaigns: [],
    customContent: {},
    institutionToggles: {},
    categoryToggles: {},
    goodsToggles: {},
    servicesToggles: {},
    resetAllToggles: vi.fn(),
    clearLoadedFromSave: vi.fn(),
    clearNeighbour: vi.fn(),
    clearSettlement: vi.fn(),
    pipelineRevealActive: false,
    dismissPipelineReveal: vi.fn(),
  };
}
const VISITOR = { tier: 'anon', user: null };
const MEMBER = { tier: 'free', user: { id: 'u1' } };

/** Every control a reader can operate, in document order, by its accessible name (text or label). */
function controlNames(root) {
  const sel = 'button, a[href], input, select, textarea, [role="button"], [role="link"], [role="tab"], [role="radio"], [role="checkbox"], [role="switch"], [role="slider"]';
  return [...root.querySelectorAll(sel)]
    .filter((el) => !el.closest('[hidden], [aria-hidden="true"]'))
    .map((el) => (el.getAttribute('aria-label') || el.textContent || el.value || '').replace(/\s+/g, ' ').trim());
}

afterEach(() => { cleanup(); vi.clearAllMocks(); });

describe('the census of the first screen\'s controls, by name', () => {
  test('a visitor: the hero\'s station and its action, and the three "Visit <name>" (five: the trailing "Sign in" is cut)', () => {
    S.state = state(VISITOR);
    const { container } = render(<GenerateWizard isMobile={false} onSignIn={() => {}} onNavigate={() => {}} />);
    expect(controlNames(container)).toEqual([
      'Town300–2,500',
      'Forge a town',
      ...SAMPLE_SETTLEMENTS.map((s) => `Visit ${s.name}`),
    ]);
  });

  test('a member: the six stations, "Forge a town", the two modes and the three "Visit <name>"', () => {
    S.state = state(MEMBER);
    const { container } = render(<GenerateWizard isMobile={false} onSignIn={() => {}} onNavigate={() => {}} />);
    const names = controlNames(container);
    expect(names).toHaveLength(12);
    expect(names.slice(0, 6).map((n) => n.replace(/[\d,–+]+$/, ''))).toEqual(['Thorpe', 'Hamlet', 'Village', 'Town', 'City', 'Metropolis']);
    expect(names.slice(6, 7)).toEqual(['Forge a town']);
    expect(names.slice(7, 9).map((n) => n.split(/(?<=[a-z])(?=[A-Z])/)[0])).toEqual(['Basic', 'Advanced']);
    expect(names.slice(9)).toEqual(SAMPLE_SETTLEMENTS.map((s) => `Visit ${s.name}`));
  });
});

describe.each(CARD_MOUNTS)('the act of "Visit <name>" on %s', (_label, Cards) => {
  for (const who of [VISITOR, MEMBER]) {
    for (const sample of SAMPLE_SETTLEMENTS) {
      test(`${who.tier}: "Visit ${sample.name}" forks that sample's identity, configuration and seed, then navigates`, async () => {
        S.state = state(who);
        const onNavigate = vi.fn();
        const { getByRole } = render(<Cards onNavigate={onNavigate} />);
        fireEvent.click(getByRole('button', { name: `Visit ${sample.name}` }));
        await waitFor(() => expect(onNavigate).toHaveBeenCalledWith('generate'));
        expect(S.state.clearRefusal).toHaveBeenCalled();
        expect(S.state.updateConfig).toHaveBeenCalledTimes(1);
        expect(S.state.updateConfig).toHaveBeenCalledWith({
          ...migrateSettlementConfig(forkConfigFor(sample)),
          _forkedFromSample: sample.id,
        });
        expect(S.state.generateSettlement).toHaveBeenCalledTimes(1);
        expect(S.state.generateSettlement).toHaveBeenCalledWith(
          forkSeedFor(sample, forkIdentity(who.user?.id)),
          { intent: GENERATION_INTENT_SAMPLE_FORK, at: REFUSAL_SURFACES.FOUNDING_WORLDS },
        );
        expect(onNavigate).toHaveBeenCalledTimes(1);
      });
    }
  }

  test('a refusal (no town made) never navigates', async () => {
    S.state = state(VISITOR);
    S.state.generateSettlement = vi.fn(() => Promise.resolve(null));
    const onNavigate = vi.fn();
    const { getByRole } = render(<Cards onNavigate={onNavigate} />);
    fireEvent.click(getByRole('button', { name: `Visit ${SAMPLE_SETTLEMENTS[0].name}` }));
    await waitFor(() => expect(S.state.generateSettlement).toHaveBeenCalledTimes(1));
    await new Promise((r) => setTimeout(r, 0));
    expect(onNavigate).not.toHaveBeenCalled();
  });

  test('a throw never navigates', async () => {
    S.state = state(VISITOR);
    S.state.generateSettlement = vi.fn(() => Promise.reject(new Error('engine')));
    const onNavigate = vi.fn();
    const { getByRole } = render(<Cards onNavigate={onNavigate} />);
    fireEvent.click(getByRole('button', { name: `Visit ${SAMPLE_SETTLEMENTS[0].name}` }));
    await waitFor(() => expect(S.state.generateSettlement).toHaveBeenCalledTimes(1));
    await new Promise((r) => setTimeout(r, 0));
    expect(onNavigate).not.toHaveBeenCalled();
  });
});

describe('the old component\'s markup (the landing\'s commons fallback) does not move', () => {
  test('idle', async () => {
    S.state = state(VISITOR);
    const { container } = render(<FoundingWorlds onNavigate={() => {}} />);
    await expect(container.innerHTML).toMatchFileSnapshot('./__fixtures__/foundingWorlds.idle.html');
  });

  test('with a refusal raised on this surface', async () => {
    S.state = state(VISITOR);
    S.state.lastRefusal = refusalOf(REFUSAL_REASONS.TIER, { size: 'City', max: 'Town' });
    const { container } = render(<FoundingWorlds onNavigate={() => {}} />);
    expect(container.querySelector('[role="alert"]'), 'the refusal is drawn in this state').toBeTruthy();
    await expect(container.innerHTML).toMatchFileSnapshot('./__fixtures__/foundingWorlds.refused.html');
  });
});

/**
 * 4. THE CARDS ON PAPER THAT IS OPAQUE (the seventeenth chair's ruling 5; SITE-PAGE CREATE FIRST, unit D). The
 *    first screen is a full painting, so every word the new cards print (the heading, the lead, each card's
 *    name, kind, teaser, tags and action) has an ancestor inside the strip that carries the house CARD surface
 *    inline, and the strip is the one GenerateWizard mounts on the first screen. The same walk as
 *    createHeadersOnPlates.test.jsx's (that file renders the old component and stays as it is).
 */
describe('the new cards stand on an opaque house surface, never bare on the painting', () => {
  function bareTexts(root) {
    const probe = document.createElement('div');
    probe.style.backgroundColor = CARD;
    const surface = probe.style.backgroundColor;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const visited = [];
    const bare = [];
    while (walker.nextNode()) {
      const text = walker.currentNode.textContent.replace(/\s+/g, ' ').trim();
      if (!text) continue;
      visited.push(text);
      let el = walker.currentNode.parentElement;
      let onPaper = false;
      while (el && el !== root.parentElement) {
        if (el.style.backgroundColor === surface) { onPaper = true; break; }
        el = el.parentElement;
      }
      if (!onPaper) bare.push(text);
    }
    return { visited, bare };
  }

  for (const who of [VISITOR, MEMBER]) {
    test(`${who.tier}: the strip on the first screen is the new cards, and every word of it is on the paper`, () => {
      S.state = state(who);
      const { container } = render(<GenerateWizard isMobile={false} onSignIn={() => {}} onNavigate={() => {}} />);
      const strip = container.querySelector('section[aria-label="Founding worlds"]');
      expect(strip, 'the first screen draws the sample towns').toBeTruthy();
      expect(strip.classList.contains('sg'), 'the strip is the grammar\'s cards, not the old component').toBe(true);
      expect(container.querySelector('[data-testid="founding-worlds-plate"]'), 'the old component is on the first screen').toBeNull();
      const { visited, bare } = bareTexts(strip);
      for (const must of ['Founding Worlds', ...SAMPLE_SETTLEMENTS.flatMap((s) => [s.name, s.teaser, ...s.tags, `Visit ${s.name}`])]) {
        expect(visited, `the walk never reached "${must}"`).toContain(must);
      }
      expect(visited.some((t) => t.startsWith('Fork one of these curated settlements'))).toBe(true);
      // anchored: the lines above prove the walk reached every word this rule is about.
      expect(bare, 'text stands bare on the painting').toEqual([]);
    });
  }

  test('with a refusal raised: the notice is drawn inside the strip, on the paper', () => {
    S.state = state(VISITOR);
    S.state.lastRefusal = refusalOf(REFUSAL_REASONS.TIER, { size: 'City', max: 'Town' });
    const { container } = render(<FoundingWorldsCards onNavigate={() => {}} />);
    const alert = container.querySelector('[role="alert"]');
    expect(alert, 'the refusal is drawn in this state').toBeTruthy();
    const { bare } = bareTexts(container.firstElementChild);
    expect(bare, 'text stands bare on the painting').toEqual([]);
  });
});

/**
 * 5. ONE GOLD ACTION, AND THE NOTE OF AN INTERRUPTED SAVE (the sixteenth chair's ruling 1 on Create; the seventeenth
 *    chair's answer (ii); SITE-PAGE CREATE FIRST, unit E). On the first screen the one gold action is "Forge a town";
 *    with a save interrupted, the note shows its words on the house paper, "Restore" in the plain face at 44 px and
 *    told by ink and weight, and "Discard" beside it. The note's place on the first screen at 1440 and at 390 is
 *    measured in a browser (STATE, the pictures); jsdom holds what it can hold: the faces, the words and the surface.
 */
describe('one gold action on the first screen, with and without the note of an interrupted save', () => {
  const KEY = 'sf_pending_save_draft';
  const gold = (root) => [...root.querySelectorAll('button.sf-btn')]
    .filter((b) => b.style.getPropertyValue('--sf-btn-bg').trim() === String(GOLD))
    .map((b) => b.textContent.replace(/\s+/g, ' ').trim());
  afterEach(() => { try { localStorage.removeItem(KEY); } catch { /* jsdom */ } });

  for (const who of [VISITOR, MEMBER]) {
    test(`${who.tier}: "Forge a town" is the one gold action, and the note's "Restore" is plain`, () => {
      localStorage.setItem(KEY, JSON.stringify({ settlement: { name: 'Mossgate' }, name: 'Mossgate', tier: 'town', savedAt: Date.now() }));
      S.state = state(who);
      const { container, getByRole } = render(<GenerateWizard isMobile={false} onSignIn={() => {}} onNavigate={() => {}} />);
      const note = container.querySelector('[role="note"]');
      expect(note, 'the note of an interrupted save is drawn').toBeTruthy();
      expect(note.textContent.replace(/\s+/g, ' ')).toContain('A save was interrupted');
      expect(note.textContent.replace(/\s+/g, ' ')).toContain('Your unsaved town "Mossgate" is still here.');
      const probe = document.createElement('div');
      probe.style.backgroundColor = CARD;
      expect(note.style.backgroundColor, 'the note stands on the house paper').toBe(probe.style.backgroundColor);
      const restore = getByRole('button', { name: 'Restore' });
      expect(restore.style.minHeight).toBe('44px');
      expect(restore.style.fontWeight).toBe('800');
      expect(getByRole('button', { name: 'Discard' }).style.fontWeight).not.toBe('800');
      expect(gold(container)).toEqual(['Forge a town']);
    });
  }
});

/**
 * 6. THE FIRST SCREEN IS LISTED NOWHERE ON THE GROUND (the chair, 2026-12-08 22:24 UTC). When the forms lane lists
 *    `basic` and `advanced` in `VIEW_GROUNDS.generate.pages`, the first screen keeps today's painting by being
 *    absent from that table. Held on such a table, so it holds after the two lanes meet.
 */
describe('the first screen keeps today\'s painting when the forms are listed on the ground', () => {
  const FORMS = Object.freeze({
    generate: Object.freeze({ pages: Object.freeze({
      basic: Object.freeze({ wash: 'create', width: 'working' }),
      advanced: Object.freeze({ wash: 'create', width: 'working' }),
    }) }),
  });
  test('no mode and no settlement: ground "today", no wash; a form on the same table: the wash (the control)', () => {
    const first = resolveViewBackground({ view: 'generate', wizardMode: null, settlement: null }, FORMS);
    expect(first.ground).toBe('today');
    expect(first.washName).toBeNull();
    const basic = resolveViewBackground({ view: 'generate', wizardMode: 'basic', settlement: null }, FORMS);
    expect(basic.ground).toBe('wash');
  });
  test('the product\'s own table lists no `first`', () => {
    expect(Object.hasOwn(VIEW_GROUNDS.generate?.pages || {}, 'first')).toBe(false);
    expect(VIEW_GROUNDS.generate?.pages ? true : !VIEW_GROUNDS.generate).toBe(true);
  });
});
