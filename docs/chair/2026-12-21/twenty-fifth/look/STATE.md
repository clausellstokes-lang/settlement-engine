# LOOK: STATE (lane `lane/look-2026-12-21`, seat LOOK 1 of the twenty-fifth chair)

Base: `lane/fifth-join-2026-12-13` at `9dfdb81e176e7555b9c8b749e53b877ba3c72d84` (join 27). Order: the seating
message `docs/chair/2026-12-21/twenty-fifth/seats/SEAT-LOOK-1.txt` on the record branch. Last written: see git log.

## THE LIST (in this order)

- (a) the five look rows of `census-3/OWNER-SHEET.md`, a commit each, OLD and NEW pictures at 390 by 844:
  - L1 the gold of a linked institution's name (old id i-22, i-23; new id i-14, i-15)
  - L2 the ledger's filter keeping its own sheet (old v-1, new v-1)
  - L3 the cover picture's drop zone (old v-7, new v-8)
  - L4 the picture plates' ring (old vi-2, new vi-2)
  - L5 the ink of "Saved" on the dark bar (old i-15, i-17; new i-13)
- (b) ONE-PASS.md: the census again over the base, the sheet of rows
- (c) the sheet's rows built, a commit per kind, a HELD row a commit of its own

## BUILT

- L1 `e9f7b5d2`: EntityLink's default door ink #A0762A -> #6B5340, underline the same ink at half (red first:
  `tests/ui/lookRowDoorInk.test.jsx`).
- L2 `87e87e42`: the ledger's chosen filter wears the chosen blot (class sf-blot, Button's chosen ink), its underline off;
  `.lk-ledger-filter` kept (red first: `tests/ui/lookRowLedgerFilter.test.jsx`).
- L3 `b81e43bb`: the cover picture's drop zone is a blot (sepia ink, line and fill off; dragged over, the ink deepens a
  step) (red first: `tests/components/gallery/lookRowCoverDropZone.test.jsx`).
- L4 `b68b369d`: `.sg .sg-plate-ring` border 0, background none, padding kept (red first:
  `tests/design/lookRowPlateRing.test.js`); its re-aim `10321ca5` (below).
- L5 `b5866cc0`: `.lk-db` names `--oc-entry` as `--lk-db-gold`, so "Saved" on the dark bar reads #D9B566 (red first:
  `tests/components/lookRowSavedInk.test.jsx`).
- L2 (2) `2435d012`: the chosen filter's patch reaches past its word (side padding, the same negative margin).
- THE PICTURES: `pictures/L1-old.png` .. `pictures/L5-new.png`; OLD on the base's dev server, NEW on the base plus the
  row's commit alone (L2 NEW with both its commits). 390 by 844, scale 2, but L3 at 1440 by 900 (the drop zone is not
  drawn at a phone: the Sharing form is read there). A dev server draws a "flags" button bottom left: not the product's.
  Tool: `pictures.mjs` (this folder).

- (c) P1 `ff6c7d717` (the band's word at 14 px; red first `tests/components/onePassBandWord.test.jsx`); P3 HELD, alone,
  `389fe18c6` (the share box's undefined read out; red first `tests/components/onePassShareWordsRead.test.js`).
- (b) THE ONE PASS: `ONE-PASS.md` (6 rows: P1 built, P2 for the chair, P3 HELD built, P4 HELD nothing to build, P5 not
  built, P6 for the chair); the
  census tools copied to `census/` (dev servers by `--url-e2e`, `--url-configured`; `fixes.mjs` reads census 3's table
  and the AB-8 lanes); its `FIXES.md` and `OWNER-SHEET.md`. The take's data (17 MB) is not pushed.

## RED ON THE BASE (before anything touched; by name)

- `tests/design/deepCraftKillList.test.js` (2: borderRadius, rgbaLiterals ceilings); `tests/ui/dossierBarLive.test.jsx`
  (2: (5) the owner's face; MOUNTED BY THE PAGE ALONE). Same as census-3's list.
- THE BUILT SITE DOES NOT BOOT on the base (sent to the chair 13:08 UTC): `npm run smoke:boot` red, a cycle of 12
  chunks, "Cannot access 'Kc' before initialization" (coherence-lazy); every page blank in a browser. Not mine.
  So the pictures are taken on each tree's DEV SERVER (`vite --mode e2e`), not a build.

## FOR STRIKING

- L1: the cure is EntityLink's default, so every door with no ink of its caller's moves from the gold to #6B5340, not
  "Military/Guard" alone (old: the gold, 3.62 to 1).
- L5: inside the dark bar every reader of `--oc-entry` takes the bar's gold, not the chip alone (old: #6A511F).

## CHOICES NOT BUILT

- "Canon" on the dark bar is `--oc-ink-deepest` on #1B1408 (dark on dark); not a row of the sheet.

## TESTS RE-AIMED

- `10321ca5` `e2e/gallery-listing-form.spec.js` lines 77 and 106: the ring's top border '1px' -> '0px'; cause L4.

## CLOSE (on the chair's order of 13:54 UTC)

- P2 and P6 ruled as the smallest answers (left; kept), written into ONE-PASS.md. HELD: P3 `389fe18c6`, for the second
  reader. OWED: P7 and P8 (ONE-PASS.md), the chair's rows of 12:59 UTC, not measured. The tip: this push.

## RESUME PLAN

1. Read SEAT-LOOK-1.txt and COMMON-TWENTY-FIFTH.md on the record branch, then this file.
2. `git fetch origin lane/look-2026-12-21`, check it out, `npm ci`.
3. CLOSED. Owed only P7 and P8 of ONE-PASS.md: measure on the base, add the rows, build each kind in a commit.
4. Go on with the first unit of THE LIST not under BUILT.
