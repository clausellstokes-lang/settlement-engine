/**
 * tests/architecture/powerKindNameReads.test.js — POINT 124b, unit K3 (the chair's ruling K3-2, A4): A POWER's KIND IS
 * NOT READ OFF ITS NAME OUTSIDE THE ONE LEAF, unless the read is listed here with its reason.
 *
 * THE CLASS. The engine read what KIND of power a place has off the power's NAME, so the DM's rename re-classed the place.
 * K3 stores the kind at the DM's first rename (`src/domain/facts/powerKind.js`) and the classifiers read it where they read
 * the name. A classifier added later that reads a power's `.faction` or `.name` by a regex or a name table would re-class
 * every renamed town again. THIS WALKER source-scans `src/` (code only: comments and string contents blanked by
 * `tests/helpers/codeOnlySource.js`) for every line that reads a power's name by a regex (`.test(`, `.exec(`, `.match(`,
 * `.search(`, `.startsWith(`, `.endsWith(`) or a name table (`.has(`, `.includes(`), or AS A WHOLE-MATCH KEY of a name-keyed
 * table (the chair's ruling K3-3 (c): `.get(<name>)`, an index `table[<name>]`, or a whole-match key reader of the seat
 * table: `formKindOf(`, `officeKeysOfForm(`, `seatRowOf(`, `bareForm(`, and the catalogue's `catalogIdForName(`), the name spelled as `.faction`,
 * `nameOf(`, `factionName(`, `nameOfRow(`, `factionLabel(` or `<faction|power|governing|gov|seat|rival|holder>.name`.
 * Every file with such a line is listed in EXEMPT with its count and its reason, or the walker reds; a count that grows
 * reds; a row whose file no longer reads reds (the list shrinks with the code).
 *
 * THE REASONS:
 *   - identity: the read asks WHICH power (a set of names, the roster's own join, a veil's hidden set, a dedupe), not what
 *     kind: a rename moves the name on both sides of the join, as the cascade writes it;
 *   - generation: a generator's draw reads the name it drew itself, at birth, before any DM rename (PLAUSIBLE, by the file's
 *     place; not traced function by function);
 *   - not a power: the read is of a house's or a person's name;
 *   - classifier, NAMED: a read of a power's KIND off its name that K3-2's ruling did not route (it routed the ruler kind,
 *     the ruling body, the families, the crisis face and the archetype's name fallback). Each is reached only where the
 *     category does not decide (PLAUSIBLE, by reading), and a DM's rename can still move it. They are NAMED for the chair.
 * ITS SCOPE, NAMED: a line-level scan. A name read into a variable on one line and tested on another, or a `.name` of a
 * receiver spelled otherwise (`f.name`, `p.name`: a person as often as a power), is not seen. So `officesOf`'s read as K3
 * found it (`const form = nameOf(g)`, then `formKindOf(form)` on the next line) was NOT seen, and would not be today; its
 * read since K3-3 (`officeKeysOfForm(nameOf(live))`, one line) is, and so is the same read planted in any other file.
 */
import { describe, expect, test } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { codeOnly } from '../helpers/codeOnlySource.js';

const ROOT = resolve(__dirname, '../..');
const LEAF = 'src/domain/facts/powerKind.js';

const IDENTITY = 'identity — which power, not what kind: a set or join of names the rename moves on both sides';
const GENERATION = 'generation — the generator reads the name it drew, at birth (PLAUSIBLE, by the file\'s place)';
const NOT_A_POWER = 'not a power — the name read is a house\'s';
/** @param {string} what */
const ROUTED = 'routed (K3-3) — the governing row\'s stored office keys answer first; the name only where none is stored';
/** @param {string} what */
const ROUTED4 = (what) => `routed (K3-2 (4), the chair's ruling of 01:13 UTC on 2026-11-29) — ${what}: the stored verdict answers first (facts/powerKind.js), the name only where none is stored`;
/** @param {string} what */
const NAMED = (what) => `classifier, NAMED — ${what}: a kind read off the name that K3-2 did not route; reached after the category (PLAUSIBLE)`;
/** @param {string} what */
const ROUTED_K3 = (what) => `routed (K3, A4) — ${what}: the governing row's stored verdict answers first (facts/powerKind.js), the label only where none is stored`;
/** @param {string} what */
const ROUTED_R1 = (what) => `routed (R1, the chair's keys of 19:33 UTC on 2026-11-29) — ${what}: each power's stored verdict answers first, its name only where none is stored`;
/** @param {string} what */
const ASKED = (what) => `classifier, PUT TO THE CHAIR (R2, 20:14 UTC on 2026-11-29) — ${what}: no key of the schema answers it`;

