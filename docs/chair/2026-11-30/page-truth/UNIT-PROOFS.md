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

## Still to come (UNVERIFIED until filled in)
The governing suites per unit; both typechecks; the goldens by cause; the sizes.
