# JOIN-REDS CHECK: STATE

Reader seat of the seventeenth chair. Branch `lane/join-reds-check-2026-12-08`, cut at the join's tip
`git rev-parse HEAD` = **5d8f21c642590382221dc428b338929791104c3d** (`lane/fourth-join-2026-12-06`, "JOINER 14: the chair's
ruling on STOP (2) recorded"). Seated 2026-12-08 23:41Z (`date -u`). This seat changes no source and no test; it pushes only
this folder.

## WHAT WAS READ, AND WHERE IT STANDS ON THE JOIN

| seat | record | lane tip | on the join's tip 5d8f21c642 |
|---|---|---|---|
| JOIN-REDS 1 | `join-reds/STATE.md` | `lane/join-reds-2026-12-08` 6f7cbcb045 | merged at a639d50cb5 (parents c9d474ebd5, 6f7cbcb045) |
| JOIN-REDS 4 | `join-reds-build/STATE.md` | `lane/join-reds-build-2026-12-08` 2060482952 | merged at 8a11d9a605 (parents 1c63d4508c, 2060482952) |
| JOIN-REDS 3 and 5 | `join-reds-domain/STATE.md` + `SCAN-127-31-TABLE.md` | `lane/join-reds-domain-2026-12-08` 083a58869c | NOT merged (not an ancestor of 5d8f21c642; the joiner's STOP (2) holds every merge but the chair's named ones) |
| JOIN-REDS 2 | `join-reds-generators/STATE.md` | `lane/join-reds-generators-2026-12-08` 10506609bd | NOT merged; the lane carries that one file only |

The seating prompt names JOIN-REDS 2 as on the domain lane: it is not. Its record is on its own branch (above), read there.
Each merge adds exactly its lane's diff (`git diff --stat` of the merge against its first parent equals the lane's own diff
against its cut); the domain lane's tip differs from the join it last merged (89a900ebd9) in its own six files only.

## METHOD

Worktrees outside the checkout: `../jrc-place` (placements, the tip's build), `../jrc-plant` (plants), `../chair` (the record,
read-only); `node_modules` linked from this checkout's `npm ci` (exit 0). Every test run alone by name with vitest's JSON
reporter (`tools/run-at.sh`); probes are untracked copies dropped into a scratch tree and removed (`tools/probe-at.sh`,
`tools/probes/`); plants restored from a copy and checked by sha256 (`tools/plant.sh`); e2e by `tools/e2e-at.sh`
(Chromium, `--trace off`; the tree's Playwright 1.60.0 reaches this container's browser build through two links in
`/opt/pw-browsers`, as JOIN-REDS 4 did). The citations by `tools/citations.mjs`.

(Readings, findings and tables follow below as they are read.)

## READING 4, THE CITATIONS: `JRC STANDS`

`node tools/citations.mjs <repo> 5d8f21c642` reads every row of `words-build/parts/ABOUT.md` that differs between the join it
last merged (89a900ebd9) and the domain lane's tip (083a58869c): **32 rows**, each a citation token and nothing else. It tries
the row's old words and its new words as a run of tokens (tags kept only by their quoted values, entities and quotes folded):

