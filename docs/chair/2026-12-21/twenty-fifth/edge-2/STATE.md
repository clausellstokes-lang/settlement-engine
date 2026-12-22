# STATE of lane/edge-2-2026-12-22 (EDGE 2, under the second chair)

BASE: e7f18fd251 on lane/server-base-2026-12-22.

BUILT
- (A) 9cb51cf56b, HELD: a narration stops when its reader has gone, by the body cancelled or by the request's own signal: the calls in flight end, no part is begun, no second provider is asked, no wait for a retry is sat out, and one usage row stands for each call that went out. refundPolicy.ts is not touched.
- (B) f4c4291c1d, HELD: the longest prompt of a run is measured once, on the prompts themselves, before anything is reserved, counted, claimed or spent; above 120,000 characters the narration is refused in one sentence. What the prompts are built from is now built before the charge, so nothing stands between the charge and the stream that could need a refund.
- (D) 2c42e07f35, HELD: custom-content, construct-settlement, construct-realm, interpret-session and surveyor-autonomy count what went in whole: fresh, written to the cache, read from the cache.
- (E) c052a3bfd6, HELD: each row of a list stands in the prompt of every task that sends one.

RED AND WHY
- tests/lint/negativeAssertionAnchor.walker.test.js: 3, red on the base, each naming files this lane does not touch.

NOT FOUND
- none

NOT BUILT
- C, F, G: see the resume plan.

FOR STRIKING
- (A) at the run's own deadline too, no second provider is asked and no wait is sat out (the same signal ends both).
- (B) the sentence is the seat's: "This settlement is too long to narrate. No credits were charged." The thesis is not counted in the measure: it is not written yet, and has its own small limit.
- (D) the cached words are counted at the full rate, as generate-narrative counts them.

RE-AIMED
- none

THE CHAIN
- a hole stands in the count between 242 and 247 on this lane; it closes at the join.

RESUME PLAN
1. The order: the second chair's page SEAT-EDGE-2.txt, points A to G in that order; its private part comes by message.
2. The edge's cases: deno 2 from a scratch folder, `deno test --allow-env --allow-net --no-check --frozen <files>`; the types: `deno check --frozen <index.ts>`.
3. Next: C (247, with the reader's draft), F (MAX_BODY_BYTES in generate-narrative/index.ts), G (custom-content/paidTasks.test.ts holds the rig for all five tasks).
