// tests/lint/legacyFactionReaders/noLegacyFactionReaders.core.mjs — promoted by PEOPLE-LAND (2026-11-07) from
// PEOPLE-5-PREP's draft (docs/chair/2026-11-07/people-5-prep/, measure-only). The landing's changes: the fixture
// moved beside it (fpz-list.json, three rows added with their reasons), `structuralRank` dropped from the refused
// fields (the brief: a real field, lane 2's), the drifted file:line rows re-keyed, new OTHER_SHAPES rows with
// their reasons, and the migration's one class (MIGRATION_FILES).
//
// The pure half of the FPZ walker PEOPLE-5 ends with (M-2's last sentence; PEOPLE-0 §5's last paragraph):
// every read in `src/` (non-test) of the NPC grouping `settlement.factions` (its `members[]`, its
// `dominantCategory`), of the six per-NPC faction fields, or of the two legacy helpers that read
// them, OUTSIDE the FPZ list (`fpz-list.json`), is a violation. PEOPLE-5 moves this file beside its
// walker under `tests/lint/` (with `ast-sites.mjs`), points `FPZ_LIST` at the fixture's new home, and
// deletes the `OTHER_SHAPES` rows whose files it rewires.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { filesUnder, sitesIn, FIELDS } from './ast-sites.mjs';

/** A receiver that IS the powers (`powerStructure.factions` and its local aliases): never a violation. */
export const POWERS_RECEIVER = /(powerStructure\)?|\bps|^power|politics|\.power|structure)$/;

/**
 * ⚠ CHAIR POINT (record §4.2): PEOPLE-2's brief keeps a real writer of `structuralRank` (npcStructure.js,
 * from the first-rank power) while M-2 lists it among the six the walker refuses. Until the chair rules,
 * the draft refuses all six; dropping `structuralRank` from this list is the one-line change a ruling makes.
 */
export const REFUSED_FIELDS = Object.freeze(FIELDS.filter((f) => f !== 'structuralRank'));

/** Helpers that read a refused field on the caller's behalf. `npcInFaction` is NOT here: PEOPLE-2 re-points
 *  its input to memberships, so a call is a membership read (its own body stays FPZ's). */
export const REFUSED_HELPERS = Object.freeze(['factionRosterOf', 'npcHomeInstitution']);

/**
 * `.factions` / `.members` / `dominantCategory` reads whose receiver is NOT the powers but which a read of
 * the site showed are ANOTHER shape (a tension's names, the ladder ledger, a search index, a palette, a
 * coalition). Keyed by file (or file:line); a row here is a reviewed exemption, never a silent one.
 */
