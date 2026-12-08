# WORDS-BUILD A: STATE

The seventeenth chair's words builder A (wave 1 of the site's rebuild). Pages: the landing; Pricing and buying; the
Compendium (not "My Custom Content"); Create; the Gallery and the public frames (not Maps or Campaigns).

- BASE: `e5ce0621e7a1f9fb1fdc9df0f41f68d2bd96fc40` (the fourth join, wave 0 and the five doors branches in it).
- BRANCH: `lane/words-build-a-2026-12-08`. No pull request.

## The row list (COMMON-WORDS-BUILD point 2)

`tools/rows-A.tsv`: 63 rows (RULED-1 34, RULED-4 22, RULED-9 6, T-23's landingProseGrounding 1). RULED-2, 3, 5, 6, 7 and
8 name no file of these pages. Sent to the chair at 16:52 UTC. `node docs/chair/2026-12-08/seventeenth/words-build/tools/check-rows.mjs`
(from the repository root) prints, for each row, how many times its "old" still stands in its file.

## The gates at the base (CONFIRMED, executed at e5ce0621e7)

| Gate | Result at base |
|---|---|
| `tests/copy` (19 files) | 18 passed, 1 failed: `voiceMechanics.test.js` (2 tests, the JSX debt ratchet; T-23 gives it to WORDS-BUILD C). `landingProseGrounding` is GREEN at this base |
| `copyKeyResolution.walker`, `samenessCensus.walker`, `errorCopyBaseline` | 3 passed, 38 tests |
| `prerenderRoutes`, `metaShell`, `sitemap` | 3 passed, 34 tests, 6 skipped |

## Progress

Nothing built yet. NEXT: RULED-1 on the landing.
