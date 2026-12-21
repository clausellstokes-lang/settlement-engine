/** @vitest-environment jsdom */
/**
 * createFirstOneControl.test.jsx: THE FIRST SCREEN'S ONE CONTROL (SITE-PAGE CREATE FIRST 6; the owner's word of
 * 2026-12-09: "we are replacing the two options of basic and advance to one option since we now have a toggle option
 * on the actual page").
 *
 * (i)   A member's first screen holds exactly one control in the place of the old mode picker, "Designer mode", and
 *       no button named "Basic" or "Advanced" (and no word of the screen names either; the owner's words, 2026-12-09). A visitor's first screen holds none (who sees it is as before).
 * (ii)  Pressing it makes exactly what the old "Basic" button made: the same store, the same form (its switch on
 *       Basic), and for one fixed set of choices the same request to the engine, free and paid.
 * (iii) From that form, the switch's "Advanced" makes exactly what the old first screen's "Advanced" made.
 *
 * THE STORE IS REAL where it matters: `setWizardMode` and `setWizardStep` are the config slice's own, the gate's
 * answers come from a live `createAuthSlice`, and the request is the one `generateSettlementAction` hands the engine
 * (the engine is stubbed at its transport seam, as in tests/ui/anonPreGenLocked.test.jsx). Every other key is the
 * first-screen guards' static shape.
 *
 * THE BASE'S OWN RUN (the proof of "exactly"): with CF6_BASE=1 the arms take the base's path instead (the first
 * screen's "Basic" for (ii); its "Advanced" for (iii)) and hold the SAME expectations; with CF6_DUMP=<file> each arm
 * writes what it observed (the store's data, the form's controls, the request) so the base's file and the tip's
 * are compared whole.
 */
import { appendFileSync } from 'node:fs';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';

vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false, getIsMobile: () => false }));
vi.mock('../../src/lib/analytics.js', () => ({
  track: vi.fn(), Funnel: new Proxy({}, { get: () => () => {} }), EVENTS: new Proxy({}, { get: (_t, k) => String(k) }),
}));
const engine = vi.hoisted(() => ({ lastRequest: null }));
vi.mock('../../src/lib/generationClient.js', () => ({
  runGeneration: async (request) => {
    engine.lastRequest = request;
    throw new Error('stopped at the engine: the request is what is under test');
  },
}));
const S = vi.hoisted(() => ({ api: null }));
vi.mock('../../src/store/index.js', async () => {
  // The render follows the store's state object (stable until a write), and the selector runs on each render: a
  // selector that builds a fresh value (as several of the product's do) cannot loop the render.
  const { useSyncExternalStore } = await import('react');
  const useStore = (selector) => {
    useSyncExternalStore(S.api.subscribe, () => S.api.getState());
    return selector(S.api.getState());
  };
  useStore.getState = () => S.api.getState();
  useStore.setState = (...a) => S.api.setState(...a);
  useStore.subscribe = (...a) => S.api.subscribe(...a);
  return { useStore };
});

import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { DEFAULT_CONFIG, createConfigSlice } from '../../src/store/configSlice.js';
import { createAuthSlice } from '../../src/store/authSlice.js';
import { generateSettlementAction } from '../../src/store/settlementGenerateAction.js';
import { REFUSAL_SURFACES } from '../../src/lib/refusalReasons.js';
import GenerateWizard from '../../src/components/GenerateWizard.jsx';
import Button from '../../src/components/primitives/Button.jsx';

const BASE = process.env.CF6_BASE === '1';
const DUMP = process.env.CF6_DUMP || '';
const CHOICES = { ...DEFAULT_CONFIG, settType: 'village', customName: 'Fixedham' };
const TIERS = [['free', 'a free member'], ['premium', 'a paid member']];

function makeStore(tier) {
  const gate = create(immer((...a) => ({ ...createAuthSlice(...a) })));
  gate.setState((s) => { s.auth.tier = tier; });
  const ask = (name) => (...args) => gate.getState()[name](...args);
  const noop = () => {};
  return create(immer((set, get) => {
    const cfg = createConfigSlice(set, get);
    return {
      config: { ...CHOICES },
      updateConfig: noop,
      wizardMode: null,
      wizardStep: 0,
      setWizardMode: cfg.setWizardMode,
      setWizardStep: cfg.setWizardStep,
      setSelectedSettlementId: noop,
      settlement: null,
      auth: { tier, role: 'user', user: { id: 'u1' }, displayName: 'Wanderer' },
      canSave: () => true,
      canUseCustomContent: () => tier === 'premium',
      getCustomContentCount: () => 0,
      canCustomizePreGeneration: ask('canCustomizePreGeneration'),
      isTierAllowed: ask('isTierAllowed'),
      isTierBelowFloor: ask('isTierBelowFloor'),
      minAllowedTier: ask('minAllowedTier'),
      maxAllowedTier: ask('maxAllowedTier'),
      lastSeed: null,
      lastRefusal: null,
      clearRefusal: noop,
      generateSettlement: (seed, options) => generateSettlementAction(set, get, seed, options),
      setRandomSliderMode: noop,
      setCustomSlidersExplicit: noop,
      randomSliderMode: false,
      customSlidersExplicit: false,
      campaigns: [],
      customContent: {},
      institutionToggles: {},
      categoryToggles: {},
      goodsToggles: {},
      servicesToggles: {},
      importedNeighbour: null,
      locks: null,
      activeSaveId: null,
      resetAllToggles: noop,
      clearLoadedFromSave: noop,
      clearNeighbour: noop,
      clearSettlement: noop,
      pipelineRevealActive: false,
      dismissPipelineReveal: noop,
    };
  }));
}

