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
