# DOSSIER GROUND: STATE (lane `lane/dossier-ground-2026-12-14`)

Each successor writes its part first; the earlier seats' parts stand below, unchanged, as their record.

## DOSSIER GROUND 10

Brief: the seating message of the TWENTY-FIRST chair (session `session_019yED1Q88q87QZZumdG6rAK`), two units on the fast track
(X-7, points 2 (c) to (i)): C3 (the joint), then THE LINK'S SIGN. Start file sha256 `53f5e946...6647f2`, matched; the lane's tip
read by name `bbb8f2a4731be0354152aff9e2ed2f28825899fb`, equal to the seating message.

### UNIT 1, C3: PUSHED BY DOSSIER GROUND 9 AFTER ITS CLOSE (`bfffa504`); THIS SEAT'S OWN C3 DROPPED (the chair, 23:11 UTC)

This seat applied the same patch and ran the generator (its tree equal to `bfffa504` in code); its push was refused (the lane had
moved), and by the chair's word its commit was dropped and the branch stood at `bfffa504`. Not cured tonight (the chair). LOOKED AT once, 1,440 and 390 by 844, a made draft and a saved page (scratch pictures, not
pushed): the dark's foot is a torn cloud onto the paper on both faces, no straight line; the box (left side) stands under the
dark's foot, clear of it; the phone faces read as before. By name: `washOutlines`, `dossierBookmarks` green.

### UNIT 2, THE LINK'S SIGN: ONE RULE at the end of `src/styles/a11y.css` (the global floor, imported once from main.jsx)

`:where(a[href], [role="link"])`, not inside the header's painted menu (`[data-sf-arrow-header]`) nor the sign-in sheet
(`.sg-signin-sheet`): under `@media (hover: hover)` on `:hover`, and on `:focus-visible`: `color`, a `-webkit-text-stroke` of
0.025em and an underline at 0.15em, all in `--sf-link-ink`; a 120 ms fade on colour (reduced motion: the floor's own 1 ms rule).
`--sf-link-ink` is `--oc-ink-deepest`, and the paper's pale (`--sem-page-bg`) on the dark grounds `.oc-field`, `.lk-db` (the
dossier's dark bar) and the footer ribbon (`[data-testid="legal-ribbon-row"]`). LOOKED AT 1,440 with the pointer on a link: the
landing (footer "Terms": pale, bolder), a settlement page (the rail's "Systems health": inked, underlined), Create, the Library.

### UNIT 3 (the chair's order of 23:18 UTC), THE SAME SIGN ON THE CONTROLS DRAWN AS WORDS ALONE, in the same rule of `a11y.css`

ADDED, by class: `.sg-linkbtn`; `.lk-verb` (not `.lk-verb--launch`, not `:disabled`; its words' span `.lk-verb__text`, which holds
its underline at rest, takes the ink); `.lk-houses-verb`; `.lk-chrome-clear` (the search's clear word); `.sf-wordlink` (the chair, 23:22 UTC: the shared icon button's word form, added by another lane; in no file of this tree yet). The box's section links
and its "top" link (`SectionList.jsx`) are plain `<a href>`: reached by the first rule. THE POP-UP left out by its hook
(`[aria-labelledby="auth-modal-title"]`) in every selector, beside the mail-link pages' sheet (`.sg-signin-sheet`).
LEFT OUT from the one search (no ground, no border): `.lk-ledger-filter` (a filter tab, its own bar); `.sheet-fold-head`,
`.cr-goods-head` (fold heads, whole rows); `.lk-pill__press` (the drawn "?"); `.lk-tabs__tab--act` (a tab); `.lk-verb__hint`
(not a control). No `.jsx` changed.
LOOKED AT 1,440, a made draft: the rail's "How it was made" inked, bolder, underlined, width 101.11 before and after; the bar's
"Back" pale and underlined, width 44.00 before and after. By name: the set of unit 2, green.

### CHOICES MADE, FOR STRIKING

- The rule's home is `a11y.css` (the global floor that already holds the focus ring and the links' target floor); no file
  named "kit" exists.
- The stroke 0.025em (a hair at 16 px); the underline offset 0.15em (the site grammar's own); fade 120 ms.
- The dark grounds named by hand: `.oc-field`, `.lk-db`, the footer ribbon. Any other dark ground gets the dark ink.
- The share panel (`ShareToGallery.jsx`) carries no class to exclude it by: the rule reaches its links, if any (not touched).

### TO FIX AFTERWARDS

- C3 (a): the saved page at 1,440, box at the RIGHT, a list too long for the spot: lifted to 208 by T-51, its first line inside
  the dark's foot band ((ii) 75, (v) a row at 208). Not cured (the chair, 23:11 UTC: not tonight). Cure to try: the outer kill on its own
  earlier ramp WITH a horizontal fade into the card's edge.
- C3 steps owed, none run: (b) the 1,920 runs and the left-side runs; (c) the base red-first run of the joint case on
  `f440710a`; (d) the first paint's three figures; (e) the pictures (both faces, 1,440 and 1,920, pale and dark, rest and 300);
  (f) the 12 px outset at the corners above the bar, by eye. `e2e/dossier-bar-box-joint.spec.js` not run this seat.
- LINKS THE ONE RULE DOES NOT REACH: (1) a link whose colour is set inline (`style={{ color }}`, the footer's five): its
  colour does not change, the stroke and underline do; (2) word controls with no class or a class not in the list (unit 3's
  LEFT OUT above, and any found later); the made draft's dark bar is not named as a dark ground (its "Back" read pale on the
  look, so it carries its own colour); (3) the header's painted menu (excluded by ruling); (4) any link on a dark ground not named above (it inks dark);
  (5) links inside the sign-in sheet (excluded by ruling). No look test run for the rule beyond the by-name set.

- THE RULE'S WEIGHT OVER A PRESSED STATE: the rule's selector weighs (0,4,0) and more (the `:not()`s count), so on hover or
  focus it wins over a pressed or chosen control's own colour, e.g. `.lk-db__choice .lk-verb[aria-pressed='true']` (gold) and
  `.lk-verb[aria-pressed='true'] .lk-verb__text`: under the pointer they take the link's ink instead. Not measured, not cured.
  A cure to try: `:not([aria-pressed='true']):not([aria-current])` on the rule's colour lines alone, the stroke kept.

### RESUME PLAN (DOSSIER GROUND 10; a successor on another account starts here alone)

1. Fetch the lane by name, `npm ci`; read COMMON-TWENTIETH, COMMON-TWENTY-FIRST, the chair's file X-1 onward (X-7: the fast
   track), then this file.
2. UNIT 3 (word controls) PUSHED with this file. C3 is PUSHED (`bfffa504`, DOSSIER GROUND 9; `C3-WIP.patch` beside this file is already in the tree: do not apply it). THE
   LINK'S SIGN is PUSHED.
3. Lane CLOSED by the chair at `068eb941` (23:33 UTC; it goes into the second merge). Next, for a successor on any account:
   TO FIX AFTERWARDS above, as the chair names: the links the rule does not reach, the rule's weight over a pressed state,
   C3's one red (the right box in the dark's foot band on a long list) and C3's unrun checks (b) to (f).

## DOSSIER GROUND 9

Brief: the seating message of the twenty-first chair (`seats/SEAT-DOSSIER-GROUND-9.txt` beside the others on the record):
units (M), C3, G4 in that order; COMMON at `44f4ac1a`; the start file `prompts/START-SUCCESSOR.txt` (sha256 `53f5e946...6647f2`,
matched). The lane's tip read by name, `682b8de8f89e268f7c41b027e842dd8f06da9d4d`, equal letter for letter. `npm ci` 0. Base
figures DOSSIER GROUND 8's (COMMON point 16 (d)). The chair's file read through its newest entry: none newer names this lane.

### (M): THE MERGE OF `lane/fifth-join-c-2026-12-15` AT `7c91ecfce699c51508b4494b0873da6c67451dba` (20:50 to 21:35 UTC)

