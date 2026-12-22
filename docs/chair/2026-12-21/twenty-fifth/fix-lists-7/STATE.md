# FIX 7: STATE of lane/fix-lists-7-2026-12-22

Seat: FIX 7, seated by the second chair (SEAT-FIX-7.txt). Base: e7f18fd251 (lane/server-base-2026-12-22). Files: 245, 251, 249.

## BUILT
- 2337cf8989 (A, 245) HELD for READER 1 and READER 4: get_credit_balance from 110 and spend_credits from 192, their last bodies.
  balanceReadFaster.pglite.test.js (4 cases): 3 red without 245; four plants red, taken out.
- 934880bf10 (B, 251) HELD for READER 1: _surveyor_byok_secret from 139, its last body. The vault's entry: surveyor_byok_secret.
  makersKeyFromTheVault.pglite.test.js (9 cases): 6 red without 251; two plants red, taken out.

## RED AND WHY
- On the base, without this lane's files: hostedDefaultGrants (the pinned visitor's set, 54 against 55), migrationSequenceAll "gapless"
  and migrationRehearsal (the numbers 226 to 230, 235, and here 243, 244, 246 to 250: they close at the join).

## NOT BUILT, WAITING
- C (249).

## FOR STRIKING
- (B) where the vault stands and cannot be read the function refuses; the order names the vault that does not stand alone.

## CHOICES NOT BUILT
- (A) creditLedgerHarness, feeSchedule and creditBalanceIdorGuard load the two functions from 018, 110 and 192: not re-aimed at 245.
- (B) docs/DEPLOY.md names the setting alone.

## RE-AIMED
- None.

## RESUME PLAN
1. Read SEAT-FIX-7.txt, COMMON-TWENTY-FIFTH.md and this file; npm ci; work at this lane's tip.
2. Take the second chair's new tip of lane/server-base-2026-12-22 by a plain merge; take each restated function from its last body there.
3. Build C (249); its private part is in the second chair's message.
4. Cure what READER 1 and READER 4 find, each in a commit of its own.
