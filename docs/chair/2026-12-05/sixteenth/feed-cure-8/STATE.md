# FEED-CURE 8 — STATE

## Seat taken

- Seat: FEED-CURE 8, builder of the seventeenth chair (session_019yED1SKqbHW8cJMgVvEVp3); brief
  `docs/chair/2026-12-08/seventeenth/prompts/START-FEED-CURE-8.txt` on the record at a55d814327.
- Branch: `lane/feed-cure-2026-12-06` (the only branch this seat pushes; no pull request).
- HEAD on taking the seat: `9da72605bf11eabde5855c7d9117d4394014e84b` (FEED-CURE 7's pause).
- Hour: 2026-12-08 15:55 UTC. Set up: `npm ci` (green on the second try, a network reset on the first), the history
  unshallowed, `review-fixes-2026-07-08` fetched.
- Plants number on from #194.
- Order: part 1 the registers, part 2 H4's measure, part 3 S, part 4 W, part 5 the pre-check.

CONFIRMED = executed in this seat; PLAUSIBLE otherwise. Particulars that go by message only are in the seat's messages.
Tools this seat or a successor needs are committed under `tools/` beside this file, each with the command that runs it.

## PART 1, THE THREE REGISTERS: STOPPED ON ONE RISE, THE CHAIR ASKED (CONFIRMED; 2026-12-08 16:05 UTC)
Each walker red at the tip, by name (`npx vitest run tests/lint/<file>`, full logs read):

| walker | red at 9da72605bf | measured |
|---|---|---|
| `defenceFactReaders.walker.test.js` | 3 of 22 (each register's exact-count arm: priorityHelpers 5, 3, 1 -> 0) | the new file reads 5 / 3 / 1, exactly the old rows; but the walker skips all of `src/domain/facts/` as the home, so the new path is never walked and no row there can hold. No door |
| `factLayers.walker.test.js` | 1 of 17 (READERS) | 19 lines, the same families: the door's read (`node scripts/fact-layers-door.mjs`) gives 19 rises at the new path equal to its 19 falls at the old one, line for line. The door refuses every rise, so it cannot move a row |
| `presumedThings.walker.test.js` | 2 of 43 (9 fresh hits, 8 stale rows) | A RISE BY ROW: 9 literal occurrences moved; rows go 11 -> 12 (3 main, 8 widened). "academy of magic" stood twice in priorityHelpers under ONE widened row; one occurrence moved, one stays (the priority table). No literal is new to the tree |

Sent to the chair at 16:06 UTC as a stopper, with this seat's plan for (a) and (b) (vetoable) and (c) held for its
ruling. Nothing in part 1 is changed until the chair answers.

### PART 1, RULED BY THE CHAIR (T-15, sent 16:11 UTC; read by this seat only at 17:16 UTC, after its close)
Principle: each register holds after the move exactly what it held before, occurrence for occurrence, each row in its own
register with its reason; no walker sees less because code moved into a directory it skips.

**(a) defenceFactReaders: BUILT (CONFIRMED; 17:25 UTC).** The walker gains `WALKED_IN_HOME`, a named, exact list of files
inside the home's directories that ARE walked (one entry, `src/domain/facts/institutionFlags.js`, with its reason; its
existence asserted in guard-the-guard). The three rows moved to it (the key renamed, count and reason byte for byte).
Totals before and after: 73 / 18 / 15 (FIRST totals 77 / 20 / 16); `src/generators/priorityHelpers.js` reads 0 in all three
members and has no row. Red at 9da72605bf (3 of 22, by name); green after (22 of 22). Plant: one more name test in the new
file (`hasMutsweepMilitia: hasAny(names, ['militia'])`): the first member red, 5 -> 6, by name; restored by sha256
(ef1291c6611b6521). eslint clean.

**(b) factLayers: LEFT (the next seat).** The ruling: give `scripts/fact-layers-door.mjs` a guarded `--move <from> <to>`
mode, the readers arm only, in its own commit BEFORE the register's: it writes only when every rise is at <to>, every fall
at <from>, the two equal as multisets of (family, line), no other rise or fall in any arm, each moved row keeping its reason
byte for byte; otherwise exit 1, nothing written; its header says it raises nothing. Prove three refusals by execution in a
scratch worktree (one extra line at <to>; one family changed; a line left standing at <from>), the register's bytes
unchanged each time; if the door has a test file add the three arms there, else no harness. Then, in its own commit:
`node scripts/fact-layers-door.mjs --move src/generators/priorityHelpers.js src/domain/facts/institutionFlags.js`; every
arm's total equal before and after; the walker green; the plain read 0 rises, 0 falls. (Measured here: 19 rises equal 19
falls, line for line.)

