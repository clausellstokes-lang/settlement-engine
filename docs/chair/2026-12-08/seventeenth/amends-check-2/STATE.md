`git rev-parse HEAD` at the seat's start: cdd43784ba505aab9a3b9dbe4c02002aa6e83abd (the join `lane/fourth-join-2026-12-06`, 2026-12-09 03:56 UTC)

# AMENDS CHECK 2: STATE (a reader seat of the seventeenth chair)

Branch `lane/amends-check-2-2026-12-09`, at the checkout's HEAD above. I change no source and no test of the product.
Each lane read was fetched read only into a detached worktree OUTSIDE this checkout (my scratchpad), never merged
here, never pushed. Every figure below was executed in this seat's container unless marked READ. Tools: `tools/`
beside this file; results: `out/`. Plants whose form a guard does not see are held back from this file (RULE 13): it
says how many and WHAT is not held; their forms went to the chair by message.

Read first, in its own words: the first reader AMENDS CHECK 1 at e1635c4251 (`lane/amends-check-2026-12-09`), its
STATE part A (A2: arms 2.1 and 2.2, AC AMEND) and part B (B-1 the look on hover, B-2 no standing guard of the row's box).

BUILDS AND TREES (outside the checkout; `npm ci` once, every lockfile equal, `node_modules` hard linked into the other
worktrees; each tree built once, `npm run build -- --mode e2e --outDir <dir>`, `tools/build.sh`; each vite build whole,
the postbuild prerender fails as told, no tree dirtied): the Guide's 4945e44954 (the lane before the first cure),
8452b906b (the base the first reader read), 2f30affdd (the tip), and master 813e14228b (today's site); the Gallery's
7e20b85e5 (base) and 0bc277e03 (tip), worktrees only (its arms are jsdom tests). Browser: the container's Chromium
(`/opt/pw-browsers/chromium`; the repository's Playwright 1.60.0 expects a headless shell this container does not carry).

## A. THE GALLERY'S TWO ARMS (`lane/site-page-gallery-2026-12-08`, base 7e20b85e5, tip 0bc277e03): AC2 AMEND (both arms)

THE BUILDER'S GUARANTEE (the chair's words): EACH ARM OF THE GALLERY LIST'S GUARDS GOES RED WHEN THE THING ITS TITLE
SAYS IS TAKEN AWAY; NOTHING A VISITOR SEES CHANGES.

### A4. THE DIFF base..tip NAMES NO PRODUCT FILE: TRUE

`git diff --stat 7e20b85e5 0bc277e03`: 3 files, 197 insertions, 8 deletions:
`docs/chair/2026-12-08/seventeenth/site-pages/gallery/STATE.md`, `tests/components/aboutSplit.test.jsx`,
`tests/ui/gallerySidebarRestore.test.jsx`. Commits 9bf5d960e (2.1), 503bec78d (2.2), 0bc277e03 (STATE). No file under
`src/`: nothing a visitor sees can have changed.

### A1. EACH ARM, BEFORE AND AFTER, WORD FOR WORD

2.1, `tests/ui/gallerySidebarRestore.test.jsx`, THE PHONE ARM.
- BEFORE (7e20b85e5), its title: "mobile keeps the facet wall behind one Filters fold: closed on opening, and pressing
  "Filters" shows the facets". Held: the fold's summary reads "Filters" and is seen; its group heads include "Size";
  the fold shut on load, no head seen; then `fireEvent.click` on the summary and, AT ONCE, the fold open, every head
  seen, the one "Size" seen.
- AFTER (0bc277e03), its title: the same, then ", read once the press has settled". Held: every check above, the
  checks after the press read after `press` (the click, then the queue's 0 ms turns until two pass with no new
  toggle, at most 50), and one more: the press delivered at least one toggle.
- LOST: nothing (READ in the diff: the title and the click replaced, one check added, the `press` helper added; no
  check taken out).

2.2, `tests/components/aboutSplit.test.jsx`, THE HEAD ARM.
- BEFORE (7e20b85e5), its title: "the Gallery: its head is the grammar's (one h1, in .sg-head, no other) and it renders
  no shared page header". Held by render: a `.sg-head`; the first holds exactly one h1; `.gx-results` rendered; one h1
  in the page. By source, `GalleryPage.jsx` alone: `className="sg-head"` present; no text matching
  `/primitives\/PageHeader\.jsx|<PageHeader\b/`.
- AFTER (0bc277e03), its title: "the Gallery: ONE grammar head, one h1 in it and no other h1, and no shared page header
  imported or rendered anywhere in the list". Held by render: the probe counts a render of the shared header (checked
  live); exactly one `.sg-head`; one h1 in it; `.gx-results`; one h1 in the page; the shared header rendered 0 times,
  from any file. By source: `GalleryPage.jsx` holds `className="sg-head"`; the walk (the page file, `GalleryList.jsx`,
  and each file it reaches by `from './<name>.jsx'`) reaches page, list and filters; no file of it matches
  `/primitives\/PageHeader(?:\.jsx)?'|<PageHeader\b/`.
- LOST: YES, one. The page file's source negative changed its pattern: the old one read the shared header's path in
  any form of writing; the new one reads it only in the one form its pattern names. A2-N4 (below) shows it: RED at the
  base (the old negative, line 327), GREEN at the tip. The rest of the old arm is held, and more ("ONE head" back, a
  render count of the shared header from any file, the walk).

### A2. THE PLANTS: the first reader's three that stayed green, re-made, RED; my four, GREEN

Clean at the tip, each arm's file by name: 2 of 2, and 38 of 38. Plants (`tools/plantVT.sh`, `tools/plant.py`; the
texts in a file outside the repository): each put into the tip's worktree and, beside it, the base's; the arm's file
run by name while it stood; the file restored, sha256 shown equal (`out/A2-plants.txt`). The first reader's plants were
re-made from its words in STATE (its forms are not in its file); two of mine coincide in form with the builder's own
P1 and P4 (its STATE prints them), which is the plain way to write those faults.

