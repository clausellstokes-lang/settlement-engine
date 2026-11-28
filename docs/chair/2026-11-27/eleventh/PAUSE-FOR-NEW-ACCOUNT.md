# THE PROGRAM PAUSED FOR A MOVE TO ANOTHER ACCOUNT

Written by the eleventh chair (session_01FE9mEthgX1MWyoXmba8tyv, Opus at max) at 20:27 UTC on 2026-11-28. Every hour here is from `date -u`.

The owner's words: **"Now focus all your attention on recording and pausing all the work of each lane for continuation in a different account."**

What the pause did:

- **20:22 UTC.** The stop order went to all seven working seats. Each one must:
  - start no new work;
  - commit everything to its OWN branch (unfinished code as one commit "WIP (paused for account move): …", or a patch file);
  - write a `PAUSE-STATE.md`;
  - push;
  - answer "PAUSED <branch> <sha>".
- **20:25 UTC.** The chair's only scheduled check-in (21:05) was deleted. Nothing restarts by itself.
- **The line did not move.** Nothing is mid-landing, and the landing place is free.

## 0. A NEW CHAIR STARTS HERE: THE READ ORDER

1. `docs/OPERATING_STANDARD.md`: the standard for every session on every account.
2. This file, whole.
3. `docs/chair/2026-11-27/eleventh/CHAIR-HANDOFF-ELEVENTH.md`:
   - **V37**: the four compensations that bind an Opus chair.
   - **V38**: the Fable allowance, and readers on Opus.
   - **V44**: every seat's state at 20:03.
   - **V45**: this pause.
   - Read earlier entries only as a ruling points to them.
4. The line's record:
   - `docs/chair/2026-11-20/seventh/ci/LINE-NOW.md`;
   - `RED-AT-LINE.tsv` beside it (72 rows);
   - the landings ledger, which lives ON THE LINE, not on this branch: `docs/chair/2026-11-17/sixth/LANDINGS-SIXTH.md` on `lane/join-2026-11-14`.
5. For each lane in §3:
   - its rulings file (on this branch);
   - its seat's `PAUSE-STATE.md` (on the seat's own branch: `git fetch origin <branch> && git show FETCH_HEAD:<path>`).

   The PAUSE-STATE says exactly where the seat stopped. The rulings file says what is ruled. Where the two differ, the rulings file binds, and the difference is written down before work resumes.

## 1. WHAT DOES NOT CARRY OVER TO THE NEW ACCOUNT

- **The sessions on this account cannot be messaged from another account.** That covers the chair and the seven seats in §8.
  - Their work is pushed to origin. Their containers, scratch files and running processes are lost once reclaimed.
  - A new seat is a new session on the new account, started from its brief (§6).
- **The chair's container worktrees (`/home/user/wt/*`) are lost.** Everything in them is on origin. The chair's worktree was clean at 20:27, and so was the line's (at 14f4acfd7). To rebuild them:

  ```
  git clone <the repo>
  npm ci
  npx husky      # in EVERY checkout; it installs the pre-commit hook; one reader once pushed without it
  git worktree add ../wt/chair lane/chair-2026-11-08
  git worktree add ../wt/line  lane/join-2026-11-14
  ```

- **About 25 briefs in `docs/chair/2026-11-27/eleventh/prompts/` name the old chair's session id** (session_01FE9mEthgX1MWyoXmba8tyv) as the reply address. Before any brief is reused, replace that id with the new chair's own.
- **GitHub on the new account:** the repository `clausellstokes-lang/settlement-engine` must be connected there. That is the owner's hand.
- **The model allowances are the new account's own.** See §7.

## 2. THE LINE AT THE PAUSE

- **The line:** `lane/join-2026-11-14` at **14f4acfd7**. It holds points 122 and 123, landed 16:09 UTC on 2026-11-28 as a fast-forward of aef8f9962. It is the head of the owner's draft pull request #75.
- **CI on this tip:** run 46163672455 (number 1306), read by name at 17:07 UTC with `ci/ci-read-123.py` and `run-14f4acfd7.tsv`.
  - 72 failing rows. All 72 are on `RED-AT-LINE.tsv`; none is new; no listed row went green.
- **The gates at the tip** (from LINE-NOW):
  - the whole suite at a03ba9359: 58 failed, all now on the list;
  - `tests/lint`: its four known reds only;
  - `tests/architecture`: green;
  - typecheck ratchet: 167 of 167;
  - strict domain: 1,113 of 1,113;
  - build: clean;
  - `VERIFY_DIST=1 tests/build`: 13 red, all on the list.