/** The store's data (every key that is not a function), as plain JSON. */
const data = (st) => JSON.parse(JSON.stringify(Object.fromEntries(Object.entries(st).filter(([, v]) => typeof v !== 'function'))));

/** Every control a reader can operate, in document order, by its accessible name (the guards' own reading). */
function controlNames(root) {
  const sel = 'button, a[href], input, select, textarea, [role="button"], [role="link"], [role="tab"], [role="radio"], [role="checkbox"], [role="switch"], [role="slider"]';
  return [...root.querySelectorAll(sel)]
    .filter((el) => !el.closest('[hidden], [aria-hidden="true"]'))
    .map((el) => (el.getAttribute('aria-label') || el.textContent || el.value || '').replace(/\s+/g, ' ').trim());
}

/** The form as a reader meets it: its controls, the switch's chosen mode, the intro's words, the panel's sections. */
/** The form's mode switch: the group the visible words "Designer mode" name (generate/ChangeModeBar.jsx, SITE-PAGE CREATE I). */
function modeSwitch(container) {
  return [...container.querySelectorAll('[role="group"][aria-labelledby]')]
    .find((g) => container.querySelector(`[id="${g.getAttribute('aria-labelledby')}"]`)?.textContent.trim() === 'Designer mode') ?? null;
}

function form(container) {
  const sw = modeSwitch(container);
  return {
    panel: !!container.querySelector('[data-testid="layered-configuration-panel"]'),
    switchChosen: sw ? [...sw.querySelectorAll('[aria-pressed="true"]')].map((b) => b.textContent.trim()) : null,
    intro: container.querySelector('[data-testid="create-intro-plate"]')?.textContent.replace(/\s+/g, ' ').trim() ?? null,
    controls: controlNames(container),
  };
}

const button = (container, name) => [...container.querySelectorAll('button')]
  .find((b) => (b.getAttribute('aria-label') || b.textContent).replace(/\s+/g, ' ').trim() === name);

/** The request the generation action hands the engine for the store as it stands (the press's own act). */
async function request() {
  engine.lastRequest = null;
  window.localStorage.clear();
  try { await S.api.getState().generateSettlement(undefined, { at: REFUSAL_SURFACES.GENERATE_WIZARD }); } catch { /* the stub stops it */ }
  const r = engine.lastRequest && JSON.parse(JSON.stringify(engine.lastRequest));
  if (r) { delete r.requestId; delete r.payload.seed; }
  return r;
}

function dump(label, value) {
  if (DUMP) appendFileSync(DUMP, `${label}\n${JSON.stringify(value, null, 1)}\n`);
}

afterEach(() => { cleanup(); });

