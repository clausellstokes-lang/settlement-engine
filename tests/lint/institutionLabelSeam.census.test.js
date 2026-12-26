/**
 * institutionLabelSeam.census.test.js — HABITAT REMOVAL FOR THE RAW INSTITUTION NAME
 * (ODQ §934.13, the parish-church re-ruling).
 *
 * ── THE CLASS ────────────────────────────────────────────────────────────────────────
 * The institution catalogue has no id/label split: the entry KEY is the name, and ~158
 * sites key on it by substring. §934.13 therefore cured the owner's setting-specific
 * 'Parish church' with a READ-TIME SEAM rather than a rename — which means the cure is
 * only as complete as its INSTALLATION. One surface that prints `inst.name` directly goes
 * on shipping the old word next to fourteen that do not, and nothing fails: the label is
 * a display detail, so no golden moves, no type complains, and the defect is visible only
 * to a reader who happens to open that tab.
 *
 * That is a habitat, not an incident. This walker removes it.
 *
 * ── WHAT IS ASSERTED ─────────────────────────────────────────────────────────────────
 *   1. THE ROSTER HOLDS. Every file the census threaded still IMPORTS and CALLS the seam.
 *      A lane that strips the call while keeping the import, or deletes both, reds here —
 *      this is the arm that notices the cure being backed out one file at a time.
 *   2. THE HABITAT IS EXACTLY THE FROZEN ONE. Every remaining raw `inst.name`-shaped read
 *      under src/components and src/pdf is enumerated below WITH ITS REASON, and the count
 *      per file is EXACT. A new raw read reds; a raw read that goes away demands the row be
 *      removed, so the win is banked rather than quietly absorbed.
 *   3. THE WORD ITSELF DOES NOT REACH A READER (ODQ §934.22, the second browser pass). Arm 2
 *      catches a raw `inst.name` READ. It cannot catch the word arriving any OTHER way, and
 *      the browser pass found three that did: the Religious Quarter's landmark bullet prints
 *      `q.landmarks[]`, which `spatialGenerator` fills by FILTERING `instNames` — the raw key
 *      under a different field name; a chain's `Via` list prints
 *      `chain.processingInstitutions[]`, the same key persisted into `economicState`; and the
 *      Defense tab's Medical Readiness note was an AUTHORED string that simply said 'Parish
 *      care'. A shape-scanner cannot see any of those, so the third arm scans for the WORD —
 *      in every form the browser pass met it, plural ('Parish churches'), adjectival ('parish
 *      care') and possessive ("the parish's") — across the screen, the document, the shared
 *      display layer and the VTT journal, with each surviving occurrence reasoned in a frozen
 *      register. The stronger rule, deliberately: §934.13's own pin is already that NO
 *      CATALOGUE KEY CONTAINING 'parish' MAY REACH A READER, and this is that pin turned
 *      around to face the call sites instead of the catalogue.
 *
 *   4. THE DETECTOR CAN SEE. A synthetic violation is run through the same scanner and must
 *      be caught, and a threaded line must NOT be. Without this pair the arms above
 *      would pass just as happily against a regex that matches nothing — the vacuous-green
 *      failure this estate has been bitten by before.
 *
 * ── WHY A RAW READ IS NOT ALWAYS A DEFECT ────────────────────────────────────────────
 * A MATCH IS NOT A PRINT. `resolveInstitutionByName`, the supply-chain `present` predicate
 * and every React key read the RAW catalogue key BECAUSE the engine, the catalogue and
 * every saved world still spell it that way. Threading the seam into one of those would
 * break the lookup. So the frozen rows below are not debt to burn down — each is a
 * deliberate, reasoned NON-print, and the reason is carried beside it so a later reader
 * can check the claim instead of trusting it.
 */

