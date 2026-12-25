/**
 * tests/config/viewGrounds.test.js: WHICH GROUND EACH VIEW HAS IS SAID IN THE CONFIG (SITE-GROUND 1, part 2; the
 * seventeenth chair's T-25).
 *
 * A rebuilt page stands on THE WASH (its own painting under one even veil of the paper's tone, rising to flat paper
 * under the content along an outline seeded by the page's name); every other page keeps TODAY'S GROUND, BYTE FOR
 * BYTE. `src/config/pageBackgrounds.js` says which: `VIEW_GROUNDS` (view -> the wash's name and the sheet's width,
 * working or dossier) and `WASH_NAMES` (the ONE list of outline names the generator writes). This file holds:
 *
 *   1. every view NOT listed resolves exactly as it did on the base (58358e2b8b): the painting, the flow, the clean
 *      and painted-below-header flags and the scrim profile, read off the base into TODAY below; and its ground is
 *      today's, with no wash name and no width (so App.jsx gives its wrapper no class and no attribute more);
 *   2. every listed view names a wash in WASH_NAMES and a width that is working or dossier, and keeps today's
 *      painting fields (the wash veils its painting; it never changes which painting);
 *   3. WASH_NAMES are outline names the generator can seed (letters, digits, dashes) and each has its generated
 *      stylesheet (the generator's own `--check` is held in tests/build/washOutlines.test.js).
 */
import { describe, it, expect } from 'vitest';
import {
  VIEW_GROUNDS,
  WASH_NAMES,
  WASH_WIDTHS,
  resolveViewBackground,
} from '../../src/config/pageBackgrounds.js';

// [painting, isFlow, clean, paintedBelowHeader, scrimProfile], resolved on the base 58358e2b8b (node, no DOM: jpg).
const D = ['create', false, false, false, null];
const TODAY = {
  'about-guide': ['about', false, true, true, 'calm'],
  'about-what-this-is': ['about', false, true, true, 'calm'],
  account: ['account', false, true, true, 'calm'],
  admin: ['account', false, true, true, 'calm'],
  compendium: ['compendium', false, true, true, 'dark'],
  gallery: ['gallery', false, true, true, 'busy'],
  home: ['create', false, true, false, 'calm'],
  howto: ['about', false, true, true, 'calm'],
  map: ['world-map', false, false, false, null],
  realm: ['world-map', false, false, false, null],
  pricing: ['pricing', false, true, true, 'calm'],
  privacy: ['create', false, true, true, 'calm'],
  refunds: ['create', false, true, true, 'calm'],
  terms: ['create', false, true, true, 'calm'],
  settlements: ['settlements', false, true, true, 'busy'],
  'generate:basic': ['thorpe', true, false, false, null],
  'generate:advanced': ['village', true, false, false, null],
  'generate:custom': ['city', true, false, false, null],
  'generate:null': ['thorpe', true, false, false, null],
};
// Every other view the router declares (src/lib/routes.js), and one that is not a view, falls to the default.
for (const v of ['about', 'bounty', 'compare', 'compare-chatgpt', 'compare-kanka', 'compare-worldographer',
  'confirm-email', 'covenant', 'dossier-success', 'first-hundred', 'founders', 'generate', 'register',
  'reset-password', 'roadmap', 'screen', 'set-new-password', 'signin', 'verify-email', 'workshop', 'not-a-view']) {
  TODAY[v] = D;
}

function resolve(key) {
  const [view, mode] = key.split(':');
  if (mode === undefined) return resolveViewBackground({ view });
  return resolveViewBackground({ view, wizardMode: mode === 'null' ? null : mode, settlement: mode === 'null' ? {} : null });
}
const todayFields = (r) => [r.url.match(/backgrounds\/([\w-]+)\.jpg/)[1], r.isFlow, r.clean, r.paintedBelowHeader, r.scrimProfile];

// Create's two forms, listed by their pages (SITE-PAGE CREATE, the chair's ruling of 2026-12-09): they stand on the wash
// (below), each on its mode's own painting as TODAY has it; `generate:custom` and `generate:null` stay in the table
// of views not listed, as the base has them.
const LISTED_FORMS = Object.freeze({ 'generate:basic': 'basic', 'generate:advanced': 'advanced' });
// A settlement in the store (the wait and a made settlement) left today's ground for the dossier's own wash (the owner's
// word of 2026-12-14; the twentieth chair's T-30 point 3 (a)); `generate:custom` stays in the table of views not listed.
const LISTED_DOSSIER = Object.freeze({ 'generate:null': 'settlement' });

describe('a view that is not listed keeps today\'s ground', () => {
  for (const key of Object.keys(TODAY)) {
    const view = key.split(':')[0];
    if (Object.hasOwn(VIEW_GROUNDS, view) && !key.includes(':')) continue;
    if (Object.hasOwn(LISTED_FORMS, key) || Object.hasOwn(LISTED_DOSSIER, key)) continue;
    it(`${key} resolves exactly as on the base, with today's ground`, () => {
      const r = resolve(key);
      expect(todayFields(r)).toEqual(TODAY[key]);
      expect(r.ground).toBe('today');
      expect(r.washName).toBeNull();
      expect(r.width).toBeNull();
    });
  }
});