| plant | arm | tip | base | restored (sha256, equal) |
|---|---|---|---|---|
| A2-R1, the first reader's P1: a press on "Filters" that the page answers by shutting the fold (in answer to its toggle) | 2.1 | RED, 1 of 2 | green | `GallerySidebar.jsx` a884e10e891acdbdeeebc1abbc3970aca93cd481e4260a03138c7ec1f4cb6ac1 |
| A2-N1, mine (the thing half taken away) | 2.1 | GREEN, 2 of 2 | green | as above |
| A2-N2, mine (taken away another way) | 2.1 | GREEN, 2 of 2 | green | as above |
| A2-R4, the first reader's P4: a second grammar head (no h1) on the list as rendered | 2.2 | RED, 1 of 38 | green | `GalleryPage.jsx` 9f2c9a1bacd8158e9896eaae270c87e912a6ca85ca12f16a77b6d036561a3bd0 |
| A2-R5, the first reader's P5: the shared page header rendered on the list, written in `GalleryList.jsx` | 2.2 | RED, 1 of 38 | green | `GalleryList.jsx` f8e69c71209a8c9e09449de8a8c63ff4cfe5f5a0d88a6f14c1dc14bad5623220 |
| A2-N3, mine (taken away in another state) | 2.2 | GREEN, 38 of 38 | green | as above |
| A2-N4, mine (taken away in another form) | 2.2 | GREEN, 38 of 38 | RED, 1 of 38 | `GalleryPage.jsx` as above |