- **A named release blocker:** point 122 leaves some economy slots empty until the survey's solvency lines (S-B2) land on the line.
- **The landing queue.** A lane lands when it is ready; the nearest is first:
  1. point 124's join;
  2. the survey's first half;
  3. the voices;
  4. 124b;
  5. point 125 (range);
  6. COLD-READ-20 and the rest of the prerelease list;
  7. **the share veil, LAST, before the release.** The owner's words: "the veil comes after everything else but before the release".

  The release itself (the merge, the deploy) is the owner's.
- **The landing procedure** (as for 122 and 123):
  1. The seat's "TIP?".
  2. The chair reads the diff itself (V37 (1)).
  3. The whole suite as four Sonnet shards on child machines (`shards/render.sh LABEL k 4 <sha> <branch> ""`, k = 1..4; the runner is `prompts/TEMPLATE-SHARD-RUNNER.txt`), sorted by `shards/results/sort.py LABEL 4` against RED-AT-LINE.
  4. The lane reader's last word.
  5. The fast-forward of the line.
  6. The row and gate paragraph in `LANDINGS-SIXTH.md`.
  7. RED-AT-LINE and LINE-NOW.
  8. CI's run read by name (the `ci/ci-read-123.py` pattern).

## 3. EACH LANE AT THE PAUSE

The shas below are what each branch held on origin at 20:27 UTC. §8 gives each seat's final pushed sha after its stop.

### 3.1 POINT 124, "A RENAME KEEPS THE PAGE" (E26)

- **Seat:** RENAME-BUILD.
- **Brief:** `prompts/START-RENAME-BUILD.txt`.
- **Rulings:** `rename/RULINGS-RENAME-BUILD.md` (K1 to K4, K-REG-2).
- **Pause state:** `docs/chair/2026-11-27/eleventh/rename/build/PAUSE-STATE.md`, on both branches.
- **K3 proof:** `rename/build/K3-PROOF.md`.

**THE JOIN** is on `lane/stack-124-cure2-2026-11-28` at **0b7ddf8c0**. In order:

- K2-4: 9bccdbe4b.
- K2-6: d15169715. This is the leaf plus the accepted `vite.config.js` pin: `if (id.includes('/src/lib/wholeWord.js')) return 'kernel';`.
- The merge of the line 14f4acfd7: 9e06e5832.
- K2-5: c540f4e62.
- K2-7: a1e52d761.
- The registers: c5bf2d887, 06e333035 and 0b7ddf8c0.

**THE JOIN IS COMPLETE (paused at 1fd9cf0de, 20:49 UTC) AND READY FOR "TIP? 124 (join)".** The seat had not yet sent it. Since 0b7ddf8c0:

- **edc9dae70, K-REG-2 (1).** The OC1-form re-record, done once through their own libraries: the news-voice, news-headline and prose-family contracts, and the OSR walker's producers arm. The owner may veto it.
- **1fd9cf0de, `JOIN.md`** (docs). It records:
  - K-REG-2 (2), the title-fall trace: 77 titles, none a finding;
  - `VERIFY_DIST=1 tests/build` on a FRESH dist of 0b7ddf8c0: exactly the base's 13;
  - the sizes against 14f4acfd7 and 5ad631588;
  - `tests/lint` whole on edc9dae70: 3 files and 4 tests red, exactly the line's four (proseCorpusBytes ×2, proseComposed, siteCoherenceRatchet C1); 228 files passed.

**Next, in order:**

1. **The new chair reads the join's work itself** (V37 (1)): above all edc9dae70's re-record and JOIN.md. It then accepts or rules on "TIP? 124 (join) 1fd9cf0de". No seat needs to send it.
2. **The landing procedure, §2:** label LAND124, branch `lane/stack-124-cure2-2026-11-28`, sha 1fd9cf0de (or edc9dae70; the top commit is docs only).
3. **READER 124's last word** on the join: K2-4 to K2-7, the merge, K-REG-2's re-record and the title trace.
4. **The landing.**
5. **Then 124b merges the join branch in** (a merge, never a rebase).

**124b** is on `lane/stack-124-rename-wip-2026-11-28`, last finished at **43fb7823e** and paused at **235653b91** (its PAUSE-STATE and STATE; nothing half-done in code). Its PAUSE-STATE spells out each of K3-2's five 17:16 judgements, K3-3 (a) to (d), and K3-4 with their red-first cases. It also lists the traps already hit: a `node_modules` symlink reads as dirty, so add it to `info/exclude`; Rollup folds an unassigned import into a manual chunk.

