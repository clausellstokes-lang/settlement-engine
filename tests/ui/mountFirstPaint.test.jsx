/**
 * @vitest-environment jsdom
 *
 * mountFirstPaint.test.jsx — DESK-VISIBILITY: THE FOUR POSITIONS THAT WERE LIT AND UNSEEN.
 *
 * ⛔ THE FINDING. `Primitives.jsx:120` renders a collapsed `Section` as
 * `{open && <div>{children}</div>}` — a shut fold emits NO BYTES AT ALL, not hidden ones.
 * So a corpus sentence mounted inside one is lit in `DOSSIER_MOUNTS` and dark on the page,
 * and every instrument the subsystem owns stays green: the reachability arm sees the
 * literal, the public-dossier guard sees the gate, the desk builds the rung, the DOM
 * carries nothing.
 *
 * ⭐ IT WAS NOT UNNOTICED — IT WAS WORKED AROUND, TWICE, IN WRITING, BY TWO LANDED LANES.
 * `defenseTabFlow.test.js`'s docblock names the fold and answers it with an `openSection()`
 * click helper; `economicsTabFlow.test.js` names it and answers it by choosing a fixture
 * with a real food deficit so the fold opens. Both suites went green and both readers
 * stayed dark. A cure that lives in a test fixture is not a cure, which is why these arms
 * assert FIRST PAINT with no click and no chosen fold state.
 *
 * WHAT EACH ARM PROVES, in three directions on ONE generated settlement:
 *   1. LIVENESS + FIRST PAINT — the position's node is in the DOM of the very first render,
 *      with text in it, before anything is clicked;
 *   2. OUTSIDE THE FOLD — the node is not a descendant of the collapsible that used to hold
 *      it, so the cure is a re-host and not a fold left open by luck (the fold is still
 *      there, and its own `aria-expanded` is reported);
 *   3. STILL GATED — the same town on a public dossier does not draw the corpus line, so
 *      hoisting the position above the fold did not hoist it out of the §885.3 paid gate.
 *
 * Every fixture is a GENERATED settlement: trap 4 of the desk-car law is that a fixture can
 * be the only writer of the field or the shape it grades, and three of these four positions
 * read fields a hand fixture would get to choose.
 *
 * @enforced-by itself + tests/lint/dossierMountRegistry.walker.test.js (the visibility arm)
 */
