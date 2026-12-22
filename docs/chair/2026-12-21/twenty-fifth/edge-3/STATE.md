# EDGE 3: STATE

Lane `lane/edge-3-2026-12-22`, cut from 071a692849 on `lane/server-base-2026-12-22`. Page:
`docs/chair/2026-12-21/twenty-fifth/seats/SEAT-EDGE-3.txt` on the record lane. Built inside the second chair's own session.
Every commit is HELD.

## BUILT

- E1, b32ae9f278, its stubs 1a59c0376b: the staff's function asks for a standing session and a standing account.
- E2, 943977803f: the staff's pages read under the staff member's own sign-in; `tests/security/staffReadsOwnSignIn.pglite.test.js` is new.
- E3, b9cbc86956, 22263a4e3b: a sign-in opens when no lock on the account is left.
- E4, 4140f666a8: a code is minted with the second key, a set of its own in `_shared/twoKey.ts`.
- E5, 8d9af5e824: a change answers with what was changed.
- E6, 5d0d9fb50c: a state that stands is not mailed again.
- E7, 0ff5b92434: an admin or a developer may set any of the four roles an account can hold.
- F1, a1d5b1fb95: accounts waiting for deletion are closed by hand with the second key, never before the promised day. The daily worker is
  as it was.
- F2, 85ab5c85d1, 29998e6393: a price run says what it saved. No price moves.
- F3, 3cc444aa41, for READER 4 too: one account, one customer, at the founder transfer's payment page. Its switch is as it was.

## RED AND WHY

- `tests/docs/deployRunbookFreshness.test.js`, the head of the migrations: settled once, at the join.
- `tests/lint/negativeAssertionAnchor.walker.test.js`, three: none names a file of this lane.

## RE-AIMED

- `supabase/functions/admin-actions/index.test.ts`: three stubs name the columns the function reads of its caller (1a59c0376b); the four mint
  cases bring the phrase and a fresh password (68635d4f36); the support case of the mint brings both keys (955f6eccc0).
- `tests/edgeFunctions/adminActionTwoKeyWalker.test.js`: the list learns the mint's own set (65ac33dfb6).
- `tests/edgeFunctions/sessionGateCensus.test.js`: the list gains the staff's function (in b32ae9f278).
- `supabase/functions/account-actions/index.test.ts`: the cases of a closing by hand bring the second key (058186a70c).

## FOR STRIKING

- The phrase of a mint: "MINT A CODE". The phrase of a closing by hand: "CLOSE ACCOUNTS".

## NOT BUILT

- The founder transfer's road, the staff's purchase list, an address found by a part of it, the pages of the warning letters: on the
  chair's list "after the opening".

## AT THE JOIN

- `src/lib/authSecurity.js` goes out with the page before the staff's function does.
- E2 and E1 go out with 256.

## RESUME PLAN

1. The readers' words on the commits above; each cure a commit of its own on this lane.
2. The edge's cases: deno 2 from a scratch folder, `deno test --allow-env --allow-net --no-check --frozen <folder>`.
