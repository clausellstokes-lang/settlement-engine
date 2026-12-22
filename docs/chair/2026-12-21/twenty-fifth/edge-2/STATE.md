# STATE of lane/edge-2-2026-12-22 (EDGE 2, under the second chair)

BASE: e7f18fd251 on lane/server-base-2026-12-22; its tip 7db15a069c taken by a plain merge, ed6424a9a1.

BUILT
- (A) 9cb51cf56b, HELD: a narration stops when its reader has gone, by the body cancelled or by the request's own signal: the calls in flight end, no part is begun, no second provider is asked, no wait for a retry is sat out, and one usage row stands for each call that went out. refundPolicy.ts is not touched.
- (B) f4c4291c1d, HELD: the longest prompt of a run is measured once, on the prompts themselves, before anything is reserved, counted, claimed or spent; above 120,000 characters the narration is refused in one sentence. What the prompts are built from is now built before the charge, so nothing stands between the charge and the stream that could need a refund.
- (D) 2c42e07f35, HELD: custom-content, construct-settlement, construct-realm, interpret-session and surveyor-autonomy count what went in whole: fresh, written to the cache, read from the cache.
- (E) c052a3bfd6, HELD: each row of a list stands in the prompt of every task that sends one.
- (A, second part) 89e58a4f1b, HELD: a call cut short is counted at what the provider reported of it, else at no less than it can have cost; the run is kept alive to its last step, so that this is written. The credits of a run from which nothing arrived go back, as before.
- (C) c5ee09e18b, HELD: migration 247, applied by no seat: each account has a day of its own, in 086's body, its two numbers in system_config.
- (F, first part) 51b45d0ab1, HELD: the fence's marks are taken away in one pass; the same text, on 600,000 built strings here and 100,000 in the lane's case.
- (F) 0bee5bd871, HELD: a narration's request may hold 1 MiB; a real town of every size, with its campaign's words, its chronicle and its earlier narration, fits it and the longest prompt.
- (G, first part) 3a766eed9e, HELD: an id over 200 letters or a vocabulary over 8 KB is refused (custom-content, construct-settlement, construct-realm); in all five tasks: what is reserved is for every call that may be made, the audit row names the slices that were sent, the scope's name stands inside the fence, "your provider key" is said only of the maker's own, and credits that could not be given back are said to be so, there and in a narration.
- (A) d0420231a5: the case the second reader asked for: a part whose turn comes after the stop asks nobody and adds no row.
- (F, last part) 1cfcf73497, HELD: a forged city, a forged metropolis and a progression of each, through the handler; at the limit a request is taken, one byte over it is refused before anything is reserved, in the sentence of (B).
- (G, last part) ba6eba2a32, HELD: two presses of one narration under way carry one key, and the server makes it once; a spend that was refused leaves its key free. aiSlice.js needed no line: it already asks again, after its one wait, whether another run began.
- (C, second part) 57b6448984, HELD, migration 247 still: a developer and an admin have the second number; a refusal says whose day was full. (C, third part) 7f0ad97c34, HELD: a narration says so in its own sentence; the second reader's four cases of a call cut short.
- (G, third part) 570d80d751, HELD: interpret-session and surveyor-autonomy have the limits of the other three, interpret-session sends 24 slices at most; the settlements' names stand inside surveyor-autonomy's fence; an account's own full day in its own sentence, in all five tasks.
- (G, fourth part) 2342427d99, HELD: where credits could not be given back, no door and no line beside it says that nothing was charged, in the five tasks and in a progression.
- (F, the number) 3a38f274b1, HELD: 2 MiB.
- (H) 27548bf53e, HELD: Build reads the vocabulary the page sends. (K) 1c5a0ed3a9, HELD: Revise is accepted. One case runs both sides' own code for each: tests/edgeFunctions/buildAndRevise.test.js.
- (I) fa32922307, HELD: the flag of a call past its size is asked without the part read from the cache; the row counts all of it.
- (J) 171cc1f9cc, HELD: duration_ms is written in the five tasks; custom-content and surveyor-autonomy count their model at its own rate. No price a maker pays moves.
- (L) bbfc219f50, HELD: an own key comes back into use after a good answer, in all eight tasks, by one helper: _shared/ownKeyHealth.ts.
- (M) 41d2546c1a, HELD: ai-analyst, interview, parley and generate-chronicle look whether a refund landed before they say so, and say an account's own full day in its own sentence with 429. No price, reservation or order of steps moves.

