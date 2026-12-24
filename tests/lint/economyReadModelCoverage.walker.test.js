/**
 * economyReadModelCoverage.walker.test.js — Wave R-4 STRUCTURAL PREVENTION for
 * the economy stale-derivation window (docs/CAPABILITY_REMEDIATION_PLAN.md).
 *
 * THE CLASS THIS KILLS. applyEvent mutates institutions / resources / trade
 * config, but reconcileSettlementChange runs no economy pass, so the derived
 * economy read-models (economicState, prosperity, activeChains,
 * availableServices) keep their generation-time values until the next full
 * rebuild. Wave R-3 declared that honestly on three tabs — and the R-3
 * verification then MEASURED four more live surfaces reading the same stale
 * models with no caveat at all. The bug was not the three tabs; it was that
 * "which surfaces read the economy" lived in nobody's head and nothing failed
 * when a new one landed.
 *
 * THE GUARANTEE. This is a fail-closed source-scan census (the E-B walker
 * pattern). Every file under src/components and src/pdf that reads an economy
 * read-model must be classified into EXACTLY ONE of four buckets, and the
 * union of the four lists must EQUAL the scanned census — both directions:
 *   - an UNCLASSIFIED new reader reds ("a new reader cannot land uncovered");
 *   - a STALE entry whose file no longer reads the economy reds too, so the
 *     lists can never rot into decoration.
 *
 * THE FOUR BUCKETS (the same taxonomy the prose of
 * src/domain/display/economyFreshness.js tells; this file is the authority and
 * the docblock parity is pinned below):
 *   COVERED         — renders the shared note leaf
 *                     src/components/new/EconomyFreshnessNote.jsx.
 *   FRAMED          — carries the standing "as judged at the first survey"
 *                     whole-tab framing instead; the event note would
 *                     double-caveat one tab.
 *   PRINT_DEFERRED  — src/pdf only. A printed dossier is a snapshot by nature
 *                     and the print voice is owner-parked; standing deferral.
 *   FROZEN_DEFERRED — reaches an economy read-model but owns no user-facing
 *                     freshness claim. Each entry carries its written reason.
 *   A FIFTH, ADDED 2026-12-21 (the chair's ruling (B) of 05:37 UTC, on the owner's
 *   order of 04:56 UTC that day, "Remove the ? And their associated text"):
 *   SURVEY_NAMED_IN_PRINT_ALONE — the judged words stand on screen with no survey
 *                     label; the survey is named in the surface's printed twin
 *                     alone. The Overview tab is its one member.
 *
 * SINGLE HOME. The two sentences are minted once (economyFreshness.js) and
 * rendered once (EconomyFreshnessNote.jsx). Both are pinned here, so the
 * "fourth hand-copied string" that R-3 refused to write cannot be written by
 * anyone later either.
 *
 * THE GENERATED SECOND HOME (lane PT, 2026-08-03). The authored dossier-state
 * annex records the freshness sentence as a `0. *(frozen, canonical)*` row so
 * the chair can read its candidate variants against the real string — and the
 * corpus projection then emitted that row as a JSON literal, minting a second
 * home on every regeneration. Hand-editing the leaf would have lasted until the
 * next `npm run gen:dossier-prose`, so the cure is at the GENERATOR:
 * scripts/generate-dossier-state-prose.mjs imports the live constant and BINDS
 * the row to it (LIVE_STRING_BINDINGS), emitting
 * `ECONOMY_FRESHNESS_SENTENCES.tallies` where the literal used to sit. The
 * generator throws if a binding stops matching or if a literal survives; this
 * file holds the other half — the corpus leaf is an ALLOWED consumer of the
 * SENTENCE and a forbidden consumer of the DETECTOR, and it must still carry
 * the reference.
 *
 * KNOWN BLIND SPOTS (deliberate, so nobody re-discovers them as findings):
 *   - The scan is textual, so a COMMENT naming a read-model classifies its
 *     file. That over-classifies, never under-classifies; fail-closed is the
 *     safe direction.
 *   - A surface that reaches an economy read-model only through a helper it
 *     imports (DailyLifeTab via new/dailyLifeLogic.js) is invisible to the
 *     pattern; the helper is classified, the tab is not. Recorded in
 *     economyFreshness.js under NOT COVERED BY DESIGN.
 */

import { describe, expect, test } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');

const read = (rel) => readFileSync(join(ROOT, rel), 'utf8');

const SCAN_ROOTS = ['src/components', 'src/pdf'];
// GRANTED by the chair (19:09 UTC on 2026-12-18, EDIT PAGE 1's item 8), additive: the live Sharing form's listing helper, which
// took the old share panel's facet read out of src/components.
const SCAN_FILES = ['src/lib/galleryListingFacts.js'];

