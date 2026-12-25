/**
 * goalPrintSites.walker.test.js — FAITH-CURE D-3b (the fifteenth chair's ruling of 2026-12-05): EVERY PRINT SITE OF A PERSON'S
 * GOAL READS THE PERSON THROUGH `npcInteriorityRead.js :: npcGoalShownOf`, so a saved town's goal line of a crossed pair (AR-28)
 * is withheld wherever a goal prints, and a new site cannot miss it.
 *
 * THIS FILE REDS WHEN, over the print code (src/components, src/pdf, src/foundry, src/domain/display, src/domain/summary,
 * src/domain/dossier, src/lib; comments stripped):
 *   • a file reads a `.goal` and is not pinned below (a new reader), or a pinned file no longer reads one (stale);
 *   • a file pinned THROUGH does not call `npcGoalShownOf(`;
 *   • a file calls a goal-reading helper (npcFacetOf(…, 'goal'), normalizeNpcTraits, npcInteriority, voicedLineOf,
 *     hasOwnGoal) and is not pinned in HELPER_CALLERS, or a pinned caller that should go through the door does not;
 *   • a file pinned NOT PRINTED for "mounted nowhere" gains an importer.
 * The pinned counts are exact both ways (a change is a decision, made here with its reason).
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, test } from 'vitest';

const ROOT = join(import.meta.dirname, '../..');
const SCOPE = ['src/components', 'src/pdf', 'src/foundry', 'src/domain/display', 'src/domain/summary', 'src/domain/dossier', 'src/lib'];

/** Files that read a person's goal and print it, each through the door (8 at D-3b; 9 with the proving People view). */
const THROUGH = Object.freeze([
  'src/components/ChroniclePanel.jsx',
  'src/components/new/SummaryTab.jsx',
  'src/components/new/npcComponents.jsx',
  'src/components/session/SessionMode.jsx',
  'src/domain/dossier/dossierSearch.js',
  'src/domain/summary/tonightAtTheTable.js',
  'src/domain/summary/tonightSheet.js',
  'src/pdf/lib/viewModel.js',
  // LOOK PEOPLE 2 (2026-12-12; E-70 point 7 (h), the census row signed by the chair, E-111 point 5 (a)): the proving People tab's view,
  // the live card's goal text mirrored unchanged, through the door
  'src/components/new/tabs/peopleView.js',
  // TOWN PAGES 6 (THE CHAIR's yes of 17:47 UTC on 2026-12-19, for the merger): a person's editing page, the maker's own, whose two
  // goal lines show the person's present goal through the door
  'src/components/townPages/TownPersonPage.jsx',
  'src/components/townPages/followsTold.js', // WHAT CHANGES (2026-12-25): whether a want moved, through the one reader; no word of it is printed
  // CHRONICLE 2 (2026-12-24, signed by the seat): the maker's own Chronicle, what a person's goal said before and says now, through the door
  'src/components/changeLog/changeFacts.js',
]);
/** The door itself: its read-model (npcInteriority) reads the goal of the card a caller hands it. */
const DOOR = 'src/domain/display/npcInteriorityRead.js';
/**
 * The home of a goal-reading helper (normalizeNpcTraits, the Goal trait): the card and the Summary hand it a card from the
 * door; its own dossier index (buildDossierEntityIndex) stamps traits read only by dossierSearch.js, which withholds the
 * Goal trait (goalWithheld). It does not import the door: it sits in the Defense desk's closure (proseTasteCorruption).
 */
const HELPER_HOME = 'src/domain/dossier/entityLinks.js';
/** Files that read a `.goal` that is not a person's printed goal, each with its reason. */
const NOT_PRINTED = Object.freeze({
  'src/components/dossier/EngineSections.jsx': 'NpcAgencySection: mounted nowhere (no file imports it)',
  'src/components/dossier/SettlementWorkbench.jsx': "a power's raw `goal` (the entity summary of a faction), not a person's",
  'src/components/settlement/eventComposer/buildEvent.js': "an event composer's payload `goal`",
  'src/components/settlement/eventComposer/editSeed.js': "an event composer's payload `goal`",
  'src/lib/structuralFingerprint.js': "the fingerprint of the goals' intent families; prints nothing",
});
/** Callers, in the print code, of a helper that reads a person's goal; each hands the helper a card from the door. */
const HELPER_CALLERS = Object.freeze({
  'src/components/new/SummaryTab.jsx': 'normalizeNpcTraits over topNPCs, which the door maps',
  'src/components/new/npcComponents.jsx': 'normalizeNpcTraits, npcInteriority and npcFacetOf(…, "goal") over npcGoalShownOf',
  'src/domain/summary/tonightSheet.js': 'wantOf, voicedLineOf and hasOwnGoal over peopleOf, which the door maps',
  'src/domain/summary/settlementQuickGuide.js': 'voicedLineOf over selectImportantPeople, which the door maps',
  // LOOK PEOPLE 2 (2026-12-12; E-70 point 7 (h), the census row signed by the chair, E-111 point 5 (a))
  'src/components/new/tabs/peopleView.js': 'normalizeNpcTraits, npcInteriority and npcFacetOf(…, "goal") over npcGoalShownOf, as the live card',
});
/** Callers that hand a helper no goal at all. */
const HELPER_CALLERS_NO_GOAL = Object.freeze({
  'src/components/map/NpcTrailSection.jsx': 'npcInteriority({ npc: { name } }): a name only, no goal',
});

