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
  b5249e7a59, f1d33cce33 (4) a stored key has a known provider, a length and an active account; its re-aim first.
  e9aaedc254, 8a17cd8ca9, 1087ec4523 (5) the count of a map's imports is the server's own; its two re-aims after it.
- (1), (3) and (7) tried with sessions at once on a scratch Postgres 16 holding the whole chain.
- 250_the_counts.sql, each unit a commit, red on the base and green with its lines; theCounts.pglite.test.js.
  d85162d8a3 (1) the night's count is grouped by the word it writes.
  349a7970e2 (2) the trend reports read numbers alone where they add and average.
  ae9f3050b9 (3) the saves and the credit spends are counted where they are kept.
  737383d652 (4) a limit in the settings is read whatever its size.
- (250) 20,000 ordinary events of eight kinds: the night's count and every report answer the same rows before and after.
- Every line of both files has a plant that reds its case, taken out.
- f9a6d5071b: the merge of the server ground (7db15a069c). No clash; none of its files states a function of 244 or 250.

## WAITING
- hostedDefaultGrants, the visitor's USER set: 53, digest 00d084a9ef11f5ba982a24884ae79e450d9dbc8cc50324c5d04d0543ef28c355, by the chair's word, in a commit
  of its own once the chair's 54 (071a692849) stands on the ground and is merged here.

## RED AND WHY
- hostedDefaultGrants, "the USER rows a visitor may execute are the pinned set": the line above.
- migrationSequenceAll "gapless", docCounts, architectureFreshness, migrationRehearsal: by the migrations' number; the holes close at the join.

## FOR STRIKING
- 244 (1), (6): the two functions' search path gains pg_temp in the text of the file (111 set it on the live ones already).
- 244 (3) an empty number is no try. (6) a refused name reads "That name is reserved", which the page already reads.
- 250 (1) a word is written to 200 letters at most in the night's count. (3) a save is a settlement put in the Library that day; one deleted
  since leaves the count. (4) a limit past an integer is read as the largest one.

## RE-AIMED, BY THE CHAIR'S WORD
- b5249e7a59 surveyorProbeTierSql: a stand-in for account_is_active in its own small schema; no assertion moved.
- 8a17cd8ca9 serverOwnedColumns: a map's import is counted by the server's call; the count stays 1.
- 1087ec4523 hostedDefaultGrants, the list to 212: one row more, bump_map_import(text).

## SIGNED BY THE SEAT
- tests/lint/.migration-searchpath-baseline.json: two rows out (reactivate_free_settlement, update_external_name), as the guard asks.
- functionGrantClasses.js: bump_map_import(text) USER to SERVER (the chair's word).

## CHOICES NOT BUILT
- none

## RESUME PLAN
1. Read SEAT-FIX-8.txt, COMMON-TWENTY-FIFTH.md and this file; `npm ci`; work at this lane's tip.
2. The words of A, B and C are in the second chair's and READER 1's messages; ask the second chair for them again.
3. Next: the pin under WAITING; then 252 (C), the last; cure what READER 1 and READER 4 find, each in a commit of its own.