const NOTE_LEAF = 'src/components/new/EconomyFreshnessNote.jsx';
const DETECTOR = 'src/domain/display/economyFreshness.js';
/** The projected corpus leaf whose canonical row is BOUND to the sentence. */
const CORPUS_LEAF = 'src/data/dossierStateProse/economy.generated.js';

/**
 * The DETECTOR half of the module: the functions that decide whether the note
 * appears. Importing any of these is claiming the paragraph, which only the one
 * rendering home may do. `ECONOMY_FRESHNESS_SENTENCES` is deliberately NOT here
 * — it is the frozen copy unit, and a file may legitimately need the string
 * without owning the decision to show it.
 */
const DETECTOR_SYMBOLS = ['economyFreshnessNote', 'economyShiftSinceSurvey', 'eventTypeShiftsEconomy'];

/**
 * WHO MAY IMPORT THE ONE HOME, AND FOR WHAT. An exact frozen map, not a file
 * list: the old list-only pin would have accepted the corpus leaf reaching for
 * `economyShiftSinceSurvey` as readily as for the sentence.
 */
const ALLOWED_FRESHNESS_CONSUMERS = {
  [NOTE_LEAF]: ['economyFreshnessNote'],
  [CORPUS_LEAF]: ['ECONOMY_FRESHNESS_SENTENCES'],
};

/**
 * What counts as reading a derived economy read-model. `prosperity` needs a
 * code-shaped context (property access, object key, the label helper) because
 * the bare word is ordinary product prose in help copy and compendium text.
 */
