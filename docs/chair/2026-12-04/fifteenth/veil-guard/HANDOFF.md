# VEIL-GUARD handoff (2026-12-05, saved on the owner's stop order; WIP, not gated)

**The guarantee:** a players' page at rest prints no block the veil hid, whichever path made its record.

## What the guard holds
- **Census, count pinned** (`tests/security/veilMarksOnPlayersPage.test.jsx`, block A): every call in src CODE (`tests/helpers/codeOnlySource.js :: codeOnly`) of a galleryVeil.js function that reads a mark. The accessors are pinned (two mark maps; `isVeiled`, `veilGroupingsOf`, `veilChronicle`). Pinned readers: `src/components/new/tabs/DefenseTab.jsx :: DefenseTab → isVeiled` and `src/lib/gallery.js :: sanitizeDossier → veilChronicle`. A new reader reds until it has an arm.
- **A render arm per reader** (block B): the owner's page prints the block (asserted), and the players' page on each road (the page at rest, a gallery share at rest, the party link) does not. Block D records the one road a reader cannot reach: the party link serves no chronicle.
- **Record level per producer** (`tests/security/veilMarksPerProducer.test.js`): C1, a census of producer call sites (6 sites, count pinned) and of mark writers; C2, the marks on each producer's record equal applyVeil's (both maps); C3, the payload seam keeps the record it is handed; C4, no string on any players' record holds a term the seam would rewrite (with a control).
- **Both record states** on every arm: as born, and with a word the civility veil rewrites planted in printed names (the word is read at run time from `src/data/civilityLists.js :: TERMS`).
- Town: `generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: 'town', priorityCriminal: 80 }), null, { seed: 'veil-guard-3', customContent: {} })`.

## Expected red until the figures lane's cure is merged (cure commit on lane/figures-2026-12-05 after that lane's save)
- Block B: every "the players' page does not print it" arm (10: both readers, both states, every road each reaches).
- C2: every producer arm (10: five producers, both states).
- Everything else is green on 6761973cb9 (the censuses, the accessors, the owner arms, NOT VACUOUS, C3, C4, D).

## Not done yet
- Whole-directory gates (`tests/security`, `tests/lint`) not finished: stopped by the order. The partial tip run, without this commit, already showed reds in `ledgerLeakCriminalIncome.test.js` (3), `ledgerLeakChronicle.test.js` (1) and `printedFiguresOnPlayersPage.test.js` (1, known).
- The mutants: once the cure is merged, remove each carry in turn (groupings, houses) and show each reds at least one arm; then update the manifest rationale `veil-guard-red-first-2026-12-05`.
## Open, in order
1. Merge the figures lane's cure commit onto this branch; run both files: every arm green.
2. The mutants, as above; restore byte for byte.
3. `tests/security` and `tests/lint` whole, reds by name against the tip without this commit.

## Resume
```
git fetch origin lane/veil-guard-2026-12-05 lane/figures-2026-12-05
git worktree add <path> origin/lane/veil-guard-2026-12-05 && cd <path> && npm ci
sh scripts/gate-tail.sh npx vitest run tests/security/veilMarksOnPlayersPage.test.jsx tests/security/veilMarksPerProducer.test.js
```