MEASURED, WHAT THE SITE ITSELF SENDS AT ITS LARGEST
- vocabulary, in bytes: custom content 34, construct 1,323, interpret 1,191, autonomy 5,485 without its settlements; the settlements are held by the length of their ids alone, and 500 of them are named to the writer.
- slices: every section of every brief together is 22; an id is 19 letters.

RED AND WHY
- tests/lint/negativeAssertionAnchor.walker.test.js: 3, red on the base, each naming files this lane does not touch.
- tests/security/hostedDefaultGrants.pglite.test.js: 1, red on the base: the pinned set of functions a visitor may execute counts 55, the ground holds 54 (one was dropped by 242); the second chair's 071a692849 on the ground cures it at the join.
- tests/components/surveyorConstructionPanel.test.jsx: 3, and tests/store/personRenameAiCopyServerBar.test.js: 2, each red on the base by the same names.
- tests/docs/docCounts, tests/docs/architectureFreshness, tests/ops/migrationRehearsal, tests/lint/netCurrentExtractorAnchor.walker: red on the base.

NOT FOUND
- none

NOT BUILT
- surveyorConstructionPanel's three reds are the page's: the second chair carries them.

FOR STRIKING
- (A) at the run's own deadline too, no second provider is asked and no wait is sat out (the same signal ends both).
- (B) the sentence is the seat's: "This settlement is too long to narrate. No credits were charged." The thesis is not counted in the measure: it is not written yet, and has its own small limit.
- (D) the cached words are counted at the full rate, as generate-narrative counts them.
- (C) an account has paid when a line of money_events says so (paid, above nothing, and not money paid out to it or given back).
- (F) MAX_BODY_BYTES: OLD 256 KiB, NEW 2 MiB; above it OLD "Request body too large", NEW the sentence of (B).
- (G) the key lives while its narration runs, and no longer: a press after any ending has a key of its own.
- (G) the sentence is the seat's: "The request was not completed, and its credits were not returned. Write to Support and give this code: ...". A failure of the site's own key reads "The request couldn't be completed, so nothing was charged. Please try again.", a sentence that stood.
- (G) interpret-session: OLD every slice, NEW 24, the rest told as left out. surveyor-autonomy: OLD every settlement of the Library named, NEW 500.
- (C) the two sentences: "You have reached today's limit for narration. Try again tomorrow." and "You have reached today's limit for this task. Try again tomorrow.", the second with 429 in place of 503.
- (G) a progression whose credits could not be given back: OLD "Progression thesis failed. No new credits were charged.", NEW "The settlement was not narrated. Try again."
- (K) the words Revise sends the writer are the seat's: "Correct this settlement's config, changing only what its misses ask for. ... Its misses: ... came out low and should be high."
- (M) generate-chronicle to staff, who are charged nothing: OLD "Chronicle generation failed. Your credits were refunded.", NEW "Chronicle generation failed."

RE-AIMED
- (F, first part) 53ddf21ebf: tests/edgeFunctions/contracts.test.js, two cases: OLD they read the words of the loop and ran a copy of it, NEW they run the function itself.

THE CHAIN
- whole from 001 to 242 on this lane; 243 to 246 come from their seats at the join, then 247.

RESUME PLAN
1. The order: the second chair's page SEAT-EDGE-2.txt, points A to G in that order; its private part comes by message.
2. The edge's cases: deno 2 from a scratch folder, `deno test --allow-env --allow-net --no-check --frozen <files>`; the types: `deno check --frozen <index.ts>`.
3. A to M are built. Left: the two readers' words on the held commits, and what they ask.
