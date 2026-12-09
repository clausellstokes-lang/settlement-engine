# PAGE CHECK GROUND: THE READINGS (beside STATE.md; written as each was read)

## READING 1: WHAT A VISITOR CAN REACH

THE NAMED CASE FIRST, WITH THE REAL REVEAL (`tools/revealProbe.mjs`, 01:01 to 01:04 UTC). No washed page today shows the
reveal (it plays on /create, which VIEW_GROUNDS does not list). So a plant in two scratch trees, the base's (e4fe25002)
and the tip's: VIEW_GROUNDS also lists `generate` by its pages (`first`, `basic`, `advanced`, `settlement`, each on the
`terms` outline at the working width), each tree built `--mode e2e`, the file restored byte for byte after (sha256
equal, `git status` clean). The visitor's road: /terms, the header's CREATE, the hero's `Town`, its primary button; the
real PipelineReveal (role=status, fixed, inset 0, z 45) read the moment it is up and again scrolled to the end.
| tree, width | main's isolation | stacking ancestor of the reveal | painted at the footer's Terms (at the end) | at the header | real taps: centre, four corners inset 6 px |
| --- | --- | --- | --- | --- | --- |
| base 390 | isolate | main (isolation) | Terms (the footer over the reveal: THE DEFECT) | header | reveal, header, header, phone bar, phone bar |
| tip 390 | auto | none | THE REVEAL | header | reveal, header, header, phone bar, phone bar |
| base 1440 | isolate | main (isolation) | Terms (the pinned band, z 50, as designed) | header | reveal, header, header, footer, footer |
| tip 1440 | auto | none | Terms (as designed) | header | reveal, header, header, footer, footer |
The header (z 50), the phone's bar (z 100) and the pinned band (z 50) over the reveal (z 45) are the product's design
(the reveal's own comment); the one change is the cure's: on a phone the reveal now covers the in-flow footer, whose
Terms a visitor could tap through the reveal at the base.
TWO THINGS THE PLANT SHOWED (for the chair, not findings of this lane): (1) with only the forms listed (`first`,
`basic`, `advanced`), the page has left the wash by the time the reveal plays (the store holds the town; the page is
`settlement`), in both trees; (2) only the rebuilt pages import `siteWash.css`, so a fresh /create given `page-wash`
carries the class without the sheet (no paper, no isolation) until a page that imports it has been opened. A Create
lane that lists the flow's pages must import the sheet, and lists `settlement` if the reveal is to play on the paper.

## READING 4: THE LANE'S BOUNDS

`git log --first-parent --no-merges --name-status e4fe25002..ebb3d3b30`: the two seats' ten commits change, outside
`docs/`, exactly two files: `src/styles/siteWash.css` (ffe61c76e, the cure: `isolation: isolate` off `main`, `z-index:
-1` off the paper, and one rule `.page-wash main#main-content > * { position: relative; }` with its comment) and
`e2e/pinned-footer.spec.js` (ffe61c76e the arm, ebb3d3b30 proof (a)'s case; additions only). Their files under `docs/`
are all under `docs/chair/2026-12-08/seventeenth/site-ground/` (STATE, paint-order, scroll-cure, tools). THE MERGE
6d9a8461b (parents 38a60c45a, 5d8f21c64): `git show --cc` shows no hunk (a clean merge, nothing resolved by hand); against
the join it carries only the lane's two files. THE JOIN'S DIFF (merge-base c9d474ebd to 5d8f21c642): three STATE files,
the spec's five locators, `scripts/generate-landing-fixture.mjs`, `src/store/settlementContentRuntime.js` (the switch read
once; imported by ConfigurationPanel and three store modules, by no washed page's file) and one test:
NO STYLESHEET AND NO WASHED PAGE'S FILE, CONFIRMED. `node scripts/generate-wash-outlines.mjs --check` at the tip: OK, 6
outlines (terms, privacy, first-hundred, about, roadmap, guide), exit 0.

## READING 5 (b): THE SCROLL RECORDS AND THE CHAIR'S RULING

THE LISTS AGAINST THE RECORDS (`site-ground/scroll-cure/ten_terms390.txt`, `start.dropped` of each run): the tip
2,1,1,1,2,0,2,3,2,3 (17) and the base 1,2,1,2,1,1,2,1,2,1 (14): EQUAL to the chair's lists. Means 1.7 and 1.4; standard
deviations 0.949 and 0.516; the standard error of the difference 0.342; the difference 0.3, 0.88 of it. The sitting ran
turn about, so the runs pair: differences 1,-1,0,-1,1,-1,0,2,0,2, mean 0.3, standard error 0.367. Exact tests, one-sided:
every split of the twenty runs into two tens (184,756), p 0.28; every sign of the ten paired differences (1,024), p 0.30.
I AGREE WITH THE JUDGMENT: not a real finding. I AGREE WITH THE RULE IN SUBSTANCE (the mean of the runs, one-sided,
twice the standard error of the difference) and would hold it with three words more: (1) it says what the sitting can
see: at ten runs this row's rule fires only above 0.68 dropped start frames a run (0.23 a pass), and the sitting bounds
the tip's excess below about 1.0 a run (0.3 + 2 x 0.342), so "no difference" is "none shown at that size"; (2) where the
sitting ran turn about, the paired differences are read (the same verdict here); (3) it is read on every row of the
sitting, not only the failing one. On the other three rows it fires on none: /terms 1440 19 beside 26 and /about/guide 390
26 beside 30 (the tip lower); /about/guide 1440 58 beside 52, a difference of 0.6 a run against a standard error of 0.625.
The rule as first written (the middle run's count against the reference's) is too coarse at twelve start frames a run:
the guide at 390 failed it at three runs and passed it at ten.

THE CENSUS OF THE SEVEN WASHED PAGES (`tools/reach.mjs`, the proof tool's mode-e2e builds of base and tip, 01:06 to
01:32 UTC). For each page and width, base and tip: three states at rest (the top, a third down, the end), then on a
fresh page scrolled to the end each opener pressed (every button outside `main` and every `[aria-haspopup]` or
`[aria-expanded]` control, found on the tip, Ctrl+K at the desk; a press that changes the address is set aside). In each
state: every element fixed or sticky to the window, visible, with no fixed or sticky ancestor; for each, what is PAINTED
where it overlaps the header and the footer, and a real hit-test at the centre and four inset corners of each of its
controls; and a real hit-test at the centre of every control in the viewport (reached or not).
| who | pages | page-widths | states read | presses that navigate (set aside) | differences base beside tip |
| --- | --- | --- | --- | --- | --- |
| a visitor | all seven | 14 | 79 | 89 | 0 |
| the free double (`settlement_mock_auth`, e2e/support/pageProof.js AUTH) | /terms, /about/guide | 4 | 22 | 26 | 0 |
| the paid double (opens the Surveyor's door) | /terms, /about/guide | 4 | 22 | 30 | 0 |
THE LAYERS A WASHED PAGE CAN SHOW, every one mounted in the shell (none inside `main`): the header (sticky, z 50), the
pinned band (sticky, z 50, at the desk), the phone's bar (fixed, z 100), the scroll buttons (fixed, z 200), the sign-in
dialog (z 1000), the feedback panel (z 910), the command palette (z 1100, Ctrl+K), and signed in as the paid double the
Surveyor's door (z 60). AT THE TIP each is painted over the header and the footer where it overlaps them and its z says
so (the dialogs, the panel, the palette over both; the bar and the buttons over the in-flow footer), every control of an
open dialog is reached by a tap at its centre and corners, and what a tap does not reach is a shell control under an
open dialog, as at the base. 1,485 controls hit-tested for a visitor at the tip (1,074 reached; the rest under an open
dialog or the phone's bar, the same at the base). NOTHING A VISITOR COULD REACH AT THE BASE IS COVERED AT THE TIP.
SCOPE SAID PLAINLY: the signed-in doubles were read on two of the seven pages (the shortest and the longest); their layers
are the shell's, the same on every page. A real account was never used.

## READING 3: NOTHING ELSE MOVED

THE PROOF TOOL (`rebuild-guard/tools/proofPages.mjs take` on each build, then `compare`, 01:32 to 01:35 UTC), the fixed
set (create, compendium-entry, public-frame, pricing, terms) and the seven washed pages (terms, refunds, privacy,
first-hundred, about, roadmap, guide), 1440 and 390: "22 page-widths compared; 0 differ" (compare exit 0; every printed
text equal and every count of words equal).
AT THE FOOT (`tools/footShot.mjs`, 01:35 to 01:38 UTC), the one place the proof tool does not take (it lays the footer
in the flow): the same 11 pages at both widths, made still by the proof tool's own `prepare`, `settle`, `loadEverything`
and `bringToRest`, scrolled to the end with the footer where the product puts it, a viewport each: "22 page-widths
compared at the end; 0 differ", every pair EQUAL BYTE FOR BYTE (e.g. /terms at 390 at y 4615, /about/guide at 390 at y
14195, /create at 390 at y 1485). No pixel moved; the cured layer is not on any of these pages at rest.

## READING 2, ONE MORE ARM: THE SCROLL TOOL BITES

`scrollCost.mjs --force-wash terms:reading --css <plant> --ref <tip>/terms`, /terms 1440, three runs turn about
(01:43 UTC), the plant a full-viewport `backdrop-filter: blur(24px)` layer: the page dropped 319 of 324 frames a run
against 3; (ii) 0.9936 against 0.0064 and (iii) 3 a pass against 0.33 FAIL. (i), raster time a frame, read 19.17
against 19.94 and passed: a cost paid in compositing is not raster time, so (i) alone does not see it; (ii) and (iii) do.
A first plant (`filter: drop-shadow(...) blur(0.2px)` on the sheet's text) moved nothing (18.17 against 18.96 ms; 3
dropped against 3): not costly enough to be a plant.

## READING 5 (a): THE LANE'S `tools/mainChildren.mjs`

RUN AS COMMITTED from the tip tree (`--tip /home/user/pc-tip --work <dir> --out <file>`, 01:38 to 01:41 UTC): it built
its own base (the tip's HEAD less ffe61c76e's hunk of siteWash.css, in a scratch worktree it removed after) and the tip;
the seven pages VIEW_GROUNDS lists at 1440 and 390: `NAMED 0`, exit 0; (c) e.g. /about/guide 1440: 415 boxes whose
offsetParent is `main` at the base, 415 equal. ITS TABLE EQUALS THE LANE'S COMMITTED `paint-order/main-children.md`
line for line (75 lines; only shas masked). IT READS WHAT IT CLAIMS, for what it claims: each direct child's computed
position and z-index, base beside tip; every box whose offsetParent is `main` at the base, in page coordinates; the
pages from the tip's VIEW_GROUNDS. Its pressed path met no opener inside `main` on any washed page (as the lane said):
unexercised today.
ITS PLANTS BITE (copies of its tip build, one rule appended to the wash's built sheet; pages the lane's plant did not
use): `.page-wash main#main-content>*{z-index:0}` on /about/guide 390: (b) NAMES `div.sg z-index 0 at the tip`, exit 1;
`.page-wash main#main-content>*{top:2px}` on /roadmap 1440: (c) NAMES 53 of 53 boxes, exit 1.
A FAULT IT DOES NOT NAME: `.page-wash main#main-content>*{isolation:isolate}` on /privacy 390: (b) reads
`relative/auto`, (c) 50 of 50 equal, `NAMED 0`, exit 0; and on that same build (`tools/mountProbe.mjs`) a layer at z 1000
mounted inside the wrapper is painted UNDER the footer's Terms and UNDER the header (one mounted beside the wrapper is
not). Proof (b) reads the z-index alone, so a stacking context made on a direct child of `main` any other way (isolation,
a transform, opacity below 1, a filter, will-change, contain) is not named, though item 10 forbids each of them.

## READING 5 (c): DOES THE PAPER ITSELF COST AT THE START OF A PASS (a measure for the chair, not a word)

ONE SITTING, 01:45 to 02:10 UTC, ten runs a row, turn about, by the lane's `scrollCost.mjs --runs 10 --frames --ref`:
THE PAGE the tip as built (the proof tool's mode-e2e build of ebb3d3b30); THE REFERENCE the same build with the paper
not drawn (a copy of it whose wash chunk `siteWash-CY959kdQ.css` gains one appended rule,
`.page-wash main#main-content:before{display:none!important}`; nothing committed). The printed lines whole:
`paper-cost/<row>.txt`. Reading (i) is raster ms a frame; reading (iii) the dropped frames among the first four of each
pass, per run (three passes a run).
| row | (i) paper drawn, ten runs | (i) not drawn, ten runs | (iii) drawn, ten runs (sum) | (iii) not drawn (sum) | (iii) difference a run, standard error |
| --- | --- | --- | --- | --- | --- |
| /terms 390 | 1.616,1.653,1.608,1.831,1.688,1.734,1.652,1.682,1.674,1.659 | 0.166,0.135,0.137,0.139,0.143,0.144,0.136,0.131,0.137,0.141 | 1,0,2,1,1,2,2,1,0,1 (11) | 0,0,1,0,0,1,0,0,0,0 (2) | 0.90, 0.269 |
| /terms 1440 | 19.452,19.457,20.186,20.314,18.979,19.929,19.014,18.034,18.281,18.527 | 18.934,19.59,19.368,20.172,19.302,19.085,18.656,18.571,18.265,19.022 | 1,2,1,2,2,3,1,2,2,1 (17) | 1,2,2,1,2,2,1,1,2,2 (16) | 0.10, 0.269 |
| /about/guide 390 | 2.373,2.312,2.352,2.331,2.481,2.398,2.388,2.56,2.428,2.466 | 0.149,0.157,0.148,0.152,0.151,0.155,0.152,0.148,0.152,0.161 | 3,1,3,2,3,2,3,3,2,2 (24) | 0,1,0,0,0,1,1,1,1,1 (6) | 1.80, 0.275 |
| /about/guide 1440 | 23.946,23.483,23.139,24.537,22.916,23.921,23.655,24.122,22.662,24.26 | 20.023,19.465,20.614,19.36,20.601,19.913,19.483,19.112,20.485,19.783 | 8,5,5,5,7,5,4,6,7,5 (57) | 2,1,2,2,2,3,0,3,3,1 (19) | 3.80, 0.506 |
WHAT IT SAYS: the paper is nearly all of a phone's raster time a frame (1.68 against 0.14 ms on /terms, 2.41 against
0.15 on the guide) and a fifth of the guide's at a desk (23.66 against 19.88); at the start of a pass it costs 0.9
dropped frames a run on /terms at 390 (3.3 standard errors), 1.8 on the guide at 390 (6.5) and 3.8 on the guide at 1440
(7.5), and nothing shown on /terms at 1440 (0.1, 0.4). The paper is the same at the base and the tip (the cure changes
how it is stacked, not what is drawn), so this is the ground's own cost, which every washed page carries since the wash;
it is the background against which the /terms 390 (iii) row of SITE-GROUND 7 was read.
