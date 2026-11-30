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

## Still to come (UNVERIFIED until filled in)
The governing suites per unit, both typechecks, the measure per unit, the goldens by cause and the sizes.
