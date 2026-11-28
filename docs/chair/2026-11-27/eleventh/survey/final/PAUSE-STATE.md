# SURVEY-FINAL — PAUSE STATE (the owner paused all work, 2026-11-28 ~20:53 UTC; written 21:00 UTC by `date -u`)

Branch `lane/survey-final-wip-2026-11-28`. **Last finished step: c76b07c6d** (S-E-5), pushed with the hooks at 20:58 UTC
(typecheck and lint green in the pre-push hook). This file is a docs commit after it.
Accepted by the chair: S-D b99b16928 and S-D-Y1-b dd944d83b. The five units below are pushed and NOT yet accepted (no "TIP?" sent).

**HALF-DONE / NOT BUILT: S-D-Y1-d** (the chair's ruling of 20:07 UTC, in the rulings file's section "20:07 UTC"; it reached this
seat at 21:03, after the pause, so it was NOT built). It AMENDS Y1-b: a tension card is never hidden whole (X-21b; only a
criminal or clandestine HOUSE hides whole, X-21e; the crime wave's card has `whole: null`), so on a READER's page a Very Safe
town WITH A CRIME WAVE prints the owner's (i) ("The {force} keeps order in the streets, but crime is rising all the same.", or
its twin below a village); EVERY OTHER Very Safe town keeps Y1-b's claim-free sentence (an organised house can be hidden whole,
so it is not read). The reader's floor for tensions KEEPS each tension's identity fields and strips only the hideable ones:
CHECK that `facts/lawBand.js :: crimeWaveStands` reads identity fields alone (it reads `history.currentTensions[].type`), and
say so in the TIP. Red first: a V wave town's reader page with every History address hidden prints (i); extend the
shown-against-hidden arm of `tests/security/verySafeLineFloor.test.jsx` (the reader's line byte-identical under every hide).
Where: `src/domain/display/verySafeLineShown.js` (the reader branch, now `said(force ? 'reader' : 'readerNoForce', ...)`); the
cells `wave` / `waveNoForce` of `src/data/verySafeLines.js` already hold (i) and its twins. S-E-2's house floor is untouched.

## The five units since the last "TIP?" (each red first, its own commit, all pushed)

| unit | sha | what it changed |
|---|---|---|
| S-D-Y1-c | a5aa779cf | The Very Safe sentences became a declared table (`src/data/verySafeLines.js`), drawn through the door (`resolveDeclared`) in `display/verySafeLineShown.js`: the "streets" forms declare `tier: ≥ village`, the chair's twins below a village (reader "The {force} keeps order here." / "Order holds here."; owner (i) "The {force} keeps order, but crime is rising all the same." / "Order holds, but crime is rising all the same."; (ii) "…keeps to the back rooms; the {force} sees to the rest."). Moves the 8 small V Very Safe towns' reader lines (dp-thorp-41, -66, -138, dp-hamlet-77, -109, -120, -124, -148). `presumedThings` and `presumptionClasses` green. |
| S-E-1 | 644b22e66 | `tests/security/finalGatesHeld.test.jsx` holds F5 (no audience → as stored), F9 (Table View's Tonight sheet gated, V dp-town-107), F10 (owner's Plot Hooks tab gated, C dp-hamlet-26), F11 (Session Mode's sheet and hook panel gated). Each mutant planted in memory reds exactly its arm (cp backup / restore, md5 byte-identical). `printRecordOf(settlement, { audience })`: owner as before; reader = descriptions a reader's way, hooks as stored; none stated = as stored (fails closed). Every caller states it (PDF, Foundry, both books, dossier search, Session Mode `owner`; Table View the audience OutputContainer hands it). |
| S-E-2 | d5c3601e8 | A reader's house description is re-answered on the FLOOR (`traditionFloorOf`) over every sibling set, not only terrain/crisis. Red first V dp-metropolis-4, -19, -29. The security file's arms updated (the docks-removal control replaced by "every hideable house hidden"; the S-A-4 tavern plant and the search card hold the floor's line, same hidden and shown). |
| S-E-4 | c34c45a26 | The owner's History tab takes its history from `printRecordOf(r, { audience: 'owner' })` (the reader's as stored). Red first C dp-hamlet-26, V dp-hamlet-106. |
| S-E-5 | c76b07c6d | A Defense copy with no catalogue id matches its house by NAME where exactly one roster house holds the name (two answer neither). Red first C dp-town-2's Barracks edited after a reopen. |

## UNMEASURED (the S-E census was stopped at the owner's pause)

The census (`tools/harness-se.jsx.txt`, `tools/run-se.sh.txt`; bundled by `tools/build2.mjs.txt`, run under jsdom by
`tools/boot.mjs.txt`) re-births all 1,800 towns on the PRE-S-E tree and the tip, and diffs. Finished before the stop:
C 900 of 900, V 623 of 900 on the tip (V rows 623–899, the cities and metropolises, NOT measured; the figures as printed in
`S-E-CENSUS-PARTIAL.txt`):

- records moved: C 0, V 0 (of 623); errors 0
- S-E-2 reader description lines moved: C 0; V 0 in rows 0–622. **The 16 V towns the reader named are metropolises (rows ≥ 750):
  unmeasured.**
- S-E-4 open threads the gate closes on the owner's History tab: C 1 in 1 town; V 1 in 1 town (of 623)
- S-E-5 Defense copies: C 3,031, of them 214 without a catalogue id; matched to a unique house before 2,817, after 3,031;
  V (of 623) 835, 92 without; before 743, after 835

**The exact command** (on a tree where node_modules is installed; the pre-S-E tree is a worktree at 07b024fd8):

```sh
git worktree add --detach ../sdbase 07b024fd8 && ln -s "$PWD/node_modules" ../sdbase/node_modules
S=<a scratch dir>; mkdir -p $S/out $S/tools
cp docs/chair/2026-11-27/eleventh/survey/final/tools/harness-se.jsx.txt $S/tools/harness-se.jsx
cp docs/chair/2026-11-27/eleventh/survey/final/tools/build2.mjs.txt $S/tools/build2.mjs
cp docs/chair/2026-11-27/eleventh/survey/final/tools/boot.mjs.txt $S/tools/boot.mjs
cp docs/chair/2026-11-27/eleventh/survey/final/tools/plan-C.json.txt $S/tools/plan-C.json   # the 900-row C plan
cp docs/chair/2026-11-27/eleventh/survey/final/tools/plan-V.json.txt $S/tools/plan-V.json   # the 900-row V plan
cp docs/chair/2026-11-27/eleventh/survey/final/tools/run-se.sh.txt $S/tools/run-se.sh
node $S/tools/build2.mjs ../sdbase $S/bundle-se-base.mjs harness-se.jsx
node $S/tools/build2.mjs "$PWD" $S/bundle-se-tip.mjs harness-se.jsx
sh $S/tools/run-se.sh          # edit its S= line and tree paths first; it runs base then tip, 300 towns a chunk
```
The diff (records moved, S-E-2 lines by `link` / `gallery` index, `histClosed`, `copies` / `noCat` / `matchedBefore` /
`matchedAfter`) is the node one-liner of this seat's transcript; each field is named in `harness-se.jsx`.

## THE SCRATCH THAT WILL BE LOST (not on the branch)

`/tmp/claude-0/-home-user-settlement-engine/3dbfe5cb-53ed-50c9-9ca0-c7f58079be72/scratchpad/` — `tools/` (the bundlers, every
harness, `plan-C.json`, `plan-V.json`, `plan-wave-*.json`), `out/` (the owner renders `owner-C/V.jsonl` at b2a9010fe, the atoms
`atoms-C/V.jsonl`, the S-D census `sdc-*`, the S-E census `sec-*`, every sweep log). Worktrees `/home/user/sdbase` (07b024fd8),
`/home/user/line14f` (14f4acfd7), `/home/user/base777`, `/home/user/chair`. The census harnesses for S-D are on the branch
(`tools/harness-sd.jsx`, `harness-sd2.jsx`, `run-sd.sh`); S-E's as `.txt` here.

## NEXT, IN ORDER

0. BUILD S-D-Y1-d (above), red first, its own commit; measure the reader lines it moves (every Very Safe V town with a wave: the
   five of Y1-b's test, dp-city-8, dp-city-104, dp-city-143, dp-metropolis-8, dp-metropolis-89).
1. The S-E census on all 1,800 (the command above): records moved (expect 0), S-E-2's reader lines moved (the 16 V towns),
   S-E-4's open threads, S-E-5's copies matched before and after.
2. The `tests/lint` sweep on the tip, EVERY walker file ALONE (`npx vitest run <file>` each; never a whole directory). Expected
   red: the base's three (`proseComposed`, `proseCorpusBytes`, `siteCoherenceRatchet`, confirmed red on the line 14f4acfd7) and
   the registers named for the join (`proseWiringCensus`, `sovereigntyLightingContract`, `writerReach`, `observedShapeReaders`'
   input drift, `wiringCensusDeclared`'s three rows). Anything else red is this lane's: run it on the line before calling it the base's.
3. ONE "TIP?" to the chair with each cure's count (Y1-c: 8 small V reader lines; S-E-1: the mutant measure; S-E-2, S-E-4,
   S-E-5 from the census).

## OPEN FOR THE CHAIR

None, beyond the "TIP?" itself (which must say whether `crimeWaveStands` reads identity fields alone, for Y1-d). The small-place wordings were RULED at 19:56 UTC ("YOUR TWINS ARE TAKEN as proposed") and are built in a5aa779cf; they
are on the owner's veto list with the rest of Y1's words. S-E-3 is SURVEY-TABLE's measure first (the chair may give its cure
to this gate after it).

## DO NOT REPEAT

- Do not re-record any register (writer-reach, the lighting and wiring censuses, observed-shape, wiringCensusDeclared): they
  are named for the join.
- Do not type a hash from memory: copy it from `git log` (two wrong hashes were sent today and corrected).
- Do not call a red the base's without running it red on the line first (the chair's rule, 17:35).
- Do not run `npx vitest run` with no file, nor a whole directory; one heavy run at a time.
- Do not render `DefenseTab` bare in a test of the OWNER's safety line: its safety audience is read from the props AS PASSED
  (omitted = reader); pass `publicDossier={false} playerView={false}`. Its public-order paragraph sits in a collapsed section.
- `vitest run --root /` scans the filesystem and was killed for memory: keep debug tests inside the repo and delete them.
- No pull request, no force-push, no `--no-verify`, never `master`.