**(c) presumedThings: LEFT (the next seat). RULED A MOVE, NOT A RISE; rows 11 -> 12, occurrences unchanged; the owner is
told, his to veto.** The proof is a script committed under `tools/`: every fresh hit at the new path has the same whole
literal (hash) in `src/generators/priorityHelpers.js` at c3a911fe3^ under the same thing, and per thing the occurrences
across the two files are equal before and after; its table goes in STATE. Every row stays in its own register. Three of
the eight stale rows are FIRST-register rows (guildhall, mercenary, watch: `after-release`), so this door needs the same
guarded `--move <from> <to>` as (b) (rows at <to> equal the stale rows at <from>, thing, reason and hash; each kept in its
own register; refused otherwise). THE NINTH ROW: the widened `house: academy` row (8f8aa8b21d5ed32c) stays at the old
path (it still covers line 80); its twin is banked at the new path, same thing, same reason (`family`). Say which mode wrote
each row. The walker green, no stale row, no row twice. A rise by OCCURRENCE anywhere is still a STOP.

## PART 2, H4's ONE MEASURE: CLOSED AS "ALL NAMED LIMIT" (CONFIRMED; 2026-12-08 16:10 UTC)
| item | proof |
|---|---|
| the question (T-5) | over the births, does the guard line's maker (`safetyProfile.js :: generateSafetyProfile`, its branches on `flags.militaryEffective`) reproduce the value the record stores (`economicState.safetyProfile.guardEffectivenessDesc`)? |
| the tool | `tools/h4GuardMeasure.mjs` (`node docs/chair/2026-12-05/sixteenth/feed-cure-8/tools/h4GuardMeasure.mjs 100 <out.json>` from the tree root): 600 births, the six tiers 100 each, the military, criminal and economy sliders and the route varied by the index |
| how the maker is called | on the record's own config, tier and roster, under the stream the economy was derived in (`pipeline.js` forks one per step: `<seed>::generateEconomy`, or `<seed>::economyReconcilePass` when the roster changed after the economy; the maker reads the stream's seed for its voice and takes no roll), then through the one later pass that rewrites the guard line at birth (`assembleSettlement.js :: withGuardPaidFromDefence`, `keptGuardLine`), called as that pass calls it |
| the count | **600 of 600 reproduced byte for byte** (495 in the economy step's stream, 105 in the reconcile pass's); the maker's line before the late pass equals the stored line on 423; on the other 177 the late pass is the whole difference |
| the branches reached | `militaryEffective` below 30: 379; 30 to 55: 111; 55 to 65: 32; 65 and over: 78 (every tier reaches at least two bands) |
| verdict | H4 CLOSES AS "ALL NAMED LIMIT": the five values join the influence figures' named limit (FEED-CURE 7's reading of the makers, W-164's form); no arm is built and no value is changed |
| NAMED for the chair | the stored guard line is the maker's line passed through `keptGuardLine`, which reads the roster and the defence profile (the purse words). That pass is part of the birth and was reproduced too; this seat did not classify it beyond that |

