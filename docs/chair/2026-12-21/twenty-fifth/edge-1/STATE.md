# EDGE 1: STATE of lane/edge-1-2026-12-22

Seat: EDGE 1, seated by the second chair under the twenty-fifth chair (SEAT-EDGE-1.txt). Base: e7f18fd251 (lane/server-base-2026-12-22).
Every commit of a cure is HELD for its second reader (READER 4 and READER 1, both).

## BUILT
- unit 1 (A) HELD: the notices of one subscription in any order leave the account the same. stripe-webhook/index.ts; the table of cases is
  stripe-webhook/noticesInAnyOrder.test.ts (19 cases, every order, each notice once and twice, the service at its end and with the notices):
  10 red on the base, 19 green; ten plants red, taken out.

## RED, AND WHY
- tests/docs/deployRunbookFreshness.test.js, "names the current migration head file": red on the base (docs/DEPLOY.md, not this seat's file).
- A hole in the migrations' count: 243 to 245 are other seats'; it closes at the join.

## SIGNED BY THE SEAT
- stripe-webhook/index.test.ts, makePauseStub and two of its cases (a pause, a resumption): the stub now answers how the subscription stands
  when it is asked; no assertion moved. Cause: unit 1.

## FOR STRIKING
- none

## NOT BUILT
- The purchase list's row for a subscription that was already over when its checkout was heard: not written, as before.

## RESUME PLAN
1. Read SEAT-EDGE-1.txt and COMMON-TWENTY-FIFTH.md; the private part comes from the second chair.
2. deno: `npm i deno@2` in a scratch folder; `deno test --allow-env --allow-net=0.0.0.0:8000 --no-check --frozen <folder>`.
3. Next: unit 2 of A with 246 (B), then the points of the second chair's message in its order.
