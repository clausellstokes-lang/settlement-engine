# DESC-EYE — STATE (seat of the sixteenth chair)

Branch `lane/desc-eye-2026-12-06`, cut from `lane/third-join-2026-12-05` at `0183d3bc7083ee74aa0e5466da8523e95e78396e`.
A finding reached this seat by message; its particulars are not written here (the repository is public).

## The guarantee

On a players' page, a house whose description the share hides prints no description line.

## Built

- `tests/security/houseDescEyeClosed.test.jsx`: 66 births (eleven of each tier, thorp to metropolis), the players' page as
  served (`toPublicSafe` then the share's veil), the Institutions tab and the search's house card mounted with
  `publicDossier`. Case 1: the guarantee (under a closed eye a card prints nothing, or the house's crisis mark alone, which
  is its state and not its description). Case 2: a shown description still prints its own line, at rest, with the eye
  open, and as the one card a closed eye spares.
- The cure, one function in `src/components/new/tabs/InstitutionsTab.jsx` (`institutionDescription`): a reader's page prints
  the house's own line or none.

## Proven (CONFIRMED = executed)

- CONFIRMED: the test is red (both cases) on the base tip's file and green with the cure.
- CONFIRMED: the mutant (the cure's one line removed) reds both cases; the file restored byte for byte (sha256).
- CONFIRMED, byte for byte on the same 66 births, base against cured, rendered HTML: the owner's Institutions tab, the
  players' tab at rest, the players' tab with the eye open, the players' search at rest and with the eye open, the players'
  Defense tab: 0 of 66 pages differ.
- CONFIRMED, gates against the base tip, by name (each whole, `sh scripts/gate-tail.sh`): `tests/security` base 2393 passed
  and 1 skipped, cured 2395 passed and 1 skipped (the two new cases), both exit 0; the tab's own tests (29 files naming
  `tabs/InstitutionsTab`) 242 of 242 on both; `tests/lint` 14 failed on both, the same 14 names (no new red, none gone).
  The first cured lint run showed two new names, both this lane's own test file: its manifest row
  (`scripts/mutation-coverage-manifest.json`, a rationale entry) and its births loops (now `collectSeedFailures`); the
  re-run is the figure above.
- The new test lives in `tests/security/houseDescEyeClosed.test.jsx`; a crisis mark under a hidden description stays (it is
  the house's state, read from the stress record), and the test holds the line to that mark alone.

## Next

The chair rules on the census's remaining surface (named in the seat's report, not here).
