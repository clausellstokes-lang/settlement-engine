# RENAME 1: STATE (lane/rename-cure-2026-12-21)

Written 08:37 UTC on 2026-12-21. Lists alone. The findings (S1 to S10) were sent by the chair's second message and are
named here by label only.

## BASE

- lane made at 9dfdb81e17 (the tip of lane/fifth-join-2026-12-13), the checkout clean
- lane/powers-served-2026-12-21 at 94fc769deb taken by a plain merge: 53aad904c4 (no files met)

## RED ON THE BASE, BEFORE ANYTHING WAS TOUCHED (run by name on 53aad904c4)

- none: tests/ui/townPowersHides, townPowersPage, townPowersFreshRow, renameHidesChain, renameHidesWhole,
  powersPageClosed, tests/security/renameRoadsHiddenName, servedPowerRowKeys: 8 files, 73 cases run, 73 green
- none: tests/ui/renameHidesServed.pglite (one worker): 4 cases run, 4 green
- e2e/town-powers-rename.spec.js: red while the page is closed (ruled; not run here, not skipped)

## BY LABEL

| label | state |
| --- | --- |
| S4 | not begun (the settling run first) |
| S2 | not begun |
| S3 | not begun |
| S7 | not begun |
| S6 | not begun |
| S1 | not begun |
| S5 | not begun |
| S9 | not begun |
| S10 | not begun (a measure first) |
| S8 | not begun (settled by a run; cured only on the page's and the store's side) |

## FOR THE SECOND CHAIN FILE

- none yet

## QUESTIONS, BY LABEL

- none yet

## FOR STRIKING

- none

## THE TESTS RE-AIMED

- none

## CHOICES NOT BUILT

- none

## RESUME PLAN

1. Read the seating message, the chair's second message (the findings; ask the chair for it again, it is in no file)
   and COMMON-TWENTY-FIFTH.md on lane/chair-2026-11-08.
2. Check out lane/rename-cure-2026-12-21 at its tip; `npm ci`.
3. Take the labels in the table's order; the first "not begun" is next. For each: the case red first, the cure, a
   commit of its own, pushed alone by `git push origin HEAD:refs/heads/lane/rename-cure-2026-12-21`, this file current.
4. POWERS_PAGE_OPEN stays false. No migration, no file under supabase/, no existing case under tests/security changed.
5. Heavy database case files one at a time with `--maxWorkers=1`; read the count of cases run.
