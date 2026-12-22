# STATE of lane/edge-2-2026-12-22 (EDGE 2, under the second chair)

BASE: e7f18fd251 on lane/server-base-2026-12-22.

BUILT
- (A) 9cb51cf56b, HELD: a narration stops when its reader has gone, by the body cancelled or by the request's own signal: the calls in flight end, no part is begun, no second provider is asked, no wait for a retry is sat out, and one usage row stands for each call that went out. refundPolicy.ts is not touched.

RED AND WHY
- none

NOT FOUND
- none

NOT BUILT
- B to G: see the resume plan.

FOR STRIKING
- (A) at the run's own deadline too, no second provider is asked and no wait is sat out (the same signal ends both).

RE-AIMED
- none

THE CHAIN
- a hole stands in the count between 242 and 247 on this lane; it closes at the join.

RESUME PLAN
1. The order: the second chair's page SEAT-EDGE-2.txt, points A to G in that order; its private part comes by message.
2. The edge's cases: deno 2 from a scratch folder, `deno test --allow-env --allow-net --no-check --frozen <files>`; the types: `deno check --frozen <index.ts>`.
3. Next: B (generate-narrative/index.ts), then C (247), D, E, F, G.
