# VOICES-ENGINE PAUSE STATE (S-G1; paused 20:25 UTC 2026-11-28 for the account move, on the chair's word of 20:22)

Branch `lane/survey-voices-wip-2026-11-28`. The working tree was CLEAN at the pause: nothing is half-written in code.
Read first: the chair's rulings file `docs/chair/2026-11-27/eleventh/survey/RULINGS-VOICES-ENGINE.md` on `lane/chair-2026-11-08`
(V-5, V-6, V-7 READ WHOLE), then STATE.md and MEASURE-V4.md here.

## The last finished step
- **2cd405c57**: the id guard banks A3 + B3's eleven new lines by its own door (`node scripts/stable-pick-ids-door.mjs --write`).
- Accepted by the chair: "TIP? 732fd8451" (V-4 through D-2b), ACCEPTED AS BUILT 20:00 UTC; MEASURE-V4.md (19ac8ab31) accepted 20:04.
- Done since that TIP, each its own commit, pushed: V-6 13f7757cc; the tuning inventory by its door cb2d1122a (receipt 76/76);
  V-5 veil cases 7c1633b89 (`tests/security/voicesVeil.test.js`: criminal, hideable); V-5 ten cases 3ec08d7fd
  (`tests/domain/voices/voicesRulesHeld.test.js`); A3 + B3 imported a7e761584; id door 2cd405c57.

## What is half-done (not code: measures and cases)
- **V-5**: 11 of the first 12 held, each red on the reader's own mutant (checked by /home/user/scratch/mutate.py, each alone).
  `floor-no-giveback` SURVIVES and is EQUIVALENT since V-6 (0 of 300 C towns change under it): NOT YET TOLD TO THE CHAIR.
  Cases 13 (`lawful-no-veil-4`: isLawfulSpeaker without isHousePublic; in tests/security) and 14 (`lawful-ousted-4`: without
  `!n.ousted`), ruled 20:20, NOT WRITTEN.
- **The delta's measures**: C then V at 2cd405c57 were RUNNING and were STOPPED at 20:25 (C had begun at 20:24; partial output
  discarded). Not measured yet: no-line cards before/after V-6, the fractured seat's quotes, seat-secure .5's share, V's most-printed
  sentence, the person kind's top share, sameness, the build / sizes / bootSmoke.
- **V-7 (ruled 20:18)**: NOTHING DONE. Nor the two gate reds of 20:08 (any-casts typed; module-scope cwd).

## What was running, and the scratch that will be lost
- The command stopped (re-run it as is, from a fresh build of the bundle):
  `cd /home/user/scratch/vm && node build.mjs /home/user/settlement-engine /home/user/scratch/vm/bundle-voices.mjs harness-voices.jsx`
  `./corpus.sh voices /home/user/settlement-engine /home/user/scratch/vm/bundle-voices.mjs C > chain14C.log 2>&1; echo "EXIT C $?" >> chain14C.log; ./corpus.sh voices /home/user/settlement-engine /home/user/scratch/vm/bundle-voices.mjs V > chain14V.log 2>&1; echo "EXIT V $?" >> chain14V.log`
  (corpus.sh resumes from existing outputs: move `out/voices-*` away first; ~45 min each, ONE heavy run at a time.)
- LOST WITH THIS CONTAINER (not in the repo): the measure harness `/home/user/scratch/vm/` (build.mjs, harness-voices.jsx,
  corpus.sh, run.sh, analyze.mjs, attr.mjs, moved.mjs, crisismoved.mjs, sameness.mjs, plan-C.json, plan-V.json; the base bundle
  and the base build at /home/user/base/dist); the kept runs `out/keep10` (V-2, C+V), `keep11` (V-3 C), `keep12` (V-4 C at
  67d59853d), `keep13` (V-4 V at 732fd8451, and v4probe.json); the mutant runner `/home/user/scratch/mutate.py` with
  `/home/user/scratch/mutants.json` (the reader's twelve exact edits); the TSVs: `/home/user/scratch/lines2/` (C2-said-lines-A/B,
  D2-liar-lines-B, C3-infiltrated-A) and `/home/user/scratch/lines3/` (C3-said-lines-A at b3b5605c3, C3-said-lines-B at 12a06c035).
  The TSVs are all on their writers' branches; the reader's harness (READER VOICES, `lane/reader-voices-2026-11-28`) measures the
  same corpus and can stand in for mine.
