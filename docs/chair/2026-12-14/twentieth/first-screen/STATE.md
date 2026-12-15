# FIRST SCREEN 2: STATE (lane `lane/first-screen-2026-12-14`)

Seat: FIRST SCREEN 2, a builder of the twentieth chair, the successor on this lane. Start file
`docs/chair/2026-12-14/twentieth/prompts/START-FIRST-SCREEN-2.txt` on the chair's record at
`b9b1db0a8b596aa4851c14bdd6d1a24f01e623dc` (sha256 `407e9a6654fd3c7a8492e23d04e38b349247b449082a913f384b77fc26f23f16`, matched
at seating). It binds with T-26 point 2 (the form, lines (a) to (j)) and point 3 (what is signed). FIRST SCREEN 1 is CLOSED; its
STATE stands whole in this file's history at `674e8530a0b27592f54e661d146730dfa8bc28ae`.

## WHERE THE LANE STANDS (23:55 UTC on 2026-12-14)
- STEP 0, THE BASE: DONE (below).
- STEP 1, THE FUNCTION (lines (a), (b), (c), (f), (g), (h), (i)) AND THE CARD'S CLIP: BUILT, red first, eight plants; the struck
  form's cases in a commit of their own (`70a3e4670`), the cure in `8c21cac62`; seven pairs of pictures in `pictures-2/`.
- STEP 2, THE LOOK (lines (d), (e)): NOT BEGUN. T-30 point 4 (b) (read at 00:00 UTC, after step 1's push): built on the site's
  wash once DOSSIER GROUND 1's lane is merged here at a sha the chair names; if the ground is not pushed, STEP 3 FIRST.
- STEP 3, THE SIDE (line (j)): NOT BEGUN.
- A QUESTION SENT TO THE CHAIR (00:01 UTC): T-30 point 4 (b) says this seat "does not change the card's edge or ground"; step 1,
  pushed before that entry was read, changes them WHERE THE BOOKMARKS' MARGIN STANDS (line (b) needs the margin unpainted: the
  card paints round the head and the column only, its left and bottom edge transparent there). Kept, or re-aimed, is the chair's
  word; nothing built on it until then.

## STEP 0, THE BASE (23:10 to 23:19 UTC), at the lane's tip `674e8530`
| What | Result |
|---|---|
| `npm ci` | exit 0 |
| `typecheck:ratchet`, `typecheck:domain:strict`, `lint` | exit 0 each |
| `tests/ui/sectionListLive.test.jsx`, `dossierRailLive.test.jsx`, `dossierFrameSwitch.test.jsx`, `frameFloatingPanel.test.jsx`, `tests/design/organicSectionList.test.jsx` | 5 files, 76 tests, green |
| `e2e/frame-floating-panel.spec.js` | 2 of 2 green |
| `e2e/frame-ribbon-shut.spec.js` | RED AT THE BASE, classed and left: its first locator `section[aria-label*="generator"]` on `/create` finds nothing on this tree (as FIRST SCREEN 1 classed it) |
Browser cases run through a scratch config pointing at `/opt/pw-browsers/chromium`, traces off, never committed.

