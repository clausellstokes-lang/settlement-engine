# FIX 8: STATE of lane/fix-lists-8-2026-12-22

Seat: FIX 8, a builder of the second chair, under the twenty-fifth chair (SEAT-FIX-8.txt). Base: e7f18fd251 (lane/server-base-2026-12-22).
Files: 244, 250, 252. All of it is HELD for READER 1 (252: READER 4 beside it).

## BUILT
- 244_limits.sql, each unit a commit, red on the base and green with its line; limits.pglite.test.js.
  60b14c6cd4 (1) a free account's active settlements are counted one call after the other.
  39f270c291 (2) a settlement is looked up among the caller's own.
  d88ca31e81 (3) a referral is asked ten times an hour at most.
  d9dddae6ba (6) a public name passes the word guard.
  3ca766a262 (7) the end of a Surveyor plan locks the profile first.
- (1), (3) and (7) tried with sessions at once on a scratch Postgres 16 holding the whole chain.

## WAITING
- (4) a stored key and (5) the count of a map's imports: built and tried, each waits for the chair's word on an existing case.

## RED AND WHY
- hostedDefaultGrants, "the USER rows a visitor may execute are the pinned set": red on the base (55 pinned, 54 there: 239 closes one).
- migrationSequenceAll "gapless", docCounts, architectureFreshness, migrationRehearsal: by the migrations' number; the holes close at the join.

## FOR STRIKING
- (1), (6): the two functions' search path gains pg_temp in the text of the file (111 set it on the live ones already).
- (3) an empty number is no try. (6) a refused name reads "That name is reserved", which the page already reads.

## SIGNED BY THE SEAT
- tests/lint/.migration-searchpath-baseline.json: two rows out (reactivate_free_settlement, update_external_name), as the guard asks.

## CHOICES NOT BUILT
- none

## RESUME PLAN
1. Read SEAT-FIX-8.txt, COMMON-TWENTY-FIFTH.md and this file; `npm ci`; work at this lane's tip.
2. The words of A, B and C are in the second chair's and READER 1's messages; ask the second chair for them again.
3. Next: 244 (4) and (5) once the chair has spoken; 250 (B); 252 (C) last.
