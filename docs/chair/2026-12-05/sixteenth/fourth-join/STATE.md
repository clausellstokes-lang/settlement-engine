# THE FOURTH JOIN — state (JOINER 5, a seat of the sixteenth chair; branch `lane/fourth-join-2026-12-06`)

Base: the third join's tip `675c51380d` (code tip `c78a67ade1`). The chair's ruling: JOIN AS BUILT, DECLARE WHEN READ. One lane
at a time, each `git merge --no-ff <sha>` its own commit, pushed. CONFIRMED = executed in this seat; PLAUSIBLE otherwise. Every
hour from `date -u`. Every gate read through `sh scripts/gate-tail.sh`.

## The merges
| step | lane @ sha | merge commit | conflicts, and how each was resolved | gate at the merge |
|---|---|---|---|---|
| 1 | pdf-foot @ 22a928ca02 | 751fd78062 | none | tests/pdf whole: 97 files, 710 of 710, exit 0 (05:00:51Z to 05:04:45Z) |
| 2 | price-names @ 1213e5b0db (code 7d944f5c44) | edbf44c45f | none | its six test files (priceListNames, marketPrices, pdfCureRoutes3, dossierLabelCase, pdfCureMagicRule, displayDrawSites) + the two lint walkers it cured (negativeAssertionAnchor, observedShapeReaders): 8 files, 124 of 124, exit 0 (05:08:15Z to 05:12:02Z) |
| 3 | log-mask @ e9f44b3bf3 (migration 216) | 32c9de348e; the door cba1187956; the pin cd5b45e41f | ONE: `scripts/.writer-reach-baseline.json`, adjacent rows (the join's "tags on pulseHistory" +json-export vs log-mask's "targetId on pulseHistory" +json-export): the join's side, then the door | THE DOOR (`check-writer-reach.mjs --write`, 05:15Z): cohort 1366 -> 1366, 0 stale, 0 lit; ONE identity row moved, log-mask's "targetId on pulseHistory" +json-export=N (its nine other targetId rows merged clean); price-names' expected row (`exportLabel on institutionalServices` web-display=N) does NOT appear: its cure removed the read; corpus: web-display closure 828 -> 829, files 1975 -> 1976, sites 47015 -> 47034, propRead 44665 -> 44684, rGrades 8479 -> 8484, nGrades 2270073 -> 2270717, resolvedReceivers 9373 -> 9378. md5 on the joined chain 205..216 (05:16Z): sanitizer 359dc047, carry-tie-role 380c4460, apply-member-overrides 3d3152f7 (= the third join's). THE PIN: logMask red 40 of 41 at exactly the sanitizer's pin, re-keyed 2c19b94a -> 359dc047, 41 of 41. tests/security whole + writerReach walker at cd5b45e41f: 2,488 passed, 1 skipped, 0 red (05:18:29Z to 05:25:53Z) |

## Next
Step 4: figures (1e1fcce499). Its BUILT tip brings TWO conflicts the rehearsal (on an unbuilt tip) did not see: `tests/lint/proseNumerics.test.js` and its baseline (both sides banked a fall 183 -> 182 on disjoint rows). The veil-cure lane's base merge 2845463c89 (the third join + figures) resolved them as 181; this join takes the same bytes so veil-cure merges clean later.