describe('(i) a member\'s first screen holds one control in the old picker\'s place', () => {
  for (const [tier, who] of TIERS) {
    test(`${who}: "Designer mode" stands alone between "Forge a town" and the sample towns; no "Basic", no "Advanced"`, () => {
      S.api = makeStore(tier);
      const { container } = render(<GenerateWizard isMobile={false} onSignIn={() => {}} onNavigate={() => {}} />);
      const names = controlNames(container);
      const forge = names.indexOf('Forge a town');
      const firstVisit = names.findIndex((n) => n.startsWith('Forge your own '));
      expect(forge, 'the hero\'s action is drawn').toBeGreaterThan(-1);
      expect(firstVisit, 'the sample towns are drawn').toBeGreaterThan(forge);
      expect(names.slice(forge + 1, firstVisit)).toEqual(['Designer mode']);
      // THE SAME LEVEL (the owner's order of 2026-12-16, CURES LOOK B 1 unit (26)): the two stand on one row, side by
      // side, with no rule drawn between them.
      const forgeBtn = button(container, 'Forge a town');
      const row = forgeBtn.parentElement;
      expect(button(container, 'Designer mode').parentElement, 'the two buttons share one row').toBe(row);
      expect(row.style.display, 'the row is a row').toBe('flex');
      expect(container.querySelector('section[aria-label="Forge a settlement"] hr'), 'no rule between them').toBeNull();
      for (const old of ['Basic', 'Advanced']) {
        expect([...container.querySelectorAll('button')].some((b) => (b.getAttribute('aria-label') || b.textContent).trim().startsWith(old)), `a button named "${old}"`).toBe(false);
      }
      const ctl = button(container, 'Designer mode');
      expect(ctl.classList.contains('sf-btn'), 'the product\'s Button').toBe(true);
      const plain = render(<Button variant="secondary">x</Button>).container.querySelector('button');
      expect(ctl.style.getPropertyValue('--sf-btn-bg').trim(), 'the plain face, not the gold')
        .toBe(plain.style.getPropertyValue('--sf-btn-bg').trim());
      const gold = [...container.querySelectorAll('button.sf-btn')]
        // the main action's ink by its token (CURES LOOK B 1, unit (18))
      .filter((b) => b.style.getPropertyValue('--sf-btn-bg').trim() === 'var(--oc-btn-blotgold)').map((b) => b.textContent.trim());
      expect(gold, 'the screen\'s one gold action stays the forge').toEqual(['Forge a town']);
      expect(ctl.hasAttribute('aria-pressed'), 'one act, not a choice between two').toBe(false);
      // The line the owner struck (2026-12-16): "Set the details yourself." is no longer printed.
      // anchored: the screen's one gold action is asserted above on this same render (the screen was read)
      expect(container.textContent).not.toContain('Set the details yourself.');
      // The owner's words (2026-12-09): nothing on the first screen speaks of Basic or Advanced any more.
      // anchored: the same text is asserted above to hold the line and the forge (the screen was read)
      expect(container.textContent, 'the first screen speaks of a mode').not.toMatch(/\bBasic\b|\bAdvanced\b/);
    });
  }

  test('a visitor: no "Designer mode" (who sees the control is as before)', () => {
    S.api = makeStore('anon');
    S.api.setState((s) => { s.auth.user = null; s.auth.displayName = undefined; });
    const { container } = render(<GenerateWizard isMobile={false} onSignIn={() => {}} onNavigate={() => {}} />);
    // RE-AIMED (CURES AFTER 7): signed out, the first screen's one gold button is "Forge a settlement" (CURES LOOK 1 unit (27),
    // accepted: no size and no "Forge a town" for a visitor); was 'Forge a town'.
    expect(controlNames(container)).toContain('Forge a settlement');
    expect(button(container, 'Designer mode')).toBeUndefined();
  });
});

describe('(ii) the press makes what "Basic" made: the store, the form, the request', () => {
  for (const [tier, who] of TIERS) {
    test(`${who}: the store gains only wizardMode 'basic' (step 0), the form opens on Basic, the request is the choices'`, async () => {
      S.api = makeStore(tier);
      const before = data(S.api.getState());
      const { container } = render(<GenerateWizard isMobile={false} onSignIn={() => {}} onNavigate={() => {}} />);
      const name = BASE ? 'Basic' : 'Designer mode';
      const ctl = button(container, name);
      expect(ctl, `the first screen draws "${name}"`).toBeTruthy();
      fireEvent.click(ctl);
      const after = data(S.api.getState());
      expect(after).toEqual({ ...before, wizardMode: 'basic', wizardStep: 0 });
      const f = form(container);
      expect(f.panel, 'the form is drawn').toBe(true);
      expect(f.switchChosen, 'the form\'s switch shows Basic chosen').toEqual(['Basic']);
      const req = await request();
      expect(req, 'the engine was reached').toBeTruthy();
      expect(req.payload.fullConfig.settType).toBe('village');
      expect(req.payload.fullConfig.customName).toBe('Fixedham');
      dump(`(ii) ${tier}`, { store: after, form: f, request: req });
    });
  }
});

describe('(iii) the form\'s "Advanced" makes what the first screen\'s "Advanced" made', () => {
  for (const [tier, who] of TIERS) {
    test(`${who}: the store gains only wizardMode 'advanced' (step 0), the form is the Advanced form`, async () => {
      S.api = makeStore(tier);
      const before = data(S.api.getState());
      const { container } = render(<GenerateWizard isMobile={false} onSignIn={() => {}} onNavigate={() => {}} />);
      if (BASE) {
        fireEvent.click(button(container, 'Advanced'));
      } else {
        fireEvent.click(button(container, 'Designer mode'));
        const sw = modeSwitch(container);
        const adv = [...sw.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Advanced');
        fireEvent.click(adv);
      }
      const after = data(S.api.getState());
      expect(after).toEqual({ ...before, wizardMode: 'advanced', wizardStep: 0 });
      const f = form(container);
      expect(f.panel, 'the form is drawn').toBe(true);
      expect(f.switchChosen, 'the form\'s switch shows Advanced chosen').toEqual(['Advanced']);
      const req = await request();
      expect(req, 'the engine was reached').toBeTruthy();
      dump(`(iii) ${tier}`, { store: after, form: f, request: req });
    });
  }
});