const READ_PATTERNS = [
  // The `quickGuide` row (composeSettlementQuickGuide) left with its last surface reader,
  // SummaryTabV2, retired as dead code by lane WIRING-2 (2026-11-03, TRIM-2 request 5): a
  // pattern that matches nothing is a dead detector, and the guard-the-guard arm says so.
  // The OTHER composer over the economy read-models: tonightAtTheTable folds
  // economicState.prosperity into its scene lines, so a surface that reaches
  // the models only through it is still an economy reader (R-4 verify probe:
  // src/pdf/SettlementPDF.jsx and src/pdf/variants.js sat in exactly that hole).
  ['tonightAtTheTable', /\btonightAtTheTable\b/],
  ['economicState', /\beconomicState\b/],
  ['activeChains', /\bactiveChains\b/],
  ['availableServices', /\bavailableServices\b/],
  ['prosperity', /\.prosperity\b|\bprosperity\s*:|\bprosperityLabel\b|\[['"]prosperity['"]\]/],
];

// ── The four frozen classifications ──────────────────────────────────────────

/** Renders the shared note leaf. */
const COVERED = [
  'src/components/TableView.jsx',
  'src/components/new/SummaryTab.jsx',
  'src/components/new/tabs/EconomicsTab.jsx',
  // T1-14 (2026-10-30, chair ruling 5): the Institutions tab renders the Services tab's own rows and note. ITS ROW LEFT at the
  // tab's switch (TABS SWITCH D 1): its one read moved to institutionsHelpers.js (FROZEN_DEFERRED below); it still renders the note.
  'src/components/new/tabs/ServicesTab.jsx',
  'src/components/session/SessionMode.jsx',
];

/** Carries the standing first-survey framing instead. */
const FRAMED = [
  'src/components/new/tabs/DefenseTab.jsx',
  // OverviewTab.jsx LEFT this list on 2026-12-21 (POP-UPS 5; the chair's ruling (B) of 05:37 UTC): its framing sentence stood
  // behind its Systems Health head's "?", which the owner's order of 04:56 UTC that day removed with its words
  // ("Remove the ? And their associated text"). It is classified SURVEY_NAMED_IN_PRINT_ALONE below; no other surface moved.
  // ViabilityTab.jsx LEFT this list in the UX consolidation (2026-10-30, RULINGS-T2 T2-15): its
  // one economy read (the magic chain notes under the frozen magicDependency record) moved to
  // MagicTab.jsx with the block; MagicTab is classified FROZEN_DEFERRED below.
];

/** The standing print deferral — every economy reader under src/pdf. */
const PRINT_DEFERRED = [
  'src/pdf/SettlementPDF.jsx',
  'src/pdf/lib/headlines.js',
  'src/pdf/lib/liveWorld.js',
  'src/pdf/lib/viewModel.js',
  'src/pdf/lib/viewModelBodySlices.js',
  'src/pdf/sections/Cover.jsx',
  'src/pdf/sections/EconomicsTrade.jsx',
  'src/pdf/sections/Institutions.jsx',
  'src/pdf/sections/Overview.jsx',
  // Services.jsx and SupplyChainFlow.jsx left (rows 1522 and 1530): the first prints no chain, the second is handed its
  // chains, and neither reads the economy's record itself.
  'src/pdf/sections/TonightAtTheTable.jsx',
  'src/pdf/variants.js',
];

/** Reaches a read-model, owns no freshness claim. Reason is mandatory. */
const FROZEN_DEFERRED = {
  // THE CHRONICLE (CHRONICLE 2)
  'src/components/changeLog/drawnDossier.jsx':
    'Reads no figure of its own: it hands the services shown to the dossier\'s own name index and draws the dossier\'s own tabs, COVERED each, on a page nobody sees, so that what a change changed can be read off them; the entry made of it is dated.',
  // THE INSTITUTIONS TAB'S HELPERS LEAF (TABS SWITCH D 1, at the tab's switch, T-19 point 2 (b)): moved byte for byte out of
  // InstitutionsTab.jsx, which re-exports them and renders the note leaf.
  'src/components/new/tabs/institutionsHelpers.js':
    'Renders nothing: the Institutions tab\'s record reads (the houses joined to their services, a house\'s state, its badge, the roster\'s powers) MOVED byte for byte out of InstitutionsTab.jsx at the tab\'s switch to break an import cycle; the tab renders the note leaf (EconomyFreshnessNote) for what it prints.',
  // THE ECONOMICS TAB'S VIEW (the proving twin's view, moved beside the tab at the switch, T-19 point 2 (b)): the tab's
  // reads are COVERED in EconomicsTab.jsx, which renders the note leaf.
  'src/components/new/tabs/economicsView.js':
    'Renders nothing: the Economics tab\'s derivations (moved beside it at the switch from the proving directory), read by EconomicsTab.jsx, COVERED: it renders the note leaf.',
  // SW-B7b PROJECTION (STYLE-RULINGS-2 B10(a)): neither renders; the tabs that render their answers carry the claim.
  'src/components/new/deskHostArgs.js':
    'Renders nothing: the desk hosts\' arguments (the food balance, the granary outlook, the flow drift, the impaired house) EXTRACTED from EconomicsTab and ServicesTab so the tab and the public prose composer derive them once; those tabs carry the freshness claim for what they print.',
  'src/components/new/publicProseCompose.js':
    'Renders nothing: the save boundary\'s composer of the owner\'s player-view desk draws, shipped as text (`data.publicProse`) for the shared pages; the tabs that print the shipped text carry the freshness claim.',
  // SW-B7b fourth seat (B10(a), the faith family): the same one read MOVED with the readings into the desk's module.
  'src/components/new/tabs/WarFaithDesk.jsx':
    'Reads `economicState.safetyProfile.flags` ONLY, in `faithDeskReadings` (the FaithTab readings EXTRACTED so the tab and the public prose composer derive them once): the birth-time faith stress flags that choose DS-FTH-4\'s temple-ground pool. A flag is a fact of the faith, not an economy tally; the module prints no prosperity, chain, service or output figure, so it owns no freshness claim. RE-KEYED BY CAUSE: this is FaithTab.jsx\'s former entry (W4 PEOPLE, DS-FTH-4\'s mount at faith.templeGround, 86c893cc8); FaithTab no longer reads the record itself.',
  // SubstrateTab.jsx left (row 1501, 2026-12-22): its one read, the food record through offersFoodSurplus, moved with the
  // rows to domain/display/foundationRowsShown.js, outside the scanned roots; still a band word, never a tally.
  'src/components/new/tabs/magicView.js':
    'Reads `economicState.activeChains[].magicNote` ONLY (MagicTab.jsx\'s former entry: its reads moved unchanged into its view, LOOK SYSTEMS 1), to list the chain notes under the generation-frozen `magicDependency` record that moved here from ViabilityTab (UX consolidation 2026-10-30, RULINGS-T2 T2-15). Those notes are frozen with the record, the block they sit in is stamped "as judged at the first survey" on the page, and nothing in it is a tally, so it owns no freshness claim of its own.',
  'src/components/map/heraldRegister.js':
    'Gazetteer register rows: prosperity is banded into ONE word inside a glance sentence ("A prosperous town, at peace") — a register makes no freshness claim, and every row entity-links straight into the settlement dossier where the COVERED surfaces own the note. A second note per roster row would be noise, not honesty.',
  'src/components/map/HeraldGazetteer.jsx':
    'DESK-1 census table: renders heraldRegister\'s own banded prosperity WORD as a sortable column — the same one-word band the register sentence carries, never a tally or a count. The note leaf is per-settlement (it walks one settlement\'s trail) and this is a realm-wide roster; every row entity-links into the settlement dossier where the COVERED surfaces own the note. Same standing as heraldRegister.js above.',
  'src/components/map/RealmComparisons.jsx':
    'DESK-3 authored comparisons: counts of settlements grouped BY heraldRegister\'s own banded prosperity word (prosperityRank orders the bars) — denominator facts over the register rows, never an economicState read of its own and never a per-settlement freshness claim. Same realm-roster standing as HeraldGazetteer.jsx above.',
  // 2026-12-23 (RUN 13; ee73527b65): the developer page's words.
  'src/components/admin/usage/usageMath.js':
    'The label of one field in a table of names (`prosperity: \'Prosperity\'`): the staff\'s page counts how often each choice of the forge was taken, over all settlements; it opens no settlement and prints no settlement\'s economy, so nothing in it can have aged.',
  // 2026-12-22, FIVE FILES NEWER THAN THIS LIST, each read opened.
  'src/components/contentStudio/ContentSampleReceipt.jsx':
    'The label of one figure in a table of names (`prosperity: \'Prosperity\'`): the receipt prints the before and the after of a SAMPLE forged a moment ago to test custom content, never a saved settlement\'s economy, so nothing in it can have aged.',
  'src/components/dossier/useNavigateToEntity.js':
    'Renders nothing: hands the services the page prints (`servicesShownOf`, with the viewer\'s audience) to the link index, so that a name links to its entry; the tab that prints them carries the note.',
  'src/components/editKit/hashNames.js':
    'Renders nothing: the names a "#" finds while the maker writes. It asks whether the record has an economy at all and takes the goods\' names from `tradeListsAsPrinted`; a name is no tally and claims no freshness.',
  'src/components/townPages/changeSummary.js':
    'Renders nothing: the word `economicState` is the name of the part whose page a changed trade good stands on (`partPage`); no value of the economy is read.',
  'src/components/townPages/heldNames.js':
    'Renders nothing: the names of the goods a maker may take out, and of those a removal took, as Economics prints them; names, never a tally or a band.',
  'src/components/OutputContainer.jsx':
    'Routing only: hands s.availableServices to ServicesTab as a prop. The covered child owns the note; a second one here would double it.',
  // THE LOOK'S SAMPLE REGISTRY (the houses' and the people's lanes, at the fifth join; JOIN CURES 2, N-78 point 3 (a)).
  'src/components/organic/samples/look/registry.jsx':
    'Routing only: the look\'s sample pages hand rec.availableServices to the proving ServicesBill as a prop. The bill renders the note itself (EconomyFreshnessNote); a second one here would double it.',
  'src/components/new/generalDeskRead.js':
    'The general desk\'s ONE CALLER (the mount registry\'s ARM 2). It RENDERS NOTHING: it reads economicState / prosperity / economicViability only to assemble pool keys and hands back drawn corpus SENTENCES, which the owning tabs place. A freshness note is a rendered claim and this module has no surface to place one on; the tabs that render its lines carry their own standing. Same routing-only standing as OutputContainer.jsx above, one layer down.',
  'src/components/ShareToGallery.jsx':
    'Writes a gallery FACET (facetProsperity) onto a published record. Not a reader-facing economy display, and the published snapshot is a snapshot by definition.',
  'src/lib/galleryListingFacts.js':
    'Writes a gallery FACET (facetProsperity) onto a published record. Not a reader-facing economy display, and the published snapshot is a snapshot by definition.',
  'src/components/dossier/EngineSections.jsx':
    'Dead code: zero importers in src (verified by import census). Classified rather than cured; retire-vs-wire is the owner queue.',
  'src/components/dossier/proseFieldLabels.js':
    'Pure frozen label vocabulary (zero imports, no render surface) extracted from WorkbenchProseEditor: the economicState mentions are path string literals naming AUTHORED safetyProfile prose fields, and each such label itself already says "as first surveyed". The editor now reaches these paths only through this map, so it left the census (the documented helper shape).',
  'src/components/gallery/galleryUtils.js':
    'Gallery facet vocabulary; the economicState.prosperity mention is a comment naming the label source.',
  'src/components/new/SupplyChainsPanel.jsx':
    'Child of a covered surface: no panel of its own since the UX consolidation of 2026-10-30 (RULINGS-T2 T2-6). `chainFlowFacts` feeds EconomicsTab\'s Economic Flows cards and `ChainRow` renders inside the Compendium\'s SupplyChainsManager; the host tab carries the note above it.',
  'src/components/new/dailyLifeLogic.js':
    'Derived-prose selection only: reads prosperity band + activeChains to CHOOSE descriptive paragraphs for DailyLifeTab, never to print a tally or a count.',
  'src/components/new/tabHelpers.js':
    'Pure helper (computeChainSets / computeChainDepthMap) with no render surface of its own; its callers are classified.',
  'src/components/new/economyDeskRead.js':
    'THE ECONOMY DESK\'S ONE CALLER (DESK-ECON2), and it RENDERS NOTHING: it reads the desk, answers the §885.3 public gate, and returns rungs. It enters this census on `settlement.availableServices`, which it hands to the canonical `deriveNotableAbsences` and never prints. A module with no surface owns no freshness claim; its four hosts (EconomicsTab, ServicesTab, ResourcesTab, DailyLifeTab) are classified in their own right, and two of them are COVERED. The corpus sentences it routes carry no figure at all — §0d bans digits from dossier-state prose and the kernel rejects a numeric fill outright — so nothing it returns is a tally.',
  'src/components/new/tabs/DailyLifeTab.jsx':
    'ANCHOR FACTS AND PROSE, NEVER A TALLY. The tab prints banded WORDS (Economy: Comfortable, Safety, Food) and an AI narrative, and since DESK-ECON2 it draws DS-ECO-8 — the prosperity ladder — at daily_life.standingOfLiving. Every one of those is a band or a sentence and none is a count, so the tallies note would caveat a figure the tab does not show. Same standing as EconomicsGlance.jsx above. ⚠ IT ENTERS THIS CENSUS ON A COMMENT, which is this file\'s own documented blind spot ("the scan is textual, so a COMMENT naming a read-model classifies its file"): the `prosperity:` mention is in the DS-ECO-8 draw-site note. Its real reach into the economy read-models is through two helpers it imports, new/dailyLifeLogic.js and new/economyDeskRead.js, both classified above. Classified rather than dodged — rewording a comment to leave a census is gaming the instrument.',
};

// ── The census ───────────────────────────────────────────────────────────────

function walk(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    const abs = join(dir, entry);
    if (statSync(abs).isDirectory()) walk(abs, out);
    else if (/\.(js|jsx)$/.test(entry) && !/\.test\./.test(entry)) out.push(abs);
  }
  return out;
}

/** @returns {Map<string, string[]>} rel path → which read-model patterns hit */
function censusEconomyReaders() {
  const found = new Map();
  for (const abs of [...SCAN_ROOTS.flatMap((root) => walk(join(ROOT, root))), ...SCAN_FILES.map((f) => join(ROOT, f))]) {
    {
      const src = readFileSync(abs, 'utf8');
      const hits = READ_PATTERNS.filter(([, re]) => re.test(src)).map(([name]) => name);
      if (hits.length) found.set(relative(ROOT, abs).replace(/\\/g, '/'), hits);
    }
  }
  return found;
}

/**
 * Every import of a module whose specifier ENDS in `economyFreshness.js`, whatever
 * shape the specifier takes. `[^;]` keeps the clause inside ONE statement: a greedier
 * body swallowed the preceding import line and turned the note leaf's clause into
 * unparseable soup.
 */
const FRESHNESS_IMPORT = /import\s+([^;]*?)\s+from\s+['"]([^'"]*economyFreshness\.js)['"]/g;

/**
 * Does this specifier, written in THIS file, name the detector module?
 *
 * THE NEEDLE WAS PATH-SHAPED (lane PR, 2026-08-03). The old test matched the literal
 * substring `display/economyFreshness.js` inside the specifier, which every importer
 * OUTSIDE src/domain/display happens to spell — and no importer INSIDE it ever can. A
 * sibling leaf writing `'./economyFreshness.js'`, or a `stateProse/` leaf writing
 * `'../economyFreshness.js'`, was invisible to the frozen-consumer map: it could have
 * taken `economyShiftSinceSurvey` and hand-rolled the paragraph with nothing red. The
 * needle now RESOLVES a relative specifier against the importing file and compares the
 * repo-relative result, so where the importer sits stops deciding whether it is seen.
 *
 * A non-relative specifier (an alias, a bare path) keeps the old suffix reading — it
 * cannot be resolved without the bundler's map, and suffix-matching it is the
 * fail-closed direction.
 * @param {string} spec the import specifier as written
 * @param {string} importerRel the importing file, repo-relative, forward slashes
 * @returns {boolean}
 */
function specifierIsDetector(spec, importerRel) {
  if (spec.startsWith('.')) {
    const abs = resolve(join(ROOT, dirname(importerRel)), spec);
    return relative(ROOT, abs).replace(/\\/g, '/') === DETECTOR;
  }
  return spec.endsWith('display/economyFreshness.js');
}

/**
 * The symbols one import clause takes. A default or namespace import is recorded
 * VERBATIM (`* as fresh`) rather than expanded, so it can never satisfy the frozen map
 * — taking the whole module is taking the detector.
 * @param {string} clause the text between `import` and `from`
 * @returns {string[]}
 */
function importedSymbols(clause) {
  const trimmed = clause.trim();
  const braced = trimmed.match(/^\{([\s\S]*)\}$/);
  if (!braced) return [trimmed];
  return braced[1].split(',')
    .map((part) => part.trim().split(/\s+as\s+/)[0].trim())
    .filter(Boolean);
}

/**
 * The census, over an explicit list of sources rather than the filesystem, so a
 * synthetic probe can be pushed through the SAME code path the real scan uses.
 * @param {Array<{rel: string, src: string}>} sources
 * @returns {Record<string, string[]>} rel path → sorted imported symbols
 */
function consumersOf(sources) {
  /** @type {Record<string, string[]>} */
  const out = {};
  for (const { rel, src } of sources) {
    if (rel === DETECTOR) continue;
    const symbols = [];
    for (const m of src.matchAll(FRESHNESS_IMPORT)) {
      if (!specifierIsDetector(m[2], rel)) continue;
      symbols.push(...importedSymbols(m[1]));
    }
    if (symbols.length) out[rel] = [...new Set(symbols)].sort();
  }
  return out;
}

/** Every file under src, as the census reads them. */
function srcSources() {
  return walk(join(ROOT, 'src')).map((abs) => ({
    rel: relative(ROOT, abs).replace(/\\/g, '/'),
    src: readFileSync(abs, 'utf8'),
  }));
}

/**
 * Every file under src that imports the freshness module, mapped to the exact
 * symbols it takes.
 * @returns {Record<string, string[]>} rel path → sorted imported symbols
 */
function freshnessConsumers() {
  return consumersOf(srcSources());
}

/**
 * THE JUDGED WORDS ON SCREEN, THE SURVEY NAMED IN PRINT ALONE (added 2026-12-21, POP-UPS 5; the chair's ruling (B) of 05:37 UTC).
 * The owner's order of 04:56 UTC on 2026-12-21, "Remove the ? And their associated text", took the "?" off the Overview's
 * Systems Health head and its first-survey sentence with it. The screen prints the judged words with no survey label; the
 * printed chapter named beside each surface still prints the sentence (copy/sectionHelp.js :: SYSTEMS_HEALTH_VINTAGE).
 * A surface joins this class only by an order of the owner's that removes its label. Surface -> its printed twin.
 */
const SURVEY_NAMED_IN_PRINT_ALONE = {
  'src/components/new/tabs/OverviewTab.jsx': 'src/pdf/sections/Overview.jsx',
};

const census = censusEconomyReaders();
const classified = [
  ...COVERED,
  ...FRAMED,
  ...Object.keys(SURVEY_NAMED_IN_PRINT_ALONE),
  ...PRINT_DEFERRED,
  ...Object.keys(FROZEN_DEFERRED),
];

describe('economy read-model census — fail closed on an unclassified reader', () => {
  test('guard-the-guard: the scan is not vacuous and the patterns really fire', () => {
    // If the walker or the regexes silently broke, every assertion below would
    // pass over an empty set. Today the census is 30 files.
    expect(census.size).toBeGreaterThanOrEqual(25);
    // Each pattern must be earning its place — a dead pattern is a blind spot.
    for (const [name] of READ_PATTERNS) {
      const hitters = [...census.values()].filter((hits) => hits.includes(name));
      expect(hitters.length, `read-model pattern "${name}" matched NOTHING — it is a dead detector`).toBeGreaterThan(0);
    }
  });

  test('EXACT SET: every economy reader is classified, and no classification is stale', () => {
    const unclassified = [...census.keys()].filter((rel) => !classified.includes(rel));
    expect(
      unclassified,
      '\nNEW economy read-model reader(s) with no classification. A surface that renders '
      + 'economicState / prosperity / activeChains / availableServices (or the quick guide, '
      + 'whose "How it lives" truth folds them) must be placed in exactly one bucket in '
      + 'tests/lint/economyReadModelCoverage.walker.test.js:\n'
      + '  COVERED         — render <EconomyFreshnessNote> (the usual answer for a new live surface)\n'
      + '  FRAMED          — the tab already carries the first-survey framing sentence\n'
      + '  PRINT_DEFERRED  — it is a src/pdf chapter (standing print deferral)\n'
      + '  FROZEN_DEFERRED — it owns no freshness claim; write the reason\n'
      + '  (SURVEY_NAMED_IN_PRINT_ALONE is not for a new reader: only an order of the owner\'s puts a surface there)\n'
      + `Unclassified:\n${unclassified.join('\n')}\n`,
    ).toEqual([]);

    const stale = classified.filter((rel) => !census.has(rel));
    expect(
      stale,
      `\nClassified file(s) that no longer read an economy read-model — delete their entries `
      + `so the lists stay honest:\n${stale.join('\n')}\n`,
    ).toEqual([]);
  });

  test('the buckets are disjoint (one file, one classification)', () => {
    const seen = new Set();
    const doubled = classified.filter((rel) => (seen.has(rel) ? true : (seen.add(rel), false)));
    expect(doubled, `file(s) claimed by two buckets:\n${doubled.join('\n')}`).toEqual([]);
  });
});

describe('each bucket means what it says', () => {
  test('COVERED surfaces really render the shared note leaf', () => {
    for (const rel of COVERED) {
      const src = read(rel);
      expect(
        /import\s+EconomyFreshnessNote\s+from\s+['"][^'"]*EconomyFreshnessNote\.jsx['"]/.test(src),
        `${rel} is classified COVERED but does not import the shared note leaf`,
      ).toBe(true);
      expect(
        /<EconomyFreshnessNote\b/.test(src),
        `${rel} imports the note leaf but never renders it`,
      ).toBe(true);
      // The variant is explicit at every site: 'catalog' for the services
      // catalog, 'tallies' everywhere figures are counted. An implicit default
      // would make the wrong noun silent.
      expect(
        /<EconomyFreshnessNote[\s\S]{0,240}?variant="(tallies|catalog)"/.test(src),
        `${rel} renders the note without an explicit variant`,
      ).toBe(true);
    }
  });

  // NEW (2026-12-21, POP-UPS 5; the chair's ruling (B) of 05:37 UTC): the fifth class means what it says.
  test('SURVEY_NAMED_IN_PRINT_ALONE: the screen carries no survey label and no event note; its printed twin prints the survey sentence', () => {
    expect(Object.keys(SURVEY_NAMED_IN_PRINT_ALONE), 'the Overview tab alone').toEqual(['src/components/new/tabs/OverviewTab.jsx']);
    for (const [rel, twin] of Object.entries(SURVEY_NAMED_IN_PRINT_ALONE)) {
      const src = read(rel).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
      expect(src.length, `${rel}: anchored, the surface is read`).toBeGreaterThan(1000);
      expect(/at the first survey|SECTION_HELP|SYSTEMS_HEALTH_VINTAGE|FIRST_SURVEY_SENTENCE/.test(src), `${rel} carries a survey label: it belongs in FRAMED`).toBe(false);
      expect(src.includes('EconomyFreshnessNote'), `${rel} renders the event note: it belongs in COVERED`).toBe(false);
      expect(PRINT_DEFERRED, `${twin} is a printed chapter of the census`).toContain(twin);
      expect(read(twin), `${twin} prints the survey sentence`).toMatch(/\{SYSTEMS_HEALTH_VINTAGE\}/);
    }
  });

  test('FRAMED tabs really carry the first-survey framing', () => {
    for (const rel of FRAMED) {
      // RE-AIMED (2026-12-21, POP-UPS 5; the chair's ruling (B) of 05:37 UTC): the Overview left FRAMED for
      // SURVEY_NAMED_IN_PRINT_ALONE (its "?" and the sentence behind it are gone by the owner's order); the assertion itself is unchanged.
      const src = read(rel);
      expect(
        src.includes('How ready the settlement is for each threat.') || src.includes('SECTION_HELP.systemsHealth'),
        `${rel} is classified FRAMED but carries no first-survey framing sentence`,
      ).toBe(true);
    }
    // ...and they must NOT also carry the event note (that is the double-caveat
    // this bucket exists to prevent).
    for (const rel of FRAMED) {
      expect(
        read(rel).includes('EconomyFreshnessNote'),
        `${rel} is FRAMED yet also renders the event note — pick one caveat`,
      ).toBe(false);
    }
  });

  test('PRINT_DEFERRED is exactly the src/pdf half of the census', () => {
    const pdfReaders = [...census.keys()].filter((rel) => rel.startsWith('src/pdf/')).sort();
    expect(PRINT_DEFERRED.slice().sort()).toEqual(pdfReaders);
  });

  test('every FROZEN_DEFERRED entry carries a real written reason', () => {
    for (const [rel, reason] of Object.entries(FROZEN_DEFERRED)) {
      expect(typeof reason === 'string' && reason.trim().length >= 40, `${rel}: reason too thin`).toBe(true);
    }
    // A frozen deferral that quietly grew a note is a lie in the other
    // direction — promote it to COVERED instead of leaving the list wrong.
    for (const rel of Object.keys(FROZEN_DEFERRED)) {
      expect(
        read(rel).includes('<EconomyFreshnessNote'),
        `${rel} is FROZEN_DEFERRED but now renders the note — move it to COVERED`,
      ).toBe(false);
    }
  });
});

describe('the sentence and the paragraph each have exactly ONE home', () => {
  test('the freshness sentence is minted only in the detector module', () => {
    const NEEDLE = 'since these figures were counted. They may not show'; // RE-AIMED (WORDS 2, group B) // re-keyed with the sentence (W1 ECO second seat, 2026-11-07)
    const minting = walk(join(ROOT, 'src'))
      .map((abs) => relative(ROOT, abs).replace(/\\/g, '/'))
      .filter((rel) => read(rel).includes(NEEDLE));
    expect(
      minting,
      '\nThe freshness sentence must exist in exactly one file '
      + `(${DETECTOR}). A second copy is the hand-copy drift class Wave R-4 removed; `
      + `import ECONOMY_FRESHNESS_SENTENCES instead:\n${minting.join('\n')}\n`,
    ).toEqual([DETECTOR]);
  });

  test('the consumer needle SEES an importer inside src/domain/display (the __probe)', () => {
    // Guard-the-guard, and the lane-PR repair's own pin. Every real consumer today sits
    // outside src/domain/display and therefore spells `display/economyFreshness.js` in
    // full; the census could have been matching that substring and nobody would know.
    // These two probes are exactly the specifiers a leaf INSIDE the module's own
    // directory would write, and both were invisible before the needle resolved paths.
    const probes = [
      { rel: 'src/domain/display/__probe.js', src: "import { economyShiftSinceSurvey } from './economyFreshness.js';" },
      { rel: 'src/domain/display/stateProse/__probe.js', src: "import { ECONOMY_FRESHNESS_SENTENCES } from '../economyFreshness.js';" },
    ];
    expect(consumersOf(probes)).toEqual({
      'src/domain/display/__probe.js': ['economyShiftSinceSurvey'],
      'src/domain/display/stateProse/__probe.js': ['ECONOMY_FRESHNESS_SENTENCES'],
    });
    // ...and the needle must not become a rubber stamp in the other direction: a
    // same-named module in a DIFFERENT tree is not this module.
    expect(consumersOf([
      { rel: 'src/domain/other/__probe.js', src: "import { x } from './economyFreshness.js';" },
      { rel: 'src/components/__probe.jsx', src: "import { y } from '../lib/economyStaleness.js';" },
    ])).toEqual({});
    // The real consumers still resolve through the same path, relative spellings and all.
    expect(Object.keys(freshnessConsumers()).sort())
      .toEqual(Object.keys(ALLOWED_FRESHNESS_CONSUMERS).sort());
  });

  test('the detector module has exactly the consumers it is allowed, symbol for symbol', () => {
    const consumers = freshnessConsumers();
    // Fail-closed BOTH ways: a new consumer reds, and a consumer that quietly
    // widens its import (the sentence-taker reaching for the detector) reds too.
    expect(
      consumers,
      '\nThe freshness module\'s consumers are frozen, symbol for symbol. A NEW file here is '
      + 'either hand-rolling the paragraph (take the note leaf instead) or minting a second '
      + 'home for the sentence (bind it in the generator, see LIVE_STRING_BINDINGS). A WIDER '
      + 'symbol list on an existing consumer is the same failure arriving sideways.\n'
      + `Found:\n${JSON.stringify(consumers, null, 2)}\n`,
    ).toEqual(ALLOWED_FRESHNESS_CONSUMERS);
  });

  test('only the note leaf reaches the DETECTOR half; the corpus takes the sentence alone', () => {
    for (const [rel, symbols] of Object.entries(freshnessConsumers())) {
      const detectorUse = symbols.filter((s) => DETECTOR_SYMBOLS.includes(s));
      if (rel === NOTE_LEAF) {
        expect(detectorUse.length, `${rel} must still call the detector`).toBeGreaterThan(0);
        continue;
      }
      expect(
        detectorUse,
        `${rel} calls the detector directly — that is hand-rolling the paragraph again. `
        + 'Render <EconomyFreshnessNote> instead.',
      ).toEqual([]);
    }
  });

  test('the corpus leaf still REFERENCES the sentence rather than re-inlining it', () => {
    // The positive half of the one-home pin. The "minted only in the detector" test above
    // catches a raw copy; this catches the quieter regression where a regeneration drops
    // the binding entirely and the canonical row goes missing instead of literal.
    const src = read(CORPUS_LEAF);
    for (const member of ['tallies', 'catalog']) {
      expect(
        src.includes(`ECONOMY_FRESHNESS_SENTENCES.${member}`),
        `${CORPUS_LEAF} no longer binds ECONOMY_FRESHNESS_SENTENCES.${member} — `
        + 'regenerate with `npm run gen:dossier-prose`.',
      ).toBe(true);
    }
  });

  test('the note leaf renders the sentence conditionally, never as ambient chrome', () => {
    const src = read(NOTE_LEAF);
    // Fresh settlement ⇒ no element at all, which is what keeps every host
    // byte-identical in the un-shifted world.
    expect(/if\s*\(!text\)\s*return null;/.test(src)).toBe(true);
    expect(src.includes('economyFreshnessNote(settlement, variant)')).toBe(true);
  });
});

describe('the prose taxonomy and this walker cannot drift apart', () => {
  test('economyFreshness.js names every COVERED and FRAMED surface', () => {
    const doc = read(DETECTOR);
    for (const rel of [...COVERED, ...FRAMED]) {
      const base = rel.split('/').pop();
      expect(
        doc.includes(base),
        `${DETECTOR} tells the classification story but never names ${base} — update its docblock`,
      ).toBe(true);
    }
  });

  test('economyFreshness.js points at this walker as the authority', () => {
    expect(read(DETECTOR)).toContain('tests/lint/economyReadModelCoverage.walker.test.js');
  });
});
