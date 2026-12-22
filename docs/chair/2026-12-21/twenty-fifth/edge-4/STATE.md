# EDGE 4: STATE

Lane `lane/edge-4-2026-12-22`, cut from 071a692849 on `lane/server-base-2026-12-22`.
Page: `docs/chair/2026-12-21/twenty-fifth/seats/SEAT-EDGE-4.txt` on the record lane.
Every commit below is HELD for READER 1.

## BUILT

- A, `log-client-error`: 8dacc0d7a3. A page's error report is counted as the other doors count.
  `countedAddress` and `readBodyWithin` moved letter for letter from `engine-generate/index.ts` to
  `_shared/rateLimit.ts`; `engine-generate` imports them.
- B, `auth-recovery`: 60f2d0152a. Its counts. `tests/security/authRecoveryCounts.pglite.test.js` is new.
- C, `engine-generate`: the commit after it. A posted town is measured before it is read: 60 entries for the five named
  lists, 250 for another list of words, 500 for a list of rows. `tests/security/enginePostedLists.test.js` is new.
  The longest lists found in towns forged with everything on: 47, 248 and 463.

## NOT BUILT YET

- D `send-email`; E `ingest-events`; F `unsubscribe`, `health`.

## RED AND WHY

- `tests/build/engineServiceCore.test.js` and four cases of `tests/build/engineServiceStoreParity.test.js`: red on the
  base; the committed edge bundle is older than the engine's source. No bundle is rebuilt on a lane.
- `supabase/functions/send-email/index.test.ts`: three cases red on the base; they pin two mails' older words.
- `tests/ui/forgotPasswordFlow.test.jsx`: five cases red on the base; no file of this lane is in it.

## NOT FOUND

- None.

## FOR STRIKING

- B: the door's address is `countedAddress(edgeClientIp(req))` where it was `guard.meta.ip`; the order names the
  address and not its form.

## SIGNED BY THE SEAT

- `supabase/functions/log-client-error/index.test.ts`: the stub answers the shared limiter's function where it
  answered a table's count; the three cases over it keep their status and their "no row".

- `supabase/functions/auth-recovery/index.test.ts`: the case of the two caps reads the last count of a call where it
  read the first; the account is counted last.

## CHOICES NOT BUILT

- None.

## RESUME PLAN

1. `npm ci`; `npm i deno@2` in a scratch folder; edge cases run with `deno test --allow-env --allow-net --no-check
   --frozen <path>` from the repository's root.
2. The private part of each point comes from the second chair by message; ask for it.
3. Next: the first point under NOT BUILT YET.