/** @type {Readonly<Record<string, { count: number, reason: string }>>} */
const EXEMPT = Object.freeze({
  'src/components/account/AccountMessagesSection.jsx': { count: 1, reason: 'not a power: the name of a screen of Messages in the browser\'s own entry (74), folder and conversation, since Back goes back one screen (330ed5677f with MESSAGES 2)' },
  // LISTED 2026-12-25: eight files the scan found unlisted, each line read. None reads a kind off a power's name.
  'src/components/townPages/AddingNames.jsx': { count: 1, reason: 'not a power: `nameOf` here draws one name to press on an adding page (58), and the set asked is the page\'s own keys' },
  'src/domain/display/whoRunsShown.js': { count: 1, reason: 'not a power: a house that fronts for the criminals, left out by its id and put in the order of names (82)' },
  'src/domain/townEdit/choiceWeighed.js': { count: 1, reason: `${IDENTITY} (a row dealt again joined to its own row by name, 33)` },
  'src/domain/townEdit/houseKept.js': { count: 1, reason: `${IDENTITY} (a maker's rename: each former name to the name it goes by now, 342)` },
  'src/domain/townEdit/houseWorking.js': { count: 2, reason: `${IDENTITY} (what a maker wrote on a power's row laid back on the power of that name, 484 and 486)` },
  'src/domain/townEdit/makersNames.js': { count: 3, reason: `${IDENTITY} (the renamed powers that left the list, kept by the name the forge gave them, 80, 81, 83)` },
  'src/domain/facts/stabilityUnderLegitimacy.js': { count: 1, reason: `${IDENTITY} (a tie between the ruler and an armed power found by both names; which power is armed is its stored category's to say, 35)` },
  'src/lib/balanceCodes.js': { count: 1, reason: 'the kind is handed in: derivePowerStrata\'s archetype with the row beside it; the name goes to kindOnPageOf as the page itself hands it (78)' },
  'src/domain/crimeSignal.js': { count: 1, reason: `${ROUTED4('a criminal seat named a thieves\' guild (/thie|criminal guild/): dmKind.thievesGuild, owner-only (K3-2 (6))')}` },
  'src/data/governmentGrid.js': { count: 2, reason: 'not a power: the grid\'s own rows: a box and a crisis\'s government told by the name the table itself gives them (521, 563), never a name a record holds' },
  'src/domain/crisis/crisisCast.js': { count: 3, reason: `a power a crisis raised, by its born name (R123, 2026-12-22); ${ROUTED4('an occupation by name, after its archetype (534): kind.occupier')}; ${IDENTITY} (699)` },
  'src/domain/display/defenseDisplay.js': { count: 1, reason: IDENTITY },
  'src/domain/display/governanceAccount.js': { count: 1, reason: IDENTITY },
  'src/domain/display/stateProse/magicFlagTruth.js': { count: 1, reason: `${IDENTITY} (a backer's category, looked up by its name: the K3-3 key form)` },
  // LISTED BY FIX 1 (2026-12-21; AB-6 point 8 of the record, red on join 27): six files the scan found unlisted, each line read
  // and each a join keyed by a power's name (which power), none a kind read off it.
  'src/domain/display/unseenCaptureIds.js': { count: 1, reason: `${IDENTITY} (the hidden set's ids: a capture names the power it rides on, 81)` },
  'src/domain/display/regenerationShown.js': { count: 1, reason: 'not a power: the label of an entry of the regeneration\'s list (30): the test is of the entry\'s type, and the name is printed' },
  'src/domain/editKit/ready/powerTie.js': { count: 1, reason: `${IDENTITY} (whether a tie's pair is the seat and its holder, by both names, 66)` },
  'src/domain/townEdit/addPerson.js': { count: 4, reason: `${IDENTITY} (a new person's ties kept to the powers the town holds and the veiled set, by name: 268, 269, 434, 435)` },
  'src/domain/townEdit/crownHeir.js': { count: 1, reason: 'not a power: the government\'s name against the two forms of its own box (77): is it still the grid\'s, or a maker\'s own, which is never touched' },
  'src/domain/townEdit/rulerChoose.js': { count: 1, reason: `${IDENTITY} (each power's old standing word looked up by its name, for the clergy's lines, 107)` },
  'src/domain/townEdit/townWeight.js': { count: 1, reason: `${IDENTITY} (each power's raw weight looked up by its name, 205)` },
  'src/domain/townEdit/weightSeam.js': { count: 2, reason: `${IDENTITY} (the worked power and the kept share joined to their rows by name, 52 and 89)` },
  'src/generators/economy/incomeShares.js': { count: 2, reason: `${IDENTITY} (the open powers' set and the income sums keyed by name, 147 and 148)` },
  'src/generators/factionCorrelation.js': { count: 1, reason: `${GENERATION} (the Occupiers, 74)` },
  'src/generators/weightPass.js': { count: 1, reason: `${IDENTITY} (the kept share joined to its row by name, 71)` },
  'src/domain/townEdit/backsFeed.js': { count: 7, reason: `${IDENTITY} (the feed's join of the roster's rows to the powers the page lists and to the two sums, by name; TOWN SECOND 5)` },
  'src/domain/dossier/powerStrata.js': { count: 2, reason: `${ROUTED4('an occupation by name, after its archetype: kind.occupier')}; routed (R6, the chair's ruling of 20:40 UTC on 2026-11-29) — a vacant seat's claimants (CLAIMANT_NAMED): kind.claimant` },
  'src/domain/dossier/powerSupport.js': { count: 9, reason: `${ROUTED4('a craft power by /craft|artisan/ (152): kind.craftPower')}; ${IDENTITY} (310, 313; the backing tallies keyed by name, 507 and 557, the K3-3 key form; the town's own tie to a power it keeps hidden, kept beside a maker's list by the hidden rows' folded names, TOWN SECOND 4; and beside a maker's push, TOWN SECOND 5; 7 -> 8 at 81215189b0, R126: which row leads a kind, its kind joined by its name, 225; 8 -> 9 on 2026-12-25: a power that a crisis raised, by its exact born name)` },
  'src/domain/events/batch.js': { count: 3, reason: `${IDENTITY} (the event namespace)` },
  'src/domain/factionArchetypes.js': { count: 1, reason: 'routed (K3, A4): the archetype\'s name fallback (134): the category, then the stored kind answer first; the plain holders (Elders, Officials, The Occupiers) by their exact names only where neither is stored (GOVERNMENT 5)' },
  'src/domain/institutions/backingBase.js': { count: 2, reason: 'routed (GOVERNMENT 5): not a name: the seat\'s way, crown, steward or assembly (70, 71), the crisis\'s own first; the scan takes the word government, on the line that reads the way, for a name' },
  // K8-17 (the chair's ruling of 12:19 UTC on 2026-11-30): NOT identity, as this row once said (NO_FACE is a constant table, not names
  // the rename moves on both sides): a READER of a kind off a name, routed for the debt crisis; the other NO_FACE kinds keep the name
  'src/domain/facts/crisisBody.js': { count: 1, reason: 'routed (K8-17) — the debt crisis\'s own power: kind.dmCreditor answers first (49); the other crisis powers with no face row by name (NO_FACE: no stored key; asked at birth only, the voices ask debt and religious_conversion, the latter by the face row: kind.dmFace)' },
  'src/domain/facts/officeForms.js': { count: 1, reason: ROUTED },
  'src/domain/facts/rulerKind.js': { count: 1, reason: ROUTED_K3('the ruler kind (rulerKindOfLabel): kind.ruler') },
  'src/domain/facts/rulingBody.js': { count: 2, reason: `${ROUTED_K3('the ruling body (ruledByBodyOfLabel, 49): kind.body')}; a presence check (46): a blank label names no government, no word is read` },
  'src/domain/facts/tradeAtWork.js': { count: 1, reason: NOT_A_POWER },
  'src/domain/people/allegiance.js': { count: 1, reason: 'EXEMPT by measure (K3-2 (4), K3c8-MEASURE.md) — a criminal power by /thie/, after its category: with every power of 900 + 900 towns renamed it fires on 36 | 128 powers and moves on 0 | 0 (the category decides)' },
  'src/domain/people/stressPowerFaces.js': { count: 1, reason: 'routed (K3-2 (7)) — the crisis face: kind.dmFace answers first (44); faceRowsOfName is the name rule itself, the writer\'s input and the fallback for a power that holds no kind. 2 -> 1 on 2026-12-21: its roster read now asks by the born name (`bornNameOf`, the base powers\' simpler names), a shape this scan does not count; the read itself stands' },
  'src/domain/roles/roleClass.js': { count: 1, reason: IDENTITY },
  'src/domain/seat/seatCircumstances.js': { count: 1, reason: ROUTED4('an outside creditor by /creditor/: kind.creditor') },
  'src/domain/rulingPower.js': { count: 2, reason: `routed (R5, the chair's ruling of 20:35 UTC on 2026-11-29) — the coup keeps the seat's form (keepsForm hands the incumbent's name to pairLicense): the incumbent's stored kind.form.pairs answer first; ${IDENTITY} (522: each power's old standing word looked up by its name, for the clergy's lines)` },
  'src/domain/seat/blocRows.js': { count: 2, reason: 'the blocs\' own table (the governments, ONE 13): a birth writes the power a bloc leans on as `of`; its name is read, by the exact name, only at that birth and for a row of a place born before, which carries no `of`; routed (72): of the category economy the stored kind.craftPower parts the Artisans from the Merchants, the name only where none is stored' },
  // LISTED 2026-12-25 (SLIPS POWER), each line read
  'src/domain/seat/seatState.js': { count: 1, reason: `${IDENTITY} (the ruler's own ties, found by the ruler's name in the pair, 61)` },
  'src/domain/display/stateProse/crimeLineDisqualifiers.js': { count: 1, reason: 'the Elders, by the exact name of the plain holder: they decide without pay, and the Officials, of the same kind, do not (round 1)' },
  'src/domain/seat/tieGround.js': { count: 1, reason: `${IDENTITY} (the crime of a tie, its row found by the name in the pair; that it is the crime is its stored category's to say)` },
  'src/domain/seat/ownLineHolds.js': { count: 1, reason: `${IDENTITY} (a power's own line that tells of the merchants asks whether the power of that name stands here, 112)` },
  'src/domain/seat/holderOfSeat.js': { count: 3, reason: 'routed (R2, the chair\'s rulings of 20:17 and 20:35 UTC on 2026-11-29) — the seat\'s FORM: the governing row\'s stored kind.form answers the office kind (row: formKindOf), R5 (family: the appointed family, APPOINTED_SEAT_FORMS) and the crown (family, crown: isCrownedForm) first; the name only where none is stored' },
  'src/domain/seat/foldSeat.js': { count: 2, reason: 'the fold of a place born before (the governments, ONE 14): its government stood as a row and is told by its name, which is all such a record holds: the occupier\'s authority by the closed list of old names, or by its stored kind (100); the crisis\'s own row by the names of the crisis governments, with the crisis\'s type (258)' },
  'src/domain/seat/houseThatFits.js': { count: 1, reason: 'not a power: a house asked by its size and by whether it fits; the standing government is handed on whole beside it (`...government`, 63) and no name of it is read (S16, 2026-12-23)' },
  'src/domain/seat/governmentRecord.js': { count: 1, reason: `${IDENTITY} (each power's figure and word as born, kept by its name, 296)` },
  // LISTED BY RUN 8 (2026-12-23): the reads 81215189b0 brought (R126, R128 to R132), each line read, each a join by a power's own name
  'src/domain/seat/majorPowers.js': { count: 1, reason: `${IDENTITY} (what stands behind a power added to its kind's sum: the kind is the roster row's own, looked up by the row's name, 114)` },
  'src/domain/townEdit/pushedPowers.js': { count: 3, reason: `${IDENTITY} (the powers the list lacks and those a maker's push names, joined by their folded names: 33, 50, 88)` },
  'src/generators/power/crisisBonds.js': { count: 1, reason: `${IDENTITY} (the backing sums keyed by the power's name, 22)` },
  'src/domain/seat/seatTable.js': { count: 1, reason: ROUTED4('a craft power by /craft|artisan/: kind.craftPower') },
  'src/domain/spatial/cultureDistance.js': { count: 1, reason: 'identity ACROSS TWO RECORDS (K8-17\'s re-read) — two towns under one governing name (184): a rename moves ONE side, so a DM\'s rename in one town parts them; no kind is read: a limit for the ids point' },
  'src/domain/summary/settlementQuickGuide.js': { count: 1, reason: ROUTED_R1('the guide\'s guild and estate clauses (powersNamed): kind.commerceGuild, kind.estate') },
  // the merge of the voices (126b, fce944924; RENAME-BUILD 4): the power card's BODY tests the stress face row's leaderless text, the
  // row found by stressPowerRowOf, which answers a renamed power by its stored kind.dmFace first (K3-2 (7)); 1,800 births, every power
  // renamed: 6,678 power cards, 0 change their body (14 are not a body)
  'src/domain/voices/cardsOf.js': { count: 2, reason: 'routed (K3-2 (7)) — a power card\'s body by its stress face row\'s leaderless text (360): stressPowerRowOf reads kind.dmFace first; and the card\'s kind (355): factionArchetype is handed the row, whose category and stored kind answer first' },
  'src/domain/worldPulse/thievesGuild.js': { count: 1, reason: ROUTED4('a criminal power by CRIMINAL_NAME_RE (the world pulse): dmKind.guild, owner-only (K3-2 (5))') },
  'src/domain/worldPulse/migrationKernel.js': { count: 1, reason: 'routed: a neighbour\'s ruling kind (171): factionArchetype is handed the governing row, whose category and stored kind answer first; the bare governing name only where the record holds no governing row' },
  'src/generators/density/applyDensityLaw.js': { count: 2, reason: GENERATION },
  'src/generators/economy/criminalCapture.js': { count: 1, reason: `${IDENTITY} (a house's backing counted where the power it goes to is one of the criminal powers, by name, 58)` },
  'src/generators/factionDynamics.js': { count: 5, reason: `${GENERATION}; the relationship of the seat and its holder found by both names (600, which powers); 4 -> 5 on 2026-12-25: whether a tie of the birth is one of the landed power's, by its name` },
  'src/generators/historyGenerator.js': { count: 2, reason: GENERATION },
  'src/generators/legacyGenerator.js': { count: 1, reason: GENERATION },
  'src/generators/narrativeGenerator.js': { count: 1, reason: GENERATION },
  'src/generators/npcGenerator.js': { count: 3, reason: `${GENERATION}; the assignment tallies keyed by name (922, 955, the K3-3 key form)` },
  'src/generators/people/castPowers.js': { count: 2, reason: `${GENERATION}; the roster's members joined by name (291, the K3-3 key form)` },
  'src/generators/people/representatives.js': { count: 3, reason: 'routed (R2, the chair\'s ruling (4) of 20:17 UTC on 2026-11-29: the regen) — the dual hat\'s appointed seat: the record\'s seat answers first (the governments, ONE 7), then the governing row\'s stored kind.form.family, and APPOINTED_GOVERNMENTS over the name only where neither is stored; the noble\'s and the lord\'s names at birth (522, 523): the seat\'s kind answers where the record names one, the name only in a place born before' },
  'src/generators/power/claimStanding.js': { count: 1, reason: GENERATION },
  // R1 CRISIS (2026-12-25): the second read; a power of the crafts named anew loses the matters of the workshops, and is given no other for it
  'src/generators/power/conflictIssues.js': { count: 2, reason: `${GENERATION}; ${NAMED('the power of the workshops, by its born name, after its category (economy)')}` },
  'src/domain/dossier/plotHooks.js': { count: 1, reason: `${IDENTITY}: the power a famine raised, by the name it was born with (R1 CRISIS, 2026-12-25)` },
  'src/generators/power/conflicts.js': { count: 1, reason: GENERATION },
  'src/generators/power/factionStanding.js': { count: 5, reason: GENERATION },
  'src/generators/power/governanceNarrative.js': { count: 3, reason: GENERATION },
  'src/generators/power/rulerKin.js': { count: 4, reason: `${GENERATION}; 3 -> 4 at 81215189b0 (R126): a row that something here supports stays, by its name in the supported set (101)` },
  'src/generators/power/seatedRoster.js': { count: 12, reason: `${GENERATION} (the crisis councils, Arcane, the grid's powers and the Occupation Authority, by the names the roster step has just written: 126, 151 to 153, 157, 165, 166; 4 -> 10 at 81215189b0, R128: what a crisis moves is laid by each grid power's kind, its row found by the same names, 101, 103, 109; 10 -> 12 at 63a3c7d1b, a power's figure follows the houses behind it: each grid power's own figure laid by the same table, 171 and 210)` },
  'src/generators/power/stressFactions.js': { count: 24, reason: GENERATION },
});

