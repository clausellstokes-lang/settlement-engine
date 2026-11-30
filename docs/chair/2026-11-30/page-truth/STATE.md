# PAGE-TRUTH 128: STATE at the stop (06:51 UTC on 2026-11-30, `date -u`)

The program is moving to another account (the chair's STOP AND RECORD, by the owner's order). Every run was stopped at 06:51 UTC. Branch `lane/page-truth-128-2026-11-30`, cut from `lane/join-2026-11-14` at b340f50a0. Everything below sits in ONE WIP commit, the one that carries this file. No unit has a commit of its own yet; each was to get its own commit (red first, then green, then a mutant red), and each still needs that split.

## Rulings I work under (the chair's, recorded at chair 7b1cf14e05)
- **Q1 / U5: option (a).** The frozen card reads the live LIBRARY of the DM's authored rites (`customContent.traditions`) and nothing else from the store. AUDIT-2.2's floor goes to `{ phase, customTraditions }` by its own door, citing OWNER-ANSWERS-2026-11-30.md decision (5). The plant `tests/ui/frozenExportNoLiveRites.test.jsx` (on the voices join, not on this base) must:
  - plant a LIVE world value (campaign, worldState, a live settlement that differs from the stored one) and assert that none of it crosses;
  - plant an authored rite and assert that it prints;
  - assert the options bag holds exactly those two keys.
  With no library loaded, the export prints no rite and does not fail.
- **Q2: order of work.** Build U1, U2 and U4 now, on b340f50a0. When the voices join lands, the chair sends the new line's hash; merge it (a plain merge). Then build U3 and U5 on top, using the voices' threading (`customTraditions` in the generateSettlementPDF options, SessionMode's store read). Do not duplicate that threading. Name any collision at the TIP.
- **Q3 / U1.** The rule: where the rest of the line stands, delete the party clause; where the party is the object, the act becomes the town's own; add no new fact. The proposed wording table is ACCEPTED line by line, including "someone everyone here knows" and "are each gathering support". power.generated.js changes only through its source and `gen:dossier-prose`. SCOPE (ii): U1 takes the named sources; the walker pins the extras in a SHRINK-ONLY list, which may never grow; they go to the INBOX as point **128b**, and the 13 (in fact 14) faction seeds' proposed wording goes to the chair before any build. The exemptions stand.
- **Q4 / U3 shape: yes to (a)–(e)** (chair 7b1cf14e05):
  - (a) a custom rite gets `window: null`, so no "Kept in …" line prints;
  - (b) in an unlit town that has custom rites, the PDF chapter prints only the DM's rites;
  - (c) the session view gets one small section listing the DM's rites ("Your traditions" was my proposed title; check the record for the chair's title);
  - (d) search is covered by (a);
  - (e) lit towns are left as a residue.