A2-N1 and A2-N2 are real faults, not plants that missed: the probe `tools/ac2FoldProbe.test.jsx.txt` (copied into the
tip's worktree while each stood, run by name, deleted; it asserts nothing) reads, unplanted: the fold open 5 ms and
205 ms after the press, the facets displayed; under A2-N1: open at 5 ms, SHUT at 205 ms; under A2-N2: open at both,
the facets NOT displayed (`out/A2-probe.txt`). A2-N3 puts the second head in a branch the arm's one render does not
reach (READ in the source); A2-N4 imports the shared header in the page file. Their forms went to the chair by
message (RULE 13). WHAT IS NOT HELD:
- 2.1: "settled" is read as the queue's immediate turns only, so a fold the page shuts a moment later is green
  (A2-N1); and `seen` reads `hidden`, `aria-hidden` and the shut fold only, so facets kept from sight another way in
  the open fold are green (A2-N2).
- 2.2: "ONE grammar head" is counted in the one state the arm renders (the desk, the Settlements tab, no results), so
  a second head in another state is green (A2-N3); and the source negative reads the shared header's path in one form
  of writing only, so an import of it in another form, not rendered in the one state, is green (A2-N4; the old arm
  red).

### A3. UNPLANTED, EACH ARM BY NAME, THREE RUNS: GREEN THREE TIMES

`npx vitest run <file> -t "<the arm's name>"` through `scripts/gate-tail.sh`, at the tip: 2.1 ("read once the press
has settled") 1 passed, 1 skipped, three times; 2.2 ("ONE grammar head") 1 passed, 37 skipped, three times; every exit
0 (`out/A3-runs.txt`).

### PART A'S WORD: AC2 AMEND

The cures do what they say for the faults the first reader named: its three green plants are red now (A2-R1, R4, R5).
They do not hold the arms' titles against faults beside them, and 2.2 lost one thing its old arm held. AMEND, as
guarantees:
- 2.1: PRESSING "Filters" SHOWS THE FACETS TO A PERSON AND THEY STAY SHOWN: READ AFTER EVERY EVENT THE PRESS SET OFF
  HAS RUN (its timers included, to a bound the arm states), AND "SHOWN" READ AS A PERSON SEES IT, so a fold the page
  shuts after the press, or facets kept from sight by any means in the page, are red.
- 2.2: THE GALLERY'S LIST HOLDS EXACTLY ONE GRAMMAR HEAD IN EVERY STATE IT HAS (at the least the desk and the phone),
  AND NO FILE OF THE LIST IMPORTS THE SHARED PAGE HEADER IN ANY FORM OF WRITING: the negative reads at the least all
  the old arm read (the walker green).

## B. THE GUIDE'S REFERENCE ROWS (`lane/site-page-guide-2026-12-08`; 4945e44954 the lane before the first cure, 8452b906b the base, units 3f6e8e15f and a0b968cc8, tip 2f30affdd)

THE BUILDER'S GUARANTEE (the chair's words): A REFERENCE ROW OF THE GUIDE TAKES A PRESS ANYWHERE ON IT AND GOES TO ITS
ADDRESS, AND A STANDING GUARD IN A REAL BROWSER GOES RED WHEN IT DOES NOT; ON HOVER THE ROW LOOKS AS IT DID ON THE
LANE BEFORE THE CURE (THE LINE KEEPS ITS INK); AT REST NOTHING A VISITOR SEES CHANGES.

### B1. THE STANDING GUARD (`e2e/guide-reference-rows.spec.js`): AC2 AMEND

What it reads (READ, the file at the tip): guarantee 1, at 1440, each row, the pointer on the LABEL: the label's ink
27,20,8 and the line's ink its ink at rest. Guarantee 2, at 1440 and 390 (phone emulated), each of the eight rows, TWO
points: the gap between label and line, and the row's top right corner 2 px inside the hairline; for each a hard check
that the browser's hit test finds that row, then one real click on a freshly opened page and a soft check that the
address becomes `/compendium?tab=<key>` within 10 s. 17 cases.

How run: the tip built once (mode e2e), served by `vite preview`; the guard run with `tools/guard.config.cjs` (the
repository's timeouts and its chromium project, the container's browser, no retries, no web server) by
`tools/guardRun.sh`. Clean before any plant: 17 of 17. Plants (`tools/plantB1.sh`, the texts in a file outside the
repository): each put into the tip's worktree, built, arm 5 (`tests/components/guideGrammar.test.jsx`) run by name
while it stood, the file restored and its sha256 shown equal, then the guard run on that build (`out/B1-plants.txt`).

| plant | the guard | arm 5 | restored |
|---|---|---|---|
| (i) B1-P1: one row (the fifth, Living World) whose link is no longer laid as a box: label and line still inside it, the gap and the row's ends no longer the link's | RED, 2 of 17 (that row, 1440 and 390) | green 5 of 5 (no layout) | `guidePage.css` 68f9bfc9501d957fd6a11251a39b5325ce5a968a4bd4fc69954497663b693cd1, equal |
| (ii) B1-P2: the link whole, an unseen box (no fill) laid over the right end of that row, outside the link, taking the press | RED, 2 of 17 (that row, both widths) | green | equal, as above |
| (iii) B1-P3: one row's address changed | RED, 3 of 17 (both widths, and guarantee 1, which finds rows by address) | RED 1 of 5 | `HowToUse.jsx` 136b62c9911217cb30c45d5cd91db000f5b3276f832e374c154ebae24369c116, equal |
| B1-P4, mine (the thing half taken away) | GREEN, 17 of 17 | green | equal |
| B1-P5, mine (an unseen thing over another part of the row) | GREEN, 17 of 17 | green | equal |
| B1-P6, mine: two rows' addresses exchanged, their labels and lines kept | GREEN, 17 of 17 (it finds each row by its address) | RED 1 of 5 (it pairs label and address) | equal |
| B1-P7, mine: one row keeps its address, a press on it is sent to another row's | RED, 2 of 17 | green | equal |

B1-P4 and B1-P5 are real faults, not plants that missed: on their builds the six-point probe (`tools/pressAt.cjs`: the
row's four corners inside the hairlines, its middle, the gap; a real click each on a fresh page) finds points of the
planted row that are not the link and a click there leaves the page where it is, at both widths, while the guard is
green. On the unplanted tip the same probe lands 12 of 12 (`out/B1-pressAt-tip.txt`). Their forms went to the chair by
message (RULE 13). WHAT IS NOT HELD: the guard reads two points of each row (the gap, the top right corner); a row any
OTHER part of which does not take a press stays green. B1-P6 is held, by arm 5, not by the browser guard.

THE FLAKE CURE (READ in the file; the builder's STATE, unit 2): before measuring, each row is scrolled to the middle
and held until two readings of its box 150 ms apart are equal (at most 20 readings, 3 s; if it never stops moving the
guard goes on without a word), and the point is checked by the hit test to be on that row. Could it let a real red
pass? Not by retry: each spot is clicked once, a miss is red (the soft check still fails the case), and the hit test is
a hard check. The hold waits only for movement, so a row that does not take a press stays red. What a wait does hide:
(a) a fault that only lasts while the page is still moving (a person pressing during it misses; the guard waits it
out); (b) the address check waits up to 10 s, so a slow arrival passes. Outside the builder's cure: the repository's
own config retries a failed case once under CI (`retries: process.env.CI ? 1 : 0`), so in CI a red that comes and goes
passes on the second try as "flaky"; and in CI the guard runs against the dev server, not a build. One more reading of
record: after a landed click the app rewrites `/compendium?tab=<key>` to the Compendium's own address
(`/compendium/living-world`, 1.5 s after the click, the probe above), so the guard's address check passes on a
passing address; a faster rewrite would make the guard red falsely, never green falsely.

TEN RUNS UNPLANTED (the tip's build, no retries): 10 of 10 green, 170 of 170 cases (`out/B1-ten-runs.txt`). Not run:
the dev server CI uses.

AC2 AMEND, as a guarantee: THE STANDING GUARD READS A PRESS ON EVERY PART OF EACH ROW A PERSON CAN PRESS (at the least
its four corners inside the hairlines, its middle and the gap, at 1440 and at 390), SO A ROW ANY PART OF WHICH DOES NOT
TAKE THE PRESS IS RED. (i), (ii) over a point the guard reads, and (iii) are red today.

### B2. HOVER, 4945e44954 BESIDE THE TIP, AND THE OWNER'S VETO ROW: AC2 AMEND (words), the veto row TRUE

Method (`tools/hover.cjs`, `tools/b2.sh`, `out/B2-hover.txt`): each build served, 1440, Chromium, rows Tiers & Routes
and Living World, each scrolled to the middle and held still; four states (rest, the pointer on the label, on the gap,
on the line; a real mouse move, 600 ms); the computed ink of label (colour and underline) and line; a picture of the
row's box each state, pixels counted.

| state | 4945e44954: label / line | tip: label / line | pixels, 4945e44954 beside the tip (Tiers, Living) |
|---|---|---|---|
| rest | 74,59,34 / 74,59,34 | 74,59,34 / 74,59,34 | 0, 0 |
| the pointer on the label | 27,20,8 / 74,59,34 | 27,20,8 / 74,59,34 | 0, 0 |
| the pointer on the gap | 74,59,34 / 74,59,34 (no change) | 27,20,8 / 74,59,34 | 717, 658 |
| the pointer on the line | 74,59,34 / 74,59,34 (no change) | 27,20,8 / 74,59,34 | 717, 658 |
| master 813e14228b (today's site), every state | 201,162,76 / 44,34,16 | | its hover beside its rest: 0 px, every state |

The underline takes the label's colour on every tree. THE HOVER LINE OF THE GUARANTEE: the line keeps its ink, TRUE in
every state. "The row looks as on the lane before the cure": TRUE with the pointer on the label (0 px), NOT TRUE with
the pointer anywhere else on the row: the tip darkens the label (the row is the link), 4945e44954 changed nothing. The
builder's STATE says so itself (unit 1: "On this unit the pointer on the LINE darkens the label too"), and its case
(guarantee 1) puts the pointer on the label only.

THE VETO ROW (the lane's table, its last row): "today's page (25593112d): no ink changes on hover, the gold label and
its brown line stay as they are" beside "the label darkens (74,59,34 to 27,20,8 ...), the line keeps its ink; the
pointer anywhere on the row does it (the row is the link)". Against MASTER (today's site, measured): no ink changes on
hover at the label, the gap or the line (0 px), the label 201,162,76 (gold), the line 44,34,16 (brown): TRUE. Against
the tip: TRUE, every word. It tells the owner the truth; it names 25593112d as today's page where today's site is
master 813e14228b (the same link markup on both, READ; the same inks, measured).

AC2 AMEND, as a guarantee (words only, the look is the owner's): THE GUARANTEE AND THE CHAIR'S RECORD SAY THE HOVER AS
IT IS: WITH THE POINTER ON THE LABEL THE ROW LOOKS AS ON 4945e44954; WITH THE POINTER ANYWHERE ELSE ON THE ROW THE LABEL
TAKES THE LINK'S HOVER INK, WHERE 4945e44954 CHANGED NOTHING; THE LINE KEEPS ITS INK EVERYWHERE. If the chair wants the
row to look as on 4945e44954 in every place of the pointer, that is a change of the look, for the owner's veto.

### B3. AT REST: TRUE

The proof tool (`rebuild-guard/tools/proofPages.mjs` at the tip: `build` each tree, `take --only guide`, `compare`),
8452b906b beside the tip: guide@1440 0 pixels changed, text equal, page words 2,412 and 2,412, shell 13 and 13;
guide@390 0 pixels, text equal, 2,412 and 2,412, shell 18 and 18; compare exit 0 (`out/B3-guide-proof.md`). Both
worktrees clean after (0 status lines). With B2's rest row (4945e44954 beside the tip, 0 px on both rows): at rest
nothing a visitor sees changes.

### B4. THE MERGE: TRUE

The tip 2f30affdd is the close on b71b86eef, the merge of a0b968cc8 and the join cdd43784b (READ). The lane's own
change against the join (`git diff --stat cdd43784b 2f30affdd`): 10 files, 616 insertions, 5 deletions, every one the
Guide's: `src/components/HowToUse.jsx`, `src/styles/guidePage.css`, `tests/components/guideGrammar.test.jsx`,
`e2e/guide-reference-rows.spec.js`, and the lane's record `docs/chair/2026-12-08/seventeenth/site-pages/guide/`
(`STATE.md`, `tools/frameTrace.mjs`, `tools/hoverInk.mjs`, `tools/plants.sh`, `tools/plantsBrowser.sh`,
`tools/rowTarget.mjs`). The Guide's guards by name on the merged tip, each through `scripts/gate-tail.sh`
(`out/B4-guards.txt`): `guideGrammar` 5, `doorsGuideHowToUse` 4, `howToInversion` 2, `aboutCurrent` 8,
`handbookVoice` 6, `handbookClaimsParity` 6, `howToUseLivingWorld` 7, `siteGrammarSheet` 18,
`negativeAssertionAnchor.walker` 9, and the eight that read `e2e/` (the builder's list): `domainStrictBaseline` 12,
`chainPrintSites.walker` 6, `deadCodeDisposition.walker` 10, `settlementMapSurfaceAllowlist.walker` 5,
`engineGenerateBodyCap` 5, `ciGateHardening` 32, `enforcedByExists` 2, `moneyPathCoverageContract` 3: 17 files, 140
tests, every exit 0; and the e2e guard, 10 runs green (B1). Not run here: the rest of the builder's 52-file list.

### B5. THE KEYBOARD AND THE SPOKEN NAMES ON THE TIP: TRUE

`tools/keys.cjs` on the tip's build, Chromium, 1440 and 390 (phone emulated) (`out/B5-keys.txt`): from the top, 20
and 19 presses of Tab reach the first row; then eight stops in order, tiers, economy, power, arcane, living, stress,
neighbour, institutions, each matching `:focus-visible` with an outline solid 3 px rgb(160,118,42), offset 2 px; the
row's picture focused beside blurred changes 3,498 px at every stop at 1440, 1,414 to 3,136 px at 390 (every stop
visibly marked). Spoken (the browser's accessibility tree, CDP): each row a link named its label then its line, all
eight, both widths, e.g. "Tiers & RoutesSize tiers, trade routes, and what each unlocks." (label and line run
together, as the first reader found before the rebuild).

### PART B'S WORD: AC2 AMEND

B1 AMEND (the guard reads two points of a row), B2 AMEND in words (the hover line true on the label only); B3, B4, B5
TRUE. The guarantees to amend are said in B1 and B2.

## WHERE THE READ STANDS (2026-12-09, from `date -u`)

| part | row | word |
|---|---|---|
| A | A1 | 2.1 nothing lost; 2.2 one hold lost (the page file's negative, A2-N4) |
| A | A2 | the first reader's three plants RED now; my four GREEN (each a real fault) |
| A | A3 | green three times, each arm |
| A | A4 | TRUE, no product file |
| A | the part | AC2 AMEND |
| B | B1 | AMEND |
| B | B2 | AMEND (words); the veto row TRUE |
| B | B3, B4, B5 | TRUE |
| B | the part | AC2 AMEND |

COUNTS: builds 4 trees plus 7 plant builds and 4 proof-tool builds; plants 18 (B1 7, A2 7 each in two trees, so 14
runs), every planted file restored with sha256 equal; guard runs 1 clean, 7 planted, 10 unplanted; probes: 3 six-point
press runs, 3 hover runs, 3 fold probes, 1 keyboard run; vitest runs by name: 2 clean, 14 planted, 6 for A3, 17 for B4.
HELD BACK (RULE 13): 6 plant forms (B1-P4, B1-P5, A2-N1 to A2-N4), sent to the chair by message.
NOT READ: the guard on the dev server CI uses; hover at 390; the builder's full 52-file gate list (17 read); A2-N3's
second head READ in the source, not rendered.
