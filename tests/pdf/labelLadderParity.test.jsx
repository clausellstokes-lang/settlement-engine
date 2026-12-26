/** @vitest-environment jsdom */
/**
 * labelLadderParity.test.jsx — ONE WORD, ONE SPELLING, ON BOTH SURFACES.
 *
 * ── THE DEFECT THIS EXISTS FOR (owner order "impliment every fix", 2026-09-18) ────────
 * The label ladder descended the screen's rung-2 and rung-3 labels to sentence case. The
 * paid PDF did not follow for one day, and in that day a DM read "Strong" on the Defense
 * tab and "STRONG" in the document they had paid for — the same settlement, the same
 * derivation, two spellings. Screen and print are projections of ONE model; a divergence in
 * the WORD is the estate's oldest law broken in its most expensive place.
 *
 * ── WHY THE CAPITALS HID IT ──────────────────────────────────────────────────────────
 * Two different mechanisms, and only one of them greps:
 *
 *   BY CALL   `.toUpperCase()` at the render site, or a `type.label` spread whose
 *             `textTransform: 'uppercase'` shouted a word the call had already cased.
 *   BY SOURCE the frozen vocabularies are DECLARED in capitals — `scoreBand` returns
 *             'STRONG' / 'ADEQUATE' / 'WEAK' / 'CRITICAL' and `defenseScoreBands.js` says
 *             of them "the frozen four; never extend". `DefenseSecurity` printed
 *             `{row.status}` through a style with no transform at all, so the page shouted
 *             with no `.toUpperCase()` anywhere in the expression to find.
 *
 * The second class is why this file asserts the RENDERED word rather than scanning source
 * for a transform: a source scan finds the first class and is blind to the second.
 *
 * ── WHAT IT ASSERTS, AND WHY IT IS NOT A TAUTOLOGY ───────────────────────────────────
 *   PARITY    for every fixture town, every band/status word the PDF prints is the word the
 *             SCREEN prints, CHARACTER FOR CHARACTER — compared case-sensitively, because
 *             a case-insensitive compare is precisely the assertion that would have passed
 *             all through the defect.
 *   SILENCE   no rendered PDF text leaf that is a band/status word equals its own
 *             `toUpperCase()`, anchored on the section having rendered real text.
 *   SOURCE    the frozen vocabularies are still frozen — `scoreBand` still returns capitals.
 *             The ladder re-cases at the RENDER rung and never at the source, and an arm
 *             that did not check this would pass just as happily if someone "fixed" it by
 *             editing the constant, which would silently move the public projection and the
 *             engine with it.
 *
 * The screen side is a REAL RENDER through `@testing-library/react`, not a re-derivation:
 * the point is what the two surfaces print, so asking the model twice would agree with
 * itself whatever the renderers did.
 *
 * ⛔ THE TREE, NEVER THE BYTES, on the print side — the estate's recorded law for this
 * question (`tests/pdf/pdfFieldManifest.walker.test.js`: react-pdf's `renderToBuffer` is
 * non-deterministic at the byte level). Every chapter is a plain hook-free function of its
 * props, so executing one IS rendering it. The walker below does not swallow: a chapter
 * that throws fails the arm that walked it, because a crashed chapter and a silent one must
 * never look alike.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import React from 'react';
import { afterEach, beforeAll, describe, expect, test } from 'vitest';
import { cleanup, render } from '@testing-library/react';

import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { normalizeSettlement } from '../../src/domain/normalizeSettlement.js';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { statusCase, tokenCase } from '../../src/domain/display/labelCase.js';
import { viabilityVerdict } from '../../src/domain/display/viabilityVerdict.js';
import { scoreBand } from '../../src/domain/display/defenseScoreBands.js';
import { deriveSystemState } from '../../src/domain/state/deriveSystemState.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { serviceLabel } from '../../src/domain/display/servicesDisplay.js';

// ── THE PRINT SIDE ───────────────────────────────────────────────────────────────────
import { SystemStateSnapshot } from '../../src/pdf/sections/SystemStateSnapshot.jsx';
import { DefenseSecurity } from '../../src/pdf/sections/DefenseSecurity.jsx';
import { EconomicsTrade } from '../../src/pdf/sections/EconomicsTrade.jsx';
import { IdentityDailyLife } from '../../src/pdf/sections/IdentityDailyLife.jsx';
import { Services } from '../../src/pdf/sections/Services.jsx';
// ── THE THREE PER-SITE SUBJECTS (car 5c) ─────────────────────────────────────────
// Each is addressed DIRECTLY rather than through the four-chapter walk above, because
// each carries one word at two different rungs and a by-word verdict cannot tell the
// rungs apart. See the describe block at the foot of this file.
import { ViabilityAssessment } from '../../src/pdf/sections/ViabilityAssessment.jsx';
import { SupplyChainFlow } from '../../src/pdf/sections/SupplyChainFlow.jsx';
import { Institutions } from '../../src/pdf/sections/Institutions.jsx';

// ── THE SCREEN SIDE, rendered as a DM sees it ────────────────────────────────────────
import { OverviewTab } from '../../src/components/new/tabs/OverviewTab.jsx';
import { DefenseTab } from '../../src/components/new/tabs/DefenseTab.jsx';
import SubstrateTab from '../../src/components/new/tabs/SubstrateTab.jsx';
import ReadSystemStateBar from '../../src/components/settlement/ReadSystemStateBar.jsx';
import { type } from '../../src/pdf/theme.js';
import ServicesTab from '../../src/components/new/tabs/ServicesTab.jsx';
import PlotHooksTab from '../../src/components/new/tabs/PlotHooksTab.jsx';
import SummaryTab from '../../src/components/new/SummaryTab.jsx';
import { EconomicsTab } from '../../src/components/new/tabs/EconomicsTab.jsx';
import { ViabilityTab } from '../../src/components/new/tabs/ViabilityTab.jsx';

/**
 * Towns chosen to light different band ladders; every one is a FRESH generation, so no
 * fixture can go stale against a generator that moved.
 * @type {ReadonlyArray<readonly [string, Record<string, string>, string]>}
 */
const CASES = Object.freeze([
  ['town', { settType: 'town', culture: 'germanic', terrain: 'river', tradeRouteAccess: 'road' }, 'ladder-parity-town'],
  ['city', { settType: 'city', culture: 'mediterranean', terrain: 'coastal', tradeRouteAccess: 'port' }, 'ladder-parity-city'],
]);

