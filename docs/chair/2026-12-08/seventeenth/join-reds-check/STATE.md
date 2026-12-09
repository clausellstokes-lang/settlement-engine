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

## READING 4, THE CITATIONS: `JRC AMEND` (the 32 stand; the lane's own STATE re-reds the arm: see FINDING F3 below)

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

## READING 3, NO GUARANTEE WAS WEAKENED: `JRC STANDS`

Every file the lanes' own commits changed (`git log --first-parent --no-merges` from each cut): JOIN-REDS 1
`src/store/settlementContentRuntime.js`, `tests/components/silentFamilyRenders.test.jsx`; JOIN-REDS 4 `e2e/pinned-footer.spec.js`,
`scripts/generate-landing-fixture.mjs`; JOIN-REDS 3 and 5 `tests/domain/customContentTierGates.test.js`,
`tests/domain/editDeclarations.test.js`, `tests/domain/governmentNameClassifiers127.test.js`, `words-build/parts/ABOUT.md`;
JOIN-REDS 2 its STATE only. NOTHING RE-RECORDED: no fixture, golden, baseline, register or stored figure in any diff.

| arm | before | after | at least as strong | my plant (restored, sha256 equal) |
|---|---|---|---|---|
| silentFamilyRenders, both plants | `+= 0.5` (read since the AMEND: the premise reds, the tabs never checked) | `= NaN` on the rows the page prints; checks word for word | yes: the before was vacuous on the joined tree | `Number.isFinite` taken out of `sharesOfPrinted`'s readability test: RED (income: 11 rows printed) |
| pinned-footer, five locators | `nav[aria-label="Footer"] button` | `... a[href]` (one Footer nav in the tree, `App.jsx:844`; its page items are `<a href>` with the visible word) | yes | Terms link alone `visibility: hidden`: RED 199 x3, 563 (and 496); focusing a page link scrolls 64 px: RED 430, 496. Unplanted at the tip: 20 of 21 (647, the wash's defect) |
| landing script's birth | no content provenance | the vanilla stamp, as the store hands it | yes: compared whole, stamp included | the store's path A stamping `environment: null`: RED 2 of 2 |
| PIN 3 READ_PATTERNS | 4 | 5 (+ `library?.factions`), ALLOWED_READERS and the assertion untouched | yes (only adds sight) | `foodways.js` reading `library?.factions`: RED (2 readers) |
| F3 scan | counted import specifiers | `specifiersOff` (the chair's ruling) | as ruled; true literals still counted | a true literal on an `import ...;` line and one in an export whose name starts `from`: RED |
| editDeclarations hook | default 10 s | `}, 30_000);` and a comment: ONE LINE, only the time | yes | a 31 s wait in the hook: RED, "Hook timed out in 30000ms" |
| JOIN-REDS 1's cure (source) | two reads | one read | the walker holds | the second read put back: RED (violations 1, reads 2198) |

## READING 1, EACH RED WAS PLACED TRULY: `JRC AMEND` (one sha in a table does not exist)

Each run by me, the test file alone (red at the commit, green at the parent): `observedShapeReaders` 7a0b0c124a 2 red / 68f5c4e8a9
47 of 47; `dossierPhoneFloorAllViews` 6761973cb9 2 red / aacdaf11cc 2 of 2; `silentFamilyRenders` **4f7e366398** red / acb416271 green
(**FINDING F4: the table writes `4f7e366395`, which resolves to no commit**); `landingFixtureForgeRoad` 7a0b0c124a 2 red / 68f5c4e8a9
green; reveal case with the re-pointed spec a9b4c56be RED at 657 (the guarantee, not a locator) / ef60705866 green; `customContentTierGates`
a74e3ffee 1 red / 1a5e86810 8 of 8; F3 aa5557707 1 red / 51fca2a81 6 of 6; `townCartographyCalibration` W2 (probe) c6c244964 3 drift /
d447ee31e 0; `worldFactRederive` A7 e8304992a red / 48c3c4dec 7 of 7; `editWorldFactResources` A2, A6 e8304992a red / 48c3c4dec 6 of 6;
`dossierProseManifest` drift 60075eaf5 red / 7e0c77ae2c 20 of 20, tally and mixed-pool c3cf5f65d red / ddca5c789 (the merge's FIRST
parent, the joined line) drift only; inside the merge they move at c6c244964 (3 red) against d447ee31e (drift only): R24, ruled;
`nameHeldThroughAssembly` A1 60075eaf5 red / 7e0c77ae2 7 of 7; `pipelinePinnedChoosers` A6 7d8b79401 (a merge; its first parent, the
joined line) 33 / 156b0ce48 A6 green; `mergeLadderHeldKeys` 19a5855f35 red / 9d22f040e4 8 of 8. A NOTE, NOT A FINDING: at 19a5855f35
the file is red in FOUR arms (A3 too, 63 for 62); the seat ran A2, A5, A6 only; A3 is green at the tip. Not re-placed: the size bars,
the six footer cases at fbb6dbad8.

## READING 5, THE LIST FOR THE OWNER: `JRC AMEND`

At the join's tip 5d8f21c642, each named red run by me, the value it receives beside the table's "new": EQUAL for the worker
2,766,090; the engine chunk 939,443; the prose manifest 72,563 cells, 1,050 rows moved, 213 DM-only; the phone floor 33 and 34;
the cartography rows (every field); A7 0 of 7; the six `editWorldFactResources` digests; `mergeLadderHeldKeys` E7 24,
V-DEFENSE-INST 28, quiet 470, noisy 28; the generators' 41 rows and A6 33. Not re-taken: the golden master's whole digest 2add21cc.
**FINDING F1: the first-paint closure at the tip is 1,222,183 raw, 390,997 gzip, 327,804 Brotli, against the table's 1,221,934,
390,915, 327,741 (taken at e0526b8f2a, as its table says).** **FINDING F2: `tests/lint/proseNumerics` is red at the tip (1 of 29, its
baseline of 181 rows: a legacy row moved, `FaithSection.jsx` 256 to 257 as JOIN-REDS 4 saw it) and sits on no table.** Product
files the lanes changed: ONE, `src/store/settlementContentRuntime.js` (the chair's ruling of 22:00Z, JOIN-REDS 1 (d)); one tool,
`scripts/generate-landing-fixture.mjs` (accepted, JOIN-REDS 4 group (1)); the committed fixture is not remade (`landingFixtureFreshness`
3 of 3 at the tip).

## FINDINGS (each said as the guarantee that cures it)

- F1 (reading 5): the owner's list carries the first-paint figures as the final tree gives them, not as e0526b8f2a gave them.
- F2 (reading 5): every red of the joined tree is on a seat's table; `proseNumerics` needs one (placed and laid).
- F3 (reading 4): at the domain lane's tip ARM 2 holds 0 rows: today it holds 1, its own `join-reds-domain/STATE.md:136`, which
  writes its plant as `AboutManifesto.jsx:9225-9229` (red at 083a58869c, 17 of 18). The record names its plant without the citation form.
- F4 (reading 1): every sha in a table resolves: JOIN-REDS 1's `4f7e366395` is `4f7e366398`.
- F5 (reading 2): a FIGURE names every landing that moved it: `townCartographyCalibration` names 19a5855f35 (B1(i)c, G52, G60) beside
  c6c244964, and does not say the rows move only by houses lost.

## WHAT IS NOT READ, AND HOW TO RESUME

Not read: the size bars' placement at 60075eaf5 (two builds); the six footer cases at fbb6dbad8; the golden master's whole digest;
`proseNumerics`' first bad commit; the prose manifest's tally value at c6c244964. Resume: `sh tools/run-at.sh ../jrc-place <sha>
<test file>` (a worktree outside the checkout with a `node_modules` link); the run lists are in `tools/runs/`.

JRC AMEND