- **Done:** K4 is proven. K3-2 is built (952b66bd9) and proven (05adfdae4, 43fb7823e).
- **Owes, after the join lands:**
  - K3-2's 17:16 judgements: the faces pin, a real build, and the eight classifiers on every power;
  - K3-3 (`kind.office`);
  - K3-4 (the seat form's kind);
  - the 124b registers by their doors;
  - "TIP? 124b";
  - then its own independent reader.

**For the owner:** the first paint grows by +2,561 raw, +1,020 gzip and +907 Brotli against its base. That is his size signing.

**READER 124**

- **Brief:** `prompts/START-READER-124.txt`.
- **Branch:** `lane/reader-124-2026-11-28`, paused at **e06e626f2** (70288ff76 at 20:27).
- **Pause state:** `rename/reader/PAUSE-STATE.md`.
- **Owed at the pause:** its whole report on 864b6e493. It came in PARTIAL (below).
- **AT THE PAUSE** (from its own transcript): it had not seen the 20:22 order. Its report was a DRAFT in its scratch (`/home/user/r124/report-draft.txt`), with runs queued to about 21:00.
  - Its figures so far, on 1,800 births: the DM's words rewritten 1,800 to 0; a revert prints the old name 1,788 to 0; records moved 0; every page re-dealt once (C 900/900, V 900/900).
  - **20:51 UTC (`date -u`; the messages themselves say "20:53", an hour stated ahead of the clock): sent a "now" message:** stop the queues, push the report as it stands (partial, marked) with the notes, and write PAUSE-STATE.
- **ITS REPORT CAME IN PARTIAL AT 21:02 UTC.** It is `rename/reader/SECOND-READER-124.txt` at **e06e626f2**, with `reader-notes.md` and `PAUSE-STATE.md`.
- **Its verdict: "10 findings; 124 stands on what ran."**
- **Findings 1 to 5 are the stoppers and gates the join already cures:**
  - (1) and (2): K2-3;
  - (3): K2-4;
  - (4): K2-6;
  - (5): K2-7.
- **NOT YET RULED; the new chair rules these:**
  - **(6) K2-1 is blind.** Renaming to a word already in a home, then back, is not byte for byte ("Ana keeps the Ford gate" becomes "Ford keeps the Ford gate").
  - **(7)** The 0.10.0 TWIN in `security/traditionDescriptionSharedPage` survives mutant M4: it proves the key, not the floor. K1b-1(a)'s twin is too narrow.
  - **(8) An older fault:** `stateProse :: properFill`'s ASCII `/^[A-Z]/`. Towns whose names start with Ö or Á print no desk blocks, and a rename lights them (C dp-thorp-21).
  - **(9)** `normalizeSettlement :: contentId` hashes the name, so an id-less record renamed before its id is saved re-deals (3 of 3).
  - **(10)** A share stamped before a rename prints the old name (C 200/200). This is the share lane's (A18's family).
- **Its judgement of the rulings:**
  - K1b-1(a)'s twin is too narrow (7);
  - K2-1 is blind (1, 2, 6);
  - K2-5 (4) missed (5);
  - the TIP's size line missed (4);
  - the rest are right.
- **Open, NOT run:**
  - **THE JOIN 1fd9cf0de (it read to a1e52d761 only);**
  - K1 against K1b on C;
  - the V rename runs;
  - 16 of K1b's mutant files;
  - real PDF bytes, Foundry, saves and AI (stubbed);
  - the whole suite.

  Its PAUSE-STATE gives each run's command. **A new reader finishes these, and the join's last word, before point 124 lands.**