/**
 * THE FROZEN STATUS VOCABULARIES, transcribed rather than imported wherever transcribing
 * is possible.
 *
 * ⭐ TWO SPELLINGS OF ONE LADDER IS THE POINT. `scoreBand`'s four are imported through the
 * function (the SOURCE arm below proves the constant still shouts), but the words are also
 * written out here, from `defenseScoreBands.js`'s own "the frozen four". An arm that only
 * imported would agree with the module whatever it said.
 * @type {ReadonlyArray<string>}
 */
const SHOUTED_STATUS_WORDS = Object.freeze([
  'STRONG', 'ADEQUATE', 'WEAK', 'CRITICAL',          // scoreBand — the frozen four
  'STABLE', 'STRAINED', 'VULNERABLE',                 // domain/state/bands.js BAND_COLOR keys
  'COLLAPSED', 'SURPLUS',                             // causalState CAUSAL_BANDS
  'RAMPANT', 'ACUTE', 'ELEVATED', 'CONTAINED', 'NEGLIGIBLE', // the lower-is-better terms
]);

/**
 * THE RUNG-2 FIELD-NAME VOCABULARIES, in the case they used to reach the page in.
 *
 * Three group-header families that were shouting on BOTH surfaces, transcribed from their
 * own declaration sites: the service-category labels (since RS-14 ONE map,
 * `servicesDisplay.js :: SERVICE_LABELS`, which both `tabConstants.Ts` and the PDF's card
 * titles read; the PDF's retired shorter words stay listed so a revert to them, shouting,
 * is still caught), `supplyChainData.js`'s need labels, and `PlotHooks.jsx`'s `SOURCE_LABELS`.
 * @type {ReadonlyArray<string>}
 */
const SHOUTED_FIELD_NAMES = Object.freeze([
  // Service categories: the one spelling (RS-14), then the PDF's retired shorter words.
  'LODGING', 'FOOD & DRINK', 'GOODS & CRAFTS', 'EQUIPMENT', 'INFORMATION', 'HEALING', 'ENTERTAINMENT',
  'EMPLOYMENT', 'MAGICAL SERVICES', 'TRANSPORTATION', 'LEGAL & FINANCIAL',
  'CRIMINAL SERVICES', 'MAGIC', 'TRANSPORT', 'LEGAL', 'CRIMINAL',
  // Supply-chain need groups.
  //
  // ⛔ 'FOOD SECURITY' IS DELIBERATELY ABSENT, and the reason is a defect class rather than
  // an oversight. The dossier uses those two words at TWO DIFFERENT RUNGS: as the chain
  // group header cured here, and as `EconomicsTrade:199`'s CHAPTER EYEBROW, which is rung 1
  // and keeps its capitals by the ruling. A vocabulary arm judges a leaf by its word alone,
  // so it cannot tell the two apart and would convict the eyebrow for being correct. The
  // estate has met this before — the screen ladder's DefenseTab row "passed only because
  // the band shouted" once two ladders overlapped — and its answer was to address the
  // ELEMENT rather than disambiguate by case. The other nine need labels carry the pin;
  // resolving this one needs a structural handle on the group header, which is recorded
  // rather than bodged.
  'RAW MATERIALS & FUEL', 'MANUFACTURING & CRAFTS', 'DEFENSE & SECURITY',
  'TRADE & ENTREPÔT', 'KNOWLEDGE & INFORMATION', 'RELIGION & CIVIC',
  'ENTERTAINMENT & CULTURE', 'ARCANE & MAGICAL', 'CRIMINAL ECONOMY',
  // Plot-hook source chips. 'NPC' is deliberately in this list and is deliberately NOT a
  // defect — see LADDER_WORDS.
  'NPC', 'CONFLICT', 'UNDERWORLD', 'CRISIS', 'TENSION', 'RELATIONSHIP', 'HISTORY',
  // The service-row status pill (`supplyShown.js`), whose print twin
  // (`Services.jsx`) already spoke these words while the screen shouted them.
  'IMPAIRED', 'REDUCED',
]);

/**
 * EVERY WORD THIS LADDER GOVERNS THAT IS ACTUALLY SHOUTING — and the filter is the point.
 *
 * ⛔ AN INITIALISM IS NOT A SHOUT. `tokenCase('NPC')` is 'NPC': the ladder preserves it on
 * purpose, and an arm that convicted every all-caps leaf would red on the one word the
 * ladder exists to protect. So a vocabulary entry counts as shouting only where the ladder
 * would actually change it. This is computed rather than hand-maintained, so adding an
 * initialism to `labelCase.js` cannot leave a stale exception behind in this file.
 * @type {ReadonlyArray<string>}
 */
const LADDER_WORDS = Object.freeze(
  [...SHOUTED_STATUS_WORDS, ...SHOUTED_FIELD_NAMES].filter((w) => tokenCase(w) !== w),
);

/**
 * Every text leaf of a react-pdf element tree WITH THE CASE TRANSFORM THAT WILL BE APPLIED
 * TO IT, each chapter EXECUTED.
 *
 * ⛔ WHY THE TRANSFORM IS CARRIED AND NOT JUST THE TEXT. This lane's defect had two classes
 * and a plain leaf walk can only see one. `{r.label.toUpperCase()}` changes the STRING, so a
 * text-only walker catches it. `{r.label}` inside a style that carries
 * `textTransform: 'uppercase'` leaves the string alone and shouts at render time — invisible
 * to a walker that reads children and ignores styles, which is exactly how nine such sites
 * sat unnoticed under `type.label`. So the effective transform is threaded down the tree and
 * asserted beside the word.
 *
 * Transform INHERITS: react-pdf resolves it like CSS, so a nested Text under a transformed
 * parent is transformed too. `textTransform: 'none'` at a child cancels it, which is how
 * `StateProse` already overrides the `type.label` kicker.
 *
 * Deliberately NOT wrapped in a try: a chapter that throws must fail the arm that walked it,
 * never look like a chapter that printed nothing.
 *
 * @param {unknown} node
 * @param {string} inherited the transform in force at this depth
 * @param {Array<{ text: string, transform: string, fontFamily?: string, fontSize?: number }>} [out]
 * @param {{ fontFamily?: string, fontSize?: number }} [face] the letters in force at this depth
 * @returns {Array<{ text: string, transform: string, fontFamily?: string, fontSize?: number }>}
 */
