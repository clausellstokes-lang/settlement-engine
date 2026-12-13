# ASIAN MEASURE 1: STATE

- **Seat:** ASIAN MEASURE 1, a reader seat of the nineteenth chair (the chair is session_01FbPLbd8Yzbwhf42pzargjB). It
  changes no source and no test. It writes only under `docs/chair/2026-12-13/nineteenth/asian-measure/`.
- **Branch:** `lane/asian-measure-2026-12-13`, made at `201d400cd79e080af77614145f8fe5c169a2be60` (the tip of
  `lane/south-asian-build-2026-12-13`, read by name at 03:19 UTC on 2026-12-13, equal letter for letter to the seating
  message); absent on the remote at seating. Pushed only by `git push origin
  HEAD:refs/heads/lane/asian-measure-2026-12-13`, from the repository's own checkout. No pull request.
- **Read by name at seating (03:19 UTC):** the record `lane/chair-2026-11-08` at
  `f4d603f3fa392e6128e6e8f07cb9fdd66e039634`; the staple's lane `lane/staple-build-2026-12-12` at
  `51338672964e4756e3199e828818090548390a2e` (read by `git show` and `git archive`, never merged).
- **Read first:** COMMON-NINETEENTH whole; `prompts/START-ASIAN-MEASURE-1.txt` whole; N-1; E-146, E-150, E-157; the
  first measure's start file (its HOW YOU WORK binds this seat); its REPORT whole; SOUTH ASIAN BUILD 1's STATE.
- **The record read again** at 03:44 UTC at `e38b8ef756b0e25748c7055258f3d018a60ebfb0` (five commits on from the
  seating tip, a descendant of it): N-2 to N-6. None rules on this seat beyond N-3 points 2 and 4 (its first message
  read; its place goes to the East Asian builder once its units are ruled).
- **Written:** 03:29 UTC on 2026-12-13 (begun); 03:45 UTC (the report). Push 1 `9b20a54e5` (tools and STATE; the hook
  exited 0, the branch made on the remote).

## THE MEASURE'S SHAPE

| question | births | tools (in `tools/` beside this file, or the first measure's and the build's by path) |
|---|---|---|
| (1) East Asian parity and leaks | the banked 67 (`censusPlan('r2')`) and 66 fresh (`ea1r-<size>-<terrain>`, `ea1s-<crisis>-<size>`) | `sa-parity.mjs`, `sa-bias-reach.mjs` (the first measure's, unchanged); `am-leaks.mjs --culture=east_asian` over the render of `sab-render.mjs` (the build's, which hands the print the print's record, E-157 point 2) |
| what U1 cures, what is left | the same 133, rendered at U1's base `b76ae5b5f4` and at this base | `sab-render.mjs` in a tree of `b76ae5b5f4` made by `git archive` outside the repository; `am-church-left.mjs` |
| (2) East Asian coherence | the same 133 | `am-promises-ea.mjs`, `am-naming-ea.mjs`, `am-food-words.mjs` |
| (3) the staple and its words, all four | the 359 of the render plus the South Asian 140 (499) | `am-staple.mjs` (the staple lane's own reader by `git show`) |
| (4) Steppe and Arabic food leaks | the banked 82 and 60 and 42 fresh each (`st1r-`, `ar1r-`) | `am-leaks.mjs --culture=<key> --families=bread,meat,wine`; `am-food-words.mjs` |

## PROGRESS

| step | state |
|---|---|
| scan of the banked 720 | done 03:24 UTC (east_asian 67, steppe 82, arabic 60, south_asian 74) |
| render of the 359 at this base | done 03:32 UTC, 359 of 359, worker exits 0,0,0,0 |
| render of the East Asian 133 at U1's base `b76ae5b5f4` | done 03:35 UTC, 133 of 133, worker exits 0,0,0,0 |
| the readers | run 03:33 to 03:39 UTC, every exit 0 |
| (1) to (5) | ANSWERED in `REPORT.md`, its one table at its head |

## THE ANSWERS, IN ONE LINE EACH (the report holds the figures and their tools)

1. East Asian parity level (15 of 17 profile lines print anywhere, the most); leaks over 133: church 74 towns after U1
   (from 129), bread and the mill 133, estate words 71, "Beef, pork, mutton" 43, wine 70, dairy 61, "Lord Burgomaster"
   2. Of the church lines left, 56 towns are U1b's, 45 come from writers no ruling names, 2 are U1's surface.
2. The profile's food, government and town form print almost only in its own sentences (rice 0 of 133 outside them);
   54% of East Asian people carry a name of two languages; the office words are Edo Japan's; "Opium" named as a
   caricature to weigh; no slur.
3. East Asian rice-major 24 of 133 today, 60 under E-150 (a); South Asian 14 and 66; Steppe and Arabic lean bread grain
   and a rice leaning reads true nowhere as rice-first; the word table for all four.
4. Steppe and Arabic print the miller, daily bread, ale and the manor's mill as Europe's; pork at the butcher in 32
   Arabic towns.
5. Eight East Asian units (EA-1 to EA-8) and three for the other two (F-1 to F-3), each placed against the lane that
   writes its files.

## FOR THE OWNER'S SIGNING

Nothing: a reader signs nothing and moves no figure. The units that would move stored names or rosters (EA-5, EA-6 (a))
are named in the report as the owner's to sign when built.

## FINDINGS SENT BY MESSAGE ONLY

None.

## OPTIONAL FOLLOW-UPS, NOT DONE

- The hybrid names split by banked and fresh births (the report gives the 133 by tier).
- The Mesoamerican-inspired culture's food words (not this measure's question).

## RESUME PLAN

Nothing is left of the five questions. A successor that must re-take a figure starts alone from this file. From the
repository root on this branch: `npm ci`; read COMMON-NINETEENTH and the start file on the record (`git fetch origin
lane/chair-2026-11-08`, then `git show FETCH_HEAD:<path>`), then the record's entries newer than N-6 that name this
seat. Scratch stands outside the repository. Then the steps of the report's APPENDIX, in order:
1. `node docs/chair/2026-12-11/eighteenth/south-asian-measure/tools/sa-corpus-scan.mjs <scratch>/r2-scan.json`;
2. `node docs/chair/2026-12-13/nineteenth/asian-measure/tools/am-plan.mjs <scratch>/r2-scan.json <scratch>/render-plan.json <scratch>/staple-plan.json`;
3. `node docs/chair/2026-12-11/eighteenth/south-asian-build/tools/sab-render.mjs <scratch>/render-plan.json <scratch>/render-tip 4`
   (about seven minutes, in the background, its exit code appended to its log);
4. the readers over `<scratch>/render-tip`, then `am-naming-ea.mjs` and `am-staple.mjs`, as the APPENDIX names them.
