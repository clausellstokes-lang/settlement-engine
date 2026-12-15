# ACCOUNT SHEET 1: STATE

Seat: ACCOUNT SHEET 1, a builder (SECURITY CLASS) seat of the twenty-first chair (session
session_019yED1Q88q87QZZumdG6rAK). Branch `lane/account-sheet-2026-12-15`, one writer. Pushed by the explicit refspec
`git push origin HEAD:refs/heads/lane/account-sheet-2026-12-15`; no pull request, ever.

The unit is the Account's LOOK alone (X-5 point 2 (e)), under the fast track (X-7 points 2 (c) to (i)). Its points
come by message and are named here by number alone (A1, A2 and so on), never by content. No word, no behaviour and
nothing of what the page shows of an account changes; nothing of the sign-in pop-up, its handler, the purchase's
pages, `supabase/` or `tests/security/` is touched.

## BASE

- Branch made at `485cf28e978ad089b517fd3aa19ac9a6a4096063` (THE ONE MERGE, the tip of `lane/fifth-join-2026-12-13`
  read by name at seating; checked letter for letter). Record read at `ece9d6e86314923f67f260a1446b1461f7512da3`.
- `npm ci`: exit 0.
- The three hook gates on the base, each through `sh scripts/gate-tail.sh`, at 2026-12-15 about 23:55 UTC:
  `typecheck:ratchet` exit 0; `typecheck:domain:strict` exit 0; `lint` exit 0. No red to list.

## UNITS

| unit | points | sha | state |
|---|---|---|---|
| 1 | awaited by message | | not begun |

## CHOICES MADE, FOR STRIKING

None yet.

## TO FIX AFTERWARDS

None yet.

## SIGNED BY THE SEAT (N-96)

None yet.

## RESUME PLAN (for a successor on another account)

1. Read `COMMON-TWENTIETH.md` and `COMMON-TWENTY-FIRST.md` on `lane/chair-2026-11-08`, then X-5 and every newer entry
   of `docs/chair/2026-12-15/twenty-first/CHAIR-HANDOFF-TWENTY-FIRST.md`, then the seating message under
   `docs/chair/2026-12-15/twenty-first/seats/` and the start file `prompts/START-ACCOUNT-SHEET-1.txt`.
2. Fetch this lane by name; its tip must be the sha the chair names. The base figures above stand for that tree
   (COMMON point 16 (d)).
3. As of this push the seat has reported READY and waits on the chair's message with the unit's points. The points
   are in no pushed file: a successor asks the chair for them by message.
4. The Account's files: `src/components/AccountPage.jsx` (the page, the rail's grid, the sign-out foot),
   `src/components/account/AccountNav.jsx` (the rail; the phone's tab strip), `src/components/account/AccountSection.jsx`
   (each section's card chrome), the sections under `src/components/account/`. The site's sheet is the class
   `sg-sheet` (see `src/components/PricingPage.jsx`, `src/components/HowToUse.jsx`).
5. When the chair says THE SECOND MERGE is pushed: merge `lane/fifth-join-2026-12-13` at the sha it names (a merge,
   never a rebase), settle meetings keeping both sides, run this lane's own cases, push.