function collectStyled(node, inherited = 'none', out = [], face = {}) {
  if (node == null || typeof node === 'boolean') return out;
  if (typeof node === 'string' || typeof node === 'number') {
    out.push({ text: String(node), transform: inherited, fontFamily: face.fontFamily, fontSize: face.fontSize });
    return out;
  }
  if (Array.isArray(node)) { for (const n of node) collectStyled(n, inherited, out, face); return out; }
  if (typeof node !== 'object') return out;
  const el = /** @type {{ type?: unknown, props?: Record<string, unknown> }} */ (node);
  if (typeof el.type === 'function') {
    return collectStyled(/** @type {(p: unknown) => unknown} */ (el.type)(el.props), inherited, out, face);
  }
  const next = transformOf(el.props?.style, inherited);
  // the face travels down with the transform (2026-12-26), so a word in capitals can be held to the label's own
  const { fontFamily = face.fontFamily, fontSize = face.fontSize } = /** @type {any} */ (el.props?.style || {});
  return collectStyled(/** @type {{ children?: unknown }} */ (el.props ?? {}).children, next, out, { fontFamily, fontSize });
}

/**
 * The transform a style declares, or the inherited one. A react-pdf style may be a single
 * object or an array of them, and the LAST declaration wins.
 * @param {unknown} style
 * @param {string} inherited
 * @returns {string}
 */
function transformOf(style, inherited) {
  const parts = Array.isArray(style) ? style : [style];
  let out = inherited;
  for (const part of parts) {
    if (part && typeof part === 'object') {
      const t = /** @type {{ textTransform?: unknown }} */ (part).textTransform;
      if (typeof t === 'string') out = t;
    }
  }
  return out;
}

/** The word as the page will actually print it. */
function rendered(/** @type {{ text: string, transform: string }} */ leaf) {
  const t = leaf.text.trim();
  if (leaf.transform === 'uppercase') return t.toUpperCase();
  if (leaf.transform === 'lowercase') return t.toLowerCase();
  return t;
}

/**
 * Every visible leaf of a rendered SCREEN tree, WITH THE CASE TRANSFORM THAT WILL BE
 * PAINTED OVER IT.
 *
 * ⛔ WHY THE TRANSFORM IS CLIMBED AND `textContent` IS NOT TRUSTED ALONE. `text-transform`
 * is a PAINT-TIME effect: jsdom leaves `textContent` as the AUTHORED string, so a screen
 * element styled `textTransform:'uppercase'` around the word "Lodging" reports "Lodging"
 * while a DM sees "LODGING". An arm that read `textContent` alone would therefore call the
 * two surfaces equal at the exact moment they diverge — which is how the screen half of
 * this ladder stayed shouting after the print half had descended. The declaration is
 * INHERITED in CSS, so the nearest ancestor that declares one wins; these components style
 * inline, so `el.style.textTransform` is where it lives.
 *
 * @param {HTMLElement} root
 * @returns {Array<{ text: string, transform: string }>}
 */
function screenLeaves(root) {
  const out = [];
  for (const el of root.querySelectorAll('*')) {
    if (el.children.length > 0) continue;
    const text = (el.textContent || '').trim();
    if (!text) continue;
    // A flow's or a service's OWN NAME on the switched Economics ledger (an income label such as "Entertainment &
    // Culture") is a proper name, never a status word or a field name, though it may spell one. The old tab printed
    // the same name, but only inside its "Economic Flows" fold once opened, which this arm never opened; the kit's
    // fold keeps its body in the page. The need groups' own heads over those entries are still read.
    if (el.closest('.lk-entry__name') && el.closest('section.lk-ledger-flow')) continue;
    let transform = 'none';
    for (let node = /** @type {HTMLElement|null} */ (el); node; node = node.parentElement) {
      const declared = node.style?.textTransform;
      if (declared) { transform = declared; break; }
      if (node === root) break;
    }
    out.push({ text, transform });
  }
  return out;
}

/** @type {Map<string, Record<string, unknown>>} */
const settlements = new Map();
/** @type {Map<string, Record<string, unknown>>} */
const viewModels = new Map();

beforeAll(() => {
  for (const [name, config, seed] of CASES) {
    const s = normalizeSettlement(generateSettlementPipeline(config, null, { seed, customContent: {} }));
    settlements.set(name, s);
    // The system state is supplied as an export supplies it. (Row 1501: the printed chapter is the
    // Foundations, read from the settlement itself.) The screen strip
    // (`ReadSystemStateBar`) DERIVES the same four dimensions from the settlement when the
    // store has none, so deriving here is also what puts both surfaces on one input.
    viewModels.set(name, buildViewModel({
      settlement: s, phase: 'canon', eventLog: [], systemState: deriveSystemState(s),
    }));
  }
});
afterEach(cleanup);

/** The four print chapters this lane descended, executed against the real view model. */
function printLeaves(/** @type {string} */ town) {
  const settlement = settlements.get(town);
  const vm = viewModels.get(town);
  const props = { settlement, narrativeMode: false, vm, stateProse: null };
  return [
    ...collectStyled(SystemStateSnapshot({ settlement, narrativeMode: false, vm, causalDetail: true })),
    ...collectStyled(DefenseSecurity(props)),
    ...collectStyled(EconomicsTrade(props)),
    ...collectStyled(IdentityDailyLife(props)),
    // `SupplyChainFlow` is NOT called here on purpose: `EconomicsTrade:213` already mounts
    // it (behind `pdfVisualChains`), so it arrives through its real parent. Calling it
    // directly would need a hand-built `chains` prop and would prove less.
    ...collectStyled(Services(props)),
  ];
}

/** The screen surfaces that render the same vocabularies the four print chapters do. */
function screenText(/** @type {string} */ town) {
  const s = settlements.get(town);
  const out = [];
  for (const el of [
    <OverviewTab settlement={s} />,
    <DefenseTab settlement={s} />,
    <SubstrateTab settlement={s} />,
    <ReadSystemStateBar settlement={s} />,
    // The three surfaces car 3 descended, each mounted as OutputContainer mounts it.
    // EconomicsTab is what carries SupplyChainsPanel, so the need headers arrive the way
    // a DM meets them rather than through a hand-built prop bundle.
    <ServicesTab services={s.availableServices} settlement={s} />,
    <EconomicsTab economicState={s.economicState} settlement={s} />,
    <PlotHooksTab settlement={s} />,
    // The flag-off summary. It is behind `summaryMagazineV2`, but it is the surface that
    // proved leaf-equality alone is not enough: it interpolates a band word into a SENTENCE.
    <SummaryTab settlement={s} />,
  ]) {
    const { container } = render(el);
    out.push(...screenLeaves(container));
    cleanup();
  }
  return out;
}

