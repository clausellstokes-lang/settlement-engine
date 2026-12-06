# JOIN-DEBTS — state (a builder of the sixteenth chair; branch `lane/join-debts-2026-12-06`)

Cut from the fourth join `lane/fourth-join-2026-12-06` at 4fcae2b914 (the tip named at seating; my checkout stood on it).
CONFIRMED = executed in this seat; PLAUSIBLE otherwise. Hours from `date -u`. Gates through `sh scripts/gate-tail.sh`.
Scratch: archives and worktrees outside the repository; the scan-dump tool (`osr-dump.mjs`, the walker's own five-stage
chain + `compare` + the erasure classifier, run on any tree) lives only in scratch.

> **SUPERSEDED IN PART (2026-12-06, the chair's ruling on 00b38d455f, received 10:16Z):** units 1 and the ruin pin ACCEPTED;
> the observed-shape re-freeze below is WITHDRAWN (no re-freeze: it would delete and lower rows whose reads still stand).
> The cure is in code, built in UNIT 4 at the end of this file; the three observed-shape arms are GREEN with the register
> byte-identical. Units 1-3 are kept as written, as the record of the measurement.

## UNIT 1 — THE TRIAGE (CONFIRMED)
Red first, at 4fcae2b914 (08:38:33Z to 08:40:40Z), the two files alone: 4 red by name — observedShapeReaders SHRINK-ONLY
(`{violations: 0, stale: 4}`), THE ERASURE GUARD (`realmEntityWeb.js / faction on raw — INSTRUMENT EROSION`), A1/A7
(reads 2193 against 2197, identities 1551 against 1552); ruinFilterRoster "the scan reads CODE ..." (120 against 119).

ONE CAUSE for all three observed-shape reds, CONFIRMED by a plant: `src/domain/display/playersFeedAtRest.js ::
playersFeedAtRest` calls `realmEntityWeb.js :: realmFactionPulseId(…, row, index)` with a `powerStructure.factions` row
(442ca2d89c). The helper's parameter, until then reached only from `buildRealmEntityWeb` with an index entry's `raw`, now
binds to two shapes, and the detector's one-shape guard (`objects.length === 1`) drops every read inside it. In a scratch
archive of 4fcae2b914 with ONLY that call replaced by an inline string, the scan reads stale 0, erosion 0, violations 0,
triple 2197/1552/446 = the register exactly (08:42Z to 08:43Z). The file `realmEntityWeb.js` is unchanged
since 75218bb45; no read was repaired.

| # | site | read before -> now (the detector's row) | commit | class (the guard's own text) | the door the file names |
|---|---|---|---|---|---|
| L1 | `src/domain/dossier/realmEntityWeb.js :: realmFactionPulseId` (`faction?.faction`) | `faction on raw` 1 -> GONE; the read still written | 442ca2d89c (the new caller) | INSTRUMENT EROSION; NOT class (a) (`faction on raw` is not among the 20 `CLASS_A_PROTECTED_IDENTITIES`): no STOP | triage at the site (this row), then the governed `--write` (it deletes the row). Held for the owner (below) |
| L2 | same function (`faction?.id`) | `id on raw` 2 -> 1 (the npc helper's read stays) | 442ca2d89c | stale (lowered), read still written: the same erosion | the governed `--write` (it lowers the row). Held |
| L3 | same function (`faction?.label`) | `label on raw` 2 -> 1 | 442ca2d89c | the same | the same. Held |
| L4 | same function (`faction?.name`) | `name on raw` 2 -> 1 | 442ca2d89c | the same | the same. Held |
| B1 | `src/pdf/sections/EconomicsTrade.jsx` | `outputs on chains` 2 -> GONE, the read still written (the lane's BASE e32398b093, measured there) | before the lane | INSTRUMENT EROSION, not class (a) | ALREADY TAKEN at this tree: the third join's own door 96a8664b8 (its `--write`, frozen at 4bd689500) carries no such row. Not re-litigated here; named for the chair |
| B2 | `src/components/new/tabs/power/PowerStrata.jsx`, `src/pdf/lib/headlines.js` | NEW `name on factions` 1, NEW `coveragePct on foodBalance` 1 (base only) | before the lane | violations (the base's identities 1554 against 1553) | absent from this tree's live scan (violations 0 at 4fcae2b914): cured on the join's side before step 5 (PLAUSIBLE which commit; not bisected) |
| R1 | `src/domain/display/playersFeedAtRest.js :: housesOf` (`record.institutions`, `record.defenseProfile.institutions`) | ruin-roster readers 119 -> 120 | 2a92d51ed3; its EXEMPT row 4715add8d | a reader with its reason (EXEMPT) | the count pin moves to the measured figure with the row's note (the chair's ruling) |

WHY THE ERODED READS MATTER THERE: `realmFactionPulseId` is the realm's faction id and its fallbacks (`id`, `name`,
`label`) are the faction-key defect class the file's own header calls "this codebase's most-bitten bug". While the
second caller stands, a NEW dead-key read added inside that helper would not be seen. The rows lost are banked ORDINARY
debt (the same dead fallbacks `factionCompetition.js :: factionId` carries as frozen rows), not class (a); so the guard's
law registers them rather than stops. The cure in code exists (the plant above: the caller spells the id itself) but it
would be a third hand copy of a form `warSeatBooks.js` already copies; that choice is the chair's, not taken here.

## UNIT 2 — THE DOORS
1. ruinFilterRoster's count pin, BY THE CHAIR'S RULING: 119 -> 120, cause R1, its note in the file's own form
   (`tests/lint/ruinFilterRoster.walker.test.js`, 95f1981763). CONFIRMED: red 120 against 119 (08:40Z); after,
   12 of 12 (08:49:42Z). PLANT (in a scratch worktree, 08:50:11Z): a planted `src/domain/__plant/ruinPlant.js` reading
   `s.institutions` reds TWO arms ("expected 121 to be 120"; "every reader is COMPLIANT or EXEMPT" names the plant);
   removed, the tree byte-identical. Its manifest entry stays `"kind": "uncovered"` (a standing sweep plant in
   `scripts/mutation-sweep.sh` is outside this unit; named, not done). My first plant command, in the live tree with a
   `git checkout --` restore, was REFUSED by the permission check; nothing of it ran; the plant was done in scratch instead.
2. observedShapeReaders: NO commit. Every door this file opens for L1-L4 is the governed `--write` re-freeze (the arm's
   own text: "a lawful shrink is `node scripts/check-observed-shape-readers.mjs --write` ... NEVER hand-edit a row"; the
   erasure guard: "triage the named row against its site before any re-freeze"). A re-freeze is held for the owner by the
   brief. No count pin of the walker moves by hand: the triple, the cohort and the bank all read the register.
   THE ONE COMMAND (from a clean committed tree at the tip; the clone must be complete — `git fetch --unshallow origin`
   first, else the write dies on "Not a valid object name f7a10dcd…", the register's scanner sha):
   `node scripts/check-observed-shape-readers.mjs --write`, then commit `scripts/.observed-shape-readers-baseline.json` alone.
   RUN IN SCRATCH (a worktree at 4fcae2b914, 08:45:59Z to 08:47:00Z): "froze 2193 finding(s) / 1551 identit(ies) across 446
   file(s); bank 85 banked read(s) across 58 tagged address(es), and tests/lint/observedShapeBank.literal.js agrees".
   It changes ONE file, the register: total 2197 -> 2193, identities 1552 -> 1551, files 446 -> 446; the one inventory row
   `realmEntityWeb.js` {faction 1, id 2, label 2, name 2 on raw} -> {id 1, label 1, name 1 on raw} (no other row moves);
   frozenAtSha 4bd689500 -> the HEAD it runs at; frozen 2026-12-05 -> the day; scanStats files 2701 -> 2709, reads 154758
   -> 154857, resolved 13671 -> 13687 (= sentinel.resolvedReads), unresolved 141087 -> 141170; the scan/source/execution
   tree digests and the four `digests` re-stamp; detectorDigest UNMOVED (so a plain write, no rung). Against that register
   the walker is 47 of 47 green (scratch, 08:47:12Z to 08:49:20Z). Until it is signed, SHRINK-ONLY, THE ERASURE GUARD and
   A1/A7 stay RED BY RULING, by these names.

## PROOFS — tests/lint WHOLE
BEFORE, a clean worktree at 4fcae2b914 (08:50:36Z to 09:10:15Z): 22 tests red in 10 files, by name = the joiner's list at
120720d772: proseComposed 1, proseCorpusBytes 2, siteCoherenceRatchet C1 1, sovereigntyLightingContract 1, proseWiringCensus 9
(the third join's 14); tuningRegister 2, writerReach 1, mutationCoverageManifest TOTALITY 1 (figures', ruled); ruinFilterRoster
"the scan reads CODE" 1; observedShapeReaders SHRINK-ONLY, THE ERASURE GUARD, A1/A7 3. Plus ONE file-level error not in the
joiner's list and not a code red: `ledgerCitationIntegrity.test.js` could not load `refs/heads/review-fixes-2026-07-08` (my
clone lacked the ledger ref; the seat's setup step `git fetch origin review-fixes-2026-07-08:review-fixes-2026-07-08`, done
after the before-run ended at 09:10:15Z, ref 235efce1a9); re-run alone at the same clean tree after the fetch: 10 of 10 (09:31:05Z).
AFTER, this tree with the one change (09:10:15Z to 09:30:47Z): 21 tests red in 9 files, 3,462 passed of 3,483. Turned
green: ruinFilterRoster "the scan reads CODE" (the pin, 119 -> 120). Still red: the three observedShapeReaders arms (BY
RULING: the re-freeze is the owner's, above) and the other 18 (the third join's 14 and figures' 4, not this lane's).
Made red: NONE (the after list minus the before list is empty).

## EVERY FIGURE THAT MOVED (old -> new, one cause each)
| figure | old -> new | cause | committed? |
|---|---|---|---|
| ruinFilterRoster readers pin | 119 -> 120 | R1 `playersFeedAtRest.js` (EXEMPT row, 4715add8d) | YES, this lane |
| observed-shape register total / identities / files | 2197 / 1552 / 446 -> 2193 / 1551 / 446 | L1-L4, the one caller 442ca2d89c | NO: the owner's `--write` (scratch-proven) |
| observed-shape row `realmEntityWeb.js` | faction 1, id 2, label 2, name 2 -> id 1, label 1, name 1 (on raw) | the same | NO: the same write |
| observed-shape scanStats / sentinel | files 2701 -> 2709, reads 154758 -> 154857, resolved 13671 -> 13687, unresolved 141087 -> 141170 | the estate since 4bd689500 (the joined lanes' files), re-read by the same write | NO: the same write |
| observed-shape bank | 85 / 58 -> 85 / 58 | (unmoved; the literal agrees) | - |

## WHAT I DID NOT DO, AND WHY
- No `--write`, no stored hash re-taken, in the tree (the brief); the command and its figures above.
- No code cure at `playersFeedAtRest.js` (not class (a), so the guard's law is to register; the cure is named for the chair).
- No `mutation-sweep.sh` plant for ruinFilterRoster (its manifest entry was and stays `uncovered`; the plant is shown by hand above).
- The base's B1/B2 rows: nothing to do at this tree (the third join's door and the join's side); named, not re-litigated.
- Nothing else in the 21 reds touched.

## UNIT 3 — THE RECIPE FOR A JOINER AFTER A MERGE (both walkers)
1. `sh scripts/gate-tail.sh npx vitest run tests/lint/observedShapeReaders.walker.test.js tests/lint/ruinFilterRoster.walker.test.js`.
2. ruinFilterRoster red on the count: `git diff --name-only <pre-merge> HEAD -- src/domain` and grep each for `\.institutions\b`
   in code; each new reader must be COMPLIANT (imports institutionRoster / a `_worldPulseInactive` guard) or carry an EXEMPT
   row with its reason; then the pin moves to the measured figure with a one-line note naming the file. A reader with neither reds the other arm: the lane's debt.
3. observedShapeReaders red: run the walker's chain on the tree (the scratch `osr-dump.mjs` shape: `compare` + the raw-row
   classifier) to name every stale row, NEW row and erosion row by file and identity.
4. NEW rows (violations): never a re-freeze; the lane cures the read or goes to the governed reasoned path.
5. Erosion rows: check the 20-identity `CLASS_A_PROTECTED_IDENTITIES`; class (a) is a STOP. Else find the cause the guard
   names (usually a new CALLER making a helper's parameter bind two shapes: `git log -S'<helper>(' <pre>..HEAD`) and prove it
   by reverting that one call in a scratch archive (the rows must come back exactly).
6. Then the plain `--write` in a scratch worktree (unshallowed clone), the walker run against it, and the command + figures
   handed to the owner; the arms stay red by name until signed.

## UNIT 4 — THE CHAIR'S CURE IN CODE (the ruling of 10:16Z): THE FORM SPLIT FROM THE READS — 856f7d99d4, c5e423230e
- `src/domain/dossier/realmEntityWeb.js :: realmFactionPulseIdOfName(saveId, name, index)`: the id's ONE writer (no object
  read), appended at the file's end so no line above it moves (`noLegacyFactionReaders.core.mjs` keys `:163` and `:233`).
  `realmFactionPulseId` keeps its four reads (id, faction, name, label) in the same function and calls the form.
  `src/domain/display/playersFeedAtRest.js :: playersFeedAtRest` hands the form the power's own `faction`.
- MEASURED FIRST (a scratch archive of 00b38d455f with the split, 10:17:07Z to 10:17:56Z): the scan reads the register
  EXACTLY: 2197 / 1552 / 446, stale 0, erosion 0, violations 0; `realmEntityWeb.js` {faction 1, id 2, label 2, name 2 on
  raw} as frozen; `playersFeedAtRest.js` carries no row; the register file byte-identical. No `--write`.
- (a) RED FIRST: SHRINK-ONLY, THE ERASURE GUARD, A1/A7 red at 4fcae2b914 (08:40Z; 00b38d455f's src is the same). After
  (the real tree, 10:21:49Z to 10:23:57Z): all three green; `scripts/.observed-shape-readers-baseline.json` untouched.
- (b) THE TWIN ARM, `tests/security/playersFeedFactionIdTwin.test.js` (6 births, 4 of them criminal-heavy, + 16 towns of
  four campaigns pulsed six months; 22 members as the feed reads them, the owner's print record; 119 powers rows):
  (1) for every row, `realmFactionPulseIdOfName(id, row.faction, i)` equals `realmFactionPulseId(id, row, i)`;
  (2) for every hidden power, the feed strips the helper's id from a list and nulls a field that is it. Green (split tree
  10:19Z; real tree 10:23Z). Manifest entry `kind: mutation`, label "join-debts/the players' feed takes the realm's own
  faction id"; sweep plant #149 (`, row.faction, index)` -> `, row.name, index)` in the feed): run by hand in scratch,
  arm (2) RED naming the kept ids (e.g. `birth-pf-crim-53:the_independent_bloc`), arm (1) green; the leaf restored byte
  for byte. Not yet run through the sweep's own `check_caught` (its restore is a `git checkout --` in the live tree).
- (c) BYTE-IDENTICAL on that sample (a scratch test run at HEAD 00b38d455f and at the split, 10:21Z): the players' feed over
  119 entries carrying every row's id and name: 38,929 bytes, sha256 f13d47981d90bfa4…, the same both sides; the realm
  entity web (every settlement, every faction by id and by name, every npc; 1,269 resolutions): 572,893 bytes, sha256
  2f5181620b11aa77…, the same both sides.
- (d) WHOLE DIRECTORIES:
  tests/lint whole at c5e423230e (11:21:46Z to 11:43:51Z): 18 red in 8 files, 3,465 passed of 3,483. Against the
  BEFORE list (unit 2's after, 21 in 9 at 95f1981763): THREE FEWER, by name, the observedShapeReaders SHRINK-ONLY, THE
  ERASURE GUARD, A1/A7; none added. The 18 are the third join's 14 (proseComposed 1, proseCorpusBytes 2, siteCoherence C1
  1, sovereigntyLighting 1, proseWiringCensus 9) and figures' 4 (tuningRegister 2, writerReach 1, mutationCoverageManifest
  TOTALITY 1: its same two figures files; the twin's entry is in). Against the joiner's 22 at 4fcae2b914: four fewer.
  tests/security whole: BEFORE (a clean worktree at 4fcae2b914, 10:24:25Z to 10:42:49Z) 1 red of 2,495: the
  playerExportFeedAtRest whole-file arm (red by the chair's ruling, owed to veil-cure); AFTER (856f7d99d4, 10:42:49Z to
  10:57:47Z) the same one red by name, 2,497 tests (the twin's 2 added, green). c5e423230e changed only how the twin's
  sample is bound (its arms green, 11:20:49Z); tests/security whole was not re-run at it.
- A RED OF MY OWN, FOUND AND CURED: tests/lint whole at 856f7d99d4 named both twin titles under
  `contractTestAntiVacuity.walker` Rule 2 (`const MEMBERS = []`, filled in beforeAll, read as a pinned literal). The set
  is the producers', so it is now built and returned by `sampleOf()` (c5e423230e); no exemption row. After: that walker
  and the twin 17 of 17 (11:20:49Z); plant #149 re-run in scratch on the new file: arm (2) red, leaf restored (11:21Z).
- Figures: the observed-shape register moves NOTHING (2197 / 1552 / 446; bank 85 / 58). The ruin pin 119 -> 120 stands
  (95f1981763). The mutation manifest +1 entry (mutation kind); the sweep +1 plant (#149).
- LATER ROWS, NAMED, NOT MINE: `src/domain/worldPulse/warSeatBooks.js` keeps an older hand copy of the id's form (its own
  docblock says "byte-identical to realmFactionPulseId"): a later seat may point it at `realmFactionPulseIdOfName`.
  `scripts/mutation-sweep.sh` carries the #147 worldExport plant and the #148 block TWICE (a merge artifact of the joined
  lanes, before this lane; the duplicate check runs the same plant twice): for the joiner or the sweep's owner.
  The ruin roster's manifest entry stays `uncovered` (its standing plant named, not done, by ruling 3).
