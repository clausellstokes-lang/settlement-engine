# FEED-CURE 3 — state (a builder seat of the sixteenth chair; branch `lane/feed-cure-2026-12-06`)

HEAD at the start: the local branch stood at 3657fb82b2; `git merge --ff-only` of the remote branch brought it to
`git rev-parse HEAD` = 1f384966038ac2a76f7e6c04bc69b58c24a22402 (FEED-CURE 2's close; it pushes nothing more). Tree
clean. CONFIRMED = executed in this seat; PLAUSIBLE otherwise. Hours from `date -u`. Particulars that reached this seat
by message go into no pushed file (rule 13); the figures of a failure go only in the seat's final message.

Seeds (scratch only, outside the tree, never committed): 12 births `feedcure3-birth-0..11` (village, town, city,
metropolis in turn; the criminal dial 80; the infiltrated stress chosen; each saved with its public stamp as a save
writes it); two of the twelve hide a power. And a constructed record (a birth with a hidden power planted, in the test).

## PART M, THE MAKERS TAKE THE RECORD AT REST

### MEASURE FIRST (CONFIRMED on 1f38496603; written 2026-12-06 17:48 UTC)
Every call of `toPublicSafe` in `src` (scan; comments excluded), who hands it its record, whether what it returns
can reach a players' audience, and whether it holds the guarantee (a players' thing is made from the players' record at rest):

| call | handed | reaches players | holds |
|---|---|---|---|
| `display/publicSafe.js :: toPublicSafe` | (the definition) | n/a | n/a |
| `display/playersRecordAtRest.js :: playersRecordAtRest` | any record | yes | IS the record at rest |
| `lib/gallery.js :: atRestDossier` | the stored row or its frozen copy | yes | IS the page (the record at rest is defined as it) |
| `display/galleryVeil.js :: galleryPayloadFor` | the owner's record | stored, then read only through the page, which projects and veils it at view time | yes, as the page's input |
| `lib/worldExport.js` (the members' dossiers) | the owner's record | the `full` call is the owner's export; the players' road is `playersRecordAtRest` | yes |
| `components/new/publicProseCompose.js` (the served record) | the owner's record | the stamp's economy sites | yes: the call is the record at rest's own composition, written inline |
| `display/visibilityAudit.js :: runVisibilityAudit` | a constructed literal | no (an audit's pass or fail) | not a players' thing |
| `townMap/audienceProjection.js :: projectSettlementForTownMapAudience` | the owner's record | yes if wired (no caller today) | NO: cure M |
| `townScene/sceneProjection.js :: projectSettlementForScene` | the owner's record | yes if wired (the scene manifest; its export and worker client have no importer) | NO: cure M |
| `dossier/dossierSearch.js :: enumerateDossierObjects` | the served record on the players' page; the owner's record in the owner's player view | the owner's player view | NO in the owner's player view: part P |
| `dossier/linkMentions.js :: mentionScopeFor` | as the search | the owner's player view | NO in the owner's player view: part P |
| `briefs/citations.js` | (a comment: the label of a source) | n/a | n/a |

THE MAKERS, MEASURED: on the 12 births, the player and the public audience of both makers (their settlement, the map
edits set aside) is NOT the players' record at rest on any birth (12 of 12 differ, both makers, both audiences; the figures:
the final message).

ONE PROOF BEFORE ANY CURE: the record at rest of a record at rest is itself, byte for byte (`JSON.stringify`
equal): 12 of 12 births, the two that hide a power among them. And the record at rest equals the players' page at rest
(`atRestDossier`) on 12 of 12. M proceeds.

### THE CURE AND ITS PROOFS (CONFIRMED; written 2026-12-06 17:52 UTC)
| item | proof |
|---|---|
| the cure | `projectSettlementForTownMapAudience` and `projectSettlementForScene`: for a players' or a public audience, `playersRecordAtRest(source)` in place of `toPublicSafe(source)`, one call each (the import follows). The DM's branch is untouched |
| red on the parent | `tests/security/playersMakersAtRest.test.js` (new; three births of this seat's own and one with a hidden power planted): on 1f38496603, 2 red of 4 on their assertions (the byte-for-byte arm: each maker, both audiences, against the page at rest read by its own door; the absolute arm: no hidden power in any form, no figure the page does not print, no income row the page does not print); the not-vacuous arm and the DM's arm green |
| green | 4 of 4; and `townMapPlayerProjection`, `townScenePlayerSafe`, `fortuneLastingVeil`: 22 of 22 with it |
| on the seeds after | both makers, both audiences, equal the record at rest byte for byte on 12 of 12 births (moved on 12 of 12) |
| the DM's faces | by hash, parent against cure, both makers' DM audience on the 12 births: 12 of 12 identical |
| plants #178, #179 (new) | each maker takes the bare projection again: executed by the sweep's own perl lines: each 2 red of 4 (the two arms above); restored by copy, sha256 checked. `MUTATED_FILES` gains both files; the manifest two `meta:` claims |

## PART P, THE OWNER'S PREVIEW OF THE SEARCH AND THE MENTIONS: BUILT (CONFIRMED; written 2026-12-06 18:09 UTC)
| item | proof |
|---|---|
| measure first | on the 12 births and 6 constructed records, in the owner's player view (the search handed the owner's print copy, as its bar and results hand it; the mentions handed the owner's record) against the players' page at rest (the served record, `publicDossier` and `playerView` as the page mounts them): the parent does not hold the guarantee for the mention index (15 of 18 records apart) nor for the search (every record apart on some query) |
| the cure | `dossierSearch.js :: enumerateDossierObjects`: with the player view on, a players' page (`publicDossier`) keeps `toPublicSafe` of the record it serves; the owner's player view takes `playersRecordAtRest` of the owner's record. `linkMentions.js :: mentionScopeFor` the same. The search's import sits at the file's end (its lines are keyed by a lint walker; no keyed line moves: line 329 checked) |
| why the players' page keeps its call | a share whose owner moved its veil serves a record under its own veil; the record at rest (the resting veil) would hide again what that share reveals. Its expression is the parent's, byte for byte |
| red on the parent | `tests/security/playerViewSearchAtRest.test.js` (new; three births and a record with two wardens born 23 and 24, printed tied, beside a hidden power): on d373a01be, 2 red of 4 (the search's arm: the order of the two powers, the record searched, the results of three queries over six tabs; the mentions' arm); the not-vacuous arm and the faces arm green |
| green | 4 of 4 |
| on the seeds after | the mention index equals the page's on 18 of 18 |
| faces unmoved by hash | the owner's own search (player view off) and mentions, and the players' page's search and mentions, parent against cure: 18 of 18 identical |
| plants #181, #182 (new) | the search, then the mentions, take the bare projection in the owner's player view again: each 1 red of 4 (its own arm); restored by copy, sha256 checked. `MUTATED_FILES` gains both files |
| NAMED, NOT CURED (for the chair) | two residues the reader's record does not reach, both outside this part's one call: (i) the search's bar and results hand the owner's print copy (`printRecordOf(..., { audience: 'owner' })`), so a house's description is matched as the owner reads it (the houses found are the page's, as a set; a query on description words can find more); (ii) the traditions branch (`dossierSearch.js :: traditionsOf`) reads the owner's tradition set in the player view and the shipped rows on a page (a ruled design, CTR9 and CTR11). The arm restricts its results check to the six tabs these do not touch. Curing (i) moves the callers, which a print-gate walker holds |

## PART W, A WALKER HOLDS THE RULE: BUILT (CONFIRMED; written 2026-12-06 18:09 UTC)
| item | proof |
|---|---|
| the walker | arm (g) of `tests/security/playerFilesAtRest.test.js`: every call of `toPublicSafe` in `src` (comments stripped) outside its definition and `playersRecordAtRest.js` passes only if its file is listed with its reason, its count of calls, and the line that proves it; an import of the projection under another name fails |
| the list (7 files) | the page itself (`lib/gallery.js :: atRestDossier`); the share's publish stage (`galleryVeil.js :: galleryPayloadFor`, its stored copy read only by the page); the owner's export copy (`worldExport.js`, `full`); the public stamp's served record (`publicProseCompose.js`, its expression the one function's own); the search and the mentions on a players' page (P); the visibility audit's constructed literal |
| red | with the parent's makers put back, the arm names both makers (2 rows); before P's cure it named the search and the mentions |
| plant #180 (new) | a new maker with a bare call (`src/domain/townMap/_mutsweepBareMaker.js`): red, the file named; removed, no planted file left |
| NAMED (for the chair) | `publicProseCompose.js` writes the record at rest's composition inline instead of calling the one function; the arm pins the expression to the function's own. One call would replace it; not done here (the row holds the guarantee, and the stamp is a persisted shape) |

## GATES (CONFIRMED unless marked; written 2026-12-06 19:11 UTC)
- `tests/security` whole (at 1ecf2c475's tree): 206 files, 2,610 passed, 1 skipped, 1 red: `mapShareSnapshotWithholds` PLANTED arm, a 20 s timeout under load; alone 4 of 4. Not mine (recorded by both predecessors).
- `tests/lint` whole: 23 red in 11 files. The same files and counts FEED-CURE 2 recorded red on its parent: `ledgerCitationIntegrity` (1), `observedShapeReaders` (3), `proseComposed` (1), `proseCorpusBytes` (2), `proseWiringCensus` (9), `ruinFilterRoster` (1), `siteCoherenceRatchet` (1), `sovereigntyLightingContract` (1), `tuningRegister` (2), `writerReach` (1), `mutationCoverageManifest` TOTALITY (KNOWN). PLAUSIBLE that they are red on 1f38496603 (counts compared, not re-run there). MINE, CURED: `mutationCoverageManifest` guard-the-guard (M's commit added the two makers to `MUTATED_FILES`, already rows: duplicates removed); after: TOTALITY alone.
- Named (every test file outside security, lint and domain naming a changed module or its mounts, by scan: 16 files): 2 red. `tests/ui/safetyReaderBytes` (1): red on 1f38496603 too (run there). `tests/property/townCartographyDormancyGolden` (1): GREEN on 1f38496603, RED here: MINE, A STORED FIGURE MOVES, NAMED, NOT RE-RECORDED: the dormancy golden of the compiled town scenes moves on its 28 player and public rows (part M: the scene compiles from the record at rest); its DM rows hold. Re-recording is the owner's to sign.
- `tests/domain` whole: NOT READ. Started after M's code; stopped by the platform at its 30-minute background limit before it ended (no summary). Owed.
- The build and its byte ceilings: NOT RUN (owed; the cures add `playersRecordAtRest.js` to the town scene's, the map's and the dossier search's chunks).

## WHAT CHANGED, FILE BY FILE
- `src/domain/townMap/audienceProjection.js`, `src/domain/townScene/sceneProjection.js`: one call each (M).
- `src/domain/dossier/dossierSearch.js`, `src/domain/dossier/linkMentions.js`: the owner's player view reads the record at rest (P).
- `tests/security/playersMakersAtRest.test.js`, `tests/security/playerViewSearchAtRest.test.js`: new. `tests/security/playerFilesAtRest.test.js`: arm (g) (W).
- `scripts/mutation-sweep.sh` (#178 to #182; `MUTATED_FILES` gains the two dossier files), `scripts/mutation-coverage-manifest.json` (five `meta:` claims).

## NEXT (the seat stopped at its context line)
- C4 NOT BUILT: the preview prints no entry the page does not (the brief's part, unchanged; `OutputContainer.jsx` to be read whole first).
- H NOT MEASURED: a hidden house in any form.
- Owed: `tests/domain` whole; the build and its byte ceilings by name, parent and tip. The chair's rulings: the scene golden's 28 rows; the two P residues; the inline composition in `publicProseCompose.js`.