- The generator command for the lines, all eight files, first files first:
  `node scripts/gen-voices-lines.mjs $L/C-said-lines.tsv $L/D-liar-lines.tsv $L2/C2-said-lines-A.tsv $L2/C2-said-lines-B.tsv
  $L2/D2-liar-lines-B.tsv $L2/C3-infiltrated-A.tsv $L3/C3-said-lines-A.tsv $L3/C3-said-lines-B.tsv`
  (L = the chair's `docs/chair/2026-11-27/eleventh/survey/lines`; L2 / L3 as above, from the writers' branches).

## The next steps, in order (the chair's 20:22 list; the rulings file holds each in full)
1. **V-7's seventeen lint cures**, by kind (READ V-7 WHOLE):
   - CODE: ruinFilterRoster (cardsOf.js reads raw `.institutions`: read through liveInstitutions); noLegacyFactionReaders
     (cardsOf.js:364 `factions`: the reader the walker names); drawDeclaredKeys (voicePlan.js #270, #337: a key of the walker's
     form); arcaneClassifierCensus (houseFamily.js:29: split arcane from ambiguous tokens, academy, sage); styleLaw ("a stranger"
     in 2 versions of saidLines.js: RE-WORD both, SEND THE CHAIR THE WORDS FIRST).
   - SANCTIONED READS: defenceFactReaders, factLayers (route through the named reader, else bank by the register's door with its
     reason); writerReach (bank `npc.presentation.disposition` by its door).
   - TEST HYGIENE: mutationCoverageManifest entries for the new tests; negativeAssertionAnchor's 3 (ceiling 0); seedLoopTotality's
     6 bare loops; moduleScopeCwd (voicesLinesImporters.test.js :: const ROOT, and one under tests/build: the house's root helper,
     back to tests/build 30, tests/lint 17).
   - REGISTERS by their own doors, each with its reason: proseNumerics, proseWiringCensus, sovereigntyLightingContract (3,841
     against 3,827). The tuning inventory is DONE (cb2d1122a). domainAnyCastBaseline: TYPE the any-casts (voicePlan.js 22,
     cardsOf.js 13, cardWords.js 1); never bank them.
2. **V-5's fourteen cases, the three veil rules first** in tests/security: criminal and hideable are DONE (7c1633b89); add 13
   `lawful-no-veil-4`. Then 14 `lawful-ousted-4`. Ten more are DONE (3ec08d7fd); tell the chair `floor-no-giveback` is equivalent.
3. **V-6**: DONE (13f7757cc); its measure is owed (no-line C 25 | V 15 before, at 732fd8451, by the town probe).
4. **The tuning inventory's door**: DONE (cb2d1122a).
5. **A3 + B3's import**: DONE (a7e761584, door 2cd405c57).
6. **The measures** on C and V at the new tip (above), the build, the sizes, bootSmoke.
7. **tests/lint WHOLE**: only the line's three reds (proseComposed, proseCorpusBytes, siteCoherenceRatchet) and NOTHING else,
   every red attributed against d54b266ab's base 003fd3b07.
8. Then **"IMPORT? <sha>"** with seat-secure .5's share (target < 1 in 4), V's most-printed sentence, the person kind's top share,
   no-line cards before and after V-6, and tests/lint whole.

## What a new seat must NOT repeat
- V-4's eleven cures, C-2, D-2, D-2b, V-6, the veil cases, the ten V-5 cases, the tuning door, the A3 + B3 import and its id
  door: ALL DONE and pushed. Do not re-import A3 / B3 (the id door already banks them: 162 scopes, 1198 ids).
- The four occupier own-person-card quotes (C dp-village-67, dp-village-86; V dp-village-67, dp-village-105) are RULED TO FIT
  (20:04): leave them.
- Never read a gate through a pipe (`sh scripts/gate-tail.sh`); never `npx vitest run` with no file; one heavy run at a time;
  take every hour from `date -u` immediately before sending (the chair corrected this seat's stated hour twice).
- No pull request, no force push, no `--no-verify`, never `master`; goldens, reference records, size budgets, tuning VALUES and
  shrink-only registers stay the owner's; a register moves only by its own door, in its own commit.
- Lessons: a `vi.doMock` in a loop leaks into the next iteration unless unmocked first; after `vi.resetModules()` a dynamically
  imported birth module needs `loadGenerationLawPayloads()` again; keep a JSDoc type annotation on its own declaration (the
  strict domain gate counts an implicit any).
