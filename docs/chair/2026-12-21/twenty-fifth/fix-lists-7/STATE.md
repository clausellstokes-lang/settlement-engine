# FIX 7: STATE of lane/fix-lists-7-2026-12-22

Seat: FIX 7, seated by the second chair (SEAT-FIX-7.txt). Base: e7f18fd251 (lane/server-base-2026-12-22);
7db15a069c of the same lane merged in by 639da4824e, no clash. Files: 245, 251, 249.

## BUILT
- 2337cf8989 (A, 245) HELD for READER 1 and READER 4: get_credit_balance from 110 and spend_credits from 192, their last bodies.
  balanceReadFaster.pglite.test.js (4 cases): 3 red without 245; four plants red, taken out.
- 934880bf10 (B, 251) HELD for READER 1: _surveyor_byok_secret from 139, its last body. The vault's entry: surveyor_byok_secret.
  makersKeyFromTheVault.pglite.test.js (9 cases): 6 red without 251; two plants red, taken out.
- 608960ec97 (C, 249) HELD for READER 1: 300 files a bucket, two restrictive rules with one count, an active account alone. One new function,
  _picture_has_room, register row USER. countOfPictures.pglite.test.js (14 cases): 13 red without 249; five plants red, taken out. The order's
  sentence in src/lib/imageUpload.js, said by its two roads and by avatarUpload.js: tests/lib/picturesFull.test.js (12 cases).
- On the merged ground the last bodies are still 110, 192 and 139. By name: the 46 files that name what is changed, 983 of 983; the chain's and
  the register's files but for the reds below.

## RED AND WHY
- hostedDefaultGrants, one case, the pinned visitor's set (54 against 55): the base's own, its pin follows on the second chair's lane.
- migrationSequenceAll "gapless" and migrationRehearsal: the numbers 243, 244, 246 to 248 and 250 come from other lanes at the join.

## NOT BUILT, WAITING
- Two questions sent to the second chair by message, (B) and (C); no unit waits on them.

## FOR STRIKING
- (B) where the vault stands and cannot be read the function refuses; the order names the vault that does not stand alone.
- (C) the count is of stored files: a profile picture is three of them. A file already stored may be written again at the full count.
- (C) the page tells the count from another refusal by reading its own folder, in the one shared place, not on each page.

## CHOICES NOT BUILT
- (A) creditLedgerHarness, feeSchedule and creditBalanceIdorGuard load the two functions from 018, 110 and 192: not re-aimed at 245.
- (B) docs/DEPLOY.md names the setting alone.

## RE-AIMED
- None.

## RESUME PLAN
1. Read SEAT-FIX-7.txt, COMMON-TWENTY-FIFTH.md and this file; npm ci; work at this lane's tip.
2. Every unit is built. 7db15a069c is merged; take a later tip of lane/server-base-2026-12-22 when the second chair names it.
3. Cure what READER 1 and READER 4 find, each in a commit of its own.