import { describe, test, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const TREES = ['src/components', 'src/pdf'];

/**
 * ARM 3's TREES — wider than the shape scan's, because the WORD travels further than the
 * shape does. `src/domain/display` is the layer both surfaces read (the seam itself lives
 * there, and so did 'Parish care' and 'Parish clergy'), and `src/foundry` writes the VTT
 * journal, which is a reader surface that no PDF or component test ever looks at.
 */
const WORD_TREES = ['src/components', 'src/pdf', 'src/domain/display', 'src/foundry'];
const SEAM_MODULE = 'institutionDisplayName';

/**
 * THE ROSTER: every file the §934.13 census threaded, and what it prints.
 * @type {Readonly<Record<string, string>>}
 */
const THREADED = Object.freeze({
  'src/components/primitives/InstitutionLink.jsx': 'every inline institution trigger and its title',
  'src/components/new/SummaryTab.jsx': 'the Summary roster pills',
  'src/components/compendium/CatalogTabs.jsx': "the Compendium's institution catalogue",
  'src/components/new/tabs/EconomicsTab.jsx': 'the "Via:" institution attribution',
  'src/components/new/SupplyChainsPanel.jsx': "the chain's processing-institution node",
  'src/components/interior/InteriorView.jsx': "the floor plan's heading and image alt text",
  'src/pdf/lib/viewModelBodySlices.js': "the PDF's institution projection",
  'src/pdf/sections/Institutions.jsx': 'the PDF institution card title and its service rows',
  'src/components/new/tabs/InstitutionsTab.jsx': 'the Institutions tab card titles and service rows (T1-14)',
  'src/pdf/sections/Services.jsx': 'the PDF service label',
  'src/pdf/sections/SupplyChainFlow.jsx': 'the PDF supply-chain node',
});

/**
 * THE FROZEN HABITAT: raw institution-name reads that are deliberately NOT prints.
 * EXACT counts, with the reason each one is lawful.
 * @type {Readonly<Record<string, { count: number, why: string }>>}
 */
const ALLOWED_RAW_READS = Object.freeze({
  'src/components/primitives/InstitutionLink.jsx': {
    count: 1,
    why: 'resolveInstitutionByName LOOKS THE INSTITUTION UP in settlement.institutions, which stores the raw catalogue key',
  },
  'src/components/compendium/CatalogTabs.jsx': {
    count: 1,
    why: 'one helper (`nameOf`) for the entry\'s name as an identity: a React key, an anchor and a size lookup, never a printed word, and it must stay stable when the label changes',
  },
  // RE-KEYED AT THE TAB'S SWITCH (TABS SWITCH D 1, T-19 point 2 (b)): the join key moved byte for byte from
  // InstitutionsTab.jsx to its helpers leaf; the React key left with the old stack of cards. 2 -> 1.
  'src/components/new/tabs/institutionsHelpers.js': {
    count: 1,
    why: 'the JOIN KEY to the service rows (each row names its house by the raw roster name), in the Institutions tab\'s helpers; it is not printed, the house title goes through the seam',
  },
  'src/components/townPages/TownPersonPage.jsx': {
    count: 1,
    why: 'a PRESENCE TEST in the affiliation\'s pick: a standing house without a name is left out; the two lines beneath sort by and print the name through the seam',
  },
  'src/components/new/tabs/InstitutionsTab.jsx': {
    count: 1,
    why: 'asks what the institution lacks (`supplyShown.js`) by the name it is stored under; it is not printed',
  },
  'src/components/new/tabs/institutionsView.js': {
    count: 1,
    why: 'the same question for the page\'s search and counts; it is not printed',
  },
  // ADDED (2026-12-25, IMPORT CURES): "What changes" names every house that goes short or stops.
  'src/components/townPages/followsTold.js': {
    count: 1,
    why: 'asks what the institution lacks (`supplyShown.js`) by the name it is stored under; the line prints the name through the seam (`instName`)',
  },
  'src/pdf/sections/EconomicsTrade.jsx': {
    count: 1,
    why: "instNames feeds SupplyChainFlow's `present` PREDICATE, which substring-matches the raw roster",
  },
});

/** A raw institution-name read: `inst.name`, `institution?.name`, `instDef.name`. */
const RAW_READ = /\b(?:inst|institution|instDef)\s*\??\.\s*name\b/;

/** Lines that are prose, not code. */
const isComment = (line) => /^\s*(?:\/\/|\/\*|\*)/.test(line.trim()) || /^\s*\*/.test(line);

/**
 * The same, plus the JSX comment opener `{/*`. Kept as a SECOND function rather than folded
 * into `isComment`: arm 2's frozen counts were measured against that predicate exactly, and
 * widening it under them would move three numbers nobody asked to move.
 * @param {string} line
 */
const isCommentOrJsxComment = (line) => isComment(line) || /^\s*\{\s*\/\*/.test(line);

/**
 * Scan one file's TEXT for raw reads. A line that also calls the seam is threaded and is
 * not a violation — that is what installing the seam looks like at a call site.
 * @param {string} source the file text
 * @returns {Array<{ line: number, text: string }>}
 */
export function scanRawReads(source) {
  const out = [];
  source.split('\n').forEach((line, i) => {
    if (isComment(line)) return;
    if (!RAW_READ.test(line)) return;
    if (line.includes(SEAM_MODULE)) return;
    out.push({ line: i + 1, text: line.trim() });
  });
  return out;
}

function walk(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(jsx?|mjs)$/.test(p)) out.push(p);
  }
  return out;
}