| kind | rows | where read | stands by the script | stands by reading the lines | does not stand |
|---|---|---|---|---|---|
| RE-POINTED (`File.jsx:a-b`) | 8 (lines 99, 100, 102, 103, 108, 117, 118, 123) | the tip 5d8f21c642 (the three files equal at 89a900ebd9 and the tip) | 7, each by its OLD words | 1: line 123, `FoundersRoll.jsx:38-41` ("The founders" at 38, the sentence at 41; a style prop between them breaks the script's run) | 0 |
| UNLINED ("lines as read at bc60ea96bc") | 24 | the OLD citation's lines at bc60ea96bc | 21 | 3: line 107 M8 (the row prints `{16}`, `{9}` and the band list where the source holds `{CD.causal.variableCount}`, `{CD.pressures.count}`, `{CD.causal.bands.join(' / ')}`); lines 119 and 153 X-1b (the words run through `<A href>` links) | 0 |

The gate's own text and exclusions: `git diff 89a900ebd9 083a58869c -- tests/lint/` is empty. THE EYEBROW ROW (line 110, AI-e):
I AGREE with leaving it unlined. At bc60ea96bc line 347 is `<Band ... eyebrow="Where the AI fits" title="Caged by mechanism, not
by promise">`; at the tip line 263 is `<Band ... title="Where the AI fits">`: the four words are now the h2 (row AI-h's new
words), and the eyebrow the row cites was cut (its new words are struck through, BUILT). A line at 263 would record a cut
element as standing.

## READING 2, EACH CLASS IS RIGHT: `JRC AMEND` (one attribution; no unruled behaviour found under any FIGURE)

| red (seat) | laid | the landing and its ruling | shown by my execution |
|---|---|---|---|
| `townCartographyCalibration` W2 (3) | FIGURE | c6c244964 (CLOSE-7 B1(i), RULING-R24, R24b) **and 19a5855f35** (B1(i)c, G52, G60, the Furrier's district) | **FINDING (AMEND).** The three desert rows, probed field by field: at c6c244964 (and at c3cf5f65d, 072e6da09, 75f1f4742, 156b0ce489, 9d22f040e4) city 83 to 81, buildings 207 to 203, bytes 397 to 395; metropolis 98 to 95, buildings and bytes unmoved; village 15 to 14. From 19a5855f35 (and 38e92b68e7, 7d8b79401, every later landing, the tip): city 80, buildings 204; metropolis buildings 246, bytes 392. The table names one landing and says the rows move "only by houses lost": at the tip a second RULED landing re-dealt them (the city gains a building beside c6c244964's count). Both movers ruled. W3's identity holds in all three (80/80, 95/95, 14/14); the other 31 tests green at the tip |
| `worldFactRederive` A7 | FIGURE | e8304992a (NAMES-1, point 77; its body: "Named, not re-frozen") | probe at the tip, the 7 stride rows: the no-layer re-derivation equals a fresh generation 7 of 7; the fresh row equals the committed golden 0 of 7 (row 0's golden 5559e315 is also `editWorldFactResources`' pinned digest: one estate, JOIN-REDS 2's) |
| `editWorldFactResources` A2, A6 | FIGURE | e8304992a (NAMES-1) | STRONGER THAN THE SEAT: B2b2's whole code is one branch of `resolveResources.js` (its own diff, dde845c15); planted off (`false &&`), the three rows' derived, fresh and replay digests are IDENTICAL to the live step's (3445e5d3, c9c7b843, 627815b9 / e942b941, 7a13f2d2, d53eb58a): the no-edit path is unmoved and the six "new" are exactly what the header's re-capture would record. Restored by sha256 (9d770070d1fa41be) |
| `mergeLadderHeldKeys` A2, A5, A6 | FIGURE | 19a5855f35 (B1(i)c, G52, G60) | the test with its five figure lines made `expect.soft` (and one listing line), at the tip: exactly those five fail (E7 24; V-DEFENSE-INST 28; quiet 470 twice; noisy 28), every guarantee line of A2, A5, A6 holds, A1 A3 A4 A7 A8 green; at 9d22f040e4 the same probe 8 of 8. **THE JOINING TRIAL, NAMED** (the seat's PLAUSIBLE): E7 "terrain to desert" on `city|germanic|hills|road|civilized|golden-master-v3`, live `V-DEFENSE-INST`: a desert road place, the case G60's accepted residual names |
| `dossierProseManifest` (3) | FIGURE | 60075eaf5 (NAMES) and c3cf5f65d (point 117) | at the tip 17 of 20 green (unresolved 0, ambiguous 0, the covert arm, the seedless control, the provenance arm); the three red are the figure arms. Inside point 117: see THE OPEN ROWS |
| generators' eleven (JOIN-REDS 2) | FIGURES | the golden estate (60075eaf5 first, a49a1b3af last); A6 7d8b79401 | at the tip `nameHeldThroughAssembly` 6 of 7 (A1, 41 rows), `pipelinePinnedChoosers` 5 of 7 (A1, 41 rows; A6 33 for 32). No `src/generators`, `src/domain` or `src/data` file differs between 23ff6b4b62 (the tree JOIN-REDS 2 and 3 read) and the tip |
| `vendorPdfLazy` (4), `generationWorkerLazy` (1) | FIGURES | 60075eaf5 and every landing since (the bars are the owner's) | the tip built (`npm run build` exit 0), `VERIFY_DIST=1`: 51 of 55 and 10 of 11 green; only the five bars red; every lazy-boundary arm green |
| `dossierPhoneFloorAllViews` (2) | FIGURE | 6761973cb9 (FIGURES ruling ARM P, 2026-12-05) | PENDING the row diff at the tip |
| `silentFamilyRenders` | TEST'S OWN FAULT | 4f7e366395 (the AMEND of 2026-12-06): a fractional figure is read | the cure's diff: the two plants `+= 0.5` become `= Number.NaN` (income: the rows the page prints); guarantee, premise check and the four checks word for word |
| `landingFixtureForgeRoad` (a), (b) | THE SCRIPT'S FAULT | 7a0b0c124 (DOORS-DRAW path A: the vanilla stamp) | the cure's diff: the script's birth hands the pipeline `contentProvenance` with `VANILLA_CONTENT_ENVIRONMENT`, as the store does; nothing else |
| `e2e/pinned-footer` six | THE TEST'S POINTING | fbb6dbad8 (SITE-DEFECTS B, P13: the footer's pages are links) | the cure's diff: five selectors `button` to `a[href]` and a header note; every assertion word for word |
| `e2e/pinned-footer` the reveal | DEFECT OF THE WASH (the chair, 22:47Z) | a9b4c56be | THE LANE IS CURING IT: `lane/site-ground-2026-12-08` ffe61c76e0 (SITE-GROUND 6 unit 2, "the wash forms no stacking context on main"); its STATE at d8f40ec999 reads the case green at its tip. Not joined |
| `customContentTierGates` PIN 3 | THE TEST'S FAULT | a74e3ffee (DOORS-DRAW: `library?.factions`) | the cure's diff: one pattern and its example added; ALLOWED_READERS and the assertion untouched; at the tip only `EventComposer.jsx:179` spells `library?.factions` |
| `governmentNameClassifiers127` F3 | THE SCAN'S FAULT (the chair's ruling) | aa5557707 (CL-3a) | the cure's diff: `specifiersOff` empties import and export specifiers before the count; NAME, the literal regex, the word test, LISTED unchanged |
| `editDeclarations` | THE TEST'S BUDGET (ruled) | load | the cure's diff is one line: `});` to `}, 30_000);` with a comment |
| `sourceCitationIntegrity` arm 2 | THE RECORD'S CITATIONS | the rebuild of the About page | reading 4 |
| `observedShapeReaders` (2) | FIGURE, then CURED by the chair's ruling (22:00Z) | 7a0b0c124a (DOORS STOP Part 2) | the cure reads the switch once; read by me: `state` is the store's snapshot, so reading `state.config` before or after the runtime lookup gives one value. No behaviour moves |