export const OTHER_SHAPES = Object.freeze({
  'src/components/compendium/FactionEventBanner.jsx': 'the compendium palette',
  'src/components/home/HomeSampleDossier.jsx': 'a static sample dossier',
  'src/components/map/NpcTrailSection.jsx': 'the ladder record',
  // SummaryTab.jsx's two rows (:36 'w = powerStructure', :48 'FactionBar(ps.factions)') LEFT at TAIL-CLOSE-SRC-1 item 3: the
  // character sentence reads its powers as `ps` (POWERS_RECEIVER) and FactionBar takes them as `powers`; no site remains.
  'src/components/new/tabs/HistoryTab.jsx': 'a tension\'s faction names', 'src/components/new/tabs/OverviewTab.jsx': 'a tension\'s faction names',
  'src/domain/display/historyShown.js': 'a tension\'s faction names', 'src/domain/display/tensionOfToday.js': 'a tension\'s faction names', // 2026-12-25: today's sides of a tension whose own event is long over
  'src/components/new/tabs/PowerTab.jsx': 'r = powerStructure',
  // JOIN CURES 2 (the nineteenth chair's N-96 (b)): one of these two rows leaves when the tab's switch retires its twin.
  'src/components/settlement/EventComposer.jsx:179': 'the DM\'s custom powers',
  'src/components/dossier/CascadePreviewPanel.jsx:262': 'the preview\'s powers count (MERGE-5AB ruling 1: the preview is the edit layer\'s)',
  'src/lib/editFingerprint.js:63': 'the preview\'s powers count (MERGE-5AB ruling 1)',
  'src/domain/dossier/plotHooks.js:465': 'a tension\'s camps', // re-keyed by identity 445 -> 452 at MERGE-WAVE's FIX-EXPORT-KEYS point: W7 HOOKS's conflict hooks (fdf41ee95) sit above it; 452 -> 462 at SW-6 CRISIS-SURFACES (91622ea6f): the import and `titleOfToken` sit above it
  'src/domain/aiGrounding.js': 'the powers\' profiles', 'src/domain/coherence/readerBattery.js:308': 'a tension',
  'src/domain/density/densityBands.js': 'the signed band', 'src/domain/display/defenseDisplay.js': 'the crime signal',
  'src/domain/dossier/dossierSearch.js:306': 'the search index', 'src/domain/dossier/realmEntityWeb.js:163': 'the search index',
  'src/domain/dossier/realmEntityWeb.js:233': 'index entries', 'src/domain/edit/recordInvariants.js': 'the power card',
  'src/domain/npc/regenIdentityFold.js': 'the ladder ledger', 'src/domain/townMap/ladderRead.js': 'the ladder ledger',
  'src/domain/worldPulse/gratitudeBonds.js': 'the ladder ledger', 'src/domain/worldPulse/npcLadderKernel.js': 'the ladder ledger',
  'src/domain/worldPulse/warPeaceDecision.js': 'the ladder ledger',
  // RUN 8 (2026-12-23): five files read, none reads the grouping: a tension's names, or `powers = settlement.powerStructure`
  'src/domain/summary/tonightPressing.js': 'a tension\'s sides (TONIGHT, 2026-12-25: what the Overview prints under it)',
  'src/domain/seat/readerFace.js': 'a tension\'s names (d92fcf67bc, 0da22468ed)', 'src/domain/voices/cardsOf.js:430': 'a tension\'s names',
  'src/generators/power/crisisBonds.js': 'powers = powerStructure (81215189b0)', 'src/generators/power/rosterText.js': 'a tension\'s names',
  'src/foundry/journalPages.js': 'vm.power', 'src/generators/aiLayer.js': 'power labels',
  'src/generators/density/densityRoll.js': 'the band', 'src/generators/historyGenerator.js': 'a tension',
  'src/generators/power/economyReconciliation.js': 'the power projection', 'src/generators/power/governanceNarrative.js': 'the powers (param)',
  // re-keyed by identity 337/500/682 -> 345/508/690 (MERGE-TRAIN at the ALLEGIANCE-CAR3 merge: the same three tension reads, moved 8 lines by car 3's dmPowerViewOf import and the opt-in dmView, composed over the integration's +3)
  // re-keyed by identity 345/508/690 -> 346/509/691 (COHERENCE-POWERS-4: the same three tension reads, moved one line by the third seat's seatKeeperOf import, F7)
  // re-keyed by identity 346/509/691 -> 352/515/709 (CLOSE-DOORS-1B, 2026-11-18, the close: the same three tension reads, byte-identical
  // lines; +3/+3/+3 at JOIN-17 point 12, BAR6-SEAM-PDF b4dbbd71f, and +3/+3/+15 at point 20, BAR7-CARDS bbd69cf65, lines added above them)
  // re-keyed by identity 352/515/709 -> 353/516/710 (PAGE-1 CARD, F4, 2026-11-20: the same three tension reads, byte-identical
  // lines, moved one line by the cardStandingRead.js import)
  'src/pdf/lib/viewModel.js:367': 'a tension', 'src/pdf/lib/viewModel.js:536': 'a tension', 'src/pdf/lib/viewModel.js:731': 'a tension', // W4 PEOPLE second seat (merging the car): re-keyed +3 by line, #29's crisisSummaryForSurface import and cover/overview vantage lines above them
  'src/pdf/sections/PowerStructure.jsx': 'vm.power',
  // COHERENCE-POWERS-3 F2 (28c93c9da): a tension's parties, re-named for the final roster (settleTensionsToRoster); read as viewModel's are
  // re-keyed by identity 123 -> 124 (POWERS-10, the reader's M4 at 96a6ced46: the same tension read, moved one line by 943e34d6f's
  // settleStandingToRoster, COHERENCE-POWERS-7 H-c); re-keyed by identity 124 -> 126 (BAR4-HISTORY, 2026-11-16: the same tension
  // read, moved two lines by C26792's import and its legitimacy read, each statement on its own line as powerStructure's
  // packing law asks)
  'src/generators/power/rosterText.js:126': 'a tension',
  // COHERENCE-POWERS-7 leftover 1 (1022e9887): withTownsOwnUnderworld reads the town's crime signal (`crimeSignalOf`'s
  // criminal powers' names, roster order), the class defenseDisplay.js's row names; read by POWERS-10 at the site
  'src/domain/crimeSignal.js:91': 'the crime signal',
  // S-G1 V-7 (7) (2026-11-28): the voices' tension card reads a tension's faction names (ruling 3: never a member of a power the
  // tension names voices it), the shape HistoryTab's, plotHooks' and viewModel's rows hold; read by VOICES-ENGINE at the site;
  // re-keyed by identity 371 -> 373 (V-2's gate red, 20:08: the tension loop typed, `rec(tension)` above it); 373 -> 376
  // (V-8 (5): three lines of the file's head on a power's rename, above it); 376 -> 382 (V-9 (2): the seat card's governments); 382 -> 388 (V-9 (10): the seat's rows); 388 -> 392 (V-9 (10): the seat's people); 392 -> 400 (V-9 (13)-a: the band); 400 -> 403 (V-9 (13)-b); 403 -> 410 (V-9 (14): the vacant seat); 410 -> 419 (PEOPLE VOICES 1, e317abce37, JOIN CURES 4: nine lines above it, the line itself byte-identical); 419 -> 420 (RUMORS 1 unit 4, 8f7a798314, merge 21: one line above it; JOIN CURES 7, the chair's word, N-125)
  // THE CENSUS OF 2026-12-22 (after the governments' join): the rows of EventComposer, CascadePreviewPanel, plotHooks, dossierSearch,
  // viewModel and cardsOf above are re-keyed by identity, each the same read on another line. The new rows, each read at its site:
  // the powers under another name of the variable (a power structure before, after or handed in), a tension's names, and the ladder.
  'src/domain/rulingPower.js:520': 'the powers: the power structure the seat passed to',
  'src/domain/seat/changeOfRuler.js:160': 'the powers: the power structure the seat passed to',
  'src/domain/seat/changeOfRuler.js:225': 'the powers: the power structure before', 'src/domain/seat/changeOfRuler.js:228': 'the powers: the power structure as worked',
  // 2026-12-25: the rows of EventComposer, CascadePreviewPanel, plotHooks, viewModel, cardsOf and changeOfRuler's two above re-keyed by identity, each the
  // same read on another line; and seven sites the orders of 2026-12-24 and 2026-12-25 brought, each read: the powers handed in under another name of the
  // variable, or a list of powers handed in beside other facts
  'src/domain/seat/changeOfRuler.js:248': 'the powers: now = the power structure as worked', 'src/domain/seat/changeOfRuler.js:249': 'the powers: was = the power structure before',
  'src/domain/townEdit/choiceWeighed.js:31': 'the powers: seated = the power structure as weighed again',
  'src/domain/townEdit/crisisWeighed.js:37': 'the powers: powers = powerStructure', 'src/domain/townEdit/placeWords.js:105': 'the powers: powers = powerStructure',
  'src/domain/townEdit/wordsAnew.js:40': 'the powers: powers = powerStructure',
  'src/generators/history/tensionHasCause.js:15': 'the powers: the list handed in for what a tension rests on',
  'src/domain/seat/foldSeat.js:217': 'the powers: born = powerStructure', 'src/domain/seat/foldSeat.js:218': 'the powers: born = powerStructure',
  'src/domain/seat/foldSeat.js:236': 'the powers: born = powerStructure', 'src/domain/seat/foldSeat.js:290': 'the powers: born = powerStructure',
  'src/domain/seat/seatRead.js:110': 'the powers: held = the power structure handed in',
  'src/domain/worldPulse/applyWorldPulseFactionRoster.js:81': 'the powers: risen = the power structure after the first move',
  // 2026-12-26 (the joined copy): the rows of readerBattery, viewModel and cardsOf above follow their lines, each the same read of a tension's sides; and two
  // reads of the table of past events (98718fe972), whose row holds the sides of a tension of its kind
  'src/domain/display/tensionSidesHere.js:39': 'the table of past events: a tension\'s sides', 'src/domain/display/tensionSidesHere.js:40': 'the table of past events: a tension\'s sides',
  'src/domain/seat/readerFace.js:665': 'a tension', 'src/domain/seat/readerFace.js:666': 'a tension', 'src/domain/seat/readerFace.js:803': 'a tension',
  'src/domain/worldPulse/seatKeysFold.js:97': 'the ladder ledger', 'src/domain/worldPulse/seatKeysFold.js:103': 'the ladder ledger',
  // density plan / ladder rows that PEOPLE-1 retires with the roster (kept so the draft is exact at the base):
  'src/generators/density/applyDensityLaw.js:269': 'the density plan', 'src/generators/density/applyDensityLaw.js:375': 'a powerStructure copy',
  'src/generators/density/applyDensityLaw.js:476': 'the density plan',
});
/** `.members` is the grouping's only where the receiver is a grouping entry; these files were read and are. */
export const GROUPING_MEMBER_FILES = Object.freeze([
  'src/domain/coherence/hookTruthRecord.js', 'src/domain/edit/mergeConsequence.js', 'src/domain/factionRename.js',
  'src/generators/generationReceiptJudgments.js', 'src/generators/narrativeGenerator.js', 'src/generators/power/conflicts.js',
]);
const GROUPING_DOMINANT_FILES = Object.freeze(['src/components/settlementDetail/SettlementDetailEditNames.jsx', 'src/generators/crossSettlementConflicts.js', 'src/lib/instantWorld/factionDedup.js']);