/**
 * R2 (the chair, 19:31 UTC on 2026-11-29, on READER 124b's stopper: an equality and a called helper the K3 walker could not
 * see): THE NAME is widened to the government label (`.government`, `.governingName`: it is the governing power's name at
 * birth and the rename rewrites it) and to `f.name` (the roster loops' spelling), and three FORMS more are seen:
 *   - F2 EQUALITY: a name compared (`===`, `!==`, `==`, `!=`) with a string literal, not a typeof check; or any `<x>.name`
 *     compared with a literal of two Title-case words (a power's name, a seat's form: `e.name === 'Occupation Authority'`);
 *   - F3 A CALLED WORD HELPER: a call, with a name as its argument, of a helper (defined in the file, or imported by name from
 *     the file that exports it) whose own body tests its first parameter against WORDS: a regex literal, a CONSTANT table, a
 *     regex loop variable (`re`), or a non-empty literal (`namesGuild(f?.faction)`);
 *   - F4 A BOUND NAME: a variable bound to a name (`const form = nameOf(governing)`), tested against words within 60 lines
 *     (the same shapes, or a whole-match key reader of the seat table, or a word helper of the file).
 * Its scope stays a source scan: a name passed through more than one variable, or a word test in a helper of another
 * module not imported by name, is not seen. The sweep (`rename/build/R2-SWEEP.md`) lists the readers it found by reading.
 */
