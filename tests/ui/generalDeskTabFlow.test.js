/**
 * @vitest-environment jsdom
 *
 * generalDeskTabFlow.test.js — THE GENERAL DESK'S DRAWS, PROVEN IN THE RENDERED DOM.
 *
 * ⛔ WHY THIS FILE EXISTS AND WHY A WALKER CANNOT REPLACE IT (THE CITATION LAW). The mount
 * registry's reachability arm can only check that a mount id appears as a string literal at
 * exactly ONE site under `src/components`. It cannot tell a real draw from a decorative
 * literal: planting bare literals PASSES THAT GATE AND LIES. A mount is real only if the
 * rendered DOM carries the corpus sentence. Before this file, the general desk's eight
 * Overview positions had NO such proof — `economicsTabFlow.test.js` was the only test of its
 * shape in the estate, and it covers the economy desk.
 *
 * ⛔ AND THE PAID SURFACE (§885.3). `publicDossier` is `readOnly && !saveId` — a free,
 * anonymous gallery viewer — and corpus prose is a PAID surface. NO walker arm proves a
 * position is silent there; it is gated by hand and must be proved by hand. Every arm below
 * asserts BOTH DIRECTIONS ON THE SAME SETTLEMENT through `expectPresentThenAbsent`, so it
 * cannot pass vacuously: a town that simply had nothing to say fails the liveness half.
 *
 * ⛔ THE FIXTURE'S SHAPE IS MEASURED, NOT ASSUMED (the desk law's trap 4: a fixture can be
 * the only writer of the field OR THE SHAPE it grades). The last describe drives every field
 * this desk reads against a REALLY GENERATED settlement and asserts the shapes agree, so a
 * desk that is green here and dark on every real world reds instead.
 */
