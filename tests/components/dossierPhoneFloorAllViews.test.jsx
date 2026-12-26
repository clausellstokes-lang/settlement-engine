/** @vitest-environment jsdom */
/**
 * dossierPhoneFloorAllViews.test.jsx — THE PHONE PROSE FLOOR, ACROSS THE WHOLE
 * DOSSIER, NOT ONE SURFACE AT A TIME.
 *
 * The floor (src/design/proseScale.js) arrived surface by surface, and a floor
 * proven surface by surface is a floor with holes: every tab added afterwards,
 * and every tab the sweep did not reach, is free to render 11px prose again and
 * nothing reds. This walks the real OutputContainer — every group, every sub-tab
 * it renders — under the mobile flag, and measures what a reader would actually
 * be given.
 *
 * ⭐ THE RULE IS proseScale.js's OWN, RESTATED AS A PREDICATE. An element is
 * MEASURED when it is a line a reader reads:
 *
 *   • it is a <p>, or a <div>/<span> that carries its own inline fontSize;
 *   • its own text runs to at least MIN_CHARS — the same bound `chromeFontSize`
 *     names, so what is asserted and what is applied are one set;
 *   • it holds no nested element that is itself measured, so a wrapper is never
 *     measured in place of the line it wraps.
 *
 * Each measured line is then CLASSIFIED, and each class has its own floor:
 * PROSE >= 14px, CHROME >= 12px (proseScale.js, amended 2026-09-18).
 *
 * ⛔ CHROME IS CLASSIFIED, NOT DISCARDED — AND THAT IS THE POINT OF THE REWRITE.
 * This file used to DROP chrome from the scan, so the predicate was load-bearing
 * in the worst way: anything it called chrome became invisible, and a 7px pill
 * could never red anything. It also read chrome as "uppercase, letter-spaced, or
 * weight >= 700" and nothing else, so a 600-weight trade chip was measured as
 * PROSE and reported as a violation while its 700-weight gold sibling standing
 * next to it in the same row was not measured at all — the pair was pulled apart
 * by the instrument rather than by any design. Now a misclassification can only
 * move a line between 14 and 12; nothing escapes measurement, and the report
 * names the class it was judged as, so a bad judgement is legible.
 *
 * ⚠ ANTI-VACUITY, and it is the arm that has failed most often here. A walk that
 * renders nothing, a predicate that matches nothing, or a VIEW that contributes
 * nothing all pass a floor trivially. Five guards, asserted before any floor:
 * the strip must offer at least MIN_VIEWS sub-tabs; the walk must visit them all
 * distinctly; EVERY view must contribute at least one measured line or be named
 * in EMPTY_VIEWS with a reason; the walk must have opened at least one row
 * one-at-a-time; and BOTH widths carry an EXACT per-view pin rather than "more
 * than zero" (DESKTOP_BASELINE, MOBILE_BASELINE).
 *
 * ⛔ AND "ZERO VIOLATIONS" IS NOT A MEASUREMENT (review 13). The phone arm used
 * to assert an empty list and nothing else, so a surface that fell from
 * forty-six lines to one satisfied it perfectly — which is not hypothetical on
 * this file, whose NPC roster scored ZERO at both widths for its whole life.
 * MOBILE_BASELINE pins what each view actually gave a reader at 375px.
 *
 * ⚠ THE WALK EXPANDS WHAT A READER WOULD EXPAND, AND MEASURES EACH STATE. The
 * dossier's roster cards, threat rows and folded Sections ship COLLAPSED, and
 * `Section` renders `{open && children}` — so a walk that only clicked tabs
 * measured the closed lid of the NPC roster and reported zero passages for the
 * very surface proseScale.js names first ("the NPC card's wants, secrets and
 * constraints"). Every control declaring `aria-expanded="false"` is opened,
 * except one that declares `aria-haspopup`: a popup is not an in-place
 * disclosure, and following one would walk into a modal instead of the tab.
 *
 * ⛔ HALF OF THOSE ACCORDIONS HOLD ONE ROW AT A TIME, so "click every closed
 * row" left exactly ONE open — whichever document order put last — and the
 * coverage was a click order rather than a judgement. `expandEverything` now
 * measures the all-open state, then opens each re-closed row IN TURN and
 * measures the state it puts the panel in, recording the route; every element
 * is counted once by identity, so a line visible in two states is counted once.
 */

import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
// CURES LOOK 2, unit (29) (the chair's ruling of 04:03 UTC on 2026-12-16): this file needs the War and Faith tabs, so it turns their
// switches on for its own run (src/config/dossierWorldTabs.js ships both off); nothing else of the file changes.
vi.mock('../../src/config/dossierWorldTabs.js', async () => (await import('../helpers/worldTabsSwitch.jsx')).SWITCHES_MODULE);
import { worldTabsHiddenCase } from '../helpers/worldTabsSwitch.jsx';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';

import { PHONE_CHROME_FLOOR, PHONE_PROSE_FLOOR } from '../../src/design/proseScale.js';
import { rulesOf, holdsAt, customPropertiesOf, resolveLength, reachedSheets, everySheetUnderSrc } from '../helpers/sheetReader.js';

const mocks = vi.hoisted(() => ({ store: {} }));

vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(mocks.store);
  useStore.subscribe = () => () => {};
  useStore.getState = () => mocks.store;
  return { useStore };
});
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
vi.mock('../../src/lib/analytics.js', () => ({
  track: vi.fn(),
  Funnel: { track: vi.fn() },
  EVENTS: new Proxy({}, { get: (_target, key) => String(key) }),
}));

import OutputContainer from '../../src/components/OutputContainer.jsx';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { VERSIONS } from '../../src/copy/versions.js';

/** A line long enough to be READ rather than glanced at — `chromeFontSize`'s own bound. */
const MIN_CHARS = 45;
/** The dossier's own group/sub-tab count, as a floor the walk cannot silently lose. */
// 18 -> 17 (2026-10-30, ODQ §934.101): the DM Summary tab is removed (X-5); 17 -> 18 the same day:
// the Institutions tab joins Systems (T1-14); 18 -> 20: War and Rumors & News are always registered (X-7a).
// 20 -> 19 (NEW WORDS 16, sheet 10 row 1157): an empty Chronicle has no tab while the Realm is closed.
const MIN_VIEWS = 19;
/** The SHARED page's own floor (FIX 2, the chair's answer (b)): 19, for a shared page shows no Notes and no Chronicle while
 *  the chronicle is empty (the chair's order of 09:35 UTC on 2026-12-16). The maker's own saved page keeps MIN_VIEWS. */
const SHARED_MIN_VIEWS = 19;
/** A tab panel holding less text than this has not finished resolving its chunk.
 *  Measured against the SHORTEST real view (Faith's gated panel, ~160 chars), so
 *  the wait proves the chunk resolved without demanding a long tab.
 *  A RULED SHORT FORM (SHORT_PANELS) IS MEASURED BY ITS OWN LINES (FIX 3, SEAT-FIX-3 (b)(1)): each element of the panel that
 *  carries text of its own is a line, whatever its length, judged against its floor once its size resolves; a line whose
 *  size cannot be resolved FAILS as every other does. */
const PANEL_MIN_CHARS = 100;
/** The ONE tab whose correct rendering for this fixture is shorter than the floor, keyed by
 *  tab id. Its wait is EXACT TEXT (stronger than a length), and every other tab keeps the
 *  100-character floor. Add a row only for a ruled short form, with the ruling named. */
const SHORT_PANELS = Object.freeze({
  // FIXTURE FACT (FIX 3, SEAT-FIX-3 (b)(2)): the maker's own DM notes, on a save that holds no notes, are the heading and the
  // Save notes control alone. The maker's walk only (the shared page draws no Notes).
  dm_notes: { text: 'GM notesSave notes', makerOnly: true },
  // THE PAGE "Enhancement" TO A READER WHO IS NOT SIGNED IN, as this walk's is (the owner's order of 2026-12-26: "signed out", one line and one verb):
  // on a phone, where it is read, its head and that line; at a desk its field with its count besides. Signed in it is far longer (tests/ui/narrationPriceOfTheModel.test.jsx).
  ai_notes: { text: 'EnhancementSign in to enhance this settlement. Sign in', desk: 'EnhancementSign in to enhance this settlement. Sign inWhat should it know or change?0 / 4,000', makerOnly: true },
  // ADDED (the owner's order of 2026-12-26): the page Exports of a settlement that has no enhancement: its head and its one line
  exports: { text: 'ExportsNo PDFs yet. Each enhancement puts two here.', makerOnly: true },
  // RE-AIMED 2026-12-24 (VERSIONS): at a phone's width Versions is read, not changed: on a save that holds no version it is the heading and
  // its two lines, letter for letter. The desk keeps the 100-character floor.
  versions: { text: `${VERSIONS.title}${VERSIONS.lead}${VERSIONS.none}`, makerOnly: true, phoneOnly: true },
  // The chair's ruling of 2026-12-20 (CURES AFTER 19, R7; RUMORS 1 unit 3, 474506ef12): the closed doors' mark is the whole form of the
  // Rumours & News panel on a walk that is not the maker's own saved page. Its 17 characters stopped this walk at that tab from 2026-12-14.
  // NAMED (FIX 3, SEAT-FIX-3 (b)(6)): on the shared walk the Rumours view's one line is this mark, measured as a short form; the
  // lift lane takes the mark from the Rumours tab (the owner's word of 16:56 UTC on 2026-12-21), and RumorsTab.jsx is not changed here.
  // RE-AIMED 2026-12-22 (RUN 2; the owner's word of 16:56 UTC on 2026-12-21, 38cf3043a3): the lift took the mark from the tab, and a shared
  // page with no rumour to show says so in one line.
  rumors: { text: 'No rumours at present.' },
  // STANDS BY THE CHAIR'S RULING (AA-7 point 8 (d), 2026-12-20): a closed door's mark is the whole form of its panel. The War tab prints the same mark (WarTab.jsx, DOORS 26 unit 1); the walk reached it only once Rumours & News stood.
  war: { text: 'Under development' },
  // FOOD-2's viability row (2026-11-03, 'the verdict alone') RETIRED at MERGE-WAVE's GREEN-BASE point (2026-11-08): from the
  // W2 DEF merge point the fixture city's viability tab prints its verdict sentence ("Varaghat can stand, but only …", W2 DEF's
  // viability lines), so it is no longer a short form and takes the 100-character floor like every other tab (measured in
  // clean worktrees: the old text at ff2096d2b, the new at 2d9f47504 and every later point).
});

/**
 * ⛔ NO VIEW MAY CONTRIBUTE NOTHING — AND THIS LIST IS WHY THE GLOBAL FLOOR WENT.
 *
 * A single `measured >= 60` over the whole walk is satisfied by two rich tabs
 * while sixteen render blank, which is not a hypothetical: the NPC roster scored
 * ZERO at both widths for the life of this file, because its cards ship
 * collapsed and the walk only clicked tabs. The floor is now per view, so a
 * surface that stops rendering is named rather than averaged away.
 *
 * A view belongs here ONLY when its emptiness is a fact about the fixture rather
 * than about the dossier, and the reason must say which.
 */
const EMPTY_VIEWS = Object.freeze({
  // 'World/Daily Life' LEFT this list (DAILY-PAGE-1, 2026-11-22, the owner's order: the button goes, the engine's own lines
  // print by themselves): the view now holds the page's own lines on every walk (its baselines read 9 below), so a Daily
  // Life page that prints nothing is a silent view again and reds here. (It had stood here since the GREEN-BASE point of
  // 2026-11-08: WAVE-RULINGS #37 had made the offer the button's caption and the fixture city had no generated account.)
  // 'Systems/Magic' LEFT this list (lane MAGIC, 2026-11-03): the dependence block now draws on the
  // one reliance reading, which this fixture city reads as relied upon, so its stamped title and its
  // static explanation render on the public walk (the DS-DEF-9 corpus line stays gated, §885.3).
});

// A REAL pipeline settlement, not a hand fixture: the desks compose their prose
// from generated state, and a thin fixture renders labels with nothing under
// them — which is how a sweep like this passes while proving nothing. One fixed
// seed keeps it deterministic.
let town;
beforeAll(() => {
  town = generateSettlementPipeline(
    { settType: 'city', terrain: 'grassland', tradeRouteAccess: 'road' },
    null,
    { seed: 'phone-floor-all-views', customContent: {} },
  );
  // FAITH IS THE EIGHTEENTH VIEW AND IT IS PRESENCE-GATED. OutputContainer shows
  // the tab when the settlement carries a primaryDeitySnapshot OR the viewer is
  // not premium; this walk reads as a PREMIUM owner, so without a snapshot the
  // Faith view simply is not in the strip and the sweep would silently cover
  // seventeen of eighteen. The snapshot is the config field the tab already
  // reads — attached here so the premium path is the one measured, rather than
  // dropping the viewer to free and changing every other tab's posture with it.
  town = {
    ...town,
    config: {
      ...(town.config || {}),
      primaryDeitySnapshot: town.config?.primaryDeitySnapshot || {
        name: 'The Quiet Hand',
        alignment: 'lawful-neutral',
        domains: ['craft', 'oaths'],
      },
    },
  };
  // ⭐ STAMPED AS A SAVE STAMPS IT (SW-B7b, STYLE-RULINGS-2 B10(a)). `readOnly` with no saveId is
  // the SHARED page, which prints the owner's player-view draws shipped at the save
  // (`data.publicProse`); an unstamped town there is silent where a desk speaks. So the walk
  // measures the shared page a viewer actually meets: the town as its save path writes it.
  town = withPublicProse(town, composePublicProse(town));
}, 120_000);