ONE MEETING, as the chair measured: `src/components/generate/WizardOutputToolbar.jsx`, the one constant `BAR_GROUND`, declared
by each side at a different line. ONE DECLARATION KEPT (this lane's place, above the quiet verb's tokens), every other line of
both sides kept: the merged file equals the frame's but for that line's place. `tests/ui/wizardOutputToolbar.test.jsx` merged
by git alone. Every other merged file equals one side's (checked file by file). No other meeting.
AFTER IT: the generator's own check, OK (9 outlines). `tests/security` and `supabase` EQUAL, file for file, to the frame's tip
(no difference; not run here: the joiner's binding run does). THE GENERATOR'S THREE EXPORTS, hashed before any change (for C3
point (8)): `svg(params(n), flood)` sha256 for (`dossier`, `#fff`) `cfcf220d...29ce`, (`about`, `#f4ecd8`) `2f9b374d...5e2c`,
(`terms`, `#2b2118`) `128c802a...f6f0`; `fnv('dossier')` 2365023466; `ease(0.7)|ease(0.35)` `72fe2438753820ec`.
BY NAME, every test file either side changed that names the bar, the box, its folds or the made draft's bar. VITEST, 13 files:
208 of 212; THE FOUR REDS ARE RED AT THE FRAME'S TIP ALONE, the same cases (run there in a worktree):
`tests/ui/frameFloatingPanel.test.jsx` x3 (the four faces: the sheet holds `lk-dr-pin` and `lk-sl-jump` beside the column:
DRAFT ACTIONS 7's "Top" entry and the box's pin, the frame's form); `tests/ui/dossierBookmarks.test.jsx` 'the card's line'
(this lane's DOSSIER GROUND 6 form, cured in C3 as planned). BROWSER, 16 files, one serial run: 62 passed, 32 failed, 4
skipped. ALL 32 ARE RED AT THE FRAME'S TIP ALONE, case for case, the same messages (the ten spec files run there): none is the
meeting's. By form, as read from the messages: BOX FOLDS 1 (two heads, `summary` resolves to 2): `bookmarks-one-spot` x2,
`draft-verbs-box` x5; the box's classes (+8, +3 entries: the folds and "Top"): `dossier-bookmarks-box` x2, `dossier-bookmarks`,
`frame-floating-panel`; NEXT STEPS 2 (the corner card removed): `corner-buttons-box` x4; the bar in flow and its way back off
it (DOSSIER GROUND 6 unit A, DRAFT ACTIONS 7): `arrow-header` x2; G1's fault on the join's tree (32 px): `saved-bar-name-first`
x2; this lane's dark foot as the frame holds it: `dossier-sheet-head` (b) x4 (42 against 2); the page's measures
(`presence control`): `dossier-ground` x9. Nothing re-aimed in this unit.

### C3: THE JOINT ON THE MERGED TREE, BUILT NEARLY WHOLE, NOT PUSHED AS CODE (DOSSIER GROUND 9 at its line, 22:58 UTC); THE WORK IN `C3-WIP.patch` BESIDE THIS FILE (it replaces DOSSIER GROUND 8's; applies cleanly on `f440710a`)

ON THE MERGED TREE WITH DOSSIER GROUND 8's PATCH, BEFORE ANY NEW CURE: (i) to (iv) GREEN in all 8 cases; (v) RED in 6 of 8, the
seam: one straight row at the dark's band's top beyond the sheet (made y 182, saved y 202), the dark painting, and once the pale.
THE CURE IN THE PATCH (ONE LAYER PAINTS THE PAPER, as ruled):
- the generator: with a wandering foot the dark's image carries the dark alone (no paper rect, no seam fade; `seam` dropped from
  `darkFoot`); the inward turn of the ends under the foot by ONE ramp for both halves (`w`, from the band's top to the foot), so the
  dark's end is never cut along the card's edge (the patch's `z` mask cut it straight there, hidden till now by the paper in the
  image); the paper's desk image keeps its corners from row 0 (the outline's own head band), the core cut from row 0. THE THREE
  EXPORTS BYTE-EQUAL: `svg(p)` hashes of the three sets equal to the base after every change (point (8)).
- `siteWash.css` (desk): the card's paper `border-image-width: var(--wash-paper-band)` (its top corners drawn once from the card's
  top, the sides repeated below) and `border-image-outset: 12px` at the top (so the paper is as wide as the dark from the bar's first
  rows: T-52 point 2 (ab), the sheet-head case's (b)); a made draft's card `margin-top: -lift; padding-top: lift`.
- `OutputContainer.jsx`: THE SAME READ extended (ruling (2)): where the bar stands before the card's arrival (a made draft) the card
  is handed `--sheet-bar-lift`, the bar's top above where the card stands without it, read in the page's layout (`offsetTop` chain:
  the arrival's entrance transform moved a `getBoundingClientRect` read to 64 against 78), past the card's own margin, so it holds
  once applied and re-reads as the bar's content grows. A CHOICE (16 (b)): ruling (4) forbids editing a file that composes a shared
  page, ruling (2) names this file's read; the added branch runs only where the bar stands outside the card (a made draft alone).
- `DossierRail.jsx`: DOSSIER GROUND 8's spot read (iii), unchanged.
FIGURES (1,440 and 1,920, both faces, the merged tree against the cure): the sheet's first word, the search line, its input and the
tabs EQUAL to the tenth (made 381.8/384.2, 201.8, 208.2, 256.4; saved 400.4/402.8, 220.4, 226.8, 275); the box's line by (iii) alone
(made 200.8 to 202.8, saved 210.4 to 221.4; a shared page 604.4 to 645, look alone); a made draft's card top 200.8 to 122.8 (the bar's
top), its words unmoved. THE PHONE at 390 by 844, both faces, pale and dark: PIXEL-IDENTICAL. A SHARED PAGE at 1,440 (picture): the old
seam's line gone, the joint holds. FIRST PAINT (3): the lift is set at the first DOM mutation that holds the card (78 px), before
any paint. A WRAPPING NAME: saved, the bar 129.8 tall, the card under it; a made draft's name never wraps (one line, `nowrap`,
ellipsis), forced to wrap for the proof: the lift re-read 94, the card's top on the bar's top within 0.2 px.
PLANTS (each restored byte for byte, sha256 shown equal): the dark carrying paper again, RED (ii) 160; the card's sides from the old
start, RED (v) rows 125/127; the made card not lifted, RED (v) top 200.8 and a row at 201; the inward fade removed, RED sheet-head (b)
(the dark past the paper's line); the paper's corners cut at the slice top, RED (v) row 238; the read by `getBoundingClientRect`, RED
(v) top 136.8; `flow-root` on the arrival, GREEN, so taken out (the read corrects the margin's collapse itself).
THE CASE `e2e/dossier-bar-box-joint.spec.js` (in the patch), formed since DOSSIER GROUND 8 (16 (b), for the chair to strike): (iii)
read where the box fits whole at the spot, else (a long list over the right side's 11.5rem floor) the box whole above its floor, by
T-51's own rule; (v) also across the sheet from the foot to the search input, and at the card's top beyond the sheet (bar's top -2
to +6); (v) on a made draft the card's top on the bar's top within 1 px.
RE-AIMED IN THE PATCH (signed N-96): `tests/build/washOutlines.test.js` the desk's slice top (`t + below` to `t - above`), the core cut
from row 0, the ring's paper slice and band (`t + B` to `t - A`; the dark's slice value unchanged); `tests/ui/dossierBookmarks.test.jsx`
'the card's line' (now carries `ref={handSheetDark}`), GREEN; `e2e/dossier-sheet-head.spec.js` (b)'s join line (`bB + BELOW` to the
card's top plus its ring's top width), GREEN at 1,440 on all three faces; `e2e/bookmarks-one-spot.spec.js` 'one spot' REPLACED by
(iii)'s form (old: the box's top on the bar's foot), still red first at the folds' `summary` (BOX FOLDS 1's form, not mine).
NOT DONE: (a) ONE RED LEFT: the joint's saved page at 1,440, the box at the RIGHT, with a list too long for the spot: lifted to 208
by T-51, its first line inside the dark's foot band: (ii) 75, (v) a row at 208. The patch's earlier `z` ramp (the outer kill from 32
rows over the foot) kept it clear but cut the dark straight at the card's edge. A cure to try: the outer kill on its own earlier ramp
WITH a horizontal fade into the card's edge (no step at `box.x`). (b) the 1,920 runs and the left-side runs after the last two
changes (the band's ramp, the 12 px outset); (c) the base red-first run of the final case on `f440710a`; (d) the first paint's three
figures before and after (a build each; `tools/firstpaint`-style: index.html's module, modulepreloads and stylesheets and their static
closure, each file raw / gzip -9 / Brotli q11); (e) the pictures before the push (both faces, 1,440 and 1,920, pale and dark, rest and
300); (f) the 12 px outset looked at by eye at the corners above the bar (a halo at the card's edge, if any). FOR THE CHAIR: the dark's
top slice, stretched over the bar, shows faint one-row ridges every 1.5 px beyond the sheet (they stand on the base, C2's form; no
paper under the dark now shows them over a few more rows); the right side's 11.5rem floor serves corner buttons NEXT STEPS 2 removed.

### C3 PUSHED AS CODE BY THE CHAIR'S WORD (its messages of 22:38 and 22:49 UTC: the owner's "Fast track it all and then we can fix it afterwards"), 23:05 UTC

The patch above applied whole, the generator run (its check OK, the three `svg(p)` hashes equal), committed with the code. Under
the fast track no further plant or red-first run.
CHOICES MADE, FOR STRIKING: the read extended in `OutputContainer.jsx` (rulings (2) and (4)); the paper's 12 px top outset; (iii) read
only where the box fits at the spot; the case's two added rows of (v) and its made card's top; `flow-root` left out.
TO FIX AFTERWARDS: (1) `e2e/dossier-bar-box-joint.spec.js` saved at 1,440, the box at the right with a long list (lifted by T-51
into the dark's foot band): (ii) 75, (v) a row at 208; the cure to try is in NOT DONE (a) above. (2) The 1,920 and left-side runs
after the last two changes not rerun. (3) The base red-first run, the first paint's three figures and the pictures not made. (4) The
12 px outset not looked at by eye above the bar's corners. (5) `e2e/bookmarks-one-spot.spec.js` 'one spot' red first at BOX FOLDS
1's two `summary` heads (not this lane's form). THE LINK'S SIGN (the chair's unit of 22:49 UTC): NOT BUILT, this seat's context at
its line; it waits for a successor.

### RESUME PLAN (DOSSIER GROUND 9; a successor on another account starts here alone)

1. Fetch the lane by name, `npm ci`; read COMMON-TWENTIETH, COMMON-TWENTY-FIRST, `seats/SEAT-DOSSIER-GROUND-9.txt` (its point 5
   holds C3's ruling in full: THE SEAM, ONE LAYER PAINTS THE PAPER, conditions (1) to (8)), `prompts/START-SUCCESSOR.txt`, the
   chair's file X-1 onward, then this file.
2. (M) PUSHED (the merge commit `7a1de8c1`). Do not merge again.
3. C3 IS PUSHED AS CODE (the patch is history). Fix the list TO FIX AFTERWARDS the fast way (the chair's 22:38 UTC message: no
   plant, no red first for look-only work; choices listed for striking). The base hashes of point (8) are in (M) above.
4. THE LINK'S SIGN (the chair's 22:49 UTC unit, ruled: one rule in the kit's base sheet, hover-capable pointers and keyboard focus,
   full ink of its ground, a hair-wide stroke of that colour, an underline at the links' offset, a short fade, none under reduced
   motion; not the header's painted menu, buttons, the sign-in pop-up or the share panel; no word): unbuilt, if the chair still orders it.
5. Then G4, then DOSSIER GROUND 5's RESUME PLAN point 3. The scratch config is DOSSIER GROUND 7's RESUME PLAN point 4.

## DOSSIER GROUND 8

Brief: the seating message of the TWENTY-FIRST chair (session `session_019yED1Q88q87QZZumdG6rAK`), standing in
`docs/chair/2026-12-15/twenty-first/seats/` on the record: units G0, G1, C3, G4 in that order; the start file
`prompts/START-SUCCESSOR.txt` on the record at `15b84bfc` (sha256 `53f5e946...6647f2`, matched).

### UNIT 0: THE BASE (18:00 UTC on 2026-12-15)

The lane's tip read by name, `cafdc61adf94c3b3ce831cc23e16606bb726e6e8`, equal letter for letter to the seating message;
`npm ci` 0. Base figures DOSSIER GROUND 7's (COMMON point 16 (d)). The chair's file read through X-3: no newer entry names
this lane.

### G0: THE MERGE OF `lane/draft-actions-2026-12-15` AT `b8a4001c` (18:05 to 18:22 UTC), COMMITTED, NOT PUSHED: A STOP

FIVE MEETINGS, NOT THE ONE THE CHAIR SAW (its build already held both lanes' earlier tips; this lane's tree meets DRAFT
ACTIONS' bar after DOSSIER GROUND 6's unit A took the bar out of its pin):
- `src/components/organic/dossierBar.css`, as the chair settled it: the head comment both sides kept; the frame's
  `padding-left` line kept beside the paint lines.
- `src/components/generate/WizardOutputToolbar.jsx` (under src, mine to settle): BOTH INTENTS: the three verbs out of the
  bar and the look's name and quiet Back (DRAFT ACTIONS); the bar in flow, `position: relative`, no seam pin, no
  hide on scroll (DOSSIER GROUND 6, the owner's word). So `HEADER_SEAM_PX`, the hide-on-scroll state and its hooks go; the
  prop `isMobile` is no longer read (dropped from the destructuring; callers unchanged).
- THREE TEST FILES (not under src: HELD for the chair's word): `tests/components/arrowHeader.test.jsx` (the bar's layer read
  in flow, ours); `tests/components/publicChromeFloor.census.test.js` (the row's surface words ours, its count theirs,
  chrome 1 to 0); `tests/ui/wizardOutputToolbar.test.jsx` (the two in-flow cases ours; their seam-pin cases go with the pin).
BY NAME after it: the three settled files and nine more (`dossierBarLive`, `dossierBookmarks`, `draftActionsInTheBox`,
`savedHeadStripInTheBar`, `createWorkflowRail`, `dossierRailLive`, `dossierBookmarksSide`, `launchPillHostWrap.walker`,
`editModeVerbsInTheBox`): 152 of 153; THE ONE RED `tests/ui/dossierBookmarks.test.jsx` "the card's line", RED AT THIS
LANE'S TIP BEFORE THE MERGE by this lane's form (DOSSIER GROUND 6 unit B's `ref={handSheetDark}` on the card's line), not
re-aimed in G0. Browser, one serial run: 19 of 20; THE ONE RED `e2e/bookmarks-one-spot.spec.js` "one spot ...": a made
draft's box top 200.8 against the bar's foot 190.8 at 1,440 and 1,920, by this lane's form (C2's 10 px room); C3
replaces it. `e2e/saved-bar-name-first.spec.js` GREEN 3 of 3.

### G1 MEASURED ON THIS TREE: THE FAULT IS NOT HERE (a STOP, kept stop (8))

A saved page at 1,440, at rest: the bar's box 225, the name 233, the search input 233, the first tab 231; a made draft:
the bar 224, its first run ("Back") 248.5, the search input 233. The chair's 265 comes from the look's search row (LOOK
CHROME 1, surface 2: the search as `.lk-page.lk-chrome-search`, its left padding `.lk-page`'s literal `clamp(1rem, 4cqi,
2.5rem)` in `styles/organicDevices.css`), which is on the join's tree and not on this lane's.

THE CHAIR'S WORD (18:41 UTC): G1 IS NOT BUILT ON THIS TREE AND LEAVES THIS LANE'S LIST; no other lane merged; the made
draft's way back not moved (DRAFT ACTIONS 7 takes it off the bar). FOR THE SEAT ON THE COMBINED TREE: the bar's first run
and the content's left edge start from different quantities only where the look's chrome stands: the search row there is
`<Surface role="search" className="lk-page lk-chrome-search">` (`src/components/dossier/DossierSearchBar.jsx`), its
left inset `.lk-page { padding: clamp(1rem, 4cqi, 2.5rem) clamp(1rem, 4cqi, 2.5rem) 2rem }` (`src/styles/organicDevices.css`,
`.lk-page.lk-chrome-search` in `src/styles/organicChrome.css` keeping it), a literal and no custom property; on this tree
the row is a plain `div` padded `SP.sm` (8 px), and the saved bar's `padding-left: 0.5rem` matches that.

### G0, THE CHAIR'S WORD (18:41 UTC): PUSH, the three test files signed by the chair for this merge alone

THE ONE RULE: a case stays where its form stands on the merged tree; a case goes only where a signed unit took its form.
- `tests/ui/wizardOutputToolbar.test.jsx`: ours 9, theirs 8, after 7. GONE BY DOSSIER GROUND 6 UNIT A (the seam pin and
  the phone's hide on scroll): theirs' 'sticks flush below the painted header ...', 'mobile pins BELOW the slim app
  header ...', 'mobile hide-on-scroll also hides the bar ...'. GONE BY DRAFT ACTIONS' UNIT THAT TOOK THE VERBS OFF THE BAR
  (START-DRAFT-ACTIONS-2 unit 2; the phone's overflow menu): ours' 'desktop shows the utilities inline ...', 'mobile hides
  the utilities behind an "⋯" overflow menu ...', 'Escape closes the overflow menu ...'. KEPT: our two in-flow cases and
  theirs' phone case 'the bar keeps Back and the name alone, with no overflow menu'.
- `tests/components/arrowHeader.test.jsx`: 28, 28, after 28 (the bar's layer read in flow).
- `tests/components/publicChromeFloor.census.test.js`: 12, 12, after 12 (their count chrome 0, our surface words).
THE TWO REDS, MINE, CURED IN C3: `e2e/bookmarks-one-spot.spec.js` 'one spot' on a made draft (C2's 10 px room), replaced
by C3's new form; `tests/ui/dossierBookmarks.test.jsx` 'the card's line' (DOSSIER GROUND 6 unit B's `ref`), re-aimed at
the form that stands, signed, unless it shows a fault of the form.

### C3: THE JOINT, BUILT AS FAR AS (iv), NOT PUSHED (DOSSIER GROUND 8 at its line); THE WORK IN `C3-WIP.patch` BESIDE THIS FILE

MEASURED (base, this tree, 1,440 at rest): a made draft: the bar's foot 190.8, the card's top and the box's top 200.8 (the
card's floor), its first rule 245.3, the search input's lower rule 237.3; a saved page: the foot 210.4, the box's top 210.4,
its rule 255.3 against 255.9. THE THIN RULE (v) IS THIS LANE'S (C2's dark image): the image carries the paper's tone, near
opaque, down to its last row, `--wash-dark-below` (23) px under the foot, and ends there straight: over the box it covers the
top of the first line's right-end word ("Hide": its ink lightened from 44 to 203 above that row), across the search input and
its row it is a straight step (255 to 251), and beyond the sheet's sides a one-pixel darker row (the seam with the card's
paper sides, which begin on that row).
THE NEW CASE, `e2e/dossier-bar-box-joint.spec.js` (in the patch): (i) to (v) as the seating message words them, both faces,
1,440 and 1,920, left and right, pale and dark, (iv) at rest and scrolled 300. RED ON THE BASE at 1,440, 4 of 4: (iii) on a
made draft (245.3 against 237.3); (ii) 67 to 171 levels on the first line (left); (iv) a made draft's top edge straight
(202 to 205: the card's clip); (v) the straight row at the band's foot across the input and beyond the sheet. (i) holds on
the base (proved, as ordered).
THE CURE SO FAR (the patch; run the generator after applying it):
- `DossierRail.jsx`, the spot's read alone (`BM_SPOT_OFFSET` kept 0, now the offset from the search line): the spot is the
  search input's lower rule as it stands at scroll 0, less the box's head line to its own rule's middle (the open summary's
  own read, else 2.75rem and half its pixel); the bar's foot where no search line stands. (iii) GREEN on both faces.
- `siteWash.css` (desk): the card's paper sides begin `--wash-dark-above` (9) px over the bar's foot (on a made draft the
  card begins there and gives the 19 px back as room inside it: its words do not move, the box's floor is the band's top);
  the made draft's card does not clip its height where the box stands. (iv) GREEN.
- the generator: the dark's image carries the paper's tone only to the band's top (fading over `seam` 8 rows past it) and
  the dark alone in the band; under the foot the ends turn inward (inside the card's edge: from the band's top to the
  foot; past it: from `ends` rows over the foot), so no dark lies past the card's edge under the foot. (ii) GREEN; (i) GREEN.
- `e2e/dossier-sheet-head.spec.js` at 1,440, 3 of 3 GREEN on the cure (its (b) join line not yet re-read for the new start).
WHAT IS NOT MADE: (v) THE SEAM. Wherever the dark's image's paper stops and the card's paper sides begin, the two images,
each semi-transparent in the side's cloud and anti-aliased at a fractional row, leave a row that reads as a line on a dark
painting (3 of 8 reads at 1,440 on the patch's state: one row at the band's top beyond the sheet). TRIED AND STRUCK: fading
the card's sides in at the seam (the side slice is tiled `round`, so the fade repeats at every tile down the page: a
fault); smoothstep fades over 8 and 12 rows (the steps move, they do not go). THE CURE IT NEEDS (a note, not proved): NO
SEAM: the dark's image carries no paper at all (the dark alone, its side turn by coverage), and the card paints every
pixel of paper, its sides from its own top (a saved or shared page: the bar inside the card); on a made draft the card
must then begin at the bar's top, under it (the bar's height is read by script today only where the bar is inside the
card: `OutputContainer.jsx`'s `--sheet-dark-h`). Pictures (scratch, not pushed) seen at 1,440: the box's top a torn cloud
left of the bar's end on both faces; "Hide" clear; the dark's lower corners curl in; the box's rule on the input's rule.

### RESUME PLAN (DOSSIER GROUND 8; a successor on another account starts here alone)

1. Fetch the lane by name, `npm ci`; read COMMON-TWENTIETH, COMMON-TWENTY-FIRST, the seating message in the twenty-first
   chair's `seats/`, `prompts/START-SUCCESSOR.txt`, the chair's file X-1 onward, then this file.
2. G0 PUSHED at `86ddc3e1` (the merge of `lane/draft-actions-2026-12-15` at `b8a4001c`). G1 LEFT THIS LIST (the chair's word).
3. C3: `git apply docs/chair/2026-12-14/twentieth/dossier-ground/C3-WIP.patch`, then `node scripts/generate-wash-outlines.mjs`;
   run `e2e/dossier-bar-box-joint.spec.js` (it reds only on (v)'s seam). Build the no-seam form above (or what the chair
   rules on it), then 1,920, the plants (each part of the cure struck in turn), the phone by picture at 390 by 844, the
   replacements and signings: `e2e/bookmarks-one-spot.spec.js` 'one spot' (the box's top equal to the bar's foot: REPLACED
   by (iii)'s form, old beside new), `tests/ui/dossierBookmarks.test.jsx` 'the card's line' (re-aimed at the line with
   `ref={handSheetDark}`), `e2e/dossier-sheet-head.spec.js` (b)'s join line (`bB + 23` to where the sides now begin),
   `tests/build/washOutlines.test.js` (the ring's values), and the pictures the seating message orders before the push.
   The box's head line changes under BOX FOLDS 1 (not merged here): (ii) and (v) read the first line's right end as it is.
4. Then G4 (the confirming look: no straight edge of any layer of the box), then DOSSIER GROUND 5's RESUME PLAN point 3.
5. The scratch config is DOSSIER GROUND 7's RESUME PLAN point 4.

## DOSSIER GROUND 7

Brief: the seating message of the TWENTY-FIRST chair (session `session_019yED1Q88q87QZZumdG6rAK`; the chair passed to
another account on 2026-12-15; its entries X-1 and after in `docs/chair/2026-12-15/twenty-first/CHAIR-HANDOFF-TWENTY-FIRST.md`
on the record, NOT THERE YET at 15:50 UTC), its point 5: UNIT C first, as DOSSIER GROUND 6's RESUME PLAN point 2 words it
and T-52 point 2 (ab) rules it; `prompts/START-SUCCESSOR.txt` on the record at `d599d11f` (sha256
`53f5e94628fb85f07d2beb1b5d60dbaa73c821b33089540d7c3beffaae6647f2`, matched), and through it DOSSIER GROUND 5's and 4's
start files.

### UNIT 0: THE BASE (15:16 UTC on 2026-12-15)

The lane's tip read by name, `090b021862850c59b9ee9d8855972d647e4c8b9a`, equal letter for letter to the seating message;
`npm ci` 0. Base figures DOSSIER GROUND 6's (COMMON point 16 (d)). `e2e/dossier-sheet-head.spec.js` 9 of 9 green on the
base before any change. Sent to the chair by message (asked nothing).

### UNIT C, FAULT (1): THE DARK IS NOWHERE WIDER THAN THE PAPER BENEATH IT (15:20 to 15:50 UTC)

MEASURED on the base (a made draft, 1,440 and 1,920, the sheet read alone on white and on black): on every row of the bar
the visible dark (colour under 140 of 255, strength a tenth or more) reached 69 px past the card's left edge and 88 past
its right, where the sheet's half-strength line stands at 51 and 77: THE DARK 12 TO 18 PX PAST THE PAPER'S HALF LINE. The
dark image's sides were the paper's own outline in the dark's colour, so on a pale painting the dark's outer cloud shows
where the paper's cream does not.
THE CURE, `scripts/generate-wash-outlines.mjs` (and the one line it writes in `src/styles/wash/wash-dossier.css`, the
desk's `--wash-dark`): THE SHEET'S ALPHA STAYS THE ONE OUTLINE'S (one silhouette, no notch: the paper's sides below meet it
row for row as before); ITS COLOUR TURNS FROM THE DARK TO THE PAPER'S TONE ALONG THE SIDES: a second filter of the same
outline and noise reads the sides alone (no head band) through a new table, `turn`: the outline's own ease, then a
smootherstep of the sheet's strength from 0.72 to 0.98 (`SETTINGS.dossier.turn`). So the dark is wholly gone where the
sheet is at 0.72 of its strength or less, and its head still dissolves upward into the picture as the dark. THE PHONE'S
IMAGE IS BYTE-EQUAL (the turn is the desk's alone: the phone reads right as it stands); the eight other outlines
byte-equal; `--check` OK, nine. No CSS rule, no component, no word, control or height moved.
MEASURED on the cure (same read): the visible dark now reaches 31 to 35 px past the card's left edge and 55 to 64 past
its right: 13 TO 17 PX INSIDE THE HALF LINE, a move inward of about 34 px on the left and 27 on the right (the chair saw
it about 40 too wide at 1,440 and 30 at 1,920; the outline is the same at both widths). Tried first at [0.6, 0.95]: 9 to
13 px inside; the deeper setting taken, by picture on the pale painting.
RED FIRST: `e2e/dossier-sheet-head.spec.js` (b), REPLACED (signed below): at the desk's widths, on every row of the bar's
middle where the window holds the sheet's half-strength line, nothing at that line or past it is dark (more than a fifth of
the way from the paper to the dark: colour under 200), and 30 px inside it the sheet is the full dark (60 or under) above
the foot's own blend (14 px). RED ON THE BASE at every desk face, 6 of 6 (53 to 99 rows a side); the phones keep the old
read and are green on base and cure. GREEN on the cure 9 of 9. THE PLANT (the `turn` struck from the settings, the
generator run): 3 of 3 red at 1,440; out, sha256 equal: `scripts/generate-wash-outlines.mjs`
`3c2070cec6db837a725538a4de79cfc2b2cf385c86ba2385703b11ba51aea822`, `src/styles/wash/wash-dossier.css`
`92f96ad257cb762f129752d12db61f158d28da3ef96fc6726f0eab293396a17f`.
BY NAME on the cure: `washOutlines`, `siteGrammarSheet`, `dossierBarLive`, `viewGrounds`, `washWrapper`,
`wizardOutputToolbar`: 143 green, 2 skipped as written. Browser: `dossier-sheet-head` 9, `dossier-bar-scrolls`,
`dossier-ground`, `dossier-box-outline`, `dossier-bookmarks-box`, `frame-ribbon-shut`, `frame-floating-panel`,
`footer-strip-fade`: 49 of 50 in one serial run, the one red `footer-strip-fade` saved at 390 (its presence control: no
probe point found the footer), late in an eight-minute run; that file alone 6 of 6 green at once. The phone's image is
byte-equal, so not this unit's; named for the joiner's whole run.
LOOKED AT, twice the density, a made draft's head at rest at 1,440 by 900 and 1,920 by 1,080, the box open and hidden, left
and right, on a pale painting (`export-dispatch`) and a dark one (`dim-desk`): (1) the bar's ends stop inside the paper's
own cloud; on the dark painting the paper's cream runs up past the bar's ends as one sheet with the paper below; on the
pale one the right end still reads some 50 px past the card's edge, inside the half line. (2) unchanged: the turn from
dark to paper about 8 px at the bar's foot. (3) on a made draft at rest the box stands lower than these frames.
Security folder: no line changed. Words: none.

### UNIT C, FAULT (3), AND THE CONFIRMING LOOK AT THE BOX (15:52 to 16:00 UTC), BY PICTURE, NOTHING BUILT

LOOKED AT, twice the density, on the cure of fault (1), pale and dark paintings: a saved page at 1,440 by 900 and 1,920 by
1,080 at rest, the box open and hidden, left and right; and a saved page at 1,440 scrolled 260 px, the box whole, left and
right. (3) THE CORNER: on a saved page the box stands about 100 px under the bar's foot, its top a torn cloud; between the
dark's end and the box the paper's side runs as one cloud: NO STEP, open or hidden, left or right; hidden, the ribbon stands
at the sheet's side and the dark's corner shows no step. On a made draft at rest this lane's tree stands no box within the
head's frame (the box's one spot is the draft actions' lane's): the chair's own joined build is where that corner is seen.
THE BOX: NO STRAIGHT EDGE OF ANY LAYER SHOWS, left or right: its three free sides are torn cloud, no inner rectangle; the
only straight lines beside it are the tab content's own section edges inside the sheet. Pictures kept in scratch, never
pushed (the chair's look on its joined build is the one that counts).

### THE CHAIR'S TWO HOLDS (its messages of 15:42 and 15:56 UTC, read 16:03 UTC), AND THE MEASURE IT ASKED

HELD: fault (2) as first worded is NOT built (only the stop with its measure was sent); fault (3) held (the corner moves:
the box's one spot rises to the bar's foot, and the saved page's bar loses its steps and its way back, about 86 px tall at
1,440 where it is 113). The owner's word of 15:56: the blend from dark to paper is to be "a bit more organic ... like the
borders": a wandering edge of the sheet's own outline and noise.
THE MEASURE, SCRATCH ONLY, NO GENERATED FILE CHANGED: a copy of the generator outside the tree gives the dark's image a FOOT
BAND of its own: the clip taller by the band (`top` slice plus `foot` rows), the dark laid over the paper's tone inside the
one outline as now, and its coverage in the band a gradient (full at the band's top, none at its foot) taken through the
SAME filter and seed. Rendered at the image's own size over the two paintings under the veil:
- Through the side turn's own table (the filter of fault (1)): the foot reads as a hard wavy line, its dissolve 3 to 6 px
  deep whatever the band (34: wander 14 px; 60: 26; 90: 41). +569 bytes on the desk's dark line. NOT the form.
- THROUGH THE OUTLINE'S OWN EASE (a second mask of the first filter, multiplied with the side turn): a soft wandering edge
  like the paper's sides. BAND 34: the half line wanders 11 px across the bar, the dissolve (dark to near paper) about 10
  px deep; BAND 60: wander 21, about 17 deep. COST: the desk's dark line 6,862 to 7,730 bytes (+868; the dossier's css
  31,833 to 32,700); the phone's line unchanged.
- AT THE TWO ENDS ON A DARK PAINTING: the dark's lower corners round off into the paper's cream, which runs up the bar's
  sides (fault (1)) and under the band: no notch, the cream reading as the sheet's own edge round the dark.
- WHERE IT MUST LIVE ON THE PAGE: a fixed bottom slice of the border image (so its px are the same on a bar of 86 or of
  113 or 64), the layer's foot and the paper's sides' start moving together by one generated length (today 4 px, twice in
  `siteWash.css` section 6). THE CATCH: the search row (`DossierSearchBar.jsx`) is opaque from the bar's foot and its box
  stands 4 to 5 px under it, so all of a band below the foot is hidden unless the row's ground is let through; and above
  the foot the room under the lowest control is 9 px. A band of 34 centred at the foot shows about 22 px of it.

### UNIT C2: THE DARK'S FOOT AND ITS TWO ENDS WANDER (the chair's order of 16:12 UTC; 16:15 to 16:45 UTC)

THE ORDER, in short: fault (2) as first worded (a longer straight blend) WITHDRAWN; none of (A), (B), (C) built; by the
owner's word "a bit more organic blend between them. like the borders": the dark turns to the paper along a WANDERING
edge at its foot and its two ends; (a) one more pass of the same filter's recipe fed by a noise of its own (the footer
strip's frequencies and octaves, its own seed, stitched to the middle slice); (b) the band from 9 px over the bar's foot
to 23 px under it, the same px on every bar, each figure one named value; (c) 10 px more room under the bar on both faces;
(d) the layer over what follows (the search row's ground, the box's), no pointer, and no pixel of the band over 2 in 100
of dark on a word or a control; (e) the ends wander in 32 px bands inside the corner slices and stay inside fault (1)'s
guarantee; (f) head and phone unchanged; (g) the old straight foot's case replaced and signed; (h) the desk line's bytes.
C3 (the joint where the lifted box meets the bar) NOT YET MINE: it waits on DRAFT ACTIONS' S2.
THE CURE:
- `scripts/generate-wash-outlines.mjs`: `SETTINGS.dossier.darkFoot = { above: 9, below: 23, ends: 32, room: 10, noise:
  'strip', seed: 'dossier:dark-foot' }` (each figure one named value). At the desk the dark's image is a shape full over
  the dark and falling to nothing across the foot's band (rows `t - above` to `t + below`, `t` the bar's foot's row) and
  across each end's band (`ends` px out from the card's edge), taken through the SAME recipe (the outline's slope, amp
  and ease) with a noise of its own (the strip's `fx`, `fy`, `oct`; seed FNV-1a of 'dossier:dark-foot'; stitched to
  the middle slice across), and the dark lies under it AND under fault (1)'s side turn (multiplied, so the dark is never
  wider than fault (1) left it). The dark is one tone (no straight blend). The image ENDS at the band's foot (147 rows; the
  drawing keeps the outline's whole height in a nested viewport) and is drawn with its own slice: the top slice stretched
  over the bar, the foot's band (32 rows) its own bottom slice at its own px. The paper's sides begin `below` rows lower
  (slice top 124 to 147) and its image is as many rows taller (849 to 872), THE NOISE'S TILE WHERE IT WAS (row 124), so
  the repeated side slice is still one whole period and the bar's head is not moved. New generated values:
  `--wash-dark-slice`, `--wash-dark-below`, `--wash-dark-room`; the phone's are its old ones (its slice the paper's, 4 px,
  no room). THE PHONE'S TWO IMAGES BYTE-EQUAL; THE EIGHT OTHER OUTLINES BYTE-EQUAL; `--check` OK, nine.
- `src/styles/siteWash.css` section 6 (THE FILE THAT TOOK THE ROOM): `[data-dark-bar] { margin-bottom:
  var(--wash-dark-room, 0px) }` (desk 10, phone 0); the layer `inset ... calc(0px - var(--wash-dark-below, 4px))` and its
  border image on `--wash-dark-slice`; the card's paper sides from `calc(var(--sheet-dark-h, calc(0px -
  var(--wash-dark-room))) + var(--wash-dark-below))` (on a made draft the room lies between the bar and the card); the
  saved bar `z-index: 3` at the desk only (over the box's ground; at 390 it moved the saved head's pixels by up to 4
  levels, so it stands under `min-width: 601px`). The layer already lay over the search row (a positioned bar paints over
  it) and takes no pointer, as before. No component, no word, no control and no height of the bar moved.
COST (h): the desk's dark line 6,863 to 10,084 bytes (+3,221: the nested viewport, three gradients, a mask, a filter);
the desk's paper line the same length; `wash-dossier.css` 31,833 to 35,234 bytes, gzip 2,282 to 2,495. No ceiling read
moves by it that a case of mine runs; the first paint is the joiner's to read.
RED FIRST: `e2e/dossier-sheet-head.spec.js` (d) REPLACED at the desk (signed below): (d1) across the bar the dark's half
line in the foot's band wanders 6 px at the least, each column full dark over the band and clear under it; (d2) THE RULE
THAT REPLACES "never under a word or a control": no pixel over 2 in 100 of dark (and under the full dark) on the bar's
words and controls, none over 2 in 100 on the search line's words as inked (the page shot with its placeholder and
without). RED ON THE LANE'S TIP (the three built files put back to `d4eda6fb`, the case with the two figures written in
for that run alone): 6 of 6 desk, (d1) "the foot's half line wanders"; the phones green. GREEN on the cure 9 of 9. THE
PLANT (the foot's pass struck from the image): 3 of 3 red at 1,440; out, sha256 equal. Every file put back each time, its
sha256 shown equal.
BY NAME on the cure: the six unit files, 143 green, 2 skipped as written (`washOutlines` re-aimed, signed below).
Browser (the run before the box's last move): 47 of 50, the three reds: `dossier-ground` made at 1,440 (its fourth height
read paper 10 px under the bar's foot, where the foot's band now lies: REPLACED, signed below), `dossier-ground` saved
city (THE SEAM: the paper's side slice had moved 23 rows down and was no longer a whole period: CURED by the image's
growth above, the case unchanged and green), `footer-strip-fade` saved at 390 (late in the long run, as at fault (1);
green alone). Both files alone after the cure: 17 of 17.
THE PHONE, PROVED UNCHANGED BY PICTURE at 390 by 844 (three times the density), a made draft and a saved page, pale and
dark paintings, against the lane's tip: every pixel equal (after the `z-index` was put under the desk's width).
THE BOX (d): on a saved page at 1,440 the box lifted under the bar's foot (a scratch style, never committed): where the
dark's end meets it the read is 105 with the layer, 245 (the box's paper) without it: the layer lies over the box.
LOOKED AT, twice the density, 1,440: a made draft and a saved page, pale and dark: the dark's foot wanders into the room
and dissolves into the paper above the search box; its two ends wander inside the corners, inside the paper's cloud; no
straight line at the foot; the words of the bar and of the search line clear of it.

### SIGNED BY THE SEAT (N-96), DOSSIER GROUND 7

- `e2e/dossier-sheet-head.spec.js` (b), REPLACED (the ruling's own order, T-52 point 2 (ab) with the seating message's
  point 5): OLD 'on every row of the bar's middle, 2 px inside the sheet's half-strength line (where the window holds it)
  the sheet's colour is the dark, not the paper' (tone 90 or under), at every width; NEW at the desk's widths 'nothing at
  that line or past it is dark (tone under 200), and 30 px inside it the full dark (60 or under) above the foot's 14 px
  blend'; AT 390 THE OLD READ STANDS UNCHANGED (the phone reads right as it stands). The case's header comment says so.
- Unit C2, `e2e/dossier-sheet-head.spec.js` (d), REPLACED at the desk (the chair's (g)): OLD 'down five columns clear of
  the words, from 3 px under the lowest word to the search line, the colour only lightens and no pixel carries half the
  change' (the straight foot); NEW (d1) the foot's half line wanders 6 px at the least, full dark over the band and clear
  under it, and (d2) no pixel over 2 in 100 of dark on a word or control (the search line's words as inked). AT 390 THE
  OLD (d) STANDS UNCHANGED. (b)'s join line re-aimed: OLD `bB + 4`, NEW `bB + 23` at the desk (where the paper's sides now
  begin; 4 on a phone). (b)'s full-dark read re-aimed (it was this seat's own of fault (1)): OLD 'the full dark 30 px
  inside the half line above the foot's 14 px blend', NEW 'the full dark 2 px inside the card's edge above the foot's
  band' (the ends now wander outward from the card's edge, by the chair's (e)). The band's two figures come from the
  generator's settings.
- Unit C2, `e2e/dossier-ground.spec.js`, its fourth height, re-aimed: OLD ten px under the bar's foot; NEW at the desk ten
  px under the dark's foot's band (`below` + 10), ten under the bar's foot on a phone as before. Its check unchanged.
- Unit C2, `tests/build/washOutlines.test.js`: the stitched case's cut OLD at `top`, NEW at `top + below` at the desk (the
  noise's tile and its height unchanged); the ring's case OLD the paper's slice at `t`, the dark's band `100% ...  0`, the
  dark's image the paper's size; NEW the paper's slice and band at `t + below`, the dark's band `calc(100% - 32px) ... 32px`,
  `--wash-dark-slice` and `--wash-dark-below` named, the dark's image `t + below` rows tall with the paper's noise.
- Unit C2, choices (COMMON point 16 (b)): the outline's own slope, amplitude and ease for the foot's pass (the order named
  the strip's frequencies and octaves, not its amplitude); the ends' bands from the card's edge outward (inside the
  corner slices, inside fault (1)'s guarantee by multiplication); the saved bar's `z-index: 3` at the desk alone.
- A choice (COMMON point 16 (b)): the turn's range [0.72, 0.98] over [0.6, 0.95] (both meet the case; the deeper one is
  nearer the chair's measure by picture). Its cost: on a dark painting a band of the paper's cream shows beside the bar's
  ends, as the paper's own sides show below it.

### THE CLOSE (DOSSIER GROUND 7, about 240,000 of 300,000 by its own estimate, at a clean push, 16:55 UTC)

BUILT, each pushed alone: unit C fault (1) at `4a320d1c2ee7e75f15e7f44fc01a9f24877dcc4f`; unit C2 at
`f7ed68e38b94103361aa293549c4cd555a0a3f13`. SEEN, nothing to build: fault (3) and the box's confirming look (folded by the
chair into C3). WITHDRAWN by the chair: fault (2) as first worded. NOT BUILT, by name: C3 (THE JOINT; not yet ordered,
waits on DRAFT ACTIONS' S2 in the frame's join); DOSSIER GROUND 5's RESUME PLAN point 3 (the walk, the frames, the first
paint, the Founders' Hall, the purchase check's page). Words: none changed. Security folder: no line changed. FOR THE ONE
SIGNING: nothing raised; for the joiner's first-paint read, `wash-dossier.css` 31,833 to 35,234 bytes (gzip 2,282 to
2,495), the desk's dark image +3,221 bytes.

### FOR THE CHAIR (named, not built)

- `e2e/footer-strip-fade.spec.js` saved at 390: red as the 46th of 50 in each of three long serial runs of the ground's
  eight files (on fault (1)'s tree and on C2's), green every time alone (6 of 6): its presence control finds no point of
  the footer under its probes. Not this lane's images (the phone's are byte-equal); named for the joiner's whole run.
- DOSSIER GROUND 6's two items stand (the anchored scrolls' padding; `arrow-header` and `phoneChromeFloor.census` red at
  the base by their own causes).

### RESUME PLAN (DOSSIER GROUND 7; a successor on another account starts here alone)

1. Fetch `lane/dossier-ground-2026-12-14` by name, check out its tip, `npm ci`. Read COMMON-TWENTIETH, the start files
   (SUCCESSOR, then DOSSIER GROUND 5's and 4's by pointer), T-49 points 9, 12, 13, T-50, T-51 point 1 (g), T-52 point 2 (h),
   (y), (ab), (ae) and point 4 (b), and every entry of the twenty-first chair's file naming the ground; then this file.
2. UNIT C2 (THE DARK'S FOOT AND ENDS WANDER) IS BUILT (above), pushed alone at `f7ed68e3`; then C3 (THE JOINT) only when the chair
   orders it, after DRAFT ACTIONS' S2 stands in the frame's join: the bar's layer over the box (already so, (d)), the
   box's top edge left of the bar's end and after the bar has gone, the made draft's card clip, the box's first line on
   the search line's baseline. UNIT C: FAULT (1) IS BUILT (above), pushed alone at `4a320d1c`. FAULT (3) AND THE CONFIRMING LOOK AT THE BOX ARE SEEN
   (above), nothing to build on this lane; FAULT (3) IS HELD by the chair (15:42: the box's spot and the saved bar's height
   move). FAULT (2) IS HELD by the chair (15:56: the owner wants an organic edge, "like the borders"; the chair orders the
   form after he sees its sketch; the foot band's measure above). Earlier, FAULT (2), THE LONGER BLEND, WAS SENT AS A STOP (a measure against
   the ruling's words), NOT BUILT: the search line's row (`DossierSearchBar.jsx`, not this lane's) begins AT the bar's foot
   with an opaque ground (`PARCH_100`) and its input box (opaque `CARD`, a 1 px border) stands 5 px under the foot; the
   bar's lowest control ends 12 px above the foot (made; 13 on a saved page's stepper; a shared page's words 13). Room for
   a blend under no word or control: from 3 px under the lowest control to the foot, 9 px, or to the box's top, 13 px if
   the search row's own ground is let through (a style rule of the ground's under the dossier's wash). "About 30 px, begun
   under the name's second line, ended above the search line's words" runs under the controls' last rows and behind the
   input box's top. BUILD IT ONLY BY THE CHAIR'S WORD, as it rules; the chair's ruling, if it reached the record, is in
   `docs/chair/2026-12-15/twenty-first/CHAIR-HANDOFF-TWENTY-FIRST.md`. HOW, once ruled (a note, not proved): the blend
   leaves the stretched top slice for a fixed foot slice of the dark image (`border-image` slice top/bottom, `fill`, the
   middle rows stretched), so its length in px is the same on every bar; the layer's foot and the paper's sides'
   start move together by one generated length (today 4 px: `inset ... -4px` in `siteWash.css` section 6 and the card's
   `border-image-width: calc(var(--sheet-dark-h, 0px) + 4px) ...`); the phone's image and rules stay as they are.
3. Then DOSSIER GROUND 5's RESUME PLAN point 3 (the walk, the frames, the first paint, the Founders' Hall, the purchase
   check's page).
4. The scratch, never committed: a config outside the tree importing the repository's, `executablePath`
   `/opt/pw-browsers/chromium`, workers 1, the first two web servers with `cwd` the repository, the chromium project alone,
   traces, video and screenshots off, `testDir` from `PW_DIR` (a scratch folder of specs, `node_modules` linked beside
   it; `sharp` by `node_modules/sharp/dist/index.cjs`). A painting is swapped by a style `.page-wash { --page-bg:
   url('/backgrounds/<name>.jpg') !important; }` (pale: `export-dispatch`; dark: `dim-desk`). The box hidden by a click on
   `.lk-dr summary`; the right side by the persisted store `SettlementForge`'s `state.displayPrefs.bookmarksSide`.

## DOSSIER GROUND 6

Brief: the seating message (its point 5: THE BAR'S NEW FORM, the chair's six points, word for word in DOSSIER GROUND 5's
RESUME PLAN point 2 below; built as two units, A then B); `prompts/START-SUCCESSOR.txt` on the record at `e773c8ee`
(sha256 `53f5e94628fb85f07d2beb1b5d60dbaa73c821b33089540d7c3beffaae6647f2`), and through it DOSSIER GROUND 5's start
file and those it points to.

### UNIT 0: THE BASE (09:55 UTC on 2026-12-15)

The lane's tip read by name, `955cb83e064270c2bbebf769178205150ad4f20a`, equal letter for letter to the seating message;
`npm ci` 0. The base figures are DOSSIER GROUND 5's (COMMON point 16 (d)).

### UNIT A: THE BAR NO LONGER STICKS (the chair's point 1 and case (a)), 09:59 to 10:16 UTC

MEASURED: the made draft's bar (`WizardOutputToolbar.jsx`) was `position: sticky; top: HEADER_H; z-index: 40`, and on a
phone hid on scroll (slid up 140 per cent and turned invisible past 96 px); the saved and shared pages' bar (`.lk-db`,
`DossierBar.jsx`) stands in the card's flow and already scrolled with the page.
THE CURE, `WizardOutputToolbar.jsx` alone: `position: 'relative', zIndex: 40` (in flow; the layer kept so its "⋯" menu
opens over the dossier and the header, z 50, wins as the page scrolls under it); the phone's hide on scroll LEAVES with
its state, its effect and its focus hook (it belonged to the pinned state, and an in-flow bar that hid would vanish
while still on screen); `HEADER_H` no longer imported; comments only otherwise. No word, no control, no height moves.
Unit 2's mask stands for the moment, as ruled.
RED FIRST: `e2e/dossier-bar-scrolls.spec.js` (new, case (a)): made, saved and shared at 1,440, 1,920 and 390; at scroll 84
and 300 the bar's top is its rest top less the scroll and it is visible. RED ON THE BASE 3 of 9 (the made draft at each
width; at 390 its top 23.4 where -10.8 was due); GREEN on the cure 9 of 9. THE PLANT (`position: 'sticky', top:
'var(--sf-header-h)'` put back): the made cases 3 of 3 red; out, `WizardOutputToolbar.jsx` sha256
`3f56242ccdaf156c4faeb8638f5789cfad500b876687b419f09208b79776f317` before and after (two long dashes of its comments then
made colons: `536b6f15...2adc`, its unit case green again).
BY NAME on the cure: `wizardOutputToolbar`, `arrowHeader`, `publicChromeFloor.census`, `dossierBookmarks`,
`dossierRailLive`, `wizard.smoke`, `wizardBackOrigin`, `pdfCureRoutes3`: green; `phoneChromeFloor.census` 3 red, THE
BASE'S OWN (run on the base's own worktree: the same 3, the same figures, 1920 walked, one unruled, 35 rows). Browser:
`dossier-bar-scrolls` 9, `dossier-bar-fade` 6, `dossier-bookmarks-box` 9, `dossier-ground`, `frame-floating-panel`,
`frame-ribbon-shut`, `dossier-box-outline`: 41 of 41. `e2e/arrow-header.spec.js`'s replaced case (below) is red on the
base AND on the cure at its own first step, the Create hero's finder (`section[aria-label*="generator"]`, not found),
before anything replaced: THE BASE'S OWN, not this lane's; its replaced part was proved green on a scratch copy (never
committed) that reaches the draft by `ACTIONS.forgeTown`.
LOOKED AT, the made draft's head at 1,440 by 900: at rest the bar stands above the paper with unit 2's own dark cloud,
plainly a box apart from the paper below it (unit B's matter); at scroll 300 the bar is gone with the page and the
header stands alone.
THE BOX: `organic/DossierRail.jsx` pins the bookmarks' box under the foot of a sticky or fixed bar, else at
`--lk-sl-dock`; on a made draft it now finds no pinned bar and pins at `--lk-sl-dock`, as on a saved page. No line of
`DossierRail.jsx` changed; the box's place is DRAFT ACTIONS 4's.

### UNIT B: ONE SHEET, ONE OUTLINE (the chair's points 2 to 5), 10:20 to 11:00 UTC

MEASURED (1,440 and 390): the saved and shared bar stands inside the card's top, one pixel in; the made draft's bar stands
ABOVE the card at the card's exact width (the card's top its foot). The card draws the paper as its border image, reaching
no higher than the card (a 12 px head softening in its corners). Under every bar the search line starts 4 to 5 px below
the bar's foot, and the bar's words end 12 to 13 px above it: the blend has about 14 px to live in.
THE FORM. ONE OUTLINE, TWO IMAGES OF IT. The generator's `dossier` row grows a TOP SLICE (`top: 90` rows under its head
band) and writes, from the same outline and the same noise, the paper's image with that slice CLEAR (`--wash-paper`) and
the dark's image that is that slice ALONE (`--wash-dark`: the bar's dark, `ink-900`, turning to the paper's tone across
its last `blend: 10` rows). Each bar draws `--wash-dark` as its layer (`[data-dark-bar]::before`, `src/styles/siteWash.css`
section 6) over the card's width, from the bar's top to 4 px under its foot, the top slice stretched to that height, its
head band dissolving above the bar's top and its ends dissolving by the paper's own side bands; the card's paper begins
its sides exactly there (`border-image-width: calc(var(--sheet-dark-h, 0px) + 4px) var(--wash-paper-sides)`), so the
paper's first side row is the dark's next row of one noise: one curve, NO PAPER UNDER THE DARK (no pale rim), no line from
dark to paper. `--sheet-dark-h` (the bar's foot under the card's top, where the bar stands inside the card) is handed by
`OutputContainer.jsx`, a ref callback with its own cleanup on the card (the bar's own module may hold no hook:
`dossierBarLive`'s guard, not touched). The card's clip margin is the dark's farthest reach, `--wash-dark-clip` (this
browser takes no calc there: measured, every calc or max computes to 0).
UNIT 2 LEFT: the generator's `dossier-bar` row and every `--wash-bar*` variable; its layer's mask; its clip on
`--wash-bar-dt`; `e2e/dossier-bar-fade.spec.js`. KEPT, so no line of the two shared bar files moves: `--dark-bar-paint`
and `--dark-bar-shadow` (each bar lays its own ground aside on a settlement's page); `--dark-bar-ground` stays declared
in `WizardOutputToolbar.jsx` and `dossierBar.css` and is no longer read here (FOR THE JOINER: dead on this lane; DRAFT
ACTIONS 4's files).
THE DOSSIER'S OUTLINE GROWS (point 2: old beside new): head band 12 -> 34 (phone 10 -> 27); the image 795 x 737 -> 795 x
849 (phone 366 x 709 -> 366 x 816); its slice's top 12 -> 124 (phone 10 -> 117); the noise tile's top row 12 -> 124. The
sides (92/100), the foot (129), the frequency and the seed unchanged. The eight other outlines byte-equal (only
`wash-dossier.css` moved; `--check` OK, nine). The made draft's bar takes the flat dark (`ink-900`, the gradient's own
dark end) on a settlement's page: point 3, "the sheet's own ground turned dark".
RED FIRST: `e2e/dossier-sheet-head.spec.js` (new; it REPLACES `e2e/dossier-bar-fade.spec.js`): made, saved and shared at
1,440, 1,920 and 390, the sheet read alone on white and on black: (b) along each side the half-strength line moves at
the bar's foot no more than its own noise plus a pixel, and on the bar's rows the sheet's edge is dark; (c) the head's
dissolve 8 px at the least (median) wandering 6 px at the least (4 on a phone), each end in the window 8 px at the least on
every row; (d) down five columns clear of the words, words + 3 to the search line, the colour only lightens and no pixel
carries half the change; (e) full dark 3 px round every word and control. RED ON TODAY'S TREE (`f1cbf44d`, its own
worktree) 7 of 9 (the made draft at each width: the step at the foot; saved and shared at 1,440 and 1,920: the sheet's
edge pale beside the bar); the two phones green there (the sheet's flat sides reach past the window). GREEN on the cure 9
of 9. THE PLANT (`--wash-dark` struck from the layer): 3 of 3 red at 1,440; out, `src/styles/siteWash.css` sha256
`b0f49d40586ba9fb44e74ac4edc378339a93907af56d232c45f87fdbf1e2d29c` before and after.
BY NAME on the cure: `washOutlines` 40, `siteGrammarSheet`, `dossierBarLive`, `viewGrounds`, `washWrapper`,
`wizardOutputToolbar`: 91 green, 2 skipped as written. Browser: `dossier-sheet-head` 9, `dossier-bar-scrolls` 9,
`dossier-ground`, `dossier-box-outline`, `dossier-bookmarks-box`, `frame-ribbon-shut`, `frame-floating-panel`,
`footer-strip-fade`: 50 of 50. The five cases that mount `OutputContainer.jsx` by name: 23 green, 1 red,
`governmentNameTwinPage127` (dp-city-134, four Rumors lines), THE BASE'S OWN (red alike on today's tree's worktree).
LOOKED AT, twice the density, the made draft's head at 1,440 by 900 at rest and a saved page's: the bar reads as the
sheet's dark head, its top dissolving into the picture and its ends dissolving at the paper's own reach; no notch; at its
foot dark turns to paper above the search line in about 10 px with no hairline. FOR THE CHAIR'S LOOK: on a light painting
the cream band below the dark's end is faint against the picture, so the dark's end reads farther out than the paper's,
though the outline is one (the pixel read); and on a phone the sheet's head wanders less (about one period of the
outline's noise across 366 px). The box (saved page at 1,440) stands lower down its side and meets no bar there.

### SIGNED BY THE SEAT (N-96), DOSSIER GROUND 6

- `tests/ui/wizardOutputToolbar.test.jsx`, cases asserting the pinned bar REPLACED (the chair's point 5): OLD 'sticks
  flush below the painted header (its own length) under a lower z-index', 'mobile pins BELOW the slim app header so the
  two stack (not under it)', 'mobile hide-on-scroll also hides the bar once its slide ends (the painted header is
  see-through)'; NEW 'the head of the sheet, in flow: it neither sticks nor floats, under a lower z-index' (desk and
  phone; z under 50 and over 35 kept) and 'a phone never hides or slides the bar on scroll (no pinned state)'. In 'caps
  its OWN width ...' the same-node check `position` `sticky` re-aimed to `zIndex` `40`. The unused `HEADER_H` import
  dropped.
- `tests/components/arrowHeader.test.jsx`, the hang layer's source read of the toolbar's layer: OLD `/position: 'sticky',
  top: HEADER_H, zIndex: (\d+)/`, NEW `/position: 'relative', zIndex: (\d+)/`; the comparison (35 under it) unchanged.
- `e2e/arrow-header.spec.js`, REPLACED: OLD 'on a pinned dossier toolbar the Back button is painted over the feather'
  (scrolled 600, read the toolbar pinned flush under the band); NEW 'on a dossier toolbar scrolling under the band the
  Back button is painted over the feather' (scrolled until Back's middle is 6 px under the band; the pinned line gone).
- `e2e/dossier-bookmarks-box.spec.js`, the made-draft case's finder of Create's bar: OLD Back's nearest sticky
  ancestor; NEW Back's ancestor whose parent holds the card. Every check and tolerance unchanged.
- `tests/components/publicChromeFloor.census.test.js`, the toolbar row's wording: OLD "the post-generate title strip
  pinned above the dossier", NEW "the post-generate title strip at the dossier's head"; its counts unchanged.
- A choice (COMMON point 16 (b)): the bar keeps `zIndex: 40` with `position: relative` (the cheaper of two readings:
  without a layer its menu would open under the card).
- Unit B, REPLACED (point 5): `e2e/dossier-bar-fade.spec.js` (six cases asserting the bar's own mask: its ends inside the
  paper's band, its own head, its own foot melt, full dark round its words), NEW `e2e/dossier-sheet-head.spec.js` (nine
  cases, (b) to (e) above; (e) carried over).
- Unit B, `tests/build/washOutlines.test.js`, the dossier's geometry re-aimed to the grown outline: the noise tile's top
  row and the slices' top OLD `p.dt`, NEW `p.dt + SETTINGS.dossier.top`; the cut OLD the core from row 0, NEW the top slice
  and the core; the ring's case OLD 'the ring takes the head band from the corners ...', NEW 'the ring takes the top slice
  ... the dark takes the same slice, its head band as its reach' (adds the dark image's size, noise and cut). No tolerance
  moved.
- Unit B, choices (COMMON point 16 (b)): the top slice 90 rows and the blend 10 (the stretch to a bar of 64 to 129 px
  keeps the blend clear of the words: 8 to 14 px); a phone's head wander held at 4 px, not 6 (measured 5 at 390).

### THE CLOSE (DOSSIER GROUND 6, about 280,000 of 300,000 by its own estimate, at the chair's word of 11:10 UTC)

BUILT: unit A (`f1cbf44d`), unit B (`f483f57e`, signed by the chair). NOT BUILT, by name: unit C (RESUME PLAN point 2),
then DOSSIER GROUND 5's RESUME PLAN point 3. Words: none changed. Security folder: no line changed. FOR THE ONE
SIGNING: nothing (no ceiling, golden or stored figure moved).

### FOR THE CHAIR (named, not built)

- `GenerateWizard.jsx` still pads the document's anchored scrolls by the header plus the toolbar's height plus 22 px
  (`scroll-padding-top`, pinned by `wizardOutputToolbar`'s occlusion guard): with the bar in flow a jump to a section on
  a made draft lands with about 86 px more air than it needs. Not this unit's; an optional follow-up.
- `e2e/arrow-header.spec.js` and `phoneChromeFloor.census` are red at the base by their own causes (above).

### RESUME PLAN (DOSSIER GROUND 6; a successor on another account starts here alone)

1. Fetch `lane/dossier-ground-2026-12-14` by name, check out its tip, `npm ci`. Read COMMON-TWENTIETH, the start files
   (SUCCESSOR, then DOSSIER GROUND 5's and 4's by pointer), T-49 points 9, 12, 13, T-50 and every chair entry newer
   naming the ground; then this file, with DOSSIER GROUND 5's RESUME PLAN point 2 (the chair's six points, word for
   word) below.
2. UNITS A AND B ARE BUILT (above), each pushed. UNIT B at `f483f57e` is READ, SIGNED by the chair and named to FIFTH
   JOIN C 1 (its message of 11:10 UTC). The chair looked on its joined preview at 1,440 x 900, 1,920 x 1,080 and 390 x
   844, a made draft at rest: THE PHONE READS RIGHT AS IT STANDS.
   UNIT C, THE SUCCESSOR'S FIRST UNIT, the chair's ruling word for word in substance. No word, control or height moves;
   the veil stays; red first:
   (1) THE DARK HEAD READS WIDER THAN THE PAPER UNDER IT, by about 40 px on each side at 1,440 and about 30 at 1,920: on
   a pale painting the paper's outer cloud is all but unseen and the dark's is not, so the head reads as a lid laid on the
   sheet and not as the sheet's own top. RULED: as seen, THE DARK IS NOWHERE WIDER THAN THE PAPER BENEATH IT: the dark's
   ends dissolve INSIDE the line where the paper's own side reads as paper (its half-strength line), at every width,
   proved on a pale painting and on a dark one. (A note from this seat, not proved: the dark image's side columns are
   today the paper's own outline; a dark-only side profile pulled inward, e.g. its own ease or a narrower band in the top
   slice's corners, keeps the noise's rows continuous at the join while ending the dark inside the paper's half line;
   `e2e/dossier-sheet-head.spec.js` (b)'s "the sheet's edge is dark" read must then be REPLACED by one asserting no dark
   past the paper's half-strength line, signed old beside new.)
   (2) FROM DARK TO PAPER the turn takes about 10 px: soft, and still findable. RULED: A LONGER BLEND, begun under the
   name's second line and ended above the search line's words, about THREE TIMES today's (about 30 px), never under a
   word or a control; no wide muddy brown: judged by picture at 1,440 and 1,920. (The blend is the generator's `blend`
   rows of the dark image's top slice, stretched to the bar's height; `top` may need to grow with it. The paper's sides
   begin at the bar's foot plus 4 px: a blend that runs past the bar's foot means the paper's top width and the dark's
   layer foot in `siteWash.css` section 6 move together, so the two still meet row for row.)
   (3) THE DARK'S LEFT END HANGS OVER THE PAINTING ABOVE THE BOX (the box begins some 200 px lower). With (1) cured it
   should be gone; THE CORNER WHERE THE DARK, THE PAPER AND THE BOX MEET SHOWS NO STEP: confirm by picture with the box
   open and hidden, left and right.
   Then the close line. Also still open from DOSSIER GROUND 5's late STATE: confirm on the joined page that no straight
   edge of any layer of the box shows.
3. Then DOSSIER GROUND 5's RESUME PLAN point 3 (the walk, the frames, the first paint, the Founders' Hall, the purchase
   check's page).
4. The scratch, never committed: a config outside the tree importing the repository's, `executablePath`
   `/opt/pw-browsers/chromium`, workers 1, the first two web servers with `cwd` the repository, the chromium project
   alone, traces, video and screenshots off; `PW_DIR` for scratch specs (with `node_modules` linked beside them).

## DOSSIER GROUND 5

Brief: `docs/chair/2026-12-14/twentieth/prompts/START-DOSSIER-GROUND-5.txt` on the chair's record at `53523cc8` (sha256
`fb7ebaa48f9331dceb5a0307e4bbf24933256a59519fa6a08b33f4fbaf740d6a`), by pointer to DOSSIER GROUND 4's start file and
those before it; T-46 point 3, T-49 points 9, 12 and 13; the seating message (the bars first, then the box's far side and
foot; the paper's ramp stands as built, so unit 4 is not opened).

### UNIT 1: THE BASE (08:40 UTC on 2026-12-15)

The lane's tip read by name, `1f09049d98e5ec855934db4eeebee7218cd6f7de`, equal letter for letter to the seating message;
the checkout deepened; `npm ci` 0. The base figures are DOSSIER GROUND 4's (COMMON point 16 (d)); the generator's
`--check` OK, nine outlines.

### UNIT 2: THE DARK BARS' FADE (T-49 point 9 (a))

MEASURED FIRST (1,440, painted pixels): the made draft's bar (`WizardOutputToolbar.jsx`) 1200 by 64, sticky under the
header, ABOVE the card (its foot the card's top), a gradient and a cast shadow 0 2 8 at .25, its controls 16 px in from
each end and 12 from its foot; the saved page's (`.lk-db`) 990 by 110 inside the card's top, flat, no shadow, its words
20 px in and 13 from its foot. THE PAPER'S HALF-STRENGTH LINE (the card's own image read alone on black, every row of its
side slices): 33 to 67 px past the box on the left, 34 to 79 on the right.
THE FORM. Each bar lays its own ground aside on a settlement's page (`--dark-bar-paint: transparent`, `--dark-bar-shadow:
none`, read by the bar with its own ground and shadow as the fallback, so elsewhere and in print it is as it was) and
its ground (`--dark-bar-ground`, the bar's own: the toolbar's gradient, `.lk-db`'s flat tone) is drawn behind it as one
layer (`[data-dark-bar]::before`, `src/styles/siteWash.css` section 6) past its box, through a generated mask: the
generator's new row `dossier-bar` (`of: 'dossier'`, so written into `wash-dossier.css` as `--wash-bar` with
`--wash-bar-dl/-dr/-dt/-fo`; the eight other outlines and the dossier's paper and box byte-equal). ITS ENDS: a band of 28
px wholly past the box, full dark at the box's edge, gone 28 px out, short of the paper's half-strength line (33 at its
innermost). ITS HEAD: a band of 34 px upward, its dissolve measured about 20 to 28 deep, its half-strength line wandering
(at least 10 px at 390). ITS FOOT: 14 px, 8 inside the padding and 6 out; the cast shadow gone. The bar becomes a group of
its own (`isolation: isolate`; `.lk-db` takes `position: relative`, no offset), so the layer lies over the card's paper and
under the bar's words. THE CARD'S CLIP: where it holds the bar it takes `overflow-clip-margin` of the head's band; where
the box stands (80rem and up, the card clipping its height alone, `organic/dossierRail.css`) a clip on one axis takes no
margin in this browser, so there, while the card holds the bar, its height is not clipped (`overflow-y: visible`): A STEP
PAST THE SIGNED `overflow-clip-margin`, named to the chair.
NO WORD, NO CONTROL, NO HEIGHT, NO PLACE MOVES; the toolbar's sticky top, z-index and its phone hide are unchanged
(`tests/ui/wizardOutputToolbar.test.jsx` green).
RED FIRST: `e2e/dossier-bar-fade.spec.js`, six cases (both bars at 1,440, 1,920 and 390, at rest; the paper alone on black
and the bar alone on white): (a) no dark past the paper's half-strength line from 40 px above the head to 10 under the
foot; (b) each end's half-strength line past the box's edge and no hard edge (nine tenths to a tenth in 8 px at the least);
(c) the head's dissolve 18 to 36 px deep (median), its half-strength line wandering 10 px at the least with two turns; (d)
the box's last row melting, nothing 8 px under it; (e) full dark 3 px round every word and control. RED ON THE BASE 6 of
6 (hard ends, the head 4 px and ruled, no melt, the toolbar's shadow 6 px under it). GREEN on the cure 6 of 6. THE PLANT
(the mask struck from the layer): 6 of 6 red; out, `src/styles/siteWash.css` sha256
`b79be2495a91d9b6d8a8387c28766d6233823cea5486be3c527a4e9019d7deda` before and after.
BY NAME on the cure: `washOutlines`, `siteGrammarSheet`, `viewGrounds`, `washWrapper`, `wizardOutputToolbar`,
`dossierBarLive`, `dossierBookmarks`, `dossierFrameSwitch`, `deepCraftKillList`: 154 green, 2 skipped as written, 2 red:
`deepCraftKillList` borderRadius and boxShadow, THE BASE'S OWN (DOSSIER GROUND 2 named them; the lines they count equal
at the base and the cure, boxShadow 60, borderRadius 102, rgba 156).
THE FRAME'S AND THE BOX'S BROWSER CASES on the cure (`dossier-ground` 11, `dossier-box-outline` 2, `dossier-bookmarks-box`
9, `dossier-bookmarks` 3, `frame-ribbon-shut` 2, `frame-floating-panel` 2): 29 of 29 after the one re-aim signed below
(27 of 29 before it). The box and the ribbon hold their place under the header as before (the owner's word of today; no
case of this unit moves them).
SEEN, FOR THE CHAIR'S LOOK: on a made draft at rest the bar stands above the card, so no paper lies beside its ends there
(the paper's sides begin at the card's top): the ends dissolve 28 px into the picture. Drawing paper up beside the bar
is a form of the frame, not built.

Pushed at `269aae9f2323b81122bf3ec14f5187af9d706a7b` and named to the chair (asking nothing).

### UNIT 3: THE BOX'S FAR SIDE AND FOOT READ STRAIGHT (T-49 point 9 (e), point 13 (c))

MEASURED FIRST: the box's own case's figures (the half-covered line's range, turns and straight stretches) and two more
of this seat's (the nine-tenths line; the half line averaged over 33 px) are alike on the box as built and on a finer
noise tried: no geometry of the outline reads straight. LOOKED AT on the page at 1,440, scale 2: a faint STRAIGHT LINE
DOWN THE FAR SIDE AT THE BOX'S OWN EDGE AND ONE ACROSS ITS FOOT, and a faint rectangle out to the band's end. THE CAUSE:
DOSSIER GROUND 4's ease maps the clamp's range at the row's own slope, `0.5 - slope / 2` to `0.5 + slope / 2`; at the
box's slope of 1.7 that range runs past 0 and 1, so the box's table ran 0.0625 to 0.9375: paper at 6 in the hundred out
to the band's outer end (the rectangle) and at 94 at the box's edge, against the box's own full paper (the step).
THE CURE, `scripts/generate-wash-outlines.mjs` `ease()` alone: the table maps only the part of that range inside 0 to 1.
At a slope of 1 or less nothing changes, so every other row's table, the eight other outlines, the dossier's paper and the
bars' mask are byte-equal (the terms and privacy pins hold); `wash-dossier.css` moves in the box's two image lines alone
(`ff215e91...77ed` -> `40505ac2...fdb7`). THE BOX KEEPS ITS OWN OUTLINE (its own slope, amplitude, frequency, octaves and
bands, as T-49 point 9 (e) rules) and takes the ease whole. A finer, softer noise was tried (slope 1, frequency 0.02, two
octaves) and is not built: the ruling keeps the box's own outline, and the straight lines were the table's.
RED FIRST: `tests/build/washOutlines.test.js`, a new case per page's file ("every image it carries reaches exactly nothing
and exactly full", the rows written into it by `of` included): red on the base for `wash-dossier.css` (the box's two
images, `[0.0625, 0.9375]`), green on the cure, the file 40 of 40. THE PLANT (the old ease put back): that case red; out,
sha256 equal: the generator `a6c15aad928e81ff315f7f668a5cedbba015d27675f5c290a75de65cb351d08f`, `wash-dossier.css`
`40505ac213dc70fd158939b15661ea99d8227674caa2159a2df28a3648fecdb7`. The box's own case
(`e2e/dossier-box-outline.spec.js`) neither weakened nor re-aimed. ON THE CURE: `dossier-box-outline` 2, `dossier-bookmarks-box`
9 and `dossier-ground` 11, 22 of 22. LOOKED AT, old beside new at 1,440: the line down the far side and the line across
the foot are gone; the edge is the box's own torn edge, dissolving.

Pushed at `c7a22a912c39c831bbf8e98d1475d06876e31542` and named to the chair (asking nothing).

### UNIT 5 (THE START FILE'S): THE FOOTER'S STRIP, APART AND LAST (T-46 point 3 (f); DOSSIER GROUND 4's ruling point 4)

MEASURED: the strip (`src/App.jsx`, `<footer>`, a direct child of the washed wrapper) is a gradient with a 1 px line at
.25 across its head, sticky at the window's foot at the desk, in flow on a phone; on every washed page its head was the
one long straight line across the picture.
THE FORM: the generator's new row `strip` (`every: true`, so written into EVERY page's file as `--wash-strip` and
`--wash-strip-dt`: two lines added to each of the nine files, nothing else of them moved), the bars' own noise and a head
band of 34, no ends and no foot. The strip carries its ground as `--dark-strip-ground` (App.jsx: one property added, its
background and line as they were) and `src/styles/siteWash.css` draws it upward past the strip through that mask
(`.page-wash > footer::before`), reaching 1 px down over the line across its head, which the full dark covers (the
line's inline value is pinned by `tests/components/pinnedFooter.test.jsx`, so it is covered and not struck). Links on
the full dark; no place, height, link or word moves; print draws none of it.
RED FIRST: `e2e/footer-strip-fade.spec.js`, six cases (`/terms` and a saved settlement, 1,440, 1,920, 390, at the
page's foot, the strip alone on white, after the page's own outline has loaded): (a) the head's dissolve 18 to 36 px deep
and its half line wandering 10 px at the least with two turns; (b) full dark 3 px round every link. RED ON THE BASE 6 of 6
(the head 0 px deep, ruled); GREEN on the cure 6 of 6; THE PLANT (the mask struck) 6 of 6 red; out, `siteWash.css`
sha256 `53deea68291c99c24e1d03aea343f98a8afa7e2a914b4abcd485cb15a318b4e2` before and after (the form then moved once
more, to cover the line rather than strike it, and the case was green again 6 of 6).
BY NAME: `washOutlines` (every image of every file reaches 0 and 1, the strip's included), `pinnedFooter`,
`siteGrammarSheet`, `washWrapper`, `landingFooterMigration`, `navFlowArrows`: green but as follows. `e2e/pinned-footer.spec.js`
26 of 27: the one red ("the generation reveal covers the in-flow phone footer ...") IS RED AT THE TIP WITHOUT THIS UNIT
(the tip's `App.jsx` and `siteWash.css` put back for one run, then the cure's restored, sha256 equal): not this lane's.
LOOKED AT on a saved page's foot at 1,440: the straight line is gone; the strip's head dissolves upward unevenly.

### SIGNED BY THE SEAT (N-96), DOSSIER GROUND 5

- A choice between two honest readings (COMMON point 16 (b)): the bar's mask keeps the one profile's slope (0.7) and ease
  and takes a gentler, finer noise (amplitude 0.6, frequency 0.014) and a head band of 34 (the dissolve about 28 deep), by
  trial: at amplitude 0.9 and 0.45 the ends and foot read torn or the head did not wander 10 px at 390.
- The foot's 14 px split 8 inside and 6 out (the trials' 10 and 4 put the melt under the toolbar's Back at 390).
- `e2e/dossier-ground.spec.js`, the one-paper case's finder of the fourth height: old "the end of the first painted run of
  dark", new "the bar's own box's foot, where that run is found" (the bar's dark now melts across its foot and ended 2 px
  early, which put the read inside the paper's 12 px head corner: 2 red, made at 1,440 and 390). The height read (ten
  pixels under the bar's foot) and every pixel and tolerance unchanged.

### THE CLOSE (DOSSIER GROUND 5, at its line, about 285,000 of 300,000 by its own estimate)

BUILT: unit 1 (the base), unit 2 (the dark bars' fade, ITS FORM SINCE REPLACED by the chair's message, RESUME PLAN point
2), unit 3 (the box's straight lines), the footer's strip. Unit 4 (the
paper's ramp) not opened, by the seating message (the ramp stands as built). Words: none changed. Security folder: no
line changed. NOT BUILT, by name: the rest of DOSSIER GROUND 4's resume plan (the walk, the frames, the first paint, the
Founders' Hall, the purchase check's page), in the RESUME PLAN below. FOR THE ONE SIGNING: nothing (no pin, figure or
ceiling moved by this seat). FOR THE CHAIR'S LOOK: the three named in unit 2 (the height's clip opened where the box
stands; the bars' own gentler noise; a made draft's bar at rest beside no paper).

### RESUME PLAN (DOSSIER GROUND 5; a successor on another account starts here alone)

1. Fetch `lane/dossier-ground-2026-12-14` by name, check out its tip, `npm ci`. Read COMMON-TWENTIETH, the start files
   (5, then 4 by pointer), T-46 point 3, T-49 points 9, 12, 13 and every chair entry newer naming the ground; then this file.
2. FIRST, BEFORE ANYTHING BELOW: THE CHAIR'S MESSAGE TO DOSSIER GROUND 5 (received after the footer's push at
   `3b41b577`, about 09:50 UTC), NOT BEGUN BY THIS SEAT, at its line. IT REPLACES unit 2's own mask as the bars' form
   (the bar's own layer, its generated row `dossier-bar` and `--wash-bar`, its sticky toolbar's fade) and the chair's
   points A and B of its earlier messages (queued at 09:22, 09:28 and 09:41 UTC; they reached this seat only after its
   close, its turn not having ended between pushes). Point C (the footer's strip) stands as it was and is built. Of
   those messages one point is not of the bar and stands: the chair's look at `269aae9f` saw INSIDE THE BOX'S CLOUD A
   LIGHTER RECTANGLE WITH STRAIGHT EDGES (at 1,440 about x 32, and the box's top and foot). That is the cause unit 3
   cured (the box's table at 6 and 94 in the hundred: a faint rectangle and a step at the box's edge), pushed after that
   look: the successor confirms on the joined page that no straight edge of any layer of the box shows. The owner's words, verbatim: (1)
   "Wait I was wrong about this one: And the black bar should also stay in its relative position as well on the page.
   Instead, the black bar should no longer be floating and sticking on the page. That was the disconnect." (2) "The black
   back and the paper should be considered one and the same as in the continuous transition even with the fade should be
   continuous. Take this example, you can somewhat make out that the black bar has its own fade or box that was separate
   from the paper, rather consider it all the same paper (fade included) where the black bar is simply turned black
   continuous and seamless." THE CHAIR'S POINTS 1 TO 6, word for word:
   1. THE BAR NO LONGER STICKS OR FLOATS. It is the head of the sheet and scrolls away with the page: on a made draft, a
   saved page and a shared page, at every width. There is no pinned state. (The header stays as it is. The box and its
   ribbon keep one spot on the screen; DRAFT ACTIONS 4 builds that.)
   2. ONE SHEET, ONE OUTLINE. THE BAR HAS NO OUTLINE, NO MASK AND NO FADE OF ITS OWN. The sheet's own outline (the paper's
   cloud) runs up both sides and over the top of the bar: the bar lies INSIDE the sheet's one mask. Where the paper would
   dissolve into the picture, the dark dissolves by that same edge, at the same depth and with the same wander. Along the
   sides the eye must not be able to find where the bar's shape ends and the paper's begins: one silhouette, no notch, no
   step, the ends in line with the paper's sides. The bar's own generated mask (the row you added, and its variable)
   LEAVES. The other outlines keep their bytes; where the dossier's own outline must grow to take the bar in, say so with
   the old and new figures.
   3. THE TOP BAND OF THAT ONE SHEET IS DARK. The bar's ground is the sheet's own ground turned dark over the bar's
   height. FROM DARK TO PAPER THERE IS NO LINE: one continuous blend at the bar's foot (no hairline, no shadow, no step).
   Its length is yours to find by eye at twice the density: long enough that no line can be found, short enough that it
   is not a wide muddy brown. It must not run under the name, the controls or the search line: each keeps its measured
   contrast.
   4. THE BOX keeps its own outline (T-49 point 9 (e)) and joins the PAPER below the bar as today. Nothing of the box
   changes here except what the one outline forces at the corner where bar, paper and box meet: no notch and no step
   there.
   5. TESTS, red first on today's tree; a case that asserts the pinned bar or the bar's own mask is REPLACED by one that
   asserts the new form, each named old beside new in STATE and signed by you (N-96); none skipped: (a) the bar moves
   with the page (its top at scroll 84 and at 300 is its rest top less the scroll); (b) along each side of the sheet,
   from the bar's top to 200 px below its foot, the outline is one curve (no step at the bar's foot line beyond the
   outline's own noise); (c) no straight edge on any side of the dark; (d) at the foot the colour runs one way with no
   step.
   6. No word, no control and no height of the bar moves. The veil stays. No ceiling raised.
   NOTES FROM THIS SEAT FOR IT (not built, not proved): what unit 2 added and must leave or change is listed in its
   section above (the `dossier-bar` row and `--wash-bar*` in the generator and `wash-dossier.css`; the
   `[data-dark-bar]` rules in `siteWash.css` section 6, the card's clip opened for the head; `--dark-bar-paint`,
   `--dark-bar-shadow`, `--dark-bar-ground` in `WizardOutputToolbar.jsx` and `dossierBar.css`); its case
   `e2e/dossier-bar-fade.spec.js` asserts the bar's own mask and is the one to replace (point 5). The made draft's bar
   stands ABOVE the card (its foot the card's top), the saved page's INSIDE the card's top: taking the bar inside the
   sheet's one outline means the paper's head must reach up beside the made draft's bar, whose sticky position
   (`position: 'sticky', top: HEADER_H`, pinned by `tests/ui/wizardOutputToolbar.test.jsx`) leaves by point 1. The
   footer's strip (`strip` row, `--wash-strip`) is point C's and stays.
3. Units 2 (the bars), 3 (the box) and the footer's strip are pushed, each named to the chair; the chair looks on its
   preview and rules. NOT BUILT, NEXT IN ORDER AFTER POINT 2 (DOSSIER GROUND 4's resume plan from its (iv); pictures are the chair's):
   the walk of every washed page at 1,440 for any straight edge or box on the picture (list, cure the ground's); the
   dropped frames of a long tab measured again by DOSSIER GROUND 3's method (the bars' and the strip's layers are new
   paint); the first paint by the masked proof (App.jsx gained one property); then START-DOSSIER-GROUND-4's units 5 and
   6 (the Founders' Hall, the purchase check's page) as its file words them. FOR THE JOINER: App.jsx's footer line (one
   property added), WizardOutputToolbar.jsx's ground and shadow lines, dossierBar.css's `.lk-db` ground line (the draft
   actions' lane changed these files' controls).
4. The scratch, never committed: as DOSSIER GROUND 4's point 3 (a config outside the tree importing the repository's,
   `executablePath` `/opt/pw-browsers/chromium`, workers 1, the first two web servers with `cwd` the repository, the
   chromium project alone, traces, video and screenshots off; `PW_DIR` for scratch specs).

## DOSSIER GROUND 4

Brief: `docs/chair/2026-12-14/twentieth/prompts/START-DOSSIER-GROUND-4.txt` on the chair's record at `c31434c4a8` (sha256
`d62c49d6b114d4c7a10a5f88d3417f4995ea3591f36920c42224744acb924e6c`), by pointer to DOSSIER GROUND 3's, 2's and 1's start
files; the seating message's unit more (the bookmarks' lane merged); T-46 points 1 and 3.

### UNIT 1: THE BASE (06:46 to 06:58 UTC on 2026-12-15)

The lane's tip read by name at seating, `2e5867f3079b890f5d8ee9e2ec4174e6291affd2`, letter for letter; the checkout
deepened; `npm ci` 0; the three gates 0, 0, 0; the generator's `--check` OK, nine outlines; the ground's ten files by
name 449 green, 2 skipped as written; `e2e/dossier-ground.spec.js` through the scratch config 11 of 11. Equal to
DOSSIER GROUND 3's close. Sent to the chair; it asked nothing.

### THE SEATING'S UNIT MORE: THE BOOKMARKS' LANE MERGED (07:06 UTC)

`lane/first-screen-2026-12-14` read by name at `011abfc9c10241dec92700b147833ea16640c641` (FIRST SCREEN 5 BUILT), merged
by a merge commit; no other commit taken. THREE CONFLICTS, each settled by the seating's rule:
- `scripts/generate-wash-outlines.mjs`: BOTH ROWS STAY, the dossier's (head 12, `cells`) and the box's (`dossier-box`,
  written into the dossier's file by `of`); the stylesheet's line carries the ring with its head band and the box's
  images. The generator run; `--check` OK, nine outlines. `src/styles/wash/wash-dossier.css`: the dossier's lines
  byte-equal to this lane's, the box's lines byte-equal to that lane's; the eight other outlines unchanged.
- `src/components/OutputContainer.jsx`, the card's line: both classes (`dossier-ground lk-dossier-card`); the ground's
  paper by its token (this lane's, the ground's); no `overflow` inline (the clip is the class's, in the rail's sheet:
  that lane's).
- `src/styles/wash/wash-dossier.css`: generated, as above.
ONE MEETING RED, cured in the merge commit: `tests/ui/dossierBookmarks.test.jsx` "the card's line: the class, its
paper the ground's ..." pinned the ground's paper by its value at `fd61a405` (`swatch['#FFFBF5']`); the ground's own
paper is the page's token since DOSSIER GROUND 2 (T-37 point 4 (a)). Re-aimed to `'var(--sem-page-bg)'`, its subject
unchanged (signed below).
READ BY NAME ON THE MERGED TREE: the ground's ten files with the bookmarks' four and the frame's five others and
`lifecycleRoundTrip` (19 files) 596 green, 2 skipped as written; the six browser files (`dossier-bookmarks-box` 9,
`dossier-box-outline` 2, `dossier-ground` 11, `dossier-bookmarks` 3, `frame-ribbon-shut` 2, `frame-floating-panel` 2)
29 of 29. The three gates: the push's hook.

### UNIT 2: THE MEASURE (sent to the chair at about 07:15 UTC; asked nothing)

At 1,440, a scratch probe on the running pages and the mask images read alone (alpha across the left band, 40 rows):

| page | flat paper, x | bands L/R/head/foot | text column | mask alpha at 0, 1/4, 1/2, 3/4, 1 of the band |
|---|---|---|---|---|
| saved settlement | card 224-1216 (992) | 38/43/12/135; box 32/29/30/30 | 36+ inside (rule) | 0, .15, .44, .85, 1 |
| /terms (reading) | sheet 387-1053 (666) | 187/204/121/191 | 443-995, 56 inside | 0, .21, .76, .99, 1 |
| Create's form | sheet 200-1240 (1040) | 211/202/115/206 | 248-1192, 48 inside | 0, .19, .32, .59, 1 |

Where an eye finds the end: the settlement's sides a straight blurred line (about 13 px of real ramp); the reading
page's contour where the clamped ramp meets the flat paper; Create's form's paper runs past the window at 1,440.
THE BARS: the chair read the bar's file as `src/components/dossier/DossierHeaderRow.jsx`, WHICH IS MOUNTED NOWHERE (the
frame's switch replaced it). The bars that stand: a made draft's, `src/components/generate/WizardOutputToolbar.jsx`
(inline: a gradient, a cast shadow 0 2 8 at .25; sticky under the header; 1200 by 64 over the card's width; controls 16
px from each end); a saved or shared page's, `src/components/organic/DossierBar.jsx` with `organic/dossierBar.css`
(`.lk-db`, flat #1B1408, inside the card's top, static, 990 by 110; no shadow and no foot line). The footer's strip:
`src/App.jsx` (`<footer>`, sticky, a gradient and a 1 px line at .25 across its head).

### UNIT 3: THE TRIALS (07:15 to 07:35 UTC), PUSHED FIRST OF ALL BUILDING

`pictures-4/` (sixteen pictures and `TRIALS.md`): the trial outlines injected into the running pages from a scratch
copy of the generator; NOTHING UNDER `src` OR `scripts` MOVED. THE PROFILE: the mask's alpha eased by a table
(smootherstep) after the clamp; slope 0.7, noise amplitude 0.9, the noise's frequency 0.28 over the band; the box the
same in its own band; the dark bars' ground painted behind them past their box (ends the paper's sides, head 16 px
upward, foot 14 px, 10 inside its padding), the shadow gone; the reading page's flat paper to 36 px outside its text.
THE ONE CHOSEN: 95 AT A SIDE, on both pages (why: `TRIALS.md`). Sent to the chair with the pictures' paths; that
message ends the turn. THE BUILD (red first) WAITS FOR THE CHAIR'S WORD.

### SIGNED BY THE SEAT (N-96), DOSSIER GROUND 4

- `tests/ui/dossierBookmarks.test.jsx`, the card's line case: old `background: swatch['#FFFBF5'],`, new `background:
  'var(--sem-page-bg)',` (the meeting: the ground's own paper is the page's token since DOSSIER GROUND 2).

### THE CHAIR'S RULING ON THE TRIALS (its message of 07:40 UTC)

1. THE PAPER, AS CHOSEN: 95 px at a side on both pages; the one eased profile (the smootherstep table after the clamp,
   slope 0.7, amplitude 0.9, the noise's frequency 0.28 over the band) for EVERY ROW of the generator; the box the same
   profile in its own band; the reading page's flat paper 36 px outside its text column; the veil not moved.
2. THE DARK BARS, TWO CHANGES: (a) the dark never stands on the bare picture: each end dissolves INSIDE the paper's own
   band and is gone by the paper's half-strength line (same profile, same noise character); (b) the head is not a ruled
   line: its dissolve about 28 px, its half-strength line wandering at least 10 px, measured on the mask at 1,440 and
   1,920, upward and outside where the bar's height gives no room; every word and control on full dark; (c) the foot's
   melt 14 px as tried; the cast shadow leaves; (d) SIGNED FILES: `WizardOutputToolbar.jsx` (its inline ground and shadow
   made overridable, the ground alone), `dossierBar.css`, and `overflow-clip-margin` on the card under this sheet's own
   class. No word, control or order moves in either bar.
3. THE PINS: the sha256 pins of the terms and privacy masks in `tests/build/washOutlines.test.js` move with the profile,
   SIGNED by the chair as a move; each old beside new in STATE for the one signing.
4. THE FOOTER'S STRIP: LAST and APART, its own commit; its 1 px line leaves and its head dissolves upward by the profile.
5. NOT THIS LANE'S: the strip "Back to list ... Raw" (ruled to leave on another lane). Do not touch it.
6. ORDER, each pushed: (i) the generator's profile and the 95 band for every row, the pins moved, `--check` and
   `washOutlines` green; (ii) the box; (iii) the bars; (iv) pictures old beside new into `pictures-5/` at 1,440 and
   1,920, own, dark and light paintings: a saved page's head and foot, a made draft's head, the reading page; (v) the
   footer, apart. Stop at 285,000 of context. ONE message to the chair at the push of (iv) or at the stop; it ends the
   turn.

### STEP (i): THE GENERATOR'S PROFILE AND THE 95 BAND FOR EVERY ROW (07:45 to 08:10 UTC)

BUILT: `scripts/generate-wash-outlines.mjs`: FINAL slope 0.7, amplitude 0.9, frequency 0.00295 (0.28 over 95), sides
[88, 102], head [57, 69], foot [86, 105]; the dossier's row sides [89, 101] (92/100), foot [114, 134] (129), head 12;
`svg()` eases its alpha after the clamp by a transfer table (`ease(slope)`). The nine outlines written, `--check` OK.
`src/styles/siteWash.css` section 2: a reading page's flat paper stops 36 px outside its text (`--wash-m: calc(36px -
var(--space-8))`). RED FIRST: `tests/build/washOutlines.test.js`, a new block (every outline eased after the clamp, desk
and phone; the one profile and band): red on the base 10 of 10; green after; the file 31 of 31 with
`siteGrammarSheet`, `viewGrounds`, `washWrapper` (105 green, 2 skipped as written). THE PLANT (the table struck to a
plain line): 13 red; out, the generator's sha256 equal. ON THE CURE: `e2e/dossier-ground.spec.js` and `e2e/dossier-box-outline.spec.js` 13 of 13.
A FAULT OF THE TRIALED PROFILE, FOUND BY `e2e/dossier-ground.spec.js` (the one-paper case at the fourth height, made at
1,440 and 390, 3 off a channel beside the box): at slope 0.7 the clamp never reaches 0 or 1, so the trials' paper stood
at 97.3 per cent over the core and 2.7 at the band's outer end. CURED: the ease's table maps the clamp's own range at
the slope (0.15 to 0.85) onto 0 to 1 by smootherstep: the outer end exactly nothing, the core exactly opaque, the curve
flat at both ends, the half-strength line where the clamp put it. ITS COST, FOR THE CHAIR'S EYE: the transition is
narrower than the trial's. On the terms mask over 160 rows: 10-to-90 per cent 27 px at the narrowest, 41 mean (the
trials: 44 and about 60; the old 190 band: 40 and 71); the half-strength line wandering 28 to 64; the largest step
between neighbouring px 0.063 (the old: 0.047). A lower amplitude or a gentler ease would widen it; not built.
THE BOX: in its 30 px band the one profile fails the box's own case (`e2e/dossier-box-outline.spec.js`, the bookmarks'
lane's: the far side 58 straight stretches of 48 px, the top and the foot one turn each): A KEPT STOP (a test that would
have to be weakened). The box's row keeps its own noise (slope 1.7, amplitude 1.25, frequency 0.035, three octaves) and
takes the ease alone, which leaves its half-strength line where it was.

### FOR THE ONE SIGNING (DOSSIER GROUND 4)

- `tests/build/washOutlines.test.js`, the pins of the terms and privacy masks (moved by the chair's signing, its ruling
  point 3), old (the sample's) beside new: terms bands [187, 204, 121, 191] -> [89, 97, 61, 96], phone [96, 153] ->
  [49, 77], desk `59be4e40...7251` -> `e4fb209d...169c`, phone `b6e07364...f1dd` -> `fe929aac...1c11`; privacy bands
  [209, 190, 113, 186] -> [99, 90, 58, 93], phone [90, 149] -> [46, 74], desk `7fc8edbb...36ff` -> `dedfc1b6...e7b7`,
  phone `8794c5f0...e6b9` -> `5135a8d3...5df3`.

### NOT BUILT, BY NAME (DOSSIER GROUND 4, at its line)

- (ii) the box (the stop above, for the chair); (iii) the dark bars as ruled (ends inside the paper's band gone by its
  half-strength line; head about 28 px with a wander of 10 px at the least; foot 14; the shadow gone; the signed files);
  (iv) the pictures into `pictures-5/`; (v) the footer's strip, apart; then units 4 to 7 of the start file (the walk,
  the frames, the first paint, the two pages of T-45, the close). A painted-pixel case of the eased side band in a
  browser (the start file's unit 3 form) is not built: the structural block above holds the table.

### RESUME PLAN (DOSSIER GROUND 4; a successor on another account starts here alone)

1. Fetch `lane/dossier-ground-2026-12-14` by name, check out its tip, `npm ci`. Read COMMON-TWENTIETH, the start file
   above, T-46 point 3, the ruling above and every chair entry newer than T-47 naming the ground, then this file.
2. Step (i) is pushed; the chair's word on the narrower transition and on the box first, then the ruling's point 6 from (ii). The generator's change: in
   `svg()` a `<feComponentTransfer in="m0" result="m"><feFuncA type="table" tableValues="(smootherstep, 33 values)"/>`
   after the third composite (renamed `m0`); FINAL's slope 0.7, amp 0.9; each row's frequency 0.28 over its mean side
   band; the bands: the dossier's sides about 95 (seeded within [89, 101]), its foot about 1.3 times; the reading rows'
   sides about 95, heads about 0.6 to 0.73 of it, feet about 0.9 to 1.1; the box's own bands, two octaves. The reading
   page's flat paper: `--wash-m` in `src/styles/siteWash.css` section 2 so the core stops 36 px outside the text.
3. The scratch, never committed: a Playwright config outside the tree importing the repository's, `testDir` a scratch
   folder of specs importing `@playwright/test`, `sharp` (`node_modules/sharp/dist/index.cjs`) and
   `e2e/support/pageProof.js` by absolute path, `executablePath` `/opt/pw-browsers/chromium`, workers 1, the first two
   web servers with `cwd` the repository, traces, video and screenshots off. A painting is swapped for a look by a style
   setting `--page-bg` on `.page-wash.page-painted.parchment-bg`.

## DOSSIER GROUND 3

Brief: `docs/chair/2026-12-14/twentieth/prompts/START-DOSSIER-GROUND-3.txt` on the chair's record (sha256
`3f0de1cd52e2b90a97908d75f2b122a219d16fb7398b422cf3e125f2b8d416e2`), by pointer to DOSSIER GROUND 2's and 1's start
files, with T-43 points 1 and 2 and the entries the seating names.

### UNIT 1: THE BASE (04:52 UTC on 2026-12-15)

The lane's tip read by name at seating, `31cfe5fe274371fa08c58c9320cab26ac6a2e955`, letter for letter; the checkout
deepened; `npm ci` 0; the three gates (`typecheck:ratchet`, `typecheck:domain:strict`, `lint`) 0, 0, 0; the
generator's `--check` OK, nine outlines; the ground's ten files by name 442 green, 2 skipped as written;
`e2e/dossier-ground.spec.js` through the scratch config 10 of 10. Sent to the chair; it asked nothing.

### UNIT 2: THE PAPER DRAWN AT A FIXED SIZE WHATEVER THE PAGE'S HEIGHT (T-43 point 2 (b) and (c))

THE FORM. The generator's `dossier` row gains `cells: { desk: [2, 2], phone: [1, 2] }`: the outline is written once
for a fixed box, the ring's corners round one middle slice across and one down, each a whole number of the noise's own
periods at its own frequency (so stitching keeps the grain: across 2 / 0.00316 = 633, down 2 / 0.00319 = 627). The
desk image is 716 by 775 (the box about one screen tall), the phone's 382 by 746. Its turbulence is stitched to the
middle slice (`stitchTiles="stitch"`, the primitive's subregion exactly that slice) and tiled over the image
(`feTile`); the core (the box but its one edge pixel) is cut out by an even-odd clip, so the image paints nothing over
the box. The ring takes the head band from the top corners: `--wash-paper-slice` and `--wash-paper-band` now carry the
head band (12; the phone's 10) as their top, `--wash-paper-reach` unchanged (`0 43px 135px 38px`). The card's rule in
`src/styles/siteWash.css` section 6 repeats the middle slices whole: `border-image: ... round` (the sides down the
height, the foot across the width; never stretched). The other eight names call the generator as before: their SVG
is the sample's, character for character.

ITS FOUR CONDITIONS:
- (i) NO SEAM: `e2e/dossier-ground.spec.js`, the new case "saved city at 1440: one fixed paper image for a short card
  and a long one, repeated down the sides with no seam": on a saved born city (seed `proof-guard-1`, 4,668 people) its
  Services, 6,607 tall, the place where the side's slice meets itself (the middle repeat of eleven), on each side, by
  painted pixels over a flat ground put under the page for the read: the step from row to row across the seam (two
  rows either side) is no greater than the band's own step about it (rows 6 to 40 away) plus 6 a channel; presence
  controls for the flat ground beyond the band, the band painted at the seam, the band's own change, and more than one
  repeat. GREEN on the cure. THE PLANT, the noise unstitched (`stitchTiles` struck from the generator and the outline
  written again): RED, on the right a step of 26 across the seam against the band's own 7; taken out, the generator's
  and the outline's sha256 equal to the cure's.
- (ii) THE GUARD, STRUCTURAL, RED FIRST: `tests/build/washOutlines.test.js`, a new block of seven cases (each face's
  image has a fixed numeric width and height about one screen tall, never 100%; its noise stitched to exactly the
  repeated slice and tiled, and the core cut out; the ring carries the head band; the card's rule repeats with
  `round`; and, its control, the eight other outlines keep their 100% masks): RED ON THE BASE 6 of the 6 (the control
  green), GREEN on the cure, the file 21 of 21. And the browser case above, its first part: the long card and the
  Outlook's short card (under two screens) take the same image, and the browser reads that image's size as the fixed
  numbers it declares; RED ON THE BASE (the base's three files put back, then the cure's restored, sha256 equal: "the
  image declares a fixed size" false). The file 11 of 11 on the cure.
- (iii) ONLY THE DOSSIER'S ROW MOVES: the generator's `--check` OK; sha256 of the nine outlines before and after: the
  eight others equal byte for byte, `wash-dossier.css` alone moves
  (`9a84fa719a1329dd9b0486284e2b9098221a2e0067175c9b18c2894468d9ece6` -> `10651a2fdab48ebd2037c68e2cbc825d723dd1801dd3c93afd33e6d378f75434`).
- (iv) NOT MOVED: the head band 12 (the phone's 10), the foot band 135 and the room at the page's foot (section 6's
  `::after`, unchanged); the one paper (the file's one-paper cases green at 1440 and 390, the fourth height included);
  nothing of the bookmarks' box, its edges or the fade at the page's end (not on this lane's tree; its own images,
  `--wash-box-l` and `--wash-box-r`, are written by its own row and read nothing this unit changes).

THE FRAMES, MEASURED (DOSSIER GROUND 2's method, its scratch rebuilt: production builds in e2e mode served by `vite
preview`; 1440 by 900; the saved born city above, Systems then Services, page 7,143 px tall; CPU slowed fourfold, 30 px
a frame top to foot, three passes a run, a frame over 25 ms dropped; three runs; all three trees measured in this
container, one after another):

| tree | frames a pass | dropped a pass (three runs) | worst interval |
|---|---|---|---|
| today's dossier, the join's tip before the ground, `6328c32b` (THE BAR) | 204 | 4 3 1 / 3 5 5 / 3 1 2 | 46 ms |
| the lane's tip, `31cfe5fe` (old) | 210 | 25 10 10 / 43 43 9 / 32 28 25 | 72 ms |
| the cure (new) | 210 | 2 0 0 / 2 4 2 / 2 4 0 | 60 ms |

THE BAR HOLDS: the cure's worst pass (4) is inside today's dossier's (5) on the same town and tab. DOSSIER GROUND 2's
figures, in its container: the bar 3 to 7, the tip 23 to 64.

THE FIRST PAINT (the entry's static closure of a plain `vite build`, each file compressed alone and summed; raw / gzip
-9 / Brotli q11): the lane's tip `31cfe5fe` 1,308,188 / 411,494 / 344,650 (DOSSIER GROUND 2's own tip figures,
reproduced); the cure 1,308,188 / 411,506 / 344,512. Raw equal, gzip +12, Brotli -138. THE MASKED PROOF (T-43 point 2
(a)): every hashed file name masked to one token, the eight files' masked bytes EQUAL, file for file. Written with
that proof, so not a stop. No file pins these figures (the STATE alone carries them).

LOOKED AT BY THIS SEAT, never pushed: the saved city at 1440 (mid page, the foot, the head's corners), 1024 and 390:
no seam at the place the case reads; the paper whole beside the dark bar from the box's top; the foot dissolving above
the site's foot bar; the phone's paper edge to edge.

### UNIT 3: THE PROOF PICTURES (POINTER'S UNIT 6) AND THE CLOSE (05:21 UTC on 2026-12-15)

Four pictures under `pictures-3/`, the new form alone, on this lane's tree (a production build in e2e mode, device
scale 2), the site's faces Lora and Nunito asserted loaded by name before each shot, each looked at: a made page's
head at 1,440 with both of the dark bar's ends; a saved born city's side at mid page on its Services, where the
repeated slice meets itself; its Outlook, a short tab, at the page's end; a made page at 390. `pictures-3/OLD-NEW.md`
names beside each which tab it shows (none is the new tab: this tree holds the tabs of the join's tip `6328c32b`) and
gives in words what the old did that the new does not. No old design in any picture; no pair; no scratch tree.

THE CLOSE: every unit of the start file is built. `DOSSIER GROUND 3 BUILT` at the commit that carries this STATE.

### RESUME PLAN (DOSSIER GROUND 3's close; a successor on another account starts here alone)

1. Fetch `lane/dossier-ground-2026-12-14` by name, check out its tip, `npm ci`. Read COMMON-TWENTIETH, the chair's
   entries newer than T-43 that name the ground, then this file. Base figures are this file's (COMMON point 16 (d)).
2. Nothing of this lane's start files is left unbuilt. A successor builds only what a newer ruling of the chair names.
3. The scratch, never committed: a Playwright config outside the tree (the repository's with `executablePath`
   `/opt/pw-browsers/chromium`, workers 1, the first two web servers with `cwd` the repository, traces, video and
   screenshots off); the frames script as unit 2's table words it (the city put in the saved page's store by
   `e2e/support/pageProof.js :: prepare` with `{ who: 'free', seed: ['save'] }`, served by `vite preview` of a
   `vite build --mode e2e`); the first paint as unit 2 words it.

### FOR THE JOINER (DOSSIER GROUND 3)

Files outside docs: `scripts/generate-wash-outlines.mjs` (the `dossier` row's `cells`; `svg()` takes a box; `ring()`
takes the head band), `src/styles/wash/wash-dossier.css` (generated), `src/styles/siteWash.css` (section 6: `round`),
`tests/build/washOutlines.test.js` (one block added), `e2e/dossier-ground.spec.js` (one case added). MEETS THE
BOOKMARKS' LANE in the generator: that lane adds the `dossier-box` row and writes it into `wash-dossier.css`; its row
gives no `cells` and so calls `svg()` without a box, its output unchanged by this lane. Take both rows, then run the
generator and its `--check` on the joined tree: the box's images must come out as that lane wrote them.

### SIGNED BY THE SEAT (N-96), DOSSIER GROUND 3

- `scripts/generate-wash-outlines.mjs`, the `dossier` row: `cells` added (the fixed box); `svg()` takes the box (the
  eight other names' output unchanged); `ring()` takes the head band; `src/styles/wash/wash-dossier.css` written by it.
- A choice between two honest readings (COMMON point 16 (b)): the repeat `round` (whole tiles, scaled a little to fit,
  so the corners always meet a tile's own start) over `repeat` (tiles centred, so the corners meet a tile mid-way: a
  seam at every corner). Across, two of the noise's periods (633) over one (316): one period repeated across a
  1,200 sheet shows four like lobes; two keep the foot irregular, at the cost of a fit of 0.77 to 1.31 across the
  sheet's widths.

### FOR THE ONE SIGNING (DOSSIER GROUND 3)

- The first paint, old beside new: raw 1,308,188 -> 1,308,188, gzip 411,494 -> 411,506, Brotli 344,650 -> 344,512
  (the masked closures equal).

### NOT BUILT, BY NAME (DOSSIER GROUND 3)

- None of the start file's units. Words: none changed by this seat. NAMED, NOT BUILT (an optional follow-up, not
  ordered): the seam case reads the sides; the foot's repeat across the width is held by the same stitching and by
  the structural guard, not by a painted-pixel case of its own.

## DOSSIER GROUND 2

### UNIT 1: THE BASE (01:58 UTC on 2026-12-15)

The lane's tip read by name at seating, `fd61a40503b7cf7029c52a15231f449555878efd`, letter for letter; the checkout
deepened; `npm ci` 0. The ground's ten named files (`washOutlines`, `viewGrounds`, `viewPages`, `createFormFrame`,
`settlementDossierHeroLiveState`, `dossierBarLive`, `dossierFrameSwitch`, `loadingNarrationRatchet`, `washWrapper`,
`siteGrammarSheet`): 442 green, 2 skipped as written. `e2e/dossier-ground.spec.js` through the scratch config: 8 of 8.

### UNIT 2: ONE PAPER, TO THE LAST PIXEL (T-34 point 5 (b) and (e); T-35 point 4 (d))

MEASURED AT THE BASE on a made page (painted pixels): at 1440, the Outlook's panel ground 250,248,244 for 200 px under
its last line, and on the Overview the panel ground beside the old tabs' boxes at the right edge and the card's old
paper 255,251,245 at the right of the foot; at 390, the card's old paper inside the box under the strips and the panel
ground under the Outlook. The paper past the box and the old tabs' sheet: 251,245,230.
THE CURE (`src/components/OutputContainer.jsx`, the ground's two declarations alone): the card's own ground
`swatch['#FFFBF5']` -> `var(--sem-page-bg)`, the tab panel's ground `swatch['#FAF8F4']` -> `var(--sem-page-bg)`. No
token's value changes; nothing else of the card's line moves (its classes, its edge's longhands and clip stand).
RED FIRST: `e2e/dossier-ground.spec.js`, two new cases, "made at 1440 / 390: one paper across the box's edge (sides and
foot) and under a short tab's last line": painted pixels two outside, on, and two inside the box's edge at three
heights a side and across its foot at three places, on the Overview at rest and at its foot and on the Outlook at its
foot, and every pixel of the ground under the Outlook's last line, each against the token's own value read from the
page (within 1 a channel); a pixel is read only where nothing but the ground stands on it (hit tests at the pixel's
centre), and the Outlook's reads carry their presence controls. RED ON THE BASE 2 of 2 (1440: 600 of 612 pixels under
the Outlook's last line off; 390: 450 of 453). GREEN on the cure, and the file's ten cases 10 of 10. THE PLANT (the
panel's old ground put back): 2 of 2 red; taken out, `OutputContainer.jsx` sha256
`69b43368c7291ffb66ba8440894df1af1a1d52d3d3b32b7c9adba95ab36e8bab` before and after.
THE GUARDS: `tests/lint/rawColorLiteral`, `swatchResolves`, `tests/design/contrast` green; the file's swatch reads fall
by two (7 -> 5), no figure pinned. Three files red, `deepCraftKillList` (borderRadius, boxShadow), `proseNumerics` (3)
and `observedShapeReaders.walker` (6): the same eleven titles red on the base worktree at `fd61a405`, not this unit's.
WHAT ELSE PAINTS THAT GROUND (measured at 1366, computed, screen and print):

| face | the card's ground, old -> new | the panel's ground, old -> new | print |
|---|---|---|---|
| a made settlement (Create) | the old card's paper -> the page's paper | a third near-white -> the page's paper | plain paper: no rule prints a background; the band's image off |
| a saved settlement (Library) | the same | the same | the same |
| a shared page (and the player view) | the same | the same | the same |
| the players' link | the same | the same | the same |
| the Gallery's campaigns list (today's ground, unwashed) | the same, by the same line | the same | the same |

### UNIT 3: THE SIDES WHOLE FROM THE BOX'S TOP (T-34 point 5 (b); T-35 point 4 (f))

MEASURED FIRST (made, saved and shared pages, 1440 and 390): on a made draft Create's dark bar stands ABOVE the card, its
foot the box's top, so the outline's head band (66 px at this seed) lay under the bar's ends with the picture hard
against the sheet's side; on a saved page and a shared page the bar (`lk-db`) stands INSIDE the box's top (110 and 64
high) and the head band lay beside it. Taken off (`head: [0, 0]`) the band starts at full width level with the bar's
foot as a straight ledge about forty pixels long a side, the straight edge the owner forbade: it reads worse
(`pictures-2/u3-head-0-made-1440.png`). BUILT, THE SHORTEST SOFTENING: the generator's `dossier` row alone, `head:
[56, 72]` -> `head: [12, 12]` (the seeded draws keep their order: sides 38/43, foot 135 and the frequency do not move;
the phone's head 53 -> 10), `src/styles/wash/wash-dossier.css` written by the generator (`--check` green), sha256
`9a84fa719a1329dd9b0486284e2b9098221a2e0067175c9b18c2894468d9ece6` (`pictures-2/u3-head-12-made-1440.png`). No row
added, moved or reordered. On the saved and shared pages the paper now stands whole beside the dark bar from the
box's top; nothing is painted above the box; the bar stays whole and hard.
THE PROOF: unit 2's case at a fourth height, at rest, ten pixels under the dark bar's foot (found from the painted
pixels: the end of the first run of twenty rows dark at both of the box's sides), two pixels outside and the edge
pixel on each side, two inside where the ground shows (on a made draft the search row's own paint stands there, and is
not read). RED with the old row 2 of 2 (1440 at y 197: four outside pixels the picture; 390 at y 151 the same); GREEN
with the new, the file 10 of 10; the old row put back was that red, taken out the outline's sha equal.
THE TESTS BY NAME: `washOutlines`, `viewGrounds`, `siteGrammarSheet`, `washWrapper`: 88 green, 2 skipped as written.

### UNIT 4: THE LIBRARY'S UNIT MEASURED (T-32 point 7 (c); DOSSIER GROUND 1's `72268fd44b`)

The saved page in read mode (a free reader), before (the one wrapper line of `SettlementDossierHero.jsx` put back for
the measure, then taken out: sha256 `cd961e8fdaa52f5af0bc3cd773f7c4224c10fb4673515ab996e07c493112f0da` before and
after) beside after; boxes as left, top, width, height:

| width | the wrapper and the card | the dark bar | the sections list | controls outside the card | controls in it | page height | scroll width |
|---|---|---|---|---|---|---|---|
| 1366 | 24,197,1318 -> 83,197,1200 | 25,198,1316 -> 84,198,1198 | 1316 wide -> 1198 wide | 18, none moved | 22, order and heights kept | 1543 -> 1562 | 1366, equal |
| 1920 | 24,197,1872 -> 360,197,1200 | 25,198,1870 -> 361,198,1198 | 1870 -> 1198 | 18, none moved | 22, kept | 1503 -> 1562 | 1920, equal |
| 1024 | 24,175,976, equal | equal | equal | 18, none moved | 22, kept | equal | equal |
| 390 | 12,159,366, equal | equal | equal | 17, none moved | 20, kept | equal | equal |

THE RULING'S CONDITION HOLDS: the change is the page's wrapper's own width rule; nothing outside the card moves; the
card's own content reflows to the narrower measure (19 px taller at 1366, 59 at 1920). No test pins the old width (the
saved faces' tests by name green at DOSSIER GROUND 1's push; none red since). Nothing changed by this unit; no picture.

### UNIT 5: THE RUNS (so far; the tip of unit 4, `7d7ba47423`)

- THE SECURITY FOLDER'S FILES THAT MOUNT THE PAGE, BY NAME (26: every file under `tests/security` naming
  `OutputContainer`, `SettlementDetail`, `SettlementDossierHero`, `GalleryFrame`, `PublicDossier` or `GenerateWizard`)
  AND THE PAGE'S OWN TESTS (71 files naming the container, the saved page's hero, the wash's sheet, the dossier's
  outline or its generator, outside `tests/security`, `tests/lint` and `tests/design`), one run: 95 files, 1,415
  green, 4 skipped as written, 7 red in 6 files: `dossierPhoneFloorAllViews` (2), `peopleRollProves` (1),
  `security/playerFilesAtRest` (f), the census's count pin (1), `dossierWordsHold` (1), `safetyReaderBytes` (1),
  `governmentNameTwinPage127` (1). THE SAME SEVEN TITLES RED ON THE BASE WORKTREE at `fd61a405`: none is this lane's.
- `tests/lint` AND `tests/design` WHOLE: 286 files, 65 red titles in 30 files on the tip and THE SAME 65 on the base
  worktree (`comm` of the sorted titles: none only on either side). No title added.
- THE ARROW HEADER'S MADE-SETTLEMENT CASE ("on a pinned dossier toolbar the Back button is painted over the feather"):
  red on the tip AND on the base, before any dossier exists (Create's hero looked for as
  `section[aria-label*="generator"]`, a label the tree no longer carries; LOOK CHROME 2 named it, T-38 point 5 (c)).
- THE FIRST PAINT (the entry's static closure of a plain `vite build`, each file compressed alone and summed; raw /
  gzip -9 / Brotli q11; the build deterministic, the tip built twice to the same bytes):

| tree | raw | gzip | Brotli |
|---|---|---|---|
| the join's tip the ground began at, `6328c32b` | 1,307,929 | 411,469 | 344,588 |
| this seat's base, `fd61a405` | 1,308,188 | 411,518 | 344,487 |
| the tip, `7d7ba474` | 1,308,188 | 411,494 | 344,650 |

  Against the base: raw equal, gzip -24, BROTLI +163; against the join's tip: raw +259 (the signed rows), gzip +25
  (inside the signed +53), BROTLI +62. EVERY CHANGED BYTE of the closure is in `index`: lazy chunks' hashed file
  names in its preload lists (`saveAdmission`, `settlementPendingEdits`, `pendingEditIntents` and others), the same
  length, other characters; no code. A COMPRESSED FIGURE RISES: A KEPT STOP, sent to the chair (T-25 point 3).
- THE STOP RULED (the chair's message of 04:01 UTC): signed as hash names alone, on one proof. THE PROOF: the entry's
  static closure on the base (`fd61a405`) and on the tip (`7d7ba474`), every hashed file name (`-` and eight
  characters before `.js`, `.css`, a font's or a picture's extension) masked to one fixed token, compared byte for
  byte: EQUAL, all eight files (`content-identity`, `data`, `engine-core`, `index` 495,515 bytes, `kernel`,
  `vendor-icons`, `vendor-react`, `vendor-state`), each the same sha256 masked. THE PIN MOVES to the tip's figure,
  old (the base) beside new: raw 1,308,188 -> 1,308,188, gzip 411,518 -> 411,494, Brotli 344,487 -> 344,650 (the
  join's tip the ground began at: 1,307,929 / 411,469 / 344,588). Nothing else moves. FROM HERE (the ruling's point
  2): a compressed figure that rises while the raw is equal and the masked bytes are equal is written with that proof
  and is not a stop.
- THE DROPPED FRAMES OF A LONG TAB (T-30 point 3 (g); the seventeenth chair's `site-ground/tools/scrollFrames.mjs`
  method: CPU slowed fourfold, 30 px a frame top to foot, three passes a run, a frame over 25 ms dropped; three runs;
  production builds in e2e mode served by `vite preview`; 1440 by 900; a born city (the fixture road, `city`, seed
  `proof-guard-1`, 4,668 people) on the saved page, its Services tab, page 7,143 px tall):

| tree | frames a pass | dropped a pass (three runs) | worst interval |
|---|---|---|---|
| the join's tip before the ground, `6328c32b` (today's dossier) | 204 | 4 7 3 / 3 3 6 / 3 4 4 | 60 ms |
| a washed page of the tip, `/terms` | 108 | 1 0 1 / 2 1 2 / 3 1 5 | 46 ms |
| this seat's base `fd61a405` (the ground as left) | 210 | 63 82 77 / 44 55 42 / 65 25 31 | 96 ms |
| the tip `7d7ba474` | 210 | 51 38 23 / 31 37 27 / 42 45 64 | 83 ms |
| the tip, the paper's border image struck by an injected style | 210 | 7 5 3 / 5 7 3 / 13 5 6 | 55 ms |

  THE BAR FAILS (no worse than the worse of today's dossier and a washed page): the paper's outline is the cost, an
  SVG with a turbulence filter drawn as the card's border image at the card's whole height, so its cost grows with
  the page. Not of this seat's units (the base is as bad). A KEPT STOP (a time that rises), sent to the chair with one
  proposal; nothing built for it.

### THE CHAIR'S RULING ON THE FRAMES (its message of 04:19 UTC; its file's next entry carries it)

THE PROPOSAL IS TAKEN AND THE CURE IS THIS LANE'S, BEFORE UNITS 6 AND 7. (1) THE FORM: the dossier's paper drawn at a
fixed size whatever the page's height; the generator writes the dossier's outline once, for a fixed box about one
screen tall; the card's border image takes the head and the foot from its corners and repeats the side bands' middle
slice down the height. (2) FOUR CONDITIONS: (a) THE REPEAT SHOWS NO SEAM (the noise stitched to the slice's height, or
what does the same), proved by a painted-pixel case across one seam on each side; (b) THE GUARD IS STRUCTURAL, red
first: the outline's own size is fixed and does not follow the card's height (a card one screen tall and one eight
screens tall take the same image), the ground's painted-pixel cases stay green; NO TIMED GATE: the frames MEASURED by
the same method, three runs, old beside new in STATE, the bar today's dossier's own figures on the same town and tab;
(c) ONLY THE DOSSIER'S ROW OF THE GENERATOR MOVES: the other eight outlines byte-equal before and after, the
generator's `--check` showing it; (d) NOT MOVED: the head band 12, the foot as built, the one paper, the bookmarks'
box and its edges, the fade at the page's end; the first paint measured again by the masked proof. (3) The cure pushed
alone with its table, its sha to the chair in one line.
DOSSIER GROUND 2 CLOSED AT ITS LINE BEFORE BUILDING IT (its context near 235,000 of its 300,000 by its own estimate,
the cure too large to hold with a clean close; the ruling's point 3).

### RESUME PLAN (DOSSIER GROUND 2's close; a successor on another account starts here alone)

1. Fetch `lane/dossier-ground-2026-12-14` by name and check it out at its tip; `npm ci`. Read COMMON-TWENTIETH, the
   chair's entries naming DOSSIER GROUND on `lane/chair-2026-11-08` (T-34 point 5, T-35 point 4, T-37 to T-41 and the
   entry that carries the frames' ruling), then this file. Base figures are this file's (COMMON point 16 (d)).
2. THE FRAMES' CURE (above), red first. NOTES FROM THIS SEAT'S READING, NOT BUILT AND NOT PROVED:
   - Today the paper outline (`scripts/generate-wash-outlines.mjs`, `outline()` with `SETTINGS.dossier.paper`) is an
     SVG of `width="100%" height="100%"`, so the browser rasters it, turbulence filter and all, at the border-image
     area's whole size (about 1,280 by 7,300 on a city's Services). The ring (`--wash-paper-slice: 0 r+1 b+1 l+1`, the
     same as widths, `--wash-paper-reach: 0 r b l`) draws sides and foot only; the head band (12) lives in the top of
     the side slices.
   - THE FORM, one way: give the dossier's SVG a fixed width and height (the desk: the cap 1,200 plus its bands;
     about 900 high; the phone its own); slice so that the top slice holds the head band (12) and the bottom slice the
     foot (135), and repeat the edges (`border-image-repeat: stretch round` or `repeat`, written with the ring's
     variables in `src/styles/siteWash.css` section 6). With a top width of 12 the top edge's middle slice lies over
     the box: the image must paint NOTHING over the box's core (cut the core out of the image), or the paper covers the
     dark bar on a saved or shared page; the ring's one-pixel reach over the box's edge stays.
   - THE SEAM: noise periodic over the repeated slice's height. `feTurbulence stitchTiles="stitch"` stitches at the
     primitive's own subregion: give the turbulence a subregion exactly the middle slice's height (and width), then
     `feTile` it over the image; check by pixels that row y and row y + slice height match across the band.
   - THE GUARD (structural, red first): `tests/build/washOutlines.test.js` (or a new file) asserting the dossier's
     image carries fixed numeric width and height (no `100%`) and that its outline is the same whatever a card's
     height; a browser case reading the computed `border-image-source` of a short card and a tall card, equal; the
     seam case across one seam on each side; `e2e/dossier-ground.spec.js` 10 of 10 kept.
   - THE MEASURES: the frames by the same method (the scratch spec is recorded in this file's unit 5: production
     `vite build --mode e2e`, `vite preview` on 4181 to 4183, a city by `forgeConfigFor('city')` seed
     `proof-guard-1` put in the saved page's store by `e2e/support/pageProof.js :: prepare`, Systems then Services,
     CDP CPU 4x, 30 px a frame, three passes, three runs); the bar: `6328c32b`'s 3 to 7 a pass. The first paint by
     the masked proof (closure of a plain build, hashed names masked, compared byte for byte); the other eight
     outlines byte-equal (`sha256sum src/styles/wash/*.css` before and after).
3. Then unit 6 (at most four proof pictures, the new page alone, the site's faces asserted by name; say beside each
   which tabs are not yet the new ones) and unit 7 (the close: STATE whole; the line `DOSSIER GROUND 3 BUILT <sha>`).
4. The browser case runs through a scratch config outside the tree: the repository's `playwright.config.js` with
   `launchOptions.executablePath: '/opt/pw-browsers/chromium'`, workers 1, the first two web servers with `cwd` the
   repository, traces, video and screenshots off. Scratch specs outside the tree import `@playwright/test` and
   `sharp` by absolute path (`node_modules/@playwright/test/index.mjs`, `node_modules/sharp/dist/index.cjs`).

### FOR THE CHAIR'S SIGNING (DOSSIER GROUND 2)

- Unit 2 (signed, T-37 point 4 (a)); unit 3 (signed, T-39 point 4); unit 4 (read, T-39 point 4); the first paint's
  pin moved as hash names alone (signed by message, 04:19 UTC). Nothing else outstanding but the frames' cure.

### FOR THE ONE SIGNING (DOSSIER GROUND 2)

- The first paint's figure, old beside new (unit 5): raw 1,308,188 -> 1,308,188, gzip 411,518 -> 411,494, Brotli
  344,487 -> 344,650 (signed as hash names alone).

### NOT BUILT, BY NAME (DOSSIER GROUND 2)

- THE FRAMES' CURE (the chair's ruling above). Unit 6 (the proof pictures). Unit 7 (the close's line and STATE whole
  after the cure). Words: none changed by this seat.

### SIGNED BY THE SEAT (N-96), DOSSIER GROUND 2

- `scripts/generate-wash-outlines.mjs`, the `dossier` row: head `[56, 72]` -> `[12, 12]` (unit 3, the shortest
  softening the brief names); `src/styles/wash/wash-dossier.css` regenerated from it.
- `e2e/dossier-ground.spec.js`: the first case's finder of the box, old "the outermost ancestor of the tab panel
  painted the card's old paper", new "the card that holds the tab panel, by its class": the colour it keyed on is the
  one unit 2 changes (form).

---

# DOSSIER GROUND 1: STATE

Seat: DOSSIER GROUND 1, a builder of the twentieth chair. Brief: `docs/chair/2026-12-14/twentieth/prompts/START-DOSSIER-GROUND-1.txt`
on the chair's record (sha256 `df3bbf9bf57801c0fe52fd3183a6506455335c279ad6657feeae2801a270dcf8`), with T-30 points 1 to 4.

## UNIT 1: THE BASE (written 23:58 UTC on 2026-12-14)

- The lane is made at `6328c32ba4c18cf0c499605a215a82f5a90fd6a8`, the tip of `lane/fifth-join-2026-12-13` read by name
  at seating, letter for letter.
- `npm ci`: exit 0.
- The three gates once: `typecheck:ratchet` 0, `typecheck:domain:strict` 0, `lint` 0.
- By name (8 files, 411 tests): 7 files green. `tests/config/viewGrounds.test.js`, `tests/config/viewPages.test.js`,
  `tests/build/washOutlines.test.js`, `tests/components/washWrapper.test.jsx`, `tests/design/siteGrammarSheet.test.js`,
  `tests/components/arrowHeader.test.jsx` (the header's own test, arms (f) and (g) re-cast by the seventeenth chair),
  `tests/ui/dossierFrameSwitch.test.jsx` green.
- RED AT THE BASE, classed and left: `tests/components/dossierPhoneFloorAllViews.test.jsx`, 2 cases ("every line in
  every tab clears its floor ... at phone width" and "desktop is untouched ... pinned to DESKTOP_BASELINE"), each
  `expected 17 to be greater than 100`: the walk finds 17 lines where it wants more than 100. Not this lane's: it is
  red on the join's tip before any change.

## UNIT 2: THE MEASURE (sent to the chair, asks nothing)

The dossier's box (the card, OutputContainer's own line), read in a browser on the base build; margins left/right:

| face | view:page, ground at the base | 1366 | 1024 | 1920 | 390 |
|---|---|---|---|---|---|
| a made settlement (Create) | generate:settlement, `page-bg is-flow` | 1200, 83/83 | 976, 24/24 | 1200, 360/360 | 366, 12/12 |
| a saved settlement (Library) | settlements (`/settlements/:id`), `page-painted scrim-busy` | 1318, 24/24 | 976, 24/24 | 1872, 24/24 | 366, 12/12 |
| a shared page (and the player view) | gallery:frame, `scrim-busy` | 822, 99/445 | 598, 40/386 | 822, 376/722 | 334, 28/28 |
| the players' link | gallery:frame, `scrim-busy` | 1168, 99/99 | 944, 40/40 | 1168, 376/376 | 334, 28/28 |

The dossier also mounts inside the Gallery's campaigns list (`gallery/CampaignWorldView.jsx`, on the list page, which
keeps today's ground): there it loses its line and takes no paper past its box.

## UNIT 3: THE BUILD (red first)

THE FORM. The three pages that show a dossier are listed in `VIEW_GROUNDS` on a wash named `dossier`, sheet width
`dossier`: `generate` page `settlement`, `settlements` page `settlement` (`viewPage` now names the Library's two pages,
`list` and `settlement`), `gallery` page `frame`. On that sheet the page takes the wash's veil (and on a phone the wash's
painting at the page's head) and none of the main's or the sheet's rules: main keeps its own padding (App.jsx), so the
dossier's box does not move. THE PAPER IS THE DOSSIER'S OWN: the card (`.dossier-ground`) paints it as its CSS border
image, outset past its box at the sides and the foot (`src/styles/siteWash.css` section 6). Painted with the card it is
clipped by none of the card's overflow, adds no scroll width, makes no stacking context (so the fixed table view and
the simulation drawer keep their order against the header), and lies under every word and control that follows the
card. Its image is `--wash-paper` in `src/styles/wash/wash-dossier.css`, made by the generator (its own settings, the
card's paper colour from the token `swatch['#FFFBF5']`): sides 38/43, head 66 (the corners soften beside the dark bar,
inside the box's height), foot 135; on a phone the sides are flat paper 32 px past the box. The card's edge line is
gone everywhere; its pixel stays, unpainted (`borderColor: 'transparent'`, by longhands: the shorthand would reset the
border image), so the box, its width and the text's measure do not move by a pixel (a first try without it widened the
measure by 2 px: caught by the measure and cured).

RED FIRST: `e2e/dossier-ground.spec.js`, 8 cases (made, saved, shared, players' link, at 1366 and 390; at rest,
mid-page and at the foot; the painted pixels of the box's edge pixel and the one outside it on the left, the right and
the foot): RED ON THE BASE, 8 of 8 (the line read in runs of 498 to 657 px). GREEN on the ground, 8 of 8. THE PLANT
(the line put back by its colour, the border image off): 8 of 8 red; taken out, `src/components/OutputContainer.jsx`
sha256 `c2637cad8525b5be2000a839b4839d8eb773fb7be506660d049e878683712832` before and after.

THE FIRST PAINT (the entry's static closure of a plain build; raw / gzip -9 / Brotli q11), base -> ground:
raw 1,307,929 -> 1,308,188 (+259), gzip 411,469 -> 411,522 (+53), Brotli 344,588 -> 344,562 (-26); every byte in
`index` (the config's listing of three pages, `viewPage`'s line for the Library, App's condition on main's padding).
THE GZIP FIGURE RISES: A KEPT STOP, sent to the chair after the pictures are pushed.

## UNIT 4: THE PICTURES (00:56 UTC on 2026-12-15)

Twenty pairs, old at the left, under `pictures/` with `pictures/OLD-NEW.md` (which tree each side was taken on, each
pair in a person's words, the finds, the bands). FOUR FAULTS OF THE GROUND WERE FOUND IN THEM BY LOOKING, AND CURED ON
THE LANE BEFORE THE PUSH, each with the case `e2e/dossier-ground.spec.js` green 8 of 8 after it:
1. `aae13e38ef`: the border image's middle painted paper over the whole box, covering the bookmarks' margin, which that
   lane leaves to the picture. The image is sliced to its ring: drawn past the box alone.
2. `bc1091a7b0`: at a shared page's end the footer hid the paper's foot band. On the dossier's sheet main ends with
   room for the band and the wash's own 44 px of picture (36 on a phone): the page grows at its foot, nothing above
   it moves (179 px at the desk, 144 on a phone).
3. `687918be75`: the card's colour past the box stood whiter than the rebuilt tabs' page tone inside it. The outline's
   paper is the page tone's token (`semantic.pageBg`, `--sem-page-bg`, the wash's own paper).
4. `4a3eef8023`: the unpainted edge pixel showed the card's lighter paper as a 1 px rim. The ring covers that pixel.
The first paint was measured at `429b14982d`; the four cures touch only the lazy sheet, the generated outline and the
generator (which does not ship), so `index` is unchanged by them.

## THE CHAIR'S RULING ON THE MEASURE (its file, the entry after T-30, point 7), AND THE LIBRARY'S UNIT

Read on the record at `577d96159e`: the form and the bands SIGNED; the first paint signed in advance up to 150 bytes a
compressed figure for the three pages' rows in the eager table and the wash's names alone; the cases moved off today's
ground are form, each with a signed line. TWO DIFFERENCES FROM THE SIGNED FORM, each found by the pictures (unit 4):
the paper past the box is the page tone (`--sem-page-bg`), not the card's colour; and the page grows at its foot by the
room for the paper's foot band. Both put to the chair with the STOP.
THE LIBRARY'S UNIT (point 7 (c)): `src/components/settlementDetail/SettlementDossierHero.jsx`, the saved page's
wrapper takes the made page's cap (`PAGE_MAX`), centred, in read mode as in edit mode (its bottom margin kept in read
mode); nothing else on the page is touched. Its tests by name green (`settlementDossierHeroLiveState`, `dossierBarLive`,
`dossierFrameSwitch`, `loadingNarrationRatchet`: 33 of 33); the case's two saved faces green. NOT YET MEASURED IN A
BROWSER and NOT PICTURED: the saved box at 1366 is then 1,200 wide with 83 px margins by the cap's own arithmetic.

## THE STOP SENT

THE FIRST PAINT'S GZIP FIGURE (+53, Brotli -26, raw +259, all in `index`) carries, beside the table's rows and the
wash's names, `viewPage`'s one line for the Library's pages and App's one condition on main's padding: content beyond
the signed bounds, so a stop by the ruling's own words.

## FOR THE JOINER

Files outside docs: `src/App.jsx` (one condition on main's padding), `src/components/OutputContainer.jsx` (the card's
own line, and two imports of the wash's sheets), `src/config/pageBackgrounds.js`, `src/styles/siteWash.css`,
`src/styles/wash/wash-dossier.css` (generated), `scripts/generate-wash-outlines.mjs`, `e2e/dossier-ground.spec.js`,
`tests/config/viewGrounds.test.js`, `tests/config/viewPages.test.js`, `tests/build/washOutlines.test.js`,
`tests/components/createFormFrame.test.jsx`.
SHARED WITH THE BOOKMARKS' LANE (`lane/first-screen-2026-12-14`): THE CARD'S OWN LINE in `OutputContainer.jsx`
conflicts (measured on the scratch tree). The union is both classes (`lk-dossier-card dossier-ground`), the bookmarks'
`--lk-dossier-paper`, and this lane's edge by longhands (`borderStyle: 'solid', borderWidth: 1, borderColor:
'transparent'`; the shorthand would reset the border image, and that lane's sheet gives the card a hairline border the
inline colour must outweigh). THE PAPER'S EDGE AND BANDS FOR THE BOOKMARKS TO EXTEND, on the washed wrapper
`.page-wash[data-wash="dossier"]`: `--wash-paper` (the paper image), `--wash-dl`, `--wash-dr`, `--wash-db` (the bands
past the box), `--wash-dt` (the head's soft corners), `--wash-paper-slice`, `--wash-paper-band`, `--wash-paper-reach`
(the ring the card draws). The paper's colour is `--sem-page-bg`. Where the bookmarks' margin stands the dossier's band
on that side lies past the margin's outer edge (OLD-NEW.md, finds): their step 2.
SHARED WITH THE LOOK'S LANES: none of their files.

## THE CHAIR'S WORDS RECEIVED AT THE CLOSE (three messages, read 01:08 UTC on 2026-12-15; its file carries them)

1. (00:20) THE MEASURE RULED (T-32 point 7): form, bands, cases moved as form, first paint bound; ALSO: the chair takes
   the owner's pictures itself on its joined preview; a builder makes NO scratch tree and NO owner's picture, only a
   few proof pictures of the NEW ground alone on its own lane (made 1366 and 1920 top and foot, shared 1366, players'
   link 1366, phone 390), each looked at. THE MOCK IS THE TARGET: `src/components/organic/samples/look/`
   (`LookOverview.jsx :: LookFrame`) and `docs/chair/2026-12-11/eighteenth/look-frame/pictures/r2/r4-draft-as-ruled-1440.png`.
   This seat had already taken and pushed the twenty pairs (`pictures/`) before the message reached it.
2. (00:41) THE GROUND AT `429b14982d` SIGNED; THE GZIP +53 IS INSIDE THE BOUND, NOT A STOP (the STOP sent by this seat
   is withdrawn by that ruling); the pin moves by that figure alone.
3. (01:06) FOUR FINDS ON THE CHAIR'S JOINED PREVIEW, each a cure red first BEFORE the Library's unit:
   (1) ONE PAPER: on a settlement's page the card's own background and the tab panel's own ground (the wrapper with
   `minHeight: 300`, today `swatch['#FAF8F4']`) follow the look's page paper by its token, as the band now does
   (`687918be75` already floods the band with `--sem-page-bg`); prove by painted pixels across the box's edge at three
   heights a side and the foot: no step beyond the dissolve's own. (2) NO HARD SIDES UNDER THE DARK BAR: the side bands
   whole from the box's very top: this wash takes NO HEAD BAND (generator SETTINGS `dossier`: head 0). (3) THE FOOT:
   measure and propose ONE of two (the page's bottom room grown so the band dissolves above the foot bar with "Save
   with a free account" and "Buy this dossier" wholly on paper; or the band shortened to the room there is, the
   buttons wholly on the picture), two pictures side by side to the chair, BUILD NEITHER BEFORE ITS WORD. NOTE: this
   seat's `bc1091a7b0` already grew the room (179 px desk); tell the chair, and revert it if the word is the second.
   (4) not this lane's; say nothing of it in files. ALSO: the owner struck the bookmarks' margin inside the card; the
   generator is asked for a SECOND NAMED OUTLINE (a small box, three free sides, its own bands and frequency), a small
   commit of its own after find 1, its name sent to the chair.
THE LIBRARY'S UNIT (`72268fd44b`) WAS BUILT BEFORE MESSAGE 3 REACHED THIS SEAT; the chair's order puts it after the
four finds. It is a one-line change in `SettlementDossierHero.jsx`: keep it unless the chair says otherwise, and owe
its measure (the bar, the list, the controls before and after) by the ruling's condition.

## RESUME PLAN

A successor on another account starts here alone:
1. `git fetch origin lane/dossier-ground-2026-12-14`, check out its tip, `npm ci`; read COMMON-TWENTIETH, the start
   file, T-30 and T-32 (and the chair's later entries naming DOSSIER GROUND) on `lane/chair-2026-11-08`, then this file.
2. In order: the four finds of the chair's message 3 above (find 1, find 2, the foot's proposal, then the second
   outline); then the Library unit's measure; then unit 5 (by name the security folder's files that mount the page,
   the page's own tests, `tests/lint` and `tests/design` whole against the base's red titles, `e2e/arrow-header.spec.js`'s
   made-settlement case, the dropped frames of a long tab by T-30 (g)); then the proof pictures of message 1; then
   unit 6 (the close: SIGNED BY THE SEAT, FOR THE CHAIR'S SIGNING, FOR THE ONE SIGNING, NOT BUILT).
3. The browser case runs through a scratch config never committed: the repository's `playwright.config.js` with
   `launchOptions.executablePath: '/opt/pw-browsers/chromium'`, workers 1, the first two web servers, traces off.
   Builds for pictures: `node docs/chair/2026-12-08/seventeenth/rebuild-guard/tools/proofPages.mjs build --tree . --work <dir>`;
   pages set up with `e2e/support/pageProof.js` (prepare, settle, ACTIONS.forgeTown); faces asserted by name.
4. SIGNED BY THE SEAT (N-96), so far: `tests/build/washOutlines.test.js` (the law's anchor: the image's own
   declaration, `--wash-paper` for a paper outline); `tests/config/viewGrounds.test.js` (the widths three; `generate:null`
   listed on the dossier's wash); `tests/config/viewPages.test.js` (the Library's pages in ADDRESS_OF and the names);
   `tests/components/createFormFrame.test.jsx` (a made settlement on the dossier's wash). FOR THE CHAIR'S SIGNING: the
   same four, old (today's ground) beside new (the dossier's wash).
