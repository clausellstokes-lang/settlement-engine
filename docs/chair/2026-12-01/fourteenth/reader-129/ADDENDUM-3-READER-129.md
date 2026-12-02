# READER 129 ADDENDUM 3: STANDS WITH NAMED LIMITS on 3be789566 (the four held map-adjacent commits reverted)

Reader 129. This is the mechanical check the chair asked for at 06:41 UTC, by execution.

- **The tip:** `3be7895664c4a2bafa7dc87d69d954ddb8443394`, a plain fast-forward from `9885adc1a`.
- **Hours:** from `date -u`, 2026-12-02, 06:42 to 07:03 UTC.

## (1) The diff is the four commits inverted, plus three named moves; no seed work moved

**How I checked:**
- In a scratch worktree at 9885adc1a I inverted the four myself: the `GalleryMaps.jsx` half of 0c49dd33e, then
  `873f3fb51`, `b5f236ea2` and `9732464f1`, uncommitted.
- I compared that tree with the tip, byte for byte.

**What I found:**
- **Every source and test file is identical.** The only differences left are the lighting census, the mutation manifest
  and two docs.
- **The manifest** loses exactly U6's two entries; U1's entry changes only by a trailing comma.
- **The file lists agree.** The tip's diff names 14 files: the four commits' 11, plus those three kinds.
- **The only source files that change** are `GalleryMaps.jsx`, `gallery.js` and `galleryImportMap.js`.
- **No line of the seed work moved** (`git diff 9885adc1a 3be789566` over each path is empty):
  - the export and import code;
  - `realmName.js` and `SettlementCard.jsx`;
  - the Forge, including the Forge half of 0c49dd33e;
  - the legal pages, the kernel and the generators;
  - `public/map`;
  - every test of Addendum 2's units.

## (2) The seed tests: as at 9885adc1a

These ran at both shas: the walker, the value arm, both export files, the three import tests, the realm name and the card
line. 8 files, 43 of 43, at both.

## (3) `tests/lint` whole: the line's own four

238 files, 3,470 tests, 4 failed, by name: proseComposed A0b, proseCorpusBytes RAW and GZIP, siteCoherenceRatchet C1.

## (4) Where the four stood: reverted

The three map files are byte-identical to the line `08bbea4e7`, so the gallery map import is the line's own again. I
confirmed this by execution; what that means went to the chair by message.