/** Every raw read across the walked trees, grouped by repo-relative path. */
function censusRawReads() {
  /** @type {Record<string, Array<{ line: number, text: string }>>} */
  const found = {};
  for (const tree of TREES) {
    for (const abs of walk(join(ROOT, tree))) {
      const rel = relative(ROOT, abs).replace(/\\/g, '/');
      const hits = scanRawReads(readFileSync(abs, 'utf8'));
      if (hits.length) found[rel] = hits;
    }
  }
  return found;
}

describe('the institution label seam — the roster holds', () => {
  for (const [file, what] of Object.entries(THREADED)) {
    test(`${file} still reads ${what} through the seam`, () => {
      const source = readFileSync(join(ROOT, file), 'utf8');
      const lines = source.split('\n');
      // THE IMPORT …
      const imports = lines.filter((l) => /^import\b/.test(l.trim()) && l.includes(SEAM_MODULE));
      expect(imports.length, `${file} imports the seam`).toBe(1);
      // … AND A USE OF IT. The import alone is not installation: a lane can strip the call
      // and leave the line. Counted OUTSIDE the import, and deliberately NOT as `name(` —
      // EconomicsTab passes the seam BY REFERENCE to `.map()` (as DailyLifeTab did), which is a
      // perfectly good installation that a paren-shaped check would have called missing.
      // RE-KEYED (R2-CODE-B round 3, ruling (a), the chair 2026-11-13): `institutionHouseLabel` is the
      // seam's own leaf for a printed house (the display label, less the catalogue's count range,
      // gate or condition), defined in the seam module and reading `institutionDisplayName` first, so
      // a call to it is an installation of the seam.
      const uses = lines.filter((l) => !/^import\b/.test(l.trim()) && (l.includes(SEAM_MODULE) || l.includes('institutionHouseLabel')));
      expect(uses.length, `${file} uses the seam`).toBeGreaterThan(0);
    });
  }

  test('the roster is not silently shrinking', () => {
    // 14 -> 15 (2026-10-30, T1-14): the Institutions tab prints house and service names through the seam.
    // 15 -> 14 (2026-11-01, X-37): the Overview prints NO institution name any more. Its roster
    // pills left with T1-15 and its last seam call, the Religious Quarter's landmark bullet, left
    // with the Spatial Layout section the owner cut from the summary page. A file with nothing
    // to thread cannot hold a roster row; the cured-surface arm below keeps the WORD off it.
    // 14 -> 13 (2026-11-22, DAILY-3 U4b): the Daily Life tab prints NO institution name any more. Its one seam call, the
    // institution anchors in the day's prose, left with buildLocalDailyLifeNarrative (text no page prints since point 95).
    // 13 -> 12 (2026-12-22, LINKS 2): the small page of a house left, and its heading with it (institutionProfile.js).
    // 12 -> 11 (2026-12-24, GOODS 3): `serviceComponents.jsx` left; the Services page draws its rows itself.
    expect(Object.keys(THREADED)).toHaveLength(11);
  });
});

