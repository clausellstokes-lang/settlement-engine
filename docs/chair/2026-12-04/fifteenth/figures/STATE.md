# FIGURES: state (lane/figures-2026-12-05, from e32398b093)

The seat FIGURES 2 took the lane over at ecd1c64994d7 on 2026-12-05 (the predecessor's scratch is lost). CONFIRMED means
executed in this seat; UNVERIFIED otherwise. Every gate below was read through `sh scripts/gate-tail.sh`.

## Commits of this seat
- acc3c31471: the civility point measured; its WIP test leaves (item 2).
- 6bf34f4f3e: the 6i and 6h arms read the shares a players' page prints (the chair's seven `tests/security` reds).
- 2fa8e0a811: the players' figures read no retired grouping (`tests/lint/noLegacyFactionReaders` red on this lane only).

## Item 1: the base-versus-cured render comparison (CONFIRMED; one sentence held with the chair)
- 600 births (thorp, hamlet, village, town, city, metropolis × 100; seeds `figcmp-<tier>-<i>`), each players' page at rest
  (`lib/gallery.js :: atRestDossier`), stamped and unstamped, 19 players' tabs, every fold opened: 22,800 pages on the base
  e32398b093 and 22,800 on ecd1c64994d7. No page threw on either. The births are byte-equal on 600 of 600.
- Pages with a moved line: Economics 1,200 (every town, both states), Power 1,200 (every town, both states); the other 17
  tabs: none.
- Every moved line on Power, and all but 30 on Economics, pairs with a line that differs only in a figure, a standing word,
  or the three strings of `src/data/printedFigureWords.js`.
- The 30: one sentence in 15 towns, stamped Economics only. The income-mix rung of the stamp moves band ("a broad spread"
  to "two or three sources") because the leading share the page prints crosses 20 (16 to 19 on the base, 20 to 28 on the
  tip). On the tip that sentence agrees with the share the page prints. Sent to the chair as a STOP; nothing cured; the
  ruling is awaited.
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
  `printedFigureWords.js`); the +1 arm's hard-coded "total 184 exceeds reviewed ceiling 183" no longer fires.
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

## The chair's ruling SENTENCE FOLLOWS THE FIGURE (02:36 UTC on 2026-12-06), terms in progress
- Term 1 (the income-mix sentence): not a defect, nothing cured; 15 of 600 towns, stamped Economics only, go to the owner
  as a named consequence. The pin over the 600 births: NOT YET BUILT.
- Term 2 (a roster with no figure): STOPPED, a finding (CONFIRMED by execution). A minimal hand-built town whose powers
  carry no figure gives, on both page states, byte for byte the page of the same town with an empty roster. A BORN town
  (figures-town-0) with `power` removed from every row does so unstamped, but NOT stamped: the stamp is composed from the
  owner's record, and its Traditions block still names powers as keepers ("It falls to the Town Council"; "falls to the
  Religious Authorities"), word for word the full roster's stamp, while the page prints no power. Nothing veiled is
  involved (the powers are silent for want of a figure, not hidden). No arm built; the chair's word is awaited.
- Term 3 (the tuning ceiling): no true home for either constant. P2 counts `src/domain` and `src/generators` and exempts
  no file or form for a numeric law stamp (`densityLaw.js`'s `DEFAULT_DENSITY_LAW_VERSION = 1` is counted; `seatLaw.js`'s
  list form is only unmatched by the pattern, and moving to it would be dodging the count); no constant in the tree means
  the whole of a percentage. Both stay, NAMED for the owner's door at the join: 541 -> 543 (`WHOLE`, `PUBLIC_PROSE_LAW`).
- Term 4 (the prose-numerics fall): banked by the baseline's own door in 83b9266b91: 183 -> 182, percentToken 43 -> 42,
  the one removed row reviewed, 15 pure line re-addresses (identical on e32398b093), none added; the +1 arm re-pointed
  (183 exceeds 182); a planted +1 leak in src reds three arms; `tests/lint/proseNumerics.test.js` 29 of 29 green.
- Term 5: writerReach's export path, the estate file count and the first-paint bytes stay NAMED (above).

## Next
The chair's word on term 2; then term 1's pin; then `tests/security` and `tests/lint` whole; then FIGURES BUILT.
