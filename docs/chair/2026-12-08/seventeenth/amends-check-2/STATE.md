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

(parts follow as read)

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

B3, B4, B5: below when read.
