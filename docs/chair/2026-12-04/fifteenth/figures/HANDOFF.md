# FIGURES: handoff (lane/figures-2026-12-05, from e32398b093), 2026-12-05

## Commits and what each guarantees
- `aacdaf11cc`: every share a players' page prints is a share of the rows that page prints, and they sum to 100; a power's standing word on a players' page is read off the share that page prints. The stamp carries its law (`publicProse.law`); a stamp of an older law reads its figure-bound rungs as absent.
- `6761973cb9`: a players' page says its shares are shares of the rows it lists (`src/data/printedFigureWords.js`, the owner's veto list).
- `20cb20f058`: a players' record at rest is veiled exactly as the veil left it (`galleryVeil.js :: withVeilMarksOf`, inside `projectShareVeil` at both returns).
- `a02bfc4f8b`: a players' page prints a share only when it can compute it from the rows it prints; where it cannot, it prints neither the rows nor the share. The old save shape (`powerBands.js :: isOldPowerShape`) passes as stored: an OPEN ITEM. Plus R2 to R4: the superset statement over every admissible hide, the withheld-row twin of the stamp, and the guard on the one hidden-power writer.
- The commit "WIP, not gated:": `tests/lib/veilMarksThroughCivility.test.jsx`, written and NOT run.

## Confirmed, and by which command (each through `sh scripts/gate-tail.sh`)
- `npx vitest run tests/security/printedFiguresOnPlayersPage.test.js tests/components/silentFamilyRenders.test.jsx tests/domain/factions/oldPowerShape.test.js tests/domain/publicProse.test.js tests/lib/printedLawOnPlayersRoads.test.js tests/components/printedFigureWordsByAudience.test.jsx`: the unit was green before `20cb20f058` (render plant since fixed and green alone).
- `npx vitest run tests/components/veiledBlockOnPlayersPage.test.jsx` and the security file's veil arm: red before the cure, green after; red again with the carry removed.
- Mutants, each red and restored: helper skipped; a fixed total; word as stored; word only where a share moved; skipped where nothing is withheld; the marks not carried; the words only on stamped pages; the words ignoring the audience.
- The pglite pair (`tests/security/traditionsPublicProse.pglite.test.js`, `tests/security/gallerySanitizer.pglite.test.js`): the stamp's law comes back from the hosted sanitizer.

## NOT run on this tip
- The whole-lane gates: `tests/security`, `tests/domain`, `tests/lint` and `tests/generators`, each whole. The first-paint and engine-chunk byte change.

## Open, in order
1. The base-versus-cured render comparison over EVERY players' tab, on 600 births, both stamp states, with the added and removed lines classed by tab. Only printed shares and standing words are intended.
2. The civility point, executed at the base (run the WIP test at `e32398b093` and on this tip); a cure only if it reds.
3. The gates above, whole; the bytes.
4. FIGURES BUILT.

## Merge points
- The players' files lane takes this tip after BUILT; the carry must stay inside `projectShareVeil` at both returns.
- The standing-words lane (lane/power-words-2026-12-05): `powerBands.js` (`isOldPowerShape` appended, verbatim on both lanes) and `printedFigures.js :: powersWithShares`. At the merge the import becomes `{ isOldPowerShape, powerWordsOfShares }`.
- The guard lane (lane/veil-guard-2026-12-05): its arms turn green on this tip.

## To resume
`git fetch origin lane/figures-2026-12-05 && git checkout lane/figures-2026-12-05`, then items 1 to 4. Read every gate through `sh scripts/gate-tail.sh`.
