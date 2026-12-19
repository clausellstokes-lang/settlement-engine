# FIXES 1: STATE

A builder of the twenty-third chair (session of the chair: session_01FE9mEubYxA8vXKc7fexbKy). Seated 2026-12-19 after
14:09 UTC. Start file `docs/chair/2026-12-18/twenty-third/prompts/START-FIXES-1.txt` on `lane/chair-2026-11-08` at
`68d7b12406cda3b70e913b89d218591740382402`, sha256 `4ca1012e...b1bc`, matched at seating. Lane
`lane/fixes-2026-12-19`, made at the seventeenth merge `e194d5ee4a664675130be0dfd1dfc492131a8cfe`. The table built from:
FIXES.md at `46e94ce556223b12da93b9c1a4da7dac0877f952` on `lane/census-2026-12-19` (never changed). Only rows marked
TAKEN (FIXES 1) are this lane's: classes (i) and (v).

## THE INTAKE (the measure first)

The census's own `fixes.mjs`, run in scratch with one line added to write each row's elements, gives the same TAKEN
rows letter for letter and names every element a row answers (page, width, words, component). By that list, 33 of the
64 rows are STOPS, sent to the chair by message at about 14:15 and 14:19 UTC and built by no one here:

| rows | the STOP |
|---|---|
| i-4, i-5, i-7, i-8, i-11, i-12, i-14, i-26 to i-31, and the landing's elements of i-9 and i-13 | Home's landing, seen behind the sign-in dialog on register, signin, signin-next and reset-password; the census skips the landing page itself (the owner ruled it, T-49 point 6) |
| i-49 to i-54 | the map: tabled, and not this lane's by its start file |
| i-34, i-35 | the money pages (the subscription page, a purchase's result), ruled OUT by the chair at 12:59 UTC |
| i-21, i-55, i-58 | the dark bar on a reader's settlement page; the same rows there (i-63 to i-91) are NOT NOW |
| v-7, v-16 | on a settlement's page (the ledger's filter; the party link's button, the same button as i-87, NOT NOW) |
| i-56, i-57, v-8 | the sign-in dialog's two tabs: already ruled and built by WORDS NEW 2 for merge 18 |
| i-3, v-1, v-3 | the one phone bar, drawn on every page; its rows on a settlement's page (i-66) are NOT NOW |
| i-1 | the one footer ribbon, the same on every page by the owner's order; its rows on a settlement's page (i-60) are NOT NOW |
| i-10, i-17, i-18, i-19, i-32, i-40, i-59, and the DM Screen's elements of i-9 and i-13 | lines WORDS NEW 2 changed after merge 17 (S4, `ef63a0b8`, ruled IT STANDS at 13:11 UTC), joining at merge 18 |
| v-11, v-13 | two switches on the Data and privacy page; a switch's fill is its state (sent with class (v)) |
| v-12 | the Gallery's tab "Settlements", in the tab row CURES AFTER 16 is changing by the owner's order (sent with class (v)) |

## THE CHAIR'S RULINGS ON THE STOPS (messages of 14:20, 14:38 and 14:43 UTC on 2026-12-19), BY ROW

- i-4, i-5, i-7, i-8, i-11, i-12, i-14, i-26 to i-31, and the landing's elements of i-9 and i-13: OUT (a slip of the
  census; the landing is the owner's ruling, T-49 point 6). Not built.
- i-49 to i-54 (the map): OUT. i-34, i-35 (the money pages): OUT.
- i-21, i-55, i-58, v-7, v-16: NOT NOW, with a settlement's page's rows.
- i-56, i-57, v-8 (the sign-in dialog's tabs): built by WORDS NEW 2 for merge 18; not built again.
- i-10, i-17, i-18, i-19, i-32, i-40, i-59, and the DM Screen's elements of i-9 and i-13: WORDS NEW 2's lines stand as
  ruled; not built.
- THE CHROME IS ONE: the phone bar (i-3, v-1, v-3) and the footer ribbon (i-1) TAKEN WHOLE, each on every page where it
  is drawn, its instances on a settlement's page (i-66, i-60) with it; no word moves.
- v-11, v-13 (the Data and privacy page's switches, consent): NOT NOW, held for the owner (for striking).
- v-12 (the Gallery's lone tab): TAKEN, its line off, the Gallery's row alone.
- v-15: FIXES 2's (built on its lane); src/components/CommandPalette.jsx is not touched here.
- Class (i) as first pushed (`eb2da17a`): read, IT STANDS, with the seat's signing and the AI form's one label style
  (for striking); the plans' sizes on Forge at the cap read as money lines: size only, they stand.
- The base's reds: queued to the list to fix afterwards (its item 33).

## THE CHROME, CLASS (i): i-1 BUILT; i-3 NOT BUILT, SENT

i-1, with i-60: the footer ribbon's two last lines ("(c) 2026 SettlementForge." and "Simulated from constraints.") at
14 px on every page, size only. Measured, old and new, on About, the Library and a settlement's page, at 1440 and 390:
12 px to 14 px. The ribbon's separator mark between two links on a settlement's page (a mark, not words, counted in
i-60's group) keeps its 12 px. Pictures: `pictures/class-i-chrome/`.

i-3, with i-66: NOT BUILT. The census read the current seat's ground as pale paper (#f1e7d2) and asked for #6B5340 on
it; the seat's ground is the dark bar under a wash of gold at 12 in the hundred, so #6B5340 there is dark on dark. Built
and pictured in scratch, it read worse than the gold it replaced; taken out before any push and sent to the chair.

## CLASS (i), THE FLOORS: BUILT (commit `bfe7eb74263e`; pushed at `eb2da17ad57e9f3d05111feaa1c1086dad723448`)

Rows i-6, i-15, i-16, i-22, i-23, i-25, i-33, i-36, i-37, i-38, i-41, i-42, i-43, i-44, i-45, i-47, i-48. Each element
measured by the census's own reader on a build of the base and of this commit (scratch, never committed), old and new,
at 1440 and 390:

| row | where | old | new |
|---|---|---|---|
| i-6 | Account, AI: "Provider", "Daily tokens", "Weekly tokens", "Daily cost estimate ($)", "Weekly cost estimate ($)", "Warn at %", "Over a cap or paused...", at 1440 and 390 | 14 px #9c8068, 3.39 to 1 | 14 px #6b5340, 6.57 to 1 |
| i-6 | Account, Support: "Frequently asked questions", 1440 and 390 | 14 px #9c8068, 3.39 | 14 px #6b5340, 6.57 |
| i-15 | Account, Profile: the three quiet lines, 1440 and 390 | 14 px #9c8068, 3.39 | 14 px #6b5340, 6.57 |
| i-16 | Forge, a visitor at the day's cap: the plans' lists, 1440 | 11 px | 14 px |
| i-22 | Account, Preferences: "Mail about your account...", "Kept on this device.", 1440 and 390 | 14 px #9c8068, 3.39 | 14 px #6b5340, 6.57 |
| i-23 | Forge at the cap: "per month", 1440 and 390; the Library: a card's size word ("Village"), 1440 and 390 | 12 px | 14 px |
| i-25 | the Library: the search's label "Search"; the Roadmap: "Exploring"; 1440 and 390 | 12 px #9c8068, 3.39 | 12 px #6b5340, 6.57 |
| i-33 | About: the plates' captions, 1440 and 390 | 14 px | 16 px |
| i-36 | the feedback panel's title, 1440 and 390 | 13 px | 14 px |
| i-37 | Forge at the cap: the plans' taglines, 1440 | 11 px | 14 px |
| i-38 | the Guide: "In this guide", 1440 and 390 | 14 px | 16 px |
| i-41 | the Library: a card's date, 1440 and 390 | 12 px | 14 px |
| i-42 | the Library: "Saved", 1440 and 390 | 12 px | 14 px |
| i-43 | the Library: a health word's card, "Read more in the Compendium", 1440 and 390 | 12 px #c9a24c, 2.33 | 14 px #6b5340, 6.94 |
| i-44 | the same card's sentence, 1440 and 390 | 12 px | 14 px |
| i-45 | the Roadmap: "Under development", 1440 and 390 | 12 px #8c6f32, 3.99 | 12 px #6b5340, 6.03 |
| i-47, i-48 | About: the seal's motto, at 1440 and at 390 | 14 px and 13.03 px | 16 px |

Not moved: i-6's "No purchases." on the subscription page (a money page, OUT); the other labels of the Account AI
form that share the one label style ("Paste your key", "Replace key") take the same ink, no word moved (named below).

PICTURES, old beside new, device scale 1, cropped to the rows' band: `pictures/class-i/` (20 files, each page at
1440 and 390). The health word's card (i-43, i-44) opens on a press and is not in its picture; its figures above are
measured with it open.

## CLASS (v), THE BOXES: BUILT (commit `7391a638`, pushed with this STATE)

v-4 and v-6 (the sign-in form's actions: "Sign in", "Create account", "Continue", "Reset password", "Sign in with
Discord", "Sign in with Google", "Email me a sign-in link"): the sheet's actions asked for a corner of 0 by their style,
and the shared Button reads any border key in a caller's style as a look of its own and draws no blot. The cure: the
sheet's action style asks for no corner (the Button draws none on the site), so each is drawn as the site's blot, its
line and its fill off. One line of `src/components/auth/sheetControls.jsx`. Sign-in family, look only: for the chair's
reading whole. Measured by the census's reader on the dialog over Forge and on /signin, /register and
/reset-password, at 1440 and 390: every one of these actions was a box (line on four sides, fill #c9a24c for the main
action, #f4ead0 for the others) and is now the site's blot, at the same place and size to the pixel; the field's
"Show" and the dialog's "Close" are not touched. The 40 test files that name the sign-in form, run by name: green.
PICTURES: `pictures/class-v/` (8 files).

STOPS of class (v), sent: v-11 and v-13 (the Data and privacy page's two switches: a switch's fill is its state);
v-12 (the Gallery's tab "Settlements", in the tab row CURES AFTER 16 is changing by the owner's order).

## THE CURRENT SEAT'S BLOT KEEPS TO ITS SEAT (the chair's word of 15:14 UTC: v-3 STANDS as a gold blot, ONE FAULT)

Also read at 15:14: the footer ribbon (`8d11a9a9`) STANDS; v-12 (`b87edc25`) STANDS.

The fault: at 390 the seat's blot left its seat (under the flow chevron beside "Library"; above the bar's top edge and
below its foot on the Gallery page). The cure, in `src/App.jsx`, on the current seat alone: the patch's reach
(`--blot-rx` -6px, `--blot-ry` -1px), so the patch's box is the seat's box at head and foot and 5 px inside it at each
side (the chevron, a 6 px square turned 45 degrees on the seam, reaches about 4.25 px past it). The word does not move.
THE CASE, red first: `tests/components/navFlowArrows.test.jsx`, "the current seat holds its blot inside its own box,
clear of the chevron": red on the tip before the cure (no reach set), green with it; a plant of a 4 px side inset reds
it, taken out, the file's sha256 shown equal. THE MEASURE, by pixels (a scratch tool of this lane: the seat's region
captured with its patch hidden and shown; a pixel is the patch's where the two differ), at 390 and at 800 (where the
bar is drawn; at 1440 it is not) on Forge, the Library, the Compendium, the Gallery and About:

| page | old: patch pixels outside the seat / under the chevron (390; 800) | new (390; 800) |
|---|---|---|
| Forge | 257 / 55; 736 / 64 | 0 / 0; 0 / 0 |
| Library | 708 / 81; 1,696 / 153 | 0 / 0; 0 / 0 |
| Compendium | 694 / 0; 1,288 / 0 | 0 / 0; 0 / 0 |
| Gallery | 531 / 0; 1,301 / 0 | 0 / 0; 0 / 0 |
| About | 790 / 0; 1,120 / 0 | 0 / 0; 0 / 0 |

FOR THE CHAIR'S EYE (sent): held inside the seat, the patch is about half its old size, and on the two narrowest seats
the word's first and last letters stand on the patch's faded edge ("L" and "y" of "Library", "F" and "e" of "Forge"):
`pictures/class-v-seat/` (old beside new at 390, the bar cropped; two crops of the new at three times).

## THE SIGN-IN FORM'S GAP (the chair's word of 14:49 UTC: v-4 and v-6 at `82e8a72f` read whole, IT STANDS, ONE FAULT)

The fault: the stacked actions' blots touched their neighbours. The measure: CURES AFTER 14's `n5Blots.measure.mjs`
(on `lane/cures-after-2026-12-17`, beside its STATE), copied to scratch with its pages set to the dialog over Forge,
/signin, /register and /reset-password at 1440 and 390. Before the cure, pixels shared (both blots painted): Sign in and
Reset password about 1,000 to 1,300; Discord and Google about 120; Google and Email me a sign-in link about 440 to
470; Continue and Sign in (reset-password) about 1,100 to 1,330. The patches are dealt outlines of their own, so the
count of shared pixels is not even in the gap; the cure is set by the patches' rectangles instead: 12 px more between
two stacked actions is the smallest at which no two rectangles meet, at either width, on any of the four, so no outline
can touch its neighbour. After the cure, on a build of it: no pair of the form's actions meets, by rectangle or by
pixel. One rule of `src/styles/signinSheet.css` (the sheet's own stylesheet); the shared Button is not touched, no word
moves. Sign-in family: for the chair's reading whole. Pictures: `pictures/class-v-gap/` (8 files).
READ WHOLE at 15:29 UTC: IT STANDS. THE CASE OWED, built after: `tests/design/signinBlotGap.test.jsx` holds (1) the
sheet's actions are drawn as blots and (2) the rule stands at every width for both columns, at 12 px or more. Red on
`b87edc25` (the rule absent), green at the tip; a plant of 11 px reds it, taken out, the stylesheet's sha256 shown equal.

## THE CHROME AND THE GALLERY, CLASS (v): v-3 AND v-12 BUILT; v-1 STOPPED (pushed with this STATE)

v-3 (the phone bar's current seat, on every page where the bar is drawn, a settlement's page with it): its gold top line
and its faint gold wash off, the seat drawn as the site's blot in the main action's gold, its words the blot's own. In
`src/App.jsx` (the seat's class, its blot inks, its fill through the blot's own variable). Measured on About, the
Library, the Gallery and a settlement's page at 390: old a box (top line, wash) with words #c9a24c; new the blot,
ink #ae8222, words #1b1408, at the same place and size. FOR STRIKING: the blot reaches a little past the seat at its
sides, under the flow chevron beside "Library".

v-12 (the Gallery's lone tab "Settlements"): its rubric line under the current tab off; it stays marked by its strong
ink and weight; the line kept transparent, so nothing moves. One line of `src/components/GalleryPage.jsx`. Measured
at 1440 and 390 on the Gallery, empty and listed: old line B, new no line, the same place and size.

v-1 (the seat's left hairline after Forge and Library): STOPPED, the owner's own order (ODQ section 934.26), sent.

Moved with a note: `tests/components/navFlowArrows.test.jsx`, the seat's attribute pin, the current seat now carries
the blot's class (old ['type', 'aria-current', 'style'], new ['type', 'class', 'aria-current', 'style']).

Pictures: `pictures/class-v-chrome/` (8 files).

## SIGNED BY THE SEAT (N-96)

- `tests/components/publicChromeFloor.census.test.js`: the roster row of `src/components/AnonTierTeaser.jsx`, chrome 2
  to 1 and prose 2 to 0, and the walk's lower bound 8 to 5: the three sites (i-16, i-23, i-37) that now draw at 14 px
  at every width, above the floor. A note in the file names the ruling.
- (b) Choices: the Account AI form's one label style carries the new ink for every label it draws, "Paste your key"
  and "Replace key" with them (the chair's word of 13:12 kept their words; their ink was not named). The plans'
  sizes on Forge at the cap are size only; no word of a plan or a price moved.

## WHAT FAILS ON THE BASE TOO (run by name on a worktree of `e194d5ee`)

`tests/components/libraryMobile.test.jsx` (2), `tests/components/libraryRowDateAndDelete.test.jsx` (1),
`tests/components/phoneChromeFloor.census.test.js` (2), `tests/components/sellingDoors.test.jsx` (2),
`tests/components/settlementCardSignals.test.jsx` (1), `tests/copy/wordsBuildC.pins.test.js` (1, the same diff letter
for letter), `tests/lint/publicIdentitySingleRender.walker.test.js` (1). Red on the base and on this lane alike.

## FOR THE MERGER

`src/components/guidance/SurveyorGlossary.jsx`: this lane changes the card's sentence and link (sizes, the link's ink);
FIXES 2 changes the term's spoken name. Different lines.

`src/components/settlements/SettlementCard.jsx`: this lane changes the sizes of four lines (the phone's folded size
and phase, the date, the size cell, "Saved"); WORDS NEW 2 (merge 18) changes one other line ("Canon: names locked").
No line is touched by both.

## RESUME PLAN (for a builder on another account, alone)

1. `git fetch origin lane/fixes-2026-12-19` and check out its tip; read COMMON (twentieth to twenty-third), the start
   file, this STATE, then the chair's file from Z-26 on for entries naming FIXES 1. A ruling there on a STOP above
   comes before anything else.
2. CLOSED (the tip after the gap's case, see the lane's log; the seat cure `67249d43`) (15:36 UTC on 2026-12-19): classes (i) and (v), every row the chair took, the sign-in
   form's gap and the current seat's reach, are pushed. ONE THING WAITS ON THE CHAIR: whether the current seat's word
   must stand wholly on its blot's ink on the two narrowest seats (Forge, Library); build only on its word, as written.
   Row i-3 (not built, the census misread the ground) and v-1 (the owner's hairline) wait on nothing unless ruled.
   Classes (iii) and (iv) are FIXES 2's. The tools of the two blot measures stand in this STATE's sections; rebuild them
   from there if needed (scratch, never committed): CURES AFTER 14's `n5Blots.measure.mjs` with this lane's pages, and
   a seat measure that captures the seat's region with its patch hidden and shown.
3. The measure: copy the census directory from `46e94ce5` into a scratch worktree of the base at the same path (it
   imports `src/lib/` by a relative path), `node <it>/census.mjs build --tree <worktree> --work <dir>`, then `take
   --only <pages>`; the same for a worktree of the lane's tip. A screenshot was taken after each page's walk by one
   added line in scratch (env `SHOTS`). Never committed.
4. Tests by name only, through `sh scripts/gate-tail.sh npx vitest run --maxWorkers=3 <files>`.