## STEP 1 (23:19 to 23:55 UTC)
THE MEASURE THAT SHAPED THE CURE (line (b)): at the join's tip, under the margin at 1366, THREE layers paint paper, not one: the
look's sheet (`.oc-surface.lk-sl`, the frame's own), the box round the frame in `OutputContainer.jsx` (its inline ground,
`#FAF8F4`, not the card's line), and the card (inline `#FFFBF5` and its edge). The card cannot be kept to the head by its line
alone (nothing in a sheet knows how far the head runs), and a card made a stacking context would trap the dossier's fixed dialogs
(the Dialog primitive, the simulation drawer, the cascade preview) under the site's header: not done.
THE SMALLEST CHANGE FOUND, AND MADE:
- `OutputContainer.jsx` line 841, the card's own line: `className="lk-dossier-card"`, and its paper handed as one property
  (`'--lk-dossier-paper': swatch['#FFFBF5']`); its clip, its edge and its paint go to the rail's sheet. No line added.
- `dossierRail.css`: `.lk-dossier-card { overflow: hidden; overflow: clip; }` (T-24 point 2 (c): the older word first, the one rule
  of the class; the sheet is imported by `DossierRail.jsx`, which `OutputContainer.jsx` imports statically, so it loads wherever
  the card is drawn; `OutputContainer` is itself lazy, so nothing enters the first paint); the card's paper and edge (the
  page's hairline token) as before; WHILE THE MARGIN STANDS the card paints its paper and edge round the head and the column only,
  by four background layers sized from two properties the part hands it; the box round the frame paints none there (one
  `!important`, the only way past its inline ground without touching its line); the frame's sheet paints none and the column
  paints its own.
- `DossierRail.jsx`: the struck form taken out (the ground rule, shut at rest, the opening over the page, Escape, a press
  outside, a pick). The frame marks `lk-dr-frame--margin` where the rail stands open as a rail in a laid-out frame, and hands the
  card `--lk-dr-head` (the frame's top from the card's inner edge) and `--lk-dr-margin` (the column's left from it), measured as
  it opens and shuts, when the rail mounts, as the window and the card change size, and taken away at the end. A frame with no
  width (jsdom, the look's static sample mounts) says nothing, so their markup does not move.
- `dossierRail.css` desk form: where the rail's pin stands, the sheet is the join tip's grid (the margin `--lk-sl-panel`, 13rem,
  then the column); the pin in the margin's track, at its start, sticky under the header to the sheet's foot; the panel as tall as
  what it holds (its max height the window under the header, its list scrolling within, the actions whole); hidden, the join
  tip's form (the column takes the room, 2.75rem kept clear of the ribbon). Nothing to show: no pin, no track.
- Comments only: `SectionList.jsx` R3 and `sectionList.css` R3 no longer say "floating".
THE TESTS, red first: `tests/ui/dossierBookmarks.test.jsx` (new, 13 cases; 10 red at the base, 3 guarding what must not move);
`e2e/dossier-bookmarks.spec.js` (new, 2 cases; the maker's red at the base, the visitor's guarding). The maker's case, at 1366 by
768 and 1920 by 1080: the rail's right edge at the column's left; no letter, control or rule of the column under the bookmarks,
open, at two depths, or hidden; at the page's top the panel at the column's top; at two depths past where it meets the header,
its top at the header's foot; UNDER THE PANEL THE MARGIN IS THE SAME PIXELS AS WITH THE CARD NOT DRAWN AT ALL; hidden, the column
the frame's whole width; at a window 900 wide, the row and no panel. The visitor's draft: no pin, the column the frame's whole
width. Green after the cure: the new file and the five frame guards, 6 files 84 tests; both specs and `frame-floating-panel`, 4
of 4. Also green by name: `dossierBarLive`, `pageCensus.walker`, `dossierTabGroups.walker`, `versionsMount`,
`bottomAnchoredChrome.walker`, `dossierMountRegistry.walker` (`firstPaintNonJs` skipped by its own condition). Lint of the
changed files clean.
THE PLANTS, each taken out and the file's sha256 shown equal: the column in both tracks (beside: "the rail's right 233 past the
column's left 25", letters under it); the box's paint rule out (paper: "the margin under the panel is painted", both windows);
the pin not sticky (frozen: "the panel 492, the column 451", "top 0.56, the header's foot 40.8"); the hidden form's two rules out
(each alone gives the room; "the column 233+1108 in the frame 25+1316"); the margin's track for every sheet (nothing to show: the
visitor's column 990 short); the floor at 40rem (the rail standing at 900); the part ignoring "Hide" (jsdom, two cases); the clip
without `hidden` (jsdom, the clip case).
LINE (h), MEASURED, NOTHING BUILT: beside the 208 px margin, the page's column is 766 px at a window 1024 and 922 px at 1180 (the
frame 974 and 1130). No rebuilt tab is in this tree, so by the sheet's arithmetic: a rebuilt tab's page (`.lk-page`, padded 4cqi
of the frame each side, at most 2.5rem) would hold about 688 px (43.0rem) at 1024, UNDER ITS OWN 44rem DESK FORM (keyed entries,
field rows, the ledger's two lists), and about 842 px (52.6rem) at 1180, above 44rem and under the roll's 56rem third column.
LINE (i): unchanged (the list is the page's own printed heads; the actions on the maker's page alone).

## FOR THE OWNER
- The actions (and, where a page lists its sections, the list) stand beside the dossier where the column stood, never over the
  page. Below them the margin is no longer paper: the site's picture shows there, as round the dossier.
- As you scroll they rise with the page to the site's header and stay there, beside the page, to the dossier's foot.
- "Hide" folds them to the ribbon and the page takes the room, as before; the choice is remembered on a saved town's device.
- A page with nothing to show (a visitor's first town) has no margin at all. The phone is unchanged.
- NO WORD WAS WRITTEN OR CHANGED. One tone: on the maker's page, behind a notice or banner standing above the tab (when one shows),
  the paper is now the card's (#FFFBF5) where it was the content box's (#FAF8F4).

## FOR THE JOINER
FILES OUTSIDE `docs/`: `src/components/OutputContainer.jsx` (LINE 841 ONLY, the card's own line: the class and the one property
in place of the inline ground, edge and clip; no line added); `src/components/organic/DossierRail.jsx`, `dossierRail.css`,
`SectionList.jsx` (R3 comment), `sectionList.css` (R3 comment); `tests/ui/frameFloatingPanel.test.jsx`,
`tests/ui/dossierRailLive.test.jsx`, `e2e/frame-floating-panel.spec.js` (the struck form's cases, below);
`tests/ui/dossierBookmarks.test.jsx`, `e2e/dossier-bookmarks.spec.js` (new). LOOK CHROME 1's hunks in `OutputContainer.jsx` end
above the content box's comment, far from line 841.

## SIGNED BY THE SEAT (N-96)
| File | Old | New | Cause |
|---|---|---|---|
| `dossierRail.css`, the hidden form | two rules giving the room (tracks `0 1fr`; the column `1 / -1`) | kept, both; the plant takes both out, since each alone gives the room | the cheaper of two honest readings: the join tip's form kept whole |
| `--lk-sl-panel` | the floating panel's width | the margin's width (kept by name, so the list's sheet and its R3 case do not move) | the cheaper reading |

## FOR THE CHAIR'S SIGNING: THE STRUCK FORM'S CASES (commit `70a3e4670`, alone)
| File | Old | New |
|---|---|---|
| `tests/ui/frameFloatingPanel.test.jsx` | "neither sheet draws a grid track..." | re-aimed: the list's sheet no track, one block; the rail's sheet one track, only under `:has(> .lk-dr-pin)` |
| same | "ON A DESK THE PANEL FLOATS" (pin of no width, panel over the page, the ground's margin, the hairline round it opened) | LEFT |
| same | "GROUND THAT HOLDS...", "GROUND THAT DOES NOT...", "SHUT AT REST, A PRESS OPENS IT OVER THE PAGE...", "A BOX ROUND THE FRAME THAT CLIPS..." | LEFT (the struck form alone) |
| same | "OPEN AT REST IN THE GROUND, Escape and a pick leave it standing; Hide writes" | re-aimed: open at rest (no ground mocked), the same three assertions |
| same | "A READER'S PAGE WITH A LIST: the list alone floats" | re-aimed: the list alone in the panel, the same assertions |
| same | the frame's box mocked (`frameAt`) in two cases | taken out (the rule it fed is gone) |
| `tests/ui/dossierRailLive.test.jsx`, the shut form in the sheet | no `grid` in the rail's sheet; the column `padding-left: 2.75rem` alone | the join tip's: tracks `0 minmax(0, 1fr)`; the column `grid-column: 1 / -1; padding-left: 2.75rem` |
| `e2e/frame-floating-panel.spec.js`, the maker's case | its column the frame's whole width; the panel opened by a press, then pinned | the whole width asked of the visitor's draft alone; the panel pinned open at rest; "over no letter at rest" kept |

## FOR THE ONE SIGNING
The look's sample pages (`docs/samples/organic-craft/look-frame-*.html`) are not minted by this seat; written again from today's
code (in scratch only, for picture 5) 72 of them differ, most by other lanes' changes; any re-minting is the one signing's.

## NOT BUILT, BY NAME
Steps 2 and 3. A live reader's page that lists (none prints a list in this tree; jsdom holds that rail). OPTIONAL FOLLOW-UP,
named and not built: the content box's inline ground in `OutputContainer.jsx` could leave its line for the class, so the one
`!important` goes.

## RESUME PLAN (a successor on another account starts here alone)
1. Read `docs/chair/2026-12-14/twentieth/COMMON-TWENTIETH.md` and `prompts/START-FIRST-SCREEN-2.txt` on the chair's record
   (`lane/chair-2026-11-08`), then T-26 and every newer entry of `CHAIR-HANDOFF-TWENTIETH.md` naming FIRST SCREEN.
2. Fetch this lane by name, `npm ci`. The base figures above are this tree's (COMMON point 16 (d)). Browser cases: a scratch config
   outside the repository pointing at `/opt/pw-browsers/chromium`, traces off; old pictures from a worktree at `374158f6` served
   by `npx vite --mode e2e --port 5180`, new from this tree on 5173; one saved town made on 5173 and its `dnd_settlement_saves`
   carried to 5180 with the mock key `settlement_mock_auth`.
3. FIRST, the chair's answer to the question above (T-30 point 4 (b) against step 1's paint of the card), on the record. Then, if
   DOSSIER GROUND 1 is not pushed and merged here, STEP 3 BEFORE STEP 2 (T-30 point 4 (b)).
   STEP 2, THE LOOK, red first, ON THE SITE'S WASH (T-30 point 3 (g): one sheet with the dossier, no line, no shadow, no gap, free
   sides dissolving as the dossier's do) (lines (d), (e)): the panel's free sides (outer, foot, and top once it has left the head) fade the
   paper into the picture over a short measured run, no hairline, shadow or rounded corner there; every word, underline, control
   and focus ring on whole paper (a case measures it); at the page's end the panel fades out over the run in which the dossier's
   foot would carry it off, cannot be pressed or reached, returns on scrolling up, never fades with focus inside, nothing animated
   under reduced motion. Rules in `dossierRail.css`. Pictures: 1366 at the top, the middle, the very end; a close view of the
   three free sides.
4. STEP 3, THE SIDE, red first (line (j)): one key in `src/store/displayPrefsSlice.js` (two values, left the default, anything
   else reads left), its setter registered as the others; one block under the mail preferences of "Preferences" (a component of
   its own; the words of T-26 point 3); right mirrors margin, panel, join, fades and ribbon; the scroll buttons and the card of
   next steps neither moved nor covered (measure at 1366 by 768 and 1920 by 1080); `AccountPreferencesSection` stays unmounted;
   the first paint's three figures old and new (under 400 raw bytes signed).
5. Close: this file whole; the line `FIRST SCREEN 2 BUILT <sha>`.