describe('the institution label seam — the habitat is exactly the frozen one', () => {
  test('no surface prints a raw institution name outside the reasoned rows', () => {
    const found = censusRawReads();
    const unexpected = [];
    for (const [file, hits] of Object.entries(found)) {
      const allowed = ALLOWED_RAW_READS[file];
      if (!allowed) {
        unexpected.push(`${file}: ${hits.length} raw read(s), no row — ${hits[0].text}`);
      } else if (hits.length !== allowed.count) {
        unexpected.push(
          `${file}: ${hits.length} raw read(s), row says ${allowed.count} (${allowed.why})`,
        );
      }
    }
    expect(unexpected).toEqual([]);
  });

  test('every frozen row still describes a real read — no stale exemptions', () => {
    const found = censusRawReads();
    const stale = Object.keys(ALLOWED_RAW_READS).filter((f) => !found[f]);
    // A row whose read has gone is an exemption that has outlived its reason. Removing it
    // banks the win; leaving it would quietly re-permit a future raw read in that file.
    expect(stale).toEqual([]);
  });

  test('the frozen habitat is small, and every row carries its reason', () => {
    for (const [file, row] of Object.entries(ALLOWED_RAW_READS)) {
      expect(typeof row.why, file).toBe('string');
      expect(row.why.length, file).toBeGreaterThan(20);
      expect(row.count, file).toBeGreaterThan(0);
    }
    // 6 -> 8 (2026-12-24, the owner's number 124): the two questions of what an institution lacks, asked by its stored name.
    // 3 -> 4 (2026-10-30, T1-14): the Institutions tab's join key and React key.
    // 4 -> 5 (2026-11-10, COMPENDIUM-INSTITUTIONS H7): the Compendium's facts module's registry
    // lookup key (the owner's word on the Institutions page; its row above carries the reason).
    // 5 -> 4 (2026-11-10, COMPENDIUM-INSTITUTIONS-2 b): that module moved to
    // src/domain/compendium/institutionFacts.js, outside this census's trees; a shrink.
    // 4 -> 5 (2026-12-22, TownPersonPage.jsx): a presence test alone, its row above carries the reason; the name prints through the seam.
    // 5 -> 6 (2026-12-23, CHRONICLE 1): the change log finds a removed house by its stored name; its row above carries the reason.
    // 8 -> 7 (2026-12-24, CHRONICLE 2): the Chronicle reads the page itself and finds no house by its stored name.
    // 7 -> 8 (2026-12-25, IMPORT CURES): "What changes" asks what an institution lacks by its stored name; its row above carries the reason.
    expect(Object.keys(ALLOWED_RAW_READS)).toHaveLength(8);
  });
});

/**
 * ARM 3's FROZEN REGISTER: every remaining occurrence of the WORD under WORD_TREES, with the
 * reason it is lawful and — where it is not yet lawful — WHO OWES THE CURE.
 *
 * ⛔ COUNTS ARE EXACT IN BOTH DIRECTIONS, which is what makes an `owed` row an alarm rather
 * than a permission slip: the moment the owing lane applies its line, the count falls, this
 * arm REDS, and the row must be deleted. A debt that goes quiet when it is paid is a debt
 * nobody ever pays.
 * @type {Readonly<Record<string, { count: number, why: string, owed?: string }>>}
 */