describe('a listed view stands on the wash', () => {
  it('the widths are the two decided (the one paper of every page, the owner, 2026-12-25; and a settlement\'s page, whose paper is the dossier\'s own)', () => {
    expect([...WASH_WIDTHS].sort()).toEqual(['dossier', 'working']);
  });

  for (const [key, page] of Object.entries(LISTED_DOSSIER)) {
    it(`${key}: the wash \`dossier\`, the dossier's width, and today's painting for that page`, () => {
      const r = resolve(key);
      expect([r.ground, r.washName, r.width]).toEqual(['wash', 'dossier', 'dossier']);
      expect(WASH_NAMES).toContain('dossier');
      expect(todayFields(r)).toEqual(TODAY[key]);
      expect(VIEW_GROUNDS.generate.pages[page]).toEqual({ wash: 'dossier', width: 'dossier' });
    });
  }

  for (const [view, g] of Object.entries(VIEW_GROUNDS)) {
    // A view listed by its pages ({ pages: { <page>: { wash, width } } }) is held page by page in viewPages.test.js.
    if (g.pages) continue;
    it(`${view}: a wash the generator knows, a decided width, and today's painting`, () => {
      expect(WASH_NAMES).toContain(g.wash);
      expect(WASH_WIDTHS).toContain(g.width);
      const r = resolveViewBackground({ view });
      expect(r.ground).toBe('wash');
      expect(r.washName).toBe(g.wash);
      expect(r.width).toBe(g.width);
      if (TODAY[view]) expect(todayFields(r)).toEqual(TODAY[view]);
      // The wash veils a painting the wrapper already paints: never a view that paints nothing.
      expect(!r.clean || r.paintedBelowHeader, `${view} paints at page level`).toBe(true);
    });
  }

  // Create's first screen (the bare `generate` row of TODAY: no mode, no settlement), listed BY ITS PAGE `first`
  // (the owner's ruling of 2026-12-09, SITE-PAGE CREATE FIRST 4): it leaves the table above by the loop's own rule.
  it('generate, the page `first`: the wash `create`, the width `working`, and today\'s painting', () => {
    const r = resolveViewBackground({ view: 'generate' });
    expect(r.ground).toBe('wash');
    expect(r.washName).toBe('create');
    expect(r.width).toBe('working');
    expect(todayFields(r)).toEqual(TODAY.generate);
  });

  for (const [key, mode] of Object.entries(LISTED_FORMS)) {
    it(`${key}: the wash \`create\`, the working width, and today's painting for that mode`, () => {
      const r = resolve(key);
      expect(r.ground).toBe('wash');
      expect(r.washName).toBe('create');
      expect(r.width).toBe('working');
      expect(WASH_NAMES).toContain('create');
      expect(todayFields(r)).toEqual(TODAY[key]);
      expect(VIEW_GROUNDS.generate.pages[mode]).toEqual({ wash: 'create', width: 'working' });
    });
  }

  // THE FLOW GUARD, held on tables of its own handed to the resolver (its teeth do not hang on the product's listing).
  const FLOW = Object.freeze({
    basic: { wizardMode: 'basic' },
    advanced: { wizardMode: 'advanced' },
    custom: { wizardMode: 'custom' },
    'a settlement in the store': { wizardMode: 'basic', settlement: {} },
  });
  const WHOLE = { generate: { wash: 'create', width: 'working' } };
  const BASIC_ONLY = { generate: { pages: { basic: { wash: 'create', width: 'working' } } } };

  for (const [name, args] of Object.entries(FLOW)) {
    it(`a whole-view entry for generate never washes a page of the flow: ${name}`, () => {
      const r = resolveViewBackground({ view: 'generate', ...args }, WHOLE);
      expect(r.ground).toBe('today');
      expect(r.washName).toBeNull();
      expect(r.width).toBeNull();
    });
  }

  it('a pages entry washes ONLY the pages it names (basic alone named: advanced and a settlement keep today\'s ground)', () => {
    const named = resolveViewBackground({ view: 'generate', ...FLOW.basic }, BASIC_ONLY);
    expect(named.ground).toBe('wash');
    expect(named.washName).toBe('create');
    expect(named.width).toBe('working');
    for (const other of ['advanced', 'a settlement in the store']) {
      const r = resolveViewBackground({ view: 'generate', ...FLOW[other] }, BASIC_ONLY);
      expect(r.ground, other).toBe('today');
      expect(r.washName, other).toBeNull();
    }
  });
});

describe('WASH_NAMES: the one list of outlines', () => {
  it('holds the legal pages\' two names, each a seedable name, none twice', () => {
    expect(WASH_NAMES).toEqual(expect.arrayContaining(['terms', 'privacy']));
    expect(new Set(WASH_NAMES).size).toBe(WASH_NAMES.length);
    for (const n of WASH_NAMES) expect(n).toMatch(/^[a-z0-9][a-z0-9-]*$/);
  });
});
