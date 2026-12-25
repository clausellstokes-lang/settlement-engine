# SLIPS PLACE: STATE

Lane `lane/slips-place-2026-12-25`, cut from `lane/join-7-2026-12-25` at 83a364e43b (the lists on top: ccb8a3b1). The list is place.md beside this file.
Numbers 16, 29, 31, 40 and 43 are lines of "What they say" and belong to another builder.

## What stands
1. Feasts (87, 167, 204, 211, 251): a rite kept for two weeks takes the lead of its own pool that says no length
   (`src/data/traditionDescriptionTable.js :: LEADS_OVER_TWO_WEEKS`, read in `src/domain/traditions/traditionDescription.js`); a culture's word for a
   season's weather keeps to that season (`src/domain/traditions/genesis.js :: inSeason`). No draw moves. Test: `tests/domain/traditionTwoWeeks.test.js`.

## What is next
The words of a size, the houses beside the culture's first line, history, the house of worship, one house or many, a house beside its services; then the sweep.

## Red, and why
Nothing known.

## New sentences
1. "A feast kept by custom" (the lead of a feast of two weeks, Traditions)

## How to run the proof again
`npx vitest run tests/domain/traditionTwoWeeks.test.js`