- **A new reader's job:** finish the open runs above, then give the join's last word on 1fd9cf0de. That covers K2-4 to K2-7, the merge, K-REG-2's re-record (edc9dae70) and JOIN.md's 77-title trace. (The earlier "47-title" count is superseded by JOIN.md's 77.)

### 3.2 THE SURVEY'S FIRST HALF (S-A to S-E)

- **Charter:** `SURVEY-CHARTER.md`. **Design:** `SURVEY-DESIGN.md`.
- **Common brief:** `prompts/START-SURVEY-COMMON.txt`.
- **Rulings:** `survey/RULINGS-SURVEY-BRANCHES.md`.

**SURVEY-TABLE**

- **Brief:** `prompts/START-SURVEY-TABLE.txt`.
- **Branch:** `lane/survey-table-wip-2026-11-28` at **436129b01**.
- **Pause state:** `survey/table/PAUSE-STATE.md`.
- **Accepted:** S-D, at "TIP? 436129b01" (20:01 UTC). S-E-6 is held in it.
- **Paused at cc39b20c6** (20:35). Nothing in code is uncommitted.
- **S-E-3's MEASURE IS DONE, NOT YET RULED.** The files are `survey/table/S-E-3-MEASURE.md` and `S-E-3-REFUSED.tsv`, with the instrument kept as `tools/se3*.txt`.
  - The property measured: every printed side is true on the final record.
  - Over 1,800 pages (3,455,938 printed notes), **55 notes are refused on the final record, on 50 pages (C 3, V 47)**. Every one was drawn at birth.
  - `SAFETY_LINE_SIBLINGS` is 0: S-D U1 cured the reader's 13.
- **What the 55 are:**
  - **42 are house descriptions:** 16 Customs house, `no institution: docks` (S-E-2's 16 V towns), and 26 Charcoal burner, `no terrain: forest`. The record lost the docks or the forest after the description was drawn, and the owner's page still prints the birth's description. These belong to FINAL's S-A-1 and S-E-2.
  - **3 are the guild hook and history line:** the census's own `guild` row.
  - **8 are the stress line** (`institution: temple`), on 4 pages.
  - **2 are NPC loyalty hooks.**
- **THE NEW CHAIR RULES THE CURE.** The two forms named:
  - a census row at its measure that may only fall (it would bank 55 on 50 pages);
  - the lines' own cure.
- **Then it holds for the survey's join with FINAL** (§3.2, below). At the join, `node scripts/page-clash-census.mjs --write` runs on a clean tree, about 35 minutes.
  - The chair expects, on the reader's view: presence 0, guild 1, prosperity 29, and the fixed sample's C:dp-hamlet-26 `[]`.
  - TABLE's own tip reads prosperity 0, guild 3, presence 1.
- **Its "must not" list is in its PAUSE-STATE.** It includes: the projection pins (3,182; RED-AT-LINE rows 64 and 65) and proseComposed A0b's ceiling (row 51) are the OWNER's; never commit `scripts/census/zz-*.census.jsx`.

**SURVEY-FINAL**

- **Brief:** `prompts/START-SURVEY-FINAL.txt`.
- **Branch:** `lane/survey-final-wip-2026-11-28`, paused at **d543e078d** (5b2cb3e9c at 20:27; 7b78be895 at its first pause line). Its "PAUSED" message named "ca18a1ba1", which is NOT an object in the repository. Origin's tip, checked by the chair, is d543e078d. The last code step is c76b07c6d, pushed with the hooks green at 20:58.
- **Pause state:** `survey/final/PAUSE-STATE.md`.
- **Accepted:** S-D (b99b16928) and S-D-Y1-b (dd944d83b).
- **AT THE PAUSE** (from its own transcript): it had not seen the 20:22 order, so at 20:51 a "now" message interrupted its turn. (The message says "20:53"; the clock said 20:51.) It pushed first, then paused.
- **FIVE UNITS BUILT SINCE ITS LAST "TIP?"**, each red first and all pushed. **The chair has NOT read them.** Its PAUSE-STATE holds the table.
  - **a5aa779cf, S-D-Y1-c.** `data/verySafeLines.js`: the "streets" forms declare `tier: ≥ village`. Below a village come the twins taken at 19:56: reader "The {force} keeps order here." / "Order holds here."; owner (i) "…keeps order, but crime is rising all the same."; (ii). It moves the 8 small V towns' reader lines.
  - **644b22e66, S-E-1.** `tests/security/finalGatesHeld.test.jsx` holds F5, F9, F10 and F11, each red on its mutant. `printRecordOf(settlement, { audience })` fails closed with no audience, and every caller states one.
  - **d5c3601e8, S-E-2.** A reader's house description is re-answered on the floor over every sibling set. Red first on V dp-metropolis-4, -19 and -29. Four security arms are re-pointed, as the ruling overrules them.
  - **c34c45a26, S-E-4.** The owner's History tab reads `printRecordOf(r, { audience: 'owner' })`. Red first on C dp-hamlet-26 and V dp-hamlet-106.
  - **c76b07c6d, S-E-5.** A Defense copy with no catalogue id matches by a name that exactly one roster house holds. Red first on C dp-town-2.
- **THE S-E CENSUS WAS STOPPED** at C 900 of 900 and V 623 of 900. Its tools are on the branch as `survey/final/tools/*.txt`; the command is in its PAUSE-STATE. The partial figures:
  - records moved 0;
  - S-E-2's reader lines moved: C 0, and V 0 in rows 0 to 622. **The 16 V towns S-E-2 is for are metropolises (rows 750 and up) and are UNMEASURED.**
  - S-E-4: 1 C town and 1 V town;
  - S-E-5: matched copies C 2,817 to 3,031, and V 743 to 835 (of 623 towns).
- **A GAP THE NEW CHAIR MUST CLOSE: S-D-Y1-d IS NOT BUILT.** It was ruled at 20:06 (`survey/RULINGS-SURVEY-BRANCHES.md`):
  - On a READER's page, a Very Safe town WITH A CRIME WAVE prints the owner's (i), and its twin below a village.
  - `crimeWaveStands` reads identity fields alone.
  - Red first: a V wave town's reader page, with every History address hidden, prints (i).

  It is NOT among the five. **Confirmed by the seat at 21:07 UTC:** "your 20:07 (S-D-Y1-d) and 20:22 messages reached me only at 21:03". Its PAUSE-STATE (d543e078d) now names Y1-d as next step 0, with the accepted tips b99b16928 and dd944d83b.
- **NEXT, IN ORDER:**
  1. **S-D-Y1-d**, red first.
  2. **The S-E census on all 1,800**, using the command in its PAUSE-STATE. It covers records moved, S-E-2's lines (the 16 V metropolises), S-E-4 and S-E-5.
  3. **The `tests/lint` sweep**, EVERY walker file ALONE. The expected reds:
     - the line's three: proseComposed, proseCorpusBytes and siteCoherenceRatchet;
     - the registers named for the join: proseWiringCensus, sovereigntyLightingContract, writerReach, observedShapeReaders' input drift, and wiringCensusDeclared's three rows.
     - Anything else red is the lane's. Run it on the line before calling it the base's.
  4. **ONE "TIP?"** with each cure's count.

**READER SURVEY-1B**

- **Brief:** `prompts/START-READER-SURVEY-1B.txt`.
- **Branch:** `lane/reader-survey-1b-2026-11-28` at **c441ef320**.
- **Pause state:** `survey/reader1/PAUSE-STATE.md`.
- **Done:** its whole report (c441ef320) is ruled as S-E-1 to S-E-6.
- **Stopped mid-read at the pause** (paused at 08bc6f312): ONE S-D delta read, FINAL's and TABLE's together. It reads FINAL 07b024fd8..dd944d83b and TABLE 110c28820..436129b01 on a scratch join, covering renders, records, the census by its door and 18 mutants.
- **What was done:**
  - FINAL's base on C is rendered; its records equal 56dafd580's births, 900 of 900.
  - The wave's veil check is done, and it is ruled S-D-Y1-d.
  - Both scratch joins are made. They are clean merges, with nothing resolved by hand.
  - The 18 mutants are defined, none run.
- **What was NOT done:**
  - the tip C render, stopped at 89 of 900;
  - base V and tip V;
  - the unit attribution;
  - TABLE's renders on the join;
  - the census on the join;
  - the mutants.
- **Records 0 on TABLE's U1 is the reader's FIRST check.** U1 changes the generator's guard line (`safetyProfile.js` SAFETY_LINE_SIBLINGS; `assembleSettlement.js` passes `survivalBand` to `keptGuardLine`).
- **The reader's scratch (`/home/user/rs`) is LOST.** The PAUSE-STATE gives every command and every mutant's exact edit, so a new reader can re-make them.
- **Then:** the S-E delta (S-E-1 to S-E-5; S-E-6 is already in TABLE's tip), then Y1-c and Y1-d, as that file orders them.

**THEN THE SURVEY'S JOIN:**

- TABLE and FINAL are merged;
- `pageClashCensus`'s register is re-taken by its door;
- shards, then the landing.

### 3.3 THE VOICES (E28: the voices engine)

- **Seat:** VOICES-ENGINE.
- **Brief:** `prompts/START-VOICES-ENGINE.txt`.
- **Rulings:** `survey/RULINGS-VOICES-ENGINE.md` (V-1 to V-7, the tuning door) and `survey/RULINGS-VOICES-LINES-2.md` (the writers' lines).
- **Branch:** `lane/survey-voices-wip-2026-11-28` at **2cd405c57**.
- **Pause state:** `survey/voices-engine/PAUSE-STATE.md`.
- **Accepted:** "TIP? 732fd8451" (V-4 through D-2b), and the owed measure 19ac8ab31.
- **Paused at 0c07ec484** (20:25). The tree was clean at 2cd405c57; nothing in code is half-written.

**DONE since that TIP** (each its own commit, pushed; the chair has NOT yet read these):

- V-6: 13f7757cc.
- The tuning inventory by its door: cb2d1122a (receipt 76/76).
- V-5's veil pair (criminal, hideable): 7c1633b89, `tests/security/voicesVeil.test.js`.
- V-5's ten cases: 3ec08d7fd, `tests/domain/voices/voicesRulesHeld.test.js`.
- The import of writers A3 and B3: a7e761584. Their declarations:
  - .9 needs "a body with members and meetings";
  - .12 and .14 need `tier: ≤ village`.
- The id door banking A3 and B3: 2cd405c57 (162 scopes, 1,198 ids).

**STILL OWED, in order, then "IMPORT? <sha>":**

1. **V-7:** cure the seventeen new lint reds by kind. Nothing is done yet. The seat's PAUSE-STATE lists each one. Its "a stranger" re-wording goes to the chair FIRST.
2. **The two gate reds of 20:08:**
   - type the any-casts (voicePlan 22, cardsOf 13, cardWords 1); never bank them;
   - bring the module-scope cwd roots back to 30 / 17.
3. **V-5's cases 13 and 14:**
   - 13 is `lawful-no-veil-4`, in `tests/security`;
   - 14 is `lawful-ousted-4`.
4. **The measures** on C and V at the new tip. They were stopped at 20:25; the command is in the PAUSE-STATE.
   - Covered: no-line cards before and after V-6; seat-secure .5's share (the target is under 1 in 4); V's most-printed sentence; the person kind's top share; sameness; build; sizes; bootSmoke.
   - **The seat's own measure harness (`/home/user/scratch/vm/`) is LOST with its container.** READER VOICES's harness, on its branch, measures the same corpus and can stand in for it.
5. **`tests/lint` whole:** the line's reds only, attributed against 003fd3b07.

**OPEN FOR THE NEW CHAIR TO RULE** (told by the seat's PAUSE-STATE, not yet ruled): V-5's `floor-no-giveback` mutant SURVIVES. It has been EQUIVALENT since V-6: 0 of 300 C towns change under it. Rule whether that case is dropped as equivalent, or aimed at a town where it can still fail.

**READER VOICES**

- **Brief:** `prompts/START-READER-VOICES.txt`.
- **Branch:** `lane/reader-voices-2026-11-28` at **eed10305b**.
- **Pause state:** `survey/reader-voices/PAUSE-STATE.md`.
- **ITS REPORT ON 732fd8451 CAME IN AT 20:32 UTC.** It is `survey/reader-voices/SECOND-READER-VOICES.txt` on its branch at **8f829ba38**, with `reader-notes.md`.
- **Its verdict: "8 findings; the engine does not stand."** Behaviour stands; the gates fail. Every finding was executed.
- **THE NEW CHAIR RULES THESE FIRST, before the seat's "IMPORT?". The eleventh chair did NOT rule them.**
- **Findings 1 to 8:**
  1. **`tests/lint`:** 17 files pass on the base and fail on the tip, all the voices'. These are V-7's seventeen.
  2. **The ruin filter is STILL UNSAFE.** `cardsOf.js` reads raw `.institutions`. With every quoted house marked ruined, 1,005 of 1,045 stay quoted, so a flattened house would speak as if open. This is V-7's `ruinFilterRoster` code cure. The draw keys are safe.
  3. **Unheld rules (surviving mutants):** fourteen, as V-5 counts them. The reader read 732fd8451, before V-6; the seat says `floor-no-giveback` is equivalent since V-6 (§3.3 above). The reader also names four equivalents: session-dm-on, D-own-card-speaks, C-losers-kept and occupier-rule-off.
  4. **Thin pools:** `seat-secure.5` prints in 88 of 103 C towns and 63 of 79 V towns (ruled at most a quarter). The hired houses share three watch lines. B-2 and I-2 were pending on 732fd8451; A3 and B3 are now imported (a7e761584), and the owed measure re-reads this.
  5. **Ruling 7:** renaming the ruling power re-deals other cards in 263 of 900 C towns. This bears on point 124 ("a rename keeps the page") and the voices' join, where `pickKeyOf` changes.
  6. **The liar always prints** (314 of 314, 243 of 243). Ruling 11 says "at most one". Rule which is meant.
  7. **Ruling 9 as worded:** 65 C quotes are given to outsiders while a first-tier person stood unspent (dp-city-32). Also, 42 | 34 cards spend a speaker and print nothing; V-6 brings that to 0.
  8. **The build shape:** the lines ride `data-lazy` (+130,117 B raw, +29,512 gzip), which about 150 lazy chunks import (LandingBelowFold, SignInPage). That is not "ONE dynamic import". It is also the owner's size signing.
- **Its judgement of the chair's rulings (12):**
  - (D) to D-2 / D-2b, and V-2 to C-2: both were too wide. Both are already corrected.
  - **V-6 is right in aim but too wide.** One added `crisis.seat` line moves 31 speakers in 24 towns, against E28's stability. Its narrower form: return a no-line card's mouth. **Rule whether V-6 (13f7757cc) is narrowed.**
- **What it did NOT check:** three PDF variants; a real browser; played worlds; a session with stored custom traditions.
- **Then:** the delta above, read against these findings. Paused at **305dab18d**. Its PAUSE-STATE lists what it answered, what it left (V base pages only a 180-town sample; three PDF variants; no real browser; the ruin filter not rendered; V-6 judged on its own emulation) and the exact checklist for the coming delta.

**THEN:**

- the voices' join with the line: point 124's `pickKeyOf` is a one-line change at the join;
- the owner's 60-quote sample;
- shards, then the landing.

**For the owner:** the voices' lazy chunk grows by +130,117 bytes. That is his size signing.

### 3.4 NOT RUNNING AT THE PAUSE

- **POINT 125, "RANGE"** (E27; ruled for this release, the owner's to veto).
  - Draft lines: `lane/range-lines-2026-11-28` at 93a1bc3fd.
  - Brief: `prompts/START-RANGE-LINES.txt`.
  - Measure: `survey/range/`.
- **THE SHARE VEIL (VEIL-56).** Paused by the owner's order: it goes last, before the release.
  - Branch: `lane/veil-56-2026-11-27` at 468fd902a.
  - Pause page: `docs/chair/2026-11-27/eleventh/veil/v56/PAUSE-2026-11-28.md`, on that branch.
  - Brief: `prompts/START-VEIL-56.txt`.
- **The prerelease list:** `docs/chair/2026-11-24/tenth/PRERELEASE-LIST.md`, with `PRERELEASE-ADDED-ELEVENTH.md`. It includes COLD-READ-20, the reader's test at the end.

## 4. THE OWNER'S ITEMS (his hand only; no seat does these)

**Actions:**

- the merge of pull request #75;
- the deploy;
- any migration or SQL;
- any production credential;
- permission settings;
- extra usage, if an allowance runs out.

**Signings:**

- **Size budgets.** The line's five were already over before point 122. Point 124's first paint: +2,561 / +1,020 / +907. The voices' lazy chunk: +130,117.
- **Goldens.** `heraldKnowledgeDeskGolden` (now a RED-AT-LINE row), and any reference record or proof-corpus hash.
- **Tuning numbers.** VOICES_TUNING: the tab cap of 3, and one quote a person.
- **The projection's variant count:** 3,191.

**The veto list:**

- the safety sentences and their twins, including "The {force} keeps order in the streets.";
- WEALTHY v4 ("{settlement} is rich, and spends what it has as fast as it comes in.", needs `nothing laid by`);
- WEALTHY v5 ("{settlement} is wealthy, but it owes a great deal.", needs `place debt`);
- the atom `deep reserves`;
- writer A's six and writer B's five voices lines;
- point 125 itself;
- K-REG-2's hand re-record.

## 5. THE RULES THAT DO NOT BEND

- **Hooks and pushes:**
  - never `--no-verify`, never force-push, never bypass a hook;
  - never push to master;
  - no pull request unless the owner asks.
- **Hosted systems:** never a hosted database, never the `supabase` command, never an edge bundle rebuild.
- **Permissions:** a permission refusal stands. It is never routed round.
- **Gates and tests:**
  - never read a gate through a pipe: use `npm run check:tail` or `sh scripts/gate-tail.sh <cmd>`;
  - never `npx vitest run` with no file named: the whole suite runs as four shards on child machines;
  - a TIP carries `tests/lint` whole, every red attributed against its base.
- **Registers:**
  - every register moves only by its own door, in the unit's own commit;
  - a shrink-only register is never raised.
- **Clock:** every hour from `date -u`, taken first.
- **The owner:** an owner prompt is answered FIRST and IN FULL, in very simple words, before any tool call (Rule 41).
- **V37's four compensations** bind an Opus chair:
  1. the chair reads the work itself;
  2. readers judge the chair's rulings;
  3. measure first, rule second, with the reason written down;
  4. a big call goes to an independent reader before it binds.

## 6. HOW TO RESTART A SEAT ON THE NEW ACCOUNT

1. **Read the seat's PAUSE-STATE and its rulings file yourself first.**
2. **Create a child session.**
   - Source: the repository at the seat's own branch.
   - Builders: Opus at `high`. Readers: the top tier at `max` (§7).
   - Mechanical helpers and shards: Sonnet.
3. **Prompt it with its brief** (the chair id replaced, §1), plus:
   - "THIS SEAT RESUMES A PAUSED ONE.
   - Read `<the PAUSE-STATE path>` on your branch first, then `<the rulings file>`.
   - Do not repeat what it lists as done.
   - Re-run any command it lists as interrupted.
   - Your next step is <the first owed step in §3>."
4. **A reader gets no reasons beyond its files**, and carries V37's question on the chair's rulings.
5. **Seats run in parallel.** By the owner's word, six children at a time (2026-11-22). By his word of 2026-11-27, seats run as children on their own machines.

## 7. THE ACCOUNT FACTS AT THE PAUSE (this account)

- **Fable:** the weekly allowance is spent until **4 December 09:00 UTC** (V38). The readers here moved to Opus at `max`.
- **Opus:** `seven_day` read `allowed_warning`, with no overage, at 20:04 UTC.
- **On the new account the allowances are its own:**
  - if the top tier (Fable) is available there, V37 (2) and (4) apply as first written: readers on `claude-fable-5-2` at `max`;
  - otherwise, V38's amendment applies: readers on Opus at `max`.
- **The chair's model is the owner's word.** His last: "Continue the work with opus as chair".

## 8. THE SEATS AT THE PAUSE

**ALL SEVEN SEATS STOPPED AND PUSHED BY 21:03 UTC.** "AT 20:27" is the branch tip on origin when this file was first written; the last column is each seat's final pushed sha, from its own "PAUSED" reply, checked on origin by the chair.

| seat | session (this account) | branch | at 20:27 | final (its "PAUSED" reply) |
| --- | --- | --- | --- | --- |
| RENAME-BUILD (the join) | session_01FE9mExGyajCPjWwDu5tx2Y | `lane/stack-124-cure2-2026-11-28` | 0b7ddf8c0 | **1fd9cf0de** (20:49): the join complete, ready for "TIP? 124 (join)" (K-REG-2 edc9dae70; JOIN.md); pause state `rename/build/PAUSE-STATE.md` |
| RENAME-BUILD (124b) | the same | `lane/stack-124-rename-wip-2026-11-28` | 43fb7823e | **235653b91** (20:49): waits at K3-2's 17:16 judgements, K3-3, K3-4; the same pause state |
| READER 124 | session_01FE9mEv71FELnr3ApKb7im6 | `lane/reader-124-2026-11-28` | 70288ff76 | **e06e626f2** (21:02): report PARTIAL, 10 findings, "124 stands on what ran"; the join 1fd9cf0de not read; pause state `rename/reader/PAUSE-STATE.md` |
| SURVEY-TABLE | session_01FE9mEwGNazLwRoRVsDL9n7 | `lane/survey-table-wip-2026-11-28` | 436129b01 | **cc39b20c6** (20:35): S-E-3 measured (55 notes on 50 pages), unruled; pause state `survey/table/PAUSE-STATE.md` |
| SURVEY-FINAL | session_01FE9mEwXWuVSLqCkiwCFHPU | `lane/survey-final-wip-2026-11-28` | 5b2cb3e9c | **d543e078d** (21:07; its message said "ca18a1ba1", which does not exist): the five units pushed (c76b07c6d, hooks green); the S-E census stopped at C 900 + V 623; pause state `survey/final/PAUSE-STATE.md`, with **S-D-Y1-d as its next step 0 (owed, not built; §3.2)** |
| READER SURVEY-1B | session_01FE9mEv9fVLCMjBpwSkgqKt | `lane/reader-survey-1b-2026-11-28` | c441ef320 | **08bc6f312** (20:28): S-D delta stopped mid-read; pause state `survey/reader1/PAUSE-STATE.md`; pushed with the hook |
| VOICES-ENGINE | session_01FE9mEupU53vbaDrXb8eaSE | `lane/survey-voices-wip-2026-11-28` | 2cd405c57 | **0c07ec484** (20:28): tree clean at 2cd405c57; the C/V measure stopped 20:25, its command recorded; pause state `survey/voices-engine/PAUSE-STATE.md` |
| READER VOICES | session_01FE9mEuANd8e2YPLrTnVjn3 | `lane/reader-voices-2026-11-28` | eed10305b | **305dab18d** (20:38): report done at 8f829ba38 ("8 findings; the engine does not stand", §3.3); pause state `survey/reader-voices/PAUSE-STATE.md` (its "coming delta" list is the next voices reader's checklist; its harness, 60 scripts, is lost but described there) |

## 9. THE NEW CHAIR'S FIRST MOVES (the eleventh chair's suggested order; not a ruling, and the new chair may change it)

No seat is running, and nothing is scheduled. The landing place is free.

1. **Rebuild the worktrees (§1). Read §0's files.**
2. **POINT 124's JOIN, the nearest landing.** Read 1fd9cf0de yourself, above all edc9dae70's re-record and JOIN.md.
   - Start a fresh READER 124. Its job is the open runs in its PAUSE-STATE, then the join's last word.
   - Rule its findings (6) to (10) as they bear on the join.
   - Then the four shards, and the landing (§2).
3. **THE VOICES.** Rule READER VOICES's eight findings and its V-6 judgement, plus `floor-no-giveback`. Then restart VOICES-ENGINE from its PAUSE-STATE, with V-7 first; finding 2, the ruin filter, is a truth fault.
4. **THE SURVEY.**
   - Rule S-E-3's cure.
   - Restart FINAL with S-D-Y1-d first, then its census, its sweep and its "TIP?".
   - Restart READER SURVEY-1B's S-D delta from its PAUSE-STATE. Its first check is records 0 on TABLE's U1.
   - Then the survey's join.
5. **124b** (K3-2's judgements, K3-3, K3-4) after the join lands. **Then point 125, COLD-READ-20 and the prerelease list. The share veil goes LAST, before the release.**
6. **Give the owner, in very simple words:** what is done; what waits on his hand (§4); and the one-line state of each lane.