## PART 3, S, THE PLANTS AS SWEEP ENTRIES: BUILT (da49697b11; CONFIRMED; 2026-12-08 16:32 UTC)
| item | proof |
|---|---|
| read | `scripts/mutation-sweep.sh` whole (source); `tests/lint/mutationCoverageManifest.test.js` whole; the manifest by `tools/manifestRead.mjs` (`shape`, `rows <regex>`, `diff <rev>`), never printed whole (T-8) |
| the entries | #183-#188 (W2's six forms) as `check_caught_planted` on arm (g), bodies as FEED-CURE 4 kept them; #189-#193 as `check_caught` on `tests/security/presenceFlagsShownHouses.test.js`, each with an expected title. FEED-CURE 6 kept no bodies for #189-#193: this seat rebuilt each from its description and measured it in a plant worktree, restored by sha256: #189 4 red of 7 ((ii) births, (ii) fixture, (iv), (vi), as FEED-CURE 6 recorded); #190 1 red ((ii) fixture, as recorded); #191 1 red ((i), as recorded; its body acts over no house when nothing is hidden, because a cure over every shown house changes nothing); #192 1 red ((ii) fixture; FEED-CURE 6 recorded (iii) too); #193 5 red ((ii) births, (ii) fixture, (iv), (v), (vi)). Their three target files joined `MUTATED_FILES` |
| the manifest | diff against da49697b11^ is ADDED ROWS ONLY (14 lines, no line changed): the invariant row of `presenceFlagsShownHouses` claims #189; ten meta rows (#183-#188, #190-#193); and three invariant rows the totality arm named for this lane's own files: `playersMakersAtRest` and `playerViewSearchAtRest` (rationales: proven by plants #178-#179 and #181-#182, claimed by meta rows), `playersRumorIdShowsNoPower` (rationale: red first, re-executed here on the tip with the cure put back to 47d1265153^: 1 red of 3; restored, 3 of 3). `uncoveredBaseline` not moved (186) |
| each entry run once | `tools/sweepOne.mjs` (the sweep's own prologue, functions and epilogue around the named entries): the 11 new entries and #178, #179, #181, #182: **15 CAUGHT**. The six W2 entries were run a second time alone (16:32 UTC, 6 CAUGHT, `exit 0`) because this seat's own `pkill` of a measuring run killed one of their vitest runs in the first pass (it read BROKEN). Tree clean after each pass |
| the totality arm | red at 9da72605bf on six files; red at da49697b11 on two only, `tests/security/figurelessRosterReadsEmpty.test.js` and `incomeMixFollowsPrintedShares.test.js`: the figures lane's, in the base this lane was cut from, their rows already on the join (c0a157a5ce). Every other arm of the manifest test green |

## PART 4, W, THE WALKERS' RULE: BUILT (CONFIRMED; 2026-12-08 16:55 UTC)
The walker arms of `tests/security/playerFilesAtRest.test.js` are (d) the producers, (f) the census and (g) the projection.

| point (W-124) | what the arms do now |
|---|---|
| 1, read as the engine reads | one reader for all three (`codeOf`): the file is parsed by espree (the linter's parser, JSX on) and only its comments are blanked, a newline kept; a string's or a template's content is never taken for a comment. A file it cannot parse is counted whole (in `src` today: `src/vite-env.d.ts` alone; 2,727 of 2,727 js/jsx files parse) |
| 2, every habitual form | (g) and (d) share one counter (`refsOf`): the name in any form, and each namespace binding of the module, a backtick specifier included. (d) now holds a producer at exactly its import plus its owner's copies (calls carrying `full`); any other appearance is bare. (f): a reader's name in any form is a read (call, optional call, `call`/`apply`/`bind`, handed on, member by dot or quoted key, an import or destructuring that names it); a reader BOUND under another name (static, default, or a dynamic import or `require` destructured with a rename) is a read whatever form the local takes; a namespace binding of a module that exports a reader (`import * as`, `export * from`, a load held whole) is a read; a default re-export is followed |
| 3, the census's surface | joined: the slicers' home `src/domain/ai/` (6 files, none reads a feed today), the players' makers `src/domain/display/players*`, `domain/townMap/audienceProjection`, `domain/townScene/sceneProjection`, `domain/dossier/{dossierSearch,linkMentions}`, `components/new/{defenseDeskRead,publicProseCompose}` |
| 4, the projection's sibling | (g) counts `publicSafe.js :: publicVeiledRecordOf` (the owner's record after the root pass) outside its definition, each file listed with its reason and its proving line: `components/new/publicProseCompose.js` 2, `components/new/defenseDeskRead.js` 3, `components/new/powerDeskRead.js` 3; a rename of either name fails anywhere |
| 5, named limit | a name assembled at run time is not chased; a namespace binding is counted, so a computed read through one is caught at the binding |

MEASURE FIRST, then the plants (tools `tools/wPlants.json` and `tools/wMeasure.mjs`, run in a plant worktree outside the
checkout, each planted file removed and the tree clean after each):

| # | form (planted file under src) | today 9da7..c787 | after |
|---|---|---|---|
| 194 | (g) a string holding `//` hides the import and the call on its line (`domain/townMap/`) | unseen | (g) red, file named |
| 195 | (g) a template opening `/*` and another closing it hide the lines between | unseen | (g) red |
| 196 | (g) the sibling `publicVeiledRecordOf` called in an unlisted file | unseen | (g) red |
| 197-199 | (d) a producer (`domain/briefs/`) takes the projection by optional call, as a value, through `.call` | (g) only | (d) and (g) red |
| 200 | (d) a producer's string holding `//` hides its bare call | unseen | (d) and (g) red |
| 201-208 | (f) a tab reads a reader by optional call; `.call`; as a value; a quoted key on a namespace; a renamed dynamic destructuring; a default re-export imported back; a namespace bound and read by a computed key; behind a string holding `//` | unseen | (f) red, file named |
| 209 | (f) the slicers' home reads the realm feed (`domain/ai/`) | unseen | (f) red |
| 210 | (f) a players' maker's home reads the pulse history (`domain/display/players*`) | unseen | (f) red |
| control | (g) a backtick dynamic import read by name | (g) red (already seen) | (g) red |

THE COUNT THAT ROSE (the chair's to sign; no pin lowered): arm (f)'s rows 24 -> 26 and its through list +2, both real
readers the wider surface (point 3) sees, both through the players' feed: `src/domain/display/playersFeedAtRest.js`
(the players' feed's own home: it is the feed) and `src/domain/display/playersChronicleAtRest.js` (the one reader of a
realm snapshot's chronicle, through the feed; the arm already asserted that). The new forms and the reader add no row.
Arm (g)'s projection list is unchanged (no listed count moved); its sibling list is new (three files, 2, 3 and 3).

Part 4 closed at 7529b32f8e: the whole players' files test in the checkout, 10 of 10 (CONFIRMED); the eleven sweep entries
that run it (#144, #173a, #176, #177, #180, #183-#188) run once more on the new arms by `tools/sweepOne.mjs`: 11 CAUGHT,
tree clean (CONFIRMED). Plants #194-#210 are executed proofs, kept runnable in `tools/wPlants.json`; they are NOT yet
sweep entries (owed, as W2's were: the next seat or the chair's word).

## PART 5, THE PRE-CHECK FOR STEP 13: DONE (CONFIRMED; 2026-12-08 17:10 UTC; nothing pushed, the scratch removed)
The join's tip had moved to **94af04e787** (the doors' debts merged). In a scratch worktree, the lane's tip 6c1ebde3a4 merged
into it: two conflicts, `scripts/mutation-sweep.sh` (three hunks: MUTATED_FILES twice, the entries' tail) and the manifest
(one hunk, the invariant rows), all appends on both sides, resolved with both kept (the marker lines removed; the manifest
parses; `bash -n` clean). On that tree:

| file | result |
|---|---|
| `tests/security/playerFilesAtRest.test.js` | **10 of 10: ARM (f) IS GREEN** on the merged tree, its pin at 26; no other lane brought a reader that moves it |
| `tests/security/presenceFlagsShownHouses.test.js` | 7 of 7 |
| `tests/lint/mutationCoverageManifest.test.js` | 10 of 10 (the totality arm green: the figures lane's two rows are on the join) |
| `tests/lint/defenceFactReaders.walker.test.js` | 3 red of 22, the same three as at the lane's tip (part 1, waiting) |
| `tests/lint/factLayers.walker.test.js` | 1 red of 17, the same (part 1) |
| `tests/lint/presumedThings.walker.test.js` | 2 red of 43: part 1's nine fresh hits and eight stale rows, AND one fresh hit more, in `src/components/generate/PlaceInRegionCard.jsx`, a file this lane never touched: PLAUSIBLY the join's own (not run on the bare join) |

## THE CHAIR'S SECOND WORD (received 17:23 UTC) AND WHAT THIS SEAT DID WITH IT
- ARM (f)'s PIN 24 -> 26: SIGNED BY THE CHAIR, named for the owner (his to veto). The receipts that both readers stood
  before this seat (CONFIRMED, `git log --diff-filter=A` and `git log -S`): `src/domain/display/playersFeedAtRest.js` was
  added already reading the feed in 2a92d51ed3 (2026-12-05, PLAYER-FILES); `src/domain/display/playersChronicleAtRest.js`
  was added reading it through the players' feed in 7b83b69b48 (2026-12-06, SCREEN-FEED 3).
- THE ONE HIT IN `src/components/generate/PlaceInRegionCard.jsx`: `tests/lint/presumedThings.walker.test.js` run once on
  the BARE join at 1aeee92d6a (a scratch worktree, removed): 1 red of 43, that hit alone (`house: library`, "No campaigns
  yet. Create one in the Library, then return here."). It stands without this lane: the join's own (CONFIRMED).
- LEFT for the successor, in this order (the chair's word): part 1 (b) and (c) as written above; then ARM (v) of
  `tests/security/presenceFlagsShownHouses.test.js` cured (it reads EVERY birth of the corpus, not only those
  `hidesAHouse()` returns, and asserts the count it read is the corpus's; the plant that overwrites the owner's roster is
  then red in (v) by name, restored byte for byte, and entered in the sweep with the others; a birth where the owner's
  record moves or the players' record differs is a FIND: STOP, send it, change nothing in `src`); then plants #194-#210
  as sweep entries in part 3's form from `tools/wPlants.json` (manifest rows added only, each run once by
  `tools/sweepOne.mjs`, `uncoveredBaseline` unmoved); then the pre-check again on a merge with the join's tip (1aeee92d6a
  or later): the three walkers green but for the join's own hit above, arm (f) green at 26, the manifest and presence
  tests; nothing pushed from the scratch. Close `FEED-CURE <n> BUILT <sha>`.

## CLOSE: FEED-CURE 8 STOP 1 (at the seat's context line)
Parts 2 to 5 are done; part 1 (a) is built as ruled. Part 1 (b) and (c) are LEFT, exactly as written under PART 1 above.
Resume: `npx vitest run tests/lint/factLayers.walker.test.js` and `tests/lint/presumedThings.walker.test.js` (red at the
tip, by name), then (b) and (c) as ruled; then the pre-check's three walkers again on a merge with the join (the defence
walker's three reds there are cured by (a)).

Owed, beyond this seat: plants #194-#210 as sweep entries (bodies runnable in `tools/wPlants.json`); the chair's
signature on arm (f)'s pin 24 -> 26.

## WHAT CHANGED, FILE BY FILE (the whole seat)
- `scripts/mutation-sweep.sh`, `scripts/mutation-coverage-manifest.json` (rows added only): part 3.
- `tests/security/playerFilesAtRest.test.js`: part 4, arms (d), (f), (g) and their shared reader.
- `tests/lint/defenceFactReaders.walker.test.js` and its three registers (the key moved): part 1 (a).
- `docs/chair/2026-12-05/sixteenth/feed-cure-8/tools/`: `h4GuardMeasure.mjs`, `manifestRead.mjs`, `sweepOne.mjs`,
  `wPlants.json`, `wMeasure.mjs`.
- This file. No source under `src`, golden, register or stored figure changed.

