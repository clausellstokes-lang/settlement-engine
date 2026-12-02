# POINT 128 U1 U2 U4: each unit proven alone (PAGE-TRUTH 2; the chair's ruling 128-S1, 07:59 UTC on 2026-11-30)

The WIP commit 82e20ba4e stays the code commit of U1, U2 and U4 (128-S1 option (a): the seat's permission check refused the
revert of its code in the tree, and the refusal stands). Each unit is proven ALONE on a scratch archive:
`git archive b340f50a0` + exactly that unit's files taken from 82e20ba4e (`git show 82e20ba4e:<path>`), node_modules
symlinked, and `docs/chair/2026-11-30/page-truth/tools/` copied in for the measure. A red-first archive is b340f50a0 plus the
unit's TEST files only. The lists below rebuild every archive. Their union is exactly the non-`docs/chair/` paths of
82e20ba4e (checked: `diff` of the sorted lists, empty).

## The file lists

- **U2** (the players' trust grade): `src/domain/causalState.js`, `tests/domain/playersTrustGrade.test.js`
- **U1** (party-placing lines): `src/data/stressTypes.js`, `src/domain/crisis/crisisHooks.js`, `src/data/historyData.js`,
  `src/generators/safetyProfile.js`, `docs/content/RECEIPT_POOLS_DOSSIER_STATE.md`, `scripts/generate-dossier-state-prose.mjs`,
  `src/data/dossierStateProse/power.generated.js`, `docs/census/declarations/STRESS_TYPE_MAP.json`,
  `tests/domain/crisisHooks.test.js`, `tests/lint/partyPlacingLines.walker.test.js`
- **U4** (the "How they deal" guard): `src/generators/npc/dealingGuard.js`, `src/generators/npcGenerator.js`,
  `src/generators/narrativeGenerator.js`, `tests/generators/people/dealingLineOnceInTown.test.js`

## Red first, green, mutant (CONFIRMED, executed 2026-11-30 07:59–08:01 UTC)

| Unit | Red on the base (b340f50a0 + tests) | Green (the unit's archive) | Mutant (in the unit's archive; file restored and `cmp`-checked after) |
|---|---|---|---|
| U2 | playersTrustGrade 1 failed / 2 passed (C dp-town-102: "No one here stands out") | 3 of 3 | M1, `&& !showsAHead` removed: case 1 red (1 of 3). M2, `!('structuralRank' in n)` → `true`: case 3 red (1 of 3) |
| U1 | walker 2 of 4 red, naming exactly the 14 spans; crisisHooks' siege arm red (3 of 41 over walker + crisisHooks + census2dTables) | 41 of 41 (the same three files) | the siege's "The players arrive as this decision is being forced." put back: walker 2 of 4 red |
| U4 | test + `dealingGuard.js` unwired: 3 of 6 red (C dp-town-27, -69, -32), the 3 unit arms green. (With the test alone, the import of the absent leaf fails: no tests run) | 9 of 9 with dealingLines.test | `heldByOthers(dealingNow, idx)` dropped from `enrichNpcCoherence`: the 3 births red (3 of 6) |

## The tree's own checks (CONFIRMED)
- `npx eslint` on the 14 touched source and test files (through `scripts/gate-tail.sh`): exit 0.
- mutationCoverageManifest: on the tip it named exactly the two enforcer-dir tests (1 of 10 red). The rows went in by the
  manifest's door at a85fd9412: 10 of 10.
- proseCorpusBytes: RED ON THE BASE b340f50a0 ALREADY (2 of 18: six leaves above their committed rows, defense, economy,
  general, power, stressors and warFaith; not this lane's). U1 shrinks `power.generated.js` 139,998 → 139,948 raw (−50 B).
  The committed row (136,414) is below both, so no row can be lowered. `historyData.js` (−39 B) is no prose leaf.
- The measure's determinism: the fresh base run and the predecessor's partial base run (`base-partial/`) agree byte for
  byte on all 679 towns they share.

## The measure (CONFIRMED; `tools/pt-run.sh <tree> <out> 3`; compared by `tools/pt-cmp.mjs`; runs in `measure/<run>/*.jsonl.gz`)

C and V, 900 + 900 births (the rename-tail plans). All exit codes are 0, and all 1,800 rows are present in every run.
- **Base** (b340f50a0, 07:58–09:01 UTC):
  - party-placing lines on the owner's page: C 283 / V 324; on the session view: C 113 / V 146; on the players' page: 0 / 0;
  - the players' social trust takes "npcs:-4" in 900 / 900 towns, and its band differs from the owner's in 443 / 253;
  - a "How they deal" line held by two people of one town: C 84 (9.3%) / V 65 (7.2%). By source: the overlay rows 137,
    the trait lines 23 (E13b's ruled exhaustion in cities), title rows 2.
- **U2** (09:01–10:02):
  - births, the owner's page and the session view moved: 0 / 0;
  - the players' page moved: C 755 / V 705;
  - the players' grades moved: C 900 / V 898;
  - "npcs:-4" on the players' grade: C 0 / V 2. These are V dp-town-47 and V dp-town-101: band equal to the owner's,
    score 4 below. PLAUSIBLE by design: the head's house is veiled on the players' record, so the card shows no membership;
    not checked on the page.
  - The players' score equals the owner's in C 900 / V 898.
- **U1** (10:03–11:08):
  - births moved (born and stamped town): C 272 / V 299;
  - the owner's page moved: C 283 / V 324; the session view moved: C 113 / V 146; the players' page and grades: 0;
  - party-placing lines (the pilot's probe) on the owner's page and the session view: 0 / 0 in both corpora;
  - dealing repeats unchanged (84 / 65).
- **U4** (11:08–12:11):
  - births moved: C 70 / V 54; the owner's and players' pages move in the same towns; the session view and grades 0;
  - the dealing repeats fall from C 84 (9.3%) / V 65 (7.2%) to C 18 (2.0%) / V 13 (1.4%). What is left, by source:
    23 trait lines (E13b's ruled exhaustion in cities), 2 title rows, and 9 overlay rows (every row of the mode already held:
    the plain pick's row stands, by design);
  - EVERY moved birth (124 of 124) is a town that held a repeat on the base, so a town with no repeat is byte-identical on
    all 1,800 (the guard's claim, CONFIRMED).

## The governing suites (CONFIRMED, 12:15–15:00 UTC; `governing/`)
833 test files (`governing/G.files.txt`: every test naming a changed module, plus the golden, byte-identity and pinned-hash
readers), run whole on the base and on the tip scratch archives. Base: 36 files / 76 tests red (the line's own, listed in
`G-base.fails.txt`). Tip: 41 / 84 (`G-tip.fails.txt`). No base red is cured, and no test goes red on the tip except EIGHT,
all in `tests/lint`. Their causes, by re-running the five files on each unit's archive:

| Red at the tip | U1 | U2 | U4 | Door / ruling |
|---|---|---|---|---|
| observedShapeReaders: an execution input drifted since the mint | red | – | – | `--write` (shrink-only re-freeze) |
| presumedThings arm 1, fresh + stale (the occupation crisisHook reworded) | red | – | – | re-key by hand, 128-S2 row 4 (7fcdc5016) |
| proseEntryContradiction, the trailing-coordinate pin 392 | 391 | – | – | 392 → 391, 128-S2 row 5 (42a7a4673) |
| proseWiringCensus (2 arms): the committed census is stale | – | – | red | its writer: `--dry` reads the STAMP only, 0 rows |
| sovereigntyLighting: the estate's file count | +1 | +1 | +1 | the refreeze, last |
| sovereigntyLighting: each-family park debt 107 > 106 | – | – | red | CURED at 413c4ba11 (U4's `it.each` became three plain tests; re-proven red 3 of 6 / green / mutant 3 of 6) |

## The goldens by cause (CONFIRMED by per-row hashes; 128-S2: NO re-record, the proof stays here)
The golden master, its lit twin, the espionage fence and x46 are red on the line already (525 of 525; the fence's STOP;
60 of 60), so a pass/fail diff cannot see these units. Every row was hashed on five trees (`governing/rows-*.json.gz`,
the probe `tools/ptRows.probe.test.js.txt`, the comparison `tools/pt-rows-cmp.js`):

| Corpus | Rows | U1 alone moves | U4 alone moves | Both move | U2 | Tip moves | Unexplained |
|---|---|---|---|---|---|---|---|
| golden master (also dmLayer isolation, the bundle replay: the same corpus) | 525 | 519 | 12 | 11 | 0 | 520 | 0 |
| lit golden (birthConfig) | 525 | 519 | 12 | 11 | 0 | 520 | 0 |
| espionage fence (driven) | 360 | 94 | 17 | 5 | 0 | 106 | 0 |
| x46 band | 60 | 12 | 4 | 2 | 0 | 14 | 0 |

The rows both causes move: golden metropolis|{latin,celtic,slavic,steppe,mediterranean}|forest|isolated and
metropolis|{latin,celtic,norse,slavic,steppe,mediterranean}|mountain|road (all civilized, golden-master-v3); fence
city-port-005, metropolis-road-002, -009, metropolis-port-000, metropolis-crossroads-004; x46 dark-town-002, dark-city-005.
Leaf diffs: U1 moves only the party clauses (`stress.crisisHook`, `stressors.crisisHook`, history `plotHooks`); U4 moves
one card's `presentation` row (impression, disposition, behaviour) and nothing else.

## Both typechecks (CONFIRMED, the pre-push hook on the tip worktree, 13:35 UTC)
typecheck:ratchet 167 of 167; typecheck:domain:strict 1113 of 1113; `eslint src/ tests/ scripts/` exit 0.

## The sizes (CONFIRMED, 15:30–15:42 UTC: `npm run build` then `VERIFY_DIST=1 npx vitest run tests/build`, base and tip archives)
First paint (vendorPdfLazy's own entry static closure, the same figures by `tools`' recount):
raw 1,205,770 → 1,205,546 (−224 B); gzip 384,763 → 384,692 (−71 B); Brotli 322,918 → 323,066 (+148 B). Under the signed
+300 B raw. The worker 2,746,240 → 2,746,275 (+35 B); the lazy engine chunk 937,894 → 938,200 (+306 B). `tests/build`: the
SAME 13 tests red on both (the line's: bundle replay and service parity, the worker and engine ceilings, the first-paint
budgets), none new.

## The registers by their own doors (CONFIRMED, 15:43–15:51 UTC)
- cd0b084ae the wiring census (`node scripts/wiring-census.mjs`), U4: `--dry` first showed the stamp section only and
  0 rows; the one field that moves is `producerIndexFiles` 1482 → 1483 (the new `npc/dealingGuard.js`). `--check` exit 0.
- cd8b8d19d the observed-shape register (`--write`), U1 + U4 in ONE commit with its table: the input power.generated.js
  (U1); scanStats files +1, reads +8 (U4); findings 2199 and identities 1553 unmoved.
- 18a4b501e the lighting census, LAST, on the clean tree: files 3869 → 3872 (one test file a unit), parked 512 unmoved,
  credited +3, titles +13, suiteTitles +4. Re-run without the refreeze: 34 of 34.
- 7fcdc5016 and 42a7a4673: the two signed rows of 128-S2.

## tests/lint whole, ONCE (CONFIRMED, 15:51–16:10 UTC, `sh scripts/gate-tail.sh`, exit 1)
237 files, 5 red, 6 tests. Three files are the line's: proseComposed (over-claims 20 > 19, red on the base too),
proseCorpusBytes (raw and gzip, red on the base too) and siteCoherenceRatchet C1 (on the line's list). TWO were this
lane's own new test files, which the governing set had not walked:
- negativeAssertionAnchor: `tests/domain/playersTrustGrade.test.js:43`, a bare not.toContain (U2). Cured at bffc90c32:
  expectAbsentWithAnchor on the sibling key 'title'.
- proseDrawnAnchors: three literal prose sentences among the walker's EXEMPT spans (U1). Cured at 69d69ec5c: computed from
  DECREE_PARTY_DEED_POOLS (broker_relationship vid 75, inflame_relationship vid 85) and warFaith DS-WAR-4 Belligerent
  vid 2; the same 59 rows.
Both re-proven: U1 red 2 of 4 / green 4 of 4 / siege mutant 2 of 4; U2 red 1 of 3 / green 3 of 3 / M1 and M2 1 of 3 each.
At the tip, the two walkers, the U1 walker, the U2 test, the lighting census and the manifest: green (22 of 22, 44 of 44).

## The merge of the line 08bbea4e7 (CONFIRMED, 16:49–19:05 UTC; runs `measure/line`, `measure/mtip`)
39e025732 merges `lane/join-2026-11-14` at 08bbea4e7253a926ee1124e162387717fe0ac5a8, plainly. Two conflicted paths, both
registers, each taken at the line's side and then re-taken by its own door in its own commit: the wiring census 04a01277f
(1492 → 1493, the new `npc/dealingGuard.js` on the line's count), the lighting census 5658d7f35 (3897 → 3900). tests/lint
whole at the merge: the line's three (above) and the census, then cured.
THE MEASURE AT THE MERGE: the line (an archive of 08bbea4e7) against the merged tip 5658d7f35, 900 + 900, all exit 0.
- births on the line equal the base's on all 1,800 (the line moves no birth; it moves pages: the voices);
- line → merge, the towns that move are EXACTLY the towns U1 ∪ U2 ∪ U4 moved on the base (`tools/pt-merge-sets.mjs`):
  births 636, owner's page 667, session view 259, players' page 1,473, players' grades 1,798, owner's grades 0; not one
  town in either direction differs;
- the headline figures re-taken at the merge: party-placing lines on the owner's page C 283 → 0 / V 324 → 0, on the
  session view 113 → 0 / 146 → 0, the players' page 0 / 0; "npcs:-4" on the players' grade C 0 / V 2 (the two towns named
  under U2); "How they deal" repeats C 84 → 18 / V 65 → 13. The same figures as before the merge.

## U3, U5, U6 on the merged tip (CONFIRMED; each red first on 5658d7f35, green, a mutant red; the commits carry each)
- U3 (a) 72efaa5fb + 5ea57831c: a DM's rite has `window: null`; no "Kept in" line and no same-window plan is invented for
  it. `tests/components/customRiteNoInventedSeason.test.jsx`: red 3 of 4 on the tip, green 4 of 4, mutant 3 of 4.
  `customFoundingTraditions.test.js`'s seeded-window arm moved by its meaning to `window` null. 5ea57831c is the strict
  typecheck's `?? ''` in `sharedTraditionRowsOf` (the pre-push hook refused the first push; the refusal stood).
- U3 (b) e066ed859: an UNLIT town's PDF prints the Traditions chapter with the DM's rites ONLY (no headline, no "Kept in",
  no generated row); a lit town unchanged. `tests/pdf/customRitesPdfChapter.test.jsx`: red 2 of 3, green 3 of 3, the
  mutant (the rows not handed on) 1 of 3.
- U3 (c) cc230cb6e + 9a748f61a (proseNumerics' SessionMode row 412 → 444, re-addressed by its scanner): the session view
  lists the DM's rites where the tab shows them, titled with the form's own name ("Traditions").
  `tests/components/sessionModeCustomRites.test.jsx`: red 1 of 3, green 3 of 3, both mutants red.
- U3 (d): covered by (a). U3 (e): lit towns, a NAMED RESIDUE, not built (the tab shows a lit town's mirror alone).
- U5 3cfa0cb61 + 936fc364f: the frozen card exports `{ phase, customTraditions }`, the latter read ONLY from
  `customContent.traditions`. `tests/ui/frozenExportNoLiveRites.test.jsx` moved by its meaning: red 3 of 3, green, each
  mutant 3 of 3. AUDIT-2.2's floor `tests/ui/frozenExportRightsFloor.test.jsx` by its own door, its own commit.
- U6 3c9edb1ba: A TEST ONLY. At the merged tip both memos (OutputContainer's `voicesAudience`, SessionMode's) already list
  the store's rites, so the page follows an edit; no source cure is owed. RED = the defect planted: the rites struck from
  OutputContainer's memo reds arm 1, from SessionMode's reds arm 2; each file restored byte for byte.
- The governing suites for U3 and U5 (85 files naming a changed module): 85 of 85 green, 913 tests, 17:44 UTC.

## 128b (CONFIRMED)
- MEASURE FIRST (19:05–20:06 UTC, `measure/b128`, scratch = HEAD + the 26 rows + the walker, nothing else by `diff -rq`):
  against the merged tip, births 0 / 0, the owner's page, the session view, the players' page and every grade 0 / 0,
  dealing repeats 18 / 13 unchanged. The lines print past birth only: a lit town's tradition plot hook after a keeping
  (`traditions/prose.js`), the event composer's preview (`PreviewPanel.jsx`) and the PDF's Timeline (`hookSeed`).
- The rows at 64ad52b94 (`tools/pt-128b-apply.py`: each old line once, replaced as written); OWNER-VETO-128b.md: the 26 as
  they print, 26 of 26 checked against the tree.
- The OWED list by its own door at c3ec68855, 28 → 2: red first (the old register on the reworded source, 2 of 4), green
  4 of 4, the mutant (F1's party clause back) 2 of 4; the tree then byte-equal to the measured scratch tree.

## tests/lint whole, ONCE at the tip (CONFIRMED, 20:08–20:28 UTC, `sh scripts/gate-tail.sh`, exit 1)
238 files, 7 red. The line's three (proseComposed 20 > 19; proseCorpusBytes raw and gzip, the SAME rows as at the merge,
neither 128b file in its roster; siteCoherenceRatchet C1); the lighting census (its door, last); and three registers,
SIGNED by the chair as 128-S3 (20:38 UTC), each its own commit, each walker green after:
- 010404331 entropyRootCensus pins 36 → 35 (src/domain) and 47 → 46 (whole src): a fall, U3 (a)'s one removed
  `createPRNG(` in `customFounding.js`; 31 of 31;
- b50d1a46f presumedThings widened register, 9 rows re-keyed (128b; thing and reason unchanged, 0 added, 0 dropped);
  43 of 43;
- e5f53f13b presumptionClasses register, 5 rows re-keyed (T8, T10, F6, F7, F12); 17 of 17.
Each old hash reproduces from the old line; each new one is the walker's own `literalHash` of the reworded line
(`tools/pt-128b-rekey.mjs`, `pt-128b-rekey.json`); first proven in scratch, the three walkers 91 of 91.

## The sizes at the tip (CONFIRMED, 20:47–20:56 UTC; the line 08bbea4e7 against the tip e5f53f13b, scratch archives)
`npm run build`, `tools/pt-first-paint.js` (run as `.cjs`: the package is an ES module) and `VERIFY_DIST=1` tests/build.
- First paint raw 1,211,785 → 1,211,561 (−224 B), gzip 386,830 → 386,815 (−15 B), Brotli 324,619 → 324,704 (+85 B).
  Under the signed +300 B raw.
- The worker 2,752,903 → 2,752,938 (+35 B); the lazy engine chunk 938,024 → 938,330 (+306 B): as before the merge.
- Lazy chunks of U3 and U5: SessionMode +1,226 B, customCategoryDefs split out as its own chunk 1,114 B (CompendiumPanel
  −914 B), SettlementPDF +422 B, generateSettlementPDF +280 B, SettlementsPanel +187 B. All builds' chunks: +1,590 B.
- tests/build: the SAME 13 tests red on both (27 lines, `diff` empty), none new.

## Next (UNVERIFIED until done)
The lighting census by its door, LAST, on a clean tree; then ONE `TIP? 128 <sha>`.

## PAGE-TRUTH 3: the three reds of the shards LAND128 on 0ec4cf5fe, and the tip (rulings 128-S4, 128-S5; 2026-12-01)

| Item | What was done | Proof (CONFIRMED = executed) |
|---|---|---|
| (a) contentSamplePreview, 128-S4 | The null was read in the TEST (:448), through `contentSamplePreview.js` → `contentSampleCategoryFixtures.js :: traditionFixture` → `adaptCustomTradition` (depth 3). Every `window` reader in src swept (the list in e61bafb37's message): the reachable ones null-safe, the rest read the mirror or the lit chapter, which a DM's rite never enters. NO product fault. The arm moved by its meaning: `window` null. | CONFIRMED: red on the tip 1 of 11 (TypeError); green 11 of 11; mutant (a seeded window back in the adapter) 1 of 11, restored, `git diff` clean. `tools/pt3-nullwin.probe.mjs`: calendarLineOf null, sameWindowPlan empty on the adapted row. |
| (a) HBF-101 | The row said the adapter seeds a week off the id. Now: the adapter draws nothing, and why; kept on HBF-31's precedent; the founding rows' verbatim opening, FAITH, STAY unchanged; no struck style-law phrase, em dash or bang. | CONFIRMED: chooserTotality, habitForkRegistry, styleLaw, voiceMechanics green (e61bafb37). |
| (b) phoneChromeFloor.census | `/settlements` floored 866 → 867, a ROSE. Unit U3 (c) cc230cb6e; the site the rite's motif chip `chromeFontSize(FS.nano, mobile)` in SessionMode.jsx. NOT re-recorded: sent to the chair. | CONFIRMED: the census at each src commit after the merge: 39e025732, 72efaa5fb, e066ed859, 5ea57831c green 9 of 9; cc230cb6e, 3cfa0cb61, 64ad52b94 red with that line alone. `censusOfSource` on SessionMode.jsx before/after: chrome 9 → 10, prose 1, bare 0. |
| (c) powerEconomyFreshness A5, 128-S5 | The condition: per file (the test's own count), the line 08bbea4e7 against 0ec4cf5fe and against HEAD: src/domain 36 → 35, src 47 → 46, ONLY `customFounding.js` 1 → 0, the line removed by 72efaa5fb (`git log -S'createPRNG('` names it alone). Pins 36 → 35 and 47 → 46 (cf3f50942). | CONFIRMED: `tools/pt3-prng-sites.mjs`; A5 green; mutant (one `createPRNG(` back) "expected 36 to be 35"; A4 red is the line's own. |
| The slice | For every src file the branch changes against the line (20 files, `governing/pt3-slice/changed-src.txt`), every test importing it directly (256) or through one re-export (9, via `economicGenerator.js` for historyData), PLUS depth ≤ 3 of the import graph for the 13 files whose closure is small (U3, U5, U6, 128b, U4's leaf, the registry): 573 test files (`SLICE.txt`, why per file in `SLICE.why.tsv`, per-file depths in `depths.tsv`; tools `pt3-slice-graph.mjs`, `pt3-slice-select.mjs`). The whole transitive closure is 2,699 of 3,904 files: that is the suite, run by the shards. | CONFIRMED at b03dfa620 (src = HEAD's): 573 files, 565 green; 8 red, each a file of the shards' 63 with the SAME number of failed tests (dossierStateProseProjection 2, editWorldFactResources 2, faithObservationFloorWf0 2, worldFactRederive 1, hookThemeDraws 1, rosterFinalUnderHeldRoster 1, proseComposed 1, editCorpusRatchet 3), all among the line's 60. contentSamplePreview (depth 3 from customFounding.js) is in it and green. Run in two parts: the first stopped by the session's 30-minute background limit after 284 files (their results kept), the other 289 re-run whole: 289 of 289. |
| Births at the tip | C and V, 900 + 900, `tools/pt-run.sh` on an archive of HEAD (cb17d35cf; src = the tip's), into `measure/tip3`, compared by `tools/pt-cmp.mjs`. | CONFIRMED (18:26–19:30 UTC, all exit 0, 1,800 rows): against `measure/b128` (0ec4cf5fe's src; c3ec68855..0ec4cf5fe changes no src) 0 moved on births, the owner's page, the session view, the players' page and both grades, C and V; against `measure/line` (08bbea4e7) exactly what line → 0ec4cf5fe moves: births C 312 / V 324, owner 320 / 347, session 113 / 146, players' page 761 / 712, players' grades 900 / 898, owner's grades 0; party lines on the owner's page 283 → 0 / 324 → 0, session 113 → 0 / 146 → 0; dealing repeats 84 → 18 / 65 → 13. (a) found no product fault, so 0 against 0ec4cf5fe is the expected figure. |
| tests/lint whole | `sh scripts/gate-tail.sh npx vitest run tests/lint` at 5a7e49c88. | CONFIRMED (19:34–19:54 UTC, exit 1): 238 files, 3 red, 4 tests, the line's three only, titles equal to the shards': proseComposed (A0b, shrink-only reading), proseCorpusBytes (raw and gzip), siteCoherenceRatchet C1. The lighting census GREEN: no test file or title added, so no register moves at this tip. |
| The typechecks | The pre-push hook on each push (e61bafb37, b03dfa620, 5a7e49c88). | CONFIRMED: typecheck:ratchet 167 of a ceiling of 167; typecheck:domain:strict 1113 of 1113; `eslint src/ tests/ scripts/` 0 errors. |
| First paint | Fresh `npm run build` in archives of the line 08bbea4e7 and of HEAD (5a7e49c88), `tools/pt-first-paint.js` (as `.cjs`). | CONFIRMED (19:55–19:57 UTC, both builds exit 0): raw 1,211,785 → 1,211,561 (−224 B), gzip 386,830 → 386,815 (−15 B), Brotli 324,619 → 324,704 (+85 B): under the signed +300 B raw, the same figures as at e5f53f13b. All JS chunks +1,590 B (SessionMode +1,226, customCategoryDefs +1,114 new, CompendiumPanel −914, SettlementPDF +422, engine +306, generateSettlementPDF +280): as before; this tip's one src change (a registry row's text) is in no bundle (nothing in src imports the registry). |

### 128-S6 and 128-S7 (READER 128's FINAL at c584bf0d4), PAGE-TRUTH 3, 2026-12-01

| Item | What was done | Proof (CONFIRMED = executed) |
|---|---|---|
| 128-S6 | The phone floor's `/settlements` row floored 866 → 867 by the census's door (19efc783b), the cause U3 (c)'s one floored chip. | CONFIRMED: the census 9 of 9 after; no other row moved. |
| F2 (U4 through a people reroll) | `regenerationPreservation.js :: keptNpcsOf` (the merge's own predicate); `regenNPCsPipeline` hands the kept cards' lines to `enrichNpcCoherence` (`opts.heldDealing`), held before the overlay deals; a kept card never changes; a birth draws as before (no opts). THE ROADS that seat people (every writer of `presentation` in src): birth (U4), the people reroll (this cure), the full generate's carry (DORMANT: it seats only locked ids and `normalizeLocks` reads none since 2026-09-17), an event's ADD_NPC (no presentation drawn). cccc7cae6. | CONFIRMED: three reroll arms red 3 of 3 at edcb04ae2, green, the mutant (kept lines not handed) 3 of 3. The reader's 300 (its probe, 25 towns × 12 rerolls): the keeper's line twice 44 → 0; the keeper changed 0; any line twice 47 → 7, every one a pigeonhole the town's counts force (4 overlay: four cards on a three-row mode, the keeper on one; 3 trait: four cards on a three-line pair pool, E13b's exhaustion, the same three before the cure). The carry road probed the same way: no keeper seated in 300. Slice (44 files: direct importers of the three files and every test naming the reroll, carry, enrichment or merge): the 5 reds the line's own. |
| F3 (a 15th seed) | "…bidding for anyone willing to source a substitute supply." (the chair's wording); the walker's PARTY_RE reads "any party willing|who|that"; OWNER-VETO-128b gains F15 (27). e2b0457e0. | CONFIRMED: the widened walker red 2 of 4 on the old line, green 4 of 4; no other span matches. |
| F4 (the arrival family) | NOT reworded. The walker's OWED list names each pool with its count of second-person spans, exact: ARRIVAL_SCENES 30, arrivalProse.js 42, the prose leaves' 'visitor' rows 72 (of 512); limits in its header. 2022c8cad. | CONFIRMED: green 6 of 6; the mutant (a new second-person line in ARRIVAL_SCENES) reds the pool arm. |
| F5 (no new fact; no clause thrice) | Occupation: the slot fills '{holder}' alone ("…collaborators include Pilgrim Noll."), with no collaborator "…include someone here." Succession: U1's clause deleted whole ("The would-be successors each believe theirs is the legitimate or best claim. Each of them is partly right."), so the crisis hook no longer repeats the tension's "are each gathering support". 89a265c19. OWED: the presumedThings occupation row d441d7df5a6508b0 → bc5b61a4f2c698e8, sent for the chair's signature. | CONFIRMED: three arms red 3 of 3 on HEAD's source, green 29 of 29, the mutant (the slot's old fill) reds 2. The count of the clause on each page: the measure at the tip and on the line (below). |
| F6 (who reads each variant) | variants.js: every variant declares `audience: 'owner'` (all four are the owner's; no players' variant exists); `dmRitesChapterVisible`: an unlit town prints the DM's rites in every owner variant, any phase; a lit town unchanged. The two stale comments (variants.js, SettlementPDF.jsx) re-written. 915ed0c32. | CONFIRMED: red 6 of 8 (variant, phase) pairs with no chapter at 89a265c19's source; green; the mutant (the predicate reading 'players') reds 2. Slice 64 files: the one red the line's own. |
| F8 (two mutants) | M13b: each guarded mode, every row but one held, gives that row. M18: a planted rite reaches the PDF as its five authored fields. 629c1ab07. | CONFIRMED: M13b reds the compromised arm; M18 reds the planted arm; restored clean. |
| F5 as amended (128-S8, 128-S9) | No collaborator cast: the line's sentence ("…include someone the players will recognise.") was the party clause whole, so it is OMITTED; the hook ends "…people who aren't known faces." With one: "…The occupation's local collaborators include <name>." (stressTypes.js :: OCCUPIED_COLLABORATOR_SENTENCE, printed by the slot only with a name). f2935e0b4, a8f847e07; the presumedThings row re-keyed as signed d441d7df5a6508b0 → 0304460ac44fd46a, f8b74ebed. | CONFIRMED on both trees: 21 occupied births, 15 with no collaborator (C 8, V 7; C dp-thorp-81), 6 with one (C dp-city-23). The no-dangling arm (four casts) green; its mutant (an empty holder) red. The walker 43 of 43. |
| F7 as accepted (128-S9) | "Export this settlement as a PDF, yours to keep even while frozen; it prints your own traditions as they are today." ea18c6003; OWNER-VETO-128b.md. | CONFIRMED: red on the first draft, green 4 of 4; the presumed-things walker green. |
| F9 | The edge bundles (`supabase/functions/_shared/aiGroundingBundle.js`, `engineBundle.js`) still carry U1's old lines and no U4 guard; rebuilt at the close, not here (named limit). | READ. |
| The quotes' knock-on | U4 swaps a card's whole presentation row, so the voices' plan, which reads `presentation.disposition`, re-plans 7 quotes in 6 towns (READER 128 Q1, C dp-town-69). Unchanged by this seat (F2 moves no birth). | READER 128's figure. |
| Births at the tip | `measure/tip6-births` (f2935e0b4; 128-S9's later changes move no birth: the F7 sentence and tests). | CONFIRMED: against 0ec4cf5fe 70 (C 40, V 30) = 49 succession + 21 occupied, all inside U1's towns; against the line the same 636 towns as 0ec4cf5fe. |
| The tip's literal slice | Every test importing a changed src file (23 against the line) directly or through one re-export: 1,023 files (`governing/pt3-slice/SLICE-tip.txt`), at 22a37e065 (src = the tip's but for 84efb6428, a test). | CONFIRMED in three parts (a container restart stopped the first after 347 files; the other 676 re-run in two halves): 24 red files, 42 failing tests, every file among the shards' 63 with the same count (powerEconomyFreshness now 1 of its 2: A5 cured). |
| tests/lint whole at 22a37e065 | 238 files. | CONFIRMED: the line's three (proseComposed, proseCorpusBytes ×2, siteCoherenceRatchet C1), the lighting census (its door, last), and proseDrawnAnchors (crisisHooks.test.js, a literal: cured at 84efb6428, re-run green). |
| First paint at 84efb6428 | Fresh builds of the line and the tip. | CONFIRMED: raw 1,211,785 → 1,211,605 (−180 B), gzip −11 B, Brotli +178 B; all JS chunks +2,035 B. |
| The three original files at the tip | contentSamplePreview, phoneChromeFloor.census, powerEconomyFreshness. | CONFIRMED: 29 of 30, the one red A4, the line's own. |
| The registers | 128-S6 phone floor 19efc783b; presumedThings f8b74ebed (signed); the lighting census LAST 38c1eaaa1 (titles 32540 → 32555, suiteTitles 9113 → 9119, files unmoved), re-run 34 of 34. | CONFIRMED. |
| Typechecks | The pre-push hook on every push. | CONFIRMED: 167 of 167; 1113 of 1113; eslint 0 errors. |

### 128-S10, 128-S11, 128-S12 (READER 128 DELTA's stopper and finding, 2026-12-02), PAGE-TRUTH 3

THE ENUMERATION (128-S11 (1)). Every function point 128 changed under src (against the line 08bbea4e7), classed by the
import graph (`tools/pt3-reach.mjs`: the generator entry and the print roots: the dossier, the session view, the players'
page, the PDF exporter, the frozen card). File by file the pages reach the generators too (the people reroll), so the
graph alone calls nearly every file PRINT-TIME; each row therefore also says what runs when a STORED town is opened.

| Changed (unit) | Graph | What runs when a stored town is opened | Stored input it reads | Predicate (C and V, line-born) | Render (1,800 stored, 5 surfaces) |
|---|---|---|---|---|---|
| stressTypes.js crisis hooks (U1, F5) | both | crisisHookFor prints the STORED hook (the catalog text is read at birth) | the stored hook + cast | a crisis entry | equal to the line but the occupied six |
| crisisHooks.js CRISIS_HOOK_SLOTS, slotCrisisHook (U1, F5, 128-S8/S9) | both | the slot fills the stored hook at print | stored hook + cast | occupied (21) | red 6 at ab01c1481 (doubled, page and PDF); 0 at the cure |
| STRESS_TYPE_PRINT_SIBLINGS keys (U1 reworded famine) | both | resolveSibling keys on the catalog text | the stored famine hook | famine | 0 diffs (a born town's twin is chosen at birth); see the limit below |
| historyData.js infiltration hook (U1) | both | the stored plot hooks print as stored | stored history | infiltrated | 0 diffs |
| safetyProfile.js (U1) | both | written at birth | stored profile | all | 0 diffs |
| power.generated.js DS-POW (U1) | print | drawn at print from facts | none (facts) | DS-POW-6 fires | 61 towns page + 61 PDF: the tip's form whole |
| causalState.js deriveSocialTrust (U2) | both | the players' grade at print | stored cards (the players' record) | all | 696 towns, the players' grade row: the tip's form whole |
| traditionProse.js TRAD_HOOKS (128b) | both | drawn at print from a LIT mirror | stored mirror | lit towns | 0 (no birth is lit) |
| factionResponses.js (128b, F3) | event time | written into an event at its time; printed as stored | stored event log | towns with events | 0 (no birth has events) |
| customFounding, shownTraditions, TraditionsTab, SessionMode, pdf Traditions, variants, generateSettlementPDF, SettlementPDF, SettlementCard (U3, U5, F6, F7) | print | at print, from the DM's library (the store) | the library; a stored mirror | a library (none in the corpus) | 0 diffs; covered by their own tests |
| regenerationPreservation, generateSettlementPipeline, narrativeGenerator, npcGenerator, dealingGuard, representatives (U4, F2, 128-S12) | both | a REROLL (an action), not a print | the stored kept cards | a reroll | the reroll probes (below) |
| habitForkRegistry.js | none | nothing | – | – | – |

| Item | What was done | Proof (CONFIRMED = executed) |
|---|---|---|
| 128-S10 the stored-record render | The line births C and V (1,800), stores each record as JSON and renders it: owner's page, session view, players' page, the PDF's text, the quick guide (`tools/pt.measure.jsx` PT_SAVE / PT_STORED / PT_LINES); the stored round trip reproduces measure/line on every hash. Then the same records opened by ab01c1481 and by the cure; every differing line paired and classed (`tools/pt3-sr-classify.mjs`). `measure/stored-render/`. | CONFIRMED: ab01c1481: explained 818 lines (U2's players' grade 696 towns; DS-POW-6's clause deleted 61 towns × page and PDF); unexplained 24 and defects 12 = the 6 occupied towns with a collaborator, Summary/Crisis and the PDF, the sentence twice. The cure: unexplained 0, defects 0. Session view and quick guide: 0 lines differ. READER 128 DELTA's own run agrees (128-S12 (1)). |
| 128-S10 the occupied cure | slotCrisisHook: a slot that `carries` a sentence finds its lead words in the stored hook and prints it as the line did (the name and a comma before the stored words; with no holder, as stored); a newborn hook keeps 128-S9's forms; nothing stored rewritten; no party literal in src. cde2d9345. | CONFIRMED: two arms over two LINE-BORN stored records (C dp-city-23, C dp-thorp-81), and the general arm over all 21 occupied towns of C and V (each word for word as the line's render printed it): red on ab01c1481's crisisHooks.js, green 34 of 34, the mutant (the guard removed) red. |
| 128-S12 (2) the reroll | The displaced card holds nothing (displacedSlotsOf); on a reroll a titled face's row deals around the kept lines (keptDealingOf, presentationOnce). 1d5d866db, cc9f83474 (types). | CONFIRMED: five kept, 360 rerolls: unforced 1 → 0; title rows kept, 560 rerolls: unforced 6 → 0; the reader's one-keeper 300: 7 → 7, every one FORCED (every row of its pool held in the final roster: 4 overlay, 3 trait); births 1,800 of 1,800 equal. Two arms red 2 of 13, green 13 of 13, each mutant red. A birth's titled rows stay unguarded (U4's residue, named). |
| 128-S12 (3) | The Systems/Power advisory's dropped clause is on the owner's veto list (U1's DS-POW-6), before and after as printed. | see OWNER-VETO-128b.md |

LIMIT (named, not built): STRESS_TYPE_PRINT_SIBLINGS keys on the catalog text, which U1 reworded for the famine; a town
saved under the line whose mill is LOST later in its campaign would, on the line, swap to the famine's twin at print; at
the tip its old stored text matches no key and prints as stored (naming a merchant the place now lacks). No birth shows
it (the corpus is born, not played).
| Gates at the tip (after 128-S12) | Births (births-only, C and V); 128-S12's slice (63 files: direct importers of the four changed generator files and every test naming the reroll, the representatives or the enrichment); crisisHooks.js' slice (178 files, depth ≤ 2); tests/lint whole; first paint; the typechecks; the lighting census LAST. | CONFIRMED: births 1,800 of 1,800 equal to ab01c1481's (so against 0ec4cf5fe 70, against the line the same 636 towns); the slices' reds only the shards' (engineServiceStoreParity 4, hookThemeDraws 1, rosterFinalUnderHeldRoster 1; safetyReaderBytes 1); tests/lint: the line's three only; first paint raw 1,211,785 → 1,211,878 (+93 B; gzip +95, Brotli +114), under the signed +300 B (−180 B before 128-S12: its reroll code costs 273 B); typecheck:ratchet 167 of 167, domain strict 1113 of 1113; the census titles 32555 → 32560 in two commits (8b8689e63, then 128-S12's), 34 of 34. |

### 128-S14 (READER 128 DELTA's FINAL on fea8cff6b; the chair's ruling, 2026-12-02), PAGE-TRUTH 3

| Item | What was done | Proof (CONFIRMED = executed) |
|---|---|---|
| (1) the frozen card's sentence | "Export this settlement as a PDF, yours to keep even while frozen." (SettlementCard.jsx); the clause on traditions gone. 3e76d4146. On the owner's veto list (OWNER-VETO-128b.md, F7). | The arm in frozenExportNoLiveRites.test.jsx mounts an unlit and a LIT save: red on the old sentence, green 4 of 4. |
| (2) the Timeline Packet's description | "Lean recap: cover, current state, the timeline, and your own traditions where the town has none of its own. For reviewing what changed." F6 kept. 3e76d4146. On the owner's veto list, before and after. | customRitesPdfChapter.test.jsx: the description by equality; the unlit town's packet prints each DM rite; the lit town's packet prints no Traditions chapter; draft and canon. Red at fea8cff6b on the description; green 6 of 6. |
| (3) the displaced card | The merge takes the guard's choice by card id (displacedPlanOf, `slotIds`), fe9aab7a0; the plan computed once and ids compared as carried (first paint), e5b4e7ab4. | The reader's plant (C dp-city-23, reroll rdd-C-dp-city-23-1): red at fea8cff6b, green; the reader's 440 rerolls byte-identical before and after the trim (unforced 0). Mutants: no `slotIds` reds the (3) arm; no displaced slots reds the 128-S12 arm. |
| (4) STRESS_DESCS | On the walker's owed pools, 41 second-person spans (OWED, not rebuilt). 136e8aec0. | partyPlacingLines 6 of 6; one more second-person span in STRESS_DESCS reds the row (41 to 42). |
| (6) E08 | Killed: C dp-town-27's first three cards, the last wearing the dangerous mode's first row; staying, no card is dealt that row on 24 streams; displaced, a card before it is. 547ac17fb. | Green at the cure; E08 applied: 0 streams, red. |
| (6) E11 | NAMED, equivalent on births: the guard can only bite where a town wears a table title twice. The 1,800 births of C and V hold 38 same-title pairs, every one "the lord" or "the lady", titles the table does not write (147 titles, 441 rows, no row shared by two titles). | The scan (C town, city, metropolis 450: 24 pairs; C small 450: 0; V 900: 14); 60 births with E11 applied byte-equal to the cure. |
| Gates | Births (births-only, C and V) at e5b4e7ab4's src against fea8cff6b; the slice (107 files: direct importers of regenerationPreservation.js, depth 3 of SettlementCard.jsx and variants.js, every test naming the reroll's functions, the changed tests); tests/lint whole; first paint; typechecks (the hook); the lighting census LAST. | CONFIRMED: births 1,800 of 1,800 equal (the timing field only); the slice 5 reds in 2 files, the same 5 red at fea8cff6b (engineServiceStoreParity 4, safetyReaderBytes 1); tests/lint the line's three (output identical to fea8cff6b's) and the census by its door; first paint raw 1,211,785 to 1,212,010 (+225 B; gzip +182, Brotli +264; 547ac17fb read +338, trimmed); typecheck:ratchet 167 of 167, domain strict 1113 of 1113; the census 32560 to 32563 titles, 9122 to 9125 suites, files 3904, 5d7d19b22, 34 of 34. |

NAMED (128-S14 (5)): the 15 stored no-cast occupied towns keep "…include someone the players will recognise." (128-S10 (2):
nothing stored is rewritten). The mill: in 18 stored towns the stored famine hook prints unchanged where the line printed its
twin; a missing refinement, not an untruth.

### 128-S15 (Join B's red between 128 and 127; the chair's ruling, 2026-12-02), PAGE-TRUTH 3: 128-S14 (3) WITHDRAWN

| Item | What was done | Proof (CONFIRMED = executed) |
|---|---|---|
| (1) measured first | A people reroll with a DM-kept office holder, on f6e81a0fa ALONE (no 127): 21 V villages (dp-village-126, 100..119), each town's first two cards of a role it holds once kept in turn (42 keepers), five rerolls (reroll127-0..4). | A second holder of the kept card's role: 105 of 210 at f6e81a0fa (V dp-village-126: Eadgyth Klein and Klara Zimmermann at seed 0), 0 of 210 at fea8cff6b, 0 of 210 at the line. 128-S14 (3) regressed the line by itself; births could not see it. |
| (2) the revert | By hand (the trim and E08's arm make a plain revert unclean): regenerationPreservation.js and generateSettlementPipeline.js byte for byte fea8cff6b's; (3)'s arm and its three imports out of dealingLineOnceInTown.test.js; (1), (2), (4), (6) kept. e03116cb0. | The reader's 440 rerolls byte-identical to fea8cff6b's (13 of 440 repeat). |
| (3) the guard | dealingLineOnceInTown.test.js, "128-S15": V dp-village-126 and 100..119, each town's first card of a role it holds once kept, five rerolls: that role has one holder, the kept card, every time (105 rerolls). Needs nothing of 127. | Green at the line, at fea8cff6b and here; red at f6e81a0fa (18 of 21 towns, every seed: 90 of 105). |
| Gates | Births (births-only, C and V) against fea8cff6b; the slice (the same 107 files); tests/lint whole; first paint; the typechecks (the hook); the lighting census. | Births 0 moved of 1,800; the slice the 5 reds of fea8cff6b only; tests/lint the line's three only, the census green with no move (one arm out, one in: 32563 titles, 9125 suites); first paint raw 1,211,785 → 1,211,878 (+93 B, fea8cff6b's figure exactly; gzip +76, Brotli +192). |

NAMED (128-S15 (4), 128-S12's fallback): After a people reroll with kept cards, one dealing line can still print twice where
the kept card displaces a fresh one (1 unforced in 440 rerolls).