const NAME = String.raw`(?:\.faction\b|\.government\b|\.governingName\b|\bnameOf\(|\bfactionName\(|\bnameOfRow\(|\bfactionLabel\(|\b(?:f|faction|power|governing|gov|seat|rival|holder)\??\.name\b)`;
/** @param {string} n @returns {RegExp[]} the K3 shapes over a name pattern */
const shapesOf = (n) => [
  new RegExp(String.raw`\.(?:test|exec|has|includes)\(\s*[^;]{0,80}?` + n),
  new RegExp(n + String.raw`[^;=]{0,40}?\)?\s*\.(?:match|search|startsWith|endsWith)\(`),
  // K3-3 (c): a name as a whole-match KEY of a name-keyed table
  new RegExp(String.raw`(?:\.get\(|\b(?:formKindOf|officeKeysOfForm|catalogIdForName|seatRowOf|bareForm)\()\s*(?:String\()?\s*[\w$]*` + n),
  new RegExp(String.raw`[\w$)\]]\[\s*(?:String\()?\s*[\w$]*` + n),
];
/** A line that reads a power's name by a regex or a name table (F1). */
const READS = Object.freeze(shapesOf(NAME));
/** F2: a name compared with a literal; `typeof` checks are not reads. */
const EQUALS = Object.freeze([new RegExp(NAME + String.raw`[\w$.?()\]]*\s*[!=]==?\s*['"\x60]`), new RegExp(String.raw`['"\x60]\s*[!=]==?\s*[\w$.?(]*` + NAME)]);
const TITLE = String.raw`'[A-Z][\w']*(?: (?:of |the )?[A-Z][\w']*)+'`;
/** F2, read on the RAW line (the literal's words are blanked in the code-only one). */
const EQUALS_TITLE = new RegExp(String.raw`\b[\w$\]]+\??\.name\s*[!=]==?\s*${TITLE}|${TITLE}\s*[!=]==?\s*[\w$]+\??\.name\b`);
/** @param {string} v @returns {RegExp[]} a variable tested against WORDS */
const wordTestsOf = (v) => [
  new RegExp(String.raw`(?:\/[gimsuy]*|\b[A-Z][A-Z0-9_]{2,}|\b(?:re|rx|regex|pattern))\.(?:test|exec|has|includes)\(\s*(?:String\()?\s*${v}\b`),
  new RegExp(String.raw`\b${v}\b\s*\)?\s*\.(?:match|search|startsWith|endsWith|includes)\(\s*(?:\/|['"]|[A-Z][A-Z0-9_]{2,})`),
  new RegExp(String.raw`(?<!typeof\s+(?:[\w$]+\.)*)\b${v}\s*[!=]==?\s*['"] |['"] [^'"]*['"]\s*[!=]==?\s*${v}\b`),
  new RegExp(String.raw`\b[A-Z][A-Z0-9_]{2,}\[\s*${v}\s*\]`),
];
const KEY_READERS = 'formKindOf|officeKeysOfForm|catalogIdForName|seatRowOf|bareForm|isCrownedForm|officeFamilyOfForm|faceRowsOfName';
const BOUND = new RegExp(String.raw`\b(?:const|let)\s+([\w$]+)\s*=\s*(?:String\(|text\(|str\(|clean\w*\()?\s*[\w$?.]*${NAME}`);

