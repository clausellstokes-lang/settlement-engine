# NAMES WIRE: STATE (NAME POOLS 2 holds this lane)

Lane: lane/names-wire-2026-12-21, cut from lane/names-1-2026-12-20 at edfe8a0b (the chair's wiring order of about 16:50 UTC, 2026-12-21). WIRE.md and wire/ copied from lane/name-pools-2026-12-21 at 2288a7de.

## The re-check against the base (edfe8a0b)

- Every list at edfe8a0b equals the list the wire files were made against (23ad9156): no row is already in its list.
- Rows NAMES 6 took out of a list since join 27, compared after folding: 8 wire rows would put one back and are taken out of their files: NAMING_DATA.greek.maleNames Theophanes, Tryphon (279 to 277); NAMING_DATA.south_asian.settlementSuffixes abad, ganj, bagh, garh, halli, wadi (108 to 102).
- SLAVIC_FOUNDER_HOUSES is made in the code from SLAVIC_NICKNAMES; its file is not appended (it follows the nicknames).

## Built, by sha

## Red on the base (edfe8a0b), before any change

- NAMES 6's 21 files (its STATE, edfe8a0b): taken as stated, run again by name where a re-aim touches them.

## Re-aimed (the owner's signing of 19:28:49 UTC on 2026-12-20): file, old, new, cause

## Stored reference towns that go red (for the one re-record at the end; not recorded here)

## RESUME PLAN

1. Fetch lane/names-wire-2026-12-21; read the chair's wiring order (WIRE.md heads it), this file, WIRE.md.
2. Wire one list family a commit, red first: add the family's identifiers to WIRED in tests/generators/people/namesWired.test.js, see it red, append each list's wire file in order, see it green.
3. Then run the tests that draw names by name, list the reds against the base, re-aim by kind, a commit a kind; list the stored reference towns that go red.
4. Push each whole step by `git push origin HEAD:refs/heads/lane/names-wire-2026-12-21`; never the names lane, never forced, no pull request.
