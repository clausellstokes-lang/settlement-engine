# RENAME-TAIL HANDOVER (point 124c; written 20:56 UTC on 2026-11-29): FOR A FRESH SEAT

Read first: STATE.md (the rules; how to run every harness from this branch), TIP-124c.md (the units as of the last TIP),
then this file. Branch: lane/stack-124c-rename-tail-2026-11-29. The chair is session_01ACmDYYKmPYRrgSezWjBisz.
Nothing is in flight; the tree is clean; everything is pushed.

## DONE SINCE THE LAST TIP (61336001e)
- **THE SHIELD STOPPER**, READER 124c's, ruled at 20:10.
  - The fault: a town renamed to a word other towns' festivals hold, then renamed again, rewrote them.
  - Red: 84aeeed24, `townRenameReachesCampaign` (h), Vigil / Hollow / Landfall through the store; and the match test in
    `townRename.test.js`, whole-word and case-sensitive.
  - Cure: 3cadf6f5a, `townRename.js :: storedNamesOf`, a walker over the whole record. Its name-bearing keys are `name`,
    `faction`, `label` and `*Name`, not `title`. It is used by `campaignOtherNames`, `townNameRewrite` and
    `personNameRewrite`; every value but the old and the new name shields.
  - Measure (4): 16 towns x 6 words from other members' stored names, renamed twice: 0 leaves moved against a direct rename
    (`results/stopper-measure.jsonl`).
  - LIMIT (5), with its count: 1,264 bare capitalised words in 18,608 leaves of the lived store. Renaming to one and then
    again moves them ("Clock" 616 engine summaries, "Ideal" 482; `results/stopper-limit.jsonl`).
  - Births 1,800/1,800 identical; the gate 0; 22 touching files 148/148; typechecks 167/167 and 1,113/1,113; the lighting
    census by its door (32c6d6a1f).
  - tests/lint each alone at 32c6d6a1f: 228/231, the only reds the line's own (`results/lint-each-alone-32c6d6a1f.txt`).
- **THE K12 WIP PATCH** was rebuilt over the stopper (89d02f1a4). It applies at HEAD;
  it is NOT in the tree.

## OWED: THE CHAIR's RULINGS OF 20:22 UTC (READER 124c's other findings; its probes are on lane/reader-124c-2026-11-29
## at 7aa8abe77, docs/chair/2026-11-29/reader-124c/probes/ and results/). Then ONE "TIP? 124c <hash>" carrying the shield, A, B, C, D.
- **(A) `campaignState.eventLog` is a home the rename misses.**
  - Example: "Merchant Guilds took power in Koltun by coup.", written by CHANGE_RULING_POWER via the store's `applyEvent`, keeps
    the old name on 18/18: the Chronicle, the shared chronicle, the PDF, Foundry.
  - RULED IN SCOPE: the eventLog goes through the same shielded rewrite, in the same act.
  - EXEMPT: the rename's own record, `settlementRenameHelpers.js:105-114` ("X is now known as Y."), written only when
    `isCanon` (line 96; read).
  - In the TIP, say in one line which renames write it, and show no page says the old name except in that record. Red first.
- **(B) K11 IS WITHDRAWN.** On the served road the map member has no `_config` and no `_seed` (SQL sanitizer 210, pglite), so
  its tick is refused at staging with `no_seed`, on base and tip alike.
  - Revert 82b21595f and its test a2234966c in ONE commit, unless (C) needs part of it (then say which part).
  - Strike K11's row and limit from TIP-124c.md.
  - Write the refused tick as one row for the chair's prerelease list.
- **(C) K2-11 AMENDED CHANGES TOWNS NEVER RENAMED.**
  - A generated town's first decree tick writes `config` / `_config.customName` as the BORN name, because `storedConfigFor`
    carries `record.name`. From then on "Apply Saved Configuration & Regenerate" keeps that name, where the base draws a fresh
    one (3/3).
  - RULED: the one reader carries a name ONLY when the owner set it by a rename: a mark the rename action writes, or the
    store's own rename record. It never carries a name a tick or a birth wrote.
  - Red first on the reader's 3; then the born-town proof: 600 + 600 regenerations equal the base.
  - Where to start (read):
    - `editSlice.js :: storedConfigFor` (exported; carries `name` today);
    - `settlementRenameHelpers.js :: renameSettlementImpl` (where a mark would be written);
    - `townRename.js :: renameTownInRecord` (writes `config` / `_config.customName` on a rename);
    - the probe `tools/k211reader-probe.test.js.txt`.
- **(D) On a MAP-IMPORTED town, Apply Saved Configuration reads the row's column**, so the rename does not survive.
  - `SettlementsPanel.jsx :: onLoad` takes `data.settlement?._config || data.config`, and the served map member has no `_config`.
  - RULED: the same one reader, with the same owner-set mark, on this road too. Red first.
- **(E) K12 stays the owner's. The FILED patch is not sound.**
  - On DM-edited homes it rewrites the field but not its ledger value or original (49/49). See how
    `renameTownInRecord` keeps the edit ledger (`isEdited`, `rekeyUserEditOriginal` in `townRename.js`).
  - `factionRename.js :: NPC_NON_CASCADED_SURFACES` goes stale: the paths the patch cascades must leave it, and its pin
    must be rewritten, only on the owner's yes.
  - Amend the FILED patch (`WIP-K12-person-sentences.patch`) so it is ready; keep it out of the tree.

## NOTES FOR THE NEXT SEAT
- Every build is red first; the chair rules each measure; push after each unit; fetch before every push.
- Run `node scripts/check-observed-shape-readers.mjs` (exit 0) before any report that names a tip.
- Registers only by their own doors:
  - the lighting census: `LIGHTING_CENSUS_REFREEZE=... LIGHTING_CENSUS_NOTE=...`, on a clean committed tree, with no
    `tests/domain/zz_*` probes on disk;
  - the wiring census: `node scripts/wiring-census.mjs`;
  - the observed-shape door: `--write --raise-explained-writer=<reason>`.
- The lived world is built in `tests/store/townRenameReachesCampaign.test.js`'s beforeAll (producer 2, each month applied by
  `applyWorldPulseResultToState`).
