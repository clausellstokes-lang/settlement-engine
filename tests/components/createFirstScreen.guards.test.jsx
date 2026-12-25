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
 *    configuration and its seed (the same for everybody, the owner, 2026-12-25; was salted by who forks), with the sample-fork intent and the surface
 *    it was pressed on; then, and only on a town made, it navigates to the generator. The same
 *    values on every mount that draws the cards (the list below).
 *
 * 3. THE OLD COMPONENT'S MARKUP. `generate/FoundingWorlds.jsx` is the landing's commons fallback
 *    (home/LandingBelowFold.jsx mounts it lazily) and must not move by a byte while the act moves
 *    out of it: its rendered markup, idle and with a refusal shown, is held in a file beside this
 *    test, recorded at the base.
 *    RE-RECORDED 2026-12-22 (RUN 2), old beside new token by token; only these moved: the plate's line on forking left, and each card's verb
 *    was "Forge your own <name>" (the plain rows of the Forge page, 21b4b8658d; rows 4 and 9); the notice of a refused size (row 1034) and
 *    its red edge; a word is never under 12 px, a button's never under 14 (the words' floor); the button wears the blot (BLOT EACH 1, B1).
 *    RE-RECORDED 2026-12-23 (the owner's order of that day: Cnocby, Mossgate and Black Crag forged again), old beside new token by token;
 *    four places moved in each file, words alone: Mossgate's line and its tags (two became three), Black Crag's line and its three tags.
 *    RE-RECORDED 2026-12-25, old beside new: each card's button alone, "Visit <name>" (the owner's word; was "Forge your own <name>").
 */
import { readFileSync } from 'node:fs';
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
import { CARD } from '../../src/components/theme.js';
import { resolveViewBackground, VIEW_GROUNDS } from '../../src/config/pageBackgrounds.js';
import { SAMPLE_SETTLEMENTS, forkConfigFor } from '../../src/data/sampleSettlements.js';
import { fixture } from '../../src/components/home/landingFixture.js';
import { migrateSettlementConfig } from '../../src/lib/settlementConfigMigration.js';
import { FORK_PRIORITIES_ROLLED, GENERATION_INTENT_SAMPLE_FORK } from '../../src/lib/generationIntent.js';
import { REFUSAL_REASONS, REFUSAL_SURFACES, refusalOf } from '../../src/lib/refusalReasons.js';

/** The mounts that draw the sample towns' cards and run their act. */
// Each mount with the word its button prints: "Visit <name>" on both (RE-AIMED 2026-12-25,
// the owner's word; was "Forge your own <name>").
const CARD_MOUNTS = [
  ['generate/FoundingWorlds.jsx (the landing\'s commons fallback)', FoundingWorlds, 'Visit'],
  ['generate/FoundingWorldsCards.jsx (Create\'s first screen)', FoundingWorldsCards, 'Visit'],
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
  // RE-AIMED (CURES AFTER 2, L14): CURES LOOK 3 unit (27), accepted for the ninth merge: a visitor's title is the one
  // gold button and the station and "Forge a town" left; its words (w3, w9): the note's "Sign in" is a link. Was: the
  // station "Town300–2,500" and "Forge a town" (the trailing "Sign in" of STRICT C, row R4, stays cut).
  test('a visitor: the title\'s one button, the note\'s "sign in", and the three "Open <name>" (five)', () => {
    S.state = state(VISITOR);
    const { container } = render(<GenerateWizard isMobile={false} onSignIn={() => {}} onNavigate={() => {}} />);
    expect(controlNames(container)).toEqual([
      'Forge a settlement',
      'sign in',
      ...SAMPLE_SETTLEMENTS.map((s) => `Visit ${s.name}`),
    ]);
  });

  test('a member: the six stations, "Forge a town", the one "Builder mode" and the three "Open <name>"', () => {
    S.state = state(MEMBER);
    const { container } = render(<GenerateWizard isMobile={false} onSignIn={() => {}} onNavigate={() => {}} />);
    const names = controlNames(container);
    expect(names).toHaveLength(11);
    expect(names.slice(0, 6).map((n) => n.replace(/[\d,–+]+$/, ''))).toEqual(['Thorpe', 'Hamlet', 'Village', 'Town', 'City', 'Metropolis']);
    expect(names.slice(6, 7)).toEqual(['Forge a town']);
    // The owner's word of 2026-12-09 (SITE-PAGE CREATE FIRST 6): the two modes are one control that opens the form
    // in Basic; the form's own switch chooses the mode (tests/components/createFirstOneControl.test.jsx).
    expect(names.slice(7, 8)).toEqual(['Builder mode']);
    expect(names.slice(8)).toEqual(SAMPLE_SETTLEMENTS.map((s) => `Visit ${s.name}`));
  });
});