/**
 * A LINE'S SIZE IS READ BY ITS CLASS (FIX 2, the twenty-fifth chair's answer (b)). The sizes left the JSX for the style
 * sheets, which jsdom does not compute, so the walk read no size and measured nothing. A line's size is now its own inline
 * size, else the size the sheets give it by its class, else its nearest ancestor's, read through the reader
 * tests/design/routeSheetFloors.test.js uses (tests/helpers/sheetReader.js): every sheet a route reaches, at the walk's
 * width (390 on the phone, 1440 on the desk), the custom properties of every sheet under src/. Of the rules that match an
 * element at that width the most specific wins (!important first); within one sheet the later; across sheets the smallest.
 * A LINE WHOSE SIZE CANNOT BE RESOLVED FAILS (it is reported as unresolved), never passes.
 */
let SHEET_SIZES = [];
let SHEET_DEFS = {};
beforeAll(async () => {
  const reached = await reachedSheets();
  SHEET_DEFS = customPropertiesOf(everySheetUnderSrc());
  let order = 0;
  for (const [file, css] of reached) {
    for (const r of rulesOf(css)) {
      const sizes = [...r.body.matchAll(/(?:^|;|\s)font-size\s*:\s*([^;]+)/g)];
      if (!sizes.length) continue;
      const raw = sizes[sizes.length - 1][1].trim();
      for (const branch of splitSelectors(r.selector)) {
        if (/::|:(before|after|first-letter|first-line|placeholder|marker)\b/i.test(branch)) continue; // generated content, not the element
        SHEET_SIZES.push({ file, selector: branch, conds: r.conds, value: raw.replace(/!important/i, '').trim(),
          important: /!important/i.test(raw), specificity: specificityOf(branch), order: order++ });
      }
    }
  }
}, 120_000);

