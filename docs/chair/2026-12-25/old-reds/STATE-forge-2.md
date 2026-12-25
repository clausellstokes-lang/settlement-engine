# STATE: old reds, forge-2

Lane lane/old-reds-forge-2-2026-12-25, cut from lane/join-7-2026-12-25. The list is forge-2.md beside this file.

How to run the proof again: `npx vitest run <the files of the list>` in parts side by side, three to four workers in all.
The town families: `r2r-<size>-<n>` and `r2s-<crisis>-<size>-<n>` are born as `tests/components/pageCensusWalk.shared.mjs` says,
`soak1k-<n>` as `scripts/audit/soak-review/corpus.mjs` says. "The lowest" is the lowest n that shows the case.

## Real faults

### Cured

1. A person whom a crisis brings (the outsiders' agent, the investigator) informed "for the thieves' guild" in places that have none.
   Every other card has had that line set to the place's own underworld since 2026-11-13; the people of a crisis were made on a road of
   their own that left it out. Places: r2s-infiltrated-town-6, r2s-infiltrated-thorp-8, r2r-town-72, r2r-town-80, and 10 more of 350.
   Before: "On the payroll of the thieves' guild, and tells it what they hear" (r2s-infiltrated-town-6: no guild there).
   After: "On the payroll of the local underworld, and tells it what they hear"; where there is no crime at all (thorp-8)
   "On the payroll of a powerful outside interest, and tells it what they hear". Both are words the forge had already.
   Where another card holds that secret already (r2r-town-80), the agent takes the next secret of its pool.
   File: src/generators/people/crisisPeople.js. Nothing else in those records moves (compared whole, seven places).
   Guard: tests/generators/rosterUnderworldNoName.test.js, case A4.

### Left

None so far.

## For the close

Being read.

## Two readings

- siegeUnderground: "the rung never falls" under a siege held for the named towns alone. Over 80 pairs it rises in 27, stays in 52 and falls in one
  (siege1-town-2: in peace the lord answers to the guild, under the siege another heads the hall). Read as a moved sample, not as a fault.

## What stands

See the table; every file not named there is still to do.

| File | Case | Kind | What was done |
| --- | --- | --- | --- |