const ALLOWED_WORD_SITES = Object.freeze({
  'src/domain/display/institutionDisplayName.js': {
    count: 6,
    why: 'THE SEAM ITSELF — the six catalogue keys are its left-hand side, and a map that could not name its own input would map nothing',
  },
  'src/domain/display/institutionVocabulary.js': {
    count: 8,
    why: 'LOOKUP KEYS, never values: every one of these entries is keyed by the raw catalogue key and its reader-facing VALUE already reads "house of worship" (lane 19 moved the prose, §934.13 left the keys as identifiers)',
  },
  'src/domain/display/stateProse/defenseStateProse.js': {
    count: 2,
    why: 'A POOL KEY AND THE STATE STRING THAT SELECTS IT ("granary, parish care" → "Disasters & Famine: granary AND parish care only"). The key is matched against the corpus, never printed; the SENTENCES the pool draws are the corpus\'s own and carry no such word',
  },
  'src/domain/display/rumorPhrasePools.js': {
    count: 2,
    why: 'PROJECTED CORPUS, not authored here: both lines are verbatim rows of docs/content/RECEIPT_POOLS_LEGACY.md (§ the plague_arrival and faith_foothold_recruited variant lists) and tests/lint/proseMoveGrammar.walker.test.js pins the family',
    owed: 'THE CORPUS ACT, owner-gated: the word also stands in RECEIPT_POOLS_FAITH.md and RECEIPT_POOLS_CAUSAL.md, so editing the projection alone would desync it from its document. Reported to the chair by lane 27 (ODQ §934.22) rather than cured under a display order.',
  },
  'src/domain/display/rumorFallbackPhrasePools.js': {
    count: 1,
    why: 'PROJECTED CORPUS — RECEIPT_POOLS_LEGACY.md\'s cult fallback variant, verbatim',
    owed: 'the same corpus act as rumorPhrasePools.js above',
  },
  // SIGNED BY THE CHAIR (2026-12-05, unit CL's tail): the row this census's own law prescribes, its precedent
  // institutionVocabulary.js above; the claim is pinned by tests/domain/display/institutionDescChurchTwins.test.js.
  'src/domain/display/institutionDescPlain.js': {
    count: 1,
    why: 'A LOOKUP KEY, never a value: the catalogue\'s stored line; the line printed beside it says "temples" (second pass, row 1307)',
  },
  // ROUND 2, trade 7 (2026-12-25)
  'src/domain/display/incomeLineOfPlace.js': {
    count: 2,
    why: 'CATALOGUE IDS, never values: the houses whose standing decides whether an income line may speak of the clergy; no id is printed',
  },
  'src/domain/display/institutionDescChurchTwins.js': {
    count: 8,
    why: 'LOOKUP KEYS, never values: the identity of a stored description line (its catalogue or variant path), never printed; every reader-facing value carries no church word (tests/domain/display/institutionDescChurchTwins.test.js)',
  },
  // SOUTH ASIAN BUILD 1, U1 (E-150): the church phrases a stored line carries, matched to print the culture's plain word in a town
  // of the five; the claim is pinned by tests/domain/display/churchLinesElsewhere.test.js.
  // 2026-12-25 (the slips about the place): 3 -> 4, the filter that takes the rows which name the house itself; and the lookups beside it.
  'src/domain/display/churchWordCultures.js': {
    count: 2,
    why: 'LOOKUP KEYS and a MATCHER, never values: the stored names of the two houses of worship whose printed names the culture\'s table holds, and the test of a stored line that says the word (tests/domain/display/placeLines.test.js)',
  },
  'src/domain/display/churchLinesElsewhere.js': {
    count: 4,
    why: 'MATCHERS, never values: the stored phrase a town of the five reads in its own word (the regex left-hand side); no replacement carries the word (tests/domain/display/churchLinesElsewhere.test.js)',
  },
});


/** The WORD, in every form the browser pass met it: plural, adjectival, possessive. */
const WORD = /parish/i;

