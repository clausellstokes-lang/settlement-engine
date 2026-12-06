# FIGURES: state (lane/figures-2026-12-05, from e32398b093)

The seat FIGURES 2 took the lane over at ecd1c64994d7 on 2026-12-05 (the predecessor's scratch is lost). CONFIRMED means
executed in this seat; UNVERIFIED otherwise. Every gate below was read through `sh scripts/gate-tail.sh`.

## Commits of this seat
- acc3c31471: the civility point measured; its WIP test leaves (item 2).
- 6bf34f4f3e: the 6i and 6h arms read the shares a players' page prints (the chair's seven `tests/security` reds).
- 2fa8e0a811: the players' figures read no retired grouping (`tests/lint/noLegacyFactionReaders` red on this lane only).
- 83b9266b91: the prose-numerics fall banked by its own door (183 -> 182).
- 0eda77a2b5: the two arms of the rulings (the income mix follows the printed shares; a figureless roster reads as empty).
- 709a316e7b: the 600-birth render comparison kept in the lane's folder.

## Item 1: the base-versus-cured render comparison (CONFIRMED; the one sentence ruled SENTENCE FOLLOWS THE FIGURE)
- 600 births (thorp, hamlet, village, town, city, metropolis × 100; seeds `figcmp-<tier>-<i>`), each players' page at rest
  (`lib/gallery.js :: atRestDossier`), stamped and unstamped, 19 players' tabs, every fold opened: 22,800 pages on the base
  e32398b093 and 22,800 on ecd1c64994d7. No page threw on either. The births are byte-equal on 600 of 600.
- Pages with a moved line: Economics 1,200 (every town, both states), Power 1,200 (every town, both states); the other 17
  tabs: none.
- Every moved line on Power, and all but 30 on Economics, pairs with a line that differs only in a figure, a standing word,
  or the three strings of `src/data/printedFigureWords.js`.
- The 30: one sentence in 15 towns, stamped Economics only. The income-mix rung of the stamp moves band ("a broad spread"
  to "two or three sources") because the leading share the page prints crosses 20 (16 to 19 on the base, 20 to 28 on the
  tip). On the tip that sentence agrees with the share the page prints. Sent to the chair as a STOP; ruled not a defect
  (below).
- Income Sources shares summing other than 100, read off the rendered Economics pages: 88 of 1,200 on the base, 0 of 1,200
  on the tip.
- The later commits move no rendered line: 2fa8e0a811 removes a read of a key the public projection never serves.

## Item 2: the civility point (CONFIRMED)
- `tests/lib/veilMarksThroughCivility.test.jsx` was green at the base e32398b093 and on ecd1c64994d7. It stated something
  true: the public projection runs the civility pass before the veil records its marks, so the payload's pass after it
  makes no second copy.
- Not kept: the guard lane's `tests/security/veilMarksOnPlayersPage.test.jsx` and `veilMarksPerProducer.test.js`
  (8498e3b822) pin the same order on every producer. A mutant that leaves the civility pass to the payload's boundary reds
  that file (6 of 6 towns) and 9 tests of those two (green, 47 of 47, without it). Removed in acc3c31471.

## Item 3: the gates, each directory whole, read by name against the PDFTIP lists (CONFIRMED)
| directory | red on the tip | of them on the base's list | new |
|---|---|---|---|
| tests/security (2fa8e0a811) | 0 (2,354 passed, 1 skipped) | 0 | 0 |
| tests/domain (6bf34f4f3e) | 11 | 11 | 0 |
| tests/lint (6bf34f4f3e) | 39 | 35 | 4 |
| tests/generators (2fa8e0a811) | 16 | 16 | 0 |

- `tests/security`: on acc3c31471, 7 red (none on the base's list), exactly the chair's seven (6i x5, 6h x2). The 6i arms asserted "no percentage
  recomputed"; the ruled law re-takes each share over the printed rows, so every row is still exactly the born row and the
  figures are now pinned as literals summing to 100 (a mutant skipping the re-take reds all five). The 6h fixture's one
  power carried no figure, so the players' page printed no power; it now carries one, and the LL-8 arm still reds with the
  composed-field withholding switched off.
- `tests/lint`, the four new: `noLegacyFactionReaders` (cured, 2fa8e0a811); `proseNumerics` "a regenerated exact baseline
  cannot make an executed +1 leak green"; `tuningRegister` "no file carries more unregistered named constants" and "the
  six ceilings never rise". The last three are stored figures, NAMED below.

## Stored figures this lane moves (NAMED, not re-recorded)
- Tuning register P2: `src/domain/display/printedFigures.js` 0 → 1 (`WHOLE = 100`), `src/domain/display/publicProse.js`
  0 → 1 (`PUBLIC_PROSE_LAW = 1`); `UNREGISTERED_NAMED_CEILING` 541 → 543.
- Prose numerics: live hits 183 → 182 (`EconomicsTab.jsx:246` percentToken: the "% of income" literal moved into
  `printedFigureWords.js`): BANKED by its own door in 83b9266b91 on the chair's term 4 (no longer only named).
- Writer reach (`writerReach.walker`, already red on the base): `incomeSources on economicState` gains `json-export=R` (the
  world export imports `publicSafe.js`, which now imports `printedFigures.js`; the export calls only `toPublicSafe`, so its
  output is unchanged).
- The sovereignty lighting census's estate file count (already red on the base): 4,037 → 4,043 (the lane's six new test
  files).
