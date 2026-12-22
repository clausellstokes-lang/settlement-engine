# FIX 7: STATE of lane/fix-lists-7-2026-12-22

Seat: FIX 7, seated by the second chair (SEAT-FIX-7.txt). Base: e7f18fd251 (lane/server-base-2026-12-22);
7db15a069c and 071a692849 of the same lane merged in, no clash. Files: 245, 251, 249.

## BUILT
- 2337cf8989 (A, 245) HELD for READER 1; READER 4 has read it, it stands: get_credit_balance from 110 and spend_credits from 192, their last bodies.
  balanceReadFaster.pglite.test.js (4 cases): 3 red without 245; four plants red, taken out.
- 934880bf10 (B, 251) HELD for READER 1: _surveyor_byok_secret from 139, its last body. The vault's entry: surveyor_byok_secret.
  makersKeyFromTheVault.pglite.test.js (9 cases): 6 red without 251; two plants red, taken out.
- 608960ec97 (C, 249) HELD for READER 1: 300 files a bucket, two restrictive rules with one count, an active account alone. One new function,
  _picture_has_room, register row USER. countOfPictures.pglite.test.js (14 cases): 13 red without 249; five plants red, taken out. The order's
  sentence in src/lib/imageUpload.js, said for a cover and by avatarUpload.js for a profile picture: tests/lib/picturesFull.test.js.
- 4715ba1ffa (B, more) HELD for READER 1: no role executes _surveyor_byok_secret; the case red without the line.
- 0ba91238dc (C, more) HELD for READER 1: the sentence is not said for a map picture; the refusal is said as before there.
- b514569322 (A, more) HELD for READER 4: the counted case's account holds 200 old spends that name no grant; red without the hint on them.
- On the merged ground the last bodies are still 110, 192 and 139. By name: the 46 files that name what is changed, 983 of 983; the chain's and
  the register's files but for the reds below.

## RED AND WHY
- migrationSequenceAll "gapless" and migrationRehearsal: the numbers 243, 244, 246 to 248 and 250 come from other lanes at the join.

## NOT BUILT, WAITING
- For the day the maps' door opens: a backdrop's file leaves with its map or its share, as a cover does; the count's sentence is then true
  for map-backdrops and is said there.

## FOR STRIKING
- (B) where the vault stands and cannot be read the function refuses; the order names the vault that does not stand alone.
- (C) the count is of stored files: a profile picture is three of them. A file already stored may be written again at the full count.
- (C) the page tells the count from another refusal by reading its own folder, in the one shared place, not on each page.

## CHOICES NOT BUILT
- (A) creditLedger, serviceAdjustCredits and accountStatusGate load the two functions from older files by roads of their own: not named, left.
- (B) docs/DEPLOY.md names the setting alone.

## RE-AIMED
- By the second chair's word, each HELD for READER 4, each loads the real text of 245, no assertion moved: 51cacfa268 creditLedgerHarness (018, 192);
  f97a5aae71 feeSchedule (018, 192); 2607e1282d creditBalanceIdorGuard (110).

## RESUME PLAN
1. Read SEAT-FIX-7.txt, COMMON-TWENTY-FIFTH.md and this file; npm ci; work at this lane's tip.
2. Every unit is built and the second chair's rulings on them are carried out. 071a692849 is merged; take a later tip of lane/server-base-2026-12-22 when the second chair names it.
3. READER 1 still reads 245, 251 and 249: cure what it finds, each in a commit of its own. This seat is closed.
