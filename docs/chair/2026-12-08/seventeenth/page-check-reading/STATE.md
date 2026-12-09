# PAGE CHECK READING: STATE (a reader seat of the seventeenth chair)

Branch `lane/page-check-reading-2026-12-08`, created at the join's tip `5d8f21c642590382221dc428b338929791104c3d`
(`git rev-parse HEAD`, 2026-12-08 23:41 UTC). I change no source and no test. Every figure below was executed in this
seat's container unless marked READ (taken from a lane's STATE). Tools: `tools/` beside this file, with their commands.

## THE WORDS

| reading | THE GUIDE (`/about/guide`) | THE HALL (`/founders`, `/first-hundred`) |
|---|---|---|
| 2, no guarantee weakened | PC STANDS | NOT READ (my context line; a later reader's) |
| 1, nothing a control does changed | PC AMEND (finding G-1) | NOT READ |
| 4, the lane stayed in its lane | PC STANDS | NOT READ (my context line; a later reader's) |
| 3, the words | PC STANDS | NOT READ (my context line; a later reader's) |
| 5, the proofs are true | PC AMEND (finding G-3: the scroll at 390, ten runs; every other proof re-taken and equal) | NOT READ; its scroll figures READ and passing (below) |

THE WORD OF THE WHOLE READ: THE GUIDE PC AMEND (G-1, the Reference's eight links; G-3, the scroll at 390); G-2 a
finding of record (the phone census row the Guide moved is missing from its STATE). THE HALL: NOT READ, a later
reader's (its scroll figures, its merge's conflict and its phone census figure are read below). Counts: 2 trees built
(the Guide's base and tip; the Hall's not built), 4 control censuses, 9 plants (9 red, 9 restored; 2 re-run for the
red arm's title), 15 test-file runs by name (7 + 1 on the Guide's tip, 2 on its base, contrast, the phone census on 4
trees), 24 proof page-widths, 3 off-paper takes, 12 + 40 scroll runs, 1 generator check.

## METHOD (both lanes)

Each read is its merge: base = the merge's first parent, tip = the merge. Pairs confirmed by `git log -1 --format='%p'`:
51de964849 -> `25593112d d9f1f9137` (the Guide); 99ea369536 -> `5bbb074b5 84055aa23` (the Hall). Base and tip are
worktrees outside the checkout (`/home/user/wt/*`, node_modules linked: package.json and the lock are byte-equal at all
five shas), each built ONCE by the join's proof tool (`rebuild-guard/tools/proofPages.mjs build`) and served by
`npx vite preview --outDir <work>/e2e`.

- Reading 1: `tools/controls.mjs` (the browser's own accessibility tree by CDP: role, accessible name, state, place,
  href/target, a field's type/name/autocomplete) at 1440 and 390, base beside tip; `tools/censusLines.mjs` to lines;
  compared as SORTED MULTISETS (the tree's listing order is not the page's order). What a click calls: the diff of the
  page's files, every `onClick`/`navigate`/`href` line.
- Reading 2: `git diff <base> <tip>` over `tests/`, `e2e/`, `scripts/` and the stored lists; each plant by
  `tools/plant.mjs --tree <plant worktree> --list tools/plants-<lane>.json`: the fault planted, the ONE guarding file
  run by name through `scripts/gate-tail.sh` (json reporter for the red arm's title), the file restored and its
  sha256 compared (the run stops if unequal).
- Reading 3: the printed text of `main` and of the body (innerText) from the same census, base beside tip, at both
  widths; word counts as letter-bearing tokens.
- Reading 4: `git log --first-parent <lane tip> ^<base>`, every non-merge commit's files, and the lane's own merge's
  combined diff (`git diff-tree --cc`).
- Reading 5: the proof tool `take --only <lane pages>,create,compendium-entry,public-frame,pricing,terms` on both
  builds, `compare`; `site-ground/tools/offPaper.mjs` on the tip at both widths, with the lane's own plant;
  `tests/design/contrast.test.js` by name on the tip. The scroll READ against T-50's rule; re-taken only where the
  lane's figures do not pass it as written, by `tools/scrollSplit.mjs` (scrollCost.mjs's counting unchanged: 4x
  slowed processor, 30 px a frame, three passes a run, an interval over 25 ms dropped; it only reports each pass's
  first four frames apart from the rest, and raster ms a frame per run), base and tip turn about in one sitting.

# THE GUIDE: merge 51de964849 of the lane at d9f1f9137 (base 25593112d, tip 51de964849)

THE LANE'S TABLES. Its STATE holds NO READER'S TABLE (the lane closed before the chair asked for one): reading 2 is
taken wholly from my own diff. Its section for the owner is "FOR THE OWNER: THE GUIDE AT ITS CLOSE" with "EVERY VETO
ROW" and "EVERY FIGURE THAT MOVED"; its reds not its own are "THE JOIN'S REDS" (the seven files of its (b)).

## READING 2: NO GUARANTEE WAS WEAKENED. PC STANDS

`git diff 25593112d 51de964849` touches no file under `e2e/` or `scripts/` and no stored json (the manifest entry the
lane added was removed by the lane: net zero), and edits five test files. Nothing was re-recorded
(`tests/lint/.prose-numerics-baseline.json` unmoved: listed for the owner's signing, as the lane says).

| test (edit) | before, read from the test | after | at least as strong | ruling | my plant -> result |
|---|---|---|---|---|---|
| `guideGrammar.test.jsx` (NEW, 4 arms) | none | arm 1 root `.sg > .sg-sheet.sg-sheet--reading`, one h1 in `.sg-head`; arm 2 no element (shared Button and mark aside) carries a size, border, corner, shadow or fill of its own; arm 3 five sections with id, h2, scroll margin, each linked from the index; arm 4 nothing folded in `#faq`, each h3 over its answer, the Account FAQ's keys and texts to the character | new | recipe; ruling 2 (arm 4) | G1 sheet class cut: arm 1 RED; G2 an h3 `fontSize: 13`: arm 2 RED; G3 scroll margin 0: arm 3 RED; G4 an answer in `<details>`: arm 4 RED |
| `aboutSplit.test.jsx` pin 3 (re-cast + 1 arm) | the Guide on the PageHeader list; live anchor `<PageHeader`; no hand-rolled h1 in its source | off the list; live anchor `className="sg-head"`; NEW arm by render: exactly one h1, in `.sg-head`, its parent the head; the source neither imports nor renders PageHeader | yes (the h1 count now by render) | the chair's ruling 3 | G5 `import PageHeader` added: the new arm RED; G6 head class renamed: 2 arms RED (the live anchor and the new arm) |
| `doorsGuideLivingWorld.test.jsx` row 47 (re-cast) | the mark under the thesis head, block, colour GOLD_B (dark face) | same place, block, colour GOLD_TXT_PAINTED, AND its words "Under development" (added) | yes (one check more) | the chair's ruling 1 | G7 `ground="dark"` restored: the arm RED |
| `deepCraftKillList.test.js` borderRadius | ceiling 82 | 77 (shrink-only, the allowed direction) | yes | COUNTS (a win locked) | G8 one `borderRadius: 2` added: RED (so the tip's count is exactly 77, locked, not slack) |
| `siteGrammarSheet.test.js` (NEW describe) | none | `src/styles/guidePage.css` breaks none of the sheet's laws, and is not empty | new | recipe step 6 | G9 a rule with a shadow and a colour literal: RED |

Every plant restored byte for byte (sha256 equal; the plant tree clean after). Unplanted on the tip, by name, all
green: guideGrammar 4/4, aboutSplit 37/37, doorsGuideLivingWorld, deepCraftKillList, siteGrammarSheet,
`doorSites.walker`, `doorsGuideHowToUse` (7 files, exit 0 each). Stored lists: `src/config/pageBackgrounds.js` adds
`guide` to `WASH_NAMES` and `about-guide` to `VIEW_GROUNDS`; `src/styles/wash/wash-guide.css` is the generator's own
(`node scripts/generate-wash-outlines.mjs --check` on the tip: OK, 5 outlines, exit 0).

THE PHONE CENSUS (a finding of record, G-2; no guarantee weakened, the census holds). `phoneChromeFloor.census` reads
the Guide's subtree. On the base its `/about/guide` row matches its registry (no failure names it); on the tip:
"files COLLAPSED 12 -> 8", "floored 9 -> 0", "ruled 3 -> 1". MY READING AGREES WITH THE JOINER'S FIGURES. The lane's
STATE never names `phoneChromeFloor` (0 mentions; not in its `tools/gates.txt`), and its figure table's row "the phone
census (`noClampOnDossierText.walker`) ... no row moved" names another walker: the row the lane moved reached the owner
only by the joiner (T-50). The census was red at the base for other rows, so the move was hidden by an existing red.

## READING 1: NOTHING A CONTROL DOES CHANGED. PC AMEND

States: the lane's STATE lists one, the page as a visitor gets it (anonymous, `handbookVoice` at its default); taken at
rest. Census (sorted multisets, both widths alike): base 41 controls at 1440 (25 in main), 40 at 390; tip 35 (19 in
main), 34. The header's and footer's controls are equal at both widths.

| difference | base | tip | ruling |
|---|---|---|---|
| the six questions | six buttons, `expanded=false`, each `controls` a panel | none: h3 and paragraph | the chair's ruling 2 (questions set open) |
| G-1: the Reference's eight Compendium links (`/compendium?tab=tiers`, economy, power, arcane, living, stress, neighbour, institutions) | each link IS the whole row: name = label and line ("Tiers & RoutesSize tiers, trade routes, and what each unlocks.") | the link is the label alone ("Tiers & Routes"); the line is outside it, so neither announced nor clickable | NONE |

The five index links keep their names (part name and line) and targets. What a click calls is unchanged: every
`href` value, the ladder's `navigate(ctaTargetFor[key])` and its door gate `doorClosed(DOOR.REALM)` are the same lines,
re-indented. No field on the page.

FINDING G-1. Map (b) row R1, which the chair accepted "as stated", says the eight rows take the grammar's ruled list
"as the index rows are"; the index rows at the tip keep the line INSIDE the link. So R1 does not name this change, and
no veto row does. THE CURE, AS A GUARANTEE: each of the Reference's eight Compendium links is announced, and takes a
click, as at the base (its name the label and its line, the whole row its target), unless the owner's word on this
change is recorded in the lane's rows.

## READING 4: THE LANE STAYED IN ITS LANE. PC STANDS

The lane's own commits (17 first-parent, 16 non-merge, and its merge 36a4c7d82f of the join 741fe2e3c) change:
the page's own files (`src/components/HowToUse.jsx`; `src/components/howto/LivingWorldTab.jsx` and
`howto/HandbookVoiced.jsx`, rendered by the Guide alone: `src/design/boundBook.js` names LivingWorldTab by path only;
`src/styles/guidePage.css`, new); the shared lists (`src/config/pageBackgrounds.js`; `src/styles/wash/wash-guide.css`,
generated); the five tests of reading 2; `scripts/mutation-coverage-manifest.json` (added, removed: net zero; the
lane's veto row); its own STATE, tools and pictures (pictures removed). The merge's combined diff touches
HowToUse.jsx, pageBackgrounds.js, aboutSplit, deepCraftKillList and siteGrammarSheet (both sides kept, as its (a)
says). No engine file, no dossier file, no entitlement or selling pin (`tests/config/tierFacts.contract.test.js`
unedited), no stored shape, no floating scroll button, no sign-in field. LivingWorldTab is a door's site (the Realm):
its door gate is unchanged and `doorSites.walker`, `doorsGuideLivingWorld` and `doorsGuideHowToUse` are green on the
tip. No fixed layer of its own: no `position: fixed` in any of the Guide's files.

## READING 3: THE WORDS. PC STANDS

The printed text of `main` is the same at 1440 and 390 on each build (base 218 lines, tip 199). The shell's words are
equal. The difference, line by line: gone, the six carets "▸", twenty digit lines (the step numbers: 1 x4, 2 x4, 3 x4,
4 x3, 5 x3, 6 x2) and the six questions in capitals; added, "In this guide", the six questions in sentence case and
their six answers. Words: base 2,180, tip 2,398 (+218, as the lane's +218 by both its counters); the answers are 215
words, as its row says. Each difference has its row (N6; ruling 2, the questions and answers, the carets going with
the folds; map (b), the step numbers), and each row's old and new are what the pages print.

## READING 5: THE PROOFS ARE TRUE

| proof | mine (base 25593112d beside tip 51de964849) | the lane's claim (on its merge cdc3b918e) | |
|---|---|---|---|
| proof tool, the fixed set (create, compendium-entry, public-frame, pricing, terms) | 10 page-widths: 0 pixels changed, text equal, words equal | the same | RE-TAKEN, EQUAL |
| proof tool, guide@1440 | 89.299%, height 4801 -> 11495, -51 +27 lines, 2194 -> 2412 | 89.3%, 4,801 -> 11,495, -51 +27, 2,194 -> 2,412 | RE-TAKEN, EQUAL |
| proof tool, guide@390 | 99.493%, height 10255 -> 15039, -51 +27 lines, 2194 -> 2412 | 99.5%, 10,255 -> 15,039 | RE-TAKEN, EQUAL |
| text off the paper, tip | 0 at 1440 (503 boxes), 0 at 390 (603 boxes); plant `.sg h2{position:relative;left:420px}` at 1440: 8,531 px in 2 boxes | 0 (503), 0 (604 boxes, before the join's merge); plant 8,531 in 2 | RE-TAKEN, EQUAL |
| `tests/design/contrast.test.js` by name, tip | 78/78 green | green (its gates) | RE-TAKEN, EQUAL |

THE SCROLL PROOF, READ AGAINST T-50'S RULE. The reference was chosen as the rule says: the page's own base (5.35
screens at 1440, 12.15 at 390). The lane's figures (READ: GUIDE 3, nine runs at 1440 in three alternating sets of
three, three at 390; whole-run counts only; raster ms a frame from run 1 at 1440 only, none at 390) carry neither (ii)
nor (iii), since no pass is split into its first four frames and the rest, and (i) neither on the worst run nor at
390. They do not pass the rule as written: RE-TAKEN, one sitting, base and tip turn about, three runs each
(`tools/scrollSplit.mjs`, 23:52 to 23:57 UTC). Frames a run equal the lane's (396 / 1,065 at 1440; 945 / 1,425 at 390).

| 1440 | run 1 | run 2 | run 3 | the reading |
|---|---|---|---|---|
| base: dropped of 396; start (first 4 of each pass, 12); rest (384); raster ms a frame | 5; 2 [1,1,0]; 3; 19.99 | 7; 4 [1,2,1]; 3; 21.73 | 4; 3 [1,1,1]; 1; 20.49 | |
| tip: dropped of 1,065; start (12); rest (1,053); raster ms a frame | 21; 5 [1,2,2]; 16; 24.28 | 19; 5 [1,2,2]; 14; 23.04 | 27; 5 [1,2,2]; 22; 23.36 | |
| (i) raster, tip's worst run against the base's | | | | 23.36 against 21.73 (+7.5%; at most +21.5% in any pairing): PASSES |
| (ii) rest, worst share | | | | tip 22 of 1,053 = 2.09% against twice the base's 3 of 384 (0.78%) = 1.56%: FAILS |
| (iii) start, middle run | | | | tip 5 a run (1.67 a pass) against the base's 3 (1.00 a pass): FAILS |

| 390 | run 1 | run 2 | run 3 | the reading |
|---|---|---|---|---|
| base: dropped of 945; start (12); rest (933); raster ms a frame | 4; 1 [1,0,0]; 3; 5.94 | 0; 0; 0; 5.81 | 3; 1 [1,0,0]; 2; 5.96 | |
| tip: dropped of 1,425; start (12); rest (1,413); raster ms a frame | 5; 3 [0,2,1]; 2; 2.21 | 4; 2 [1,1,0]; 2; 2.31 | 4; 3 [0,2,1]; 1; 2.25 | |
| (i) raster | | | | tip 2.2 to 2.3 against the base's 5.8 to 6.0: PASSES |
| (ii) rest, worst share | | | | tip 2 of 1,413 = 0.14% against twice 3 of 933 (0.32%) = 0.64%: PASSES |
| (iii) start, middle run | | | | tip 3 a run (1.00 a pass) against the base's 1 (0.33 a pass): FAILS |

By the rule a failing reading is a finding and calls for one fresh sitting of ten runs of every row, the figures to the
chair. TAKEN: one sitting, 00:01 to 00:15 UTC (2026-12-09), base and tip turn about, ten runs each, both widths
(`--runs 10`). Dropped a run, then the first four frames of each pass (a run's 12), then the rest:

| | dropped, ten runs | start drops, ten runs (median) | rest, worst run | raster ms a frame, worst run (range) |
|---|---|---|---|---|
| 1440 base (396 frames) | 11 6 7 13 7 9 20 8 8 11 | 4 3 3 4 2 5 4 4 3 2 (3.5) | 16 of 384 = 4.17% | 22.62 (20.43 to 22.88) |
| 1440 tip (1,065) | 12 29 32 29 15 15 22 13 21 15 | 4 4 6 4 4 4 3 5 5 6 (4.0) | 26 of 1,053 = 2.47% | 24.99 (22.25 to 24.99) |
| 390 base (945) | 2 0 0 2 3 0 0 2 1 1 | 1 0 0 0 1 0 0 1 1 0 (0.0) | 2 of 933 = 0.21% | 6.39 (5.77 to 6.39) |
| 390 tip (1,425) | 5 3 4 5 3 5 4 4 7 3 | 3 2 3 3 2 2 2 3 3 2 (2.5) | 4 of 1,413 = 0.28% | 2.42 (2.15 to 2.42) |

THE READINGS ON TEN RUNS. (i) 1440: 24.99 against 22.62, +10.5%: PASSES; 390: 2.42 against 6.39: PASSES. (ii) 1440:
2.47% against twice 4.17%: PASSES (the three-run fail lay inside the base's own spread); 390: 0.28% against twice
0.21%: PASSES. (iii) 390: FAILS: the tip drops 2 or 3 frames as its passes start in every one of ten runs, the base 0
or 1 (median 2.5 against 0.0; 0.83 a pass against none). 1440: the rule's "middle run" is not defined for ten runs:
by the median 4.0 against 3.5, it FAILS by half a frame a run; by the base's upper middle run (4) it holds.

FINDING G-3 (for the chair, with the figures above). THE CURE, AS A GUARANTEE: on a phone the rebuilt Guide drops no
more frames as a scroll pass starts than its base does (T-50's reading (iii)), or the chair rules on these figures.
An inference, labelled: the start cost is not the page's length (it is counted in the first four frames of a pass),
and the lane's own /terms at 390 (READ: 0 0 1 of 510, whole runs) shows no such cost, so the wash alone does not
explain it. ON THE RULE: it read this page rightly; one gap, that "middle run" needs a meaning for the ten-run
sitting the rule itself orders (I read the median).

## THE REDS NOT THE LANE'S (its list: seven files, measured by it on the join 741fe2e3c)

Two run by name on the lane's base 25593112d: `proseNumerics` 1 failed, 28 passed (as listed: TRUE);
`mutationCoverageManifest` 10/10 GREEN on the base and on the tip (listed red on 741fe2e3c: the join cured it before
25593112d). The list was true when written; one of the two I ran no longer holds on this base, and hides nothing on the
tip.

# THE HALL: merge 99ea369536 of the lane at 84055aa23 (base 5bbb074b5, tip 99ea369536). ITS FIVE READINGS: NOT READ

My context line does not carry the Hall's five readings after the Guide's (the start file's order: the Guide whole,
then STATE). They are a later reader's. NOTE FOR THAT READER: the lane recomposed TWO pages, `/first-hundred` and
`/founders` (its STATE's two parts; the merge's diff holds `FirstHundredPage.jsx` and `firstHundredGrammar`), so its
census, words and proofs cover both. What I did read of the Hall, the seating prompt's particulars:

- THE CONFLICT, read in the merge itself (`git show --cc 99ea369536 -- src/config/pageBackgrounds.js`): `WASH_NAMES`
  the join's `[terms, privacy, about, roadmap, guide]` against the lane's `[terms, privacy, first-hundred, about,
  roadmap]`, resolved `[terms, privacy, first-hundred, about, roadmap, guide]`: both sides kept, the union and nothing
  else. `VIEW_GROUNDS` merged clean with both rows (`first-hundred`, `about-guide`). `/founders` is on neither list
  (it keeps its own painting round the sheet). The merge's combined diff touches only this file and
  `tests/design/siteGrammarSheet.test.js`.
- THE SCROLL FIGURES, READ against T-50's rule (the lane's series of 22:00 to 22:04 UTC, three runs a row, one sitting;
  its STATE does not say the rows ran turn about). The reference was chosen as the rule says: the base's Hall is
  under two screens (1.1 at 1440, 1.3 at 390), so /terms and /pricing of the seat's tree, the worse of the two. (i)
  raster ms a frame on the worst run: 1440, 11.41 against /pricing's worst run 15.87 (and /terms' 15.08): PASSES; 390,
  3.75 against /pricing's 4.97: PASSES (against /terms' 1.60 it would not: the rule names the worse of the two). (ii)
  the worst run dropped ONE frame at each width (1 of 45; 1 of 72), so at most one after the fourth frame of a pass:
  PASSES whatever the reference read. (iii) the middle run dropped none at either width, so none at a pass's start:
  PASSES. THE HALL'S FIGURES PASS THE RULE AS WRITTEN: not re-taken.
- THE PHONE CENSUS. `phoneChromeFloor.census` by name on the base and on the tip: 1 failed, 8 passed on each (the
  join's other rows); no failure names `/founders` or `/first-hundred` on either, so each tree's source matches its
  own registry rows: base `/founders` files 13, floored 8, ruled 1; `/first-hundred` 6, 4, 1; tip `/founders` 13, 5,
  1; `/first-hundred` 4, 0, 1. MY READING AGREES WITH THE JOINER'S: /founders floored 8 to 5 (and /first-hundred files
  6 to 4, floored 4 to 0). FOR THE LATER READER'S READING 2: the lane re-pinned these exact rows itself in the census
  (the start file's COUNTS: "an exact pin that must be re-pinned: you sign nothing"); the Guide's lane did not.

# RESUME PLAN (a later reader starts here)

THE HALL'S FIVE READINGS, in the order 2, 1, 4, 3, 5, for `/founders` AND `/first-hundred`:
`git worktree add --detach ../wt/hb 5bbb074b5` and `../wt/ht 99ea369536` (link `node_modules`); build each once:
`node docs/chair/2026-12-08/seventeenth/rebuild-guard/tools/proofPages.mjs build --tree <wt> --work <dir>`; serve
`npx vite preview --outDir <dir>/e2e --port <p> --strictPort`. Reading 2: `git diff 5bbb074b5 99ea369536 -- tests e2e
scripts` (it edits `foundersHallPage.test.jsx`, `phoneChromeFloor.census.test.js`, `tests/copy/pins/hall-words.txt`
(a pin re-recorded by `PIN_WRITE=1` in `e6cb6e4a92`: read under which ruling), `siteGrammarSheet.test.js`,
`scripts/mutation-coverage-manifest.json`, and adds `firstHundredGrammar` and `foundersHallGrammar`); write
`tools/plants-hall.json` and run `node tools/plant.mjs --tree <plant worktree at 99ea369536> --list
tools/plants-hall.json`. Reading 1: `node tools/controls.mjs --base <url> --route <route> --width 1440|390 --out
<f.json> [--click <css>]` in every state the Hall's STATE lists (no chair; three held: see its (f) and
`site-pages/founders/tools/heldMeasures.mjs` for how the held state is made), then `node tools/censusLines.mjs`.
Reading 5: the proof tool `take --only founders,first-hundred,create,compendium-entry,public-frame,pricing,terms`
(check the ids in `rebuild-guard/tools/pages.mjs`), `compare`; `site-ground/tools/offPaper.mjs`; contrast by name.
The Hall's scroll is READ above and needs no re-take.
