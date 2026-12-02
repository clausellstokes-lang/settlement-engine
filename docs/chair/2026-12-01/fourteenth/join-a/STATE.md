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

## J3 — merge 129 (WAITING for the chair's sha)

## J4 — gates (not yet run)

## NEXT STEP
Read notifications; on the chair's sha: `git merge --no-ff <sha>`; conflicts in registers only; lighting census last.