describe.each(CARD_MOUNTS)('the act of "<verb> <name>" on %s', (_label, Cards, VERB) => {
  for (const who of [VISITOR, MEMBER]) {
    for (const sample of SAMPLE_SETTLEMENTS) {
      test(`${who.tier}: "${VERB} ${sample.name}" opens that sample's own settlement by its seed and settings, then navigates`, async () => {
        S.state = state(who);
        const onNavigate = vi.fn();
        const { getByRole } = render(<Cards onNavigate={onNavigate} />);
        fireEvent.click(getByRole('button', { name: `${VERB} ${sample.name}` }));
        await waitFor(() => expect(onNavigate).toHaveBeenCalledWith('generate'));
        expect(S.state.clearRefusal).toHaveBeenCalled();
        // RE-AIMED (MEND 2 (A)): OLD the configuration was a patch of the stored form; NEW the forge's own argument.
        expect(S.state.updateConfig).not.toHaveBeenCalled();
        // RE-AIMED 2026-12-25 (the owner, 2026-12-25: a sample is visited, the same one for everybody): was a seed salted by who presses.
        // Cnocby is the village of the home page: that page's seed, its recorded settings and its birth's own mode.
        const home = sample.name === fixture.town.name;
        const config = { ...(home ? fixture.forge.config : migrateSettlementConfig(forkConfigFor(sample))), _forkedFromSample: sample.id };
        expect(S.state.generateSettlement).toHaveBeenCalledTimes(1);
        expect(S.state.generateSettlement).toHaveBeenCalledWith(
          home ? fixture.seed : sample.config.seed,
          { intent: GENERATION_INTENT_SAMPLE_FORK, config, ...(home ? { forkPriorities: FORK_PRIORITIES_ROLLED } : {}), at: REFUSAL_SURFACES.FOUNDING_WORLDS },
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
    fireEvent.click(getByRole('button', { name: `${VERB} ${SAMPLE_SETTLEMENTS[0].name}` }));
    await waitFor(() => expect(S.state.generateSettlement).toHaveBeenCalledTimes(1));
    await new Promise((r) => setTimeout(r, 0));
    expect(onNavigate).not.toHaveBeenCalled();
  });

  test('a throw never navigates', async () => {
    S.state = state(VISITOR);
    S.state.generateSettlement = vi.fn(() => Promise.reject(new Error('engine')));
    const onNavigate = vi.fn();
    const { getByRole } = render(<Cards onNavigate={onNavigate} />);
    fireEvent.click(getByRole('button', { name: `${VERB} ${SAMPLE_SETTLEMENTS[0].name}` }));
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
 * 4. THE FIRST SCREEN ON THE PAPER (the owner's ruling of 2026-12-09 on the pictures, SITE-PAGE CREATE FIRST 4; it
 *    re-casts the surface clause of the seventeenth chair's ruling 5 for the first screen's mount alone). The first
 *    screen resolves to the wash (the outline `create`, the working width); it is ONE root of the grammar, and no
 *    element between that root and a word of the sample towns, the hero or the note of an interrupted save carries a
 *    background, a border or a shadow: no box, no sheet, no frame, no fill. A control's own face is excepted (a word
 *    inside a control is walked from the control's parent), and a border on one side alone is a rule, not a frame.
 *    What an element carries is read from its inline style and from every rule of the three sheets the screen
 *    brings (the grammar's, the cards', the note's) that matches it; jsdom applies no sheet, so the rules are read
 *    from their files. The browser's own reading of the built page is in the lane's STATE (BY EXECUTION).
 */
const SHEETS = ['src/styles/siteGrammar.css', 'src/styles/foundingWorldsCards.css', 'src/styles/interruptedSaveNote.css'];
const SIDES = ['top', 'right', 'bottom', 'left'];
const NONE = /^(none|transparent|0|0px|initial|unset)?$/;
function sheetRules() {
  const rules = [];
  for (const file of SHEETS) {
    const css = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const decls = m[2].split(';').map((d) => d.split(':')).filter((d) => d.length > 1)
        .map(([k, ...v]) => [k.trim(), v.join(':').trim()]);
      for (const selector of m[1].split(',').map((x) => x.trim()).filter(Boolean)) rules.push({ file, selector, decls });
    }
  }
  return rules;
}
/** What draws a box on `el`: a fill, a shadow, or a border on more than one side. */
function boxOf(el, rules) {
  const why = [];
  const sides = new Set();
  const st = el.style;
  if (!NONE.test(st.backgroundColor.trim())) why.push(`inline background-color ${st.backgroundColor}`);
  if (!NONE.test(st.backgroundImage.trim())) why.push(`inline background-image ${st.backgroundImage}`);
  if (!NONE.test(st.boxShadow.trim())) why.push(`inline box-shadow ${st.boxShadow}`);
  for (const side of SIDES) {
    const style = st.getPropertyValue(`border-${side}-style`).trim();
    const width = st.getPropertyValue(`border-${side}-width`).trim();
    if (style && style !== 'none' && style !== 'hidden' && !/^0(px)?$/.test(width)) sides.add(`inline ${side}`);
  }
  for (const r of rules) {
    let hit;
    try { hit = el.matches(r.selector); } catch { hit = false; } // a pseudo-element or a state jsdom cannot match
    if (!hit) continue;
    for (const [k, v] of r.decls) {
      if (/^background(-color|-image)?$/.test(k) && !NONE.test(v)) why.push(`${r.file} ${r.selector} { ${k}: ${v} }`);
      if (k === 'box-shadow' && !NONE.test(v)) why.push(`${r.file} ${r.selector} { ${k}: ${v} }`);
      if (/^border(-width|-style|-color)?$/.test(k) && !NONE.test(v)) SIDES.forEach((x) => sides.add(`${r.selector} ${x}`));
      const one = k.match(/^border-(top|right|bottom|left)$/);
      if (one && !NONE.test(v)) sides.add(`${r.selector} ${one[1]}`);
    }
  }
  const drawn = new Set([...sides].map((x) => x.split(' ').pop()));
  if (drawn.size > 1) why.push(`a frame (${[...sides].join(', ')})`);
  return why;
}
const CONTROL = 'button, a[href], input, select, textarea, [role="button"], [role="link"], [role="tab"], [role="radio"], [role="checkbox"], [role="switch"], [role="slider"]';
/** Every word under `root`, and each box between the root and a word (the root itself included). */
function boxesOverWords(root) {
  const rules = sheetRules();
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const visited = [];
  const boxes = [];
  while (walker.nextNode()) {
    const text = walker.currentNode.textContent.replace(/\s+/g, ' ').trim();
    if (!text) continue;
    visited.push(text);
    const parent = walker.currentNode.parentElement;
    const control = parent.closest(CONTROL);
    let el = control && root.contains(control) ? control.parentElement : parent;
    while (el) {
      for (const why of boxOf(el, rules)) boxes.push(`"${text}": <${el.tagName.toLowerCase()} class="${el.className}"> ${why}`);
      if (el === root) break;
      el = el.parentElement;
    }
  }
  return { visited, boxes };
}

describe('the first screen stands on the paper: one root of the grammar, and no box of its own under a word', () => {
  const KEY = 'sf_pending_save_draft';
  afterEach(() => { try { localStorage.removeItem(KEY); } catch { /* jsdom */ } });

  test('the first screen resolves to the wash: ground "wash", the outline "create", the width "working"', () => {
    const r = resolveViewBackground({ view: 'generate', wizardMode: null, settlement: null });
    expect(r.ground).toBe('wash');
    expect(r.washName).toBe('create');
    expect(r.width).toBe('working');
  });

  for (const who of [VISITOR, MEMBER]) {
    test(`${who.tier}: one root; no element between it and a word of the strip, the hero or the note carries a background, a border or a shadow`, () => {
      localStorage.setItem(KEY, JSON.stringify({ settlement: { name: 'Mossgate' }, name: 'Mossgate', tier: 'town', owner: 'u1', savedAt: Date.now() }));
      S.state = state(who);
      const { container } = render(<GenerateWizard isMobile={false} onSignIn={() => {}} onNavigate={() => {}} />);
      expect(container.children.length, 'the first screen is one child of main').toBe(1);
      const root = container.firstElementChild;
      expect(root.classList.contains('sg'), 'the one child is the grammar\'s root').toBe(true);
      expect(root.querySelectorAll('.sg').length, 'no second root inside the first').toBe(0);
      const strip = root.querySelector('section[aria-label="Sample settlements"]');
      expect(strip, 'the first screen draws the sample towns').toBeTruthy();
      expect(container.querySelector('[data-testid="founding-worlds-plate"]'), 'the old component is on the first screen').toBeNull();
      // the copy of an interrupted save is offered to the account it belongs to alone (2026-12-25; lib/pendingSaveDraft.js)
      expect(!!root.querySelector('[role="note"]'), 'the note of an interrupted save is drawn').toBe(who === MEMBER);
      const { visited, boxes } = boxesOverWords(root);
      // RE-AIMED (CURES AFTER 2, L14): a visitor's one forge is the title's button (unit (27)); a member's is "Forge a town".
      const must = [...(who === MEMBER ? ['A save was interrupted', 'Restore', 'Discard'] : []), who === MEMBER ? 'Forge a town' : 'Forge a settlement', 'Sample settlements',
        ...SAMPLE_SETTLEMENTS.flatMap((s) => [s.name, s.teaser, ...s.tags, `Visit ${s.name}`])];
      // "Set the details yourself." is no longer printed (the owner struck it, 2026-12-16; CURES LOOK B 1 unit (26)).
      if (who === MEMBER) must.push('Builder mode');
      for (const word of must) expect(visited, `the walk never reached "${word}"`).toContain(word);
      // anchored: the lines above prove the walk reached the strip, the hero and the note.
      expect(boxes, 'a box of the page\'s own stands between the paper and a word').toEqual([]);
    });
  }
});

/**
 * 4a. THE CARDS' OWN MOUNT (the seventeenth chair's ruling 5; SITE-PAGE CREATE FIRST, unit D). Mounted on its own
 *    (any page but Create's first screen), the strip keeps its root, its sheet on the house CARD surface and its
 *    cards; with a refusal raised the notice is drawn inside the strip, on that paper. (Its two arms for the first
 *    screen's mount are re-cast above, by the owner's ruling of 2026-12-09.)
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
    // the main action's ink by its token (CURES LOOK B 1, unit (18)); the token resolves to the gold on the paper
    .filter((b) => b.style.getPropertyValue('--blot-ink').trim() === 'var(--oc-btn-blotgold)')
    .map((b) => b.textContent.replace(/\s+/g, ' ').trim());
  afterEach(() => { try { localStorage.removeItem(KEY); } catch { /* jsdom */ } });

  for (const who of [VISITOR, MEMBER]) {
    // RE-AIMED (CURES AFTER 2, L14): a visitor's one gold action is the title's button (CURES LOOK 3 unit (27)).
    const forge = who === MEMBER ? 'Forge a town' : 'Forge a settlement';
    test(`${who.tier}: "${forge}" is the one gold action, and the note's "Restore" is plain`, () => {
      localStorage.setItem(KEY, JSON.stringify({ settlement: { name: 'Mossgate' }, name: 'Mossgate', tier: 'town', owner: 'u1', savedAt: Date.now() }));
      S.state = state(who);
      const { container, getByRole } = render(<GenerateWizard isMobile={false} onSignIn={() => {}} onNavigate={() => {}} />);
      const note = container.querySelector('[role="note"]');
      // offered to the account it belongs to alone since 2026-12-25 (lib/pendingSaveDraft.js); a visitor's one gold action stands as it did
      if (who === VISITOR) { expect(note).toBeNull(); expect(gold(container)).toEqual([forge]); return; }
      expect(note, 'the note of an interrupted save is drawn').toBeTruthy();
      expect(note.textContent.replace(/\s+/g, ' ')).toContain('A save was interrupted');
      expect(note.textContent.replace(/\s+/g, ' ')).toContain('Your unsaved town “Mossgate” is still here.');
      // On the first screen's paper the note has no surface of its own (the owner's ruling of 2026-12-09).
      expect(note.style.backgroundColor, 'the note has no surface of its own on the paper').toBe('');
      const restore = getByRole('button', { name: 'Restore' });
      expect(restore.style.minHeight).toBe('44px');
      expect(restore.style.fontWeight).toBe('800');
      expect(getByRole('button', { name: 'Discard' }).style.fontWeight).not.toBe('800');
      expect(gold(container)).toEqual([forge]);
    });
  }
});

/**
 * 6. THE FIRST SCREEN IS ON THE WASH BY ITS OWN LINE (the owner's ruling of 2026-12-09, SITE-PAGE CREATE FIRST 4; it
 *    replaces the chair's of 2026-12-08 22:24 UTC, "listed nowhere"). A page of the view not named in
 *    `VIEW_GROUNDS.generate.pages` keeps today's painting (held on a table that lists the two forms alone), so the
 *    first screen stands on the wash only by its own line, `first`, which the product's table carries.
 */
describe('the first screen stands on the wash by its own line in the ground\'s table', () => {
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
  // RE-AIMED (CURES AFTER 2, L14): a made settlement left today's ground for the dossier's own wash (the owner's word of
  // 2026-12-14; T-30 point 3 (a)), so the table lists `settlement` on the dossier's row. Was: `settlement` not listed.
  test('the product\'s own table lists `first` by its pages, on the outline `create` at the working width, and `settlement` on the dossier\'s', () => {
    expect(VIEW_GROUNDS.generate?.pages, 'the view is listed by its pages, never whole').toBeTruthy();
    expect(VIEW_GROUNDS.generate.pages.first).toEqual({ wash: 'create', width: 'working' });
    expect(VIEW_GROUNDS.generate.pages.settlement).toEqual({ wash: 'dossier', width: 'dossier' });
  });
});
