# JOIN A — STATE (fourteenth chair; seat on `lane/join-a-2026-12-02`)

Start file: `docs/chair/2026-12-01/fourteenth/prompts/START-JOIN-A.txt` on `lane/chair-2026-11-08`.
The seat builds no behaviour and cures nothing: it merges points 130 and 129, re-runs registers by their doors, runs the gates, reports.
CONFIRMED = executed in this seat's container; UNVERIFIED otherwise.

## J1 — set up (CONFIRMED, 06:12–06:15 UTC 2026-12-02)

- Base `lane/join-2026-11-14` = 08bbea4e7253a926ee1124e162387717fe0ac5a8; `npm ci` exit 0; unshallowed; `review-fixes-2026-07-08` fetched.
- Point 130 `lane/sec-build-130-2026-12-01` = 6b7fd57b1f4867740bb5bce3b84515d9bed23e39, a descendant of the base: merged by
  FAST-FORWARD (`git merge --ff-only`), HEAD 6b7fd57b1.
- Point 129: NOT merged until the chair's message names its final sha.

## J2 — the merge plan: every register either point moves, with its door

Files both points change (`comm -12` of `git diff --name-only 08bbea4e7 <point>`; 129 read at
origin 3be789566, which the chair has not yet named): ONLY `scripts/mutation-coverage-manifest.json` and
`tests/lint/.lighting-census-baseline.json`. No source or test file is touched by both.

### Moved by BOTH points

| register | 130 moves | 129 moves | door |
|---|---|---|---|
| mutation-coverage manifest `scripts/mutation-coverage-manifest.json` | +1 invariant row (`tests/security/migration212AccessClosures.pglite.test.js`, rationale `pglite-executed`), near line 2423 | +1 rationale entry (U1's `seedNeverRendered` walker) and +1 invariant row near line 4955 (U6's two entries added then removed by 904bf21e8) | entries by hand within the rules of `tests/lint/mutationCoverageManifest.test.js`; verified by an ordinary run of that test. Hunks disjoint: a clean textual merge expected (the union) |
| lighting census `tests/lint/.lighting-census-baseline.json` | files 3897→3898, credited 3378→3379, titles 32513→32594, suiteTitles 9105→9119 | files 3897→3905, parked 519→521, credited 3378→3384, titles 32513→32525, suiteTitles 9105→9112 (at b2e742499) | `LIGHTING_CENSUS_REFREEZE='JOIN A' LIGHTING_CENSUS_NOTE='<cause>' npx vitest run tests/lint/sovereigntyLightingContract.walker.test.js` on a CLEAN tree (fails by design), then an ordinary run green. LAST. Arithmetic expectation (the door decides, not this): files 3906, parked 521, credited 3385, titles 32606, suiteTitles 9126 |

### Moved by ONE point (no shared input expected; each verified by its ordinary run on the merged tree, re-run by its door only if red)

| register | point | door / verifier |
|---|---|---|
| search-path baseline `tests/lint/.migration-searchpath-baseline.json` (−1, `set_curated`, shrink) | 130 | delete the stale row; `tests/lint/migrationSearchPathPin.test.js` |
| source-citation baseline `tests/lint/.source-citation-baseline.json` (a dated growth-and-cleared note; set empty) | 130 | delete rows by the `_door`; `tests/lint/sourceCitationIntegrity.walker.test.js` |
| migration-count prose `ARCHITECTURE.md`, `docs/CURRENT_STATE.md` (211→212) | 130 | prose; read by `tests/lint` |
| raw-color budget `tests/lint/rawColorLiteral.test.js` 1200→1198 (exact ratchet) | 129 | the test's constant, shrink banked; the test itself |
| prose-numerics baseline `tests/lint/.prose-numerics-baseline.json` (19 line moves, 183 identities) | 129 | the test's own scanner; `tests/lint/proseNumerics.test.js` |
| wiring census `docs/content/wiring-census.json` producerIndexFiles 1492→1493 | 129 | `node scripts/wiring-census.mjs` |
| writer-reach `scripts/.writer-reach-baseline.json` (cohort 1365) | 129 | `node scripts/check-writer-reach.mjs --write` (shrink-only), then the ordinary run |
| presumed-things `tests/lint/presumedThings.widened.register.json` (Privacy paragraph re-keyed) | 129 | `node scripts/presumed-things-door.mjs --check` |
| phone chrome census `tests/components/phoneChromeFloor.census.test.js`: `/settlements` 866→865; routes 36→35, with a page 29→28 | 129 | the census test (lives in `tests/components`, not `tests/lint`) |
| `tests/lint/moduleScopeCwdRatchet.test.js` tests/build 30→29 | 129 | the test |
| negative-anchor inventory `tests/lint/negativeAssertionAnchor.walker.test.js` (metaShell 5→4, worldPageLazy removed) | 129 | the walker |

