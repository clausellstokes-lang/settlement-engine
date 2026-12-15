# LOOK SITE 1: STATE

Lane `lane/look-site-2026-12-14`, made at `8499a78d995504c3325956cc105f87f9efa68ce4` (the fifth join's tip, read by
name at 02:01 UTC on 2026-12-15). Start file `docs/chair/2026-12-14/twentieth/prompts/START-LOOK-SITE-1.txt` on the
chair's record (sha256 `932688b8...c05f3`), under `COMMON-TWENTIETH.md` and `prompts/LOOK-ALL-COMMON.txt`; the picture
rule is T-32 point 3. Written 02:28 UTC on 2026-12-15.

## UNITS

| unit | what | state |
|---|---|---|
| 1 | the shared button's corners squared (`src/components/primitives/Button.jsx`) | BUILT, this commit |
| 2 | the Library: a sample's mark as a word, the stripe gone | not begun |
| 3 | the Gallery: the control of segments, the filter's chips, the strip | not begun |
| 4 | Home: the pills as words, the demonstrations square and without shadow | not begun |
| 5 | the walk of the pages the chair could not open signed out: a table by message first | not begun |

## UNIT 1, THE SHARED BUTTON

- The button is square on every page of the site: `borderRadius: (iconsOn || launch) ? R.sm : 0`.
- KEPT ROUNDED, by the radius token, unchanged: inside the Realm map's subtree (the one icons-on Provider, in
  `src/AppViews.jsx`, so the map's look does not move) and on the launch skin (the owner's ruling). Every map-side
  button is behind the closed Realm door today, so no picture of the map can be taken; the keep is pinned by a case.
- The radius and shadow tokens are not changed. No file under `src/components/map` is touched.
- Tests: `tests/components/lookSiteButtonCorner.test.jsx` (new, 3 cases): red on the base (the square case), green
  after; a plant dropping the map keep reddens the map case; restored, sha256 equal.
- THE CHAIR'S RULING (message of 02:27 UTC on 2026-12-15, after this seat's stop): the two stored byte captures of the
  button's markup each gain one declared normalization on the capture side only (the shared button's
  `border-radius: 4px; --sf-btn-bg:` read as `0px`), with a positive arm each. The stored base
  `tests/components/helpPopoverName.base.json` and every capture in `editorHalo.test.jsx` stay byte for byte. A plant
  (the corner put back to four in `Button.jsx`) reddened both positive arms; restored, sha256 equal.
- Named runs after: the 22 files that name the button or a corner, the three files above and four design files: the
  only reds are the base's own (FOR THE JOINER).

## SIGNED BY THE SEAT (N-96) AND BY THE CHAIR

| file | old | new | cause |
|---|---|---|---|
| `tests/components/helpPopoverName.test.jsx` | compares `BASE[topic]` | compares `BASE_NOW(topic)`, the base with the shared button's corner read as `0px`; header paragraph and one positive case added | signed by the twentieth chair, 02:27 UTC 2026-12-15 |
| `tests/components/primitives/editorHalo.test.jsx` | header "ONE TOKEN IS NORMALIZED, AND ONLY ONE"; A2a, A2b compare `CAPTURE.sheet*.*` | header "TWO TOKENS ARE NORMALIZED, AND ONLY TWO, EACH NAMED"; A2a, A2b compare `squareButtonCorner(CAPTURE.sheet*.*)`; positive arm A2c added | signed by the twentieth chair, 02:27 UTC 2026-12-15 |
| `src/components/primitives/Button.jsx` | the map and the launch skin kept rounded | (choice between two readings) the map's look read as the icons-on subtree; the launch skin read as keeping its rounded edge | the cheaper reading that moves neither |

## FOR THE JOINER

- Files outside docs: `src/components/primitives/Button.jsx`; `tests/components/lookSiteButtonCorner.test.jsx` (new);
  `tests/components/helpPopoverName.test.jsx`; `tests/components/primitives/editorHalo.test.jsx`.
- RED ON THE BASE, THE SAME BEFORE AND AFTER THIS LANE, NOT CURED HERE (the chair's ruling): 
  `tests/design/deepCraftKillList.test.js` (borderRadius 78 over 77, boxShadow 60 over 59);
  `tests/components/phoneChromeFloor.census.test.js` (2 cases); `tests/ui/peopleRollProves.test.jsx` (1 case, the
  live card's store fields); `tests/components/createFormFrame.test.jsx` (1 case, a 20 s timeout under a 22-file run).

## FOR THE READER

No surface of this lane prints a reader's face of a dossier. The shared button is drawn on readers' pages; only its
corner moves.

## FOR THE ONE SIGNING

Nothing yet: no size, pin or first-paint figure moved in unit 1 (one style value in a file of the first paint).

## NOT BUILT, BY NAME

Units 2 to 5.

## RESUME PLAN

1. Fetch `lane/look-site-2026-12-14` and the chair's record; read COMMON-TWENTIETH, LOOK-ALL-COMMON, the start file,
   T-21 to T-25, T-31 point 6, T-32 points 3 and 4, and every entry that names LOOK SITE.
2. `npm ci`. The base's figures are those above (COMMON point 16 (d)).
3. Unit 2, the Library: find the sample's card (the pill "SAMPLE" and the stripe) under `src/components/library/`;
   the mark becomes a word in the kit's small capitals, the stripe goes, the hairline stays. Red first in a test file
   of this lane's own; run by name the tests that name the card. Then units 3, 4, 5 in order.
4. Pictures: at most four a unit, of the new form only, in the site's own faces (wait for the faces and assert them by
   the names `src/index.css` gives them); `OLD-NEW.md` in words.
5. Push by `git push origin HEAD:refs/heads/lane/look-site-2026-12-14`; never a pull request; the sha to the chair
   in one line.