- First paint (entry static closure, `vendorPdfLazy :: CLOSURE_BUDGET_BYTES`, already over on the base): raw 1,216,551 →
  1,217,042 (+491), gzip 388,927 → 389,138 (+211), Brotli 326,503 → 326,531 (+28). The lazy engine chunk: 939,664 →
  939,332 raw (−332), gzip −125, Brotli −129 (its ceiling 909,928 already exceeded on the base). engine-core +491 raw.

## Not built, by order
The old save shape (`powerBands.js :: isOldPowerShape`) passes as stored: an open item with the owner.

## The chair's rulings SENTENCE FOLLOWS THE FIGURE (02:36 UTC) and NAME IT, PIN IT (03:00 UTC on 2026-12-06)
- Term 1 (the income-mix sentence): not a defect, nothing cured. A players' page states its mix from the shares it prints:
  15 of 600 towns, stamped Economics only, move band; a named consequence for the owner, not a new wording. Pinned by
  `tests/security/incomeMixFollowsPrintedShares.test.js` (0eda77a2b5): over the 600 births the stamp's income-mix rung is the
  rung of the leading share the page prints; with the stamp's served record taken before the re-take it reds on exactly the
  15 towns of item 1; restored byte for byte.
- Term 2 (a roster with no figure): NAMED LIMIT, for the owner's open item on the old save shape: "on a save whose roster
  carries no figures, the stamped page still names its powers as keepers of traditions while its roster prints none".
  Pinned by `tests/security/figurelessRosterReadsEmpty.test.js` (0eda77a2b5): (a) a minimal hand-built town, stamped and
  unstamped, byte for byte the empty-roster page; (b) a born town with every figure removed, unstamped, byte for byte the
  empty-roster page; (c) stamped, the only differing part is `publicProse.blocks.traditions`. A default share for a
  figureless row reds all three parts. PLAUSIBLE: no hosted save carries such a roster.
- Term 3 (the tuning ceiling): the two arms "no file carries more unregistered named constants than the inventory banked"
  and "the six ceilings never rise" stay RED BY NAME, owed to the owner's signing (541 -> 543):
  - `WHOLE = 100` in `src/domain/display/printedFigures.js`: not a tunable; it is the whole every printed family of shares
    sums to, a definition of a percentage, not a value anyone tunes.
  - `PUBLIC_PROSE_LAW = 1` in `src/domain/display/publicProse.js`: not a tunable; it is the stamp's law marker, an identity
    a save carries so the page knows which law composed it.
- Term 4 (the prose-numerics fall): banked by the baseline's own door in 83b9266b91: 183 -> 182, percentToken 43 -> 42,
  the one removed row reviewed, 15 pure line re-addresses (identical on e32398b093), none added; the +1 arm re-pointed
  (183 exceeds 182); a planted +1 leak in src reds three arms.
- Term 5: writerReach's export path, the estate file count and the first-paint bytes stay NAMED (above), for the join's
  list and the owner's signing.
- The 600-birth render comparison is kept in `docs/chair/2026-12-04/fifteenth/figures/harness/` (709a316e7b), with how to
  re-run it.

## FIGURES BUILT (the gates on 709a316e7b, whole, by name; CONFIRMED)
- `tests/security`: 0 red (2,358 passed, 1 skipped).
- `tests/lint`: 36 red = 34 of the base's 35 by name + the two tuning-register arms (owed to the owner's signing, 541 -> 543).
  The base's 35th, `proseNumerics` "path + line + category + snippet debt exactly matches the committed baseline", is
  green: the baseline was banked by its door (83b9266b91).
- `tests/domain` (11, all the base's) and `tests/generators` (16, all the base's) were run whole before; no file of either
  directory changed since, and the source changed only by 2fa8e0a811 (a read of a key the players' record never carries).