describe('the paid document descends the same label ladder as the screen', () => {
  test('no band or status word reaches the page shouting, on every fixture town', () => {
    // ONE NAMED TEST LOOPING ITS ROWS, never a parameterised table: a file that parks on the
    // each-family credits NO titles to the lighting census, which made these pins
    // invisible to it. Every row and every assertion is unchanged, and each message
    // already names its town, so a failure still says which row broke.
    for (const [town] of CASES) {
      const leaves = printLeaves(town);
      // ANTI-VACUITY FIRST: an empty walk would pass every absence below.
      expect(leaves.length, 'the four chapters rendered no text at all, so absence proves nothing')
        .toBeGreaterThan(50);
      // AND THE BAND CHAPTER SPECIFICALLY LIT. `SystemStateSnapshot` has a polite line of its
      // own where nothing was read of a settlement, and every
      // band assertion in this file would pass against it. The anchor is a word only the
      // REAL chapter prints, so this cannot pass on an empty page either.
      const words = leaves.map((leaf) => rendered(leaf));
      expectAbsentWithAnchor(
        words,
        'The settlement’s underlying conditions have not been assessed.',
        'What is holding, what is strained',
        `${town}: the state chapter rendered its empty shell, so the band arms are vacuous`,
      );

      // LEAF EQUALITY, NOT SUBSTRING. A status value is its own leaf; "CRITICAL
      // DEPENDENCIES" is a rung-1 eyebrow that legitimately keeps its capitals, and a
      // substring arm would convict it for containing the word CRITICAL.
      // THE PRINT'S NEW LOOK (2026-12-26): a word beside an entry's name stands in the small red capitals of every label, by its style alone. The words
      // themselves stay as the screen says them, so it is the string that may not shout; the style is held by the rung below.
      const shouting = leaves
        .map((leaf) => leaf.text.trim())
        .filter((word) => LADDER_WORDS.includes(word));
      expect(
        [...new Set(shouting)],
        `${town}: the paid document shouts a status word the screen speaks`,
      ).toEqual([]);

      // AND THE ARM IS NOT PASSING ON A PAGE WITH NO STATUS WORDS ON IT AT ALL.
      const spoken = leaves
        .map((leaf) => rendered(leaf))
        .filter((word) => LADDER_WORDS.includes(word.toUpperCase()));
      expect(spoken.length, `${town}: no status word reached the page, so the arm is vacuous`)
        .toBeGreaterThan(0);

      // RS-14 (chair ruling 2026-10-30): ONE SPELLING PER CATEGORY. Every card title the
      // print draws is the screen's label (servicesDisplay.js :: SERVICE_LABELS) through the
      // same ladder, and the print's old shorter words ('Magic', 'Legal',
      // 'Criminal') are gone from the chapter.
      const vm = viewModels.get(town);
      const svcLeaves = collectStyled(Services({
        settlement: settlements.get(town), narrativeMode: false, vm, stateProse: null,
      })).map((leaf) => leaf.text.trim()); // the words; their capitals are the label's (2026-12-26)
      const present = Object.entries(vm.services?.available || {})
        .filter(([, list]) => Array.isArray(list) && list.length > 0).map(([key]) => key);
      expect(present.length, `${town}: no service category printed, so the label arm is vacuous`)
        .toBeGreaterThan(3);
      for (const key of present) {
        // Row 1527: the count stands in brackets after the kind's name, in one heading.
        expect(svcLeaves.filter((leaf) => / \(\d+\)$/.test(leaf)).map((leaf) => leaf.replace(/ \(\d+\)$/, '')), `${town}: the print titles "${key}" with a spelling the screen does not use`)
          .toContain(tokenCase(serviceLabel(key)));
      }
      for (const retired of ['Magic', 'Transportation', 'Legal', 'Criminal']) { // LISTS W1: "Transport" is the one word on every page; "Transportation" is the retired one
        expect(svcLeaves.map((leaf) => leaf.replace(/ \(\d+\)$/, '')), `${town}: the print still uses its retired category word "${retired}"`)
          // anchored: svcLeaves is proven above to carry every present category label (more than three).
          .not.toContain(retired);
      }
      // RS-18: the chapter's coaching headline is cut (R1), and the absences callout names a
      // category exactly as a card title would. Driven with a planted absence (a town with no house and no goods or
      // crafts on offer) so the arm does not depend on this fixture town lacking anything.
      expect(svcLeaves.join(' '), `${town}: the coaching headline is back`)
        // anchored: svcLeaves is proven above to carry every present category label (more than three).
        .not.toContain('Match a need to the right counter');
      const absentLeaves = collectStyled(Services({
        settlement: { ...settlements.get(town), institutions: [] }, narrativeMode: false, stateProse: null,
        vm: { ...vm, services: { ...vm.services, tier: 'town', available: { ...vm.services.available, equipment: [] } } },
      })).map((leaf) => rendered(leaf));
      expect(absentLeaves, `${town}: the absences callout spells a category unlike its card title`)
        .toContain(tokenCase(serviceLabel('equipment')));
    }
  });

  test('every status word the screen prints, the print prints IDENTICALLY, on every fixture town', () => {
    // ONE NAMED TEST LOOPING ITS ROWS, never a parameterised table: a file that parks on the
    // each-family credits NO titles to the lighting census, which made these pins
    // invisible to it. Every row and every assertion is unchanged, and each message
    // already names its town, so a failure still says which row broke.
    for (const [town] of CASES) {
      const printed = printLeaves(town).map((leaf) => rendered(leaf));
      const screened = screenText(town).map((leaf) => rendered(leaf));
      expect(screened.length, 'the screen rendered nothing, so parity proves nothing')
        .toBeGreaterThan(50);

      /** A leaf that IS a status word, whatever its case, on either surface. */
      const statusOf = (/** @type {string[]} */ leaves) => new Set(
        leaves.filter((w) => LADDER_WORDS.includes(String(w).toUpperCase())),
      );
      const onScreen = statusOf(screened);
      const onPrint = statusOf(printed);

      // ANTI-VACUITY: the two surfaces must really share this vocabulary, or the
      // comparison below is a comparison of two empty sets.
      const shared = [...onScreen].filter((w) => [...onPrint]
        .some((p) => String(p).toUpperCase() === String(w).toUpperCase()));
      expect(shared.length, `${town}: no status vocabulary reached BOTH surfaces — the arm is vacuous`)
        .toBeGreaterThan(0);

      // CASE-SENSITIVE, deliberately. A case-insensitive compare is exactly the assertion
      // that passed all the way through the defect this file exists for.
      for (const word of shared) {
        expect(
          [...onPrint],
          `${town}: the screen prints "${word}" and the document prints it differently`,
        ).toContain(word);
      }
    }
  });


  test('a band word SMUGGLED INTO A SENTENCE is caught on both surfaces, on every fixture town', () => {
    // ONE NAMED TEST LOOPING ITS ROWS, never a parameterised table: a file that parks on the
    // each-family credits NO titles to the lighting census, which made these pins
    // invisible to it. Every row and every assertion is unchanged, and each message
    // already names its town, so a failure still says which row broke.
    for (const [town] of CASES) {
      // ⛔ WHY LEAF EQUALITY IS NOT ENOUGH. `SummaryTab` printed
      // `Systems average: ${scoreBand(defScore)}` — the frozen 'STRONG' interpolated into a
      // sentence, so NO leaf ever equalled it and every arm above walked straight past. A
      // shouted word hides just as well inside a template as it does behind a style.
      //
      // The rule is exact rather than a substring scan: a ladder word as a WHOLE WORD, in a
      // leaf that is LONGER than the word, whose element is NOT uppercasing. That last
      // clause is what spares rung 1 — an eyebrow like "CRITICAL DEPENDENCIES" is shouted BY
      // ITS STYLE and keeps its capitals lawfully, while a word that arrives already in
      // capitals inside ordinary-case text can only have come from the data.
      const offenders = [];
      for (const leaf of [...printLeaves(town), ...screenText(town)]) {
        if (leaf.transform === 'uppercase') continue;
        const text = leaf.text.trim();
        // ⛔ AND THE LEAF MUST BE A SENTENCE, NOT A SHOUT. A rung-1 eyebrow is sometimes
        // written as an ALL-CAPS LITERAL with no transform at all ("ACTIVE CRISIS"), and it
        // keeps its capitals by the ruling. What this arm is hunting is a capitalised word
        // sitting INSIDE ordinary-case text, where the caps can only have come from the
        // data — so the leaf has to carry a lower-case letter somewhere to qualify.
        if (!/[a-z]/.test(text)) continue;
        for (const word of LADDER_WORDS) {
          if (text === word) continue;
          if (new RegExp(`(^|[^A-Za-z])${word}([^A-Za-z]|$)`).test(text)) {
            offenders.push(`${word} in "${text.slice(0, 70)}"`);
          }
        }
      }
      expect([...new Set(offenders)],
        `${town}: a frozen band word reached a sentence in capitals`).toEqual([]);
    }
  });

  test('the frozen vocabularies are re-cased at the RENDER rung, never at the source', () => {
    // If someone "cures" the shout by editing the constant, the public projection and the
    // engine move with it. `scoreBand` must still shout; only the renderers may be quiet.
    expect(scoreBand(80), 'the frozen four stopped being frozen — the cure moved to the source')
      .toBe('STRONG');
    expect(scoreBand(10)).toBe('CRITICAL');
    // And the shared leaf both surfaces call is what makes them agree.
    expect(statusCase('STRONG')).toBe('Strong');
    expect(tokenCase('STANDING FORCES')).toBe('Standing forces');
    expect(tokenCase('NPC'), 'tokenCase stopped preserving initialisms').toBe('NPC');
  });

  test('the style rung is pinned too: a rung-2/3 word in capitals wears the label\'s own style and nothing else', () => {
    // THE SECOND DEFECT CLASS, held directly. RE-AIMED 2026-12-26 (the print's new look): `type.label` is the one style that carries
    // `textTransform: 'uppercase'`, and a status word may wear it; capitals from any other style, or typed, red here.
    const [town] = CASES[0];
    const leaves = printLeaves(town);
    const transformed = leaves.filter(
      (leaf) => leaf.transform === 'uppercase'
        && LADDER_WORDS.includes(leaf.text.trim().toUpperCase()),
    );
    expect(transformed.length, 'the marks beside the names left the page, so the arm is vacuous').toBeGreaterThan(0);
    expect(
      transformed.filter((leaf) => leaf.fontFamily !== type.label.fontFamily || leaf.fontSize !== type.label.fontSize || LADDER_WORDS.includes(leaf.text.trim())).map((leaf) => leaf.text.trim()),
      'a status word sits in capitals that are not the label\'s — use type.label',
    ).toEqual([]);

    // The walker really can see a transform, or the arm above is blind rather than clean.
    const seen = leaves.filter((leaf) => leaf.transform === 'none');
    expect(seen.length, 'the walker saw no transform at all — it is not reading styles')
      .toBeGreaterThan(0);
  });
});