/**
 * The raw `processingInstitutions` prints arm 3 cannot see — the field name carries no
 * 'parish', so only a shape scan finds them — counted so the owed rows above are an
 * assertion rather than a claim.
 *
 * LINE-LOCAL AND DELIBERATELY SO: a line that turns the list into TEXT on that same line
 * (`.join(…)`, `.map(…)`) is a print. A `.length` test is not, and neither is the
 * ARRAY-SPREAD idiom `[c.resource, ...(c.processingInstitutions || []), …]` — that one is the
 * CUSTOM-chain flow string on both surfaces, and custom content is the user's own words,
 * which §934.13's seam passes through unchanged and this census has no business counting as
 * a parish-church leak.
 * @param {string} source
 * @returns {number}
 */
export function countRawChainInstitutionPrints(source) {
  let n = 0;
  for (const line of source.split('\n')) {
    if (isComment(line)) continue;
    if (!/processingInstitutions/.test(line)) continue;
    if (line.includes(SEAM_MODULE)) continue;
    // RE-KEYED (R2-CODE-B item 1b, the chair's ruling R1, 2026-11-13): domain/display/chainHouses.js ::
    // chainHousesOf is the seam's own reader for a chain's houses (it names each through
    // institutionDisplayName.js :: institutionHouseLabel), so a list read through it is not raw.
    if (line.includes('chainHousesOf(')) continue;
    if (!/\.(?:join|map)\s*\(/.test(line)) continue;
    n += 1;
  }
  return n;
}

/**
 * Every line under WORD_TREES that carries the word outside a comment.
 *
 * ⛔ WHAT COUNTS AS A COMMENT HERE, AND THE RULE THAT FOLLOWS FROM IT. `isComment` asks
 * whether a line STARTS with `//`, `/*`, `{/*` or `*`. That is deliberately a LINE-LOCAL
 * test: the obvious upgrade — carrying `/*` depth across lines — was written, run over these
 * four trees, and DESYNCED ON TWENTY-TWO FILES, because a glob (`'**\/*.js'`), a regex and a
 * `*\/` inside a template literal all put those two characters in code. A scanner that
 * silently swallows twenty-two files is worse than one with a spelling rule.
 *
 * SO THE SPELLING RULE IS: a comment that QUOTES the cured word — which a comment explaining
 * this cure should — must have every line begin with `//`, `*` or `{/*`. That is the estate's
 * own block-comment style anyway, and the comments this car wrote are formatted that way.
 * @param {string} source
 * @returns {Array<{ line: number, text: string }>}
 */
export function scanWordSites(source) {
  const out = [];
  source.split('\n').forEach((line, i) => {
    if (isCommentOrJsxComment(line)) return;
    if (!WORD.test(line)) return;
    out.push({ line: i + 1, text: line.trim() });
  });
  return out;
}

/** Every word site across the wider trees, grouped by repo-relative path. */
function censusWordSites() {
  /** @type {Record<string, Array<{ line: number, text: string }>>} */
  const found = {};
  for (const tree of WORD_TREES) {
    for (const abs of walk(join(ROOT, tree))) {
      const rel = relative(ROOT, abs).replace(/\\/g, '/');
      const hits = scanWordSites(readFileSync(abs, 'utf8'));
      if (hits.length) found[rel] = hits;
    }
  }
  return found;
}

describe('the institution label seam — the WORD does not reach a reader', () => {
  test('no surface under the wider trees carries the word outside the reasoned rows', () => {
    const found = censusWordSites();
    const unexpected = [];
    for (const [file, hits] of Object.entries(found)) {
      const row = ALLOWED_WORD_SITES[file];
      if (!row) {
        unexpected.push(`${file}: ${hits.length} occurrence(s) of the word, no row — line ${hits[0].line}: ${hits[0].text}`);
      } else if (hits.length !== row.count) {
        unexpected.push(`${file}: ${hits.length} occurrence(s), row says ${row.count} (${row.why})`);
      }
    }
    expect(unexpected).toEqual([]);
  });

  test('every reasoned row still describes a real occurrence — no stale permissions', () => {
    const found = censusWordSites();
    const stale = Object.keys(ALLOWED_WORD_SITES).filter((f) => !found[f]);
    expect(stale).toEqual([]);
  });

  test('the four surfaces §934.22 cured stay cured', () => {
    // ⛔ NAMED INDIVIDUALLY rather than left to the census above, because the census only
    // knows that a file has no row — it cannot say which DEFECT a row's absence proves gone.
    // anchored: each file below is read from disk in this same test, so a rename reds here
    // rather than passing vacuously.
    // The Overview's row left this list with X-37 (2026-11-01): the landmark bullet is gone
    // with the Spatial Layout section, so the file threads nothing; the WORD check on it is
    // the separate assertion after the loop.
    for (const file of [
      'src/components/new/SummaryTab.jsx',            // the same landmarks, compactly
      // The PDF Overview and IdentityDailyLife.jsx left this list with X-47 (2026-11-04): the
      // Overview's QUARTERS block and chapter 15's fillable LANDMARKS field went with the
      // quarters (no districts before the plat), so neither threads anything; the WORD census
      // above still reads both.
      'src/foundry/journalPages.js',                  // the VTT journal's institutions
    ]) {
      const source = readFileSync(join(ROOT, file), 'utf8');
      expect(source.length, `${file} is readable`).toBeGreaterThan(0);
      expect(source.includes(SEAM_MODULE), `${file} threads the seam`).toBe(true);
      expect(scanWordSites(source), `${file} carries the word again`).toEqual([]);
    }
    // X-37: the Overview carries neither the seam nor the word. anchored: read from disk here.
    const overview = readFileSync(join(ROOT, 'src/components/new/tabs/OverviewTab.jsx'), 'utf8');
    expect(overview.length).toBeGreaterThan(0);
    expect(overview.includes(SEAM_MODULE), 'the Overview prints no institution name (X-37)').toBe(false);
    expect(scanWordSites(overview), 'the Overview carries the word again').toEqual([]);
    // The two authored strings that simply SAID the word, with no institution in sight.
    for (const [file, gone, kept] of [
      ['src/domain/display/defenseDisplay.js', 'Parish care', 'Clerical care'],
      ['src/domain/display/threatAssessment.js', 'Parish clergy', 'Clergy dress wounds here'], // 2026-12-25, the pass over every sentence: the same line in plainer words
    ]) {
      const source = readFileSync(join(ROOT, file), 'utf8');
      // anchored: the replacement is asserted PRESENT in the same file, so a deletion of the
      // whole line cannot read as a pass.
      expect(source.includes(kept), `${file} lost its cured wording`).toBe(true);
      expect(source.includes(gone), `${file} says "${gone}" again`).toBe(false);
    }
  });

  /**
   * ODQ §934.22 item 1(b) — THE DEBT IS PAID, SO THE ROW CAME OUT AND THE ARM TURNED OVER.
   * This test used to assert the defect was EXACTLY where §934.13 left it: two files, one raw
   * `processingInstitutions` print each, owed to lane 25 because a lane that edits a file it
   * does not own is how two lanes overwrite each other. Lane 25 threaded both — EconomicsTab's
   * "Via" row and the PDF chapter's PROC row — so the owed map is gone and the SAME counter now
   * asserts ZERO. It is the stronger claim: a debt row goes quiet when it is paid, a zero does
   * not, and this one reds the moment a raw print comes back to either file.
   */
  test('the two lines lane 25 owed are threaded — the counter reads zero on both', () => {
    for (const file of [
      'src/components/new/tabs/EconomicsTab.jsx',
      'src/pdf/sections/EconomicsTrade.jsx',
    ]) {
      const source = readFileSync(join(ROOT, file), 'utf8');
      // anchored: the field is still rendered in that file (asserted below), so a zero cannot
      // mean the reader was deleted rather than cured.
      expect(countRawChainInstitutionPrints(source), `${file} prints a raw processingInstitutions list again`).toBe(0);
      expect(/processingInstitutions/.test(source), `${file} no longer renders the chain's institutions`).toBe(true);
      expect(source.includes(SEAM_MODULE), `${file} no longer reads the seam`).toBe(true);
    }
  });
});

describe('the institution label seam — the detector can see', () => {
  // ⛔ WITHOUT THIS PAIR the two describes above would pass against a regex that matches
  // nothing at all. The scanner is run over synthetic source whose answer is known.
  test('a raw print IS caught', () => {
    const hits = scanRawReads('      <Text>{inst.name}</Text>\n');
    expect(hits).toHaveLength(1);
    expect(hits[0].line).toBe(1);
  });

  test('the optional-chained and instDef spellings are caught too', () => {
    expect(scanRawReads('const a = institution?.name;')).toHaveLength(1);
    expect(scanRawReads('const b = instDef.name;')).toHaveLength(1);
  });

  test('a THREADED line is NOT caught', () => {
    const hits = scanRawReads('      <Text>{institutionDisplayName(inst)}</Text>\n');
    expect(hits).toEqual([]);
  });

  test('a line that both reads raw and threads is not counted twice, or at all', () => {
    // The split idiom: the raw binding kept for a lookup, the seam used for the word.
    expect(scanRawReads('const label = institutionDisplayName(inst.name);')).toEqual([]);
  });

  test('a COMMENT mentioning inst.name is not a violation', () => {
    expect(scanRawReads('  // inst.name is the raw catalogue key')).toEqual([]);
    expect(scanRawReads('   * `inst.name` is persisted by assembleInstitutions')).toEqual([]);
  });

  test('a JSX comment that QUOTES the cured word is prose, not a fresh violation', () => {
    // ⛔ THE CONTROL THIS ARM EXISTS FOR: the first cut of the word scan convicted its own
    // explanatory comment. anchored: the SAME words outside a comment ARE caught below, so
    // this is not a scanner that has simply stopped matching.
    const jsx = [
      "      {/* A LANDMARK IS A RAW CATALOGUE KEY, so this line printed",
      "        * 'Parish churches (2-5)' before the seam. */}",
      '      <Text>{institutionDisplayName(lm)}</Text>',
    ].join('\n');
    expect(scanWordSites(jsx)).toEqual([]);
    expect(scanWordSites("      <Text>{'Parish churches (2-5)'}</Text>")).toHaveLength(1);
  });

  test('the WORD scanner catches plural, adjectival and possessive forms alike', () => {
    expect(scanWordSites("<Text>Parish churches (2-5)</Text>")).toHaveLength(1);
    expect(scanWordSites("      status: 'Parish care',")).toHaveLength(1);
    expect(scanWordSites("const s = `the parish's own plot`;")).toHaveLength(1);
    // A COMMENT explaining the cure is not the defect it explains.
    expect(scanWordSites("  // printed 'Parish churches (2-5)' before the seam")).toEqual([]);
    expect(scanWordSites("   * 'Parish church' is the raw catalogue key")).toEqual([]);
    // A line with no such word at all.
    expect(scanWordSites("<Text>{institutionDisplayName(lm)}</Text>")).toEqual([]);
  });

  test('the chain-print counter separates a PRINT from a length test', () => {
    expect(countRawChainInstitutionPrints("{chain.processingInstitutions.join(' · ')}")).toBe(1);
    expect(countRawChainInstitutionPrints('c.processingInstitutions?.length ? 1 : 0')).toBe(0);
    // The custom-chain spread: the user's own words, not a catalogue key.
    expect(countRawChainInstitutionPrints('const flow = [c.resource, ...(c.processingInstitutions || [])]')).toBe(0);
    expect(countRawChainInstitutionPrints(
      "{chain.processingInstitutions.map(institutionDisplayName).join(' · ')}",
    )).toBe(0);
  });

  test('an unrelated .name is not swept up', () => {
    // The walk is deliberately narrow: an NPC's or a faction's name is not this seam's job.
    expect(scanRawReads('<Text>{npc.name}</Text>')).toEqual([]);
    expect(scanRawReads('<Text>{faction.name}</Text>')).toEqual([]);
  });
});
