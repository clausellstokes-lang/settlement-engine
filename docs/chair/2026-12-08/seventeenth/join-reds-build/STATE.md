# JOIN-REDS 4 - STATE

`git rev-parse HEAD` at the start: **e0526b8f2a3abacb5148ef4ba0f32e09f4eaa55f** (`lane/fourth-join-2026-12-06`, the join). This branch,
`lane/join-reds-build-2026-12-08`, is cut there. Setup: `npm ci` (exit 0, Node v22.23.5) in the tree; a scratch worktree
(`../scratch`, detached, its own `npm ci`, exit 0) for placement. The lockfile is the same at every commit placed below.

THE UNIT (the seventeenth chair's prompt): five groups of reds the runs seat (JOIN-RUNS 1, `lane/join-runs-2026-12-08`) found; each read
by execution, placed on the commit that moved it, and laid as DEFECT, FIGURE or the test's own fault.

**LATEST: GROUP (1) LAID AND CURED. Groups (2) to (5) next.**

## GROUP (1): `tests/build/landingFixtureForgeRoad`, arms (a) and (b), 2 red

**Read alone at the join (22:05Z):** 2 of 2 red, both "expected { name: 'Cnocby', ...(39) } to deeply equal { name: 'Cnocby', ...(40) }".
The one key the store's forge carries and the script's birth does not: `customContentProvenance` = `{ schemaVersion: 1, scope:
'standalone', environment: { environmentId: 'system:vanilla', environmentRevisionId: 'system:vanilla:v1', source: 'vanilla',
environmentHash: aeb02a6f... }, bindingHash: null, materializedDefinitions: [], receiptHash: 719f8137... }`. Nothing else differs.

**Placed BY RUNNING, CONFIRMED (scratch worktree, 22:07Z):** green 2 of 2 at 68f5c4e8a9 (the parent), red 2 of 2 at **7a0b0c124**
"DOORS STOP Part 2 (context): the draw closed while custom content is closed; path A ..." (DOORS-DRAW).

**WHICH SIDE IS RIGHT: THE STORE'S. The key is ruled; the script was stale.**
- The real store has always stamped this on a town made by an account with no custom content: `customContentSlice.js ::
  getActiveCustomContentRuntime` answers `VANILLA_CONTENT_ENVIRONMENT` when the account holds no environment, and
  `settlementContentRuntime.js` hands that environment to the pipeline, which writes the receipt (`generateSettlementPipeline.js` lines
  157 to 165). The test's stub slice carries no `getActiveCustomContentRuntime`, so before 7a0b0c124 its forge took `environment: null`
  and no stamp: the stub hid the real button's stamp, and the two births agreed by that accident.
- 7a0b0c124's path A answers, while the custom content page is closed and the switch is on or unset, deep-equal to "an account holding
  nothing, vanilla stamp included" without asking the slice (the doors' `STATE-4.md` line 11). The doors' `DRAW.md` line 28 rules the
  stamp by name: "A today stamps a vanilla `customContentProvenance { scope:'standalone', environmentId:'system:vanilla', receiptHash }`
  on each town the store makes", and "a gate that empties content and tunables but KEEPS the vanilla stamp moves none of them". So the
  door made the stub's road the real road; the script never carried the stamp.
- NOT AN ENGINE DEFECT: no engine file and no store file is touched.

**LAID: THE SCRIPT'S FAULT (stale), CURED.** `scripts/generate-landing-fixture.mjs :: birthOnTheButtonsRoad` hands the pipeline the
content runtime of a reader who holds nothing, as the store does: `contentProvenance: { scope: 'standalone', environment:
VANILLA_CONTENT_ENVIRONMENT, bindingHash: null }` (and `customContent: {}` as before). One import added
(`src/domain/content/contentEnvironmentDefaults.js`). The vanilla spelling is the store's answer with the door closed (path A) and open
(the slice), so it holds either way. Every birth of the region (the town and its four neighbours) takes it; they are all "the button's
road" by the script's one spelling.
- Red first: the two arms red at the join (above). After the cure: **2 of 2 green** (22:06Z).
- **The committed fixture is NOT made again.** `landingFixtureFreshness` (which re-runs the script and diffs its bytes against
  `src/components/home/landingFixture.js`): 3 of 3 green before the cure and 3 of 3 green after it. The stamp never reaches the emitted
  module (no `customContentProvenance` in it, before or after). No stored figure moves.
- Every other reader of the script, by name, after the cure: `landingChronicleTagCategory`, `powerSentenceName`, `npcAimFrames`,
  `landingNarrationGrounding` green; `tests/lint/proseNumerics` 1 red, **RED ALIKE ON THE UNTOUCHED JOIN** (scratch worktree at
  e0526b8f2a, 22:07Z: 1 failed of 29; the baseline's `FaithSection.jsx` lines moved 256 -> 257): not this cure's, not in my five groups,
  named and not chased. `e2e/support/pageProof.js` and `e2e/landing-realm-capture.spec.js` import the script (the latter green at the
  runs seat's tip; not re-run here).
- **Plant G1** (22:07Z): the stamp's `scope` set to `'campaign'` in the script: the two arms **red 2 of 2** (`- "scope": "standalone"` /
  `+ "scope": "campaign"`); restored by sha256 (`9e52ccea9dc077ed`).

## SEEN, NOT MINE
- `tests/lint/proseNumerics` 1 red at the join (above).