/**
 * ⭐⭐ THE VIABILITY VERDICT READS ONE KEY (2026-09-19, the ODQ §934.9 lane's cure).
 *
 * `domain/display/viabilityVerdict.js` is the label ladder's single derivation for the
 * coherence word, lifted out of `ViabilityAssessment`'s private `verdictOf`. The lift
 * carried `verdict` / `verdictTone` branches with it, and MEASUREMENT killed them: over
 * 1,299 observed shapes a generated `economicViability` carries
 * ["dependencies","issues","metrics","plotHooks","suggestions","summary","viable","warnings"]
 * and nothing in `src/` writes either key onto that record, so 'Fragile' and 'Collapsing'
 * were unreachable on BOTH surfaces. The observed-shape ratchet convicted them as
 * reader-without-writer rows the moment the lift moved them into the scanned tree; the
 * doctrine is cure, not admit, so they are gone.
 *
 * THESE ARMS HOLD BOTH HALVES — what the module MAY READ, and what it MUST RETURN — because
 * either alone rots. A behaviour-only pin passes while a dead key creeps back in beside it;
 * a source-only pin passes while the mapping drifts.
 */
describe('the coherence verdict is derived from `viable` alone', () => {
  const SRC = readFileSync(
    join(dirname(fileURLToPath(import.meta.url)), '../../src/domain/display/viabilityVerdict.js'),
    'utf8',
  );
  /** The module's executable body: the docblocks NAME the retired keys on purpose. */
  const BODY = SRC.slice(SRC.indexOf('export function viabilityVerdict'));

  test('SOURCE: the module reads no key of its argument but `viable`', () => {
    // THE ANCHOR IS THE `viable` READ ITSELF. Without it this arm passes just as well on an
    // empty file, on a renamed export, or on a module that stopped reading its argument at
    // all — which is the exact vacuity `expectAbsentWithAnchor` exists to refuse.
    for (const dead of ['verdictTone', 'verdict']) {
      expectAbsentWithAnchor(
        BODY, dead, 'viable',
        `viabilityVerdict reads \`${dead}\` again — a key MEASURED to have no writer`,
      );
    }
    // And the read set is closed rather than merely missing those two: every `v?.<key>` in
    // the body names `viable`. A new dead key under a new name would red here.
    const read = [...BODY.matchAll(/\bv\?\.([A-Za-z_$][\w$]*)/g)].map((m) => m[1]);
    expect(read.length, 'the body reads nothing off its argument — the walker is blind')
      .toBeGreaterThan(0);
    expect([...new Set(read)]).toEqual(['viable']);
  });

  test('MAPPING: three states, and everything that is not a boolean is the third', () => {
    expect(viabilityVerdict({ viable: true })).toEqual({ tone: 'good', label: 'Viable', glyph: '✓' });
    expect(viabilityVerdict({ viable: false })).toEqual({ tone: 'bad', label: 'Not viable', glyph: '✗' });
    const third = { tone: 'warn', label: 'Uncertain', glyph: '' };
    // ⚠ THE RETIRED KEYS ARE PRESENT IN THESE THREE INPUTS ON PURPOSE. A slice carrying the
    // shapes `pdf/lib/viewModel.js` still synthesises must now be IGNORED, not obeyed — that
    // is what makes the deletion a behaviour pin and not just a source pin.
    expect(viabilityVerdict({ verdict: 'fragile' }), 'a dead token reached the label').toEqual(third);
    expect(viabilityVerdict({ verdict: 'collapsing' }), 'a dead token reached the label').toEqual(third);
    expect(viabilityVerdict({ verdictTone: 'muted' }), 'a dead tone reached the page').toEqual(third);
    for (const empty of [undefined, null, {}, { viable: null }, { viable: 'yes' }]) {
      expect(viabilityVerdict(empty)).toEqual(third);
    }
    // PARITY, WHICH IS THE WHOLE POINT OF THE LEAF: the print slice's synthesised verdict
    // keys are derived from `viable`, so a slice and the raw record agree state for state.
    for (const viable of [true, false, undefined]) {
      const slice = {
        viable,
        verdict: viable === true ? 'viable' : viable === false ? 'notViable' : null,
        verdictTone: viable === true ? 'good' : viable === false ? 'bad' : 'muted',
      };
      expect(viabilityVerdict(slice), `the page and the tab disagree at viable=${viable}`)
        .toEqual(viabilityVerdict({ viable }));
    }
  });
});

