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
- `pictures.mjs` (this folder): the tool of the OLD and NEW pictures, at 390 by 844, scale 2.

## RED ON THE BASE (before anything touched; by name)

- `tests/design/deepCraftKillList.test.js` (2: borderRadius, rgbaLiterals ceilings); `tests/ui/dossierBarLive.test.jsx`
  (2: (5) the owner's face; MOUNTED BY THE PAGE ALONE). Same as census-3's list.
- THE BUILT SITE DOES NOT BOOT on the base (sent to the chair 13:08 UTC): `npm run smoke:boot` red, a cycle of 12
  chunks, "Cannot access 'Kc' before initialization" (coherence-lazy); every page blank in a browser. Not mine.
  So the pictures are taken on each tree's DEV SERVER (`vite --mode e2e`), not a build.

## NOT FOUND / NOT BUILT / FOR STRIKING / CHOICES NOT BUILT

- (none yet)

## TESTS RE-AIMED

- (none yet)

## RESUME PLAN

1. Read SEAT-LOOK-1.txt and COMMON-TWENTY-FIFTH.md on the record branch, then this file.
2. `git fetch origin lane/look-2026-12-21`, check it out, `npm ci`.
3. Go on with the first unit of THE LIST not under BUILT.