/**
 * F3's helpers in one source: name -> exported? Each a helper whose first parameter its own body tests against words.
 * @param {string} code a code-only source @returns {Map<string, boolean>}
 */
function wordHelpersIn(code) {
  /** @type {Map<string, boolean>} */
  const out = new Map();
  const L = code.split('\n');
  L.forEach((l, i) => {
    /** @type {string} */ let fn; /** @type {string} */ let p; let body = '';
    const arrow = /^\s*(?:export\s+)?(?:const|let)\s+([\w$]+)\s*=\s*\(?\s*([\w$]+)\s*(?:,[^)]*)?\)?\s*=>(.*)$/.exec(l);
    if (arrow) {
      [, fn, p, body] = arrow;
      for (let k = i; !/;\s*$/.test(L[k] ?? ';') && k < i + 8; k++) body += `\n${L[k + 1] ?? ''}`;
    } else {
      const decl = /^(\s*)(?:export\s+)?function\s+([\w$]+)\s*\(\s*([\w$]+)/.exec(l);
      if (!decl) return;
      fn = decl[2]; p = decl[3];
      const close = new RegExp(`^${decl[1]}\\}`);
      for (let k = i + 1; k < L.length && !close.test(L[k]); k++) body += `\n${L[k]}`;
    }
    if (p.length < 2 || !wordTestsOf(p).some((re) => re.test(body))) return;
    out.set(fn, /^\s*export\b/.test(l));
  });
  return out;
}