/** A selector list split at its top-level commas. */
function splitSelectors(list) {
  const out = []; let depth = 0; let cur = '';
  for (const ch of list) {
    if (ch === '(' || ch === '[') depth += 1;
    if (ch === ')' || ch === ']') depth -= 1;
    if (ch === ',' && depth === 0) { out.push(cur.trim()); cur = ''; } else cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

/** A selector's specificity as one comparable number: ids, then classes, attributes and pseudo-classes, then types. */
function specificityOf(selector) {
  let sel = selector.replace(/:where\((?:[^()]|\([^()]*\))*\)/g, '');
  sel = sel.replace(/:(not|is|has)\(((?:[^()]|\([^()]*\))*)\)/g, ' $2 ');
  const ids = (sel.match(/#[\w-]+/g) || []).length;
  const classes = (sel.match(/\.[\w-]+|\[[^\]]*\]|:[\w-]+/g) || []).length;
  const types = (sel.replace(/\[[^\]]*\]/g, '').match(/(^|[\s>+~])[a-zA-Z][\w-]*/g) || []).length;
  return ids * 1e6 + classes * 1e3 + types;
}

const matchesSafely = (el, selector) => { try { return el.matches(selector); } catch { return false; } };

/** A size relative to the parent's: inherit (x1), em (xn), % (xn/100); null where the value is not of these forms. */
function parentFactor(value) {
  const v = value.trim();
  if (/^inherit$/i.test(v)) return 1;
  let m;
  if ((m = v.match(/^(-?[\d.]+)em$/))) return +m[1];
  if ((m = v.match(/^(-?[\d.]+)%$/))) return +m[1] / 100;
  return null;
}

/** One size value at width W: { px } resolved, { factor } of the parent's, or null where unresolved. */
function sizeValue(value, W) {
  const factor = parentFactor(value);
  if (factor != null) return { factor };
  const px = resolveLength(value, W, SHEET_DEFS);
  return px == null ? null : { px };
}

/** The size the sheets give `el` itself at width W: a sizeValue, null where unresolved, undefined where none is given. */
function sheetSizeOf(el, W) {
  const hits = SHEET_SIZES.filter((r) => holdsAt(r.conds, W) && matchesSafely(el, r.selector));
  if (!hits.length) return undefined;
  const rank = (r) => (r.important ? 1e12 : 0) + r.specificity;
  const top = Math.max(...hits.map(rank));
  const lastOf = new Map();
  for (const r of hits.filter((h) => rank(h) === top)) if (!lastOf.has(r.file) || lastOf.get(r.file).order < r.order) lastOf.set(r.file, r);
  const xs = [...lastOf.values()].map((r) => sizeValue(r.value, W));
  if (xs.some((x) => x == null)) return null;
  if (xs.length === 1) return xs[0];
  // across sheets the smallest wins; a parent-relative size there cannot be weighed against a fixed one: unresolved
  return xs.every((x) => x.px != null) ? { px: Math.min(...xs.map((x) => x.px)) } : null;
}

/**
 * A line's size at width W: its own inline size, else its class's, else its nearest ancestor's; a size relative to the
 * parent (inherit, em, %) is the parent's size so scaled. null where unresolved.
 */
function lineSize(el, W) {
  let scale = 1;
  for (let node = el; node && node.nodeType === 1; node = node.parentElement) {
    const inline = node.style?.fontSize;
    const own = inline ? sizeValue(inline, W) : sheetSizeOf(node, W);
    if (own === undefined) continue;
    if (own === null) return null;
    if (own.px != null) return own.px * scale;
    scale *= own.factor;
  }
  return null;
}

/**
 * ⛔ THE VIEWPORT IS ONE CONTROLLED SOURCE, NOT A FRESH MOCK PER TEST — AND THE
 * FOURTH THING THIS INSTRUMENT GOT WRONG.
 *
 * `hooks/useIsMobile.js` keeps a MODULE-LEVEL store per breakpoint: the first
 * `useIsMobile()` of the module's life calls `window.matchMedia` once, caches
 * `{ mql, matches }` in a `Map`, and every later hook instance reads that cache
 * instead of the global. So replacing `window.matchMedia` with a second, fresh
 * mock — which is what this helper used to do — CANNOT reach a store that has
 * already been built: the desktop walk below ran under the MOBILE flag, and
 * passed only because the pre-sweep dossier had sub-14px prose either way.
 * Floor the last passage and the anchor inverts and fails, which is how it was
 * found — the guard against a vacuous mobile assertion was itself vacuous.
 *
 * The cure is a mock that behaves like a real MediaQueryList: ONE object whose
 * `matches` is a live getter over `viewport`, which records the store's own
 * `change` listener and NOTIFIES it when the flag flips. The cached store then
 * updates exactly as it does in a browser on resize, and `installMatchMedia`
 * means what it says at both widths.
 */
const viewport = { matches: true, listeners: new Set() };

function installMatchMedia(matches) {
  viewport.matches = matches;
  if (!window.matchMedia?.SF_CONTROLLED) {
    const mock = vi.fn((query) => ({
      media: query,
      get matches() { return viewport.matches; },
      addEventListener: (_type, fn) => viewport.listeners.add(fn),
      removeEventListener: (_type, fn) => viewport.listeners.delete(fn),
      addListener: (fn) => viewport.listeners.add(fn),
      removeListener: (fn) => viewport.listeners.delete(fn),
    }));
    mock.SF_CONTROLLED = true;
    window.matchMedia = mock;
  }
  // A real query notifies on flip; this is what carries the new width into the
  // module-level store the hook already built.
  for (const fn of viewport.listeners) fn({ matches });
}

function freshStore() {
  return {
    settlement: town,
    aiSettlement: null,
    setAiSettlement: vi.fn(),
    clearAiSettlement: vi.fn(),
    regenSection: vi.fn(),
    requestNarrative: vi.fn(),
    getCost: vi.fn(() => 0),
    creditBalance: 0,
    aiLoading: false,
    aiRegenerating: false,
    aiError: null,
    aiProgress: '',
    aiPartialFailure: null,
    aiViolations: null,
    clearAiViolations: vi.fn(),
    lastRegenerationDelta: null,
    clearLastRegenerationDelta: vi.fn(),
    showNarrative: false,
    setShowNarrative: vi.fn(),
    savedSettlements: [{ id: 'save-1', settlement: town }],
    campaigns: [],
    eventLog: [],
    systemState: null,
    queueEdit: vi.fn(),
    applyUserEditAction: vi.fn(),
    revertUserEditAction: vi.fn(),
    focusEntity: vi.fn(),
    editMode: false,
    phase: 'draft',
    auth: { tier: 'premium' },
    isElevated: () => false,
    isSettlementClockBound: () => false,
    userPrefs: { tableViewOpen: false },
    setUserPref: vi.fn(),
  };
}

const hasLength = (v) => (Number.parseFloat(v) || 0) > 0;
const hasGround = (v) => !!v && v !== 'none' && !/^(transparent|rgba\(0, 0, 0, 0\))$/.test(v);

/**
 * Chrome by SHAPE, plus one DECLARED case — never a name list, which would have
 * to be maintained and would quietly stop matching.
 *
 * The shape tests are the typographic signals a label already carries (case,
 * tracking, weight) and THE PILL: an INLINE box with its own padding and its own
 * ground. Inline is load-bearing there — a prose card also has padding, a border
 * and a tint, and the only thing separating it from a chip is that it is a block.
 *
 * `data-sf-chrome` is for the furniture a stylesheet cannot betray: a role line
 * under a name carries no case, no tracking, no weight and no box, so nothing in
 * its CSS distinguishes it from the sentence below it. The component declares it
 * instead. That marker can only ever move a line from the 14px floor to the 12px
 * one — it cannot exempt anything — so it is a classification, not an escape.
 */
/**
 * ⛔ `data-sf-chrome` WAS AN UNBOUNDED DECLARATION, AND AN UNBOUNDED DECLARATION
 * IS AN ESCAPE HATCH WHATEVER ITS DOCSTRING SAYS (review 13).
 *
 * The marker exists for furniture no stylesheet betrays — a role line under a
 * name carries no case, no tracking, no weight and no box. It was honoured on
 * ANY element, so it could also be stamped on a paragraph, and the paragraph
 * would then be held to 12px while every signal in it said 14. Two shapes are
 * refused, and both were live when this bound was written:
 *
 *   • ITS OWN TEXT IS A SENTENCE — at least MIN_CHARS with a full stop in it.
 *     SupplyChainsPanel's legend put the size on the STRIP, so the measured
 *     element's text was all five labels run together: a 120-character line with
 *     two full stops, a sentence by every signal an instrument has. The marker
 *     was the only thing contradicting that, which is exactly the wrong job for
 *     a declaration.
 *   • IT WRAPS ELEMENTS CARRYING THEIR OWN TEXT — the marker then claims a whole
 *     SUBTREE rather than a line, and whatever prose is inside it is claimed
 *     with it. EconomicsTab's income attribution — "Contributes to <strong>the
 *     Market</strong> - 23% of income" — is 42 characters and carries no full
 *     stop, so the first rule cannot see it; it is a sentence about a chain's
 *     revenue and it is prose.
 *
 * A refused marker does not force a verdict, it simply stops being evidence:
 * the element falls through to the shape tests and is judged like anything else.
 * The refusal is reported separately, so a bad stamp is named even when the
 * element happens to clear the higher floor anyway.
 *
 * @returns {string|null} why the marker is refused, or null when it stands
 */
function markerRefusal(el) {
  const text = (el.textContent || '').trim();
  if (text.length >= MIN_CHARS && text.includes('.')) {
    return `its own text reads as a sentence (${text.length} chars, with a full stop)`;
  }
  const speaking = [...el.children].filter(child => (child.textContent || '').trim().length > 0);
  if (speaking.length) {
    return `it wraps ${speaking.length} element(s) carrying their own text `
      + `(<${speaking.map(c => c.tagName.toLowerCase()).join('>, <')}>), so the marker claims a subtree, not a line`;
  }
  return null;
}

function isChrome(el, cs) {
  if (el.hasAttribute('data-sf-chrome') && !markerRefusal(el)) return true;
  if (cs.textTransform === 'uppercase') return true;
  if ((Number.parseFloat(cs.letterSpacing) || 0) > 0) return true;
  if ((Number.parseInt(cs.fontWeight, 10) || 400) >= 700) return true;
  const inline = el.tagName === 'SPAN' || /inline/.test(cs.display || '');
  const padded = hasLength(cs.padding) || hasLength(cs.paddingLeft) || hasLength(cs.paddingTop);
  const grounded = hasGround(cs.backgroundColor) || hasGround(cs.background)
    || hasLength(cs.borderWidth) || hasGround(cs.borderStyle);
  return inline && padded && grounded;
}

/** Every measured line in `root`, innermost only. */
function measuredLines(root) {
  const candidates = [];
  for (const el of root.querySelectorAll('p, div, span')) {
    const text = (el.textContent || '').trim();
    if (text.length < MIN_CHARS) continue;
    if (el.tagName !== 'P' && !el.style.fontSize) continue;
    candidates.push(el);
  }
  // Innermost only: drop any candidate that contains another candidate, so a
  // wrapper is never measured in place of the line it wraps.
  const set = new Set(candidates);
  return candidates.filter(el => (
    ![...set].some(other => other !== el && el.contains(other))
  ));
}

/** A ruled short form's lines: every element carrying text of its own (FIX 3, SEAT-FIX-3 (b)(1)). */
const shortFormLines = (root) => [...root.querySelectorAll('*')]
  .filter((el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()));

/**
 * Every in-place disclosure in `panel`.
 *
 * ⚠ `aria-haspopup` IS SKIPPED ON PURPOSE. `InstitutionLink` carries
 * `aria-expanded={false}` AND `aria-haspopup="dialog"`; clicking it opens a modal
 * over the tab rather than revealing anything in it, and the walk would then be
 * measuring a dialog it never navigated to. A popup is not a disclosure.
 */
const disclosures = (panel) => [...panel.querySelectorAll('[aria-expanded]')]
  .filter(el => !el.hasAttribute('aria-haspopup'));

const closedDisclosures = (panel) => disclosures(panel)
  .filter(el => el.getAttribute('aria-expanded') === 'false');

/**
 * Open what a reader opens, and MEASURE EACH STATE — because half this dossier's
 * accordions hold ONE open row at a time.
 *
 * ⛔ "CLICK EVERY CLOSED ROW" IS NOT A WALK, IT IS A CLICK ORDER (review 13).
 * `PowerTab`'s `expandedFaction` and `ThePowers`' `openIdx` are single-valued:
 * opening row B closes row A. So a pass that clicked all nine closed rows left
 * exactly ONE open — whichever happened to be clicked last — and the eight it
 * measured nothing for were not a judgement about the dossier, they were an
 * artefact of document order. The counts that came out of that were stable only
 * because the click order was, and any re-ordering of the roster would have
 * moved them with nothing having changed on the page.
 *
 * So: open everything that STAYS open first, measure; then take every control
 * still declaring itself closed — each one is a row a single-valued sibling
 * pushed shut — open it in turn, and measure the state it puts the panel in.
 * Every measured element is recorded once by identity, so a line visible in two
 * states is counted once and the totals are a property of the surface rather
 * than of the route through it.
 *
 * Bounded twice over: four opening passes (opening one Section can reveal
 * another that is itself collapsed) and one round per control present at the
 * start, so a control that re-closes itself cannot spin here.
 *
 * @param {Element} panel
 * @param {(root: Element) => void} measure called once per settled state
 * @returns {string[]} what was opened one-at-a-time, in order — the record of the route
 */
function expandEverything(panel, measure) {
  for (let pass = 0; pass < 4; pass += 1) {
    const closed = closedDisclosures(panel);
    if (closed.length === 0) break;
    for (const el of closed) fireEvent.click(el);
  }
  measure(panel);

  const opened = [];
  const rounds = disclosures(panel).length;
  for (let i = 0; i < rounds; i += 1) {
    const el = disclosures(panel)[i];
    if (!el || el.getAttribute('aria-expanded') !== 'false') continue;
    fireEvent.click(el);
    if (el.getAttribute('aria-expanded') !== 'true') continue;   // refused to open; not ours to force
    opened.push((el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 60));
    measure(panel);
  }
  return opened;
}

beforeEach(() => {
  installMatchMedia(true);
  mocks.store = freshStore();
});
afterEach(cleanup);

/**
 * Click through every group and every sub-tab the strip offers, measuring each
 * view's prose. Returns what was seen so the caller can assert on it.
 */
async function walkEveryView(container, W = viewport.matches ? 390 : 1440, { maker = false } = {}) {
  // R7's short form of Rumours & News is ruled for a walk that is NOT the maker's own saved page (SHORT_PANELS above)
  const shortOf = (tabId) => {
    if (maker && tabId === 'rumors') return null;
    const form = SHORT_PANELS[tabId];
    if (!form || (form.makerOnly && !maker) || (form.phoneOnly && W >= 600)) return form ? null : form;
    return form.desk && W >= 600 ? { ...form, text: form.desk } : form;
  };
  const groupTabs = () => [...container.querySelectorAll('[aria-label="Dossier sections"] [role="tab"]')];
  const subTabs = () => [...container.querySelectorAll('[aria-label="Dossier pages"] [role="tab"]')];
  await waitFor(() => expect(groupTabs().length).toBeGreaterThan(0));

  /** @type {{view: string, size: number, floor: number, kind: string, text: string}[]} */
  const violations = [];
  const visited = [];
  /** @type {string[]} */
  const markerAbuse = [];
  /** @type {string[]} */
  const unresolved = [];
  /** @type {Record<string, string[]>} */
  const routes = {};
  /** @type {Record<string, {prose: number, chrome: number, sub14: number, sub12: number}>} */
  const perView = {};
  let measured = 0;

  for (let g = 0; g < groupTabs().length; g += 1) {
    const groupName = groupTabs()[g].textContent.trim();
    fireEvent.click(groupTabs()[g]);
    await waitFor(() => expect(subTabs().length).toBeGreaterThan(0));

    for (let s = 0; s < subTabs().length; s += 1) {
      const button = subTabs()[s];
      const tabName = button.textContent.trim();
      // ⛔ WAIT ON *THIS* TAB'S OWN PANEL, FILLED. Two ways this wait went wrong
      // before, both of which made the sweep pass while measuring nothing:
      // keyed on a fallback's WORDING it returned on the first tick (the wording
      // had changed), and keyed on "some panel holds text" it returned while the
      // PREVIOUS tab's panel was still mounted — so eighteen views were scanned
      // as eighteen copies of Overview. The panel carries the selected tab's own
      // id, so waiting for `sf-panel-<thisTab>` to exist AND to have filled is
      // the only form that cannot be satisfied by the view we just left.
      const tabId = (button.id || '').replace(/^sf-tab-/, '');
      expect(tabId, 'a sub-tab rendered without its sf-tab- id').toBeTruthy();
      fireEvent.click(button);
      await waitFor(() => {
        const p = container.querySelector(`#sf-panel-${tabId}`);
        expect(p, `${groupName}/${tabName} never mounted its own panel`).toBeTruthy();
        // ⛔ NO FALLBACK-WORDING ASSERTION HERE, and its removal is a repair.
        // This line used to deny the panel two lazy-fallback wordings. One of
        // them exists NOWHERE in src/; the other is gated to a public dossier,
        // which this walk is not; and `#sf-panel-<id>` is rendered INSIDE the
        // Suspense boundary, so a panel and a fallback cannot be mounted at once
        // — the denial could not fail, on any settlement, at either width. The
        // panel-length floor below is the real wait, and is what actually proves
        // the chunk resolved.
        const text = p.textContent || '';
        if (shortOf(tabId)) expect(text).toBe(shortOf(tabId).text);
        else expect(text.length, `${groupName}/${tabName} holds too little text: ${text.slice(0, 120)}`).toBeGreaterThan(PANEL_MIN_CHARS);
      }, { timeout: 10_000 });
      const panel = container.querySelector(`#sf-panel-${tabId}`);
      const view = `${groupName}/${storedGroupingOfPrinted(tabName)}`;
      visited.push(view);

      perView[view] = { prose: 0, chrome: 0, sub14: 0, sub12: 0 };
      // Identity, not text: the same line is visible in more than one accordion
      // state, and counting it twice would make a total a property of the route.
      const counted = new Set();

      routes[view] = expandEverything(panel, (root) => {
        for (const el of root.querySelectorAll('[data-sf-chrome]')) {
          const why = markerRefusal(el);
          if (why && !counted.has(el)) {
            markerAbuse.push(`  ${view}  ::  ${why}\n      "${(el.textContent || '').trim().slice(0, 80)}"`);
          }
        }
        for (const el of (shortOf(tabId) ? shortFormLines(root) : measuredLines(root))) {
          if (counted.has(el)) continue;
          counted.add(el);
          const cs = getComputedStyle(el);
          const size = lineSize(el, W);
          if (size == null || !Number.isFinite(size)) {
            unresolved.push(`  ${view}  ::  <${el.tagName.toLowerCase()} class="${el.className}">  "${(el.textContent || '').trim().slice(0, 60)}"`);
            continue;
          }
          const chrome = isChrome(el, cs);
          const floor = chrome ? PHONE_CHROME_FLOOR : PHONE_PROSE_FLOOR;
          measured += 1;
          perView[view][chrome ? 'chrome' : 'prose'] += 1;
          if (size < PHONE_PROSE_FLOOR) perView[view].sub14 += 1;
          if (size < PHONE_CHROME_FLOOR) perView[view].sub12 += 1;
          if (size < floor) {
            violations.push({
              view,
              size,
              floor,
              kind: chrome ? 'chrome' : 'prose',
              text: (el.textContent || '').trim().slice(0, 70),
            });
          }
        }
      });
    }
  }
  return { violations, visited, measured, perView, markerAbuse, routes, unresolved };
}

/** DESKTOP_BASELINE's shape, from the richer per-view record the walk now keeps. */
const desktopShape = (perView) => Object.fromEntries(
  Object.entries(perView).map(([view, v]) => [view, { measured: v.prose + v.chrome, sub14: v.sub14 }]),
);

/**
 * ⭐ THE DESKTOP BASELINE — AN EXACT PIN, NOT A "MORE THAN ZERO".
 *
 * The desktop arm exists to prove the floors are a PHONE rule: above the
 * breakpoint every `proseFontSize`/`chromeFontSize` call must be the identity,
 * so the dossier keeps its shipped 9, 10, 11, 11.5, 12, 12.5 and 13px steps. It
 * used to assert only `violations.length > 0`, and the walk finds hundreds of
 * sub-14px lines — so a mutant that floored all but one of them was green. It
 * was an anchor that could not drag.
 *
 * Every view's MEASURED count and its SUB-14 count are frozen here instead, from
 * a real run against the committed tree. Any desktop token that moves — a size
 * raised, a line deleted, a fold that stops rendering — moves a number and reds
 * with the view named. Re-measure and re-record it ONLY with the shift stated as
 * a deliberate change; a baseline edited to match a surprise is the golden-master
 * failure this repo keeps in its hazard list.
 *
 * ⭐ RE-MEASURED 2026-09-18 FOR THE DETERMINISTIC WALK, and both moves are the
 * instrument rather than the page — no desktop token changed:
 *   • Systems/Power 20 -> 29 (sub14 18 -> 27). `expandedFaction` holds ONE row
 *     at a time, so the old pass left whichever row document order clicked last
 *     open and measured nine roster descriptions not at all. They are opened in
 *     turn now and every one is measured.
 *   • Systems/Economics 35 -> 34. SupplyChainsPanel's legend carried its size on
 *     the STRIP, so the walk measured one element whose text was all five labels
 *     run together. The size moved down to the items, none of which reaches the
 *     forty-five characters at which anything is measured, so the artefact line
 *     is gone rather than any real one.
 */
// ── RE-MEASURED 2026-10-01, the urban band (ODQ §934.86): no desktop token moved. The fixture town is generated from
// a fixed seed and the rebuilt institution registry changed that world, so nine views' counts moved with it
// (Systems/Services 64 -> 96, Systems/Economics 34 -> 47, World/Relationships 69 -> 63, Summary/Overview 19 -> 20,
// Summary/Plot Hooks 59 -> 58, Systems/Power 29 -> 28, Systems/Defense 26 -> 28, Systems/Resources 4 -> 5,
// World/NPCs 46 -> 45); the rest hold. Re-measured by this file's own walk at the committed tree, not predicted.
// ── RE-MEASURED 2026-10-30 (cure lane T8): no token moved. Lane T3 consolidated the World group and
// the Chronicle (merge 37d627cd); the Chronicle's 17-character empty state held this walk red at its
// panel wait, so these falls landed unseen. History 19 -> 13 (H5 Recent Events, H7/H9 hooks cut),
// NPCs 45 -> 30 (7a2d1aa5), Relationships -4 (04002886), Traditions 3 -> 1 (a64a02f5), Chronicle 1 -> 0.
// ── RE-MEASURED 2026-10-31 (BUILD-W2-BLOCKLAW, X-18): no token moved. The Overview gains its one routing
// sentence under the identity strip (proseFontSize), one new line: Summary/Overview measured 19 -> 20, sub14 18 -> 19. The block-law moves
// (X-16) reorder lines and add none; every other view holds.
// ── RE-MEASURED 2026-11-02 (the fifth round, X-35..X-45): the content moved, no token did. The Overview lost
// the spatial layout and its routing line (X-37, X-38); the Institutions tab leads with the description and the
// service doors and gains a Backs row on every house (X-35, X-40, X-45); the ? pills add one chrome line per
// pilled section (X-42); the seat is named (X-43); the flush rule and the trimmed meta lines (X-38, X-44) move
// and drop lines across the Systems tabs. Each number below is what the walk measured on that view today.
// ── RE-MEASURED 2026-11-03 (FOOD-2, the food base numbers): content moved, no token did. The fixture city is
// fed by its hinterland now, so one food hook no longer fires (Summary/Plot Hooks 38 -> 37) and the Outlook
// loses one line (Systems/Outlook 2 -> 1); the Viability panel is the verdict alone (SHORT_PANELS).
// ── RE-MEASURED 2026-11-03 (lane WIRING-2, at the composed tip 71541a9e6): content moved, no token did. Three
// views lost one line each, bisected on git-archive exports: Summary/Plot Hooks 37 -> 36 (the HOOKS truth gate
// refuses one false hook on the fixture city; moves at 615def16c), Systems/Defense 26 -> 25 (TRIM X-50, two
// criminal operations that fall to one note print it once; moves at 291e4d876), Systems/Economics 40 -> 39
// (TRIM-2 X-50, the trade-route impact line prints once; moves at 71541a9e6). sub14 follows measured.
// ── RE-MEASURED 2026-11-06 (LANDING-7 lane F, at the landing tip 8e60cb2a5): content moved; every floor holds (zero
// violations). Bisected by stage over the first-parent chain e06899bb6..8e60cb2a5 (the walk run in a scratch worktree
// per probe): d4bf6431c x46-2 thresholds (Institutions 64 -> 63) · 060273d9c hooks-under-stress (Plot Hooks 36 -> 38) ·
// ac09ea83b terrain-pools (Relationships 61 -> 64) · 63bb72785 food-exports (Economics 39 -> 40) · 90dc22f18 x46-3
// budget (Services 97 -> 104, Economics 40 -> 42, Resources 4 -> 2, Defense 26 -> 25) · 6d84aa834 rung1b-f6 budget
// floor (Plot Hooks 38 -> 37, Institutions 63 -> 65, Services 104 -> 109, Relationships 64 -> 61). sub14 follows measured.
// ── RE-MEASURED 2026-11-07 (LANDING-R2, the pool census composed on rung 1's final 1bff51c6d): content moved, no token did;
// every floor holds. Two views, bisected by this file's walk (a probe copy) over the census lineage — rung 1's final and
// the merge base bf263a78d read the old pin; the compose's census-1b merge 0856c09d3 moves both; inside census-1b's
// first-parent line: e152ee220 (census-4 R8, the designer's threshold notes move off the page into the catalogue's own
// field; reached census-1b by the merge 950b75014) Institutions 65 -> 62 · b8fdcd3d5 (census-1e unit 1, the registry goal
// lookup resolves through the one rule: a stable entry under an active crisis is refused and the NPC keeps its role
// goal) NPCs 31 -> 23. sub14 follows measured.
// ── RE-MEASURED 2026-11-09 (SW-B7b, the economy desk's public branch lit; the walk is the SHARED page, `readOnly` with no
// saveId, so the fixture is stamped as its save stamps it): Economics 42 -> 46, Daily Life 0 -> 1; Resources holds (the
// rated `strategicValue` line left, DS-ECO-11's draw stands in its place). No token moved.
// ── RE-MEASURED 2026-11-09 (SW-B7b, the general desk's public branch lit, the same stamped walk): Overview 11/10 -> 12/11,
// Economics 46 -> 47, Outlook 2 -> 3, History 13 -> 15. No token moved.
// ── RE-MEASURED 2026-11-09 (SW-B7b fourth seat, the stressors desk's public branch lit, `stressors:overview`): Overview
// 12/11 -> 13/12 (the crisis card's condition line). No token moved.
// ── RE-MEASURED 2026-11-09 (SW-B7b fourth seat, the defense desk's public branch lit, `defense:*`): Defense 25/25 ->
// 35/35 (the eight lenses' shipped lines; T2-20's static line left). No token moved.
// ── RE-MEASURED 2026-11-09 (SW-B7b fourth seat, the power desk's public branch lit, `power:desk` / `power:governance`):
// Power 29/28 -> 33/32. No token moved.
// ── RE-MEASURED 2026-11-09 (SW-B7b fourth seat, the faith desk's public branch lit, `warFaith:faith`): Faith 1/1 ->
// 2/2. No token moved.
// ── RE-MEASURED 2026-11-10 (STYLE-2-MERGE point 25, URBAN-FIX B-P1 1b3436acd composed with SW-B7b's lit general desk): the
// licence row passes the fixture town's receipt, so DS-GEN-11's contradiction line leaves the Outlook: Outlook 3/3 -> 2/2.
// Green on the lane alone (its base predates the lit desk); confirmed by removing the row in the stage. No token moved.
// ── RE-MEASURED 2026-11-12 (STYLE-2-MERGE-8): no token moved; the COHERENCE-QUARREL merge d4723749a (STYLE-2-MERGE point 42; lane/coherence-quarrel-2026-11-11 at 1c7b5786c, record
// docs/shift-records/2026-11-12-style-2-merge-42-coherence-quarrel.json) draws ONE hook per quarrel from the issue's own hooks, so
// the fixture town's quarrel hooks print two fewer lines: Summary/Plot Hooks 89 -> 87; every other view holds. Re-keyed BY IDENTITY
// at the merge by the chair's ruling on STOP 42 (2026-11-12), measured by this file's own walk.
// ── RE-MEASURED 2026-11-12 (COHERENCE-POWERS-4, the lane's whole suite; bisected per view by this file's own walk at every
// first-parent commit of lane/coherence-powers-2026-11-11 that touches src): no token moved; every line uses proseFontSize or
// chromeFontSize and the floors arm reads zero violations. The dual-hat law's cast moves the fixture city's lines:
// rule A, 23a2015d4 (World/NPCs +3, World/Relationships +1 prose +1 chrome); the dual hat, e0c8bb357 (NPCs +1, Relationships
// +1 chrome); cure (i), 04334d6ef, the office face no longer minted beside the leading house (NPCs -7, Relationships -2 prose
// -5 chrome, Summary/Overview +1 chrome line, one Plot Hooks prose line now judged chrome, Systems/Institutions +1 prose); the
// two hats on the seat row, 4509d4add (Systems/Power +1 prose). F3 (c67c8319e) and every other lane commit move nothing.
// Desktop: Overview 13 -> 14, Institutions 71 -> 72, Power 33 -> 34, NPCs 284 -> 281, Relationships 178 -> 174.
// ── RE-MEASURED 2026-11-13 (COHERENCE-POWERS-5, bisected by this file's own walk at each of the fifth seat's commits that
// touch src, 463eb0b04 green): the N1 commit, c0b46646e, alone moves a count — the fixture city's seat-holder now always
// carries its seat line on the card (World/NPCs +1 prose); no later commit moves a count; no token moved; the floors arm
// reads zero violations.
// Desktop: NPCs 281 -> 282.
// ── RE-MEASURED 2026-11-13 (STYLE-2-MERGE point 47, the COHERENCE-AGREE merge 22cc9ef7d; §2f's NAMED CLASS 1, its three checks):
// no token moved; the floors arm reads zero violations and every sub-12 count reads 0, mobile and desktop. Only views that print
// a leaf the lane declares move, each in the declared direction and by EXACTLY the lane's own movement at its tip 69b53decd
// (measured there against its base): Summary/Overview +1 prose, Summary/Plot Hooks +2 prose, Systems/Economics -1 chrome,
// World/History +1 prose — views that print families the draft declares (the summary's economy and situation, the plot hooks,
// the trade cards, the history); the single lines themselves are not traced here.
// Desktop: Overview 14 -> 15, Plot Hooks 87 -> 89, Economics 47 -> 46, History 15 -> 16.
// ── RE-MEASURED 2026-11-14 (JOIN-3, THE TRUE JOIN; the same compose by cause, the same trees and lanes as the mobile note):
// Desktop: Overview 15/14 -> 16/15 (coherence-upkeep), Defense 35 -> 34 and Services 104 -> 103 (coherence-upkeep), NPCs 280 -> 285
// (powers +5, r2-code-b -2), Relationships 174/172 -> 175/173 (powers +1); Plot Hooks 89 (r2-code-a -1, powers +1). No token moved.
// ── RE-MEASURED 2026-11-15 (TAIL-CLOSE-DOORS-1, ruling V14, the joined line at 04149c5ef):
// Desktop (measured/sub14): Overview 16/15 -> 18/17, Defense 34 -> 35, Economics 45 -> 43, Institutions 72 -> 74, Magic 5 -> 3,
// Power 34/33 -> 33/32, Services 103 -> 104, History 16 -> 18, NPCs 285 -> 284, Relationships 175/173 -> 176/174; desktop is not
// floored, so neither count is a below-floor count.
// cause notes (the declared moves named by TAIL-CLOSE-DISPLAY-1's hand-back, not traced line by line): Economics and Magic, the
// economy family's declared moves (TAIL-DEFECON-2 df2fa5ca / 5f67f382, TAIL-DEFECON-3 2ac50c55; the magic note's one home
// 6e36000a and 56f73d7ec); Institutions and Services, TAIL-SERVICES S1/S5 (73291c8e: the ordinary-times and short lines);
// Defense, R3-TABS-4 F2/F7 (2b7f6199) and the defence lines' families; Overview, History, Power, NPCs and Relationships: the
// joins' births from JOIN-1 · 3 (e20a60e0) on. No token moved.
// ── RE-MEASURED 2026-11-18 (CLOSE-DOORS-1B, the close of 2026-11-18, at the merged tree 238d030c2): sub12 0 in every view and
// the floors arm reads zero violations. Mobile: Institutions prose 73 -> 71, Services prose 103 -> 102; desktop: Institutions
// measured/sub14 74 -> 72, Services 104 -> 103; nothing else moved. Cause, measured by this walk at every first-parent landing
// that touches src/ from 600b7683a (each probe at its own tree): Services +1 at JOIN-16 point 6 (BAR5-CHAINS 027ead2b8), +2 at
// JOIN-17 point 5 (BAR6-MARKS a010f4f9c, Institutions +1 there), Institutions -1 at point 8 (BAR6-PEOPLE 57a3bda67), then at
// point 21 (BIRTH-1 edb5cae92) Institutions -2 and Services -4: the figures hold from there to the tip. No token moved.
// ── RE-MEASURED 2026-11-20 (PAGE-1 OUTPUT, F3b), out of this walk's own red run: desktop Systems/Economics measured/sub14
// 43 -> 44, mobile prose 37 -> 38. Cause: the Economics header's "n/100" Output chip (suppressed on this walk's town) leaves
// and the one line saying the output in words (domain/display/outputInWords.js, proseFontSize) prints under the prosperity
// word. Nothing else moved; no token moved; sub12 0.
// ── RE-MEASURED 2026-11-20 (PAGE-4 PIN-FIX), out of this walk's own red run at the lane's tip; bisected by this walk at the
// lane's first-parent merges (a67e1b502 green; fe1ff5410; fdec4d96f; cf997215b moves nothing more). Desktop: World/NPCs 284 -> 293
// (CARD, fe1ff5410: the card's Standing rows and the plain-words tie lines, "<name> holds a tie to them: …"); Systems/Magic 3 -> 4
// (MAGIC, fdec4d96f: the headline's caption, "Magic in the world at large, not the city's own:", data-testid magic-headline-scope).
// The caption was printed at chromeFontSize(FS.xs) and read 12px PROSE on the phone, under the floor; PIN-FIX prints it at
// proseFontSize(FS.xs) (identity on desktop, so no desktop size moved). Nothing else moved; no token moved; sub12 0.
// ── RE-MEASURED 2026-11-20 (TRAD-1, CTR9): World/Traditions measured/sub14 1 -> 5. CAUSE: the description under each
// tradition (domain/traditions/traditionDescription.js), one new prose line on each of the fixture's four cards; nothing
// else moved.
// -- RE-MEASURED 2026-12-21 (FIX 3, SEAT-FIX-3 (b)(5), each baseline a commit of its own; desk: measured/sub14): THE WALK CHANGED, no token moved by it.
// The walk renders the maker's own saved page (FIX 2 (b)), reads a line's size by its class through the sheets (sheetReader),
// and measures a ruled short form's own lines (FIX 3 (b)(1)); jsdom computes no case, tracking or weight from the sheets, so
// every line is judged by its inline style and its marker, and chrome reads 0. The Power caption takes the prose floor at a
// phone's width (FIX 3 (b)(3)); the desk floor of 14 (CURES LOOK 1 (12)) holds. No view's count under its floor rose.
// Old -> new: Notes/AI notes (none) -> { measured: 1, sub14: 0 }; Notes/Chronicle { measured: 0, sub14: 0 } -> { measured: 1,
// sub14: 0 }; Notes/DM notes (none) -> { measured: 2, sub14: 0 }; Notes/Versions (none) -> { measured: 2, sub14: 0 };
// Summary/Crisis (none) -> { measured: 12, sub14: 0 }; Summary/Foundations { measured: 1, sub14: 1 } -> { measured: 1, sub14: 0
// }; Summary/Overview { measured: 18, sub14: 17 } -> { measured: 17, sub14: 0 }; Summary/Plot hooks { measured: 89, sub14: 89 }
// -> { measured: 88, sub14: 0 }; Systems/Defense { measured: 35, sub14: 35 } -> { measured: 33, sub14: 0 }; Systems/Economics {
// measured: 44, sub14: 44 } -> { measured: 43, sub14: 0 }; Systems/Institutions { measured: 72, sub14: 72 } -> { measured: 162,
// sub14: 0 }; Systems/Magic { measured: 4, sub14: 4 } -> { measured: 2, sub14: 0 }; Systems/Outlook { measured: 2, sub14: 2 }
// -> { measured: 1, sub14: 0 }; Systems/Power { measured: 33, sub14: 32 } -> { measured: 47, sub14: 0 }; Systems/Resources {
// measured: 1, sub14: 1 } -> { measured: 1, sub14: 0 }; Systems/Services { measured: 107, sub14: 107 } -> { measured: 105,
// sub14: 0 }; World/Daily life { measured: 8, sub14: 8 } -> { measured: 8, sub14: 0 }; World/Faith { measured: 2, sub14: 2 } ->
// { measured: 2, sub14: 0 }; World/History { measured: 18, sub14: 18 } -> { measured: 18, sub14: 0 }; World/NPCs { measured:
// 294, sub14: 294 } -> { measured: 356, sub14: 0 }; World/Relationships { measured: 180, sub14: 178 } -> { measured: 180,
// sub14: 0 }; World/Rumours & news { measured: 1, sub14: 1 } -> { measured: 11, sub14: 0 }; World/Traditions { measured: 7,
// sub14: 7 } -> { measured: 8, sub14: 0 }; World/War { measured: 1, sub14: 1 } -> { measured: 1, sub14: 0 }.
// ── RE-MEASURED 2026-12-22 (RUN 2), one run, both widths. CAUSE: the fixture town is another birth since the law of the seat, the names
// by people and the pools four times as long, and its pages print the second pass's lines; ten views moved, the sub-14 and sub-12 counts
// stay nought in every one. NOT BISECTED per view. The view "World/Rumours & news" is "World/Rumours" (row 693).
// RE-MEASURED 2026-12-23 (RUN 22), one run, both widths: Summary/Plot hooks 88 -> 86, World/Daily life 8 -> 9, World/History 25 -> 21; the
// sub-14 and sub-12 counts stay nought in every view. CAUSE, read in the record and not in a fold: the settlement's past is another
// since the opening's figures (the past's among them, 3f08e515fe): five events where six stood, two hooks of theirs where six stood.
const DESKTOP_BASELINE = Object.freeze({
  // RE-MEASURED 2026-12-26 (JOIN 7, the joined copy with the front lane in), the same walk, both floors at 0 violations: Summary/Overview 19 -> 20; Summary/Plot hooks 86 -> 87; Systems/Institutions 221 -> 161; Systems/Services 105 -> 100; Systems/Economics 40 -> 32; Systems/Power 48 -> 47; Systems/Defense 40 -> 38; World/NPCs 413 -> 405; World/Relationships 214 -> 212; World/Daily life 9 -> 8; World/History 21 -> 20; World/Rumours 12 -> 11; Notes/Chronicle (none) -> 2; Notes/Versions 3 -> 1.
  // THE CAUSE: words of the lanes, no token and no fold. Read line by line for Institutions, whose count fell most: every house prints; the power of a crisis is no longer told
  // behind every house, so most lines "Backs: ..." are shorter than the 45 letters this walk counts from, and the houses' descriptions are plainer. The Chronicle is a view of its own.
  // RE-MEASURED ONCE at MERGE-TRAIN's final tip (2026-11-09, the allegiance train; BRIEF-MERGE-TRAIN §0.3, GREEN-BASE §4.4's form),
  // the same walk: World/NPCs 220 -> 284, bisected on the desktop walk at the merge points' stages — 220 at the base, CAR1 +3
  // (the hidden-allegiance badge rows, 4e55421ea), CAR2/CAR3 -1, CAR4 +62 (every card's short and long goal, A9 03ff59084); every other
  // view and point 0. The floors arm read one violation first (car 1's badge line at 12px prose), cured before this pin moved.
  // RE-MEASURED ONCE at MERGE-WAVE's GREEN-BASE point (2026-11-08, GREEN-BASE §4.4), the final merged tree: the people car's rows
  // (8dff691f3: World/NPCs 23 -> 220, World/Relationships 61 -> 178, Summary/Plot Hooks 37 -> 88 with the car's one hook per face)
  // and the wave's lines (Systems/Power 22 -> 30, Services 109 -> 104, Resources 2 -> 1, Outlook 1 -> 2; World/Daily Life 1 -> 0,
  // WAVE-RULINGS #37). Per-view attribution to single lanes is PLAUSIBLE (not bisected per view). No desktop FS token moved.
  "Summary/Overview":    { measured: 20, sub14: 0 },
  // T2-25 measured it at 1 under Systems/Causes; X-12 moves it here (BUILD-T1), same count.
  "Summary/Foundations": { measured: 1, sub14: 0 },
  // 37 -> 38 (2026-10-31, the G2 + W2-LINKS composition at the integration merge): one conflict line more in
  // the fixture now that conflict parties are power factions (X-26a); no token moved. Relationships likewise 59 -> 60.
// ── RE-MEASURED 2026-11-10 (STYLE-2-MERGE-4, point 24; SW-8 RENAME-POWERS C9-6 d12e20112, the power generators):
// Plot Hooks 88 -> 89 on both arms. Red on SW-8's own tip b951ce7da and unkeyed there; bisected over the lane: green at
// c85fd3f85, red at d12e20112 (the conflict hooks reworded). No token moved; sub12 0.
  "Summary/Plot hooks":  { measured: 87, sub14: 0 },
  "Systems/Services":    { measured: 100, sub14: 0 }, // 103 -> 107 BH-5f (2026-12-05): the two rows the fixture town offers by its houses (BH), a name and a line each
  "Systems/Institutions": { measured: 161, sub14: 0 }, // T1-14, measured 2026-10-30 by this walk; 62 → 71 OWNER-WORDS-DOSSIER item 1 (2026-11-09): the nine face rows each gain the "Connection:" label, a line of its own
  // 47 -> 40 (2026-10-30, UX consolidation U1, RULINGS-T2 T2-1..T2-8): no desktop token moved; the page lost
  // its duplicates (Economy/Food tiles, the Supply Chains rows, the Resource Exploitation chips, the plot hooks).
  // 46 -> 45 (2026-11-14, R2-CODE-B-7, the merge 0aa0cce00 of the line 976db5b19 into the lane), the two sides' moves composed
  // from the base's 47: the line's 47 -> 46 (point 47, COHERENCE-AGREE, e382be4b3) and the lane's 47 -> 48 -> 46 (R2-CODE-B-3
  // item 2a, the stores' span crosses the measured length; R2-CODE-B-SIDE items 1 and 2, 2ed36a430 and a245e05fb, the chain
  // card's upstream note and its "Import: <a chain's label>" From line left the card). Measured by this walk at the merged tip.
  // 44 -> 43 (RULING 122-B-2 unit 1, b5753e7cc): the fixture city owes (owesDebtShown) and its header drew DS-ECO-1 C3 v1
  // ("With a little left over each year …"), now refused beside a place debt; the pool has no line left, so the header
  // keeps its label and prints no sentence (one of the 45 | 23 empty slots of the unit's measure). No token moved.
  // 43 -> 44 (SURVEY S-B2, 4c0d73d1c: no solvency slot is left empty; THE SURVEY'S JOIN re-records it, the twelfth chair's ruling
  // of 2026-11-30 00:00 UTC; red on the survey's lane b232f0dfc before the join): the fixture city still owes, and its header now
  // draws S-B2's debt line DS-ECO-1 C3 v5, "{settlement} earns a middling living, and what is left at the year's end goes to pay what
  // it owes." (probed: the line 45e4e1f93 prints no header sentence, the join prints C3 v5). One line more; sub14 and sub12 hold in
  // the mobile row and no floor is broken. No token moved.
  "Systems/Economics":   { measured: 32, sub14: 0 },
  // 28 -> 22 (2026-10-30, UX consolidation U5, T2-17..T2-19): Current Tensions, Active Conflicts and the
  // duplicate governing rows left the page; no token moved.
  "Systems/Power":       { measured: 47, sub14: 0 }, // 49 -> 48 the third pass of the words (2026-12-24): a tie that holds no longer says "stable"; // 30 -> 29 OWNER-WORDS-DOSSIER item 3 (2026-11-09): the vignette line and the DS-POW-1/2 readings became one paragraph
  // 28 -> 27 (2026-10-30, UX consolidation U6, T2-20..T2-23): the duplicate order headline, the first-survey
  // beside line, the Economic Backing row and the empty-state line left the page; no token moved.
  // 27 -> 26 (2026-10-30, cure lane T11 U3, VERIFIER F11 / X-2): the fixture town's one order & crime plot
  // hook left the Defense page for the Plot Hooks tab; no token moved (bisected: 317307cc green, 987602c0 moves it).
  // 25 -> 26 (2026-11-04, REGISTERS-4 door 7, measured at the composed tip): DEFENSE-3's X-52 food endurance line
  // (8e9de64b9, the siege reading of the stores) adds one prose line on WIRING-2's re-measure; no token moved.
  "Systems/Defense":     { measured: 38, sub14: 0 },
  // 5 -> 4 (2026-10-30, UX consolidation U2, T2-10): the "Depleted. Consumed locally, export potential
  // reduced" label shortened to "Depleted" and fell under the walk's measuring length; no token moved.
  "Systems/Resources":   { measured: 1, sub14: 0 },
  // 4 -> 5 (2026-09-19, browser pass 3 car 4): the receipt strip's culture line now reads the
  // identity's LABEL ("South-Asian-inspired") instead of a key, so it crosses the walk's
  // forty-five characters and is measured — and it is prose, so it takes the prose floor.
  // 5 -> 2 (2026-10-30, UX consolidation U3, T2-11..T2-14): the coaching caption and the generation receipt
  // (moved to Versions) left the page; no token moved.
  "Systems/Outlook":     { measured: 1, sub14: 0 },
  // 1 -> 2 (2026-10-30, UX consolidation): the posture sentence became a word (T2-26) and the dependence
  // block arrived from Outlook (T2-15): its DS-DEF-9 line (prose) and its stamped title (chrome).
  // 0 -> 4 (2026-11-03, lane MAGIC, chair ruling 2): the dependence block reads the one reliance reading
  // instead of the siege/famine/plague flag, so the fixture's block renders on the public walk: its title
  // (chrome), its static explanation and its chain notes (prose). No token moved.
  // 4 -> 5 (2026-11-12, W2-A-LEAVES, census row 3): the reliance line names its source (" · supplied by …"), so it
  // crosses the walk's forty-five characters and is measured; its 700 weight judges it chrome. No token moved.
  "Systems/Magic":       { measured: 2, sub14: 0 },
  // 282 -> 280 (2026-11-13, R2-CODE-B item 1, composed at the merge 0aa0cce00): two NPC card lines name their house by the
  // seam's house label ("Merchant guilds", not "Merchant guilds (15-40)"), and the shorter line falls under the walk's MIN_CHARS. No token moved.
  // CULTURE-TRUE 127 (U5, the thirteenth chair's 127-2, row B3): the cathedral's label "Cathedral" -> "Great temple" (the NPC card's
  // "… · member of …" line of this city's bishop) measures one more line on the NPC tab; proved by the label alone: with
  // "Cathedral" restored the file passes, with "Great temple" it reads +1. No token moved.
  "World/NPCs":          { measured: 405, sub14: 0 },
  // 60 -> 61 / 58 -> 59 and mobile 58 -> 59 (2026-10-31, G3 at the merge, GS-1): the eight-variant tie lines wrap one
  // line longer in the fixture; no token moved.
  // 176 -> 180 / 174 -> 178 and mobile chrome 36 -> 40 (2026-11-30, CULTURE-TRUE 127, 127-16): this city's dean and bishop are
  // born in the mint forms (U3 (ii)), so eight tie rows name "the senior priest" and "the chief priestess" where they named "the
  // dean" and "the bishop", and the longer words wrap four more lines. Proved against the line 08bbea4e7's own birth of this
  // seed: the same 69 cards, the same 69 ties, the same government; the eight rows differ in those role words only.
  "World/Relationships": { measured: 212, sub14: 0 },
  "World/Faith":         { measured: 2, sub14: 0 },
  // RE-MEASURED 2026-11-22 (DAILY-PAGE-1, the owner's order: the button goes, the engine's lines print): World/Daily Life
  // measured/sub14 1 -> 4, the three engine lines (dawn work, gathering places, child warnings) at the narrative's FS 13.5.
  // RE-MEASURED 2026-11-22 (DAILY-4 unit P, the chair's E110: the page prints all eight public slots): measured/sub14
  // 4 -> 9, the five new lines (outsider impressions, food culture, commoner resentments, unspoken topics, recent changes)
  // at the same FS 13.5; no token moved.
  // RE-MEASURED 2026-11-25 (CLOSE-7 ANCHORS-2, the chair's ruling R24o (1)): measured/sub14 9 -> 8. The cause is R24h (A2's
  // fca95c197, "no food grievance where the page prints the place fed"; green at its parent, red at it, by run): one line, a
  // false food grievance on this fed city (the commoner-resentments slot), is no longer printed. No token moved; no other view moved.
  "World/Daily life":    { measured: 8, sub14: 0 },
  "World/Rumours": { measured: 11, sub14: 0 }, // X-7a launch teaser (BUILD-T1 registers it always)
  "World/War":           { measured: 1, sub14: 0 }, // X-7a launch teaser, same
  // ── RE-MEASURED 2026-11-28 (point 124 K1b): World/Traditions measured/sub14 5 -> 7. CAUSE: the founding traditions key on the
  // town's id (genesis.js, a 0.10.0 birth): this fixed seed's town founds another set, with two more rites; nothing else moved.
  "World/Traditions":    { measured: 8, sub14: 0 },
  "World/History":       { measured: 20, sub14: 0 },
  "Summary/Crisis": { measured: 15, sub14: 0 }, // ADDED (FIX 3): the view is measured since the walk renders the maker's page and reads its short forms
  "GM’s Tab/GM notes": { measured: 2, sub14: 0 }, // ADDED (FIX 3): the view is measured since the walk renders the maker's page and reads its short forms
  "GM’s Tab/Enhancement": { measured: 5, sub14: 0 }, // 6 -> 5 (2026-12-26, THE ENHANCEMENT PAGE anew) // 1 -> 6 (2026-12-26: the question over the field, the count, the save, the line to a reader not signed in, its verb) // ADDED (FIX 3): the view is measured since the walk renders the maker's page and reads its short forms
  "GM’s Tab/Exports": { measured: 2, sub14: 0 }, // ADDED 2026-12-26: the Exports page, read in its short form
  "GM’s Tab/Chronicle": { measured: 2, sub14: 0 },
  "GM’s Tab/Versions": { measured: 1, sub14: 0 }, // 1 -> 3 (VERSIONS, 2026-12-24: the page's two lines, and the one of an empty list) // ADDED (FIX 3): the view is measured since the walk renders the maker's page and reads its short forms
});

/**
 * ⭐ THE MOBILE BASELINE — THE PHONE ARM'S OWN EXACT PIN.
 *
 * ⛔ "ZERO VIOLATIONS" IS NOT A MEASUREMENT, IT IS THE ABSENCE OF ONE (review
 * 13). The phone arm asserted an empty violations list and nothing else, so a
 * surface that stopped rendering satisfied it perfectly — and this file has
 * already been bitten by exactly that: the NPC roster scored ZERO at both widths
 * for its whole life because its cards ship collapsed. The per-view "contributed
 * something" floor catches a view that falls to nothing; it does not catch a
 * view that falls from forty-six lines to one.
 *
 * So the phone walk carries the same exact pin the desktop walk does, in the
 * shape that answers the phone's own question: how many lines were judged PROSE,
 * how many CHROME, and — the two that must be zero and stay zero — how many
 * rendered under 14px and under 12px.
 *
 * ⚠ SUB14 IS NOT THE FLOOR ASSERTION RESTATED, AND IT IS NOT ZERO. A CHROME line
 * at 12px is `sub14` and is perfectly lawful — that is what the chrome floor IS.
 * The seventeen sub14 lines counted here are exactly the dossier's declared
 * furniture sitting between 12 and 14, and freezing the number is what stops one
 * of them silently becoming a paragraph. `sub12` is the one that must stay zero,
 * and it duplicates nothing: the floors compare each line to ITS OWN floor, while
 * this says no line of either class renders under 12px at all.
 *
 * MEASURED, not asserted into existence: prose 372, chrome 18, sub14 17, sub12 0
 * over eighteen views, from the deterministic walk this car cut.
 *
 * Re-measure and re-record ONLY with the shift stated as a deliberate change.
 */
// ── RE-MEASURED 2026-10-01, the urban band (ODQ §934.86): the same fixture town, a re-generated world. Totals prose
// 373 -> 418, chrome 18 -> 13, sub14 15 -> 11, sub12 0 -> 0 (the one that must stay zero stays zero, and every
// line still clears its floor: the floors arm above is green on this walk). Nine views moved, nine hold.
// ── RE-MEASURED 2026-10-30 (cure lane T8): no token moved. Lane T3 consolidated the World group and
// the Chronicle (merge 37d627cd); the Chronicle's 17-character empty state held this walk red at its
// panel wait, so these falls landed unseen. History 19 -> 13 (H5 Recent Events, H7/H9 hooks cut),
// NPCs 45 -> 30 (7a2d1aa5), Relationships -4 (04002886), Traditions 3 -> 1 (a64a02f5), Chronicle 1 -> 0.
// ── RE-MEASURED 2026-10-31 (BUILD-W2-BLOCKLAW, X-18): no token moved. The Overview gains its one routing
// sentence under the identity strip (proseFontSize), one new line: Summary/Overview prose 18 -> 19. The block-law moves
// (X-16) reorder lines and add none; every other view holds.
// ── RE-MEASURED 2026-11-02 (the fifth round, X-35..X-45): the content moved, no token did. The Overview lost
// the spatial layout and its routing line (X-37, X-38); the Institutions tab leads with the description and the
// service doors and gains a Backs row on every house (X-35, X-40, X-45); the ? pills add one chrome line per
// pilled section (X-42); the seat is named (X-43); the flush rule and the trimmed meta lines (X-38, X-44) move
// and drop lines across the Systems tabs. Each number below is what the walk measured on that view today.
// ── RE-MEASURED 2026-11-03 (FOOD-2, the food base numbers): content moved, no token did. The fixture city is
// fed by its hinterland now, so one food hook no longer fires (Summary/Plot Hooks 38 -> 37) and the Outlook
// loses one line (Systems/Outlook 2 -> 1); the Viability panel is the verdict alone (SHORT_PANELS).
// ── RE-MEASURED 2026-11-03 (lane WIRING-2, at the composed tip 71541a9e6): content moved, no token did. Summary/
// Plot Hooks 37 -> 36 (the HOOKS truth gate refuses one false hook), Systems/Defense 24 -> 23 (TRIM X-50, a shared
// criminal note printed once), Systems/Economics 33 -> 32 (TRIM-2 X-50, the trade-route impact line once). The
// sub-floor counts hold.
// ── RE-MEASURED 2026-11-06 (LANDING-7 lane F, at 8e60cb2a5): content moved; sub12 stays zero and the floors arm is
// green. The same six stages as the desktop note: x46-2 (Institutions 63 -> 62), hooks-under-stress (Plot Hooks
// 36 -> 38), terrain-pools (Relationships chrome 2 -> 5), food-exports (Economics prose 32 -> 33), x46-3 budget
// (Services 96 -> 103, Economics 33/7 -> 34/8, Resources 4 -> 2, Defense 24 -> 23, Relationships 59/5 -> 57/7),
// rung1b-f6 floor (Plot Hooks 38 -> 37, Institutions 62 -> 64, Services 103 -> 108, Relationships 57/7 -> 58/3).
// ── RE-MEASURED 2026-11-07 (LANDING-R2, the pool census composed): content moved, no token did; sub12 stays zero and the
// floors arm is green. The same two steps as the desktop note: e152ee220 census-4 R8 (Institutions prose 64 -> 61) and
// b8fdcd3d5 census-1e unit 1 (NPCs prose 30 -> 22); chrome and both sub-floor counts hold.
// ── RE-MEASURED 2026-11-09 (SW-B7b, the economy desk's public branch lit; the fixture now STAMPED as its save stamps it):
// Economics prose 34 -> 38 (the desk's shipped lines; the legacy situationDesc lead left), Daily Life 0 -> 1 (DS-ECO-8);
// the food-security line took the tab's prose floor (proseFontSize), so sub12 stays zero and the floors arm is green.
// ── RE-MEASURED 2026-11-09 (SW-B7b, the general desk's public branch lit): Overview prose 10 -> 11, Economics 38 -> 39
// (DS-GEN-18's craft line), Outlook 2 -> 3, History 13 -> 15; chrome and both sub-floor counts hold.
// ── RE-MEASURED 2026-11-09 (SW-B7b fourth seat, the stressors desk's public branch lit): Overview prose 11 -> 12 (the
// crisis card's condition line); chrome and both sub-floor counts hold.
// ── RE-MEASURED 2026-11-09 (SW-B7b fourth seat, the defense desk's public branch lit): Defense prose 23 -> 33; chrome
// and both sub-floor counts hold.
// ── RE-MEASURED 2026-11-09 (SW-B7b fourth seat, the power desk's public branch lit): Power prose 28 -> 32; chrome and
// both sub-floor counts hold.
// ── RE-MEASURED 2026-11-09 (SW-B7b fourth seat, the faith desk's public branch lit): Faith prose 1 -> 2; chrome and
// both sub-floor counts hold.
// ── RE-MEASURED 2026-11-10 (STYLE-2-MERGE point 25, URBAN-FIX B-P1 1b3436acd composed with SW-B7b's lit general desk): DS-GEN-11's
// contradiction line leaves the fixture town's Outlook: prose 3 -> 2; chrome and both sub-floor counts hold.
// ── RE-MEASURED 2026-11-12 (STYLE-2-MERGE-8): chrome and both sub-floor counts hold (0 in every view); the COHERENCE-QUARREL merge d4723749a (STYLE-2-MERGE point 42; lane/coherence-quarrel-2026-11-11 at 1c7b5786c, record
// docs/shift-records/2026-11-12-style-2-merge-42-coherence-quarrel.json) draws ONE hook per quarrel from the issue's own hooks, so
// the fixture town's quarrel hooks print two fewer lines: Summary/Plot Hooks 89 -> 87; every other view holds. Re-keyed BY IDENTITY
// at the merge by the chair's ruling on STOP 42 (2026-11-12), measured by this file's own walk.
// ── RE-MEASURED 2026-11-12 (COHERENCE-POWERS-4, the lane's whole suite; bisected per view by this file's own walk at every
// first-parent commit of lane/coherence-powers-2026-11-11 that touches src): no token moved; every line uses proseFontSize or
// chromeFontSize and the floors arm reads zero violations. The dual-hat law's cast moves the fixture city's lines:
// rule A, 23a2015d4 (World/NPCs +3, World/Relationships +1 prose +1 chrome); the dual hat, e0c8bb357 (NPCs +1, Relationships
// +1 chrome); cure (i), 04334d6ef, the office face no longer minted beside the leading house (NPCs -7, Relationships -2 prose
// -5 chrome, Summary/Overview +1 chrome line, one Plot Hooks prose line now judged chrome, Systems/Institutions +1 prose); the
// two hats on the seat row, 4509d4add (Systems/Power +1 prose). F3 (c67c8319e) and every other lane commit move nothing.
// Mobile: sub12 0 in every view; sub14 moves only with chrome (Overview 0 -> 1, Plot Hooks 0 -> 1, Relationships 39 -> 36).
// ── RE-MEASURED 2026-11-13 (COHERENCE-POWERS-5, bisected by this file's own walk at each of the fifth seat's commits that
// touch src, 463eb0b04 green): the N1 commit, c0b46646e, alone moves a count — the fixture city's seat-holder now always
// carries its seat line on the card (World/NPCs +1 prose); no later commit moves a count; no token moved; the floors arm
// reads zero violations.
// Mobile: World/NPCs prose 280 -> 281.
// ── RE-MEASURED 2026-11-13 (STYLE-2-MERGE point 47, the COHERENCE-AGREE merge 22cc9ef7d; §2f's NAMED CLASS 1, its three checks):
// no token moved; the floors arm reads zero violations and every sub-12 count reads 0, mobile and desktop. Only views that print
// a leaf the lane declares move, each in the declared direction and by EXACTLY the lane's own movement at its tip 69b53decd
// (measured there against its base): Summary/Overview +1 prose, Summary/Plot Hooks +2 prose, Systems/Economics -1 chrome,
// World/History +1 prose — views that print families the draft declares (the summary's economy and situation, the plot hooks,
// the trade cards, the history); the single lines themselves are not traced here.
// Mobile: Overview prose 12 -> 13, Plot Hooks prose 86 -> 88, Economics chrome 8 -> 7 (sub14 8 -> 7), History prose 15 -> 16.
// ── RE-MEASURED 2026-11-14 (JOIN-3, THE TRUE JOIN on lane/join-2026-11-14; the book's 2n: a LINE-LEVEL compose by cause): this
// file's own walk at the joined tree, the line 976db5b19 and every lane's merged tip (P2.2). Every view's count at the join is the
// line's plus the movement of exactly the lanes that move it at their own tips (r2-code-a, powers-follow-up and coherence-upkeep
// read their own moves red, unkeyed, there): Summary/Overview prose +1 (coherence-upkeep); Summary/Plot Hooks prose -1 (r2-code-a)
// +1 (powers-follow-up); Systems/Defense prose -1 and Systems/Services prose -1 (coherence-upkeep); World/NPCs prose +5
// (powers-follow-up) -2 (r2-code-b); World/Relationships prose +2, chrome -1, sub14 -1 (powers-follow-up); Systems/Economics
// chrome 6 already composed (r2-code-b's merge). No view moved by the join alone; no token moved; sub12 0 and zero violations.
// Mobile: Overview prose 13 -> 14, Defense 34 -> 33, Services 103 -> 102, NPCs 279 -> 284, Relationships prose 138 -> 140,
// chrome and sub14 36 -> 35.
// ── RE-MEASURED 2026-11-15 (TAIL-CLOSE-DOORS-1, ruling V14, the joined line at 04149c5ef): sub12 0 in every view (the
// below-floor count stays 0) and the floors arm reads zero violations. Mobile: Overview chrome 2 -> 4 (sub14 1 -> 3), Defense
// prose 33 -> 34, Economics 39 -> 37, Institutions 71 -> 73, Magic 3 -> 1, Power 33 -> 32, Services 102 -> 103, History chrome
// 0 -> 2 (sub14 0 -> 2), NPCs prose 284 -> 283, Relationships chrome 35 -> 36 (sub14 35 -> 36): sub14 moves only with chrome.
// cause notes (the declared moves named by TAIL-CLOSE-DISPLAY-1's hand-back, not traced line by line): Economics and Magic, the
// economy family's declared moves (TAIL-DEFECON-2 df2fa5ca / 5f67f382, TAIL-DEFECON-3 2ac50c55; the magic note's one home
// 6e36000a and 56f73d7ec); Institutions and Services, TAIL-SERVICES S1/S5 (73291c8e: the ordinary-times and short lines);
// Defense, R3-TABS-4 F2/F7 (2b7f6199) and the defence lines' families; Overview, History, Power, NPCs and Relationships: the
// joins' births from JOIN-1 · 3 (e20a60e0) on. No token moved.
// ── RE-MEASURED 2026-11-20 (PAGE-1 OUTPUT, F3b): Systems/Economics prose 37 -> 38, the output-in-words line (see
// DESKTOP_BASELINE's note). Nothing else moved.
// ── RE-MEASURED 2026-11-20 (PAGE-4 PIN-FIX), the same red run and bisection as DESKTOP_BASELINE's note: World/NPCs prose
// 283 -> 292 (CARD, fe1ff5410: the Standing rows and the plain-words tie lines); Systems/Magic prose 1 -> 2 (MAGIC, fdec4d96f: the
// headline's caption, now at proseFontSize, so the floors arm reads zero violations). Chrome, sub14 and sub12 hold in every view.
// ── RE-MEASURED 2026-11-20 (TRAD-1, CTR9): World/Traditions prose 1 -> 5 (sub14 0, sub12 0: every new line clears the
// floor). CAUSE: the description under each tradition, one prose line on each of the fixture's four cards.
// -- RE-MEASURED 2026-12-21 (FIX 3, SEAT-FIX-3 (b)(5), each baseline a commit of its own): THE WALK CHANGED, no token moved by it.
// The walk renders the maker's own saved page (FIX 2 (b)), reads a line's size by its class through the sheets (sheetReader),
// and measures a ruled short form's own lines (FIX 3 (b)(1)); jsdom computes no case, tracking or weight from the sheets, so
// every line is judged by its inline style and its marker, and chrome reads 0. The Power caption takes the prose floor at a
// phone's width (FIX 3 (b)(3)); the desk floor of 14 (CURES LOOK 1 (12)) holds. No view's count under its floor rose.
// Old -> new: Notes/AI notes (none) -> { prose: 1, chrome: 0, sub14: 0, sub12: 0 }; Notes/Chronicle { prose: 0, chrome: 0,
// sub14: 0, sub12: 0 } -> { prose: 1, chrome: 0, sub14: 0, sub12: 0 }; Notes/DM notes (none) -> { prose: 2, chrome: 0, sub14:
// 0, sub12: 0 }; Notes/Versions (none) -> { prose: 2, chrome: 0, sub14: 0, sub12: 0 }; Summary/Crisis (none) -> { prose: 11,
// chrome: 0, sub14: 0, sub12: 0 }; Summary/Overview { prose: 14, chrome: 4, sub14: 3, sub12: 0 } -> { prose: 17, chrome: 0,
// sub14: 0, sub12: 0 }; Summary/Plot hooks { prose: 88, chrome: 1, sub14: 1, sub12: 0 } -> { prose: 88, chrome: 0, sub14: 0,
// sub12: 0 }; Systems/Defense { prose: 34, chrome: 1, sub14: 1, sub12: 0 } -> { prose: 33, chrome: 0, sub14: 0, sub12: 0 };
// Systems/Economics { prose: 38, chrome: 6, sub14: 6, sub12: 0 } -> { prose: 43, chrome: 0, sub14: 0, sub12: 0 };
// Systems/Institutions { prose: 71, chrome: 1, sub14: 0, sub12: 0 } -> { prose: 162, chrome: 0, sub14: 0, sub12: 0 };
// Systems/Magic { prose: 2, chrome: 2, sub14: 1, sub12: 0 } -> { prose: 2, chrome: 0, sub14: 0, sub12: 0 }; Systems/Outlook {
// prose: 2, chrome: 0, sub14: 0, sub12: 0 } -> { prose: 1, chrome: 0, sub14: 0, sub12: 0 }; Systems/Power { prose: 32, chrome:
// 1, sub14: 0, sub12: 0 } -> { prose: 47, chrome: 0, sub14: 0, sub12: 0 }; Systems/Services { prose: 106, chrome: 1, sub14: 0,
// sub12: 0 } -> { prose: 105, chrome: 0, sub14: 0, sub12: 0 }; World/History { prose: 16, chrome: 2, sub14: 2, sub12: 0 } -> {
// prose: 18, chrome: 0, sub14: 0, sub12: 0 }; World/NPCs { prose: 293, chrome: 1, sub14: 0, sub12: 0 } -> { prose: 356, chrome:
// 0, sub14: 0, sub12: 0 }; World/Relationships { prose: 140, chrome: 40, sub14: 40, sub12: 0 } -> { prose: 180, chrome: 0,
// sub14: 0, sub12: 0 }; World/Rumours & news { prose: 1, chrome: 0, sub14: 0, sub12: 0 } -> { prose: 11, chrome: 0, sub14: 0,
// sub12: 0 }; World/Traditions { prose: 7, chrome: 0, sub14: 0, sub12: 0 } -> { prose: 8, chrome: 0, sub14: 0, sub12: 0 }.
// ── RE-MEASURED 2026-12-22 (RUN 2): the cause as DESKTOP_BASELINE's note of the day; Notes/Versions 1 -> 2 is its ruled short form at a
// phone's width, measured by its own two lines (SHORT_PANELS). The roles under a tie, long enough to be read now, stand at 14 px.
const MOBILE_BASELINE = Object.freeze({
  // RE-MEASURED 2026-12-26 (JOIN 7, the joined copy with the front lane in), the same walk, both floors at 0 violations: Summary/Overview 19 -> 20; Summary/Plot hooks 86 -> 87; Systems/Institutions 221 -> 161; Systems/Services 105 -> 100; Systems/Economics 40 -> 32; Systems/Power 48 -> 47; Systems/Defense 40 -> 38; World/NPCs 413 -> 405; World/Relationships 207 -> 205; World/Daily life 9 -> 8; World/History 21 -> 20; World/Rumours 12 -> 11; Notes/Chronicle (none) -> 2; Notes/Versions 4 -> 3.
  // THE CAUSE: words of the lanes, no token and no fold. Read line by line for Institutions, whose count fell most: every house prints; the power of a crisis is no longer told
  // behind every house, so most lines "Backs: ..." are shorter than the 45 letters this walk counts from, and the houses' descriptions are plainer. The Chronicle is a view of its own.
  // RE-MEASURED ONCE at MERGE-TRAIN's final tip (2026-11-09, the allegiance train; BRIEF-MERGE-TRAIN §0.3, GREEN-BASE §4.4's form),
  // the same walk: World/NPCs 219 -> 283, bisected on the desktop walk at the merge points' stages — 220 at the base, CAR1 +3
  // (the hidden-allegiance badge rows, 4e55421ea), CAR2/CAR3 -1, CAR4 +62 (every card's short and long goal, A9 03ff59084); every other
  // view and point 0. The floors arm read one violation first (car 1's badge line at 12px prose), cured before this pin moved.
  // RE-MEASURED ONCE at MERGE-WAVE's GREEN-BASE point (2026-11-08, GREEN-BASE §4.4), the same walk at 375px: the people car's
  // rows (8dff691f3) and GREEN-BASE's 27b858fd9 (the car's rows on the PROSE floor) with the wave's lines; World/Relationships
  // chrome 3 -> 39 (the car's tie cards' chrome rows, all >= 12px). sub12 stays 0 in every view; the floors arm reads 0 violations.
  "Summary/Overview":    { prose: 20, chrome: 0, sub14: 0, sub12: 0 },
  "Summary/Foundations": { prose: 1, chrome: 0, sub14: 0, sub12: 0 },
  // 37 -> 38 and Relationships 57 -> 58 (2026-10-31, the G2 + W2-LINKS composition at the merge): one conflict
  // line more (X-26a); both sub-floor counts stay where they were.
  "Summary/Plot hooks":  { prose: 87, chrome: 0, sub14: 0, sub12: 0 },
  "Systems/Services":    { prose: 100, chrome: 0, sub14: 0, sub12: 0 }, // 102 -> 106 BH-5f (2026-12-05): the two rows the fixture town offers by its houses (BH), a name and a line each; both clear the floor
  "Systems/Institutions": { prose: 161, chrome: 0, sub14: 0, sub12: 0 }, // 61 → 70 OWNER-WORDS-DOSSIER item 1 (2026-11-09): the nine "Connection:" labels, each at the prose floor
  // prose 39 -> 33 (2026-10-30, UX consolidation U1): the duplicate blocks left the page; no floor moved.
  // chrome 7 -> 6, sub14 7 -> 6 (2026-11-14, R2-CODE-B-7, the merge 0aa0cce00), composed from the base's 39/8/8: the line's
  // chrome 8 -> 7 (point 47, e382be4b3) and the lane's prose 39 -> 40 -> 39, chrome 8 -> 7 (R2-CODE-B-3 item 2a, the stores
  // line; the side items 1 and 2: the upstream note (prose) and the "Import:" From line (chrome) left the card). sub12 holds 0.
  // prose 38 -> 37 (RULING 122-B-2 unit 1, b5753e7cc): the header's refused C3 v1 beside the fixture city's debt (above).
  // prose 37 -> 38 (SURVEY S-B2, 4c0d73d1c, at the survey's join): the header's debt line C3 v5 fills the slot (DESKTOP_BASELINE's note).
  "Systems/Economics":   { prose: 32, chrome: 0, sub14: 0, sub12: 0 },
  // prose 27 -> 21 (2026-10-30, UX consolidation U5): tensions, conflicts and the duplicate rows left.
  "Systems/Power":       { prose: 47, chrome: 0, sub14: 0, sub12: 0 }, // 49 -> 48 the third pass of the words (2026-12-24), as on the desk; // 29 -> 28 OWNER-WORDS-DOSSIER item 3 (2026-11-09): the governance block is one paragraph
  // prose 27 -> 25, chrome 1 -> 2 (2026-10-30, UX consolidation U6): the criminal faction is now one
  // name-and-band chrome line (12px floor, lawful) instead of a description paragraph.
  // prose 25 -> 24 (2026-10-30, cure lane T11 U3, VERIFIER F11 / X-2): the inline order & crime hook is cut.
  // prose 23 -> 24 (2026-11-04, REGISTERS-4 door 7, measured at the composed tip): DEFENSE-3's X-52 food endurance
  // line (8e9de64b9) adds one prose line on WIRING-2's re-measure; the sub-floor counts hold.
  // prose 23 -> 24, chrome 2 -> 1, sub14 2 -> 1 (2026-11-09, SW-8 RENAME-POWERS C1+C2, re-measured at the lane's
  // C2 tip): the criminal line's label "Criminal faction:" became "Underworld:" (C2), one chrome row fewer at
  // 375px (the shorter line falls under MIN_CHARS), and one prose line more, PLAUSIBLY the renamed "Rival
  // Gangs" operation taking its own gang note (C1) where it shared the catch-all (not bisected);
  // sub12 stays 0 and the floors arm reads 0 violations.
  // STYLE-2-MERGE point 24: composed with SW-B7b's Defense +10 (33 at point 23): prose 33 -> 34, chrome 1, sub14 1.
  "Systems/Defense":     { prose: 38, chrome: 0, sub14: 0, sub12: 0 },
  // chrome 1 -> 0 (2026-10-30, UX consolidation U2): the long Depleted label is now one word.
  "Systems/Resources":   { prose: 1, chrome: 0, sub14: 0, sub12: 0 },
  // prose 5 -> 2 (2026-10-30, UX consolidation U3): the caption and the receipt left the page.
  "Systems/Outlook":     { prose: 1, chrome: 0, sub14: 0, sub12: 0 },
  // prose 1, chrome 0 -> 1 (2026-10-30, UX consolidation): the dependence block's line and its title.
  // prose 0 -> 3, chrome 0 -> 1 (2026-11-03, lane MAGIC, chair ruling 2): the dependence block reads the one
  // reliance reading; its title is the 12px chrome line, its explanation and chain notes take the prose floor.
  // chrome 1 -> 2 (2026-11-12, W2-A-LEAVES, census row 3): the reliance line names its source, crosses the walk's
  // forty-five characters and is measured, chrome by its 700 weight at the prose size (sub14 and sub12 hold).
  "Systems/Magic":       { prose: 2, chrome: 0, sub14: 0, sub12: 0 },
  // prose 281 -> 279 (2026-11-13, R2-CODE-B item 1, composed at the merge 0aa0cce00): the same two NPC card lines, shorter by
  // the count range, fall under MIN_CHARS; sub12 stays 0 and the floors arm reads 0 violations.
  // CULTURE-TRUE 127 (U5, the thirteenth chair's 127-2, row B3): the cathedral's label "Cathedral" -> "Great temple" (the NPC card's
  // "… · member of …" line of this city's bishop) measures one more line on the NPC tab; proved by the label alone: with
  // "Cathedral" restored the file passes, with "Great temple" it reads +1. No token moved.
  "World/NPCs":          { prose: 405, chrome: 0, sub14: 0, sub12: 0 },
  "World/Relationships": { prose: 205, chrome: 7, sub14: 0, sub12: 0 }, // 36 -> 40 (CULTURE-TRUE 127): the desktop row's note
  "World/Faith":         { prose: 2, chrome: 0, sub14: 0, sub12: 0 },
  // RE-MEASURED 2026-11-22 (DAILY-PAGE-1): World/Daily Life prose 1 -> 4, the three engine lines at proseFontSize (sub14 0,
  // sub12 0: every new line clears the floor).
  // RE-MEASURED 2026-11-22 (DAILY-4 unit P, E110): prose 4 -> 9, the five new public lines at proseFontSize (sub14 0,
  // sub12 0; the fixture's owner read carries no owner-only line, so its mark adds no chrome row).
  // RE-MEASURED 2026-11-25 (CLOSE-7 ANCHORS-2, R24o (1)): prose 9 -> 8. The cause is R24h (fca95c197): the false food grievance
  // leaves the commoner-resentments slot; sub14 0 and sub12 0 hold; no other view moved.
  "World/Daily life":    { prose: 8, chrome: 0, sub14: 0, sub12: 0 },
  "World/Rumours": { prose: 11, chrome: 0, sub14: 0, sub12: 0 },
  "World/War":           { prose: 1, chrome: 0, sub14: 0, sub12: 0 },
  // ── RE-MEASURED 2026-11-28 (point 124 K1b): World/Traditions prose 5 -> 7, sub14 and sub12 still 0. CAUSE: as DESKTOP_BASELINE's.
  "World/Traditions":    { prose: 8, chrome: 0, sub14: 0, sub12: 0 },
  "World/History":       { prose: 20, chrome: 0, sub14: 0, sub12: 0 },
  "Summary/Crisis": { prose: 14, chrome: 0, sub14: 0, sub12: 0 }, // ADDED (FIX 3): the view is measured since the walk renders the maker's page and reads its short forms
  "GM’s Tab/GM notes": { prose: 2, chrome: 0, sub14: 0, sub12: 0 }, // ADDED (FIX 3): the view is measured since the walk renders the maker's page and reads its short forms
  "GM’s Tab/Enhancement": { prose: 6, chrome: 0, sub14: 0, sub12: 0 }, // ADDED (FIX 3): the view is measured since the walk renders the maker's page and reads its short forms
  "GM’s Tab/Exports": { measured: 2, sub14: 0 }, // ADDED 2026-12-26: the Exports page, read in its short form
  "GM’s Tab/Chronicle": { prose: 2, chrome: 0, sub14: 0, sub12: 0 },
  "GM’s Tab/Versions": { prose: 3, chrome: 0, sub14: 0, sub12: 0 }, // 2 -> 4 (VERSIONS, 2026-12-24: the head and the page's three lines) // ADDED (FIX 3): the view is measured since the walk renders the maker's page and reads its short forms
});

describe('THE PHONE FLOORS — every dossier view', () => {
  test(`every line in every tab clears its floor (prose ${PHONE_PROSE_FLOOR}px, chrome ${PHONE_CHROME_FLOOR}px) at phone width`, async () => {
    // THE MAKER'S OWN SAVED PAGE (FIX 2, the chair's answer (b)), as SettlementDossierHero draws it: readOnly with its saveId.
    const { container } = render(<OutputContainer settlement={town} readOnly saveId="save-1" />);
    const { violations, visited, measured, perView, markerAbuse, routes, unresolved } = await walkEveryView(container, 390, { maker: true });

    // ── ANTI-VACUITY, asserted before the floors ─────────────────────────────
    expect(visited.length, `the walk visited ${visited.length} views: ${visited.join(', ')}`)
      .toBeGreaterThanOrEqual(MIN_VIEWS);
    expect(new Set(visited).size, 'the walk revisited a view instead of moving on')
      .toBe(visited.length);
    expect(unresolved, `\n${unresolved.length} line(s) whose size could not be resolved; a line unresolved FAILS:\n${unresolved.join('\n')}\n`)
      .toEqual([]);
    // EVERY VIEW MEASURES AT LEAST ONE LINE (FIX 2, the chair's answer (b)): EMPTY_VIEWS no longer excuses a view; it is
    // quoted in the report so its reason is read beside the red.
    const silent = visited.filter(v => perView[v].prose + perView[v].chrome === 0)
      .map(v => (EMPTY_VIEWS[v] ? `${v} (EMPTY_VIEWS says: ${EMPTY_VIEWS[v]})` : v));
    expect(
      silent,
      `\n${silent.length} view(s) contributed NO measured line. Either the surface stopped `
      + 'rendering, or its prose is behind something the walk does not open — find out '
      + `which, and add it to EMPTY_VIEWS with the reason only if the emptiness is real:\n  ${silent.join('\n  ')}\n`,
    ).toEqual([]);
    expect(measured, 'the whole walk measured almost nothing').toBeGreaterThan(MIN_VIEWS);

    // ⛔ THE WALK MUST HAVE OPENED SOMETHING ONE AT A TIME. Every state after the
    // first exists because a single-valued accordion pushed a row shut, and the
    // roster tabs are full of them. An empty record means the second half of the
    // walk did nothing and the coverage is back to being a click order.
    // RE-AIMED (FIX 3): `> 0` -> `=== 0`, the same line's new value. The Power tab was switched in place to the register
    // (76976ceea8, TABS SWITCH F 1, T-19 point 2): its powers and roster are folds drawn as <details>, whose content stands in
    // the document open or shut, so no single-valued accordion is left on the dossier. A single-valued accordion that returns
    // reds this line, and the walk's second pass, which stands, is to be proved again on it.
    const openedOneAtATime = Object.values(routes).reduce((n, r) => n + r.length, 0);
    expect(
      openedOneAtATime,
      `the walk opened ${openedOneAtATime} row(s) one-at-a-time across ${visited.length} views; the dossier holds no `
      + 'single-valued accordion since the Power tab became the register (76976ceea8): re-prove the second pass on the one that returned',
    ).toBe(0);

    // ── THE DECLARED-CHROME MARKER, BOUNDED ──────────────────────────────────
    expect(
      markerAbuse,
      `\n${markerAbuse.length} element(s) carry data-sf-chrome where the marker is refused. `
      + 'It declares that a line is furniture no stylesheet betrays; it may not be stamped on a '
      + 'sentence, and it may not be stamped on a wrapper (there it claims a whole subtree). '
      + 'Move the size down to the lines that are really furniture, or drop the marker and let '
      + 'the shape tests judge it:\n'
      + `${markerAbuse.join('\n')}\n`,
    ).toEqual([]);

    // ── THE FLOORS ───────────────────────────────────────────────────────────
    const report = violations
      .map(v => `  ${v.size}px < ${v.floor}px  [${v.kind}]  ${v.view}  ::  ${v.text}`)
      .join('\n');
    expect(
      violations,
      `\n${violations.length} line(s) render below their phone floor.\n`
      + `Wrap prose in proseFontSize(<the desktop FS token>, mobile) and chrome in `
      + 'chromeFontSize(...) from src/design/proseScale.js, binding `mobile` once per '
      + 'component with useIsMobile() above any early return:\n'
      + `${report}\n`,
    ).toEqual([]);

    // ── THE EXACT PIN, so a surface cannot go 46 -> 1 and stay green ──────────
    expect(
      perView,
      '\nMOBILE_BASELINE mismatch. Each row counts the lines this view gave a reader at 375px, '
      + 'split by the class each was judged as, with the two sub-floor counts that must stay zero.\n'
      + 'A number that FELL means a surface stopped rendering or a fold stopped opening — which '
      + '"zero violations" cannot see. A number that ROSE means new lines; say so.\n'
      + 'Deliberate? Re-measure, re-record MOBILE_BASELINE in the same car, and name the cause in '
      + 'the commit message.\n',
    ).toEqual(MOBILE_BASELINE);
  }, 240_000);

  test('desktop is untouched — the SAME walk, pinned to DESKTOP_BASELINE', async () => {
    installMatchMedia(false);
    const { container } = render(<OutputContainer settlement={town} readOnly saveId="save-1" />);
    const { visited, perView, unresolved } = await walkEveryView(container, 1440, { maker: true });

    expect(visited.length).toBeGreaterThanOrEqual(MIN_VIEWS);
    expect(unresolved, `a line unresolved FAILS:\n${unresolved.join('\n')}`).toEqual([]);
    expect(
      desktopShape(perView),
      `\nDESKTOP_BASELINE mismatch. Each number counts lines rendered ABOVE the breakpoint, `
      + `so a diff means an FS token, a fold or a surface moved on desktop — which `
      + `proseFontSize/chromeFontSize (identity when mobile===false) must never do.\n`
      + `Deliberate? Re-measure, re-record DESKTOP_BASELINE in the same car, and name the `
      + `moved token in the commit message.\n`,
    ).toEqual(DESKTOP_BASELINE);

    // THE DESK FLOOR OF 14 (CURES LOOK 1 (12)): the desk now renders no line below 14px either. RE-AIMED (FIX 3, SEAT-FIX-3
    // (b)(4)): "sub14 above 0" -> "sub14 equal to 0", the stronger anchor. Derived from the pin above rather than asserted
    // loosely, so the two can never disagree about the same run.
    const sub14 = Object.values(perView).reduce((n, v) => n + v.sub14, 0);
    expect(sub14, 'the desk renders a line below 14px: the desk floor of 14 (CURES LOOK 1 (12)) is broken')
      .toBe(0);
  }, 240_000);

  // ADDED (FIX 2, the chair's answer (b)): THE SHARED PAGE, `readOnly` with no save, at phone width, on its own floor of views.
  test(`the shared page: every line clears its floor at phone width, over at least ${SHARED_MIN_VIEWS} views`, async () => {
    const { container } = render(<OutputContainer settlement={town} readOnly />);
    const { violations, visited, perView, unresolved } = await walkEveryView(container);
    expect(visited.length, `the walk visited ${visited.length} views: ${visited.join(', ')}`).toBeGreaterThanOrEqual(SHARED_MIN_VIEWS);
    expect(new Set(visited).size, 'the walk revisited a view instead of moving on').toBe(visited.length);
    expect(unresolved, `\n${unresolved.length} line(s) whose size could not be resolved; a line unresolved FAILS:\n${unresolved.join('\n')}\n`)
      .toEqual([]);
    expect(violations.map(v => `${v.size}px < ${v.floor}px [${v.kind}] ${v.view} :: ${v.text}`)).toEqual([]);
    const silent = visited.filter(v => perView[v].prose + perView[v].chrome === 0);
    expect(silent, `every view measures at least one line; these measured none:\n  ${silent.join('\n  ')}`).toEqual([]);
  }, 240_000);
});

// CURES LOOK 2, unit (29): with its two switches off, a settlement's page registers neither the War nor the Faith tab.
test('with the War and Faith switches off, the page registers neither tab (CURES LOOK 2, unit (29))', () => worldTabsHiddenCase());
import { storedGroupingOfPrinted } from '../../src/data/categoryVocabulary.js'; // SPELLING 2, unit (ii): the view keeps its stored key ('Systems/Defense')