import React from 'react';
import { crisisNamePrinted } from '../../src/domain/display/crisisNamePrinted.js'; // RE-AIMED (row 494)
import { describe, test, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { OverviewTab } from '../../src/components/new/tabs/OverviewTab.jsx';
import { HistoryTab } from '../../src/components/new/tabs/HistoryTab.jsx';
import { ViabilityTab } from '../../src/components/new/tabs/ViabilityTab.jsx';
import PlotHooksTab from '../../src/components/new/tabs/PlotHooksTab.jsx';
import { EconomicsTab } from '../../src/components/new/tabs/EconomicsTab.jsx';
import SteadingsSection from '../../src/components/new/tabs/SteadingsSection.jsx';
import { RelationshipsTab } from '../../src/components/new/tabs/RelationshipsTab.jsx';
import { useStore } from '../../src/store/index.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { generalDeskLines, siteClause } from '../../src/components/new/generalDeskRead.js';
import { relationshipsDeskLists } from '../../src/domain/display/stateProse/relationshipsDeskRead.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { factsOf } from '../../src/domain/facts/factsOf.js';
import { crisisDimensionsOf } from '../../src/domain/crisis/crisisFacts.js';
import { expectAbsentWithAnchor, expectPresentThenAbsent } from '../helpers/anchoredNegatives.js';
import { drawnMember, drawnMembers, poolMemberTexts } from '../helpers/drawnProse.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';
import { calamityFill } from '../../src/domain/display/stateProse/generalStateProse.js';
import { crisisBannerPoolKey } from '../../src/domain/display/stateProse/stressorsStateProse.js';
import { tierNounFor, weaveBlock } from '../../src/domain/display/stateProse/weaveBlock.js';
// The collector and its source-page grouping, as the Plot Hooks page uses them.
import { collectPlotHooks, groupPlotHooksBySourcePage } from '../../src/domain/dossier/plotHooks.js';
import { pickKeyOf } from '../../src/domain/display/pickKey.js'; // point 124: every anchor is drawn on the desk's own key, the town's pick key

const e = React.createElement;
afterEach(cleanup);

/**
 * ⭐ THE ANCHOR AS THE PAGE ACTUALLY PRINTS IT (owner finding, 2026-09-18) — and why this is
 * still an EXACT assertion rather than a loosened one.
 *
 * Every stacked position now renders ONE paragraph through `ProseBlock`, which stands a
 * REPEATED opening settlement name down to the tier noun: the third sentence of the site
 * block moved from "Steinmark is administered, visibly…" to "The town is administered,
 * visibly…". That is a REAL, INTENDED change to reader-facing output, and the arms below went
 * red on it exactly as they should have — they pin the rendered DOM, and the DOM moved.
 *
 * ⛔ THE REPAIR IS NOT A SUBSTRING. Anchoring on a sentence's tail would have made every arm
 * in this file survive a desk that had stopped drawing the pool. Instead the anchor is put
 * through THE SHIPPED WEAVE, at the position and index the DESK itself hands the renderer, so
 * what is asserted is the whole claim it always was plus one more: this block, at this pool,
 * over this state, reaches the DOM in the form the page really prints. A desk that drew a
 * different member, lost a fill or went silent still reds on the liveness half — an anchor
 * that is not in the position's own list comes back UNCHANGED from here and fails loudly.
 *
 * @param {string} sentence the member the corpus drew, from `drawnMembers`
 * @param {ReadonlyArray<string|null|undefined>} lines the position's lines, as the DESK built
 *   them — the same array, in the same order, the component hands `ProseBlock`
 * @param {{name?: unknown, tier?: unknown}} settlement the fixture being rendered
 * @returns {string}
 */
function onPage(sentence, lines, settlement) {
  const kept = (lines || []).filter(Boolean);
  const index = kept.indexOf(sentence);
  if (index < 0) return sentence;
  return weaveBlock(kept, {
    settlementName: settlement.name, tierNoun: tierNounFor(settlement.tier),
  }).sentences[index];
}

/**
 * ⭐ EVERY ANCHOR IN THIS FILE IS A FUNCTION OF THE SEED (REWRITE car 8a-13), and the rule for
 * the next seat that finds one of them red.
 *
 * Every sentence pinned here is a LIVENESS ANCHOR on a DRAWN member of a pool — the `before`
 * half of `expectPresentThenAbsent`, which exists so the "and it is gone publicly" half cannot
 * pass over an empty page. WHICH member a pool draws is a function of the fixture's `_seed`
 * and of the draw rule (`stateProseKernel.js` `drawVariant`, keyed
 * `seed::blockId::poolKey::v<vid>`), so a change to EITHER moves the drawn member without
 * moving one byte of the corpus, the desk or the paid-surface gate these arms exist to prove.
 * When the anchors were LITERAL SENTENCES, every one of them went red at that moment while
 * the thing they guard was perfectly well — twice, measured: car 8a-1 re-seeded three desk
 * pins by hand and car 8a-12 re-seeded SIXTEEN here (nine printed, seven hidden behind a `for`
 * loop that throws on the first).
 *
 * So the literals are gone. Each anchor below is now computed at test time through the SHIPPED
 * READ PATH — `composeStateProse` over the block, the pool, the audience and the slot bag the
 * desk itself uses (`tests/helpers/drawnProse.js`) — and a re-index, a rewrite of a wording or
 * an appended wording that wins the draw moves the member and the anchor TOGETHER. What the
 * arm asserts is unchanged in force: this block, at this pool, over this state, reaches the
 * rendered DOM privately and is silent on a free dossier.
 *
 * ⚠ THIS IS NOT "ASK THE DESK AND CHECK IT ANSWERED". The test still names the block, the
 * pool and the fills — the whole semantic claim — and computes from the CORPUS, while the
 * render comes from the DESK; the two meet only at the assertion. A desk that stopped drawing
 * the pool, lost a fill, or drew a different pool still reds on the liveness half.
 *
 * ⚠ THE SUFFIXED `_seed`s ARE HISTORY, NOT MACHINERY. They were searched at car 8a-12 to make
 * the old LITERALS hold (SPEAKING's cost 111,965 candidates, because eight independent pools
 * had to be satisfied at once). They are kept because other arms in this file — the patron-end
 * exclusion, the `Felix` slice, the DS-REL-2 pair count — are calibrated on the members these
 * seeds draw; they no longer carry the anchors, and no future car needs to search another one.
 */

/**
 * A town that genuinely DRAWS every Overview position the general desk owns. Each field is
 * in the shape the real producer writes — proved in the last describe — and each is the
 * CANONICAL path rather than the corpus title's abbreviation: the institution booleans live
 * at `economicState.compound.inst` and the food arithmetic at
 * `economicViability.metrics.foodBalance`, and a fixture that believed either abbreviation
 * would render BARE and dimension-less on every settlement ever generated.
 */
const SPEAKING = Object.freeze({
  // The seed reaches the draw and nothing else (`generalDeskRead.js`: `String(r?._seed ?? r?.id)`). Since point 124 the
  // draw keys on the town's id first (`pickKeyOf`), so `id` carries the seed's own string (it was 'steinmark', which no
  // reader of this file looks up) and every draw is the one the seed pinned. EIGHT pools are pinned off this one seed — the seven of the
  // Overview loop and DS-POP-3 through `COUNTED` — and since car 8a-13 every one of their
  // anchors is computed from this same seed rather than transcribed, so the seed may be
  // changed freely without searching for one that satisfies all eight at once.
  id: 'steinmark-16jm', name: 'Steinmark', _seed: 'steinmark-16jm', tier: 'town',
  prominentRelationship: {
    npc1: 'Mugain', npc2: 'Felix', type: 'Outstanding Debt',
    phrasing: 'Mugain and Felix are connected by something neither discusses openly.',
  },
  relationships: [{ flagDriven: false }, { flagDriven: false }],
  config: { terrainType: 'mountain', tradeRouteAccess: 'road' },
  // A CATALOGUE market row (the producer's own name), since census-1b unit A (d) (427f7b112) homed
  // DS-GEN-13's key on the market fact (`facts/market.js`: the catalogue's `market` tag on the live
  // roster) and db3ed88c1 put `declares: ["market"]` on MARKET-OPEN's brace: the old invented
  // 'The Stone Market' carries no tag, so the desk keyed NO-MARKET and the kernel refused MARKET-OPEN.
  institutions: [{ name: 'Weekly market', category: 'economy' }],
  economicState: {
    prosperity: 'Comfortable',
    foodSecurity: { label: 'Deficit' },
    isEntrepot: false,
    safetyProfile: { safetyLabel: 'Tense — Crime Wave' },
    compound: { inst: { hasCourtSystem: true, hasPrison: true } },
  },
  defenseProfile: {
    scores: { military: 55, monster: 30, internal: 70, economic: 45, magical: 15 },
    readiness: { label: 'Defensible' },
  },
  economicViability: {
    viable: false,
    metrics: {
      foodBalance: { dailyNeed: 1000, deficit: 400, rawDeficit: 400 },
      criticalIssueCount: 2,
    },
  },
  conflicts: [{
    intensity: 'high', parties: ['The Guild', 'The Council'],
    issue: 'Labor control', stakes: 'Market licensing',
  }],
  structuralViolations: ['a violation'],
  structuralSuggestions: ['a suggestion'],
  powerStructure: { factions: [{ faction: 'The Council', isGoverning: true }] },
  history: {},
});

/**
 * The corpus sentence this town draws at each Overview position, computed through the shipped
 * read path at this fixture's seed. The BLOCK, the POOL and the FILLS are the claim; which
 * wording of that pool wins the draw is the corpus's business and follows it.
 *
 * ⚠ THE SLOT BAGS ARE THE DESK'S OWN, not a superset, and the difference is load-bearing: a
 * bag with one extra fill makes a variant the desk considers UNANCHORED eligible here, which
 * moves the draw and reds the arm. (Measured while this car was written — adding
 * `timeband_age` to DS-GEN-14's bag drew a different member than the desk's.) `issue` and
 * `stakes` arrive through `phraseFill`, which lower-cases them; `govFaction` rides DS-GEN-7's
 * bag and is named by no variant of the pool below.
 */
const SPEAKING_SLOTS = Object.freeze({ settlement: 'Steinmark' });
const {
  GROUND, MARKET, INSTITUTIONS, HEALTH, CONFLICT, WARNING, CONNECTION,
} = drawnMembers({
  GROUND: { blockId: 'DS-GEN-12', poolKey: 'HIGH-GROUND' },
  MARKET: { blockId: 'DS-GEN-13', poolKey: 'MARKET-OPEN' },
  INSTITUTIONS: { blockId: 'DS-GEN-17', poolKey: 'ADMINISTERED' },
  HEALTH: { blockId: 'DS-GEN-3', poolKey: 'economicViability.viable: false' },
  CONFLICT: {
    blockId: 'DS-GEN-2',
    poolKey: 'intensity: high',
    slots: {
      ...SPEAKING_SLOTS,
      faction: 'The Guild', faction2: 'The Council',
      issue: 'labor control', stakes: 'market licensing',
    },
  },
  WARNING: {
    blockId: 'DS-GEN-7',
    poolKey: 'structuralViolations[]',
    slots: { ...SPEAKING_SLOTS, govFaction: 'The Council' },
  },
  CONNECTION: { blockId: 'DS-REL-2', poolKey: 'prominentRelationship present' },
  // CENSUS-2b item 2 (db3ed88c1): MARKET-OPEN's brace group declares `market`, which the kernel
  // reads against `facts` fail-closed — so the spec hands in `factsOf(SPEAKING)`, exactly what the
  // desk hands in at its entry (`generalStateProse.js` → `factsAnswered`).
}, { leaf: 'general', seed: pickKeyOf(SPEAKING, SPEAKING._seed), slots: SPEAKING_SLOTS, facts: factsOf(SPEAKING) });

/** The desk's own Overview lines for the speaking fixture. */
const desk0 = () => generalDeskLines(SPEAKING, { publicDossier: false, stresses: [] }).overview;

/** @param {boolean} publicDossier */
const renderTab = (publicDossier) => render(e(OverviewTab, {
  settlement: SPEAKING, narrativeNote: null, onNavigateTab: () => {},
  publicDossier, playerView: false, worldState: null,
})).container.textContent;

describe('THE GENERAL DESK DRAWS ON THE OVERVIEW TAB — and is silent for a free viewer', () => {
  test('six blocks reach the rendered DOM privately and NONE of them reach a public dossier', () => {
    // Direction 1 captured BEFORE cleanup: `container.textContent` empties at unmount, so
    // reading it afterwards would assert the liveness anchor against an empty string.
    const priv = renderTab(false);
    cleanup();
    const pub = renderTab(true);
    // The DESK's own lines for each woven position, so every anchor below is put through the
    // weave at the index the renderer sees (`onPage`). DS-GEN-2's conflict lines are NOT
    // woven — they are index-paired with the caller's own conflict rows and render one per
    // row — so that anchor travels as the corpus drew it.
    const desk = generalDeskLines(SPEAKING, { publicDossier: false, stresses: [] }).overview;
    // ⛔ COLLECT-THEN-ASSERT (car 8a-13). A bare `for` over pins throws on the FIRST one, so
    // the §919 whole-suite proof printed nine failing sentences over SIXTEEN moved pins and
    // the seven behind them were invisible. Every position now runs and the roster travels
    // with the true count (tests/helpers/seedFailures.js).
    expectNoSeedFailures(collectSeedFailures([
      [onPage(siteClause(MARKET), desk.siteLines, SPEAKING), 'DS-GEN-13 the market (overview.market)'],
      [onPage(siteClause(INSTITUTIONS), desk.siteLines, SPEAKING), 'DS-GEN-17 the roster (overview.institutions)'],
      // DS-GEN-12 (overview.ground) left this list at the owner's word of 2026-11-09 (OWNER-WORDS-DOSSIER
      // item 2: "In 'the place' the second paragraph seems redundant"): the ground lens re-introduced the
      // place the arrival scene had just drawn, and its row glances; the arm below pins its silence.
      // DS-GEN-3 (overview.systemsHealth) is NOT in this list since owner order 2026-09-17,
      // and DS-GEN-2, DS-GEN-7 and DS-REL-2 left it at the chair's ruling of 2026-10-30
      // (T1-6, T1-9, T1-10): those positions glance; the arm below pins their silence.
    ], ([sentence, label]) => expectPresentThenAbsent(
      priv, pub, sentence, `the general desk at ${label}`,
    )), 'every Overview position draws privately and is silent on a public dossier');
  });

  test('DS-GEN-12, the ground, prints NO sentence, even privately (OWNER-WORDS-DOSSIER item 2, 2026-11-09)', () => {
    const priv = renderTab(false);
    expect(desk0().siteLines.length, 'the other site lines still draw').toBeGreaterThan(0);
    expectAbsentWithAnchor(priv, siteClause(GROUND), onPage(siteClause(MARKET), desk0().siteLines, SPEAKING),
      'the ground lens re-introduces the place again');
  });

  test('DS-GEN-2, DS-GEN-7 and DS-REL-2 print NO sentence beside their rows, even privately (T1-6/T1-9/T1-10)', () => {
    const priv = renderTab(false);
    // Each anchor is the datum the cut sentence used to restate, on the same render.
    expectAbsentWithAnchor(priv, CONFLICT, 'Labor control', 'DS-GEN-2 prints under its conflict row again');
    expectAbsentWithAnchor(priv, WARNING, 'Labor control', 'DS-GEN-7 prints beside the warning rows again');
    expectAbsentWithAnchor(priv, CONNECTION, 'Mugain and Felix are connected by something neither discusses openly.',
      'a DS-REL-2 lens prints above the phrasing again');
    // READER-R1 ruling 1 (2026-11-05): the structural validator's rows and suggestions left the
    // DM page for the Viability tab's staff panel, so neither header nor row prints here (the
    // X-8 suffix pin went with its headers).
    expectAbsentWithAnchor(priv, 'Structural Issues', 'Labor control', 'the validator block is back on the DM page');
    expectAbsentWithAnchor(priv, 'a violation', 'Labor control', 'a validator row is back on the DM page');
    expectAbsentWithAnchor(priv, 'a suggestion', 'Labor control', 'a validator suggestion is back on the DM page');
  });

  test('THE PLACE is one passage: the arrival scene first, then the site lines trimmed to their first clause (T1-2)', () => {
    const ARRIVAL = 'Arrival scene fixture: a bell rings twice, then stops.';
    const town = { ...SPEAKING, arrivalScene: ARRIVAL, pressureSentence: 'The guild and the council are counting votes.' };
    const { container } = render(e(OverviewTab, {
      settlement: town, narrativeNote: null, onNavigateTab: () => {},
      publicDossier: false, playerView: false, worldState: null,
    }));
    const text = container.textContent || '';
    expectAbsentWithAnchor(text, 'The ground and the company it keeps', 'Arrival scene', 'the old site title is back');
    // The arrival scene prints ONCE, verbatim, and before the site lines.
    expect(text.split(ARRIVAL).length - 1, 'the arrival scene prints once').toBe(1);
    const desk = generalDeskLines(town, { publicDossier: false, stresses: [] }).overview;
    const firstSite = onPage(siteClause(MARKET), desk.siteLines, town);
    expect(text.indexOf(ARRIVAL)).toBeLessThan(text.indexOf(firstSite));
    expect(text.indexOf('Arrival scene')).toBeLessThan(text.indexOf(ARRIVAL));
    // Each site line is its first clause only: the aphorism after `;` or a joined clause is cut.
    expect(desk.siteLines.length, 'the site lines drew').toBe(2);
    for (const line of desk.siteLines) expect(siteClause(line), 'a site line keeps a second clause').toBe(line);
    cleanup();
    // On a public dossier the desk lines go dark and the arrival scene (the datum) stays.
    const pub = render(e(OverviewTab, {
      settlement: town, narrativeNote: null, onNavigateTab: () => {},
      publicDossier: true, playerView: false, worldState: null,
    })).container.textContent || '';
    expectAbsentWithAnchor(pub, firstSite, ARRIVAL, 'a desk site line reached a public dossier');
  });

  test('THE PLACE ends on the arrival scene; the woven block moves below Systems Health (OWNER-WORDS-DOSSIER item 2b)', () => {
    // The owner, 2026-11-09: "In 'the place' the second paragraph seems redundant. The first was
    // amazing." The block is NOT deleted (its sentences have no other home on the page): it stands
    // after the Systems Health section with no heading of its own (the heading vetoed, SW-9).
    const ARRIVAL = 'Arrival scene fixture: a bell rings twice, then stops.';
    const town = { ...SPEAKING, arrivalScene: ARRIVAL };
    const { container, getByTestId } = render(e(OverviewTab, {
      settlement: town, narrativeNote: null, onNavigateTab: () => {},
      publicDossier: false, playerView: false, worldState: null,
    }));
    const place = getByTestId('overview-place');
    expect(place.textContent, 'The place is its title and the arrival scene alone').toBe(`Arrival scene${ARRIVAL}`);
    const desk = generalDeskLines(town, { publicDossier: false, stresses: [] }).overview;
    const firstSite = onPage(siteClause(MARKET), desk.siteLines, town);
    const block = getByTestId('overview-site-lines');
    // The owner vetoed the proposed heading (2026-11-09 03:5x, "No."; SW-9): the block carries none.
    expect(block.textContent.startsWith(firstSite), 'the moved block opens on its first site line, no heading').toBe(true);
    const text = container.textContent || '';
    expect(text, 'the vetoed heading is gone').not.toContain('Trade and the houses'); // anchored: the block is asserted to open on its first site line above
    expect(text, 'its struck alternative never lands').not.toContain('Trade and institutions'); // anchored: the block is asserted to open on its first site line above
    // RE-AIMED (LOOK SUMMARY 1): the head in the owner's case; anchored, so a missing head reds rather than reads as -1.
    expect(text.indexOf('Systems health'), 'the Systems Health head is on the page').toBeGreaterThanOrEqual(0);
    expect(text.indexOf('Systems health'), 'the block follows the Systems Health section').toBeLessThan(text.indexOf(firstSite));
    expect(text.split(firstSite).length - 1, 'the site lines print once').toBe(1);
  });

  test('a scene opening on a one-letter word takes the --lone drop-cap; "The road…" does not (SW-9, the "Amerchant" cure)', () => {
    const lone = render(e(OverviewTab, {
      settlement: { ...SPEAKING, arrivalScene: 'A merchant argues with a carter at the gate.' },
      narrativeNote: null, onNavigateTab: () => {}, publicDossier: false, playerView: false, worldState: null,
    }));
    const p1 = lone.getByTestId('overview-place-arrival');
    // the space after the big letter stands in an element of its own, so that a browser keeps it for whoever copies the scene (it gave "Amerchant")
    expect(p1.textContent).toBe('A\u00a0merchant argues with a carter at the gate.');
    expect(p1.querySelector('.lk-overview-space')?.textContent).toBe('\u00a0');
    expect(p1.className.split(' ')).toEqual(['lk-dropcap', 'lk-overview-lone', 'lk-i']); // re-aimed (LOOK SUMMARY 1): the kit's drop-cap, the Overview sheet's --lone
    lone.unmount();
    const plain = render(e(OverviewTab, {
      settlement: { ...SPEAKING, arrivalScene: 'The road narrows at the gate.' },
      narrativeNote: null, onNavigateTab: () => {}, publicDossier: false, playerView: false, worldState: null,
    }));
    const p2 = plain.getByTestId('overview-place-arrival');
    expect(p2.textContent).toBe('The road narrows at the gate.');
    expect(p2.querySelector('.lk-overview-space')).toBeNull();
    expect(p2.className, 'a many-letter first word keeps the plain drop-cap').toBe('lk-dropcap lk-i'); // re-aimed (LOOK SUMMARY 1)
  });

  test('the identity strip carries the culture scope phrase and who governs (X-5 / T1-1)', () => {
    const town = {
      ...SPEAKING,
      culturalIdentity: { key: 'germanic', label: 'Germanic-inspired' },
      powerStructure: { governingName: 'The Burgher Council', stability: 'Stable', factions: [] },
      history: { historicalCharacter: 'Character fixture line.' },
    };
    // RE-KEYED BY CAUSE (SW-B7b fourth seat, B10(a)): a shared page prints the identity line the
    // owner's save composed (`overview:identity`), so the fixture is stamped as its save stamps it.
    const stamp = (t) => withPublicProse(t, composePublicProse(t));
    const { container } = render(e(OverviewTab, {
      settlement: stamp(town), narrativeNote: null, onNavigateTab: () => {},
      publicDossier: true, playerView: false, worldState: null,
    }));
    const line = container.querySelector('[data-testid="overview-identity-line"]')?.textContent || '';
    // RE-AIMED (FIXES 6, (GB)): the owner's word of 2026-12-19, "Governed by should be in its own row": the culture's sentence keeps
    // its row, and "Governed by:" with the governing name and the stability stands on a row of its own under it, the words as served.
    const governsRow = container.querySelector('[data-testid="overview-identity-governs"]');
    const governs = governsRow?.textContent || '';
    // STYLE-2 FIRST-IMPRESSIONS (A·O2, 2026-11-09): the fixture's seed picks the official frame, and
    // its roster holds no guild, so the line says what the record holds
    expect(line).toBe('Germanic-inspired: built in timber and stone, and run by its estates.');
    expect(governs).toBe('Governed by: The Burgher Council · Stable');
    expect(governsRow.previousElementSibling, 'the governing row stands under the culture\'s row')
      .toBe(container.querySelector('[data-testid="overview-identity-line"]'));
    expect([governsRow.tagName, governsRow.className]).toEqual(['P', 'lk-head__line']); // the head's own line, no new size or colour
    // The governing name is generated text: it wraps like the sentence it closes, never held on
    // one line by a nowrap that would push a long council name past a phone's edge (ODQ §934.23).
    // Kept over both rows (FIXES 6, (GB)): no element of either row holds the name on one line, by its own style or by a class of the
    // page's sheet; the one held run is the separating dot, held to the word before it (FIXES 6, (T7)), and it holds no letter.
    const rows = '[data-testid="overview-identity-line"], [data-testid="overview-identity-line"] *, [data-testid="overview-identity-governs"], [data-testid="overview-identity-governs"] *';
    const held = [...container.querySelectorAll(rows)].filter((el) => el.style.whiteSpace === 'nowrap'
      || (el.classList.contains('lk-overview-dot') && /[A-Za-z]/.test(el.textContent)) || (el.className && !/^(lk-head__line|lk-head__label|lk-overview-dot)$/.test(el.className)));
    expect(held.length, 'the identity rows hold the governing name on one line').toBe(0);
    expect(governsRow.querySelectorAll('.lk-overview-dot').length, 'positive control: the dot is read').toBe(1);
    cleanup();
    // A culture with no authored phrase takes no fallback: the character line stays the strip's quote only.
    const mixed = { ...town, culturalIdentity: { key: 'mixed', label: 'Germanic-inspired + Latin-inspired' } };
    const text = render(e(OverviewTab, {
      settlement: stamp(mixed), narrativeNote: null, onNavigateTab: () => {},
      publicDossier: true, playerView: false, worldState: null,
    })).container.textContent || '';
    expect(text.split('Character fixture line.').length - 1, 'the character line prints once').toBe(1);
  });

  test('siteClause keeps the first clause and leaves a one-clause sentence whole', () => {
    // Synthetic sentences, not corpus members (the drawn-anchor law): the rule is the claim.
    expect(siteClause('The quay is short; the boats tie up two deep.')).toBe('The quay is short.');
    expect(siteClause('The mill is old, because the river moved.')).toBe('The mill is old.');
    expect(siteClause('The wall is low, not only in places, and nobody mends it.'))
      .toBe('The wall is low, not only in places.');
    const whole = 'The bell tower leans a little to the east.';
    expect(siteClause(whole)).toBe(whole);
    expect(siteClause(null)).toBeNull();
  });

  test('SYSTEMS HEALTH keeps its bars and prints NO sentence list under them (owner order 2026-09-17)', () => {
    // The owner: "Regarding the 10 different sentences, either simply pick just one or remove
    // that entire section." The chair ruled REMOVE. The section is found by its own header, so
    // the absence below is judged inside the section that used to print the stack.
    // X-13 (2026-10-30): Military Might and Internal Security are cut (Foundations and the
    // Defense tab carry the same reading); the three below and Food Security remain.
    // SPELLING 1 (the owner, 2026-12-19, "Do British spelling everywhere"; the chair's ruling of 17:09 UTC): the word moved to its British form.
    const BAR_LABELS = ['Monster defence', 'Economic resilience', 'Magical capability', 'Food security'];
    const towns = [
      SPEAKING,
      ...[['town', 'germanic'], ['city', 'norse'], ['village', 'celtic']].map(([settType, culture], i) => (
        generateSettlementPipeline({ settType, culture }, null, { seed: `health-stack-${i}`, customContent: {} }))),
    ];
    for (const town of towns) {
      const { container } = render(e(OverviewTab, {
        settlement: town, narrativeNote: null, onNavigateTab: () => {},
        publicDossier: false, playerView: false, worldState: null,
      }));
      // RE-AIMED TO THE NEW LOOK (LOOK SUMMARY 1): the section is the kit's section fold, its head the fold's summary,
      // spelled in the owner's case (deviceChoices :: headCase); the section is the fold.
      // RE-AIMED BY CURES AFTER 12 (C7, Z-15 point 5): the section does not fold; its head is the head's line, its host the section.
      const header = [...container.querySelectorAll('.lk-secfold__summary')].find((b) => (b.textContent || '').includes('Systems health'));
      expect(header, `${town.name}: the Systems Health section is gone`).toBeTruthy();
      const host = header.closest('.lk-secfold');
      const text = host.textContent || '';
      // THE BARS AND THEIR LABELS STILL RENDER — the datum was never the stack.
      for (const label of BAR_LABELS.slice(0, 3)) expect(text, `${town.name}: the ${label} bar is gone`).toContain(label);
      for (const cut of ['Military Might', 'Internal Security']) expectAbsentWithAnchor(text, cut, 'Monster defence', `${town.name}: the ${cut} bar is back`);
      if (town.economicState?.foodSecurity?.label) expect(text).toContain('Food security');
      // …AND NO SENTENCE LIST. Every DS-GEN-3 line was a <p> in this section; nothing else in
      // it is (the caption is a div, the badge is spans), so a returning stack reds here.
      expect(host.querySelectorAll('p').length, `${town.name}: a sentence list is back under the Systems Health bars`).toBe(0);
      cleanup();
    }
    // The drawn DS-GEN-3 member SPEAKING used to print here is absent from the whole page,
    // anchored on the bar label that sits in the same section.
    const priv = renderTab(false);
    expectAbsentWithAnchor(priv, HEALTH, 'Monster defence', 'DS-GEN-3 still prints under the Systems Health bars');
  });

  test('⛔ THE OVERVIEW NEVER PRINTS "NO CRISIS" BESIDE ITS OWN CRISIS BANNER (owner order 2026-09-17)', () => {
    // The Kamalavalli contradiction: a Politically Fractured card with its Active crisis badge,
    // then "There is no crisis on the books…". Driven over generated crisis towns in the DOM,
    // with the no-crisis pool's every member filled for the town, so no wording escapes.
    const crisisConfigs = [
      { settType: 'village', culture: 'celtic', stressTypes: ['politically_fractured'] },
      { settType: 'town', culture: 'germanic', stressTypes: ['famine'] },
      { settType: 'city', culture: 'norse', stressTypes: ['famine', 'wartime'] },
    ];
    let judged = 0;
    for (const [i, config] of crisisConfigs.entries()) {
      const town = generateSettlementPipeline(config, null, { seed: `one-crisis-truth-${i}`, customContent: {} });
      const noCrisis = poolMemberTexts({
        leaf: 'stressors', blockId: 'DS-STR-1', poolKey: "Overview's own section framing", slots: { settlement: town.name },
      });
      for (const playerView of [false, true]) {
        const text = render(e(OverviewTab, {
          settlement: town, narrativeNote: null, onNavigateTab: () => {},
          publicDossier: false, playerView, worldState: null,
        })).container.textContent;
        cleanup();
        if (!text.includes('Active crisis')) continue;
        judged += 1;
        for (const sentence of noCrisis) {
          expectAbsentWithAnchor(text, sentence, 'Active crisis', `${town.name} prints a no-crisis line beside its own crisis banner`);
        }
      }
    }
    expect(judged, 'no generated town rendered a crisis banner, so this arm judged nothing').toBeGreaterThan(0);
    // STRUCTURAL: the Overview's crisis block does not draw the no-banner rung at all, because
    // that block exists only when there IS a banner (R-DST-K keeps the calm town silent too).
    const source = readFileSync(join(HERE, '../../src/components/new/tabs/OverviewTab.jsx'), 'utf8');
    const code = source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
    expectAbsentWithAnchor(code, 'stressorProse.crisisFraming', 'stressorProse.crisisArity',
      'OverviewTab draws the no-crisis rung inside its crisis block again');
  });

  test('THE CRISIS CARD owns the crisis: no DS-STR-1 rung, one condition line, the pressure sentence last (T1-3)', () => {
    const configs = [
      { settType: 'village', culture: 'celtic', stressTypes: ['politically_fractured'] },
      { settType: 'town', culture: 'germanic', stressTypes: ['famine'] },
    ];
    let judged = 0;
    for (const [i, config] of configs.entries()) {
      const town = generateSettlementPipeline(config, null, { seed: `crisis-card-${i}`, customContent: {} });
      const stresses = (Array.isArray(town.stress) ? town.stress : [town.stress]).filter(Boolean);
      if (!stresses.length || !town.pressureSentence) continue;
      judged += 1;
      const { container } = render(e(OverviewTab, {
        settlement: town, narrativeNote: null, onNavigateTab: () => {},
        publicDossier: false, playerView: false, worldState: null,
      }));
      const text = container.textContent || '';
      // The pressure sentence prints ONCE, as the last card's last line, not in the dark box.
      expect(text.split(town.pressureSentence).length - 1, `${town.name}: the pressure sentence prints once`).toBe(1);
      expect(container.querySelector('[data-testid="overview-crisis-pressure"]')?.textContent).toBe(town.pressureSentence);
      // The conditions merge into the card: the standalone block is gone under a crisis.
      expectAbsentWithAnchor(text, 'What the settlement is living through', 'Active crisis', `${town.name}: the conditions block stands beside the card`);
      // DS-STR-1's per-banner rung is cut: no member of the banner's pool reaches the page.
      for (const v of stresses) {
        const poolKey = crisisBannerPoolKey(v.type);
        if (!poolKey) continue;
        for (const member of poolMemberTexts({ leaf: 'stressors', blockId: 'DS-STR-1', poolKey, slots: { settlement: town.name } })) {
          expectAbsentWithAnchor(text, member, String(crisisNamePrinted(v.label)), `${town.name}: the DS-STR-1 rung prints on its card again`);
        }
      }
      cleanup();
    }
    expect(judged, 'no generated town carried a crisis and a pressure sentence').toBeGreaterThan(0);
  });

  test('with no crisis the pressure sentence stands alone, and yields to the notable connection it repeats (T1-7)', () => {
    const PHRASE = 'Mugain and Felix are connected by something neither discusses openly.';
    const same = { ...SPEAKING, pressureSentence: PHRASE };
    const text = render(e(OverviewTab, {
      settlement: same, narrativeNote: null, onNavigateTab: () => {},
      publicDossier: false, playerView: false, worldState: null,
    })).container.textContent || '';
    expect(text.split(PHRASE).length - 1, 'the shared sentence prints once, as the phrasing').toBe(1);
    cleanup();
    const own = { ...SPEAKING, pressureSentence: 'Pressure fixture: the council is short three votes.' };
    const text2 = render(e(OverviewTab, {
      settlement: own, narrativeNote: null, onNavigateTab: () => {},
      publicDossier: false, playerView: false, worldState: null,
    })).container.textContent || '';
    expect(text2).toContain('Pressure fixture: the council is short three votes.');
  });

  test('the gate takes the CORPUS SENTENCES ONLY — every datum on the page survives it', () => {
    const pub = renderTab(true);
    // The conflict row keeps its parties, its badge and its issue; only the banded sentence
    // beneath them goes. A gate that blanked the datum would be a different defect.
    expect(pub).toContain('The Guild');
    expect(pub).toContain('The Council');
    expect(pub).toContain('Labor control');
    expect(pub).toContain('High');
    // The Notable Connection DATUM survives too — only the banded sentence above it goes.
    expect(pub).toContain('Mugain and Felix are connected by something neither discusses openly.');
  });
});

describe('THE ONE CALLER — the reader, not the tabs, holds the desk and the gate', () => {
  test('the Overview positions draw through the reader, and go silent as one', () => {
    const drawn = generalDeskLines(SPEAKING, { publicDossier: false, stresses: [] }).overview;
    // Every SPEAKING position the desk owns speaks on this town, so the silence below is a
    // gate rather than a town with nothing to say.
    expect(drawn.siteLines.length, 'market + institutions (the ground glances, OWNER-WORDS-DOSSIER item 2)').toBe(2);
    // DS-GEN-3 GLANCES since owner order 2026-09-17: the reader draws no sentence there even
    // privately, and the six positions around it prove the reader is live.
    expect(drawn.healthLines, 'overview.systemsHealth glances, so no DS-GEN-3 line is drawn').toEqual([]);
    // DS-GEN-6 and DS-GEN-5 GLANCE since the chair's ruling of 2026-10-30 (T1-8):
    // "Settlement Origin" is the one home of why the town is here.
    expect(drawn.originLines, 'overview.origin glances').toEqual([]);
    expect(drawn.situationLine, 'overview.situation glances').toBeNull();
    // DS-GEN-2, DS-GEN-7 and DS-REL-2 GLANCE since the chair's ruling of 2026-10-30: the
    // reader draws no sentence there even privately. The conflict list stays INDEX-PAIRED
    // (one null per conflict row) so a later sentence row cannot slip its pairing.
    expect(drawn.warningLines, 'overview.warnings glances').toEqual([]);
    expect(drawn.conflictLines, 'overview.conflicts glances, one null per row').toEqual([null]);
    expect(drawn.connectionLines, 'overview.notableConnection glances').toEqual([]);
    const level = { ...SPEAKING, prominentRelationship: null, relationships: undefined };
    expect(generalDeskLines(level, { stresses: [] }).overview.siteLines.length,
      'the rest of the desk went dark with it').toBe(2);

    const silent = generalDeskLines(SPEAKING, { publicDossier: true, stresses: [] }).overview;
    expect(silent.siteLines).toEqual([]);
    expect(silent.healthLines).toEqual([]);
    expect(silent.originLines).toEqual([]);
    expect(silent.warningLines).toEqual([]);
    expect(silent.conflictLines.filter(Boolean)).toEqual([]);
    expect(silent.situationLine).toBeNull();
    expect(silent.connectionLines).toEqual([]);
  });

  test('DS-GEN-6 draws no line on a measured or an unmeasured town now that its row glances (T1-8)', () => {
    // The desk's own fail-closed rule (kernel law 5, the demoted `deficit` dimension) is
    // still pinned at the desk in tests/domain/generalStateProseDesk.test.js; at the reader
    // the position is silent on both kinds of town, and the rest of the desk still draws.
    const unmeasured = { ...SPEAKING, economicViability: { viable: false, metrics: {} } };
    for (const town of [SPEAKING, unmeasured]) {
      const overview = generalDeskLines(town, { stresses: [] }).overview;
      expect(overview.originLines).toEqual([]);
      expect(overview.siteLines.length).toBe(2); // the ground glances (OWNER-WORDS-DOSSIER item 2)
    }
  });
});

const HERE = dirname(fileURLToPath(import.meta.url));

describe('THE FIXTURE IS SHAPED LIKE A REAL TOWN (the desk law\'s trap 4)', () => {
  test('every field this desk reads carries the shape the real generator writes', () => {
    const real = generateSettlementPipeline(
      { settType: 'town', culture: 'germanic', terrainOverride: 'mountain', tradeRouteAccess: 'road' },
      null,
      { seed: 'sf-test-2026-04', customContent: {} },
    );
    /** @param {unknown} v */
    const shape = (v) => (Array.isArray(v) ? 'array' : v === null ? 'null' : typeof v);
    /** @type {ReadonlyArray<[string, unknown, unknown]>} */
    const pairs = [
      ['config.terrainType', SPEAKING.config.terrainType, real.config?.terrainType],
      ['economicState.prosperity', SPEAKING.economicState.prosperity, real.economicState?.prosperity],
      ['economicState.foodSecurity.label', SPEAKING.economicState.foodSecurity.label, real.economicState?.foodSecurity?.label],
      ['safetyProfile.safetyLabel', SPEAKING.economicState.safetyProfile.safetyLabel, real.economicState?.safetyProfile?.safetyLabel],
      ['economicState.compound.inst', SPEAKING.economicState.compound.inst, real.economicState?.compound?.inst],
      ['defenseProfile.scores', SPEAKING.defenseProfile.scores, real.defenseProfile?.scores],
      ['defenseProfile.readiness.label', SPEAKING.defenseProfile.readiness.label, real.defenseProfile?.readiness?.label],
      ['economicViability.metrics.foodBalance', SPEAKING.economicViability.metrics.foodBalance, real.economicViability?.metrics?.foodBalance],
      ['conflicts', SPEAKING.conflicts, real.conflicts],
      ['institutions', SPEAKING.institutions, real.institutions],
    ];
    for (const [path, mine, theirs] of pairs) {
      expect(shape(theirs), `${path}: the real generator no longer writes this field`).not.toBe('undefined');
      expect(shape(mine), `${path}: the fixture's shape has drifted from the producer's`).toBe(shape(theirs));
    }
    // NON-VACUITY: the comparison really did run against a generated town.
    expect(pairs.length).toBe(10);
    expect(real.name, 'the generator produced no settlement').toBeTruthy();
  });

  test('the ROUTER threads the public condition to every tab this lane draws on', () => {
    const router = readFileSync(join(HERE, '../../src/components/OutputContainer.jsx'), 'utf8');
    expect(router).toContain('const publicDossier = readOnly && !saveId && !past;');
    const overviewCase = router.split('\n').find((l) => l.includes("case 'overview':"));
    expect(overviewCase).toBeTruthy();
    expect(overviewCase).toContain('publicDossier={publicDossier}');
  });
});

/**
 * A record that draws all three HISTORY positions. The event rows carry the shape the real
 * producer writes — a STRING `severity`, a boolean `anchored`, an ARRAY `lastingEffects` —
 * which is not the shape `history.currentTensions[]` uses for the same-named field, and that
 * difference is exactly why DS-GEN-1 stays dark while DS-GEN-9 speaks.
 */
const CHRONICLED = Object.freeze({
  // Four history pins ride this seed — DS-GEN-9's identity and marker, DS-GEN-14 and
  // DS-GEN-16 — and each is computed from it since car 8a-13 rather than transcribed.
  id: 'steinmark-w', name: 'Steinmark', _seed: 'steinmark-w', tier: 'town', // point 124: id = the seed (the pick key)
  history: {
    age: 285,
    historicalCharacter: 'A town that has outlasted its own explanations.',
    founding: {
      reason: 'grew at a strategic mountain pass',
      foundedBy: 'a miller who built a mill',
      initialChallenge: 'poor early harvests',
    },
    historicalEvents: [
      {
        type: 'disaster', name: 'The Great Fire', yearsAgo: 12, anchored: true,
        severity: 'major', lastingEffects: ['The stone ordinance'], description: 'It burned.',
      },
      {
        type: 'political', name: 'The Succession Crisis', yearsAgo: 240, anchored: false,
        severity: 'major', lastingEffects: ['Rival claimants'], description: 'It split.',
      },
    ],
    eventsTimeline: [],
    currentTensions: [],
  },
});

/**
 * The history chapter's four anchors, computed at CHRONICLED's seed.
 *
 * ⚠ THE MARKER'S BAG IS THE DESK'S `markerSlots` AND ITS DIMENSION IS ANSWERED. DS-GEN-9's
 * `event type: *` pools partition themselves by the demoted `anchor` dimension (kernel law 5),
 * so a read that does not answer it is UNREADABLE rather than "readable with everything" — the
 * fixture's marker event carries `anchored: true`. The two timebands are the ladder's own
 * words for this record: `heraldCausalGrammar`'s `a_decade` band at the event's twelve years
 * (predicate `a decade old`, since `a decade on`) and `older_than_bearers` at the town's 285
 * (predicate only — its adverbial column is null, which is why `timeband_since` is absent from
 * the identity bag).
 */
const CHRONICLED_SLOTS = Object.freeze({ settlement: 'Steinmark' });
const MARKER_SLOTS = Object.freeze({
  ...CHRONICLED_SLOTS,
  event: 'The Great Fire', timeband_age: 'a decade old', timeband_since: 'a decade on',
});
/** The `{calamity}` seam's fill, taken from the desk's own reader rather than transcribed. */
const CALAMITY = calamityFill('The Great Fire');
const RECORD_SLOTS = Object.freeze({
  ...CHRONICLED_SLOTS, calamity: CALAMITY, timeband_age: 'a decade old',
});
const {
  IDENTITY, MARKER, FOUNDED, RECORD,
} = drawnMembers({
  IDENTITY: {
    blockId: 'DS-GEN-9',
    poolKey: 'founding',
    slots: { ...CHRONICLED_SLOTS, timeband_age: 'older than its bearers' },
  },
  MARKER: {
    blockId: 'DS-GEN-9',
    poolKey: 'event type: disaster',
    slots: MARKER_SLOTS,
    dimensions: { anchor: 'anchored' },
  },
  FOUNDED: { blockId: 'DS-GEN-14', poolKey: 'FOUNDED-OLD' },
  RECORD: { blockId: 'DS-GEN-16', poolKey: 'ANCHORED-RECENT', slots: RECORD_SLOTS },
}, { leaf: 'general', seed: pickKeyOf(CHRONICLED, CHRONICLED._seed), slots: CHRONICLED_SLOTS, facts: factsOf(CHRONICLED) }); // BAR6-CULTURE (2026-11-16): DS-GEN-9's founding lens declares a size (`tier: >= village`, its oldest streets), so the read hands the fixture's facts, as the desk does (drawnProse.js cause 5)

/** @param {boolean} publicDossier */
const renderHistory = (publicDossier) => render(e(HistoryTab, {
  settlement: CHRONICLED, narrativeNote: null, recentEvents: [], onReroll: null,
  publicDossier, playerView: false,
})).container.textContent;

describe('THE HISTORY CHAPTER DRAWS ON THE HISTORY TAB — and is silent for a free viewer', () => {
  test('the one speaking history position reaches the DOM privately, not publicly; the two glance rows print no sentence', () => {
    const priv = renderHistory(false);
    cleanup();
    const pub = renderHistory(true);
    // DS-GEN-14 closes the Founding block (chair ruling H3; under its facts, X-16). DS-GEN-9
    // (history.identity) and DS-GEN-16 (history.record) are GLANCE rows by the same ruling (H3,
    // H4), so the reader hands back no sentence for them and the page prints none.
    const hist = generalDeskLines(CHRONICLED, { publicDossier: false }).history;
    expectPresentThenAbsent(priv, pub, onPage(FOUNDED, [hist.foundedLine], CHRONICLED),
      'the general desk at DS-GEN-14 founded once, grown since (history.founded)');
    expect(hist.identityLines, 'history.identity speaks again').toEqual([]);
    expect(hist.recordLine, 'history.record speaks again').toBeNull();
    const anchor = onPage(FOUNDED, [hist.foundedLine], CHRONICLED);
    for (const [sentence, label] of [[IDENTITY, 'DS-GEN-9 founding lens'], [MARKER, 'DS-GEN-9 marker lens'], [RECORD, 'DS-GEN-16 record line']]) {
      expectAbsentWithAnchor(priv, sentence, anchor, `${label} (glance)`);
    }
    // THE BLOCK LAW (X-16, BUILD-W2-BLOCKLAW U5): the sentence of texture sits UNDER the
    // founding facts it explains, never above them.
    const facts = priv.indexOf('a miller who built a mill');
    expect(facts).toBeGreaterThanOrEqual(0);
    expect(priv.indexOf(anchor)).toBeGreaterThan(facts);
  });

  test('the gate takes the corpus sentences ONLY — the record itself survives it', () => {
    const pub = renderHistory(true);
    // The datum the tab has always rendered is untouched: the age, the generator's own
    // character line, and the event rows all still carry their own words.
    expect(pub).toContain('285 years old');
    expect(pub).toContain('A town that has outlasted its own explanations.');
    expect(pub).toContain('The stone ordinance'); // RE-AIMED (row 683): the head prints the age alone, the band above it the name; the event's own row carries the record
  });

  test('⛔ NO DOUBLED ARTICLE reaches the reader — the {calamity} defect, driven in the DOM', () => {
    // Filling {calamity} with the event name verbatim printed "The The Economic Divide".
    // This is that defect as a rendered-output assertion rather than a note.
    const priv = renderHistory(false);
    expect(priv, 'a doubled article reached the page').not.toMatch(/\bThe The\b/); // anchored: the toContain(FOUNDED) below proves this same render drew a corpus sentence
    // ANCHORED: the same render really did draw a corpus sentence (the founding line; the
    // record line GLANCES since chair ruling H3, so the seam is also driven pool-wide below).
    const hist = generalDeskLines(CHRONICLED, { publicDossier: false }).history;
    expect(priv).toContain(onPage(FOUNDED, [hist.foundedLine], CHRONICLED));
    // And no unfilled seam survived into the page.
    expect(priv, 'an unfilled slot reached the reader').not.toMatch(/\{[a-z_]+\}/i); // anchored: the toContain(FOUNDED) two lines up proves the page carries corpus prose at all
    // ⛔ AND THE DEFECT'S REAL SUBJECT IS NOT LEFT TO SEED LUCK (car 8a-13). Only TWO of
    // ANCHORED-RECENT's three wordings name `{calamity}` at all, so which of them the render
    // above happens to draw decides whether the DOM arm touches the seam. Every wording of the
    // pool is therefore filled from the desk's own reader and checked directly — a member
    // appended tomorrow is covered the day it lands.
    const filled = poolMemberTexts({
      leaf: 'general', blockId: 'DS-GEN-16', poolKey: 'ANCHORED-RECENT', slots: RECORD_SLOTS,
    });
    expect(CALAMITY, 'the calamity fill went undefined — the seam would drop, not double')
      .toBe('great fire');
    expectNoSeedFailures(collectSeedFailures(filled, (text) => {
      expect(text, 'a doubled article in a filled seam').not.toMatch(/\b(the|a|an)\s+(the|a|an)\b/i); // anchored: `filled` comes from poolMemberTexts, which throws rather than returning an empty roster, and the toBe on CALAMITY above proves the seam really carried a fill
      expect(text, 'an unfilled seam').not.toMatch(/\{[a-z_]+\}/i); // anchored: same roster, same CALAMITY fill proof two lines up
    }), `every wording of DS-GEN-16 :: ANCHORED-RECENT fills cleanly (${filled.length} of 3)`);
  });

  test('the ROUTER threads publicDossier to the history tab', () => {
    const router = readFileSync(join(HERE, '../../src/components/OutputContainer.jsx'), 'utf8');
    const historyCase = router.split('\n').find((l) => l.includes("case 'history':"));
    expect(historyCase).toBeTruthy();
    expect(historyCase).toContain('publicDossier={publicDossier}');
  });
});

/**
 * DS-GEN-11 on the viability page and DS-HK-1 on the plot-hooks page. Both fixtures carry the
 * CANONICAL paths: the contradiction count at `economicViability.metrics.criticalIssueCount`,
 * which is where the producer writes it and NOT where the corpus title abbreviates it to.
 */
const UNVIABLE = Object.freeze({
  // DS-GEN-11's three lenses ride this seed, and each anchor is computed from it (car 8a-13).
  id: 'steinmark-c', name: 'Steinmark', _seed: 'steinmark-c', // point 124: id = the seed (the pick key)
  economicViability: {
    viable: false,
    summary: '✗ NOT VIABLE: the sums do not close',
    // R7 (RULING-R, the eleventh chair, 2026-11-27): the contradiction lens prints only beside contradictions the tab lists
    // by title, so the two the count claims are listed (the generator's own shape: foodBalance.js's critical issue).
    issues: [
      { severity: 'critical', category: 'Food Production', title: 'Uncovered Local Food Deficit', description: 'Settlement cannot cover ~400 lbs of food per day (40% of needs) and has no dependable trade route.' },
      { severity: 'critical', category: 'Trade', title: 'No Dependable Trade Route', description: 'The road that carries the town\'s food in is closed half the year.' },
    ], warnings: [],
    metrics: {
      criticalIssueCount: 2, tradeAccess: 'road',
      foodBalance: { dailyNeed: 1000, deficit: 400, rawDeficit: 400 },
    },
  },
});

/** DS-GEN-11's three lenses, each read through the same one-slot bag `rung()` hands them. */
const { VERDICT, CONTRADICTIONS, FIRST_SURVEY } = drawnMembers({
  VERDICT: { poolKey: 'viable: false: the arithmetic does not close' },
  CONTRADICTIONS: { poolKey: 'criticalIssueCount: critical contradictions on the record' },
  FIRST_SURVEY: { poolKey: 'THE FIRST-SURVEY QUALIFICATION' },
}, {
  leaf: 'general', blockId: 'DS-GEN-11', seed: pickKeyOf(UNVIABLE, UNVIABLE._seed), slots: { settlement: 'Steinmark' },
});

describe('THE VIABILITY VERDICT DRAWS — and is silent for a free viewer', () => {
  test('the ONE surviving DS-GEN-11 lens (the contradictions) reaches the DOM privately and never a public dossier; the cut two do not draw', () => {
    const priv = render(e(ViabilityTab, {
      settlement: UNVIABLE, narrativeNote: null, publicDossier: false,
    })).container.textContent;
    cleanup();
    const pub = render(e(ViabilityTab, {
      settlement: UNVIABLE, narrativeNote: null, publicDossier: true,
    })).container.textContent;
    // ⭐ UX CONSOLIDATION 2026-10-30 (RULINGS-T2 T2-13): ONE lens of three draws. The verdict
    // lens restated the headline and the first-survey lens restated the page's vintage label;
    // the contradiction reading is the one that carries something the panel does not.
    const verdict = generalDeskLines(UNVIABLE, { publicDossier: false }).viability.verdictLines;
    expect(verdict, 'the position draws exactly the contradiction lens').toEqual([onPage(CONTRADICTIONS, verdict, UNVIABLE)]);
    expectPresentThenAbsent(priv, pub, onPage(CONTRADICTIONS, verdict, UNVIABLE), 'DS-GEN-11 the contradiction count (viability.verdict)');
    expect(priv, 'the cut verdict lens drew').not.toContain(VERDICT); // anchored: expectPresentThenAbsent above proves priv carries the position
    expect(priv, 'the cut first-survey lens drew').not.toContain(FIRST_SURVEY); // anchored: same render as above
    expect(priv.slice(1), 'the cut verdict lens drew, stood down').not.toContain(VERDICT.slice(VERDICT.indexOf(' '))); // anchored: same render as above
    // The DATUM survives the gate: the headline and the pill keep their own words.
    // The word moved with the lift: both surfaces now read domain/display/viabilityVerdict.js,
    // which speaks the verdict at rung 3 ('Not viable') instead of the tab's old private shout.
    expect(pub).toContain('Not viable');
    expect(pub).toContain('Critical issues (2)'); // sheet 10, row 1147: the list's head states the count
  });

  test('the ROUTER threads publicDossier to the viability tab', () => {
    const router = readFileSync(join(HERE, '../../src/components/OutputContainer.jsx'), 'utf8');
    const line = router.split('\n').find((l) => l.includes("case 'viability':"));
    expect(line).toBeTruthy();
    expect(line).toContain('publicDossier={publicDossier}');
  });
});

describe('THE PLOT HOOKS PAGE IS THE CARDS, GROUPED BY SOURCE PAGE (chair rulings, 2026-10-30)', () => {
  /**
   * A town whose hooks really do span source pages. The page collects them itself, so this
   * fixture carries the rows `collectPlotHooks` reads.
   */
  const HOOKED = Object.freeze({
    id: 'steinmark', name: 'Steinmark', _seed: 'steinmark',
    npcs: [{ name: 'Mugain', role: 'Reeve', plotHooks: ['A ledger has gone missing from the hall.'] }],
    history: {
      currentTensions: [{
        type: 'crime_wave', description: 'The wharf has its own law.',
        plotHooks: ['Somebody is paying the watch to look the other way.'],
      }],
    },
  });

  test('no "Plot hooks" title and no DS-HK-1 framing, privately or publicly; the hooks keep their own words', () => {
    for (const publicDossier of [false, true]) {
      const { container } = render(e(PlotHooksTab, { settlement: HOOKED, publicDossier }));
      const text = container.textContent || '';
      expectAbsentWithAnchor(text, 'Plot hooks', 'A ledger has gone missing from the hall.', 'the tab title is back');
      expect(text).toContain('Somebody is paying the watch to look the other way.');
      cleanup();
    }
    // The desk position glances: the reader hands the page no framing line even privately.
    const hooks = collectPlotHooks(HOOKED);
    const { framingLines } = generalDeskLines(HOOKED, {
      publicDossier: false, hookCategories: hooks.map((h) => h && h.category), clockIds: [],
    }).hooks;
    expect(framingLines, 'plot_hooks.framing glances').toEqual([]);
  });

  test('the cards are grouped under their source page, in page order, each group in collector order', () => {
    const town = generateSettlementPipeline(
      { settType: 'town', culture: 'germanic' }, null, { seed: 'hooks-a', customContent: {} },
    );
    const { container } = render(e(PlotHooksTab, { settlement: town, publicDossier: false }));
    const groups = groupPlotHooksBySourcePage(collectPlotHooks(town));
    expect(groups.length, 'this town no longer spans two source pages, so the arm is free').toBeGreaterThan(1);
    const sections = [...container.querySelectorAll('section[data-testid^="plot-hooks-from-"]')];
    expect(sections.map((n) => n.getAttribute('data-testid'))).toEqual(groups.map((g) => `plot-hooks-from-${g.page.id}`));
    for (const [i, { page, hooks }] of groups.entries()) {
      const text = sections[i].textContent || '';
      expect(text.startsWith(page.label), `${page.label}: the caption does not lead its group`).toBe(true);
      expect(text).toContain(hooks[0].text);
    }
  });

  test('F16 (R1): the empty state says what is absent and does not coach where hooks come from', () => {
    const { container } = render(e(PlotHooksTab, { settlement: { id: 'bare', name: 'Bare', history: {} }, publicDossier: false }));
    expectAbsentWithAnchor(container.textContent || '', 'They are drawn from', 'No plot hooks recorded.', 'the coaching sentence is back');
  });

  test('the ROUTER threads publicDossier to the plot-hooks tab', () => {
    const router = readFileSync(join(HERE, '../../src/components/OutputContainer.jsx'), 'utf8');
    const line = router.split('\n').find((l) => l.includes("case 'plot_hooks':"));
    expect(line).toBeTruthy();
    expect(line).toContain('publicDossier={publicDossier}');
  });
});

/**
 * DS-GEN-18 on the ECONOMICS page — the fifth tab this desk reaches, and the first that
 * already had a desk of its own. The economy desk keeps its own gate at its own call; this
 * block comes through the GENERAL desk's one caller and carries that reader's gate, which
 * is what ARM 2's one-caller rule buys.
 *
 * ⛔ THE FIXTURE'S STALLED CHAIN IS SHAPED LIKE `computeActiveChains`'s OWN OUTPUT: an
 * `upstreamMissing[]` of CHAIN IDS (never resource names — that is the whole reason
 * `{resource}` is not offered on this key) and a `processingInstitutions[]` that is the
 * MATCHED subset, which is what the generator writes there.
 */
const FORGE = Object.freeze({
  id: 'forge_town', name: 'Forge Town', _seed: 'forge_town',
  economicState: Object.freeze({
    prosperity: 'Modest', isEntrepot: false, primaryImports: [], incomeSources: [],
    activeChains: [{
      chainId: 'smelting', label: 'Smelting', resource: 'Iron ore deposits',
      resourceActive: true, upstreamMissing: ['fuel'],
      status: 'vulnerable', supply: { state: 'short', wares: ['charcoal'] }, // ROUND 1, wealth (2026-12-25): work counts as held up only where the card says so
      processingInstitutions: ['Smelter'], outputs: ['Ingots'],
    }],
  }),
  resourceAnalysis: { exploitation: { fullyExploited: [], partiallyExploited: [], unexploited: [] } },
  history: {},
});

/**
 * DS-GEN-18's STALLED line. ⛔ `{resource}` IS NOT IN THE BAG, and its absence is the desk's
 * own refusal rather than an omission: `upstreamMissing[]` holds CHAIN IDS, so the one variant
 * naming the slot is dropped by anchored liveness and the pool speaks through the other.
 */
const CRAFT = drawnMember({
  leaf: 'general', blockId: 'DS-GEN-18', poolKey: 'STALLED', seed: pickKeyOf(FORGE, FORGE._seed),
  slots: { settlement: 'Forge Town', institution: 'Smelter' },
  // RE-KEYED BY IDENTITY (W2-WRITE-11, the lane's red of HANDBACK-9: "NOTHING DRAWS ... no facts"): STALLED v2 and v3
  // declare `no crisis: under_siege`, which the kernel reads fail-closed, and v1 names `{resource}` (not in the bag), so a
  // spec that answers no crisis dimension found none eligible. The spec now hands in the desk's whole bag, FORGE's own
  // crisis dimensions and facts, exactly as economicsTabFlow's GROUND spec does; the pool and its lines are unchanged.
  dimensions: crisisDimensionsOf(FORGE), facts: factsOf(FORGE),
});

describe('DS-GEN-18 DRAWS ON THE ECONOMICS TAB — and is silent for a free viewer', () => {
  // The tab reads the owning campaign's worldState for its live-flow section. The store is
  // module-global, so what this describe sets it to is RESTORED rather than left behind for
  // whichever file vitest runs next in the same worker.
  const campaignsBefore = useStore.getState().campaigns;
  afterEach(() => { useStore.setState({ campaigns: campaignsBefore }); });

  test('the craft-reason line reaches the DOM privately and never reaches a public dossier', () => {
    useStore.setState({ campaigns: [] });
    const priv = render(e(EconomicsTab, {
      economicState: FORGE.economicState, settlement: FORGE, narrativeNote: null,
      saveId: 'forge_town', publicDossier: false, playerView: false,
    })).container.textContent;
    cleanup();
    const pub = render(e(EconomicsTab, {
      economicState: FORGE.economicState, settlement: FORGE, narrativeNote: null,
      saveId: 'forge_town', publicDossier: true, playerView: false,
    })).container.textContent;
    expectPresentThenAbsent(priv, pub, CRAFT, 'DS-GEN-18 the craft reason (economics.craftReason)');
    // ⛔ THE ENGINE TOKEN NEVER REACHES THE READER. `upstreamMissing[]` holds chain ids and
    // the block names none of them; this is that refusal as a rendered-output assertion.
    expect(priv, 'a raw chain id reached the page').not.toContain('fuel —'); // anchored: expectPresentThenAbsent above proves this render carries the corpus sentence
    expect(priv, 'an unfilled seam reached the reader').not.toMatch(/\{[a-z_]+\}/i); // anchored: expectPresentThenAbsent above proves this render carries the corpus sentence
    // ⛔ AND IT IS ABOVE THE FOLD. `Section` renders `{open && children}`, so a line placed
    // inside `Economic Flows` — folded on this town, which has no impaired chain — reaches
    // no reader on first paint while every walker stays green. This asserts the sentence
    // renders WITHOUT the section being opened, which is the only way that defect stays
    // fixed. (UX consolidation 2026-10-30, T2-6: Supply Chains left the tab; Economic
    // Flows is the one chain rendering, and this line frames it.)
    expect(priv, 'the corpus line is behind a fold').toContain(CRAFT);
    expect(priv, 'the folded section rendered its own rows — the anchor is wrong')
      .not.toContain('Ingots'); // anchored: the toContain(CRAFT) on the line above proves this same render drew the corpus line
    // The DATUM survives the gate: the one chain section keeps its own heading, and the
    // retired duplicate does not come back.
    // THE SWITCH (T-19 point 2 (c), FORM): the switched tab sets its heads in the kit's sentence case; both move together.
    expect(pub.split('Supply chains').length - 1, 'the one chain section, and no duplicate').toBe(1); // RE-AIMED, sheet 6 row 619
  });

  test('a town with nothing to explain draws NOTHING — the stated silence, in the DOM', () => {
    useStore.setState({ campaigns: [] });
    // No chain row, no exploitation ledger, no entrepôt flag, no imports ⇒ no antecedent
    // holds ⇒ R-DST-K. The tab still renders; only the sentence is absent.
    const bare = {
      ...FORGE,
      economicState: { ...FORGE.economicState, activeChains: [] },
      resourceAnalysis: { exploitation: { fullyExploited: [], partiallyExploited: [], unexploited: [] } },
    };
    const out = render(e(EconomicsTab, {
      economicState: bare.economicState, settlement: bare, narrativeNote: null,
      saveId: 'forge_town', publicDossier: false, playerView: false,
    })).container.textContent;
    expect(out, 'a default sentence was drawn over an empty record').not.toContain(CRAFT); // anchored: the toContain('Modest') below proves the tab really rendered
    // NON-VACUITY: the tab really rendered.
    expect(out).toContain('Modest');
  });

  test('the ROUTER threads publicDossier to the economics tab', () => {
    const router = readFileSync(join(HERE, '../../src/components/OutputContainer.jsx'), 'utf8');
    const line = router.split('\n').find((l) => l.includes("case 'economics':"));
    expect(line).toBeTruthy();
    expect(line).toContain('publicDossier={publicDossier}');
  });
});

/**
 * DS-GEN-8 at `overview.steadings`, drawn inside `SteadingsSection` — the ONE component that
 * resolves the campaign's `spatialLedgers.satellites` ledger, which is why the steading rows
 * are handed to the reader rather than reached for.
 *
 * ⭐ A LAWFUL DARK MOUNT. Every field below is 0 of 48 on a freshly generated town; each has a
 * real writer off the generation path (`settlementLifecycleFirstClass.js` for the grade, the
 * lifecycle kernel for the steadings, `historyGenerator.js` under `ancientRuinsEnabled` for
 * the ruin). The fixture is shaped like `satellitesLedger.js`'s own `SatelliteRecord`.
 */
const FALLEN = Object.freeze({
  // DS-GEN-8's three surfaces — the remnant grade, the ancient ruin and the forced steading —
  // ride this seed, and each anchor is computed from it (car 8a-13). `id` stays `ashfall`
  // because `SteadingsSection` resolves the campaign's satellites ledger by it.
  id: 'ashfall', name: 'Ashfall', _seed: 'ashfall-27',
  lifecycleStatus: 'relic_ruin',
  history: { ancientRuin: { name: 'Ecserys', yearsAgo: 12 } },
});
const LEDGER = Object.freeze([{
  id: 'c-ashfall', settlementIds: ['ashfall'],
  worldState: {
    spatialLedgers: {
      satellites: {
        ashfall: {
          steadings: {
            'steading.a.1': {
              id: 'steading.a.1', name: 'Brackenfold', parentId: 'ashfall', tier: 'thorp',
              population: 40, foundedTick: 12, provenance: 'forced', orbit: 0,
              inflow: 0, backing01: 0.4, history: [],
            },
          },
        },
      },
    },
  },
}]);

/**
 * DS-GEN-8's three surfaces. Each takes its OWN bag, exactly as the desk builds them: the
 * remnant banner rides the base bag, the ruin banner adds the older place's name and the two
 * timebands its twelve years put on the ladder, and each steading card adds its own name.
 */
const { REMNANT, RUIN, STEADING } = drawnMembers({
  REMNANT: { poolKey: 'lifecycleStatus: relic_ruin' },
  RUIN: {
    poolKey: 'history.ancientRuin present',
    slots: {
      settlement: 'Ashfall', ruin: 'Ecserys',
      timeband_since: 'a decade on', timeband_age: 'a decade old',
    },
  },
  STEADING: {
    poolKey: "steading row: provenance: 'forced'",
    slots: { settlement: 'Ashfall', steading: 'Brackenfold' },
  },
}, {
  leaf: 'general', blockId: 'DS-GEN-8', seed: pickKeyOf(FALLEN, FALLEN._seed), slots: { settlement: 'Ashfall' },
});

describe('DS-GEN-8 DRAWS IN THE STEADINGS SECTION — and is silent for a free viewer', () => {
  const campaignsBefore = useStore.getState().campaigns;
  afterEach(() => { useStore.setState({ campaigns: campaignsBefore }); });

  /** @param {boolean} publicDossier */
  const renderSteadings = (publicDossier) => {
    useStore.setState({ campaigns: LEDGER });
    return render(e(SteadingsSection, { settlement: FALLEN, publicDossier, playerView: false }))
      .container.textContent;
  };

  test('all three surfaces reach the DOM privately and none reaches a public dossier', () => {
    const priv = renderSteadings(false);
    cleanup();
    const pub = renderSteadings(true);
    expectNoSeedFailures(collectSeedFailures([
      [REMNANT, 'the remnant grade'],
      [RUIN, 'the ancient ruin'],
      [STEADING, 'the forced steading'],
    ], ([sentence, label]) => expectPresentThenAbsent(
      priv, pub, sentence, `DS-GEN-8 ${label} (overview.steadings)`,
    )), 'all three DS-GEN-8 surfaces draw privately and none reaches a public dossier');
    // ⛔ THE BANNER IS THE GRADE LABEL AND ONE LINE, THE DESK'S (chair ruling T1-11). The
    // section's own fixed sentence ("…has died…fates unresolved…The interior is yours.") and
    // the ruin banner's "Its interior is yours." are cut; the annex's preserve-verbatim
    // clauses now live only in the corpus variants that carry them, so a free viewer, who
    // gets no desk line, sees the label and the ruin's own datum and neither clause.
    expectAbsentWithAnchor(pub, 'fates unresolved', 'Relic ruin', 'the fixed remnant sentence is back');
    expectAbsentWithAnchor(pub, 'interior is yours', 'Ancient ruin nearby', 'a fixed "interior is yours" line is back');
    expectAbsentWithAnchor(pub, 'inside is yours', 'Ancient ruin nearby', 'the same line in the corpus\'s words of 2026-12-25');
    // The DATUM survives the gate: the banner and the ruin line keep their own words; a reader's
    // page prints no steading of the store's (N-16); the corpus sentences go.
    expect(pub).toContain('Relic ruin');
    expect(pub).toContain('Ancient ruin nearby');
    expectAbsentWithAnchor(pub, 'Brackenfold', 'Ancient ruin nearby', 'N-16: a reader\'s page prints a steading of the store\'s');
    expectAbsentWithAnchor(pub, 'founded by decree', 'Ancient ruin nearby', 'N-16: a reader\'s page prints a steading of the store\'s');
  });

  test('a LIVING town with no ledger draws nothing at all — dormancy, not a default', () => {
    useStore.setState({ campaigns: [] });
    const living = { id: 'ashfall', name: 'Ashfall', _seed: 'ashfall', history: {} };
    const { container } = render(e(SteadingsSection, { settlement: living, publicDossier: false }));
    // The section itself renders NOTHING for a world without lifecycle state, which is the
    // component's own contract — so the block cannot draw a default over a living town.
    expect(container.textContent).toBe('');
  });

  test('the OVERVIEW tab hands the section the paid-surface flag', () => {
    const tab = readFileSync(join(HERE, '../../src/components/new/tabs/OverviewTab.jsx'), 'utf8');
    const line = tab.split('\n').find((l) => l.includes('<SteadingsSection'));
    expect(line).toBeTruthy();
    expect(line, 'the section was left to assume the flag').toContain('publicDossier={publicDossier}');
  });
});

/**
 * DS-REL-1 on the RELATIONSHIPS page and DS-POP-3 on the OVERVIEW identity strip.
 *
 * ⛔ THE REL-1 FIXTURE CARRIES BOTH ENDS OF THE ASYMMETRIC TIE. `relationshipType: 'patron'`
 * with `localRelationshipRole: 'client'` is the shape `canonicalRelationship.js` stamps when
 * THIS town is the client, and the two pools say opposite things about which hall decides —
 * so a render that drew the patron line here would be fluent and false.
 */
const LINKED = Object.freeze({
  // DS-REL-1's three pins ride this seed, and so does the arm that the OTHER end's sentence
  // never appears — that one is an exclusion whose anchor is the client-end draw, so it holds
  // only while the client end still draws. All four follow the draw since car 8a-13.
  id: 'steinmark-v', name: 'Steinmark', _seed: 'steinmark-v', history: {}, // point 124: id = the seed (the pick key)
  neighbourNetwork: [{
    id: 'n1', name: 'Thornmere', neighbourName: 'Thornmere', neighbourTier: 'town',
    relationshipType: 'patron', localRelationshipRole: 'client',
    description: 'A standing arrangement.',
    npcConnections: [{ primaryNPCName: 'Mugain', neighbourNPCName: 'Felix' }],
  }],
  interSettlementRelationships: [{
    type: 'faction_engagement', factionName: 'The Guild', partnerFactionName: 'The Wardens',
    partnerSettlement: 'Thornmere', relType: 'rival', description: 'Two houses, one quarrel.',
  }],
});

/**
 * DS-REL-1's three drawn lines, plus the WHOLE patron pool as the thing that must not appear.
 *
 * ⭐ THE EXCLUSION IS OVER EVERY MEMBER, NOT ONE OF THEM (car 8a-13). The old pin named a
 * single patron sentence, so a draw that moved — or a wording appended under NEVER TRIM —
 * would have left the arm asserting the absence of a sentence the page was never going to
 * print anyway. `poolMemberTexts` fills all three and the arm refuses all three.
 */
const LINK_SLOTS = Object.freeze({
  settlement: 'Steinmark', counterpart: 'Thornmere', npc: 'Mugain',
});
const { TIE, CONTACTS } = drawnMembers({
  TIE: { poolKey: 'client' },
  CONTACTS: { poolKey: 'cross-settlement NPC contacts' },
}, { leaf: 'general', blockId: 'DS-REL-1', seed: pickKeyOf(LINKED, LINKED._seed), slots: LINK_SLOTS });
const ENGAGEMENT = drawnMember({
  leaf: 'general', blockId: 'DS-REL-1', poolKey: 'cross-settlement engagements',
  seed: pickKeyOf(LINKED, LINKED._seed),
  slots: { settlement: 'Steinmark', counterpart: 'Thornmere', faction: 'The Guild' },
});
/** Every wording of the OTHER end's standing — none of which may reach this town's page. */
const PATRON_LINES = poolMemberTexts({
  leaf: 'general', blockId: 'DS-REL-1', poolKey: 'patron', slots: LINK_SLOTS,
});

describe('DS-REL-1 GLANCES ON THE RELATIONSHIPS TAB (chair ruling 2026-10-30) — the cards keep every datum', () => {
  const campaignsBefore = useStore.getState().campaigns;
  afterEach(() => { useStore.setState({ campaigns: campaignsBefore }); });

  test('the reader hands back no sentence at relationships.network, and the page prints none of the corpus lines', () => {
    const lists = relationshipsDeskLists(LINKED);
    const desk = generalDeskLines(LINKED, {
      publicDossier: false, playerView: false,
      neighbours: lists.neighbours, crossEngagements: lists.crossEngagements,
    }).relationships;
    expect(desk.networkLines.flat().filter(Boolean), 'relationships.network speaks again').toEqual([]);
    expect(desk.engagementLines.filter(Boolean), 'relationships.network speaks again').toEqual([]);
    useStore.setState({ campaigns: [] });
    const page = render(e(RelationshipsTab, {
      settlement: LINKED, narrativeNote: null, saveId: 'steinmark',
      viewerIsPremium: false, playerView: false, publicDossier: false,
    })).container.textContent;
    const anchor = 'Two houses, one quarrel.';
    for (const [sentence, label] of [[TIE, 'the standing'], [CONTACTS, 'the named people'], [ENGAGEMENT, 'the engagement'], ...PATRON_LINES.map((l) => [l, 'the patron end'])]) {
      expectAbsentWithAnchor(page, sentence, anchor, `DS-REL-1 ${label} (glance)`);
    }
    // The DATUM stays: the card, its type badge and the engagement row keep their own words.
    expect(page).toContain('Thornmere');
    expect(page).toContain('patron');
    expect(page).toContain('The Guild');
    expect(page).toContain(anchor);
  });

  test('the ROUTER threads publicDossier to the one tab this component serves (X-6: no neighbours route)', () => {
    const router = readFileSync(join(HERE, '../../src/components/OutputContainer.jsx'), 'utf8');
    const line = router.split('\n').find((l) => l.includes("case 'relationships':"));
    expect(line, "no router case for 'relationships'").toBeTruthy();
    expect(line, "'relationships' does not receive the flag").toContain('publicDossier={publicDossier}');
    expectAbsentWithAnchor(router, "case 'neighbours':", "case 'relationships':", 'the neighbours route is back');
  });
});

/** A town whose ring really carries four readings — the only state DS-POP-3 may speak over. */
const COUNTED = Object.freeze({
  ...SPEAKING,
  populationHistory: [820, 900, 960, 1010],
});
/** DS-POP-3's RISING-OPEN reading, and every wording of the LEVEL default it must not print. */
const DIRECTION = drawnMember({
  leaf: 'general', blockId: 'DS-POP-3', poolKey: 'RISING-OPEN',
  seed: pickKeyOf(COUNTED, COUNTED._seed), slots: { settlement: 'Steinmark' },
  // RISING-OPEN v1 answers for a siege, so the pool is read as the desk reads it: beside the crisis dimensions and the facts
  dimensions: crisisDimensionsOf(COUNTED), facts: factsOf(COUNTED),
});
const LEVEL_LINES = poolMemberTexts({
  leaf: 'general', blockId: 'DS-POP-3', poolKey: 'LEVEL', slots: { settlement: 'Steinmark' },
});

describe('DS-POP-3 DRAWS ON THE OVERVIEW TAB — and is silent for a free viewer and an unread ring', () => {
  /** @param {object} settlement @param {boolean} publicDossier */
  const renderPop = (settlement, publicDossier) => render(e(OverviewTab, {
    settlement, narrativeNote: null, onNavigateTab: () => {},
    publicDossier, playerView: false, worldState: null,
  })).container.textContent;

  test('the direction reaches the DOM privately and never reaches a public dossier', () => {
    const priv = renderPop(COUNTED, false);
    cleanup();
    const pub = renderPop(COUNTED, true);
    expectPresentThenAbsent(priv, pub, DIRECTION, 'DS-POP-3 (overview.populationDirection)');
    // The DATUM survives: the head count and the access word above it keep their own words.
    expect(pub).toContain('population ');
    expect(pub).toContain('Road');
  });

  test('⛔ AN UNREAD RING DRAWS NOTHING — the default this block would otherwise have been', () => {
    // SPEAKING carries no `populationHistory`, which is every freshly generated town. Keyed
    // on the band's sign alone, LEVEL would fire here and print "the roll holds where it is".
    const out = renderPop(SPEAKING, false);
    expect(out, 'an unread ring drew a direction').not.toContain(DIRECTION); // anchored: the toContain(MARKET) below proves the rest of the desk drew on this very render
    // ⛔ EVERY LEVEL WORDING, not one of them (car 8a-13): the block's whole default pool is
    // refused, so an appended wording is covered the day it lands.
    expectNoSeedFailures(collectSeedFailures(LEVEL_LINES, (line) => {
      expect(out, 'the LEVEL default reached the page').not.toContain(line); // anchored: same render, same MARKET anchor below
    }), `no wording of DS-POP-3 :: LEVEL reaches an unread ring (${LEVEL_LINES.length} of 2)`);
    // NON-VACUITY: the rest of the desk drew on this very render.
    // The MARKET line, not the ground: the ground glances since OWNER-WORDS-DOSSIER item 2.
    expect(out).toContain(onPage(siteClause(MARKET), generalDeskLines(SPEAKING, { stresses: [] }).overview.siteLines, SPEAKING));
  });
});