/**
 * F6's helpers in one source (READER 124b's R5, as it stood: `keepsForm(winner, fromGovernment)` hands the bound name on to
 * `pairLicense(kind, form)`): name -> the indexes of the parameters its own body hands to a whole-match key reader of the seat
 * table (KEY_READERS, or `pairLicense`'s form, its second argument).
 * @param {string} code a code-only source @returns {Map<string, number[]>}
 */
function formKeyedHelpersIn(code) {
  /** @type {Map<string, number[]>} */
  const out = new Map();
  const L = code.split('\n');
  L.forEach((l, i) => {
    const decl = /^(\s*)(?:export\s+)?function\s+([\w$]+)\s*\(([^)]*)\)/.exec(l);
    if (!decl) return;
    const params = decl[3].split(',').map((x) => x.trim().split(/\s*=/)[0]);
    const close = new RegExp(`^${decl[1]}\\}`);
    let body = '';
    for (let k = i + 1; k < L.length && !close.test(L[k]); k++) body += `\n${L[k]}`;
    const at = params.map((q, idx) => (/^[\w$]{2,}$/.test(q) && new RegExp(String.raw`\b(?:(?:${KEY_READERS})\(\s*${q}\b|pairLicense\((?:[^,()]|\([^()]*\))*,\s*${q}\b)`).test(body) ? idx : -1)).filter((idx) => idx >= 0);
    if (at.length) out.set(decl[2], at);
  });
  return out;
}
/** @param {string} l @param {string} fn @returns {string[]} the arguments of the first call of fn on the line, top level */
function argsOf(l, fn) {
  const m = new RegExp(String.raw`(?<![.\w$])${fn}\(`).exec(l);
  if (!m) return [];
  /** @type {string[]} */ const args = []; let depth = 0; let cur = '';
  for (const ch of l.slice(m.index + m[0].length)) {
    if (ch === '(' || ch === '[' || ch === '{') depth += 1;
    if (ch === ')' || ch === ']' || ch === '}') { if (depth === 0) break; depth -= 1; }
    if (ch === ',' && depth === 0) { args.push(cur.trim()); cur = ''; } else cur += ch;
  }
  args.push(cur.trim());
  return args;
}
/** F5 (READER 124b's R6, as it stood): a name mapped, then filtered by a word test of the mapped value, on one line. */
const MAPPED = new RegExp(String.raw`\.map\(\s*\(?\s*[\w$]+\s*\)?\s*=>[^;]*${NAME}[^;]*?\)\s*\.(?:filter|some|find|every)\(\s*\(?\s*([\w$]+)\s*\)?\s*=>`);