// ═══════════════════════════════════════════════════════════════════════════════════
// CAR 5c — THE THREE ARMS THAT A BY-WORD VERDICT CANNOT REACH
//
// Every arm above judges a leaf BY ITS WORD: it collects the page's text and asks
// whether a frozen vocabulary entry arrived shouting. That is the right question for a
// word that means one thing wherever it lands, and the wrong question for a word the
// dossier uses at TWO DIFFERENT RUNGS — because the vocabulary arm sees only the word
// and would convict the rung that is lawfully capitalised. The deferral recorded at
// SHOUTED_FIELD_NAMES ("resolving this one needs a structural handle on the group
// header") is exactly that shape, and the estate's recorded answer to it is to address
// the ELEMENT rather than to disambiguate by case.
//
// So these three call their subject DIRECTLY and judge PER SITE. Nothing here is added
// to `printLeaves`: the by-word walk keeps its own scope, and these sit beside it.
// ═══════════════════════════════════════════════════════════════════════════════════

/**
 * THE VERDICT VOCABULARY, TRANSCRIBED rather than imported — the same reason
 * SHOUTED_STATUS_WORDS is transcribed. These are the five labels
 * `domain/display/viabilityVerdict.js` can return (its four named branches plus the
 * `tokenCase` fallback, which reads 'Uncertain' for a settlement with no verdict at
 * all). An arm that imported the labels would agree with the module whatever it said,
 * and the point here is what the two SURFACES print.
 * @type {ReadonlyArray<string>}
 */
const VERDICT_WORDS = Object.freeze(['Viable', 'Not viable', 'Fragile', 'Collapsing', 'Uncertain']);

/**
 * A leaf with any leading NON-LETTER run stripped: the screen's verdict heading prints
 * the glyph and the word in ONE element ("✓ Viable"), so `textContent` carries both and
 * a bare equality against the print side would fail on the tick rather than on the word.
 * The glyph is deliberately NOT shared between the surfaces — `viabilityVerdict`'s
 * docblock keeps the glyph and the colour local to each surface and shares only the WORD
 * and the judgement — so stripping it is what puts the comparison on the shared thing.
 * @param {unknown} text
 * @returns {string}
 */
const wordOf = (text) => String(text).trim().replace(/^[^A-Za-z]+/, '').trim();

/** Case-insensitive membership of the verdict vocabulary — the CASE is what is judged. */
const isVerdict = (word) => VERDICT_WORDS.some((w) => w.toUpperCase() === String(word).toUpperCase());

/** How many leaves printed exactly this word. Cardinality is how two rungs are told apart. */
const countOf = (words, needle) => words.filter((w) => w === needle).length;