NOT TO MOVE: the first-paint register `tests/build/vendorPdfLazy.test.js :: CLOSURE_BUDGET_BYTES` (ruling 127-38).

## J3 — the merge of 129 (CONFIRMED, 06:51 UTC)

- The chair's message (06:41 check) named `lane/seed-cut-129-2026-12-01` at 3be7895664c4a2bafa7dc87d69d954ddb8443394.
- `git merge --no-ff 3be789566` onto 8cf885176 (130 + J2's STATE): merge commit 7a19e6ea7. ONE conflict, a register:
  `tests/lint/.lighting-census-baseline.json` (130's side taken, then its door). `scripts/mutation-coverage-manifest.json`
  merged cleanly: the union (130's 212 invariant row; 129's U1 rationale and invariant row; U6's entries absent);
  `tests/lint/mutationCoverageManifest.test.js` 10/10. NO source or test file conflicted.
- Mechanical check: HEAD differs from 3be789566 only in 130's files (and this STATE), and from 6b7fd57b1 only in 129's
  files (and this STATE): the lint-staged `eslint --fix` on the merge commit changed nothing.
- THE LIGHTING CENSUS, LAST, by its door at 7a19e6ea7 from a clean tree (b68e0d281): files 3898 -> 3906, parked 519 -> 521,
  credited 3379 -> 3385, titles 32594 -> 32606, suiteTitles 9119 -> 9126: each figure exactly base + 130's delta + 129's
  delta. The plain run after it 34/34.
- The one-side registers were NOT re-run: none conflicted and each one's ordinary verifier is green on the merged tree
  (`tests/lint` whole below; `node scripts/wiring-census.mjs --check` exit 0, 861 pools / 3192 variants / 169 rows;
  the phone census in gate (b)).

## J4 — the gates on b68e0d281 (the merged tip; this STATE commit adds a doc only), each CONFIRMED by execution

| gate | figure at the tip | against the base 08bbea4e7 |
|---|---|---|
| (a) births C and V (the eleventh chair's `rmeasure/tools/births.mjs`, plan-C/plan-V, record sha256) | 1,800 of 1,800 byte-equal | base born by the same tool |
| (b) every test file either point added or changed, outside `tests/lint` and `tests/security` (26 files; the 8 lint and 3 security files ran in (d) and (f)) | 260 passed, 0 red, 1 skipped (metaShell's VERIFY_DIST case) | 0 red not red at the base |
| (c) the import-graph slice of every source file either point touches (61 files; a static-import walk: 1,318 test files at the tip, 1,309 at the base; 1,272 run here, the rest in (b), (d), (f)) | 10,443 passed, 17 red in 10 files, 5 skipped | all 17 are on the base's whole-suite red list (`lane/shard-land129-{1..4}of4-2026-12-01` failures.tsv) by file and title: engine bundle replay 3, engine service parity 4, safety reader bytes 1, generatorGoldenMasterLit 3, engineServiceCore 1, heraldKnowledgeDeskGolden 1, dmLayerGoldenIsolation 1, institutionBudgetPromise 1, aiCharter and aiOutputSchema bundle freshness 1 each. 129's three are among them; the slice is wider than 129's |
| (d) `tests/lint` whole | 855 files, 3,466 passed, 4 red: proseComposed 1, proseCorpusBytes 2, siteCoherence 1 | the line's own four |
| (e) typechecks (the push hook at b68e0d281) | full 167 / ceiling 167; domain strict 1,113 / ceiling 1,113; eslint 0 errors | at their ceilings |
| (f) `tests/security` whole; the migration rehearsal | 169 files, 2,194 passed, 0 red, 1 skipped (the real-Postgres file); `tests/ops/migrationRehearsal.test.js` 15/15 | 130's own figure 2,194 |
| (g) `npm run build`, first-paint closure (raw / gzip-9 / Brotli-11; the walk of `tests/build/vendorPdfLazy.test.js`) | 1,211,455 / 386,806 / 324,596 | base 1,211,785 / 386,830 / 324,619: -330 / -24 / -23 |
| (h) phone census `/settlements` | 865 (the census asserts exact equality; green) | the line 866; 129's move |

(g) in detail: 129's tip ALONE (3be789566) builds to the same 1,211,455 / 386,806 / 324,596 with all 616 asset names
equal to the joined tip's, so 130 moves none. 129's read tip 9885adc1a builds to 1,211,455 / 386,791 / 324,560
(-330 / -39 / -59, 129's claim): the six revert commits moved gzip +15 and Brotli +36 at equal raw. With VERIFY_DIST=1
`vendorPdfLazy` reds the same four budget cases at the tip and at the base (raw, gzip, Brotli budgets; the engine
chunk's size); `CLOSURE_BUDGET_BYTES` not moved (ruling 127-38).

Not done here: the whole suite (the chair's four shards); CI's Deno job on the edge function's tests; anything hosted.

## NEXT STEP
HOLD after the push and the one message `JOIN A <sha>` to the chair: push nothing more.
