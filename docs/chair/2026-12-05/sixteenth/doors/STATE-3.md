# DOORS 3 — state

## DOORS 3 (seat of the sixteenth chair): the mark, the walker, the pages that sell

- Seat: DOORS 3, builder of the sixteenth chair
- Branch: `lane/doors-cures-2026-12-06`
- Base HEAD: `1cdf61283be4c006ddfda19b86e7abfecc80a4c4` (held at start)
- Opened: 2026-12-06 21:43 UTC
- Plants: M-1, M-2, ... (numbered in this file as they are shown red and restored)
- Sites table: `tests/helpers/doorSites/selling.js`

## PART 1, THE MARK — BUILT (2026-12-06 21:45 UTC)
- `src/components/UnderDevelopmentMark.jsx`: `UnderDevelopmentMark({ doors, ground, block })` — renders nothing while every named door is open; while any is closed, the two words of `doors.underDevelopment` as real text in a span: inherited face, size and weight, italic, `white-space: nowrap`, no capitals; `ground` 'light' (default) = `GOLD_TXT` #6A511F, 'dark' = `GOLD` #C9A24C; after the line with the theme's small gap (`SP.sm`, 8 px, inline-start); `block` sets it as its own short line under a heading (`SP.xs` above). Imports the registry, the copy and the theme only. (`block` is an addition to the chair's signature, for the look's "under a heading" clause.)
- Test `tests/components/underDevelopmentMark.test.jsx`: 7 of 7 green (CONFIRMED).

| plant | fault | red (CONFIRMED, restored by sha256) |
|---|---|---|
| M-1 | the mark never renders | 4 of 7 (every closed arm) |
| M-2 | the mark ignores the registry (always renders) | 2 of 7 (both opened arms) |
| M-3 | two doors: shows only when EVERY door is closed | 1 (two doors, one opened) |
| M-4 | dark ground takes the light token | 1 (dark ground) |
| M-5 | light ground takes the theme's gold | 1 (one closed door, gold text on light) |

## PART 2, THE WALKER and PART 3, THE ROWS — BUILT (2026-12-06 21:52 UTC)
- Walker `tests/components/doorSites.walker.test.js` (4 arms) reads every table in `tests/helpers/doorSites/`; table `tests/helpers/doorSites/selling.js` (8 rows). Row arms `tests/components/sellingDoors.test.jsx` (17 arms: a closed and an opened arm per site, one file for all of this seat's sites). Shared map `src/components/pricing/closedLines.js` (the selling lines that name a closed thing, keyed by their words).

| plant | fault | red (CONFIRMED, restored by sha256) |
|---|---|---|
| M-6 | a row whose file does not ask | walker 1 (row's file asks) |
| M-7 | a file that asks, in no table | walker 1 (file in a table) |
| M-8 | an unknown door name | walker 1 (known doors) |
| M-9 | tier cards: no mark | sites 1 |
| M-10 | comparison rows: no mark | sites 1 |
| M-11 | task menu: no mark | sites 1 |
| M-12 | teaser: no mark | sites 1 |
| M-13 | save meter: pitch never withheld | sites 1 |
| M-14 | save meter: withheld only when BOTH doors closed | sites 1 |
| M-15 | save meter: pitch always withheld | sites 1 (opened arm) |
| M-16 | ladder: no mark | sites 1 |
| M-17 | landing: See Cartographer never withheld | sites 1 |
| M-18 | landing: See Cartographer always withheld | sites 2 (both opened arms) |
| M-19 | landing: no mark under the heading | sites 2 |
| M-20 | landing: no mark on the closer line | sites 2 |
| M-21 | landing: no mark at the waypoint | sites 2 |
| M-22 | seo: clause always withheld | sites 1 (opened arm) |
| M-23 | seo: clause never withheld | sites 1 |
| M-24 | closedLines loses a keyed line | sites 2 (drift arm, tier cards) |