/**
 * A refused FIELD read kept by a contract outside the car, keyed by file:line (or file), each with its reason —
 * reviewed by the landing (PEOPLE-LAND, 2026-11-07), never silent. Nothing generated feeds these on a v2 record.
 */
// FIX-EXPORT-KEYS (2026-11-07): the publicSafe.js rows (here and in OTHER_SHAPES) left with migration 206 — the
// public projection's allowlists and publicNpc no longer name the grouping or the two fields, so no exemption is owed.
export const FIELD_CONTRACTS = Object.freeze({
  'src/domain/customContent.js:393': 'a DM-authored custom-content library entity\'s legacy `controlledBy` fallback (not a generated card; no settlement migration covers that store)',
});

/**
 * ONE DECLARED CLASS, v1-migration-reads (the chair's ruling on MERGE-5AB's STOP, the same class the
 * observed-shape rung 31 admits): "the migration reads the five legacy fields once, by design, to move them".
 */
export const MIGRATION_FILES = Object.freeze({
  'src/domain/settlementMigrations.js': 'v1-migration-reads: the migration reads the five legacy fields once, by design, to move them',
});

const READ_KINDS = new Set(['read', 'destructure', 'string', 'path-string', 'call', 'import']);

/**
 * The violations in one file's source. Pure: the walker and the positive control both call it.
 * @param {string} file repo-relative path @param {string} source
 * @returns {{ parsed: boolean, violations: Array<{file: string, line: number, name: string, kind: string, receiver?: string}> }}
 */
