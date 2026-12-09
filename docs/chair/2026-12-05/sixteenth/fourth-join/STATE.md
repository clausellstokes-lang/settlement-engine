# THE FOURTH JOIN — state (JOINER 5, a seat of the sixteenth chair; branch `lane/fourth-join-2026-12-06`)

**THE LATEST: JOINER 10 CLOSED at the join's tip e4118fcd94 (D-debts 3 joined; the three new lint reds laid by lane; see "JOINER 10" at the end).** Before it: JOINER 9 CLOSED at the join's tip 1aeee92d6a (the doors, wave 0 and D-debts 1 and 2 in; part 1 of the one set of runs read; see "JOINER 9" at the end, its CLOSE section first).** Earlier: FOURTH JOIN STEP 9 041edb4d0a (figures amend; a builder (SERVER-VEIL) merges this tip; tests/security 2 by ruling; tests/lint 17 in 7, TOTALITY green; tests/lib 0; tests/domain the same 8 in 5). Before it: FOURTH JOIN STEP 10 9bbc3b648.

Base: the third join's tip `675c51380d` (code tip `c78a67ade1`). The chair's ruling: JOIN AS BUILT, DECLARE WHEN READ. One lane
at a time, each `git merge --no-ff <sha>` its own commit, pushed. CONFIRMED = executed in this seat; PLAUSIBLE otherwise. Every
hour from `date -u`. Every gate read through `sh scripts/gate-tail.sh`.