describe('one fact, two surfaces, two rungs — the per-site arms', () => {
  test('the coherence verdict is the SAME WORD in the same case on screen and in print, on every fixture town', () => {
    // ONE NAMED TEST LOOPING ITS ROWS, never a parameterised table — the each-family
    // park is frozen and a file that parks on it credits NO titles to the lighting census.
    //
    // ⛔ WHY THIS NEEDED AN ARM OF ITS OWN. The verdict used to have TWO VOCABULARIES for
    // one derived fact: the tab forked inline on `viable` and printed '✗ NOT COHERENT' /
    // '✓ COHERENT' / 'MARGINAL COHERENCE', while the paid page ran its own private
    // `verdictOf()` and printed 'Viable' / 'Not Viable' / 'Fragile' / 'Collapsing'. That is
    // not a case divergence the arms above could ever have caught — neither spelling is in
    // any frozen band vocabulary, so no by-word walk was ever looking at them. The cure was
    // `domain/display/viabilityVerdict.js`, one derivation both surfaces read; this is the
    // arm that says the two surfaces still speak it.
    //
    // ⛔ AND IT READS NEITHER `verdict` NOR `verdictTone`. Both fields are on their way out
    // of the derivation, so an arm that pinned them would have to be rewritten the day that
    // lands. What is asserted is only what each surface PRINTS, which is the contract.
    for (const [town] of CASES) {
      const settlement = settlements.get(town);
      const vm = viewModels.get(town);

      const printed = collectStyled(
        ViabilityAssessment({ settlement, narrativeMode: false, vm, stateProse: null }),
      ).map((leaf) => rendered(leaf));

      const { container } = render(<ViabilityTab settlement={settlement} />);
      const screened = screenLeaves(container).map((leaf) => rendered(leaf));
      cleanup();

      // ── ANTI-VACUITY, BOTH SURFACES ──────────────────────────────────────────────
      // The chapter has a polite shell for a settlement it cannot assess, and the tab has
      // an `Empty` early return for a settlement with no `economicViability` at all —
      // every assertion below would pass against either. The chapter's first line opens on the
      // verdict's word (row 1576: said once, no callout), and the tab's own caption is the real tab's.
      const opening = printed.find((w) => /^(Viable|Not viable)\b/.test(w));
      expect(opening, `${town}: the outlook chapter's first line opens on no verdict`).toBeTruthy();
      expect(
        // The tab's own summary, which names the settlement (the vintage label left with row 1138).
        screened.some((w) => w.includes(String(settlements.get(town)?.name)) && !isVerdict(wordOf(w))),
        `${town}: the viability tab rendered its empty state, so the parity below is vacuous`,
      ).toBe(true);

      // ── THE WORD, FOUND INDEPENDENTLY ON EACH SURFACE ────────────────────────────
      // Each side is searched by the VOCABULARY, not by asking the shared module what to
      // look for. Re-deriving the label and then hunting for it would agree with itself
      // whatever the two renderers did, which is the tautology this file exists to refuse.
      const printVerdicts = [String(opening).match(/^(Viable|Not viable)\b/)[0]].filter(isVerdict);
      const screenVerdicts = [...new Set(screened.filter((w) => isVerdict(wordOf(w))).map(wordOf))];

      expect(printVerdicts.length, `${town}: no verdict word reached the paid page`)
        .toBeGreaterThan(0);
      expect(screenVerdicts.length, `${town}: no verdict word reached the screen`)
        .toBeGreaterThan(0);

      // ONE READING PER SURFACE. Two distinct spellings on one surface is already the
      // defect — 'Viable' beside 'VIABLE' would mean a second, un-descended render site.
      expect(printVerdicts, `${town}: the paid page prints the verdict in more than one spelling`)
        .toHaveLength(1);
      expect(screenVerdicts, `${town}: the screen prints the verdict in more than one spelling`)
        .toHaveLength(1);

      // ── AND THE TWO SPELLINGS ARE ONE SPELLING, CHARACTER FOR CHARACTER ──────────
      // Case-sensitive, deliberately: a case-insensitive compare is the assertion that
      // would have passed all the way through the defect this file exists for.
      expect(
        printVerdicts[0],
        `${town}: the screen reads "${screenVerdicts[0]}" and the document the DM paid for`
        + ` reads "${printVerdicts[0]}" — one derived fact, two words`,
      ).toBe(screenVerdicts[0]);
    }
  });

  test('FOOD SECURITY is two words at two rungs, and each site is judged on its own', () => {
    // ⛔ THE CLASS, AND WHY THE VOCABULARY ARM ABOVE HAD TO DEFER IT. The dossier says
    // "food security" twice in one chapter, and both are correct:
    //   RUNG 1  EconomicsTrade's heading of a part of the chapter, one capital since row
    //           1468, through the Heading primitive.
    //   RUNG 2  SupplyChainFlow's chain-group HEADER — a field name, sentence case
    //           through `tokenCase`, on `type.label_plain` which declares no transform.
    // A by-word arm sees only the string, so admitting 'FOOD SECURITY' to the frozen
    // vocabulary would convict the eyebrow for being right. The two are separated here by
    // ELEMENT instead, which is the estate's recorded answer to exactly this shape.
    const [town] = CASES[0];
    const settlement = settlements.get(town);
    const vm = viewModels.get(town);

    // ── RUNG 2: the group header, called directly with a synthetic chain ─────────
    // Direct, and with a hand-built chain, because grouping only happens at town+ and only
    // when a chain actually carries this needKey — a fixture that happened not to forge a
    // food chain would make the whole arm pass on an absence. `needLabel` is transcribed
    // from `data/supplyChainData.js`, which declares it 'Food Security'.
    const chainLeaves = collectStyled(SupplyChainFlow({
      chains: [{
        chainId: 'ladder-food-chain',
        needKey: 'food_security',
        needLabel: 'Food Security',
        status: 'running',
        resource: 'Grain',
        processingInstitutions: [],
        outputs: ['Bread'],
      }],
      instNames: [],
      primaryExports: [],
      tier: 'town',
    }));
    const chainWords = chainLeaves.map((leaf) => leaf.text.trim()); // 2026-12-26: the group's name wears the label's capitals by its style; the word stays "Food"
    expect(chainWords.length, 'the chain flow rendered nothing, so the rung-2 arm is vacuous')
      .toBeGreaterThan(4);
    expect(
      chainWords,
      'the chain group header stopped speaking its need label — rung 2 is a FIELD NAME and'
      + ' reads "Food", not "FOOD" and not the raw needKey',
    ).toContain('Food');
    // …and its capitals are the label's, as every group's name in the print.
    const headerLeaf = chainLeaves.find((leaf) => leaf.text.trim() === 'Food');
    expect([headerLeaf.fontFamily, headerLeaf.fontSize], 'the group header wears another style than the label').toEqual([type.label.fontFamily, type.label.fontSize]);

    // ── RUNG 1: the chapter eyebrow, from the real chapter ──────────────────────
    const econLeaves = collectStyled(
      EconomicsTrade({ settlement, narrativeMode: false, vm, stateProse: null }),
    );
    const econWords = econLeaves.map((leaf) => rendered(leaf));
    expect(econWords.length, 'the economics chapter rendered no text at all').toBeGreaterThan(30);
    expect(
      econWords,
      'the chapter lost its heading "Food security", printed with one capital (row 1468)',
    ).toContain('Food security');

    // ── THE TWO RUNGS ARE IN THE SAME CHAPTER AND STILL DISAGREE LAWFULLY ───────
    // EconomicsTrade mounts SupplyChainFlow behind `pdfVisualChains`, so on this one page a
    // DM reads the words twice, as the part's heading and as the chains' group. Neither shouts.
    expect(
      econWords.filter((w) => w === 'FOOD SECURITY').length,
      'the heading shouts again (row 1468)',
    ).toBe(0);
    expect(
      econLeaves.filter((leaf) => leaf.text.trim() === 'Food').length,
      'the chain group header no longer reaches the page through its real parent — the two'
      + ' rungs must BOTH be live for this arm to be proving anything',
    ).toBeGreaterThan(0);

    // ── AND THE BY-WORD VOCABULARY STILL CANNOT REACH EITHER OF THEM ────────────
    // The frozen roster must keep refusing these two words, or the arms at the head of this
    // file would start convicting the lawful eyebrow the moment someone "completed" the
    // need-label list. Anchored on a SIBLING from the same declaration site: the other nine
    // need labels do carry the pin, and they travel the identical path.
    expectAbsentWithAnchor(
      LADDER_WORDS,
      'FOOD SECURITY',
      'RAW MATERIALS & FUEL',
      'the need-label roster admitted FOOD SECURITY, which convicts the rung-1 eyebrow',
    );
  });

  test('the institutions chapter says IMPAIRED and VULNERABLE at two registers, and never REDUCED, each correct, and not at the strip', () => {
    // ⛔ THE SAME CLASS, ONE CHAPTER WIDE. `Institutions` prints these words two ways, and RUNG 2 names its figures:
    //   RUNG 2  the StatStrip's COLUMN NAMES: the strip left the chapter (row 1539).
    //           PDF-CURE AR-16 (the fifteenth chair's ruling, 2026-12-04): the strip's 'Impaired' / 'Degraded' /
    //           'Vulnerable' count columns are WITHHELD. They counted `inst.status`, a field no birth writes, so they
    //           printed 0 / 0 / 0 beside a tab that tags houses (323 of 600 births). The three words are pinned ABSENT
    //           at this rung; the rung's three columns return when a truthful reader of the tab's house tag exists
    //           below src/components.
    //   RUNG 3  the card's STATUS PILL (Institutions.jsx:~213) — `cap(status)` on
    //           `type.pill`, which declares no transform.
    //   COUNT   the category header's tags — "1 hampered", "1 vulnerable", lower case inside a phrase.
    // Rungs 2 and 3 print the SAME STRING, so no by-word verdict can separate them. They
    // are separated here by SITE and by CARDINALITY instead.
    const [town] = CASES[1];
    const settlement = settlements.get(town);
    const vm = viewModels.get(town);

    /**
     * The chapter over a hand-built services slice. The fixture towns forge institutions
     * that are uniformly healthy, and the status pill is gated on `status !== 'healthy'` —
     * so on a real view model rung 3 NEVER RENDERS and every assertion about it would pass
     * on an absence. The statuses are transcribed from the chapter's own STATUS_TONE map.
     */
    const chapter = (statuses) => collectStyled(Institutions({
      settlement,
      narrativeMode: false,
      vm: {
        ...vm,
        entityIndex: undefined,
        services: {
          totals: { total: statuses.length, impaired: 1, degraded: 1, vulnerable: 1 },
          detailed: statuses.map((status, i) => ({
            id: `ladder-inst-${i}`, name: `House ${i + 1}`, category: 'economy', status,
          })),
        },
      },
    }));

    // ── PASS A: the rungs made TELLABLE APART, so each can be pinned alone ───────
    // The pill words here are chosen NOT to collide with any StatStrip column name, so a
    // leaf bearing one can only have come from rung 3, and a leaf bearing a column name can
    // only have come from rung 2. The category tally is all-healthy-or-other, so the count
    // tags stay silent and do not muddy the cardinalities.
    const apart = chapter(['critical', 'productive', 'stable', 'healthy']);
    const apartWords = apart.map((leaf) => rendered(leaf));

    expect(apartWords.length, 'the institutions chapter rendered no text at all')
      .toBeGreaterThan(15);
    // RUNG 2: no column at all, the three status columns among them (AR-16; row 1539).
    for (const column of ['Total', 'Categories']) {
      expect(countOf(apartWords, column), `the StatStrip column "${column}" is back (row 1539)`).toBe(0);
    }
    for (const column of ['Impaired', 'Degraded', 'Vulnerable']) {
      expect(
        countOf(apartWords, column),
        `the StatStrip printed "${column}" as a count column again: it reads a field no birth writes (AR-16)`,
      ).toBe(0);
    }
    // RUNG 3, alone: the status pill, once per non-healthy card, through `cap`.
    for (const pill of ['Critical', 'Productive', 'Stable']) {
      expect(
        countOf(apartWords, pill),
        `the card status pill "${pill}" is not printing exactly once as a status value`,
      ).toBe(1);
      const leaf = apart.find((l) => rendered(l) === pill);
      expect(leaf.transform, `the status pill "${pill}" is shouting again`).not.toBe('uppercase');
    }
    // The healthy card is gated out, so the pill really is per-status and not per-card.
    expect(countOf(apartWords, 'Healthy'), 'a healthy card grew a status pill').toBe(0);

    // ── PASS B: THE OVERLAP — the same word at two rungs, which is the whole point ──
    const both = chapter(['impaired', 'degraded', 'vulnerable', 'healthy']);
    const bothWords = both.map((leaf) => rendered(leaf));

    for (const word of ['Hampered', 'Degraded', 'Vulnerable']) { // W3 (LOOK LEDGER 10): the pill of a house's own status 'impaired' says Hampered
      expect(
        countOf(bothWords, word),
        `"${word}" should reach this page ONCE — as a card status pill (rung 3), and NOT as a`
        + ' StatStrip count column (rung 2, withheld by AR-16). A by-word walker sees one string and'
        + ' cannot tell which is which, which is why the sites are pinned here.',
      ).toBe(1);
    }
    // THE COUNT REGISTER: a tag in lower case inside a phrase.
    for (const tag of ['hampered', 'vulnerable']) { // W3: "1 hampered"; "reduced" left the heads (the owner's number 124)
      expect(
        countOf(bothWords, `1 ${tag}`), // 2026-12-26: count and word are one line under the group's name
        `the category header's "${tag}" count tag is gone`,
      ).toBe(1);
    }
    expect(
      countOf(bothWords, 'Reduced') + countOf(bothWords, 'reduced'),
      'REDUCED stands on no page',
    ).toBe(0);

    // ── SO THE BY-WORD WALKER COULD JOIN, AND WOULD CONVICT NOTHING ─────────────
    // The roster DOES carry all three words in their shouted form, so a site that regressed
    // to capitals here would be caught the moment this chapter joined `printLeaves`. What
    // the per-site arms above add is the reason none of the live sites is a regression.
    for (const word of ['IMPAIRED', 'REDUCED', 'VULNERABLE']) {
      expect(
        LADDER_WORDS,
        `the frozen roster dropped "${word}" — the arms above would stop catching a shout`,
      ).toContain(word);
    }
    const shouting = [...new Set(bothWords.filter((w) => LADDER_WORDS.includes(w)))];
    expect(
      shouting,
      'the institutions chapter shouts a word the ladder descended — every register above'
      + ' is sentence case or lower case, so this list is the by-word verdict and it is empty',
    ).toEqual([]);
  });
});