## BUILT and proven (unit-level proofs only; NOT committed as units)
- **U2, the players' trust grade.** `src/domain/causalState.js :: deriveSocialTrust`: a card that carries no `structuralRank` (the players' record) is read from the standing its own memberships show (`people/membership.js :: structuralStandingOf`, rank 1 = head = 'dominant'). The veil is not widened. A card that carries its rank is read by the rank alone, so the owner's grade cannot move.
  - Test: `tests/domain/playersTrustGrade.test.js`. Red first (1 failed, 2 passed): CONFIRMED. Green (3 of 3): CONFIRMED. Mutant M1 (the fallback removed) reds case 1, and mutant M2 (the rank-carried guard removed) reds case 3: CONFIRMED.
  - NOT proven: the governing suites (the 78 test files that name causalState, SubstrateTab or membership). The run was stopped twice and never finished: UNVERIFIED. Also not done: the C/V measure, the first-paint bytes (causalState is EAGER; a few dozen raw bytes are expected; the owner's to sign), and lint and the two typecheck configs.
  - The shadow-economy residue is a NOTE for the owner, not cured (the brief's instruction).
- **U1, party-placing lines.** The fourteen spans are cured exactly as in the accepted table:
  - stressTypes.js: 7 crisis hooks + the famine twin;
  - crisisHooks.js: the collaborator phrase and its fill;
  - historyData.js: the infiltration hook;
  - safetyProfile.js: two hooks;
  - DS-POW-6 GM ADVISORY v1, through `docs/content/RECEIPT_POOLS_DOSSIER_STATE.md`, a WORD_CORRECTIONS row in `scripts/generate-dossier-state-prose.mjs` (the generator's own door, which demanded it) and `npm run gen:dossier-prose`. Only power.generated.js changed among the generated files.

  Doors moved:
  - `docs/census/declarations/STRESS_TYPE_MAP.json`: the ledger text of 6 crisisHook cells re-pointed to the live text. census2dTables looks the famine's declared set up by the ledger text, so it was required.
  - `tests/domain/crisisHooks.test.js`: two siege expectations.

  Walker: `tests/lint/partyPlacingLines.walker.test.js`, the shrink-only OWED list (point 128b) plus the EXEMPT list. Red first (2 failed, on exactly the 14 spans): CONFIRMED. Green, with crisisHooks.test and census2dTables (3 files, 41 of 41): CONFIRMED. Mutant (the siege's party sentence put back) reds it: CONFIRMED.

  **Correction to my counts to the chair:** I said 25 extras. The walker finds **28** in the OWED list: TRAD_HOOKS 12 (not 11), factionResponses hookSeeds 14 (not 13), hookEscalation 1, and one I had not named, `src/data/narrativeData.js` STRESS_DESCS "…sees your group, and is gone." (the arrival scene). The 28th is in the list and needs the chair's word.

  NOT proven: the goldens (births move, so the generator golden masters are expected red; they are the owner's to sign and were NOT re-recorded); proseCorpusBytes (power.generated.js and historyData.js shrank; their rows must be lowered); the census rows of the new walker; the mutation-coverage-manifest row the walker owes (tests/lint is an enforcer dir); the lighting census (new test files); lint, typecheck, and the C/V measure. All UNVERIFIED.
- **U4, "How they deal".**
  - **MEASURE-FIRST FINDING (CONFIRMED on the partial base run, 707 towns):** the trait line (`npcData.js :: dealingLineFor`) is ALREADY given out in turn by E13b's town pass (`people/dealingLinesOfTown.js`, G39). Every repeat comes from the coherence overlay's whole rows (`npcGenerator.js :: getStressHistory`, NPC_PRESENTATION_MODES, picked with no held refusal): C 19 repeats from the overlay and 3 from E13b's ruled pool exhaustion (cities), 0 from title rows.
  - So the guard is NOT at `pickTitle` (that would break E13b's grouping). It is the leaf `src/generators/npc/dealingGuard.js :: presentationOnce`: one roll at a plain pick's index, falling through past a held line, the pick's row standing when every row is held. It is wired through getStressHistory's `held` and `narrativeGenerator.js :: enrichNpcCoherence` (heldByOthers of the town's lines, the secrets' idiom). The edits are on existing lines; npcGenerator.js stays at 930 effective lines (TRAIT_PRESENCE_DISTRIBUTION folded into the npcData import list).
  - Test: `tests/generators/people/dealingLineOnceInTown.test.js` (C dp-town-27, -69, -32, plus the roll-neutrality arms). Red first (3 births failed, 3 unit arms passed): CONFIRMED. Green with dealingLines.test (9 of 9): CONFIRMED.
  - NOT done: the mutant (planned: drop `heldByOthers(dealingNow, idx)` → expect case 1 red), the manifest row it owes (tests/generators is an enforcer dir), goldens (births move; the owner's), the measure, lint and typecheck: UNVERIFIED.
- **U3, U5:** not started, by the chair's order (they wait for the voices landing).

## Measurement
- Harness (committed): `docs/chair/2026-11-30/page-truth/tools/`. pt.measure.jsx and pt-run.sh birth C and V and walk the owner's page, the session view and the players' page, with grades and dealing lines; pt-dealing.mjs is the repeat-source analyser; birth.shared.mjs and walk.shared.mjs are the pilot's copies. Run: `sh tools/pt-run.sh <archive root> <out> 3`. About 5 s a town.
- The base run was stopped at **707 of 1,800** towns (C only, up to the cities). The partial jsonl is in `base-partial/`. **No per-unit measure has been taken: UNVERIFIED for every unit.**

## Exact next steps
1. Split the WIP into unit commits by explicit path:
   - **U2:** causalState.js and playersTrustGrade.test.js.
   - **U1:** stressTypes.js, crisisHooks.js, historyData.js, safetyProfile.js, the RECEIPT md, generate-dossier-state-prose.mjs, power.generated.js, STRESS_TYPE_MAP.json, crisisHooks.test.js and partyPlacingLines.walker.test.js.
   - **U4:** dealingGuard.js, npcGenerator.js, narrativeGenerator.js and dealingLineOnceInTown.test.js.
   - Do not rewrite this branch's history; add the split as new commits, or ask the chair.
2. For each unit:
   - run its governing suites on an archive of its commit;
   - name the expected-red goldens; do NOT re-record them;
   - lower the proseCorpusBytes rows;
   - add the manifest rows for the two enforcer-dir tests;
   - run lint and both typecheck configs on the touched files.
3. Rerun the base measure whole, then one run per unit tip (births moved, owner/session/players pages moved, C and V).
4. Then: the voices merge on the chair's hash, then U3 and U5, the lighting census at the tip by its own door, and "TIP? 128 <hash>".
5. INBOX 128b: send the chair the proposed wording for the 14 faction seeds and the 12 TRAD_HOOKS, plus the arrival line's question.