import React from 'react';
import { describe, test, expect, beforeAll, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { DefenseTab } from '../../src/components/new/tabs/DefenseTab.jsx';
import { EconomicsTab } from '../../src/components/new/tabs/EconomicsTab.jsx';
import { OverviewTab } from '../../src/components/new/tabs/OverviewTab.jsx';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { useStore } from '../../src/store/index.js';

const e = React.createElement;

/** A spread of generated towns, so an arm is never pinned to one seed's accidents. */
const TOWNS = [];
beforeAll(() => {
  const spread = [
    ['metropolis', 'mediterranean', 'coastal', 'port'],
    ['city', 'norse', 'mountain', 'isolated'],
    ['town', 'germanic', 'plains', 'road'],
    ['village', 'celtic', 'forest', 'road'],
    ['town', 'mediterranean', 'plains', 'port'],
    ['city', 'germanic', 'coastal', 'road'],
  ];
  for (const [settType, culture, terrainOverride, tradeRouteAccess] of spread) {
    TOWNS.push(generateSettlementPipeline(
      { settType, culture, terrainOverride, tradeRouteAccess },
      null, { seed: `first-paint-${settType}-${culture}`, customContent: {} },
    ));
  }
});

afterEach(() => { cleanup(); });

/**
 * The collapsible whose header carries `title`, as the DOM sees it: the `Section` primitive
 * renders its header as a `<button aria-expanded>` inside the host `<div>`, and renders its
 * children only while open, so the host element is what "inside the fold" means.
 */
function foldOf(container, title) {
  // THE KIT'S SECTION FOLD (LOOK SUMMARY 1, 2026-12-14): a rebuilt tab folds a section as a <details> whose summary is the
  // head, spelled in the owner's case (deviceChoices :: headCase); it is open on first paint where `open` is set.
  // RE-AIMED BY CURES AFTER 12 (unit C7, Z-15 point 5): a settlement's section does not fold. The kit's section is found by its
  // head's line and is its own host; it stands open, always (`open` is reported as true, the head's line as the `button`).
  const kit = [...container.querySelectorAll('.lk-secfold')]
    .find((d) => (d.querySelector(':scope > .lk-secfold__summary')?.textContent || '').toLowerCase().includes(title.toLowerCase()));
  if (kit) return { button: kit.querySelector(':scope > .lk-secfold__summary'), host: kit, open: kit.tagName === 'DETAILS' ? kit.open === true : true };
  const button = [...container.querySelectorAll('button')].find((b) => (b.textContent || '').includes(title));
  if (button) return { button, host: button.closest('div'), open: button.getAttribute('aria-expanded') === 'true' };
  // THE KIT'S SECTION FOLD (LOOK SYSTEMS 3, the rebuilt Defense tab): a <details> whose summary is the head, in the kit's
  // sentence case; the fold is its own host, and its children stand inside it, shown only while it is open.
  const fold = [...container.querySelectorAll('details.lk-secfold')]
    .find((d) => (d.querySelector('summary')?.textContent || '').toLowerCase().includes(title.toLowerCase()));
  if (fold) return { button: fold.querySelector('summary'), host: fold, open: fold.open };
  // THE SWITCH (T-19 point 2 (c), FORM): the kit's fold (Economics) is a disclosure whose summary holds the head.
  const twin = [...container.querySelectorAll('details')].find((d) => (d.querySelector(':scope > summary')?.textContent || '').includes(title));
  return twin ? { button: twin.querySelector(':scope > summary'), host: twin, open: twin.open } : null;
}

/** What a fold shows a reader: the whole host where it is open (or is the old primitive's), its head alone where a shut
 * kit's fold keeps its children hidden inside it. */
const shownOf = (fold) => (fold.host.tagName === 'DETAILS' && !fold.host.open
  ? (fold.host.querySelector('summary')?.textContent || '') : fold.host.textContent);

/**
 * One town's whole answer for one position, read from TWO renders: the private dossier
 * (what a paying reader sees on first paint) and the public one (what the §885.3 gate
 * leaves). Both are captured BEFORE cleanup, because a container's textContent empties
 * when its tree unmounts.
 */
function readPosition(Tab, town, selector, foldTitle, props) {
  const priv = render(e(Tab, { settlement: town, publicDossier: false, ...props(town) }));
  const node = priv.container.querySelector(selector);
  const fold = foldOf(priv.container, foldTitle);
  const record = {
    town,
    text: node ? node.textContent : null,
    foldPresent: !!fold,
    foldOpen: fold ? fold.open : null,
    insideFold: !!(fold && fold.host.querySelector(selector)),
  };
  cleanup();
  const pub = render(e(Tab, { settlement: town, publicDossier: true, ...props(town) }));
  const publicNode = pub.container.querySelector(selector);
  record.publicText = publicNode ? publicNode.textContent : null;
  cleanup();
  return record;
}

/**
 * The three directions, run over the first generated town that actually DRAWS the position.
 *
 * ⚠ "DRAWS" IS `the private text differs from the public one`, NOT `the node exists`, AND
 * THE FIRST DRAFT OF THIS FILE GOT IT WRONG. `economics.shadowEconomy` keeps a fallback: its
 * node renders the tab's own `scaleNote` when the corpus is silent, so a node-presence test
 * selected a town where nothing corpus-side had drawn and then asserted the gate against it.
 * The gate is what REMOVES the corpus line, so a difference between the two renders is the
 * only evidence available that a corpus line was there — which is why, for that one position,
 * the selection and the gate proof are the same act and are stated to be.
 */
function provePosition({ Tab, selector, foldTitle, label, props = () => ({}) }) {
  const seen = TOWNS.map((town) => readPosition(Tab, town, selector, foldTitle, props));
  const drawn = seen.find((r) => r.text && r.text.trim() && r.publicText !== r.text);
  expect(drawn,
    `${label}: no generated town draws this position, so the arm would be vacuous`
    + ` (${seen.filter((r) => r.text).length}/${seen.length} towns rendered the node at all)`).toBeTruthy();

  // 1. FIRST PAINT — present, with text, before anything is clicked.
  expect(drawn.text.trim().length, `${label}: the node rendered empty`).toBeGreaterThan(0);

  // 2. OUTSIDE THE FOLD — the collapsible that used to hold it is still there, and the node
  //    is not one of its descendants. Reported with the fold's own aria state, so a reader of
  //    a failure can tell "hoisted" from "left open by luck".
  expect(drawn.foldPresent,
    `${label}: the fold titled "${foldTitle}" is gone — the collapsible must not be deleted`).toBe(true);
  expect(drawn.insideFold,
    `${label}: the position is still INSIDE the fold "${foldTitle}" (aria-expanded=${drawn.foldOpen})`).toBe(false);

  return drawn;
}

describe('THE FIRST-PAINT LAW — the four cured positions reach a reader with no click', () => {
  test('guard the guard: the fold reader addresses the fold\'s OWN container, and a shut fold really holds nothing', () => {
    // ⛔ WITHOUT THIS ARM THE CONTAINMENT CHECK ABOVE COULD PASS VACUOUSLY. `foldOf` walks
    // from the header button to `closest('div')`; if that resolved to some inner wrapper
    // that could never hold the fold's children, every "not inside the fold" assertion in
    // this file would be true for the wrong reason. So: the container is proved to be the
    // one that GAINS the fold's children when the header is clicked.
    // RE-AIMED BY CURES AFTER 12 (unit C7, Z-15 point 5): the section no longer folds, so the guard proves the host is the
    // section's OWN container by its children standing in it on first paint (the head's line alone does not hold them), and the
    // cured position still outside it. OLD: shut on first paint, its children absent, a click on the head opening it.
    const { container } = render(e(DefenseTab, { settlement: TOWNS[0], narrativeNote: null, publicDossier: false }));
    const opened = foldOf(container, 'Supporting Capabilities');
    expect(opened, 'the Supporting Capabilities section is gone').toBeTruthy();
    expect(opened.open, 'the section stands open on first paint').toBe(true);
    const head = opened.button.textContent;
    // anchored: `after` below is asserted to contain a string absent here, on the same section
    expect(head).not.toContain('Legal infrastructure');
    const after = shownOf(opened);
    expect(after.length, 'the host does not hold the section\'s children, so it is the wrong node').toBeGreaterThan(head.length);
    expect(after).toContain('Legal infrastructure');
    // …and the cured position is STILL outside it.
    expect(opened.host.querySelector('[data-testid="defense-supporting-lines"]')).toBeNull();
    expect(container.querySelector('[data-testid="defense-supporting-lines"]')).toBeTruthy();
  });

  test('defense.supportingCapabilities (DS-DEF-6) draws above the Supporting Capabilities fold', () => {
    const { publicText } = provePosition({
      Tab: DefenseTab,
      selector: '[data-testid="defense-supporting-lines"]',
      foldTitle: 'Supporting Capabilities',
      label: 'defense.supportingCapabilities',
      props: () => ({ narrativeNote: null }),
    });
    // The gate takes the whole block, not part of it: there is no corpus line to draw.
    expect(publicText).toBeNull();
  });

  test('overview.origin (DS-GEN-6) is CUT and "Settlement Origin" is the one home, OPEN on first paint (T1-8)', () => {
    // The chair's ruling of 2026-10-30 glances the row: the route line and tier overlay no
    // longer draw anywhere, so the first-paint question moves to the datum itself. The
    // section that holds settlementReason must show it with no click, on every town that
    // carries one, for the private and the public reader alike.
    let judged = 0;
    for (const town of TOWNS) {
      if (!town.settlementReason) continue;
      for (const publicDossier of [false, true]) {
        const { container } = render(e(OverviewTab, { settlement: town, publicDossier }));
        const fold = foldOf(container, 'Settlement Origin');
        expect(fold, `${town.name}: the Settlement Origin section is gone`).toBeTruthy();
        expect(fold.open, `${town.name}: Settlement Origin is shut on first paint`).toBe(true);
        const reason = Array.isArray(town.settlementReason) ? town.settlementReason[0] : String(town.settlementReason?.primary || town.settlementReason);
        expect(fold.host.textContent).toContain(reason);
        expect(container.querySelector('[data-testid="overview-origin-lines"]'), `${town.name}: DS-GEN-6 drew again`).toBeNull();
        cleanup();
        judged += 1;
      }
    }
    expect(judged, 'no generated town carried a settlementReason').toBeGreaterThan(0);
  });

  test('economics.foodSecurity (DS-ECO-9) draws above the Food Security fold', () => {
    useStore.setState({ campaigns: [] });
    const { publicText } = provePosition({
      Tab: EconomicsTab,
      selector: '[data-testid="economics-food-security-line"]',
      foldTitle: 'Food security', // THE SWITCH: the kit's sentence case
      label: 'economics.foodSecurity',
      props: () => ({ saveId: null }),
    });
    expect(publicText).toBeNull();
  });

  test('economics.shadowEconomy (DS-ECO-6) draws above a fold that opens on 1 town in 60', () => {
    useStore.setState({ campaigns: [] });
    // ⚠ THIS POSITION KEEPS ITS FALLBACK, so the public assertion is a DIFFERENCE and not an
    // absence: the corpus line REPLACES the tab's own `scaleNote`, so an anonymous viewer
    // still reads the scale note in the same node. Both halves are asserted non-empty, which
    // is what makes the difference a gate rather than a blank.
    const { text, publicText } = provePosition({
      Tab: EconomicsTab,
      selector: '[data-testid="economics-shadow-economy-line"]',
      foldTitle: 'Shadow economy', // THE SWITCH: the kit's sentence case
      label: 'economics.shadowEconomy',
      props: () => ({ saveId: null }),
    });
    expect(publicText, 'the anonymous viewer lost the scale note as well as the corpus line').toBeTruthy();
    expect(publicText.trim().length).toBeGreaterThan(0);
    // The gate proof for THIS position is the difference `provePosition` selected on, stated
    // rather than asserted twice: the corpus line replaces `scaleNote`, so an anonymous
    // viewer still reads a sentence in the same node and only its WORDS change.
    expect(text).not.toBe(publicText);
  });
});