/** @param {string} dir @returns {string[]} */
function walk(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : (/\.(js|jsx|mjs)$/.test(f) ? [p] : []);
  });
}
/** Source with block and line comments blanked. @param {string} src */
const code = (src) => src.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');
const files = SCOPE.flatMap((d) => walk(join(ROOT, d))).map((p) => ({ rel: relative(ROOT, p).split('\\').join('/'), src: readFileSync(p, 'utf8') }));
const HELPER = /\bnpcFacetOf\([^)]*['"]goal['"]\)|\bnormalizeNpcTraits\(|\bnpcInteriority\(|\bvoicedLineOf\(|\bhasOwnGoal\(|\bwantOf\(/;

describe('every print site of a person\'s goal goes through npcGoalShownOf (D-3b)', () => {
  test('the readers of `.goal` in the print code are exactly the pinned ones', () => {
    const readers = files.filter((f) => /\.goal\b/.test(code(f.src))).map((f) => f.rel).sort();
    expect(readers).toEqual([...THROUGH, DOOR, HELPER_HOME, ...Object.keys(NOT_PRINTED)].sort());
    expect(readers.length, 'the pinned count').toBe(19); // 18 -> 19, WHAT CHANGES' THROUGH row (townPages/followsTold.js: which of a card's wants a change moved, by the shown goal, never its words); 17 -> 18, CHRONICLE 2's THROUGH row; 15 -> 16, LOOK PEOPLE 2's census row (the proving People view), signed by the chair (E-111 point 5 (a)); 16 -> 17, TOWN PAGES 6's THROUGH row (the person's editing page), THE CHAIR's yes of 17:47 UTC on 2026-12-19
  });

  test('each THROUGH file calls the door', () => {
    for (const rel of THROUGH) expect(code(/** @type {any} */ (files.find((f) => f.rel === rel)).src), rel).toMatch(/\bnpcGoalShownOf\(/);
  });

  test('the goal-reading helpers\' callers are exactly the pinned ones, and each that hands a goal goes through the door', () => {
    const helperDefs = new Set([DOOR, HELPER_HOME, 'src/domain/summary/tonightSheet.js']);
    const callers = files.filter((f) => HELPER.test(code(f.src).replace(/export function \w+\(/g, ''))).map((f) => f.rel)
      .filter((rel) => !helperDefs.has(rel) || rel in HELPER_CALLERS).sort();
    expect(callers).toEqual([...Object.keys(HELPER_CALLERS), ...Object.keys(HELPER_CALLERS_NO_GOAL)].sort());
    for (const rel of Object.keys(HELPER_CALLERS)) expect(code(/** @type {any} */ (files.find((f) => f.rel === rel)).src), rel).toMatch(/\bnpcGoalShownOf\(/);
  });

  test('the dossier index\'s traits are read only by the search, which withholds the Goal trait', () => {
    const all = walk(join(ROOT, 'src')).filter((p) => !/\/src\/(generators|store)\//.test(p)).map((p) => ({ rel: relative(ROOT, p).split('\\').join('/'), src: code(readFileSync(p, 'utf8')) }));
    expect(all.filter((f) => /\bentry\.traits\b/.test(f.src)).map((f) => f.rel)).toEqual(['src/domain/dossier/dossierSearch.js']);
    expect(/** @type {any} */ (all.find((f) => f.rel === 'src/domain/dossier/dossierSearch.js')).src).toMatch(/goalWithheld\(view, npc\)/);
  });

  test('a file pinned "mounted nowhere" has no importer', () => {
    const all = walk(join(ROOT, 'src')).map((p) => readFileSync(p, 'utf8'));
    expect(all.filter((src) => /import[^;]*\bNpcAgencySection\b/.test(src)).length).toBe(0);
  });
});