/**
 * The reads of one source (F1 to F6), as line numbers (1-based).
 * @param {string} source the raw source
 * @param {ReadonlySet<string>} [imported] names this source imports that are word helpers exported elsewhere
 * @returns {number[]}
 */
function readLinesIn(source, imported = new Set()) {
  const code = codeOnly(source);
  const L = code.split('\n'); const raw = source.split('\n');
  const helpers = [...wordHelpersIn(code).keys(), ...imported].filter((n) => /^[\w$]+$/.test(n));
  const called = helpers.length ? new RegExp(String.raw`(?<![.\w$])(?:${helpers.join('|')})\(\s*(?:String\()?\s*[^;,)]{0,40}?` + NAME) : null;
  const keyed = (v) => new RegExp(String.raw`\b(?:${[KEY_READERS, ...helpers].join('|')})\(\s*(?:String\()?\s*${v}\b`);
  const formKeyed = formKeyedHelpersIn(code);
  /** @type {Array<[number, string]>} */
  const bound = [];
  L.forEach((l, i) => { const m = BOUND.exec(l); if (m) bound.push([i, m[1]]); });
  /** @type {number[]} */
  const lines = [];
  L.forEach((l, i) => {
    if (/\bfunction\s+[\w$]+\s*\(/.test(l)) return;
    const f1 = READS.some((re) => re.test(l));
    const f2 = EQUALS.some((re) => { const m = re.exec(l); return !!m && !/typeof\s*[^=&|]*$/.test(l.slice(0, m.index + m[0].length).replace(/[!=]==?\s*['"`][^]*$/, '')); })
      || (EQUALS_TITLE.test(raw[i] ?? '') && !/typeof/.test(l));
    const f3 = !!called && called.test(l);
    const f4 = bound.some(([at, v]) => i > at && i <= at + 60 && (wordTestsOf(v).some((re) => re.test(l)) || keyed(v).test(l)
      || new RegExp(String.raw`\bpairLicense\((?:[^,()]|\([^()]*\))*,\s*${v}\b`).test(l)));
    const mapped = MAPPED.exec(l);
    const f5 = !!mapped && wordTestsOf(mapped[1]).some((re) => re.test(l.slice(mapped.index + mapped[0].length)));
    const f6 = [...formKeyed].some(([fn, at]) => {
      const args = argsOf(l, fn);
      return at.some((idx) => typeof args[idx] === 'string' && (new RegExp(NAME).test(args[idx])
        || bound.some(([b, v]) => i > b && i <= b + 60 && new RegExp(String.raw`^${v}$`).test(args[idx]))));
    });
    if (f1 || f2 || f3 || f4 || f5 || f6) lines.push(i + 1);
  });
  return lines;
}
/** @param {string} source @param {ReadonlySet<string>} [imported] @returns {number} */
const readsIn = (source, imported) => readLinesIn(source, imported).length;

/** @returns {Record<string, number>} */
function scan() {
  /** @type {string[]} */
  const files = [];
  /** @param {string} dir */
  const walk = (dir) => {
    for (const entry of readdirSync(dir)) {
      const path = join(dir, entry);
      if (statSync(path).isDirectory()) walk(path);
      else if (/\.(?:js|jsx|mjs)$/.test(entry)) files.push(path);
    }
  };
  walk(join(ROOT, 'src'));
  const sources = new Map(files.map((abs) => [abs, readFileSync(abs, 'utf8')]));
  /** the word helpers some module exports (F3 across an import by name) */
  const exported = new Set();
  for (const source of sources.values()) for (const [fn, isExported] of wordHelpersIn(codeOnly(source))) if (isExported) exported.add(fn);
  /** @type {Record<string, number>} */
  const found = {};
  for (const [abs, source] of sources) {
    const rel = relative(ROOT, abs).split(/[\\/]/).join('/');
    if (rel === LEAF) continue;
    const imported = new Set();
    for (const m of source.matchAll(/import\s*\{([^}]*)\}/g)) {
      for (const id of m[1].split(',')) { const [from, as] = id.trim().split(/\s+as\s+/); if (from && exported.has(from)) imported.add(as || from); }
    }
    const n = readsIn(source, imported);
    if (n) found[rel] = n;
  }
  return found;
}

describe('a power\'s kind is read off its name only in the leaf, or where listed with its reason (POINT 124b K3, A4)', () => {
  const found = scan();

  test('every file that reads a power\'s name by a regex or a name table is listed, at its count', () => {
    const unlisted = Object.keys(found).filter((f) => !EXEMPT[f]).map((f) => `${f}: ${found[f]} read(s), not listed`);
    const grown = Object.keys(found).filter((f) => EXEMPT[f] && found[f] > EXEMPT[f].count).map((f) => `${f}: ${found[f]} > ${EXEMPT[f].count}`);
    expect([...unlisted, ...grown]).toEqual([]);
  });

  test('the list shrinks with the code: no row outlives its reads, none counts more than the file holds', () => {
    const stale = Object.keys(EXEMPT).filter((f) => (found[f] ?? 0) !== EXEMPT[f].count).map((f) => `${f}: listed ${EXEMPT[f].count}, found ${found[f] ?? 0}`);
    expect(stale).toEqual([]);
    for (const [file, row] of Object.entries(EXEMPT)) expect(row.reason.length, file).toBeGreaterThan(10);
  });

  test('the scan can fail: a classifier off a power\'s name is seen; the same words in a comment or a string are not', () => {
    // anchored: the scan finds the listed reads (not vacuous)
    expect(Object.keys(found).length).toBeGreaterThan(10);
    expect(readsIn('const merchant = /merchant|guild/i.test(String(f.faction || \'\'));')).toBe(1);
    expect(readsIn('if (CRAFT_NAMES.has(nameOf(power))) return A.CRAFT;')).toBe(1);
    expect(readsIn('const hit = governing.name.match(/elder/i);')).toBe(1);
    // K3-3 (c): the whole-match key form: officesOf's read planted in another file, a table indexed by a name, a Map keyed by
    // one; an array that merely holds a name is not a key read
    expect(readsIn('const held = officeKeysOfForm(nameOf(g));')).toBe(1);
    expect(readsIn('const kind = formKindOf(nameOf(governing));')).toBe(1);
    expect(readsIn('const row = SEAT_FORMS[nameOf(g)];')).toBe(1);
    expect(readsIn('const kind = KIND_BY_NAME.get(g.faction);')).toBe(1);
    expect(readsIn('const names = [nameOf(a), nameOf(b)];')).toBe(0);
    expect(readsIn('// /merchant/i.test(f.faction)\nconst s = "/merchant/i.test(f.faction)";')).toBe(0);
    // R2: the three forms READER 124b's stopper found unseen (each as it stood at 912d98302)
    expect(readsIn("const lineOf = (e) => (e.tie === 'competitive' && e.name === 'Occupation Authority' ? 'tense' : e.tie);")).toBe(1);
    expect(readsIn("const namesGuild = (name) => typeof name === 'string' && GUILD_RE.test(name);\nreturn factions.some((f) => namesGuild(f?.faction));")).toBe(1);
    expect(readsIn('return list.filter((f) => !!f.name && re.test(f.name));')).toBe(1);
    expect(readsIn("if (nameOf(governing) === 'Household Council') return 'caretaker';")).toBe(1);
    expect(readsIn("const label = String(s?.powerStructure?.government || '');\nif (LAWFUL_PATTERN.test(label)) score += 8;")).toBe(1);
    expect(readsIn('const form = nameOf(governing);\nconst kind = formKindOf(form);')).toBe(1);
    // an imported word helper is seen only when this source imports it by name
    expect(readsIn('const kind = rulerKindOfLabel(ps.government);', new Set(['rulerKindOfLabel']))).toBe(1);
    expect(readsIn('const kind = rulerKindOfLabel(ps.government);')).toBe(0);
    // R5 and R6 as they stood: a bound name handed to a helper that keys the seat table; a mapped name filtered by a regex
    expect(readsIn('function keepsForm(winner, form) {\n  const { pair } = pairLicense(contestKindOf(winner), form);\n}\nconst fromGovernment = nameOf(governing);\nconst kept = law && keepsForm(winner, fromGovernment);')).toBe(1);
    expect(readsIn('const claimants = vacant ? factions.map((f) => nameOf(f)).filter((n) => /claimant/i.test(n)) : [];')).toBe(1);
    // not reads: a typeof check, an empty-string guard, an identity join between two names
    expect(readsIn("if (typeof f.faction === 'string') out.push(f);")).toBe(0);
    expect(readsIn("const g = factions.find((f) => nameOf(f) === target);")).toBe(0);
    // the leaf itself holds the families' name rule and is not scanned
    expect(found[LEAF]).toBeUndefined();
  });
});