export function violationsIn(file, source) {
  const r = sitesIn(source);
  if (!r.parsed) return { parsed: false, violations: [] };
  const exempt = (s) => OTHER_SHAPES[`${file}:${s.line}`] || OTHER_SHAPES[file];
  const violations = [];
  for (const s of r.sites) {
    if (!READ_KINDS.has(s.kind)) continue;
    let bad = false;
    if (REFUSED_FIELDS.includes(s.name)) bad = s.kind !== 'call' && s.kind !== 'import' && !(FIELD_CONTRACTS[`${file}:${s.line}`] || FIELD_CONTRACTS[file]);
    else if (REFUSED_HELPERS.includes(s.name)) bad = s.kind === 'call';
    else if (s.name === 'factions') bad = s.kind !== 'string' && !POWERS_RECEIVER.test(s.receiver || '') && !exempt(s);
    else if (s.name === 'members') bad = GROUPING_MEMBER_FILES.includes(file) && s.kind === 'read';
    else if (s.name === 'dominantCategory') bad = GROUPING_DOMINANT_FILES.includes(file) && s.kind === 'read';
    if (bad) violations.push({ file, line: s.line, name: s.name, kind: s.kind, receiver: s.receiver });
  }
  return { parsed: true, violations };
}

/** Walk `src/` minus the FPZ list. @returns {{ violations: object[], unparsed: string[], scanned: number, fpz: number }} */
export function walk(root, fpzListPath) {
  const fpz = new Set(JSON.parse(readFileSync(fpzListPath, 'utf8')).files.map((f) => f.file));
  const files = filesUnder(root, 'src');
  const violations = []; const unparsed = [];
  for (const f of files) {
    if (fpz.has(f) || MIGRATION_FILES[f]) continue;
    const r = violationsIn(f, readFileSync(join(root, f), 'utf8'));
    if (!r.parsed) unparsed.push(f);
    violations.push(...r.violations);
  }
  return { violations, unparsed, scanned: files.length, fpz: fpz.size };
}