## The merges
| step | lane @ sha | merge commit | conflicts, and how each was resolved | gate at the merge |
|---|---|---|---|---|
| 1 | pdf-foot @ 22a928ca02 | 751fd78062 | none | tests/pdf whole: 97 files, 710 of 710, exit 0 (05:00:51Z to 05:04:45Z) |
| 2 | price-names @ 1213e5b0db (code 7d944f5c44) | edbf44c45f | none | its six test files (priceListNames, marketPrices, pdfCureRoutes3, dossierLabelCase, pdfCureMagicRule, displayDrawSites) + the two lint walkers it cured (negativeAssertionAnchor, observedShapeReaders): 8 files, 124 of 124, exit 0 (05:08:15Z to 05:12:02Z) |
| 3 | log-mask @ e9f44b3bf3 (migration 216) | 32c9de348e; the door cba1187956; the pin cd5b45e41f | ONE: `scripts/.writer-reach-baseline.json`, adjacent rows (the join's "tags on pulseHistory" +json-export vs log-mask's "targetId on pulseHistory" +json-export): the join's side, then the door | THE DOOR (`check-writer-reach.mjs --write`, 05:15Z): cohort 1366 -> 1366, 0 stale, 0 lit; ONE identity row moved, log-mask's "targetId on pulseHistory" +json-export=N (its nine other targetId rows merged clean); price-names' expected row (`exportLabel on institutionalServices` web-display=N) does NOT appear: its cure removed the read; corpus: web-display closure 828 -> 829, files 1975 -> 1976, sites 47015 -> 47034, propRead 44665 -> 44684, rGrades 8479 -> 8484, nGrades 2270073 -> 2270717, resolvedReceivers 9373 -> 9378. md5 on the joined chain 205..216 (05:16Z): sanitizer 359dc047, carry-tie-role 380c4460, apply-member-overrides 3d3152f7 (= the third join's). THE PIN: logMask red 40 of 41 at exactly the sanitizer's pin, re-keyed 2c19b94a -> 359dc047, 41 of 41. tests/security whole + writerReach walker at cd5b45e41f: 2,488 passed, 1 skipped, 0 red (05:18:29Z to 05:25:53Z) |
| 4 | figures @ 1e1fcce499 (BUILT) | 41fc12c4ba | FOUR: `publicSafe.js :: publicVeiledRecordOf` by the ruling "TITLES, THEN FIGURES" (both end-of-file additions kept; bytes = a three-way of this tree's file onto veil-cure's base merge 2845463c89, so veil-cure merges clean); the mutation manifest by `j4-keep-both-manifest-3way.py` (three-way bad: none); `tests/lint/proseNumerics.test.js` + its baseline (NEW at the BUILT tip: both sides banked 183 -> 182 on disjoint rows; three-way, both removals hold: floatInterpolation 123, percentToken 42, total 181; 2845463c89's bytes, this tree's files being the third join's) | tests/security whole + proseNumerics, tuningRegister, mutationCoverageManifest, writerReach (05:29:55Z to 05:41:43Z): 2,628 passed, 1 skipped, 4 red, ALL in the lint files, ALL figures': tuningRegister 2 (the ceiling 541 -> 543, the owner's signing, expected); writerReach "round-trips ... every LIT identity" (`incomeSources on economicState` +json-export=R, figures' NAMED row; the door is not the join's act here); mutationCoverageManifest TOTALITY (`figurelessRosterReadsEmpty`, `incomeMixFollowsPrintedShares`: no entry; CONFIRMED red at figures' own tip, where the arm was already red by name for five other files the third join cured, so figures' by-name read did not see it). tests/security itself 0 red; proseNumerics green (the composed baseline equals the live scan) |
| 5 | player-files @ cc0d8157b1 | 60f05058d1 | TWO: `scripts/mutation-sweep.sh` (both appended #143): both kept, the third join's TOGGLES B2 stays #143, player-files' two plants renumbered #144, #145 (comment headers only; `bash -n` clean); the mutation manifest by the three-way tool (bad: none) | tests/security whole + `tests/ui/safetyReaderBytes.test.jsx` + mutationCoverageManifest (05:45Z to 05:55:44Z): 2,491 passed, 1 skipped, 2 red: mutationCoverageManifest TOTALITY (figures' two files, as at step 4); safetyReaderBytes "each town's every reader surface hashes as pinned": 3,235 of 3,300 moved, and the SAME 3,235 at the third join's own tip 675c51380d (run there in scratch): the third join's, not this join's (the per-surface map at the end lays it by name). tests/security itself 0 red |
| 6 | screen-feed @ facde68ef1 (BUILT; contains player-files) | 0063326b9f | none textual; `scripts/mutation-sweep.sh`: its THREE plants (#145, #146, #147 on its base) renumbered #146, #147, #148 in the merge commit (comment headers only; `bash -n` clean) | tests/security whole (06:01:30Z to 06:12:32Z): 2,492 passed, 1 skipped, 2 red. (1) `playerExportFeedAtRest` whole-file arm, BY RULING (owed to veil-cure): here 9 campaign-name pairs, 5 names, 4 campaigns; at screen-feed's own tip, run here in scratch, 15 pairs, 8 names, 4 campaigns (= its record): the join's tree finds FEWER, same arm, same direction; cause not laid (PLAUSIBLE: the third join's veil work). (2) NOT EXPECTED: `playerFilesAtRest` "(f) ... the census, with its count pin": its row for `src/lib/gallery.js` pins the exact text of the page's chronicle line, and log-mask (216's twin) rewrote that line to add its mask; the row's other half holds. Green at screen-feed's own tip (run here). Laid to screen-feed's census x log-mask's line, for the chair's ruling (a commit on a lane; no matcher touched here) |

## The chair's rulings received (by message; read 06:28Z)
- "MERGE 4 READ" (05:56Z): merges 1-4 ACCEPTED at 1f3b857fd6. tuningRegister 2 (541 -> 543): expected, the owner's signing.
  writerReach `incomeSources on economicState` +json-export=R: figures' NAMED row, for the owner; the door runs only where 4A's
  precedent names it. mutationCoverageManifest TOTALITY (figures' two files): a FIGURES lane debt, to come as a small extra merge;
  a NAMED red that blocks DECLARED. proseNumerics 181: accepted as composed, named for the owner.
- The veil-guard censuses (veilMarksOnPlayersPage, veilMarksPerProducer) are NOT on this join yet (veil-guard comes with
  veil-cure), so no census red of theirs appears at merges 5 and 6; after VEIL-CURE: the joined sites LISTED by name and count,
  its own commit, each with the arm that holds it; a site no arm holds is a FINDING.
- SIX IN accepted as built (06:19Z). RULING 1: the census row, the join's act (below). RULING 2: the export arm red by ruling until
  veil-cure; it must read zero then; the 9-against-15 stays PLAUSIBLE.
- Still to come, each its own merge: DESC-EYE 2, the figures debt and amendments, VEIL-CURE (steps 0-2, then step 3).

## THE CENSUS ROW (the chair's Ruling 1) — 0f23108562
`tests/security/playerFilesAtRest.test.js` (f), the OWN_CHRONICLE row for `src/lib/gallery.js`, re-keyed to the line as joined
(the page's own veil AND log-mask's mask on the players' side, exact through the inner parenthesis, no wildcard wider than `\s*`);
its second half, the count pin (12) and the through list unmoved. CONFIRMED in scratch at fcc2894aa7, the arm alone: green; m1
(the players' side without the mask) red; m2 (the line without the veil's call) red; gallery.js restored byte for byte each time.

## STORED FIGURES NAMED FOR THE OWNER (old -> new, each with its door; none re-recorded by this join unless said)
| figure | old -> new | cause | door / state |
|---|---|---|---|
| writer reach register | 1366 -> 1366 cohort; 1 row | log-mask's targetId row | RE-TAKEN by its door at merge 3 (the join's act, cba1187956) |
| logMask sanitizer pin | 2c19b94a -> 359dc047 | 216 calls the third join's 214 | RE-KEYED (the chair's 4A ruling, cd5b45e41f): a fourth re-pointed pin |
| proseNumerics ceiling (FALL) | 182 -> 181 (floatInterpolation 123, percentToken 42) | D-12's row and figures' row, disjoint | composed at merge 4 (2845463c89's bytes); named for the owner |
| tuning ceiling | 541 -> 543 | figures' `WHOLE`, `PUBLIC_PROSE_LAW` | the owner's signing; 2 arms RED |
| writer reach, figures' row | `incomeSources on economicState` +json-export=R | figures | the owner's list; RED |
| census row (player files f) | gallery row re-keyed | log-mask x screen-feed | the chair's Ruling 1 (0f23108562) |

## AFTER STEP 6: the whole directories at the tip (once, by name, against the third join)
| directory | at the tip | laid |
|---|---|---|
| tests/lint (fcc2894aa7, 06:18Z to 06:31:53Z) | 22 red in 10 files of 3,483 | 14 = the third join's declared 14 BY NAME (proseComposed A0b 1; proseCorpusBytes 2; siteCoherence C1 1; sovereigntyLighting 1; proseWiringCensus 9). 4 = figures' (tuningRegister 2, writerReach 1, mutationCoverageManifest TOTALITY 1; ruled). 1 = ruinFilterRoster "the scan reads CODE": 120 against its pin 119: player-files' new reader `src/domain/display/playersFeedAtRest.js` (its exempt row merged; the count pin was moved 118 -> 119 on the join's side by another row, so the merge kept 119) — PLAUSIBLE until bisected. 3 = observedShapeReaders (SHRINK-ONLY: stale 4; THE ERASURE GUARD: 1 row; A1/A7: reads 2197 -> 2193, identities 1552 -> 1551): green at merge 2, so log-mask, figures, player-files or screen-feed — to be bisected |
| tests/domain (06:31:53Z to 07:11:09Z) | 8 red in 5 files of 21,182 | ALL the third join's: 7 on the pre-join lists by name (editWorldFactResources 2, mergeLadderHeldKeys 3, townCartographyCalibration 1, worldFactRederive 1) + governmentNameClassifiers127 F3, whose one offender is `institutionDescShown.js: 1 (listed 0)` (the third join's CL-3a); = JOINER 4's 8 in 5 files on the third join |
| tests/generators (to 07:47:28Z) | 11 red in 8 files of 3,489, 0 timeouts | ALL 11 on the pre-join lists by name (the golden-corpus family: stored reference figures awaiting the one refresh); = the chair's 11 in 8 on the third join |
| tests/lib (to 07:48:32Z) | 1 red of 1,925 | `saves.smoke` "save shapes the row to the supabase schema": the saved public prose carries `law: 1` (figures' `PUBLIC_PROSE_LAW` stamp). CONFIRMED: red at figures' own tip 1e1fcce499, green at the third join 675c51380d (both run here in scratch). A FIGURES lane debt (its gates did not run tests/lib) |
| tests/pdf (to 07:52:12Z) | 0 red: 97 files, 710 of 710 | - |
| tests/components (to 08:06:55Z) | 4 red in 2 files of 3,628 | dossierPhoneFloorAllViews 2 (MOBILE_BASELINE, DESKTOP_BASELINE) and pdfCureIncomeMixServed 2 (D-13b: the stamp's income-mix rung): being laid by runs at the base and the merge steps |

## JOINER 6 (took the branch at 120720d772; JOINER 5 reached its limit, its scratch lost)

### A. THE OPEN REDS, LAID (CONFIRMED; runs of the four files alone in a scratch worktree, 08:13Z to 08:30Z; written 08:31Z)
The four files (`tests/components/dossierPhoneFloorAllViews`, `tests/components/pdfCureIncomeMixServed`,
`tests/lint/observedShapeReaders.walker`, `tests/lint/ruinFilterRoster.walker`) at each step: 675c51380d (the base) 66 of 66;
step 1 751fd78062, step 2 edbf44c45f, step 3 cd5b45e41f: 66 of 66 each; step 4 41fc12c4ba: 4 red; step 5 60f05058d1 and
step 6 0063326b9f: 8 red; the tip 120720d772: the same 8 by name. Then each lane's own tip and base.
| red (by name) | first red at | at the lane's own tip | kind |
|---|---|---|---|
| dossierPhoneFloorAllViews MOBILE_BASELINE ("every line in every tab clears its floor") | step 4 (figures) | red, the same row (1e1fcce499) | A STORED FIGURE, figures': Systems/Power prose 32 -> 33 (sub14, sub12 still 0); door: re-measure and re-record in the same car with its cause named (the file's own law). Not re-recorded |
| dossierPhoneFloorAllViews DESKTOP_BASELINE ("desktop is untouched") | step 4 | red, the same row | A STORED FIGURE, figures': Systems/Power measured 33 -> 34 (sub14 32 unmoved); same door. Not re-recorded |
| pdfCureIncomeMixServed "Cnocleigh, Yekegol, Mahapeth: the stamp reads the page's rows; the owner's own view is as before" | step 4 | red, the same 3 of 3 cases | A LANE'S DEBT, figures': its income-mix rework moves the owner's-view rung this D-13b arm pins (5, 16, 35 rows; "two or three sources" against "a broad spread"); figures' gates did not run tests/components. Whether the pin re-records or the stamp yields is figures' and the chair's |
| pdfCureIncomeMixServed "THE STANDING ARM ..." | step 4 | red, the same | A LANE'S DEBT, figures': its non-vacuity floor (towns whose rows the veil changes) reads 1, needs more than 2. Not a figure to re-record: the arm lost its witnesses |
| observedShapeReaders SHRINK-ONLY (stale 4), THE ERASURE GUARD (1 row), A1/A7 (reads 2197 -> 2193, identities 1552 -> 1551) | step 5 (player-files) | player-files' own BASE e32398b093 is red on these arms already (stale 1, the EconomicsTrade erosion row, identities 1554 against 1553); its tip adds stale +4, reads -4, identities -1 and the erosion row `src/domain/dossier/realmEntityWeb.js / faction on raw` (INSTRUMENT EROSION) | A LANE'S DEBT, player-files': the same deltas it makes at its own tip; its base was red on the arms, so its own gate could not see them. It owes the erosion row's triage against its site (the guard's own text: a class-(a) identity among them is a STOP) BEFORE any `--write` re-freeze, then the register by its door. Not re-frozen here |
| ruinFilterRoster "the scan reads CODE ..." (120 against 119) | step 5 | its base e32398b093: 119 against its pin 118 (red); its tip 120 against 118 | A LANE'S DEBT, player-files', now CONFIRMED (was PLAUSIBLE): the readers listed by the file's own `discoverReaders` at step 4 and at the tip (a scratch dump) differ by ONE, `src/domain/display/playersFeedAtRest.js` (its EXEMPT row merged clean); the count pin owes 119 -> 120 with that row's note. Not re-keyed (no ruling names it) |
No red here is a slip of a merge: each is red by the same name at its lane's own tip. tests/lib's saves.smoke: figures', cured by step 9.

### FOURTH JOIN STEP 7 d40745dabc (written 08:50Z)
| step | lane @ sha | merge commit | conflicts | gate at the merge |
|---|---|---|---|---|
| 7 | desc-eye @ 2e7412ad73 (DESC-EYE 2 BUILT) | d40745dabc | none | tests/security whole + mutationCoverageManifest (08:34:06Z to 08:49:34Z): 2,507 passed, 1 skipped, 2 red: (1) `playerExportFeedAtRest` whole-file arm, BY RULING 2 (owed to veil-cure): 9 campaign-name pairs on 4 campaigns, the same as at step 6; (2) mutationCoverageManifest TOTALITY, figures' two files (ruled). Its own two files (`houseDescEyeClosed`, `houseDescReadCensus`) green; `playerFilesAtRest` (f) green (Ruling 1). tests/security itself: 1 red, the ruled arm |

### FOURTH JOIN STEP 8 8af568f3b9 (written 09:13Z; the census listing f96ca304b; a builder may be cut from 8af568f3b9 or after)
| step | lane @ sha | merge commit | conflicts, and how each was resolved | gate at the merge |
|---|---|---|---|---|
| 8 | veil-cure @ 9d13a030fb (VEIL-CURE; the veil guard with it) | 8af568f3b9 | EIGHT, all a criss-cross's (three merge bases): `docs/DEPLOY.md`, `scripts/.writer-reach-baseline.json`, `scripts/mutation-coverage-manifest.json`, `scripts/mutation-sweep.sh`, `scripts/ops/migrationRehearsalCore.mjs`, `src/domain/display/galleryVeil.js`, `tests/ops/migrationRehearsal.test.js`, `tests/security/functionGrantClasses.js`: each the three-way of this tree's file onto veil-cure's base merge 2845463c89 (step 4's method), all clean; ALL 76 files either side touches equal that three-way byte for byte (checked again after the commit's lint-staged pass). The chain's head stays 216; the manifest and the register parse; the sweep passes `bash -n` | tests/security whole + mutationCoverageManifest (08:53:44Z to 09:07:14Z): 2,574 passed, 1 skipped, 6 red, every one by name below |

**The export arm (Ruling 2): ZERO.** `playerExportFeedAtRest` 4 of 4 green. CONFIRMED cause: in scratch, the cure's one call
(`galleryVeil.js :: applyVeil` → `withholdStringsNamingHiddenHouses`) put out of play brings back exactly the 9 pairs; restored
(sha256 equal).

**Veil-cure's seven power arms (red on its own tip 9d13a030fb, run here: 7 of 24), on the join:**
| arm | on the join | cause (CONFIRMED in scratch: LOG-MASK 3's door mask, `src/lib/gallery.js :: sanitizeDossier`'s `maskChronicleHiddenNames` call, replaced by the bare chronicle: the same 7 red on the join; restored, sha256 equal) |
|---|---|---|
| veilNamesInCampaignRecord: village (veil-scan-village-0), town (veil-scan-town-18), city (veil-scan-city), metropolis (veil-scan-metropolis) whole-scan arms | GREEN (4) | the chronicle the page is served is masked by log-mask's client defence (the twin of 216) |
| veilNamesInCampaignRecord: CONSTRUCTED "a hand-built town whose chronicle names its power stamped hidden ..." | GREEN | the same |
| hiddenPowerAnyCaseOnHistoryTab: "is in no string of the players' record at rest, in any letter case"; "the players' History tab prints it in no letter case" | RED (2), 4 of 4 campaigns each | log-mask's mask matches the exact form; an other-case form is not masked. Veil-cure's POWERS STOP (owed to a migration, the owner's); the chair rules whether the case file stays red |

**The veil guard's censuses meet the join's lanes (the joined sites, by name and count):**
| census | joined site | lane | held by | state |
|---|---|---|---|---|
| veilMarksPerProducer C1 (count 7 -> 8) | `src/domain/display/playersRecordAtRest.js :: playersRecordAtRest → projectShareVeil` | player-files | the arm `galleryVeil.js :: projectShareVeil` (the site returns that arm's own composition unchanged) | LISTED, f96ca304b: the file 28 of 28; a mutant hiding the call reds the count arm |
| veilMarksOnPlayersPage A (count 2 -> 3) and D | `src/domain/display/playersFeedAtRest.js :: playersFeedAtRest → veilChronicle` | player-files | NO ARM OF THE CENSUS: its arms render the players' page; this reader drops lines of the Player Book's realm feed, a file. Player-files' own `playerBookFeedAtRest` and `playerExportFeedAtRest` hold the feed's guarantee, not this census's | **FINDING**: not listed; A and D stay red (2) until the chair rules (an arm of the census's shape, or a ruling that the file arms hold it) |
Every other site of both censuses is as veil-cure left it (the producer census's other 7; the reader census's 2).

**tests/security at step 8, by name (6 red):** the case file's 2 (the POWER STOP); veilMarksOnPlayersPage A and D (the
FINDING); veilMarksPerProducer C1 (LISTED at f96ca304b: green); mutationCoverageManifest TOTALITY (figures' two files, ruled).
After the listing: 5 red.

### The chair's rulings to JOINER 6 (sent 08:37Z, read 09:21Z)
1. Figures' four in tests/components are FIGURES 3's (its amend's unit 5: it measures whether the owner's view moved; no
   re-record); they come inside step 9.
2. Player-files' four in tests/lint go to a new builder, JOIN-DEBTS (`lane/join-debts-2026-12-06`, cut from this tip): the
   erosion row triaged first, only what each walker's own door opens, any re-freeze of a stored hash left for the owner's
   signature. The joiner re-keys and re-freezes nothing. Its sha comes later: step 10, after figures' amend.
3. None of the eight blocks a step.
4. After step 8, part E's whole-directory runs on the step 8 tree, so steps 9 and 10 are read against a fresh floor:
   started 09:21Z in a scratch worktree at 17ed3c69f2 (step 8 + the census listing + JOINER 5's close).

### FOURTH JOIN STEP 8b 7087d60b70 (written 09:45Z; the reader census listing da060252e)
The chair's word (09:22Z): step 8 ACCEPTED; JOINER 5's close read, its figures stand as named; the reader census's site
LISTED with player-files' file arms once a mutant proves it; the case file stays red by ruling (its cure is SERVER-VEIL's
unit 2, after step 9); step 8b now; part E on the tree with 8b in (the E run started at 09:21Z on the step 8 tree was stopped
at 09:26Z, before any directory finished, and is superseded).
| step | lane @ sha | merge commit | conflicts | gate at the merge |
|---|---|---|---|---|
| 8b | veil-cure-2 @ 985bb55ee4 (VEIL-CURE 2, accepted as built; a descendant of 9d13a030fb) | 7087d60b70 | none; its seven files arrive patch-equal to the lane's own diff (9d13a030fb..985bb55ee4), each checked | tests/security whole + mutationCoverageManifest + `tests/components/gallery/shareHidingSaidPlainly.test.jsx` (09:26:27Z to 09:40:34Z): 2,583 passed, 1 skipped, 5 red, no timeout (the push hook ran 09:26:56Z to 09:30:50Z beside it): the case file 2 (by ruling), veilMarksOnPlayersPage A and D (the site, listed below), mutationCoverageManifest TOTALITY (figures'). Its new guard `tieTextNamesNoWithheldTitle` and the components file green |

**Births across the merge (CONFIRMED, scratch harness, never committed):** 12 births (`j6-birth-<i>`, thorp to metropolis,
the criminal dial 80 on odd i) and a realm of all twelve: the players' record at rest of each and both export variants
(`buildWorldExport`, dm and player), hashed at the parent 37e727e790 and at 7087d60b70: 14 of 14 identical.

**The reader census's joined site, PROVEN THEN LISTED (da060252e):** `src/domain/display/playersFeedAtRest.js ::
playersFeedAtRest → veilChronicle`, with that one call hidden (the drop left to its display-form matcher alone), in scratch at
7087d60b70: `playerBookFeedAtRest` 3 red ("accepted: a line whose words are a hidden house's name is dropped ...", "real
campaigns: the lines a players' book drops are the accepted ones", "the houses: every name form, any case, dropped whole in
both places"); `playerExportFeedAtRest` 4 red (all its arms); restored, sha256 equal. Listed as a FILE_ARMS row naming both
files; A's count 2 -> 3; D follows (ARMS plus FILE_ARMS equal the census; the one file-held reader named); a new arm checks each
named file exists and reads the module. The file 20 of 20; the call hidden again reds A and D.

**tests/security after 8b and the listing, by name: 3 red** (the case file 2, by ruling; TOTALITY, figures', ruled).

### PART E on the step 8b tree 6a1029bdb3 (scratch worktree, one run at a time; written 11:48Z), each whole, by name, against the table at 120720d772
| directory | at 6a1029bdb3 | against 120720d772 / laid |
|---|---|---|
| tests/security (09:48:21Z to 10:01:52Z) | 2 red of 2,576 (1 skipped) | the case file 2 (`hiddenPowerAnyCaseOnHistoryTab`, by ruling: SERVER-VEIL unit 2). At 120720d772 this directory read 0 red at merge 6's Ruling 1; the export arm is now ZERO, the two census rows listed |
| tests/lint (to 10:17:35Z) | 22 red in 10 files of 3,483 | THE SAME 22 in 10 by name: the third join's 14 (proseWiringCensus 9, proseCorpusBytes 2, proseComposed 1, siteCoherenceRatchet 1, sovereigntyLightingContract 1); figures' 4 (tuningRegister 2, writerReach 1 `incomeSources on economicState`, TOTALITY 1: its two files); player-files' 4 (ruinFilterRoster 120 against 119; observedShapeReaders stale 4, the erosion row, reads 2193, identities 1551): JOIN-DEBTS, step 10. No new lane adds one |
| tests/components (to 10:33:38Z) | 5 red in 3 files of 3,632 | figures' 4 as laid (step 9, unit 5) + ONE NEW: `phoneChromeFloor.census` "each surface matches its registry row, and an owned surface may only shrink": ROUTE_BASELINE floored /create 625 -> 626, /settlements 870 -> 871, /realm 496 -> 497, /map 496 -> 497, /gallery 670 -> 671. LAID by runs of the file (a second scratch worktree): green at 120720d772, step 7 d40745dabc and step 8 8af568f3b9; red at step 8b 7087d60b70 and at VEIL-CURE 2's own tip 985bb55ee4; green at its parent 9d13a030fb. A STORED FIGURE, VEIL-CURE 2's: unit 2's line on the two owner share screens is one floored line more on each route that mounts them; its door is the file's own (re-measure, re-record the row in the same car, the cause named). Not re-recorded |
| tests/lib (to 10:34:49Z) | 1 red of 1,925 | the same: `saves.smoke` (figures'; step 9's fourth unit) |
| tests/pdf (to 10:38:50Z) | 0 red: 97 files, 710 of 710 | the same |
| tests/domain (to 11:24:25Z) | 8 red in 5 files of 21,182, 0 timeouts | THE SAME 8 in 5, all the third join's (editWorldFactResources 2, mergeLadderHeldKeys 3, townCartographyCalibration 1, worldFactRederive 1; governmentNameClassifiers127 F3, `institutionDescShown.js: 1 (listed 0)`) |
| tests/generators (11:48Z to 12:30:39Z; JOINER 6's row, received by the chair's message, scratch at 6a1029bdb3) | 11 red in 8 files of 3,489, 0 timeouts | THE SAME 11 in 8 as at 120720d772, all 11 titles on the pre-join shard lists (`docs/chair/2026-12-04/fifteenth/shards/PREJOIN/`), the golden-corpus family awaiting its one refresh: pipelinePinnedMode 3, pipelinePinnedChoosers 2, and one each in generationForkCensus, institutionBudgetPromise, nameHeldThroughAssembly, powerEconomyFreshness, rosterFinalUnderHeldRoster, x46NpcBand |
| `npm run build` (exit 0, 313 prerendered routes) + `VERIFY_DIST=1` tests/build (to 12:35:53Z; JOINER 6's row, received by the chair's message) | 13 red in 5 files of 634 (6 skipped) | JOINER 5's 13 in 5 at 120720d772, file for file (titles not compared): 8 edge-bundle rows (engineBundleReplay 3, engineServiceCore 1, engineServiceStoreParity 4), 5 byte ceilings (generationWorkerLazy 1, vendorPdfLazy 4); all 13 red at the third join already |

## JOINER 7 (took the branch at 8c8780c560; JOINER 6 reached its limit, its scratch lost)

### FOURTH JOIN STEP 10 9bbc3b648 (written 12:36Z; step 10 is merged before step 9 by the chair's word; the steps keep their names)
| step | lane @ sha | merge commit | conflicts | gate at the merge |
|---|---|---|---|---|
| 10 | join-debts @ 9bd1232d67 (JOIN-DEBTS, accepted as built; cut from 4fcae2b914) | 9bbc3b648 | none. The lane's seven files: five arrive byte-equal to the lane's own (the join had not touched them since 4fcae2b914); `scripts/mutation-coverage-manifest.json` (both sides touched) patch-equal to the lane's diff; the manifest parses; the sweep passes `bash -n` with 164 `check_caught` lines, #149 the lane's | below |

| run (each whole, at 9bbc3b648) | result | read by name |
|---|---|---|
| tests/lint (11:58:48Z to 12:16:45Z) | 18 red in 8 files of 3,483 | THE EXPECTED 18: the third join's 14 (proseWiringCensus 9, proseCorpusBytes 2, proseComposed A0b 1, siteCoherenceRatchet C1 1, sovereigntyLightingContract 1) and figures' 4 (tuningRegister 2, writerReach 1 `incomeSources on economicState`, mutationCoverageManifest TOTALITY 1: `figurelessRosterReadsEmpty`, `incomeMixFollowsPrintedShares`). GONE, as the lane says: observedShapeReaders SHRINK-ONLY, THE ERASURE GUARD, A1/A7, and ruinFilterRoster (120 = its pin). None added. (This seat's run also named `ledgerCitationIntegrity` at file level: the ledger ref `review-fixes-2026-07-08` was not yet fetched in this new container, a setup omission of mine; fetched, the file alone 10 of 10, 12:17:43Z) |
| `tests/security/playersFeedFactionIdTwin.test.js` (to 12:18:05Z) | 2 of 2 | green |
| tests/security (12:18:08Z to 12:36:00Z) | 2 red of 2,578 (1 skipped) | the case file 2 (`hiddenPowerAnyCaseOnHistoryTab`: "is in no string of the players' record at rest, in any letter case"; "the players' History tab prints it in no letter case"), BY RULING (SERVER-VEIL, step 11). Nothing else |

**THE SWEEP'S #147/#148 "TWICE" (the chair's ruling, from the debts seat's note): NOT FOUND, so NO COMMIT.** Read on
8c8780c560 (this branch at take-over), 4fcae2b914 (the debts lane's base), 9bd1232d67 (its tip), 8af568f3b9 and
7087d60b70: `scripts/mutation-sweep.sh` carries 163 `check_caught` lines (164 at the debts tip and at 9bbc3b648, the +1
being #149); no `check_caught` line and no `perl` plant line occurs twice; the headers #140 to #149 each occur once; the
worldExport plant (#147) and the map-share plant (#148) once each. Plants before: 163; after: 163 + #149 = 164; each number
#140 to #149 used once. (Low numbered headers that repeat, e.g. `# 1.`, `# 37.`, are numbered lists inside older comment
blocks, not plants: untouched.) CONFIRMED by grep on each tree. The ruling's act has no object here. THE CHAIR (12:41Z): the
reading stands; the ruling is WITHDRAWN; no commit. Step 10 ACCEPTED at 9bbc3b648.

### FOURTH JOIN STEP 9 041edb4d0a (written 15:04Z; the chair's message of 13:38Z; a builder (SERVER-VEIL) merges this tip)
| step | lane @ sha | merge commit | conflicts, and how each was resolved | gate at the merge |
|---|---|---|---|---|
| 9 | figures @ dbc24f982f (FIGURES AMEND BUILT; code 36f3b98969; base 1e1fcce499, the BUILT tip merged at step 4) | 041edb4d0a | ONE file, `scripts/mutation-sweep.sh`, two places, both sides kept: MUTATED_FILES (the join's `economicState.js` row, then the lane's `publicProseCompose.js`, `printedFigures.js`); the plants (the join's #143 to #149 unchanged, then the lane's four, renumbered after #149 in the lane's order, comment headers only). The sweep's added lines equal the lane's exactly, the headers apart; `bash -n` clean; 168 `check_caught` lines; each of the four plants' anchors matches once on the joined tree. The mutation manifest merged clean, patch-equal to the lane's diff, and parses; the lane's other seven files arrive byte-equal to its tip | below |

THE PLANT MAP, the lane's number -> the join's: #143 (the stamp's income mix follows the printed shares) -> **#150**; #144 (a
figureless roster reads as empty) -> **#151**; #145 (a players' row carries no figure but its printed share) -> **#152**; #146
(a roster with a fractional figure still prints) -> **#153**. Plants before: 164; after: 168; #140 to #153 each used once.

| run (each whole, at 041edb4d0a) | result | read by name against a190d50579 (step 10) |
|---|---|---|
| tests/security (13:39:54Z to 13:56:54Z) | 2 red of 2,582 (1 skipped) | the case file 2 (`hiddenPowerAnyCaseOnHistoryTab`), BY RULING (SERVER-VEIL). Nothing else; the lane's two new files and its two amended files green |
| tests/lint (13:56:54Z to 14:15:44Z) | 17 red in 7 files of 3,483 | step 10's 18 less ONE: mutationCoverageManifest TOTALITY is GREEN and names NO file (the lane's unit 1 gives `figurelessRosterReadsEmpty` and `incomeMixFollowsPrintedShares` their entries; the base's five the lane still saw were cured by the third join). The 17: the third join's 14 (proseWiringCensus 9, proseCorpusBytes 2, proseComposed A0b 1, siteCoherenceRatchet C1 1, sovereigntyLightingContract 1) and figures' 3 (tuningRegister 2, writerReach 1 `incomeSources on economicState`). None added |
| tests/lib (14:15:44Z to 14:16:51Z) | 0 red of 1,925 | `saves.smoke` cured (the lane's unit 4) |
| tests/domain (14:16:51Z to 15:03:41Z) | 8 red in 5 files of 21,182, 0 timeouts | THE SAME 8 in 5, all the third join's: editWorldFactResources 2, mergeLadderHeldKeys 3, townCartographyCalibration 1, worldFactRederive 1, governmentNameClassifiers127 F3 (`institutionDescShown.js: 1 (listed 0)`) |
The generators directory and the build wait for part E (the chair's word).

**Stored figures the lane names, as measured on the join's tree (NAMED, none re-recorded):**
| figure | on the join: old -> new | the lane's own reading | door / state |
|---|---|---|---|
| sovereignty lighting census, the estate's file count (`sovereigntyLightingContract` "THE CENSUS IS AN ASSERTION, NOT A SENTENCE", pinned 3,996) | 4,086 at 9bbc3b648 -> 4,088 at 041edb4d0a (+2: the lane's two new `tests/security` files) | 4,045 -> 4,047 on its own base | already red (the third join's); the file's own door, the census last; for the owner |
| the saved row's pinned shape (`tests/lib/saves.smoke.test.js`, `publicProse`) | `{ v, blocks, ownWords }` -> `{ v, law: 1, blocks, ownWords }` (the lane's re-pin; the test green on the join) | the same | moved by the lane's unit 4 (the chair's message); named for the owner |
| mutation sweep | 164 -> 168 plants; MUTATED_FILES +2 | #143 to #146 | renumbered #150 to #153 (above) |
| tuning ceiling, writer reach `incomeSources on economicState` | unmoved since step 4 | | still red by name, the owner's signing |

## Next
Step 9 done (041edb4d0a); step 10 ACCEPTED (9bbc3b648). WAITING for the chair's message with step 11's sha
(`lane/server-veil-2026-12-06`, its unit 3 built on this step 9 tip), then a likely step 12 (`lane/share-2026-12-06`, perhaps
migration 218). Part E once, after the last step: security, lint, domain, generators, lib, pdf, components; `npm run build` and
`VERIFY_DIST=1` tests/build; the reader map and the pdf-foot census.

## JOINER 8

Seated 2026-12-06 20:07 UTC. HEAD at seating: 209acefc40 (holds 209acefc40). Steps: 11 (server veil), then 12 (share).

### FOURTH JOIN STEP 11 d7cff3c6d (written 20:43Z)
| step | lane @ sha | merge commit | conflicts, and how each was resolved | gate at the merge |
|---|---|---|---|---|
| 11 | server-veil @ b76253a2a5 (SERVER-VEIL 5 BUILT; code 977b9eb3ad; base on the join 6a1029bdb3, 28 commits; migration 217) | d7cff3c6d | none. 26 files: 25 arrive byte-equal to the lane's tip; `scripts/mutation-coverage-manifest.json` (both sides) merged clean, patch-equal to the lane's diff, parses. The push hook passed (20:09:28Z to 20:12:08Z) | below |

THE PLANT MAP: the lane adds NO plant to `scripts/mutation-sweep.sh` (the file is untouched by it); its plants were executed by
hand and restored (its STATE), and its four new test files carry `rationale` manifest rows. Nothing renumbered; the sweep's
highest stays #153; plants 168.

| run (each whole, at d7cff3c6d) | result | read by name against step 9 (041edb4d0a) |
|---|---|---|
| tests/security (20:12:08Z to 20:28:49Z) | 0 red of 2,627 (1 skipped: `customContentLockOrder.postgres`, as before) | the case file's 2 (`hiddenPowerAnyCaseOnHistoryTab`: "is in no string of the players' record at rest, in any letter case"; "the players' History tab prints it in no letter case") GREEN, as the lane said; nothing added |
| tests/lint (20:28:49Z to 20:42:34Z) | 17 red in 7 files of 3,483 | THE SAME 17 in 7 by name: the third join's 14 (proseWiringCensus 9, proseCorpusBytes 2, proseComposed A0b 1, siteCoherenceRatchet C1 1, sovereigntyLightingContract 1) and figures' 3 (tuningRegister 2, writerReach 1 `incomeSources on economicState`). Green: mutationCoverageManifest (TOTALITY), migrationSearchPathPin, ledgerCitationIntegrity, observedShapeReaders, ruinFilterRoster. None added |

**Stored figures the lane names, measured on the joined tree (NAMED, none re-recorded; md5 of prosrc, first 8, the chain booted by `tests/security/migrationChainPglite.js :: chainDb` through 216 and through 217 in a scratch script):**
| figure | old -> new on the join | door |
|---|---|---|
| the sanitizer `_gallery_sanitize_public_json` | 359dc047 (216) -> edeb3732 (217) | logMask boots 216 and pins 359dc047 there (green); 217's own arms in `hiddenPowerAnyCase.pglite` |
| the chronicle projection `_gallery_public_chronicle_json` | 79d2e10a -> 10e350c0 | the same chain file's arms |
| the tile rows `_gallery_public_tile_rows` | 0ed52a46 -> e9dda7ec; `search_path=public` -> `public, pg_temp` | the chain file's B1 arm; `migrationSearchPathPin` |
| the fold `_gallery_fold_case` | absent at 216 -> f1471cd9 (the lane's 1e636936 -> f1471cd9 is its own unit F) | THE FOLD arm (217's literal read back and held against the client's) and `caseFoldEngineDifferences` |
| also moved / added | `_gallery_hidden_power_names` cb8a310f -> c1288e6c; `_gallery_mask_strings` 0012ecd5 -> e4b197f5; added `_gallery_mask_text` 0c554747, `_gallery_power_name` 86f20044, `_gallery_js_number_text` d37d9b00 (ACL owner only) | the chain file |
| the log mask's pins | logMask green (boots 216; the sanitizer pin 359dc047 holds) | `tests/security/logMask.pglite.test.js` |
| public functions on the chain | 423 at 216 -> 427 at 217 (the lane's "425 -> 427" counts from its own mid-lane 217) | the chain file's read-back; `functionGrantClasses.js` lists 427 |
| the grants register | KEPT_OPEN 3 -> 2, USER 82 -> 83 (NOBODY 74 -> 78: the four new helpers); the checker's ACL gains `authenticated` | `hostedDefaultGrants` (its KEPT_OPEN count pin, moved by the lane), `savedMapsGuardGrant.pglite` |
| the search-path baseline | one row out (`public._gallery_public_tile_rows`), the shrink direction | `migrationSearchPathPin` (green) |
| the estate's file count (sovereignty census, pinned 3,996, already red) | 4,088 at step 9 -> 4,092 at step 11 | `sovereigntyLightingContract` "THE CENSUS IS AN ASSERTION, NOT A SENTENCE"; the owner's |

### FOURTH JOIN STEP 12 582b51b56 (written 22:46Z; the timeout commit fb2f7f06c)
| step | lane @ sha | merge commit | conflicts, and how each was resolved | gate at the merge |
|---|---|---|---|---|
| 12 | share @ fdf90360b0 (SHARE 3 BUILT; code 61abc959d3; cut from the server lane at 1f0a10cdb2, so it brings its own 16 commits only) | 582b51b56 | ONE file, `scripts/mutation-sweep.sh`, one place (both sides appended plants after #148): both kept, the join's #149 to #153 unchanged, then the lane's four renumbered after #153 in the lane's order, comment headers only. The sweep's added lines equal the lane's own diff (from 1f0a10cdb2) headers apart; `bash -n` clean; 182 `check_caught` lines (+4); each of the four perl anchors applies on the joined tree (run on copies). The mutation manifest (both sides touched) merged clean, patch-equal to the lane's diff, parses. The other 21 files arrive byte-equal to the lane's tip. The push hook passed (20:46:37Z to 20:49:16Z) | below |

THE PLANT MAP, the lane's number -> the join's:
| lane's plant | where | join's |
|---|---|---|
| #159 the snapshot a map share makes prints a member's name where a name belongs | sweep | **#154** |
| #160 the living-world panel prints no save id | sweep | **#155** |
| #161 every snapshot the editor can make is stored | sweep | **#156** |
| #162 the party link prints a settlement by a name its page holds | sweep | **#157** |
| #163 the gallery detail's digest printed raw; #164 the predicate without the id's shape; #165 ids read without one letter case; #166 the digest printed with an id left; #167 a name with no id beside it printed as given | BY HAND (in no sweep file; executed and restored by the lane, its STATE) | no join number (rows kept here; the sweep's next free number stays #158) |
| unnumbered, by hand: the players' feed bypassed in the snapshot maker; arm (f)'s two planted readers; the War tab without its member names; the save's column back in the patch | BY HAND | no join number |
Plants in the sweep before: 168; after: 172; #140 to #157 each used once.

| run (each whole, at 582b51b56) | result | read by name against step 11 (d7cff3c6d) / step 9 |
|---|---|---|
| tests/security (20:49:16Z to 21:04:32Z) | 1 red of 2,651 (1 skipped, as before) | arm (f) of `playerFilesAtRest` ("every feed a players' audience reads passes through the players' feed: the census, with its count pin"), BY RULING (the feed lane cures it at step 13). Nothing else; the snapshot arm passed (10,978 ms at the old 20,000 ms limit) |
| tests/lint (21:04:32Z to 21:19:00Z) | 17 red in 7 files of 3,483 | THE SAME 17 by name as at step 11 (diffed title for title). None added |
| tests/lib (21:19:00Z to 21:19:54Z) | 0 red of 1,925 | the same |
| tests/domain, shards 1/4 to 4/4 (21:19:54Z to 21:58:21Z) | 8 red in 5 files of 21,182 (3 + 0 + 5 + 0) | THE SAME 8 in 5, the third join's: editWorldFactResources 2, mergeLadderHeldKeys 3, townCartographyCalibration 1, worldFactRederive 1, governmentNameClassifiers127 F3 (the file alone, after the runs: `institutionDescShown.js: 1 (listed 0)`, the same offender) |
No red is new after step 12, so none needed laying on the step 11 tree.

**THE TIMEOUT (the brief's one test edit), fb2f7f06c:** `mapShareSnapshotWithholds` "PLANTED: ..." set no limit and ran under the
config's 20,000 ms. tests/security whole on the joined tree, three runs with the default lifted (no time censored): 11,886 ms
(21:58:22Z to 22:13:36Z), 11,017 ms (to 22:28:59Z), 9,950 ms (to 22:44:12Z); each run otherwise read arm (f) alone. New limit
**60,000 ms** (five times the largest measure; three times the old limit the arm crossed on two lanes). The file alone after:
4 of 4; `testRatchet` and `pgliteHookTimeoutRatchet` 108 of 108.

**Stored figures:** the lane names none re-recorded and none risen (its STATE). On the join: the estate's file count
(sovereignty census, already red) 4,092 at step 11 -> 4,096 at step 12 (the lane's new files); door: that census, the owner's.

## Next (JOINER 8)
Steps 11 and 12 done. WAITING for the chair's message: step 13 (`lane/feed-cure-2026-12-06`, which cures arm (f)), step 14
(`lane/figures-2026-12-05`), the server lane's unit 3 as its own step; then part E once (generators, build and byte ceilings,
components, pdf).

## JOINER 9 (the seventeenth chair's joiner seat; start file `docs/chair/2026-12-08/seventeenth/prompts/START-JOINER-9.txt` on the record at a55d814327)

Seated 2026-12-08 15:55 UTC. HEAD at seating: c0a157a5ce9f7d31f8b5f7c38c6a67b1f9fdab63 (= the brief's). Set up: `npm ci`, unshallowed,
the ledger ref fetched. Both lane tips equal the remote (`git ls-remote`, 15:56Z). Scratch base worktree `/home/user/wt-base`
(detached, node_modules linked; not committed).

### THE DOORS STEP, merges 1 and 2 (written 16:00Z)
| merge | lane @ sha | merge commit | conflicts, and how each was resolved | gate at the merge |
|---|---|---|---|---|
| D-draw | doors-draw @ 87863c1aab | 009560097b | none. 51 files: 50 arrive byte-equal to the lane's tip; `scripts/mutation-coverage-manifest.json` patch-equal to the lane's diff, parses | the lane's 24 test files (every test file it adds or changes) + mutationCoverageManifest (15:56:48Z to 15:57:08Z): 25 files, 267 of 267, exit 0 |
| T-4e | — | 285f817499 | `tests/store/customContentReaders.walker.test.js`, a comment only: the header's sentence "Its basename avoids the mutation manifest's name pattern: the row a walker of that name would owe is in a file this lane does not hold." struck. sha256 ffec9749e8dd6d59…cc4fe30 -> ca7149dcca48fe02…56bad3cd (after the hook's eslint pass, unchanged) | the file + mutationCoverageManifest: 15 of 15 |
| D-works | doors-works @ f67d36ac37 | b8c272c0bd | ONE, `tests/components/launchLock.upsells.test.jsx` (each lane its own double of the doors' registry). ONE double kept, the works lane's (`DOORS_OPEN.names` through `tests/helpers/openDoors.js`, identical on both lanes); the draw lane's four arms (PlaceInRegionCard teaser, DeityAssignmentPanel free and lapsed renew, EventComposerDeityField) set `DOORS_OPEN.names = ['realm', 'custom-content']` (exactly the set its own double opened); its reset kept as `beforeEach(() => { DOORS_OPEN.names = null; })`; the works arm's `onTestFinished` as written. No `expect` line of either side touched. Count: 12 of 12 at the draw tip, 12 of 12 at the works tip (12 of 12 at c0a157a5ce), 12 of 12 merged. Mutants (restored, sha256 equal): the draw's PlaceInRegionCard arm unopened 1 red (that arm); the works' FaithSection arm unopened 1 red (that arm). The other 49 files equal the works tip but the manifest, patch-equal to the lane's diff (its doors' mounts row came in at D-draw, once, from DOORS 1), parses | the lane's 13 test files + mutationCoverageManifest (ended before 15:59:49Z): 14 files, 195 of 195, exit 0 |

**THE FOUR PINS** (`tests/build/engineServiceStoreParity.test.js`), by name: "generate: the bundle's birth for the wire body equals the
local core on the store's request, stamp included"; "generate: an account that may customize, with custom content turned off —
neither side stamps"; "derive: the remote re-derivation of a store-born world equals the local one"; "regenSection: the bundle's
passes over the wire body equal the local passes over the store-born world". RED ALIKE, 4 of 4, at c0a157a5ce (scratch), after
D-draw, and after D-works. The stale bundles' (the base's): NAMED for the rebuild at the final tree (W-138). The merges add none.

**The chair's word (T-13, 16:08Z):** merges 1 and 2 ACCEPTED; the four pins accepted as the stale bundles', NAMED for the rebuild.
THE ORDER CHANGED: D-guide third (cut from the mark's commit 748421724a on the cures lane), then D-cures and D-doors.

### THE DOORS STEP, merge 3 (written 16:09Z; first stamped 16:13Z in error)
| merge | lane @ sha | merge commit | conflicts | gate at the merge |
|---|---|---|---|---|
| D-guide | doors-guide @ 9fe9ff85571c (DOORS 15 BUILT; merge base 1cdf61283b; 12 commits, the mark's 748421724a among them) | 149b642c5c | none. All 22 files the lane changes from 1cdf61283b arrive byte-equal to its tip; it touches neither the manifest nor the sweep | the lane's 10 test files (its sites walker `doorsGuideSites` among them) + mutationCoverageManifest + `doorMounts.walker` (16:07:09Z to 16:07:19Z): 12 files, 57 of 57 |

**The two walkers DOORS 15 measured** (`tests/lint/negativeAssertionAnchor.walker.test.js`, `tests/lint/sovereigntyLightingContract.walker.test.js`),
read on the joined tree 149b642c5c (16:07:30Z to 16:07:38Z): 3 red of 43. The offenders listed by two temporary probe copies of the
walkers (a print added, deleted at once, `git status` clean after). Each lane's tip read alone (the two files, in `/home/user/wt-base`):
| arm | on the join | by file, with its lane (CONFIRMED red at that lane's own tip) |
|---|---|---|
| anchor walker, "no NEW un-anchored negative" (green at c0a157a5ce) | 5 files | `tests/components/doorMounts.walker.test.js` lines 111, 112, 124 (DOORS 1's; red at 1cdf61283b, the guide tip, the works tip, the draw tip; the doors lane anchors it, 26ed3c53 there); `tests/components/customContentDrawComposer.test.jsx` 116, 117, 118, 124, 125, `tests/components/deityAssignmentPanel.test.jsx` 100, 160, 181, 193, 221, `tests/store/customContentDrawRemote.test.js` 104, 105, 106 (DOORS-DRAW's: 4 files red at 87863c1aab); `tests/components/doorsWorksRows.test.jsx` 143, 158 (DOORS-WORKS': 2 files red at f67d36ac37) |
| sovereignty, "EACH-FAMILY PARK DEBT ONLY SHRINKS" (106 at c0a157a5ce, the ceiling) | 108 | +`tests/components/doorMounts.walker.test.js` (DOORS 1's; 107 at 1cdf61283b and at the guide and works tips) and +`tests/store/customContentDrawRuntime.test.js` (DOORS-DRAW's; 108 at 87863c1aab). No other file enters or leaves the list |
| sovereignty, "THE CENSUS IS AN ASSERTION" (already red) | the estate's file count 4,117 (4,096 at c0a157a5ce) | the doors' new files; the owner's signing; NAMED, not moved |

**The chair's word (T-17, T-19; read 16:24Z):** merge 3 ACCEPTED. The walkers' debts are T-2's, not a merge's: the mounts walker's
anchors clear at D-doors (26ed3c53 there), its `test.each` park goes to DOORS 14 in its own lane; the draw and works lanes' five test
files go to DOORS 18 (`lane/doors-debts-2026-12-08`, cut from 21297794ce), to come as one more merge, D-DEBTS. ORDER: D-cures;
D-doors (with it, the readers' walker's header line 2, its own commit); D-debts; THEN the one set of runs, whose table is also the base
of the site rebuild's lanes (every red with its owner).

### THE DOORS STEP, merge 4 (written 16:27Z)
| merge | lane @ sha | merge commit | conflicts, and how each was resolved | gate at the merge |
|---|---|---|---|---|
| D-cures | doors-cures @ 45d080a126 (DOORS 16 BUILT d455bffc57 + its record commit; merge base 748421724a, the mark's commit, in since D-guide) | a3e45a3512 | ONE, `scripts/mutation-coverage-manifest.json`: both sides appended one row after the doors' mounts walker's (the join's `tests/store/customContentReaders.walker.test.js`, the lane's `tests/components/doorSites.walker.test.js`). Both kept, the join's first; parses; the merge's diff of the file against the join equals the lane's own diff (sorted lines). `src/copy/en.js` (both sides) merged clean, patch-equal to the lane's diff. The other 36 files equal the lane's tip | the lane's 7 test files + mutationCoverageManifest (16:25:09Z to 16:25:22Z): 8 files, 68 of 68. Then the guide's 10 files again (the cures lane changed the mark after the guide's base): **1 red of 36**, below |

**A RED OF TWO LANES (no conflict; neither tip shows it):** `tests/components/doorsGuideLivingWorld.test.jsx` "the two Realm buttons are
withheld, the mark stands under the head and after the rung": `expected 'rgb(217, 181, 102)' to be 'rgb(201, 162, 76)'` at line 61.
The guide's test (DOORS 15, green at 9fe9ff8557, cut from the mark's commit) pins the mark's colours as `GOLD` on dark (line 61) and
`GOLD_TXT` on light (line 66); the cures lane (DOORS 16, d455bffc57) changed `src/components/UnderDevelopmentMark.jsx` to `GOLD_B` on
dark and `GOLD_TXT_PAINTED` on light ("the mark's two golds by measure"). The other nine guide files green. Not cured here.

**THREE REDS CALLED "THE BASE'S" (the chair's item 5), each file alone, at c0a157a5ce (scratch) and at a3e45a3512:**
| file | at c0a157a5ce | at the tip | first commit of the fourth join that reds it (by `git log --first-parent 675c51380d..` on the files it reads) |
|---|---|---|---|
| `tests/copy/landingProseGrounding.test.js` "the realm body narrates the advance timeline the fixture carries" (no "uathach o'neill shields their people" beat) | red, 1 of 12 | red, the same | NONE: the files it reads (`src/copy/landing.js`, `src/components/home/landingFixture.js`) are untouched by the join until D-cures (which leaves it red). The fixture was last re-derived at 64fcebd4dc (2026-12-05, the third join's door, seed lf-033), an ancestor of 675c51380d: the third join's |
| `tests/copy/voiceMechanics.test.js` "per-file JSX debt exactly matches the baseline"; "total JSX debt never grows past its committed budget" (`src/components/gallery/CampaignStatePanel.jsx`: bang 0 -> 2; total 2 against 0) | red, 2 of 33 | red, the same | **582b51b569, step 12 (share @ fdf90360b0)**: the only join commit touching that file (+177 -16); the baseline and the test untouched by the join |
| `tests/docs/docCounts.test.js` "ARCHITECTURE.md states the real migration count" (`ARCHITECTURE.md` line 269 says 215) | red, 215 against 217 | red, the same | **32c9de348e, step 3 (log-mask, migration 216)**: 215 files at 675c51380d (green), 216 at 32c9de348e; 217 from d7cff3c6d4 (step 11, server-veil). `ARCHITECTURE.md` untouched by the join |

**The chair's word (T-20, read 16:30Z):** wave 0 of the site's rebuild joins now, three lanes closed and accepted by the sixteenth chair
(W-68, W-72, W-74, W-75), merge base fcc2894aa7: S-0a, S-0b, S-0c, consecutive, after D-cures and before D-doors and D-debts. A conflict
outside the two registers is a STOP; a door test that reds is a STOP. After each: the lane's own test files, `doorSites.walker`,
`doorMounts.walker`; and here also mutationCoverageManifest and every test file the four doors lanes merged so far add or change (48 files).

### WAVE 0 OF THE SITE'S REBUILD (written 16:41Z; first stamped 16:42Z in error)
| merge | lane @ sha | merge commit | conflicts, and how each was resolved | gate at the merge |
|---|---|---|---|---|
| S-0a | site-defects-a @ 3676c824e5 | 6977295b99 | ONE, `scripts/mutation-sweep.sh`, two places, both kept, the join's first: MUTATED_FILES (+9 rows) and the plants (the lane's fifteen "SITE-DEFECTS A, Pn" plants, unnumbered, unchanged). Added lines equal the lane's; `bash -n` clean; 172 -> 187 `check_caught`; each of the 15 perl anchors applies on the joined tree (run on copies). Both-sides files merged clean, each patch-equal to the lane's diff: the manifest, `src/App.jsx`, `src/components/CommandPalette.jsx`, `src/copy/en.js`, `src/lib/seo.js`; the rest equal the lane's tip | its 20 test files + the two walkers + the manifest test (16:31:31Z to 16:31:42Z): 23 files, 147 of 147. The doors' 48: 462 of 463, the one red the D-cures red below |
| S-0b | site-defects-b @ e51af968ba | d00d344504 | ONE, `scripts/mutation-coverage-manifest.json`: both inserted rows at the head of "invariants" (the join's eight veil and server-veil rows, the lane's two copy rows); both kept, the join's first; parses; the merge's change of the file equals the lane's diff. Both-sides files clean and patch-equal: `src/copy/en.js`, `src/design/tokens.js`, `tests/components/postGenCoach.test.jsx`. No sweep plant | its 22 test files + the two walkers + the manifest test (16:32:45Z to 16:33:05Z): 25 files, 233 of 234, the one red below. The doors' 48: as after S-0a |
| S-0c | site-defects-c @ ff360fee11 | **318729abca** (pushed 16:39Z; the sha sent to the chair at once) | ONE, `scripts/mutation-sweep.sh`, two places, both kept, the join's first: MUTATED_FILES (+9 rows) and the plants: the lane's eleven, numbered #149 to #159 on its base, RENUMBERED #158 to #168 in its order (comment headers only). Added lines equal the lane's, headers apart; `bash -n` clean; 187 -> 198 `check_caught`; #140 to #168 each used once. Both-sides files clean and patch-equal: the manifest, the sweep, `CompendiumPanel.jsx`, `compendium/CatalogTabs.jsx`, `gallery/GalleryCampaigns.jsx`, `howto/AboutManifesto.jsx`, `src/copy/landing.js` | its 19 test files + the two walkers + the manifest test (16:39:20Z to 16:39:37Z): 22 files, 119 of 119 (`landingProseGrounding` among them: GREEN now, the lane's P40 re-grounds `realm.body2` on the third join's fixture). The doors' 48 (to 16:40:13Z): as after S-0a |

THE PLANT MAP (S-0c), the lane's number -> the join's: #149 P10 Pricing sells the living realm as the code runs it -> **#158**; #150 P1
legal links -> **#159**; #151 P11 gallery search first in keyboard order -> **#160**; #152 P12 filter chip names -> **#161**; #153 P18
compendium hub two columns on a phone -> **#162**; #154 P19 a tier entry lands on its own row -> **#163**; #155 gallery population and
votes -> **#164**; #156 P34 gallery hub back link -> **#165**; #157 P35 compendium search boxes -> **#166**; #158 P36 one covenant name ->
**#167**; #159 P38 Thorpe -> **#168**. Plants before: 172; after the three: 198.

**THE RED IN S-0b's OWN FILE, LAID (not new):** `tests/components/phoneChromeFloor.census.test.js` "each surface matches its registry row,
and an owned surface may only shrink". Green at S-0b's tip (its rows re-recorded there). Red at c0a157a5ce with 5 rows (VEIL-CURE 2's +1
floored line on /create, /settlements, /realm, /map, /gallery, named at step 8b); red after D-draw and at every doors tip and DOORS 1
(1cdf61283b) with 7 (+ /realm roots 2 -> 3, /map roots 2 -> 3: DOORS 1's realm door, the doors lane's stored figure). After S-0b: the
same 7 against the lane's re-recorded rows (/create 624 -> 625, /settlements 869 -> 870, /realm roots 2 -> 3 and floored 496 -> 497, /map
the same, /gallery 669 -> 670). Not re-recorded. Owners: VEIL-CURE 2 (the +1 floored rows) and the doors lane (the roots rows).

**THE D-CURES RED, still the only door red:** `doorsGuideLivingWorld` (above). No door test reds after S-0a, S-0b or S-0c.

**WORDS THE WAVE CHANGED WHERE THE JOIN OR A DOOR ALSO WORKS (for the words builders):** no hunk of any of the three lanes touches or
abuts (3 lines) a hunk of the join's side in the same file. Lane strings: S-0a `src/copy/en.js` auth.resetPageSubtitle, the reset page's
prose and failed, confirm-email expired, goSignIn ("Go to Sign In" -> "Go to sign in"), the verify page's failed, account.subscriptionHeading
("Subscription & Credits" -> "Subscription", rendered by `AccountSubscriptionSection.jsx` and `AccountPage.jsx`). S-0b `en.js` the
not-found body (" or the link that sent you here may have gone stale" -> " or the link may have gone stale"), dossierFirstCallouts and
firstDossierCallouts REMOVED. S-0c `src/copy/landing.js` realm.body2 (re-grounded) and `src/copy/pricingPage.js` band2.serviceLine (new
text). Where a door meets them: `PricingPage.jsx` renders band2.serviceLine followed by the Realm's mark (`UnderDevelopmentMark
doors={DOOR.REALM}`, D-cures); `LandingBelowFold.jsx` renders realm.body2 under the realm stop's block mark (D-cures). Lane C's visible
strings in files the doors also changed: `AboutManifesto.jsx` band title "The covenant" -> "The Portability Covenant" (DOORS 7 marks a
sentence there); `CompendiumPanel.jsx` search boxes "Search catalog"/"Search..." -> "Search this section", "Search custom content..." ->
"Search custom content" (DOORS 1's doors there); `CatalogTabs.jsx` the tier word through SIZE_LABEL ("Thorpe"; DOORS 10 marks there).
Stale copy noticed, not touched: `src/components/organic/samples/fixtures.js` still holds the old serviceLine text.

**For the one set of runs:** S-0c changes `src/domain/compendium/searchIndex.js` and `tests/domain/compendiumSearchDrift.test.js`, so
`tests/domain` runs in four shards.

**The chair's word (T-23, queued 16:36Z, read 16:45Z):** merge 4 ACCEPTED. D-doors straight after S-0c; the words builders are cut
from the tip that holds S-0a, S-0b, S-0c AND D-doors (the sha sent at once). The mark-colour red goes to DOORS 18 inside D-debts. Owners of
item 5 (RULED): `landingProseGrounding` the landing's words builder (green since S-0c); `voiceMechanics` the shell's words builder;
`docCounts` this seat's, ONCE, at the final tree; the four parity pins the final tree's (W-138).

### THE DOORS STEP, merge 5 (written 16:50Z)
| merge | lane @ sha | merge commit | conflicts | gate at the merge |
|---|---|---|---|---|
| D-doors | doors @ 36462b8f00 (DOORS 14 BUILT 1e3593a5bb + its STATE commit; merge base 1cdf61283b) | 228919a16f | none. 43 files: 42 equal the lane's tip; the manifest (both sides) patch-equal to the lane's diff, parses; the sweep untouched (198 `check_caught`) | its 8 test files: 7 + doorSites.walker + mutationCoverageManifest (16:48:47Z to 16:48:54Z): 9 files, 67 passed, 1 skipped (`accountGalleryLazy` "build: the Account page's static closure names none of the six chunks", it reads `dist`: read in the build run); `tests/security/accountShareEnd.pglite.test.js` alone: 8 of 8. Every doors test file (54, the five lanes) (to 16:49:41Z): 480 passed, 1 skipped, 1 red, the mark-colour red (DOORS 18) |
| header | — | e5ce0621e7 (pushed 16:48Z; the sha sent to the chair at once) | `tests/store/customContentReaders.walker.test.js` line 2, a comment: "customContentReaders.test.js" -> "customContentReaders.walker.test.js". sha256 ca7149dcca48fe02… -> b3025f3c8b93bf00… | the file 5 of 5 |

**The two lint walkers after D-doors, by name** (16:49:41Z to 16:49:48Z; probe copies, deleted at once):
| arm | after D-doors | by file and lane |
|---|---|---|
| anchor walker "no NEW un-anchored negative" | 5 files | `doorMounts.walker` LEFT (D-doors cured it). Still: DOORS-DRAW's 3 (`customContentDrawComposer` 116-118, 124, 125; `deityAssignmentPanel` 100, 160, 181, 193, 221; `customContentDrawRemote` 104-106) and DOORS-WORKS' 1 (`doorsWorksRows` 143, 158): D-debts. NEW TO THE JOIN at S-0b: `tests/components/surveyorDoorPress.test.js` line 34 (SITE-DEFECTS B, its commit dfbe334d1e; red at the lane's own tip e51af968ba, green at its base fcc2894aa7); the walker was already red on the join, so no green test was turned red |
| sovereignty "EACH-FAMILY PARK DEBT" | 107 (ceiling 106) | `doorMounts.walker` LEFT. Still: `tests/store/customContentDrawRuntime.test.js` (DOORS-DRAW: D-debts) |
| sovereignty census | 4,159 (4,096 at c0a157a5ce) | the owner's signing; NAMED, not moved |

### D-DEBTS (1) AND (2) (written 18:38Z)
The chair (16:53Z, 16:57Z): D-debts merges in parts; the one set of runs starts after (2), not before.
| merge | lane @ sha | merge commit | conflicts | read at the merge |
|---|---|---|---|---|
| D-debts (1) | doors-debts @ eec9dfaa48 (DOORS 18 BUILT 88c69e0d7a; base d455697c1a) | 94af04e787 (pushed 16:58Z) | none; all 10 files equal the lane's tip (6 test files, its STATE and tools; nothing under src) | the six files + the anchor and sovereignty walkers (16:54:27Z to 16:54:36Z): the six green, `doorsGuideLivingWorld` GREEN (the mark's golds re-pointed), the park arm GREEN at 106 (the same 106 files as at c0a157a5ce, by probe), the anchor walker ONE file: `surveyorDoorPress.test.js` line 34 (S-0b's), the census 4,159 |
| D-debts (2) | doors-debts @ f5fb5ef27c (DOORS 18's second close; it holds 58358e2b8b merged) | **1aeee92d6a** (pushed 17:16Z; THE TREE OF THE RUNS) | none; every file equal to the lane's tip | the anchor walker + `surveyorDoorPress` (17:12:55Z to 17:12:58Z): 11 of 11; the anchor walker's list EMPTY |
(A first start of the runs at 16:58Z on 94af04e787 was stopped at 16:59Z by the chair's word, nothing read; a second at 17:16Z was stopped at once to split it into three parts under the two-hour background limit.)

## JOINER 9 CLOSE (written 18:38Z; the chair's word of 18:08Z: this seat's context passed the 300k line; JOINER 10 takes the join from here)

**THE JOIN'S TIP: 1aeee92d6a** (+ this STATE commit). Merges done by JOINER 9, in order (each `git merge --no-ff`, each pushed, every row above):
D-draw 009560097b; T-4e strike 285f817499; D-works b8c272c0bd; D-guide 149b642c5c; D-cures a3e45a3512; S-0a 6977295b99; S-0b d00d344504;
S-0c 318729abca; D-doors 228919a16f; the readers' walker header e5ce0621e7; D-debts (1) 94af04e787; D-debts (2) 1aeee92d6a.

**NOT DONE, FOR JOINER 10 (the chair's order of 18:08Z):** (1) D-DEBTS (3): `lane/doors-debts-2026-12-08` at 42626583b7, accepted whole by the
chair: beside the banked row of `tests/lint/presumedThings.widened.register.json` (`src/components/generate/PlaceInRegionCard.jsx`, under
`after-base: site-library-2026-12`) it changes `src/components/UnderDevelopment.jsx`, DELETES `src/styles/underDevelopment.css` and changes
`tests/components/underDevelopmentDoors.test.jsx` (the squared panel). After it: `tests/lint/presumedThings.walker.test.js` and
`node scripts/presumed-things-door.mjs --check` by name; push; the sha to the chair in one line. (2) Parts 2 and 3 of the one set of runs,
NOT STARTED: `tests/generators`; `tests/domain` in four shards (the merges touch `src/domain` and `tests/domain`: S-0b's
`guidanceRegistry.js`, S-0c's `compendiumSearchDrift.test.js`); `npm run build` then `VERIFY_DIST=1` tests/build (D-doors'
`accountGalleryLazy` build arm reads dist); the six e2e specs each alone (open-doors, landing-realm-capture, realm-herald-gate,
regional-causality, visual-polish, pinned-footer). (3) First paint (raw, gzip, Brotli) and the Account page's fetch beyond first paint, at
c0a157a5ce and at the joined tree: `node docs/chair/2026-12-05/sixteenth/fourth-join/tools/first-paint.mjs dist` after each build (the
base's in a detached scratch worktree at c0a157a5ce with node_modules linked). Nothing re-recorded. (4) Laying the new reds below at the base.
Whether part 1 must run again after D-debts (3) (it touches src/components) is the chair's: at least the test files that read
`UnderDevelopment.jsx` by name.

**THE COMMANDS.** `docs/chair/2026-12-05/sixteenth/fourth-join/tools/one-set-of-runs.sh` (parts 1, 2, 3; `RUNS_DIR=<scratch>`; each run
through `sh scripts/gate-tail.sh`, its log, its exit and a vitest json; one part at a time, in the background). Part 1 ran as
`sh one-set-of-runs.sh 1` on 1aeee92d6a, 17:16:51Z to 18:37:34Z. Its logs were in this container's scratch and are LOST to a successor:
every red is below by name.

**PART 1 ON 1aeee92d6a, every red by name** (base = c0a157a5ce; CONFIRMED = executed by a seat; PLAUSIBLE = from a record, not run here;
no new run at the base was made, by the chair's word):
| directory (time) | result | reds, by name: the file it names, and what is known |
|---|---|---|
| tests/components (17:16:51Z to 17:35:49Z) | 6 red in 4 files of 3,808 (524 files) | `dossierPhoneFloorAllViews` 2 ("every line in every tab clears its floor … at phone width"; "desktop is untouched — the SAME walk, pinned to DESKTOP_BASELINE"): FIGURES' stored figures (step 4: Systems/Power prose 32 -> 33, desktop 33 -> 34); red at the doors' base by DOORS 8's record (PLAUSIBLE red at c0a157a5ce). `pdfCureIncomeMixServed` 2 ("Cnocleigh, Yekegol, Mahapeth: the stamp reads the page's rows …"; "THE STANDING ARM …"): FIGURES' (step 4); the same record. `phoneChromeFloor.census` 1: CONFIRMED red at c0a157a5ce (5 rows, VEIL-CURE 2's +1 floored); 7 rows now (+ /realm and /map roots 2 -> 3, DOORS 1's; RULED: named, the owner's list). `silentFamilyRenders` 1 ("income silent, and powers silent: every tab renders, with no NaN …"): red at the doors' base by DOORS 8's record (PLAUSIBLE the base's) |
| tests/ui (to 17:40:58Z) | 1 red of 1,326 | `safetyReaderBytes` "each town's every reader surface hashes as pinned": the third join's (CONFIRMED at 675c51380d at step 5); PLAUSIBLE red at c0a157a5ce |
| tests/hooks (to 17:41:05Z) | 0 of 65 | - |
| tests/store (to 17:54:43Z) | 0 of 1,623 | - |
| tests/copy (to 17:55:41Z) | 2 red of 185 | `voiceMechanics` 2 (`src/components/gallery/CampaignStatePanel.jsx` bang 0 -> 2): CONFIRMED red at c0a157a5ce; step 12 (SHARE) 582b51b569; RULED to the shell's words builder. (`landingProseGrounding` GREEN since S-0c) |
| tests/design (to 17:55:51Z) | 0 of 268 | (the kill list's corner count, T-4 (c), green) |
| tests/lint (to 18:14:03Z) | 22 red in 11 files of 3,483 | STEP 12's 17 in 7, the same files and counts: proseWiringCensus 9, proseCorpusBytes 2, proseComposed A0b 1, siteCoherenceRatchet C1 1, sovereigntyLightingContract 1 (the census 4,159 against 3,996: the owner's), tuningRegister 2, writerReach 1 (titles not diffed one by one). NEW, 5 in 4 files: (a) `moduleScopeCwdRatchet` A4: tests/build 30 roots against 29 banked; PLAUSIBLE D-doors' new `tests/build/accountGalleryLazy.test.js:22` (`const ROOT = process.cwd()`, added b5d9a7860b, the only new tests/build file since c0a157a5ce). (b) `observedShapeReaders` 2: SHRINK-ONLY `{ violations: 1 }` and A1/A7 reads 2197 -> 2198 (identities 1552 unmoved): the file NOT named in the tail; UNLAID. (c) `presumedThings` 1 ("every source literal that names a thing declares it, or has its row"): `src/components/generate/PlaceInRegionCard.jsx` (DOORS-DRAW), cured by D-debts (3) per the chair. (d) `proseNumerics` 1: count 181 = 181; rows MOVED LINE only, in files the doors changed (`howto/LivingWorldTab.jsx` 188 -> 195 and 196 -> 203 (D-guide), `settlement/DeityAssignmentPanel.jsx` 304 -> 311 (D-draw), `settlement/FaithSection.jsx` 56 -> 57, 60 -> 61 (D-works), more rows after; also `home/LandingArtifacts.jsx`, `session/SessionMode.jsx` listed): PLAUSIBLE the doors lanes' line drift; the baseline's door is the file's own (regenerate once, review) |
| tests/security (to 18:36:23Z) | 1 red of 2,659 (1 skipped) | `playerFilesAtRest` arm (f) "every feed a players' audience reads passes through the players' feed: the census, with its count pin": BY RULING (the feed lane cures it at step 13), as at step 12 |
| tests/lib (to 18:37:34Z) | 0 of 1,929 | - |

**THE FOUR PINS** (`tests/build/engineServiceStoreParity.test.js`): 4 of 4 red alike at c0a157a5ce and after each doors merge; RULED the
final tree's (W-138). **docCounts** (`ARCHITECTURE.md` 215 migrations against 217; red since step 3, 32c9de348e): RULED the joiner's,
ONCE, at the final tree.

## JOINER 10 (the seventeenth chair's joiner seat; start file JOINER 9's, read as JOINER 10, with the chair's prompt of 18:48Z, which wins where they differ)

Seated 2026-12-08 18:55 UTC. `git rev-parse HEAD` at seating: 8558d1ead5232dd8f8a8ed99c845aae3570e98e9 (= the prompt's base; equal to the remote). Set up:
`npm ci`, unshallowed, the ledger ref fetched, the chair's record read-only at `../chair`. Units, in order: (1) D-debts (3); (2) lay the new lint
reds (no cure); (3) close, unless the chair names a further merge. Part 1 is NOT run whole again (RULED); parts 2 and 3 and first paint are
JOIN-RUNS 1's, not this seat's.

### UNIT (1): D-DEBTS (3) (written 19:02Z)
| merge | lane @ sha | merge commit | conflicts | read at the merge (each through `sh scripts/gate-tail.sh`, 18:56:37Z to 19:00:26Z) |
|---|---|---|---|---|
| D-debts (3) | doors-debts @ 42626583b7 (DOORS 18 BUILT b4238f51c5 + its STATE commit; 4 commits after f5fb5ef27c) | **e4118fcd94** | none; 7 files: 6 equal the lane's tip (blob ids), `src/styles/underDevelopment.css` DELETED as at the tip | `tests/lint/presumedThings.walker.test.js` 43 of 43, exit 0: **the PlaceInRegionCard red LEFT** (banked under `after-base: site-library-2026-12`); `node scripts/presumed-things-door.mjs --check` exit 0 (fresh 0, stale 0, first-register stale 0, banked 4629; strips fresh 0, stale 0, banked 108). The readers, by search (`components/UnderDevelopment`, `UnderDevelopment.jsx`, `underDevelopment.css`, `styles/underDevelopment` over tests, e2e, scripts): `underDevelopmentDoors`, `doorMounts.walker`; with the lane's own gate set `doorSites.walker`, `deepCraftKillList` and `shippedAssetLicence` (it walks shipped `.css`): 5 files, 52 of 52, exit 0. NOT run here: `VERIFY_DIST=1 tests/build/firstPaintNonJs` (reads dist; the build is JOIN-RUNS 1's) |

### UNIT (2): THE NEW LINT REDS, LAID (written 19:19Z; NO CURE here: a joiner merges and reads)
Each red read on the tip 1de0197595 (19:04:55Z to 19:06:44Z: 3 files, 4 red of 82) and then by name at the commit before and after, in a
detached scratch worktree, node_modules linked, one run at a time (19:11:13Z to 19:18:38Z; the runner checks the tree did not move under a run):
| red (by name) | brought by | before -> after (the test by name) | file and line | the smallest cure, for the lane |
|---|---|---|---|---|
| `moduleScopeCwdRatchet` A4 "NO GUARDED DIRECTORY CARRIES MORE MODULE-SCOPE WORKING-DIRECTORY ROOTS THAN BANKED" (tests/build 30 against 29) | DOORS 14 (`lane/doors-2026-12-06`), b5d9a7860b "the Account page loads none of the gallery's reading code"; on the join D-doors 228919a16f | lane 2606a29d52 6 of 6 -> b5d9a7860b 1 red of 6; join 5783ac411b 6 of 6 -> 228919a16f 1 red of 6 | `tests/build/accountGalleryLazy.test.js:22` `const ROOT = process.cwd();` | derive that file's root from `import.meta.url` (`join(dirname(fileURLToPath(import.meta.url)), '../..')`), the ratchet's own named cure; no count moved |
| `observedShapeReaders` 2: SHRINK-ONLY `{ violations: 1 }` and A1/A7 reads 2197 -> 2198 (identities 1552 unmoved) | DOORS-DRAW (`lane/doors-draw-2026-12-06`), 7a0b0c124a "DOORS STOP Part 2 (context): the draw closed while custom content is closed"; on the join D-draw 009560097b | lane 68f5c4e8a9 47 of 47 -> 7a0b0c124a 2 red of 47; join c0a157a5ce 82 of 82 (the three files) -> 009560097b the same 2 red (+ proseNumerics) | `src/store/settlementContentRuntime.js:39` (the new guard's `state.config?.useCustomContent !== false`; the old read at :65): `useCustomContent on config — 2 read(s); frozen ceiling is 1` (the gate, `node scripts/check-observed-shape-readers.mjs`, read-only, 19:06:53Z) | read `state.config?.useCustomContent` once (hoist :65's `enabled` above the :39 guard and use it in both), back to 1 read; no re-freeze. PLAUSIBLE (not executed here) |
| `proseNumerics` "path + line + category + snippet debt exactly matches the committed baseline" | three doors lanes, by line drift only: D-draw 009560097b (`settlement/DeityAssignmentPanel.jsx` 304 -> 311; 7a0b0c124a), D-works b8c272c0bd (`settlement/FaithSection.jsx` 8 rows: 56 -> 57 x2, 60 -> 61 x2, 242 -> 243, 246 -> 247 x2, 256 -> 257; fc2cd77b88), D-guide 149b642c5c (`howto/LivingWorldTab.jsx` 188 -> 195 x3, 196 -> 203; 301670e334) | join c0a157a5ce green -> 009560097b red (the vitest runs above); then the comparer at each step: 0, 1, 9, 13 rows moved, and 13 at every later merge to the tip | the 13 rows above (JOINER 9's "also LandingArtifacts, SessionMode" were diff context: neither moved) | NONE FOR A LANE: **A PURE MOVE.** At every join step from c0a157a5ce to the tip: live 181 = baseline 181, the multisets of (path, category, snippet) EQUAL (`tools/prose-numerics-move.mjs`, the test's own walk and scanner; the rows carry no other field). RULED: re-keyed ONCE by the joiner on the FINAL tree by the test's own scanner, if the multisets are still equal then. NOT re-keyed now |
**`presumedThings` LEFT with unit (1)** (the walker 43 of 43 at e4118fcd94).

## JOINER 10 CLOSE (written 19:19Z)
THE JOIN'S TIP: e4118fcd94 (D-debts 3) + the STATE and tool commits. No message of the chair's named a further merge before this close.
LEFT, for the seat that carries the join on: the merges the chair names, one at a time, each followed by the tests that read the merged files by
name; at the FINAL tree, the one set of runs once more (parts 2 and 3 and first paint are JOIN-RUNS 1's), the proseNumerics re-key (run the
comparer first; re-key only on "multiset equal: true"), docCounts ONCE, the four parity pins at the rebuild (W-138). The three lint reds above
go back to their lanes by the chair (two cures; the third is the joiner's re-key).

## JOINER 11 (the seventeenth chair's joiner seat; start file JOINER 9's, read as JOINER 11, with the chair's prompt of 19:3xZ, which wins where they differ)

Seated 2026-12-08 19:35 UTC. `git rev-parse HEAD` at seating: 8558d1ead5232dd8f8a8ed99c845aae3570e98e9 (a stale local branch: the
container's checkout lagged the remote); fast-forwarded the same minute, tree clean, to the prompt's base and the remote tip
**340c64f1e027662e471860ccb51ef6728242d133**. Set up: `npm ci`, unshallowed. Units, in order: (i) WORDS-B; (ii) the phone census's
live-route floor 28 -> 26, signed; (iii) the ground lane at a9b4c56beb with the legal pin's union. Runs by T-38: by name only, no directory whole.

### UNIT (i): WORDS-B (written 19:41Z)
| merge | lane @ sha | merge commit | conflicts | read at the merge (one `sh scripts/gate-tail.sh` run, 19:37:35Z to 19:40:14Z) |
|---|---|---|---|---|
| WORDS-B | words-build-b @ 7e8993ff8f (= the lane's remote tip at 19:36Z) | **a131416ffc** | none; one file both sides touched, `tests/lint/presumedThings.widened.register.json`, auto-merged and parses | 33 files by name, 373 passed, 3 failed, 6 skipped (382); 31 of 33 files green |

The 33 files: the lane's 19 changed test files that still exist (`tests/components/bountyPageWords.test.jsx` the lane deleted) and the
lane's STATE-B gate list by name: the door walkers (`doorSites`, `doorMounts`), `founderPurchasePathAbsent`, `privacyPolicyParity`,
`aboutCurrent`, `routeTitleContract`, `samenessCensus.walker`, `errorCopyBaseline`, `presumedThings.walker` (GREEN), `copyKeyResolution.walker`,
`prerenderRoutes`, `sitemap`, `metaShell`, `voiceMechanics`. The two red files, both the BASE's by STATE-B's own base reads, the merge adding none:
- `tests/copy/voiceMechanics.test.js` 2 of 33: `src/components/gallery/CampaignStatePanel.jsx` bang 0 -> 2 (WORDS-BUILD C's row, T-23).
- `tests/components/phoneChromeFloor.census.test.js` 1 of 9 (registry rows): /create floored 624 -> 625, /settlements 869 -> 870, /realm and
  /map roots 2 -> 3 and floored 496 -> 497, /gallery 669 -> 670 (STATE-B: "the base's, run at e5ce0621e7"). NOT SIGNED; they stay red by name.

### UNIT (ii): THE PHONE CENSUS'S LIVE-ROUTE FLOOR, SIGNED (written 19:50Z)
`tests/components/phoneChromeFloor.census.test.js`, the anti-vacuity arm's `ROUTES.filter((r) => r.roots.length > 0).length` floor. The census
has no door for it (a literal in an `expect`). The figure: **28 before WORDS-B, 26 after**; WORDS-B already lowered the literal (at 7e8993ff8f,
commented "for the owner's signing"), so this unit changes ONE comment: it now cites the signing, 2026-12-08 about 19:32 UTC in the chair's
chat, "Second I sign the two changes." The two routes that left: **`/covenant` and `/bounty`** (RULED-4 1.2; now redirects, roots 0). The file
read by name after: 8 of 9, the floor arm green; the one red is the registry-rows arm, unchanged from unit (i), NOT SIGNED (/create,
/settlements, /gallery floored +1; /realm, /map roots 2 -> 3, floored +1). Also moved by WORDS-B in that registry and NOT part of the signing,
said here only: /about/what-this-is floored 7 -> 6, /about/guide 13 -> 9, /covenant and /bounty rows roots 1 -> 0 (all green, the lane's re-measures).

### UNIT (iii): THE GROUND LANE (written 19:57Z)
| merge | lane @ sha | merge commit | conflicts | read at the merge (one `sh scripts/gate-tail.sh` run, 19:48:59Z to 19:51:50Z) |
|---|---|---|---|---|
| GROUND | site-ground @ **a9b4c56beb** (by the prompt, not the moving tip) | **914e0a84d3** | none (merge-tree dry run and the merge); `presumedThings.widened.register.json` auto-merged, parses; `scripts/mutation-coverage-manifest.json` parses | 12 files by name, 149 passed, 2 failed, 2 skipped (153); 10 of 12 files green |

THE LEGAL PAGES: the ground descends from WORDS-B's tip 7e8993ff8f (the merge base), so its two pages carry B's ruled words and add its own
(Privacy BM4, BM8, BM8b; Terms "We do not track email opens." -> "We do not track opens of these emails."). No sentence was changed by both lanes
apart: every legal change since the base is the ground's alone. The legal pin (`tests/copy/legalTextPin.test.jsx`, `tests/copy/pins/legal-terms.txt`,
`legal-privacy.txt`, new with the ground) is the ground's union, green.
THE APOSTROPHE (the chair's rule): Terms "within your plan's limits" -> "plan’s" in `src/components/legal/TermsPage.jsx` (sha256 8e104757…0c55 ->
453a719b…3403) and in the pin `tests/copy/pins/legal-terms.txt` (61f693f0…ddd6 -> ec438fb1…70a8): ONE character. The wave-0 pin
`tests/design/legalLinkInk.test.jsx` (sha256 of the printed text) moves with it, Terms c2851136…ba53 -> 18e0c1b4…ba00, its comment says why.
**ASKED OF THE CHAIR (19:4xZ), NOT DONE:** the Privacy page prints 0 curly and 8 straight (settlement's x2, message's, page's, browser's x2,
Stripe's, the free tier's). WORDS-B's Privacy printed "browser’s local storage" curly; the ground's rewrite of that sentence (BM row) printed it
straight. Curling all 8 would move the Privacy pin and legalLinkInk's Privacy hash by 8 characters; held for the ruling.
THE VERSION STAMP: not touched (signed 2 -> 3; set once at the final tree on the owner's day).

Green by name: the five legal tests (`legalTextPin`, `legalLinkInk`, `termsRefundsSection`, `privacyPolicyParity`, `founderPurchasePathAbsent`),
the grammar's own (`tests/design/siteGrammarSheet.test.js`, the one file under `tests` naming the sheet), the lane's `washOutlines`, `washWrapper`,
`viewGrounds`, and the merged files' readers `presumedThings.walker`. RED, both the GROUND LANE's (red alike on a9b4c56beb itself, read in a
detached scratch worktree, node_modules linked, 19:53Z; the merge adds none):
- `tests/copy/hallWordsPin.test.jsx` 1 of 1: the pin `tests/copy/pins/hall-words.txt` (new with the ground, taken at the wave-0 tip) line 5 holds
  "No chair has been taken yet. The Hall opens with its covenant, and the first name will be written into it by invitation."; the Hall prints
  "No chair has been taken yet." (the second sentence cut by the words pass before the ground's base; no tree here prints it).
- `tests/lint/mutationCoverageManifest.test.js` TOTALITY 1 of 10: `tests/design/siteGrammarSheet.test.js` (new with the ground) has no manifest entry.

### UNIT (iii-a): PRIVACY'S EIGHT APOSTROPHES (the chair's ruling (a), 19:42Z; written 20:05Z)
ONE commit of its own: Privacy's eight straight apostrophes curled; each changed character an apostrophe and nothing else.
`src/components/legal/PrivacyPage.jsx` 8124837917…d866 -> 021345d937…73b4 (6 lines, printed text only; no straight one left in its printed
words); the pin `tests/copy/pins/legal-privacy.txt` 96c6f44d42…9e88 -> f0ef8c93e4…afec (6 lines, 8 characters; 7,338 -> 7,354 bytes, a curly
mark being 3 bytes in UTF-8). **PROOF THAT NO LETTER MOVED:** with both kinds of apostrophe folded to the straight one, the pin before and the
pin after are byte-for-byte equal (`cmp` silent), both digests **96c6f44d427fea595823fd82d903deef46f9bdbfe1d77d6a0ab907e762819e88**. The same
fold on Terms' pin (a9b4c56beb against unit (iii)): equal, 793e5ba273d0…. `tests/design/legalLinkInk.test.jsx` Privacy sha256
2206269a…8bee -> bafdeb5d…cc45 (comment says why). Read by name after: the five legal tests and `siteGrammarSheet`, 6 of 6 files, 35 passed, 2 skipped.

**FOR THE OWNER'S LIST (typography, not wording; he is told and may strike it): the nine places, page by page.**
| page | section | the word |
|---|---|---|
| Terms | Your content | "within your **plan’s** limits" (unit (iii)) |
| Privacy | What we never collect | "captures a **settlement’s** structure" |
| Privacy | What we never collect | "when you open that **message’s** detail" |
| Privacy | Your consent and control (the crash-reports paragraph) | "the **page’s** address" |
| Privacy | Your consent and control (the crash-reports paragraph) | "your **browser’s** name" |
| Privacy | Your consent and control (the crash-reports paragraph) | "the **settlement’s** seed" |
| Privacy | Payments | "the ids that link your account to **Stripe’s** records" |
| Privacy | Cookies and local storage | "We use your **browser’s** local storage" (curly on WORDS-B; the ground's rewrite had made it straight) |
| Privacy | Deleting your data | "the free **tier’s** 3 saves" |

STRAIGHT DOUBLE QUOTATION MARKS PRINTED, COUNTED, NOT CHANGED (in each page's pin, the printed text): **Terms 0, Privacy 0**. (Terms prints 10
curly double marks; Privacy none of either kind.)

## JOINER 11 CLOSE (written 20:10Z)
THE JOIN'S TIP: 7dbe0128fa (WORDS-B, the signed floor, GROUND, Privacy's apostrophes) + this close. The page builders' seat: 954738e697 (sent
19:58Z); 7dbe0128fa differs from it only by the eight apostrophes and STATE. LEFT, for the seat that carries the join on: the two GROUND reds
(`hallWordsPin`'s stale line 5; the manifest's TOTALITY row for `siteGrammarSheet`) go to that lane by the chair; the base's reds as unit (i)
names them (voiceMechanics' CampaignStatePanel, phoneChromeFloor's five unsigned rows); the legal pages' version stamp (signed 2 -> 3) set once at
the final tree on the owner's day; everything JOINER 10's close left (the one set of runs at the final tree, proseNumerics' re-key, docCounts,
the four parity pins at the rebuild).

## JOINER 11, REOPENED (the chair's message of 20:01Z: units (iv) to (vi) after (a), if the context carries them)

### UNIT (iv): WORDS-A (written 20:20Z)
| merge | lane @ sha | merge commit | conflicts | read at the merge (one `sh scripts/gate-tail.sh` run, 20:06:05Z to 20:08:58Z) |
|---|---|---|---|---|
| WORDS-A | words-build-a @ **c2d0ad6af9** (= its remote tip at 20:05Z; the two cures the chair named, welcomeJourney's re-cast and the presumption-classes entry, are NOT on it: the rest comes later) | **293f7d447b** | none (merge-tree dry run clean); 7 files both sides touched, auto-merged: `scripts/lib/style-law-scan.mjs`, `src/components/HowToUse.jsx`, `src/copy/en.js`, `src/lib/routes.js`, `src/lib/seo.js`, `tests/copy/copy.test.js`, `presumedThings.widened.register.json` (parses) | 73 files by name, 839 passed, 7 failed, 6 skipped (852); 69 of 73 files green |

The 73: lane A's 32 changed test files that exist, the 44 test files that name the merged non-word files (`style-law-scan`, `HowToUse.jsx`,
`lib/routes.js`, `lib/seo.js`), and `presumedThings.walker`, `copyKeyResolution.walker`, `routeTitleContract`, `voiceMechanics`. The reds, by owner
(each placed by running the two lint/census files at 954738e697, 870074f279 and a9b4c56beb in detached scratch worktrees, 20:10Z to 20:16Z):
- `tests/lint/presumedThings.walker.test.js` 2 (fresh literal + stale row, ONE cause): `src/components/legal/PrivacyPage.jsx` row `f4e89b5733a0eac7`
  ("Telemetry never includes ..."). **THIS SEAT'S, from (iii-a) 7dbe0128fa**: the row is keyed by the sha-256 of the whole literal, and that
  paragraph's "settlement's" became "settlement’s"; green at 954738e697, red at 870074f279. Its snippet (the first 120 characters) is unchanged;
  the smallest cure is one re-key of that row by identity (reason `after-base: owner-129-s14` kept), through the register's door. NOT DONE: for the chair.
- `tests/components/phoneChromeFloor.census.test.js` 1: the base's five rows (unit (i)) AND, new to this read, **SITE-GROUND's** /privacy and /refunds
  `files COLLAPSED 5 -> 3`, `floored 2 -> 0` (red alike on a9b4c56beb; unit (iii) did not run this file, so it was not named then).
- `tests/copy/voiceMechanics.test.js` 2: the base's (CampaignStatePanel bang 0 -> 2).
- `tests/docs/architectureFreshness.test.js` 2: docCounts, 215 against 217 (the base's; RULED the joiner's at the final tree).
- `tests/components/welcomeJourney.test.jsx` not run: lane A's seat is re-casting it by the chair's ruling.

## JOINER 11 CLOSE, SECOND (written 20:24Z): the context line
THE JOIN'S TIP: 524c9f1f13 (merge 293f7d447b, WORDS-A at c2d0ad6af9). This seat's own estimate of its context nears the 120,000 line, so it closes
after (iv). LEFT, for the next seat, in this order: the presumedThings re-key of PrivacyPage's row f4e89b5733a0eac7 (this seat's red, if the chair
rules it the joiner's); (v) SITE-DEFECTS D at 42bf27da64; (vi) DOORS 20 at 6c9855bc5d (the remote tip at 20:05Z; the chair's prompt names 6c9855bc5);
lane A's two cures when the chair sends them. Then everything the first close above lists.

## JOINER 12 (the seventeenth chair's joiner seat; START-JOINER-9's rules, with the chair's prompt of 2026-12-08 ~20:25Z, which wins where they differ)

Seated 2026-12-08 20:27 UTC. `git rev-parse HEAD` at seating: 8558d1ead5232dd8f8a8ed99c845aae3570e98e9 (the container's stale local branch);
fast-forwarded the same minute, tree clean, to the remote tip and the prompt's base **ea155aa2ad4ceaf3ef29589b1842a4b0f01c5b25**. Set up: `npm ci`.
Units, in order: (1) the Privacy row's re-key; (2) lane A's remainder at ddcfaff3d5; (3) SITE-DEFECTS D at 42bf27da64; (4) DOORS 20 at
6c9855bc5d; (5) lane C at fcc5aa28ad; then one table of the join's reds by name. Runs by name only, no directory whole.

### UNIT (1): THE PRIVACY ROW'S RE-KEY (written 20:36Z) — commit **a6efa78b9a**
Through the register's own door (`scripts/presumed-things-door.mjs`), by identity. `--check` before (20:29Z): `fresh 1 · stale 1 · first-register
stale 0 · banked 4633`; the fresh `src/components/legal/PrivacyPage.jsx market 80a4e3c7cb63805f`, the stale `... market f4e89b5733a0eac7`, nothing
else. Then `--shrink` ("removed 1 stale rows, 0 stale rows of the first register and 0 stale strip sites") and `--bank 'after-base: owner-129-s14'
--base 7dbe0128fa --thing market` ("banked 1 rows ... (each stood at 7dbe0128fa)"; the base is the commit that changed the literal, as the reason's
own precedent 216d3ba94 was). The row: reason `after-base: owner-129-s14` word for word; snippet as the door writes it (the first 120 characters,
unchanged: "Telemetry never includes your private campaign text, NPC secrets, or personal notes. What you save to your account is st"); key
f4e89b5733a0eac7 -> **80a4e3c7cb63805f**. The door appends, so the row now stands second of the file's two.
| register | rows before | rows after | occurrences before | occurrences after |
|---|---|---|---|---|
| widened (`presumedThings.widened.register.json`) | 4,630 | 4,630 | 4,633 | 4,633 |
| first (`presumedThings.register.json`, untouched) | 743 | 743 | 745 | 745 |
sha256 of the widened register a62a5403…30b2 -> c4c38d72…ae52. `--check` after: `fresh 0 · stale 0 · first-register stale 0 · banked 4633 · strips
fresh 0 stale 0 banked 108`. **`tests/lint/presumedThings.walker.test.js` by name: 43 of 43, green** (20:31:59Z, exit 0). CONFIRMED.


### UNIT (2): LANE A'S REMAINDER (written 20:43Z)
| merge | lane @ sha | merge commit | conflicts | read at the merge (one `sh scripts/gate-tail.sh` run, 20:39:27Z, 148 s) |
|---|---|---|---|---|
| WORDS-A rest | words-build-a @ **ddcfaff3d5** (= its remote tip at 20:37Z; four commits beyond 293f7d447b's c2d0ad6af9: T-40 (1) 62fede92a, T-40 (2) 3101527a5, two STATE) | **a359917911** | none (merge-tree dry run clean; the merge) | 5 files by name, **92 passed of 92**, exit 0 |
The five: `tests/components/welcomeJourney.test.jsx` (re-cast by T-40 (1); first run on the join), `tests/lint/presumptionClasses.walker.test.js`
(T-40 (2)), `tests/lint/presumedThings.walker.test.js`, `tests/domain/bar6CultureLines.test.js`, `tests/domain/bar6SeamDesks.test.js`. All green. CONFIRMED.


### UNIT (3): SITE-DEFECTS D (written 20:52Z)
| merge | lane @ sha | merge commit | conflicts | read at the merge (one `sh scripts/gate-tail.sh` run, 20:45:41Z) |
|---|---|---|---|---|
| SITE-DEFECTS D | site-defects-d @ **42bf27da64** (= its remote tip at 20:37Z) | **d48d17aa1c** | none (merge-tree dry run clean; the merge); the lane touches 3 files: `GenerateWizard.jsx`, its new test, its STATE | 35 files by name, 313 passed, 2 failed, 5 skipped (320); 32 of 35 green, 1 skipped |
**What the lane carries:** P39 only (Create asks "Leave this draft?" before a mode change discards a signed-in unsaved draft). Its STATE line 6:
"P40 is not this seat's, the Account page is untouched and unmeasured." The prompt's "the Account page mounts no control that cannot work" is
NOT on this tip: said to the chair.
The 35, as the lane's STATE lists them: its new `tests/ui/createModeAsksBeforeDiscard.test.jsx` (GREEN, 4 of 4); its two walkers
(`negativeAssertionAnchor.walker`, `sovereigntyLightingContract.walker`); the 29 files that name `GenerateWizard` at the lane's base plus the
register's two readers (`presumedThings.walker`, `r3cRekeyedLinesTrue`); and `presumptionClasses.walker` (the 30th file naming `GenerateWizard`
on the join, since unit (2)). The two reds, each run alone at the pre-merge tip 15a9dfd50b (detached scratch worktree, node_modules linked,
20:49Z): red alike there, so THE MERGE ADDS NONE.
- `tests/lint/negativeAssertionAnchor.walker.test.js` 1: `tests/build/washOutlines.test.js` lines 78, 79, two un-anchored negative assertions
  (ceiling 0). **The GROUND lane's** (the file is its, 0e723c739, merged at unit (iii) 914e0a84d3; unit (iii) did not run this walker).
- `tests/lint/sovereigntyLightingContract.walker.test.js` 1: "the estate's file count moved": expected 3996; **4165 at 15a9dfd50b, 4166 after**
  (+1: the lane's new test file). The base's stale census (the lane read 4159 -> 4160 at its own base). A stored figure: NAMED, not re-recorded.
CONFIRMED.


### UNIT (4): DOORS 20 (written 20:58Z)
| merge | lane @ sha | merge commit | conflicts | read at the merge (one `sh scripts/gate-tail.sh` run, 20:52:05Z) |
|---|---|---|---|---|
| DOORS 20 | doors-cures-b @ **6c9855bc5d** (= its remote tip at 20:37Z) | **ab3d21fbce** | none (merge-tree dry run clean; the merge) | 14 files by name, 61 passed, 1 failed (62); 13 of 14 green |
The 14: the lane's 12 changed test files (its new `tests/components/doorsCuresShownTraditions.test.jsx`, the ten re-cast files, the readers'
walker `tests/store/customContentReaders.walker.test.js`), `tests/components/doorSites.walker.test.js`, and `tests/lint/negativeAssertionAnchor.walker.test.js`
(its STATE's anchor walker). All green but the anchor walker, whose one red is unit (3)'s, the same single violation: the GROUND lane's
`tests/build/washOutlines.test.js` lines 78, 79 (the merge adds none).
- **The doors' sites walker**: green; its tables `tests/helpers/doorSites/*.js` hold **47 sites** (customContent 11, guide 15, selling 10, works 11),
  unchanged by the merge (no table file in the lane's diff), as the lane's STATE says ("does not move").
- **The custom content readers' register** (`customContentReaders.walker`, green): **DRAW 6 -> 7, DISPLAY 9 -> 2**, CLOSED 16, MEASURED 9
  (40 -> 34 rows), counted on the join's file before (ab3d21fbce^1) and after; as the lane's STATE says it. The new DRAW row is
  `src/lib/customContentDraw.js` ("the library's traditions a town's pages show").
- The lane's STATE also names six reds at its base and tip, not its own (docCounts, dossierPhoneFloorAllViews, phoneChromeFloor.census,
  silentFamilyRenders, observedShapeReaders.walker, proseNumerics) and the sovereignty census (4159 -> 4160 at its base): read in the table after (5).
CONFIRMED.


### UNIT (5): LANE C (written 21:03Z)
| merge | lane @ sha | merge commit | conflicts | read at the merge (one `sh scripts/gate-tail.sh` run, 20:56:29Z) |
|---|---|---|---|---|
| WORDS-C | words-build-c @ **fcc5aa28ad** (= its remote tip at 20:37Z) | **4620d99921** | none; auto-merged `tests/copy/copy.test.js`, `tests/lint/presumedThings.widened.register.json` (parses), `tests/ui/frozenExportNoLiveRites.test.jsx` | 63 files by name, 733 passed, 1 failed, 6 skipped (740); 62 of 63 green |
The 63, as STATE-C's gates list them (C4-1, C4-2): every file of `tests/copy` named one by one (22), `copyKeyResolution.walker`,
`samenessCensus.walker`, `errorCopyBaseline`, `prerenderRoutes`, `metaShell`, `sitemap`, `presumedThings.walker`, `styleLaw.walker`,
`tests/components/surveyorConstructionPanel.test.jsx`, and the lane's 37 added or changed test files.
- **`tests/copy/voiceMechanics.test.js` alone, by name: 34 of 34, GREEN** (CONFIRMED: the join's two CampaignStatePanel reds are cured on the
  merged tree, as lane C's builder reported).
- `presumedThings.walker` green (the register auto-merged; the re-key of unit (1) stands). `styleLaw.walker` green. `surveyorConstructionPanel`
  green in this run (STATE-C names 2 to 3 of its arms red at its base; not red here).
- The one red: `tests/copy/hallWordsPin.test.jsx` 1 of 1, the Hall's words pin (GROUND's; with a seat, cured on the founders' page lane): not this seat's.
CONFIRMED.


### THE JOIN'S REDS AFTER (5), BY NAME (written 21:13Z)
ONE run of 120 files by name on the final tree abf124ea21 (21:02:34Z, 247 s): every file units (2) to (5) ran, plus every red JOINER 11 named
and every red the merged lanes' STATEs name (`phoneChromeFloor.census`, `architectureFreshness`, `hallWordsPin`, `mutationCoverageManifest`,
`docCounts`, `dossierPhoneFloorAllViews`, `silentFamilyRenders`, `observedShapeReaders.walker`, `proseNumerics`, `economicsTabFlow`):
**11 failed | 108 passed | 1 skipped files; 14 failed | 1,238 passed | 11 skipped tests.** Each of the 11 red files then run ALONE, on the final
tree and on the seating base ea155aa2ad (detached scratch worktree, node_modules linked): all 11 red alone on both. Where the two differ,
placed by the pre-(5) tip 692d26669e and lane C's own tip fcc5aa28ad (same way). No whole directory run.
| file (red alone) | final tree | at ea155aa2ad | class |
|---|---|---|---|
| `tests/components/phoneChromeFloor.census.test.js` 1/9 | 14 rows | 13 rows | **THE OWNER'S SIGNING** (rows below) |
| `tests/lint/negativeAssertionAnchor.walker.test.js` 1/9 | 6 files | 1 file | **GROUND** (`tests/build/washOutlines.test.js` L78, 79, ceiling 0) and **LANE C** (5 files: `tests/components/accountMenuRows.test.jsx` L167, `tests/components/accountSeatTransferPanelSilent.test.jsx` L32, `tests/copy/copy.test.js` 4 against ceiling 3, `tests/store/phantomQuota.test.js` L231, `tests/ui/rootCardProduction.test.jsx` L65; red alike on fcc5aa28ad, absent on 692d26669e) |
| `tests/lint/mutationCoverageManifest.test.js` TOTALITY 1/10 | 2 rows missing | 1 | `tests/design/siteGrammarSheet.test.js` GROUND (with its seat) and **`tests/copy/wordsBuildC.pins.test.js` LANE C** (red alike on fcc5aa28ad) |
| `tests/copy/hallWordsPin.test.jsx` 1/1 | red | red | GROUND, with its seat (the founders' page lane): not this seat's |
| `tests/lint/sovereigntyLightingContract.walker.test.js` 1/34 | 4175 | 4165 | the BASE's (ea155aa2ad): the stale estate census, recorded 3996. A stored figure NAMED: 4165 at the base, 4166 after (3), 4167 at 692d26669e, 4175 after lane C |
| `tests/lint/observedShapeReaders.walker.test.js` 2/47 | reads 2197 -> 2198, violations 0 -> 1 | the same | the BASE's (ea155aa2ad; DOORS 20's STATE names it red at its own base) |
| `tests/components/dossierPhoneFloorAllViews.test.jsx` 2/2 | prose 32 -> 33, measured 33 -> 34 | the same | the BASE's (ea155aa2ad) |
| `tests/components/silentFamilyRenders.test.jsx` 1/1 | "income silent", 11 rows | the same | the BASE's (ea155aa2ad) |
| `tests/docs/docCounts.test.js` 1/19 | 215 against 217 | the same | THE FINAL TREE's (the doc counts, the joiner's at the final tree) |
| `tests/docs/architectureFreshness.test.js` 2/14 | 215 against 217 | the same | THE FINAL TREE's (the doc counts) |
| `tests/lint/proseNumerics.test.js` 1/29 | 181 rows, line keys moved | red | THE FINAL TREE's (the baseline re-keyed once by the joiner at the final tree) |
Green on the final tree that JOINER 11 named red: `voiceMechanics` (34/34, unit (5)), `presumedThings.walker` (43/43, unit (1)), `welcomeJourney`.

THE PHONE CENSUS'S ROWS (`ROUTE_BASELINE` of `phoneChromeFloor.census.test.js`), old beside new, for the owner as ONE question at the final
tree; NOTHING re-recorded:
| route | row | recorded | measured | moved by |
|---|---|---|---|---|
| /create | floored | 624 | 625 | the base (red at ea155aa2ad; STATE-B: "the base's, run at e5ce0621e7") |
| /settlements | floored | 869 | 870 | the base (the same) |
| /realm | roots | 2 | 3 | the base (the same) |
| /realm | floored | 496 | 497 | the base (the same) |
| /map | roots | 2 | 3 | the base (the same) |
| /map | floored | 496 | 497 | the base (the same) |
| /gallery | floored | 669 | 670 | the base (the same) |
| /terms | files | 5 | 3 (COLLAPSED) | SITE-GROUND (red at ea155aa2ad after its merge; /privacy and /refunds placed on a9b4c56beb by JOINER 11, /terms the same shape) |
| /terms | floored | 2 | 0 | SITE-GROUND |
| /privacy | files | 5 | 3 (COLLAPSED) | SITE-GROUND |
| /privacy | floored | 2 | 0 | SITE-GROUND |
| /refunds | files | 5 | 3 (COLLAPSED) | SITE-GROUND |
| /refunds | floored | 2 | 0 | SITE-GROUND |
| **/account** | floored | 107 | **103** | **LANE C** (new with unit (5): absent on 692d26669e, red alike on fcc5aa28ad) |

## JOINER 12 CLOSED (written 21:13Z)
Five units done, each pushed and its sha sent: (1) a6efa78b9a the re-key; (2) a359917911 lane A's remainder; (3) d48d17aa1c SITE-DEFECTS D;
(4) ab3d21fbce DOORS 20; (5) 4620d99921 lane C. No conflict in any. No cure written beyond unit (1). TO THE CHAIR, for seats: LANE C's five
anchor files and its manifest row `wordsBuildC.pins`; GROUND's `washOutlines` anchor (beside its two already with seats). FOR THE OWNER at the
final tree: the phone census's 14 rows above. LEFT AT THE FINAL TREE (the joiner's): proseNumerics' re-key, the doc counts 215/217, the
sovereignty census (named), the four parity pins at the rebuild, the legal version stamp. NOTED: SITE-DEFECTS D's tip carries P39 only (its
STATE: "the Account page is untouched").

### UNIT (6): THE GROUND'S LANE, AFTER THE CLOSE (the chair's messages of 21:01Z to 21:13Z, read 21:17Z; written 21:17Z)
| merge | lane @ sha | merge commit | conflicts | read at the merge (one `sh scripts/gate-tail.sh` run, 21:17:24Z) |
|---|---|---|---|---|
| SITE-GROUND (closed) | site-ground @ **f4f458a8c7** (the chair's last word; it holds 2091b27206 and 0b9df42f3) | **8b1a832543** | none; auto-merged `src/App.jsx`, `PrivacyPage.jsx`, `TermsPage.jsx` (each +1 line: the legal stylesheet's import; no printed literal moved, unit (1)'s row stands); `scripts/mutation-coverage-manifest.json` parses | 9 files by name, 375 passed, 2 failed, 2 skipped (379); 7 of 9 green |
By name BEFORE (abf124ea21; `viewPages` and `viewPageGround` absent there): 7 files, 2 red (the manifest, the anchor walker). AFTER: `tests/config/viewPages.test.js`,
`tests/components/viewPageGround.test.jsx`, `tests/config/viewGrounds.test.js`, `tests/config/pageBackgrounds.test.js`, `tests/components/washWrapper.test.jsx`,
`tests/build/washOutlines.test.js`, `tests/design/siteGrammarSheet.test.js` GREEN; `node scripts/generate-wash-outlines.mjs --check` exit 0 before and
after ("2 outline(s) are the generator's own (terms, privacy)"); the five legal tests 25 of 25. The two reds:
- `tests/lint/mutationCoverageManifest.test.js` TOTALITY: `siteGrammarSheet` now has its row (GROUND's red CURED); `tests/copy/wordsBuildC.pins.test.js`
  is still missing (LANE C's).
- `tests/lint/negativeAssertionAnchor.walker.test.js`: `washOutlines.test.js` still 2 (now lines 79, ...; the ground's next seat), and lane C's five, as above.
NOT READ: the ratchet's `tests/build` count the chair expects to fall by one (the file not named to this seat). THE ACCOUNT CONTROL: at abf124ea21
(and after (6)) `src/components/AccountPage.jsx` does not mount `AccountPreferencesSection` (line 510 a comment only; no `src` file imports it). CONFIRMED.

## JOINER 12 CLOSED, SECOND (written 21:17Z): the join's tip after (6) is the merge 8b1a832543 + this STATE. Units beyond (6) are a JOINER 13's.

## JOINER 13 (the seventeenth chair's joiner seat; START-JOINER-9's rules, with the chair's prompt of 2026-12-08 ~21:30Z, which wins where they differ)

Seated 2026-12-08 21:35 UTC. `git rev-parse HEAD` at seating: 8558d1ead5232dd8f8a8ed99c845aae3570e98e9 (the container's stale local branch);
fast-forwarded the same minute, tree clean, to the remote tip and the prompt's base **be48e037e3faa304a1d468331358c342d1ddeec4**. Set up: `npm ci`.
Units: (1) About and the Roadmap at 460a7560f; (2) the ground's unit 1b at 947dc07ca; then more by message. Runs by name only, no directory whole.

### UNIT (1): ABOUT AND THE ROADMAP PAGE (written 21:43Z)
| merge | lane @ sha | merge commit | conflicts | read at the merge (one `sh scripts/gate-tail.sh` run, 21:39Z) |
|---|---|---|---|---|
| SITE-PAGE ABOUT (closed BUILT) | site-page-about @ **460a7560f8** (= its remote tip) | **cb61524ef0** | 2, both append-only, both sides kept (below); `src/config/pageBackgrounds.js` AUTO-MERGED | 37 files by name, 799 passed, 8 failed, 7 skipped (814); 32 of 37 green |
- **`scripts/mutation-coverage-manifest.json`**: the join's `siteGrammarSheet` row and the lane's `aboutGrammar`, `roadmapGrammar` rows, all three kept; parses.
- **`scripts/mutation-sweep.sh`**: the join's plant 169 (site grammar's sheet) and the lane's plants 169, 170 (About, the Roadmap), all kept, the
  join's first; `bash -n` clean. Both sides numbered a plant 169 in the comment: the two 169s stand as each lane wrote them (a comment number; NAMED, not renumbered).
- **`src/config/pageBackgrounds.js`** (auto-merged, no conflict): the join's mechanism (unit 1a, an entry may list its pages) is whole, untouched; the lane adds
  `'about', 'roadmap'` to `WASH_NAMES` and two `VIEW_GROUNDS` entries (`about-what-this-is`, `roadmap`), nothing else. The lane's outlines are their own files.
- The merge commit's tree equals `git merge-tree` of the two tips but for the six conflict-marker lines (the hook's eslint changed nothing).
- `node scripts/generate-wash-outlines.mjs --check`: exit 0, "[wash outlines] OK: 4 outline(s) are the generator's own (terms, privacy, about, roadmap)".
The 37: the lane's `tools/gates.txt` (34: its STATE's gates), plus the seven of the prompt, the manifest test, the kill list's test
(`tests/design/deepCraftKillList.test.js`), the anchor walker and `phoneChromeFloor.census`. Green among them: `viewPages` 265, `viewGrounds` 43,
`pageBackgrounds` 13, `washOutlines` 9, `washWrapper` 12, `viewPageGround` 6, `siteGrammarSheet` 13 (2 skipped); the lane's arms `aboutGrammar` 5 of 5,
`roadmapGrammar` 4 of 4, `aboutSplit` 36, `aboutManifesto` 6, `roadmapLedger` 7, `doorsGuideAboutManifesto`, `doorsGuideSites`, `doorSites.walker`;
**the kill list 4 of 4, green**. The five reds, none added by the merge:
| file | after (1) | JOINER 12 (after its (6)) | class |
|---|---|---|---|
| `tests/lint/mutationCoverageManifest.test.js` TOTALITY 1/10 | 1 missing: `tests/copy/wordsBuildC.pins.test.js` | the same 1 | LANE C (with a seat) |
| `tests/lint/negativeAssertionAnchor.walker.test.js` 1/9 | 6 files: `washOutlines` L79, 80; lane C's five (`accountMenuRows` L167, `accountSeatTransferPanelSilent` L32, `copy.test.js` 4 of ceiling 3, `phantomQuota` L231, `rootCardProduction` L65) | the same 6 | GROUND (1) and LANE C (5) |
| `tests/lint/observedShapeReaders.walker.test.js` 2/47 | reads 2197 -> 2198, violations 0 -> 1 | the same | the BASE's |
| `tests/property/dossierProseManifest.test.js` 3/20 | drift corpus, drift arm, mixed-pool arm (213 against 214) | not run | the BASE's: run alone at be48e037e3 (detached scratch worktree, node_modules linked): 3 failed of 20, the same three (About's STATE names it its base's) |
| `tests/components/phoneChromeFloor.census.test.js` 1/9 | 17 rows | 14 rows | THE OWNER'S SIGNING: the 14 stand; 3 NEW, About's (rows below) |
PHONE CENSUS, NEWLY MOVED (added to JOINER 12's table; NOTHING re-recorded):
| route | row | recorded | measured | moved by |
|---|---|---|---|---|
| /about/what-this-is | floored | 6 | 3 | SITE-PAGE ABOUT (460a7560f8) |
| /roadmap | files | 6 | 4 (COLLAPSED) | SITE-PAGE ABOUT |
| /roadmap | floored | 3 | 1 | SITE-PAGE ABOUT |
CONFIRMED.

### UNIT (2): THE GROUND'S UNIT 1b AND ITS WALKER CURE (written 21:47Z; pushed 21:51Z, its sha sent the same minute)
| merge | lane @ sha | merge commit | conflicts | read at the merge (one `sh scripts/gate-tail.sh` run, 21:47:30Z) |
|---|---|---|---|---|
| SITE-GROUND 5 unit 1b + 3b remainder | site-ground @ **947dc07ca3** (the named sha, NOT the branch's tip: bd50d18cc generate names its pages, 947dc07ca the anchor cure) | **a87d69e4c0** | none (merge-tree dry run clean; the merge); 5 files: `pageBackgrounds.js`, `washOutlines.test.js`, `viewPageGround.test.jsx`, `viewPages.test.js`, the lane's STATE | 9 files by name, 401 passed, 2 failed, 2 skipped (405); 7 of 9 green |
- `git diff --stat 53d40850b7 HEAD -- src/App.jsx`: EMPTY (0 lines). `src/config/pageBackgrounds.js` after: About's `WASH_NAMES` and its two
  `VIEW_GROUNDS` entries stand beside the ground's change. `node scripts/generate-wash-outlines.mjs --check`: exit 0, "4 outline(s) are the generator's own (terms, privacy, about, roadmap)".
- The seven of unit (1), GREEN: `viewPages` 283 (265 after (1): +18), `viewPageGround` 12 (6: +6; the lane's 24 new arms), `viewGrounds` 43,
  `pageBackgrounds` 13, `washOutlines` 9, `washWrapper` 12, `siteGrammarSheet` 13 (2 skipped).
- **The anchor walker** 1/9 red: `tests/build/washOutlines.test.js` GONE from its list (GROUND's red CURED); lane C's five remain (`accountMenuRows`
  L167, `accountSeatTransferPanelSilent` L32, `copy.test.js` 4 of ceiling 3, `phantomQuota` L231, `rootCardProduction` L65): a seat has them.
- `phoneChromeFloor.census` 1/9: the same 17 rows as after (1); none newly moved.
CONFIRMED.

### UNIT (3): THE GROUND'S CLOSING STATE (the chair's message of 21:57Z; written 21:58Z)
| merge | lane @ sha | merge commit | conflicts | read at the merge |
|---|---|---|---|---|
| SITE-GROUND close (STATE only) | site-ground @ **04e83c59b6** (one commit atop 947dc07ca: its unit 4, the scroll cost and the sizes for the owner, PASSED by the chair's ruling) | **e1532ffb32** | none; 1 file, the lane's STATE, +52 lines | `phoneChromeFloor.census` by name: 1/9 red, the same 17 rows; none newly moved |
CONFIRMED.

### UNIT (4): LANE C'S CURE (the chair's message of 22:00Z; written 22:00Z)
| merge | lane @ sha | merge commit | conflicts | read at the merge (one `sh scripts/gate-tail.sh` run, 22:00:35Z) |
|---|---|---|---|---|
| WORDS-BUILD C3 | words-build-c @ **8fb1044f0c** (= its remote tip) | **c3cda67b38** | 2, both append-only, both sides kept (the join's first): manifest (the join's three rows and the lane's `wordsBuildC.pins` row; parses), sweep (the join's 169, 169, 170 and the lane's 169; `bash -n` clean; a THIRD comment "169", NAMED, not renumbered). Merge tree = `git merge-tree` but for the six marker lines | 9 files by name, 256 passed, 1 failed (257); 8 of 9 green |
- **`negativeAssertionAnchor.walker` 9 of 9, GREEN**: none of lane C's five remain, and nothing else (the ground's went at unit (2)). The walker is green on the join.
- **`mutationCoverageManifest` 10 of 10, GREEN**: TOTALITY green (`wordsBuildC.pins` has its row; `siteGrammarSheet`'s came at unit (2)).
- **`wordsBuildC.pins` 169 of 169**, green. **The copy ceiling**: `copy.test.js` 26 of 26, and the walker's inventory-honesty arm green with its
  frozen ceiling 3, so 3 of 3. The lane's four other files green: `accountMenuRows` 24, `accountSeatTransferPanelSilent` 2, `phantomQuota` 7, `rootCardProduction` 1.
- `phoneChromeFloor.census` 1/9: the same 17 rows; /account 107 beside 103 unchanged; none newly moved.
CONFIRMED.

### UNIT (5): THE GUIDE (the chair's message of 22:24Z; written 22:29Z by date -u)
| merge | lane @ sha | merge commit | conflicts | read at the merge (one `sh scripts/gate-tail.sh` run, 22:24:20Z) |
|---|---|---|---|---|
| SITE-PAGE GUIDE 4 (BUILT bcde714036, STATE closed) | site-page-guide @ **d9f1f91378** (= its remote tip; it had merged the join at 741fe2e3c) | **51de964849** | none (merge-tree dry run clean; merge tree = merge-tree's exactly) | 47 files by name, 1,035 passed, 9 failed, 2 skipped (1,046); 41 of 47 green |
- **The shared lists** after the merge: `WASH_NAMES` = terms, privacy, about, roadmap, guide; `VIEW_GROUNDS` = terms, refunds, privacy, about-what-this-is,
  roadmap, about-guide: every lane's entries kept. `node scripts/generate-wash-outlines.mjs` (written: terms, privacy, about, roadmap, guide; the tree
  unchanged after, `git status` clean) and `--check`: exit 0, "5 outline(s) are the generator's own (terms, privacy, about, roadmap, guide)".
- The 47: the Guide's `tools/gates.txt` (43) + `guideGrammar` (its STATE's gates) + `viewPages`, `phoneChromeFloor.census`, `copy.test.js`.
  GREEN by name: `negativeAssertionAnchor.walker` 9/9 (the copy ceiling 3 of 3 with it; `copy.test.js` 26/26), `mutationCoverageManifest` 10/10 (TOTALITY
  green), `siteGrammarSheet` 14 (2 skipped), `viewGrounds` 43, `viewPages` 283; the Guide's arms `guideGrammar` 4/4, `aboutSplit` 37, `doorsGuideLivingWorld`,
  `doorsGuideHowToUse`, `handbookVoice`, `deepCraftKillList` 4/4 (the lane lowered its borderRadius ceiling 82 -> 77, its STATE), `washOutlines` 10.
- The six reds, each red alike at the pre-merge tip 25593112d2 (detached scratch worktree, node_modules linked, run with its own tree's config): NONE the Guide's.
| file | after (5) | at 25593112d2 | class |
|---|---|---|---|
| `phoneChromeFloor.census` 1/9 | 20 rows | 17 rows | THE OWNER'S SIGNING; 3 NEW, the Guide's (below) |
| `observedShapeReaders.walker` 2/47 | reads 2197 -> 2198, violations 0 -> 1 | the same | the BASE's |
| `dossierProseManifest` 3/20 | the three arms | the same (unit (1)) | the BASE's |
| `sovereigntyLightingContract.walker` 1/34 | 4180 against 3996 | 4179 | the BASE's stale census (+1: `guideGrammar`). A stored figure NAMED |
| `proseNumerics` 1/29 | 181 rows, line keys moved | 181, red | THE FINAL TREE's re-key. The Guide moves FOUR rows of `LivingWorldTab.jsx` (recorded 188 x3, 196; at 25593112d2 190 x3, 198; after 144 x3, 153). Named, not re-recorded |
| `sourceCitationIntegrity.walker` ARM 2 1/17 | 32 past-EOF citations, all in `docs/chair/2026-12-08/seventeenth/words-build/parts/ABOUT.md` | 32 | THE JOIN'S FROM BEFORE, NEW TO THIS STATE: 26 at be48e037e3 (my seating base), 32 after unit (1) cb61524ef0 (About's lane shortened `AboutManifesto.jsx` to 301 lines; the doc cites it to line 389, `CompareSection.jsx` to 101 of 79, `FoundersRoll.jsx` to 125 of 51). The doc is WORDS-BUILD B's (50b24f8ff). Named to the chair |
PHONE CENSUS, NEWLY MOVED (added to the table; NOTHING re-recorded):
| route | row | recorded | measured | moved by |
|---|---|---|---|---|
| /about/guide | files | 12 | 8 (COLLAPSED) | SITE-PAGE GUIDE (d9f1f91378) |
| /about/guide | floored | 9 | 0 | SITE-PAGE GUIDE |
| /about/guide | ruled | 3 | 1 | SITE-PAGE GUIDE |
A NOTE ON UNIT (5)'s FIRST BASE READS: a scratch config of mine set its root to the main tree, so its first runs "at the base" read the merged tree;
discarded, and every base figure above was rerun with the worktree's own root. CONFIRMED.

### UNIT (6): THE HALL (the chair's message of 22:31Z; written 22:40Z by date -u)
| merge | lane @ sha | merge commit | conflicts | read at the merge (one `sh scripts/gate-tail.sh` run, 22:36:56Z) |
|---|---|---|---|---|
| SITE-PAGE FOUNDERS 3 (BUILT 3c305593b) | site-page-founders @ **84055aa23a** (= its remote tip; it had merged the join at 25593112d2) | **99ea369536** | 1: `src/config/pageBackgrounds.js` `WASH_NAMES` (the Guide's `'guide'` on the join's side, the Hall's `'first-hundred'` on the lane's): resolved by the rule, the join's mechanism whole, the one list `terms, privacy, first-hundred, about, roadmap, guide` (the lane's place kept); `VIEW_GROUNDS` auto-merged with both entries. Merge tree = merge-tree's but for that hunk | 32 files by name, 877 passed, 9 failed, 2 skipped (888); 26 of 32 green |
- `node scripts/generate-wash-outlines.mjs` rewrote nothing (no file modified after); `--check` exit 0, "6 outline(s) are the generator's own (terms,
  privacy, first-hundred, about, roadmap, guide)".
- **THE HALL'S WORDS PIN** (`tests/copy/hallWordsPin.test.jsx`): RED at the join's tip 5bbb074b5 (run alone there, scratch worktree, 0 of 1),
  GREEN on the merge (1 of 1). The lane re-recorded the pin (`tests/copy/pins/hall-words.txt`, five RULED-4 lines, its STATE line 13 to 15): the
  join takes the lane's record, as the chair named it.
- GREEN by name: anchor walker 9/9 (copy ceiling 3 of 3; `copy.test.js` 26), manifest 10/10 TOTALITY green (the lane adds its two rows),
  `siteGrammarSheet` 16 (2 skipped), `viewGrounds` 43, `viewPages` 283, `pageBackgrounds`, `washOutlines` 11, `washWrapper`, the Hall's arms
  (`foundersHallGrammar` 17, `firstHundredGrammar` 10, `foundersHallPage` 24, `foundersHall` lib 39, `firstHundred` config 5, `uiA11yContract.walker` 14,
  `covenantNames.census` 2, `founderPurchasePathAbsent` 7, `bottomAnchoredChrome.walker` 13, `rawButtonBaseline` 2, `contrast` 78, `pageClashCensus` 4,
  `presumedThings.walker` 43, `boundBookReport`, `landingRealmTwins`, `pageBackgroundsAssets`).
- The six reds are unit (5)'s, each the same: the census's failure lines IDENTICAL to (5)'s 20 (diffed), proseNumerics' measured rows identical to (5)'s
  (hash of the actual list equal), `sourceCitationIntegrity` 32, `observedShapeReaders` 2, `dossierProseManifest` 3, the sovereignty count 4182 (4180 + the lane's two new tests).
- **NAMED, A STORED FIGURE THE LANE MOVED IN ITS OWN LANE** (the shrink direction, which the census allows an owned surface): `ROUTE_BASELINE`
  `/founders` floored 8 -> 5, `/first-hundred` files 6 -> 4 and floored 4 -> 0 (its STATE: "CEILINGS MOVED"). They are recorded, not measured-against,
  so they do not show among the census's 20 rows. This seat re-recorded nothing.
CONFIRMED.

### UNIT (7): JOIN-REDS 1'S CURE (the chair's message of 22:31Z; written 22:52Z by date -u)
| merge | lane @ sha | merge commit | conflicts | read at the merge (one `sh scripts/gate-tail.sh` run, 22:43:33Z) |
|---|---|---|---|---|
| JOIN-REDS 1 (BUILT 530c7d3f0) | join-reds @ **6f7cbcb045** (= its remote tip; eff06c6fc the switch read once, 530c7d3f0 the plants re-cast) | **a639d50cb5** | none (merge-tree dry run clean); 3 files: `src/store/settlementContentRuntime.js`, `silentFamilyRenders.test.jsx`, its STATE | 25 files by name, 553 passed, 10 failed, 13 skipped (576); 21 of 25 green |
- **`observedShapeReaders.walker` 47 of 47, GREEN** (2 red at the pre-merge tip c9d474ebd5, run alone there). **`silentFamilyRenders` 1 of 1, GREEN**
  (0 of 1 at c9d474ebd5). **The doors' switch tests its STATE lists, 35 of 35**: `customContentDrawRuntime` 4, `customContentDrawRemote` 4,
  `customContentTunablesRuntime` 5, `engineRemoteTransport` 20, `customContentDrawConfigSwitch` 2. The file's other readers green: `customRegistryLazy`,
  `generationWorkerLazy`, `customContentReaders.walker` 5, `engineRemoteStorePreflight` 7, `institutionDescChurchTwins` 4, `chainNeedCultureWord` 2,
  `troubleLawWeights` 18, `headlinesStanding.walker` 24.
- The named gates green: anchor walker 9/9 (copy ceiling 3 of 3, `copy.test.js` 26), manifest 10/10 TOTALITY green, `siteGrammarSheet`, `viewGrounds` 43, `viewPages` 283.
- The four reds, each red alike at c9d474ebd5 (scratch worktree, its own root), none the lane's:
  `dossierPhoneFloorAllViews` 2/2 (a FIGURE for the owner, not cured, as the chair said); `phoneChromeFloor.census` (its 20 lines identical to (6), diffed;
  none newly moved); `engineServiceStoreParity` 4/4 (the four parity pins, the rebuild's at the final tree) and **`engineBundleReplay` 3 of 7** (525 of 525
  corpus rows, 360 of 360 fence settlements, 3 of 3 births: the committed edge bundle against the join's engine; the same rebuild; NEW TO THIS STATE, named).
CONFIRMED.

## JOINER 13 CLOSED (written 22:52Z by date -u): the context line
Seven units, each pushed and its sha sent: (1) cb61524ef0 About and the Roadmap; (2) a87d69e4c0 the ground's 1b; (3) e1532ffb32 the ground's close;
(4) c3cda67b38 lane C's cure; (5) 51de964849 the Guide; (6) 99ea369536 the Hall; (7) a639d50cb5 JOIN-REDS 1. No cure written; nothing re-recorded.
THE JOIN'S REDS NOW (by name, each red alike before its unit): `phoneChromeFloor.census` (20 rows for the owner: JOINER 12's 14 + About's 3 + the
Guide's 3); `dossierPhoneFloorAllViews` (a figure); `dossierProseManifest` 3 (the base's); `proseNumerics` (the final tree's re-key, the Guide's four
LivingWorldTab rows among it); `sovereigntyLightingContract` count 4182 (named); `sourceCitationIntegrity` ARM 2, 32 in WORDS-BUILD B's `parts/ABOUT.md`
(for a seat); `engineServiceStoreParity` 4 and `engineBundleReplay` 3 (the bundle rebuild). Cured on the join this seat: the anchor walker, the manifest's
totality, `hallWordsPin`, `observedShapeReaders`, `silentFamilyRenders`. NOT TO MERGE YET (the chair, 22:31Z): no Create lane and no lane that lists a
generation-flow page on the wash before the ground's next cure. Further units are a JOINER 14's, in this STATE's form.

## JOINER 14 (the seventeenth chair's joiner seat; START-JOINER-9's rules, with the chair's prompt of 2026-12-08 ~23:10Z, which wins where they differ)

Seated 2026-12-08 23:11 UTC. `git rev-parse HEAD` at seating: 8558d1ead5232dd8f8a8ed99c845aae3570e98e9 (the container's stale local branch);
fast-forwarded the same minute, tree clean, to the remote tip and the prompt's base **1c63d4508ca227acec7b22b364034687c0aba832**. Set up: `npm ci` (exit 0).
Playwright 1.60.0 asks for browser revision 1223; two links in `/opt/pw-browsers` (`chromium-1223`, `chromium_headless_shell-1223` -> the 1243 builds),
outside the tree, as the build reds' lane linked them. Units: (1) the build reds' lane at 206048295; then more by message. Runs by name only.

### UNIT (1): THE BUILD REDS' LANE (the chair's prompt; written 23:14Z by date -u)
| merge | lane @ sha | merge commit | conflicts | read at the merge |
|---|---|---|---|---|
| JOIN-REDS 4 (BUILT 057d844dc) | join-reds-build @ **206048295** (= its remote tip) | **8a11d9a605** | none; 3 files: `e2e/pinned-footer.spec.js`, `scripts/generate-landing-fixture.mjs`, its STATE | the named gates (one `sh scripts/gate-tail.sh` run, 23:12Z, 7 files 389 passed 2 skipped, exit 0); the census alone; the spec alone (23:13Z to 23:14Z) |
- **`landingFixtureForgeRoad` 2 of 2, GREEN**: arm (a) (the tree's own dials) and arm (b) (LIT, every GENERATION_LAWS row) pass; the script follows the store's forge.
- **`e2e/pinned-footer.spec.js`, Chromium (`--project=chromium --trace off`, the config's dev servers): 20 passed, 1 failed of 21.** The six re-pointed cases
  GREEN (215 the landing band at three viewports, 441, the others the lane names). THE SEVENTH, line 647, "the generation reveal covers the in-flow phone footer;
  the desktop band shows over it like the header", STILL RED at **657:77**: "the reveal, not the footer, is painted at the Terms link", expected
  `{ inView: true, reveal: true, terms: false }`, received `{ inView: true, reveal: false, terms: true }`. The defect of the wash (the chair's ruling); its cure is the ground's lane's.
- The named gates beside JOINER 13's, all equal: anchor walker 9/9 (copy ceiling: the inventory-honesty arm green, 3 of 3; `copy.test.js` 26/26), `mutationCoverageManifest`
  10/10 (TOTALITY green), `siteGrammarSheet` 16 (2 skipped), `viewGrounds` 43, `viewPages` 283.
- `phoneChromeFloor.census` 8 of 9 (the registry rows red): its 20 lines are JOINER 13's 20, row for row (JOINER 12's 14, About's 3, the Guide's 3). NONE NEWLY MOVED.
- Not re-run, stay red as they were (figures for the owner, nothing re-recorded): `vendorPdfLazy`, `generationWorkerLazy`, `dossierProseManifest`.
CONFIRMED.

### UNIT (2): THE DOORS' CURES (the chair's message of 23:14Z; written 23:18Z by date -u)
`lane/doors-cures-2026-12-08` @ **753e6cd6d8** (DOORS 22 BUILT), merge base 42626583b7. `git merge --no-ff` at 4681de04e7: four of the seven shared files merged
by themselves (`CompendiumPanel.jsx`, `AccountSubscriptionSection.jsx`, `accountImportBody.js`, `tests/helpers/doorSites/selling.js`); THREE CONFLICTS:
- `src/store/settlementContentRuntime.js`: the same code on both sides (`const enabled` read once, hoisted); the join adds one comment line. Mechanical.
- `src/components/screen/DmScreen.jsx`: NOT APPEND-ONLY. The join's Words RULED-7 (165dfa3aa) rewrote the empty line ("Open a settlement from the Library to show it here.",
  link words "the Library") and removed the header's subtitle and eyebrow; the doors' lane keeps the OLD line and adds a Realm-closed variant of it
  (T-35) and a subtitle with a Realm-closed variant (T-40). Its arm `tests/components/doorsCuresCensusRows.test.jsx` pins the old words (lines 47 to 53).
- `tests/lint/presumedThings.widened.register.json`: DmScreen's rows follow the same words, so it rides on the DmScreen ruling.
**MERGE ABORTED (`git merge --abort`), the join's tip unchanged at 4681de04e7; the hunks sent to the chair.** Nothing read on a merged tree.

## JOINER 14 STOP (2): the doors' cures, a DmScreen words conflict for the chair's ruling (written 23:18Z)
THE CHAIR'S RULING on STOP (2) (message of 23:24Z): THE JOIN'S WORDS STAND at the DM Screen (165dfa3aa's one empty line, no eyebrow, no subtitle); the doors' variants are spent; the register keeps the join's one row.
A builder, DOORS 23, merges the join INTO the doors' cures lane, resolves the three files by this ruling and re-casts `doorsCuresCensusRows`; the chair sends its sha, which then merges here without conflict.
Until then NOTHING is merged into the join except what the chair names. Unit (1) stands (8a11d9a605, held in 36da4bddd5).

### UNIT (3): THE DOMAIN REDS' LANE (the chair's message of 23:39Z; written 23:49Z by date -u, first stamped 23:50Z in error)
| merge | lane @ sha | merge commit | conflicts | read at the merge (json reporter, by name; before at 5d8f21c642 23:39Z, after 23:44Z) |
|---|---|---|---|---|
| JOIN-REDS 5 (BUILT 1a2f20089d) | join-reds-domain @ **083a58869c** (= its remote tip; holds the join at 89a900ebd9 by c94c7a3bd5) | **d776452e49** | none; 6 files: `governmentNameClassifiers127`, `editDeclarations`, `customContentTierGates`, `words-build/parts/ABOUT.md`, its STATE and SCAN-127-31-TABLE | 5 files before beside after, then the named gates and the census |

| file | before (5d8f21c642) | after (d776452e49) |
|---|---|---|
| `sourceCitationIntegrity.walker` | 17 of 18, ARM 2 red, 32 rows | **17 of 18, ARM 2 STILL RED, 1 row** (below) |
| `tests/domain/editDeclarations` | 6 of 6 | 6 of 6 |
| `governmentNameClassifiers127` | 5 of 6 (127-31 F3 red) | **6 of 6** |
| `customContentTierGates` | 7 of 8 (PIN 3 red) | **8 of 8** |
| `mergeLadderHeldKeys` | 5 of 8 (A2, A5, A6) | 5 of 8 (A2, A5, A6): FIGURES laid at 19a5855f35, the owner's; nothing re-recorded |
- **ARM 2's ONE ROW, A LANE'S FILE (to the chair, not cured here):** the walker named line 136 of the lane's own STATE as citing AboutManifesto nine
  thousand lines past the end of that 301-line file: the line told of the lane's plant (its citation of lines 225 to 229 pushed to 9225 to 9229) in the gate's
  own form, and the walker read it as a live citation. (Reworded in words by JOINER 15, unit 1, as the lane's STATE 8.3 did its own.) First bad
  commit **1a2f20089** (the lane's unit 4, which also cured ABOUT.md's 32). The lane `lane/join-reds-domain-2026-12-08`.
- Went green on the join: ARM 2's 32 ABOUT.md rows, `governmentNameClassifiers127` F3, `customContentTierGates` PIN 3 (the last two red before the merge, not on
  JOINER 13's list; read by name here). NEW red: none, but ARM 2's surviving row is new in content (above).
- The named gates equal: anchor walker 9/9 (copy ceiling 3 of 3, `copy.test.js` 26), manifest 10/10 TOTALITY green, `siteGrammarSheet` 16 (2 skipped),
  `viewGrounds` 43, `viewPages` 283. `phoneChromeFloor.census` 8 of 9: its 20 rows identical to unit (1)'s (diffed); NONE NEWLY MOVED.
CONFIRMED.

### UNIT (4): THE DOORS' CURES, DOORS 23 (the chair's messages of 23:24Z and 23:48Z; written 00:00Z 2026-12-09 by date -u)
| merge | lane @ sha | merge commit | conflicts | read at the merge (json reporter, by name; before at 30abfa6607 23:53Z, after 23:56Z) |
|---|---|---|---|---|
| DOORS 23 BUILT | doors-cures @ **d31c879a84** (= its remote tip; holds the join at 36da4bddd5 by d46359dd0, the three ruled resolutions in it) | **b60c1d00c5** | none; 22 files | 24 files by name after; 8 before; the register door's `--check` both sides |

| test | before (30abfa6607) | after (b60c1d00c5) |
|---|---|---|
| `doorsCuresCensusRows` | (absent) | 8 of 8 |
| `presumedThings.walker` | 43 of 43 | 43 of 43 |
| `doorSites.walker` | 4 of 4 | 4 of 4 |
| `customContentReaders.walker` | 5 of 5 | **5 of 5: no direct reader named** |
| `negativeAssertionAnchor.walker` | 9 of 9 | 9 of 9 |
| `node scripts/presumed-things-door.mjs --check` | exit 0 | exit 0 (fresh 0, stale 0, banked 4636; strips banked 108) |
| `doorsGuideSites` 1, `sellingDoors` 23, `sellingDoorsPricingPage` 2 | green | green, the same counts |
| `accountImportSlice` | 26 of 27 | 26 of 27 (the same case) |
| **`mutationCoverageManifest`** | 10 of 10 | **9 of 10: TOTALITY RED, NEW** |
- The lane's arms, after: `doorsCuresCompendiumCount` 3, `doorsCuresCorpusCompile` 4, `doorsCuresShareLink` 7, `doorsCuresAccountImport` 7, `doorsWorksSurveyor` 12,
  `underDevelopmentDoors` 28, `screenLetterFeedAtRest` 4, `dmScreenWizardNewsPrivacy` 1, `accountGalleryLazy` 1 (1 skipped): all green. Named gates: `siteGrammarSheet`
  16 (2 skipped), `viewGrounds` 43, `viewPages` 283, `copy.test.js` 26. `phoneChromeFloor.census` 8 of 9, its 20 rows identical (diffed); NONE NEWLY MOVED.
- **STOP, A NEW RED (to the chair, not cured here):** `mutationCoverageManifest` TOTALITY, "every enumerated invariant file has a manifest entry": it names
  `tests/components/doorsCuresCensusRows.test.jsx`, enumerated by its NAME (`census` in `NAME_PATTERN`), with no row in `scripts/mutation-coverage-manifest.json`
  (none at 753e6cd6d nor at d31c879a8). First bad commit **27b9b56dd** (DOORS 19 unit 5, the file's birth), the lane `lane/doors-cures-2026-12-08`.
- **ADDED TO THE JOIN'S REDS (the chair's word, 23:48Z), for a reds seat, NOT cured:** `tests/store/accountImportSlice.test.js` 1 of 27, "non-premium skips campaigns
  with a notice" (572:44, expected 'Importing campaigns needs Cartographer...' to match /premium/i): red at 30abfa6607 before this merge, CONFIRMED; the words came by
  **4f4d84e48** (WORDS-BUILD C2, Words RULED-8). The guarantee stands; the pin reads an old word.
- `e2e/pinned-footer` NOT run after this merge (the STOP above came first).

## JOINER 14 STOP (4): `mutationCoverageManifest` TOTALITY names the doors' cures' `doorsCuresCensusRows` (first bad 27b9b56dd); the merge b60c1d00c5 is on the join

## JOINER 15 (the seventeenth chair's joiner seat; START-JOINER-9's rules, with the chair's prompt of 2026-12-09 ~01:05Z, which wins where they differ)

Seated 2026-12-09 01:08 UTC. `git rev-parse HEAD` at seating: 8558d1ead5232dd8f8a8ed99c845aae3570e98e9 (the container's stale local branch);
fast-forwarded the same minute, tree clean, to the remote tip and the prompt's base **4945e44954647be866e0e7238b57006b961229eb**. Set up: `npm ci` (exit 0);
`git fetch --unshallow origin`. Playwright 1.60.0 asks for browser revision 1223; the two links in `/opt/pw-browsers` (`chromium-1223`,
`chromium_headless_shell-1223` -> the 1243 builds) made again, outside the tree, as JOINER 14 made them. Units: (1) the domain reds' lane at 1a9b8e91f; then more by message. Runs by name only.

### UNIT (1): THE DOMAIN REDS' LANE, SECOND TIME (the chair's prompt; written 01:12Z by date -u)
| merge | lane @ sha | merge commit | conflicts | read at the merge (json reporter, by name; 01:10Z to 01:12Z) |
|---|---|---|---|---|
| JOIN-REDS 6 BUILT | join-reds-domain @ **1a9b8e91f** (= its remote tip; merge base 4945e44954) | **549aedf79f** | none; 3 files: `scripts/mutation-coverage-manifest.json` (+4, the `doorsCuresCensusRows` row), `tests/store/accountImportSlice.test.js` (one pin), its STATE | 9 files by name, then the walker again after the reword; the pinned-footer spec alone |

| test | JOINER 14 (b60c1d00c5) | after (549aedf79f, this STATE's line reworded) |
|---|---|---|
| `tests/lint/mutationCoverageManifest.test.js` | 9 of 10, TOTALITY red | **10 of 10, TOTALITY GREEN** |
| `tests/store/accountImportSlice.test.js` | 26 of 27 | **27 of 27** ("non-premium skips campaigns with a notice" pins `/Cartographer/`) |
| `tests/lint/sourceCitationIntegrity.walker.test.js` | 17 of 18, ARM 2 1 row (the lane's STATE) | 17 of 18 at the merge, ARM 2 1 row (THIS STATE's line 929, as the prompt foretold); **18 of 18, ARM 2 0** after the reword below |
| `tests/lint/negativeAssertionAnchor.walker.test.js` | 9 of 9 | 9 of 9 |
| copy ceiling (`tests/copy/copy.test.js`) | 26 | 26 of 26 |
| `tests/design/siteGrammarSheet.test.js` | 16 (2 skipped) | 16 (2 skipped) |
| `tests/config/viewGrounds.test.js` | 43 | 43 |
| `tests/config/viewPages.test.js` | 283 | 283 |
| `tests/components/phoneChromeFloor.census.test.js` | 8 of 9, 20 rows | 8 of 9, the same 20 rows, row for row (/create 625, /settlements 870, /realm 3 and 497, /map 3 and 497, /about/what-this-is 3, /about/guide 8, 0, 1, /account 103, /gallery 670, /roadmap 4 and 1, /terms, /privacy, /refunds 3 and 0): NONE NEWLY MOVED |
| `e2e/pinned-footer.spec.js` (`--project=chromium --trace off`, alone, 01:11Z) | 20 of 21 | 20 of 21: the one red the known one, line 647 "the generation reveal covers the in-flow phone footer...", at 657:77 (the wash's defect; its cure the ground's lane's, by a later message) |
- THE REWORD (my record, not a cure): this STATE's line 929 (JOINER 14's unit (3), added at 30abfa660) quoted the lane's plant citation word for word in the
  gate's form; it now says in words what the plant did and what the walker named, as the lane's STATE 8.3 did its own. The gate's text unedited, no exemption added.
- Not re-run, stay red as they were (figures for the owner, nothing re-recorded): `vendorPdfLazy`, `generationWorkerLazy`, `dossierProseManifest`. No new red.
CONFIRMED.

### UNIT (2): THE HALL'S TWO CENSUS ROWS PUT BACK (the chair's message of 01:22Z, reader PAGE CHECK HALL finding H-1; written 01:23Z by date -u)
THE GUARANTEE (the chair's): a row of the phone census holds its base's figures until the owner signs its move. The Hall's lane re-recorded two rows of
`ROUTE_BASELINE` in `tests/components/phoneChromeFloor.census.test.js` itself: /first-hundred {files 6, floored 4} to {4, 0} at **2d19f7faa4** and /founders
floored 8 to 5 at **991ca76eeb**. Both rows put back to the base's figures (/first-hundred files 6, floored 4; /founders floored 8); NOTHING ELSE in the file
(the diff is those two lines; the rows' figures now equal the file at 2d19f7faa4's parent). The two lanes' comment lines above the rows stay as written; they
now describe a measured move awaiting the signing, not the row. The census's own message ("re-measure, re-record the row in the same car", line 698, and
"in the same car" at line 726) LEFT AS IT IS: a test's text; the chair puts the rule in the record. File sha256 before 206e7db9094a1c75..., after 37e7014a56ff9700....
`phoneChromeFloor.census` after: 8 of 9, **23 drift rows** (was 20), the three added exactly the chair's:

| # | route | row | recorded | measured | moved by |
|---|---|---|---|---|---|
| 1 | /create | floored | 624 | 625 | the base |
| 2 | /settlements | floored | 869 | 870 | the base |
| 3 | /realm | roots | 2 | 3 | the base |
| 4 | /realm | floored | 496 | 497 | the base |
| 5 | /map | roots | 2 | 3 | the base |
| 6 | /map | floored | 496 | 497 | the base |
| 7 | /about/what-this-is | floored | 6 | 3 | SITE-PAGE ABOUT |
| 8 | /about/guide | files | 12 | 8 (COLLAPSED) | SITE-PAGE GUIDE |
| 9 | /about/guide | floored | 9 | 0 | SITE-PAGE GUIDE |
| 10 | /about/guide | ruled | 3 | 1 | SITE-PAGE GUIDE |
| 11 | /account | floored | 107 | 103 | LANE C |
| 12 | /gallery | floored | 669 | 670 | the base |
| 13 | **/founders** | floored | 8 | 5 | **SITE-PAGE FOUNDERS 2 (991ca76eeb), NEW to the owner's list** |
| 14 | **/first-hundred** | files | 6 | 4 (COLLAPSED) | **SITE-PAGE FOUNDERS (2d19f7faa4), NEW to the owner's list** |
| 15 | **/first-hundred** | floored | 4 | 0 | **SITE-PAGE FOUNDERS (2d19f7faa4), NEW to the owner's list** |
| 16 | /roadmap | files | 6 | 4 (COLLAPSED) | SITE-PAGE ABOUT |
| 17 | /roadmap | floored | 3 | 1 | SITE-PAGE ABOUT |
| 18 | /terms | files | 5 | 3 (COLLAPSED) | SITE-GROUND |
| 19 | /terms | floored | 2 | 0 | SITE-GROUND |
| 20 | /privacy | files | 5 | 3 (COLLAPSED) | SITE-GROUND |
| 21 | /privacy | floored | 2 | 0 | SITE-GROUND |
| 22 | /refunds | files | 5 | 3 (COLLAPSED) | SITE-GROUND |
| 23 | /refunds | floored | 2 | 0 | SITE-GROUND |
All 23 go to the owner as ONE question at the final tree. CONFIRMED (run by name, 01:23Z).

### THE JOIN'S LISTS, ADDED BY THE CHAIR'S MESSAGE OF 01:22Z (reader JOIN-REDS CHECK; not cured, not re-recorded)
- THE JOIN'S REDS: `proseNumerics` 1 of 29 red at the tip (FaithSection.jsx, a keyed line moved 256 to 257), on no seat's table: the join's own, the re-key at the final tree.
- FOR THE OWNER AT THE FINAL TREE: (a) the first-paint figures are taken from the final tree, not from JOIN-REDS 1's table (at the tip the reader read raw
  1,222,183, gzip 390,997, Brotli 327,804 against the table's 1,221,934, 390,915, 327,741); (b) `townCartographyCalibration`'s rows were moved twice
  (c6c244964, then 19a5855f35): the owner's figure names both landings. (Both the reader's readings, relayed; not run here.)
