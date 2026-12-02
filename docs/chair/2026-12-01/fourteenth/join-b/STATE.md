# JOIN B — STATE (fourteenth chair; seat on `lane/join-b-2026-12-02`)

Start file: `docs/chair/2026-12-01/fourteenth/prompts/START-JOIN-B.txt` on `lane/chair-2026-11-08`.
The seat builds no behaviour and cures nothing: it merges points 128, 124e, 127 and 124d onto the line, settles what two points
changed in one file by keeping both, re-runs registers by their doors, runs the gates, and reports.
CONFIRMED = executed in this seat's container; UNVERIFIED otherwise. Hours from `date -u`.

## J1 — set up (CONFIRMED, 12:50 UTC 2026-12-02)

- Base: the line `lane/join-2026-11-14` = 3b04efafcff7eb5254df6de73ab9ef8ec780fac4 (the branch `lane/join-b-2026-12-02` already
  stood there, local and remote). `npm ci` exit 0; unshallowed; `review-fixes-2026-07-08` fetched.
- Points, each read at its remote tip and each a descendant of 08bbea4e7 that contains neither 130 nor 129:
  128 f6e81a0faa3a135c27520427e4939c9485322ffc, 124e a3fce78636e60ea00477efc440896f5ce98335dc (both named in the start file);
  127 at e123fd768 and 124d at 3ee4b445c on origin (NOT merged until the chair's message names them).
- Births tool: the eleventh chair's `docs/chair/2026-11-27/eleventh/rmeasure/tools/births.mjs` (plan-C, plan-V; sha256 of
  each born record), copied to scratch outside the repository; each tree in its own detached worktree. Base: 1,800 born.

## THE OVERLAP TABLE (`git diff --name-only 08bbea4e7 <sha>`; "base" = 130 + 129, i.e. 08bbea4e7..3b04efafc)

### Source and test files that two or more change (docs/chair excluded), and the textual result (`git merge-tree` dry runs)

| file | changed by | textual conflict | settlement |
|---|---|---|---|
| `src/domain/factionRename.js` | 124e, 124d | 124e x 124d (imports) | the shared three: KEEP BOTH (diff below at the 124d merge) |
| `src/store/aiSlice.js` | 124e, 124d | 124e x 124d (`applyCosmeticRename`) | the shared three: KEEP BOTH |
| `src/lib/narrativeMutations.js` | 124e, 124d | none | clean |
| `src/domain/crisis/crisisHooks.js` | 128, 127 | 128 x 127 | RULED JB-1 (1): both |
| `src/domain/voices/cardIds.js` | 124e, 127 | 124e x 127 | RULED JB-1 (2): combine by road, one test of the seat's |
| `src/components/settlements/helpers.js` | 124e, 124d | 124e x 124d (`aiDataOf` twice) | RULED JB-1 (3): 124d's exported one only |
| `tests/property/editCorpusRatchet.test.js` | 124e, 124d | 124e x 124d (the pinned pair) | RULED JB-1 (4): measured; [22, 2] or STOP |
| `vite.config.js` | 124e, 124d | 124e x 124d (the lazy row and its note) | RULED JB-1 (5): both modules, both notes |
| `src/components/SettlementDetail.jsx`, `settlement/EventComposer.jsx`, `store/settlementPendingEdits.js`, `store/settlementRenameHelpers.js` | 124e, 124d | none | clean |
| `src/components/settlementDetail/SettlementDetailEditNames.jsx` | 124e, 127, 124d | none | clean |
| `src/components/session/SessionMode.jsx`, `generators/generateSettlementPipeline.js`, `narrativeGenerator.js`, `npcGenerator.js`, `people/representatives.js` | 128, 127 | none | clean |
| `src/data/people/personMention.js`, `src/generators/people/goals.js` | 127, 124d | none | clean |
| `src/components/settlements/SettlementCard.jsx` | 128, base | none | clean (at the 128 merge) |
| `src/components/surveyor/InterpretApplyPanel.jsx`, `tests/components/surveyorInterpretApplyPanel.test.jsx` | 124d, base | none | clean |
| `src/utils/generateCampaignPDF.js`, `src/utils/generateWorldBook.js` | 127, base | none | clean |

### Registers, censuses, baselines and manifests that more than one moves, each with its DOOR

| register | moved by | door |
|---|---|---|
| lighting census `tests/lint/.lighting-census-baseline.json` | all four and base | `LIGHTING_CENSUS_REFREEZE='JOIN B' LIGHTING_CENSUS_NOTE=… npx vitest run tests/lint/sovereigntyLightingContract.walker.test.js` on a clean tree; LAST |
| wiring census `docs/content/wiring-census.json` (producerIndexFiles) | all four and base | `node scripts/wiring-census.mjs`, then `--check` |
| mutation-coverage manifest `scripts/mutation-coverage-manifest.json` | 128, 127, base | entries by hand, the union; `tests/lint/mutationCoverageManifest.test.js` |
| phone census `tests/components/phoneChromeFloor.census.test.js` `/settlements` | 128 (866→867), base (129: 866→865) | the census test re-measures; never a sum |
| writer-reach `scripts/.writer-reach-baseline.json` | 124d (row open, K12-S36), base | `node scripts/check-writer-reach.mjs --write`, shrink-only, clean tree |
| presumedThings `tests/lint/presumedThings.widened.register.json` | 128, 127, base | `node scripts/presumed-things-door.mjs --check`; its walker |
| presumption classes `tests/lint/presumptionClasses.register.json` | 128, 127 | its walker in `tests/lint` |
| prose numerics `tests/lint/.prose-numerics-baseline.json` | 128, base | `tests/lint/proseNumerics.test.js` |
| edit-corpus ratchet `tests/property/editCorpusRatchet.test.js` (the pinned pair) | 124e, 124d | measured by import (JB-1 (4)) |
| first-paint register `tests/build/vendorPdfLazy.test.js :: CLOSURE_BUDGET_BYTES` | none moves it | NOT MOVED (127-38, 127-40) |

Moved by one point only (verified by their ordinary runs in `tests/lint` and the points' own tests): observed-shape readers
baseline and STRESS_TYPE_MAP (128); factLayers register and the dossier phone floor test (127); the affordance manifest (124d).

## J2 — THE MERGES

### 128 (f6e81a0fa) — CONFIRMED, 13:0x UTC

- `git merge --no-ff f6e81a0fa`: merge commit 6c99329d2. THREE conflicts, all registers; no source or test conflict.
  - the manifest: the union (129's U1 rationale and invariant row; 128's U1 and U4 rationale and invariant rows), JSON valid.
  - the phone census: both comments kept, 128's value in the merge commit; then its door (b2ff45d5f): the census on the merged
    tree reported `/settlements floored 867 -> 866`; set to 866; 9 of 9 after.
  - the lighting census: the line's side; its door runs LAST, once, after the last merge.
- A register git merged SILENTLY: the wiring census. 129 and 128 each moved producerIndexFiles 1492 -> 1493 in the same hunk,
  so the merge kept one move and `--check` went red. Its door (8259a5dae): 1493 -> 1494; `--check` exit 0.
- Mechanical check: HEAD differs from f6e81a0fa only in the line's (130 + 129) files, and from 3b04efafc only in 128's files
  plus the phone census row.
- Births (CONFIRMED): the merged tree (8259a5dae) against 128's own tip f6e81a0fa: 1,800 of 1,800 byte-equal; against the base
  3b04efafc: 636 differ (C 312, V 324), exactly 128's stated "the same 636 towns" against the line (the base born equal to
  08bbea4e7 by JOIN A).
- 128's own test files (16, from `git diff --name-only 08bbea4e7 f6e81a0fa -- tests`) on the merged tree: 177 passed, 1 red:
  `powerEconomyFreshness` A4, on the base's whole-suite red list (shards LANDJA `failures.tsv`) and named by 128 as the line's.

### 124e (a3fce7863) — CONFIRMED, 13:35 UTC

- `git merge --no-ff a3fce7863`: merge commit 7fb0040f3. ONE conflict, the lighting census (the line's side; its door LAST).
  No source or test conflict (the three files 124e shares with 124d are not yet in play).
- The wiring census merged textually and went stale: 124e's own move is 1492 -> 1494 (`powerNameHeld.js`, `powerNameMatch.js`);
  its door (6383ee84d): 1494 -> 1496; `--check` exit 0.
- Mechanical check: HEAD differs from a3fce7863 only in the line's and 128's files and this STATE.
- Births (CONFIRMED): 124e's tip against the base: 1,800 of 1,800 byte-equal (its claim); the merged tree against 128's join
  (8259a5dae): 1,800 of 1,800 byte-equal; against the base: the same 636 as 128.
- 124e's own test files (28) on the merged tree, in seven pieces: 316 passed, 4 red, all in `tests/property/editCorpusRatchet.test.js`:
  A3, A4, A7 (on the base's whole-suite red list) and **A8 "the family declared instruments hold at this seam", RED BY NAME AS
  124e's OWN (ruling JB-2)**: "the scan is not vacuous: factionRename.js HAS src/ importers: expected 5 to be 4". Run alone at
  124e's own tip a3fce7863: the same red (1 failed, 7 skipped). Cause: 124e-10's guard (7e3756381) added `src/domain/powerNameHeld.js`,
  a fifth static importer; 124e's gates ran before the guard. By JB-2 the pin is set ONCE, by measurement, after the last merge,
  in its own commit naming each importer and the point that added it.

### 127 (e123fd768) — merged; ONE JOIN RED, a STOP sent to the chair (14:10 UTC)

- The chair's message named e123fd768cf7323c4d87f774ae48a2501780ae59. Merged first on a detached side worktree (81784b812, census
  8faf32fa4) while 124e's tests ran; brought onto the branch after 124e's push by the same merge (`git merge --no-ff e123fd768`,
  the six conflicted paths taken from 81784b812; commit 7d3b36824, its message reused) and the census commit cherry-picked
  (3fa277c79). The branch's tree equals 8faf32fa4's but for this STATE.
- Conflicts: registers four (the manifest and the presumedThings widened register: the union, JSON valid, `presumed-things-door
  --check` fresh 0 stale 0; the wiring and lighting censuses: the join's side); sources two, by ruling JB-1:

**JB-1 (1) `src/domain/crisis/crisisHooks.js`, BOTH** (`git show 7d3b36824`, combined diff; first column 124e's join, second 127):
```
-       && (!slot.holds || slot.holds.test(rosterRoleOf(r))));
+       && (!slot.holds || slot.holds.test(titleWordKey(rosterRoleOf(r))))); // CULTURE-TRUE 127 (127-17) …
 +    // A STORED HOOK THAT ALREADY CARRIES THE SLOT'S SENTENCE (128-S10): … (128's block, 13 lines, unchanged)
 +    const lead = slot.carries ? slot.carries.split('{holder}')[0] : '';
 +    if (lead && line.includes(lead)) { … continue; }
 -import { STRESS_TYPE_PRINT_SIBLINGS } from '../../data/stressTypes.js'; // …
 +import { STRESS_TYPE_PRINT_SIBLINGS, OCCUPIED_COLLABORATOR_SENTENCE } from '../../data/stressTypes.js'; // …
+ 
+ import { titleWordKey } from '../../data/holderTitleForms.js'; // CULTURE-TRUE 127 (127-17 (3))
```
PROOF (CONFIRMED): 128's arms (`tests/domain/crisisHooks.test.js`: the two line-born stored towns, the 21 occupied towns, the
newborn arms) and 127's (`tests/domain/titleKeyDoor127.test.js`, `tests/generators/resolveCrisisCast.test.js`): 60 of 60.
THE RENDER: of the 21 occupied towns of C and V on the join, one collaborator is a woman holding a minted office: C dp-village-86,
Mathilde Müller (female; role "the priest", title "the priestess"). `CrisisTab` rendered (jsdom, the owner's audience) on her
NEWBORN town (the join) and on her town BORN BY THE LINE and stored (record sha256 f1ae368d…, equal to the base's birth):
newborn "…The occupation's local collaborators include Mathilde Müller."; stored "…include Mathilde Müller, someone the players
will recognise." (the line's own print, 128-S10). Each: the collaborator sentence ONCE; her name in the hook once (the tab's
other mention is the cast row "collaborates: Mathilde Müller"); no "priest" and no "priestess" anywhere on the tab. The other five
collaborator casts are men.

**JB-1 (2) `src/domain/voices/cardIds.js :: powerCardId`, COMBINED BY ROAD:**
```
 +export const powerCardId = (name, settlement) => {      (124e's signature and roster road, unchanged)
 +  const at = roster.findIndex((f) => … === n);
-   return at >= 0 ? `power.${at}` : factionIdFromName(n) || n;
++  return at >= 0 ? `power.${at}` : factionIdFromName(governmentMatchName(n)) || n;   (127's key as the fallback)
 -export const powerCardId = (name) => (str(name) ? factionIdFromName(governmentMatchName(str(name))) || str(name) : '');
```
THE CASE NEITHER POINT TESTED (a settlement given, its roster lacking the name, the name a government's new form): the combined
function returns 127's alias key (`factionIdFromName('Church Council')` for "Temple Council"), where 124e alone returned the bare
name's key. 124e's roster match compares the exact display name (`.faction`, else `.name`). MEASURED (CONFIRMED; a measure module
over every power card a surface asks for: the owner's strata roster names and the roster rows' `.faction`/`.name`): C and V,
1,800 newborn towns, 6,678 cards: differing from 124e 0, differing from 127 (name alone) 0, the roster road missed 0. The 45 V
towns that hold a government name plus 20 others (every 90th of C from 0, of V from 45), NEWBORN: 249 cards, 0 / 0, missed 0;
the same 65 as the LINE BORE AND STORED them (old names in the roster), read by the join's code: 249 cards, 0 / 0, missed 0. So
the fallback never fires on today's surfaces, and 124e's match need not try the alias: every caller in `src` passes the
settlement and every name it passes is a roster row's own. THE SEAT'S ONE TEST, `tests/domain/voices/powerCardIdRoads.test.js`
(cf3a3ae55): the three cases; RED FIRST on each point's tip (124e 2 of 3, 127 2 of 3), green on the join; MUTANT (the fallback
back to `factionIdFromName(n)`) red 2 of 3.

- Births (CONFIRMED): 127's tip against the base: 1,115 differ (C 562, V 553), its stated figure. The join against the base:
  1,317 = the union of 128's 636 and 127's 1,115: 681 moved by 127 only, each byte-equal to 127's tip; 202 by 128 only, each
  byte-equal to 128's tip; 434 by both (a new record: both points' changes in one town); 483 moved by neither, 0 of them moved.
- Wiring census by its door (3fa277c79): 1496 -> 1497 (127's own +1).
- 127's own test files (63, outside `tests/lint`; plus `tests/build/landingFixtureFreshness.test.js`, which spawns a script, and
  the seat's test) on the join, in nine pieces: 606 passed, 2 red. `landingFixtureFreshness` green (the committed fixture
  unchanged); `unaffiliateOneWord127` green.
  - `tests/domain/worldFactRederive.test.js` A7: on the base's whole-suite red list.
  - **`tests/domain/officeTwinRules127.test.js` "127-33: … a KEPT woman holder in a people reroll keeps the office's one slot >
    V dp-village-126, Eadgyth Klein edited (kept), five reroll seeds": A JOIN RED.** Each reroll seed deals a SECOND holder of
    her office beside her ("0: Klara Zimmermann, Eadgyth Klein", …). Green at 127's tip; placed by scratch merges (not pushed)
    of 127 onto each tree: the old line 08bbea4e7 green, the base 3b04efafc green, 124e's tip green, **128's tip f6e81a0fa RED**.
    Narrowed on the 128+127 scratch: each of 128's 17 generator/domain/data/store files set back to 127's version in turn: only
    `src/generators/generateSettlementPipeline.js` turns it green; within it, dropping only 128-S14 (3)'s
    `slotIds: plan.ids` from `regenNPCsPipeline`'s `mergePreservedNpcs` call turns it green. INFERRED, not traced: 128's plan
    chooses each keeper's fresh slot on the roster BEFORE enrichment (`displacedPlanOf`), and 127-33's one-slot rule needs the
    office's fresh holder to be the card the keeper displaces; the planned id names another card. A behaviour interaction of
    two points: NOT the seat's to cure. SENT TO THE CHAIR; the merge stays, nothing further merged.
- RULED JB-4 (the chair): push 127's merge with the red named (done, 63f2bdbab); RULED 128-S15: 128's builder reverts its
  128-S14 (3) `slotIds` plan; a NEW 128 sha follows, merged ON TOP of this join; `officeTwinRules127` must then be green.
- JB-4 (3), the chair's measure (CONFIRMED; read-only side worktrees): every card whose role ONE card holds, kept alone, over the
  five 127-33 reroll seeds, in six towns (V dp-village-126, -127, -15, dp-town-45, dp-hamlet-75; C dp-village-86): 72 cards, 360
  trials. A second holder of the kept card's role: 128's tip f6e81a0fa ALONE 34; fea8cff6b 2; the line 08bbea4e7 2 (the same
  two on all three trees: V dp-town-45 Ranveig Finsson, the bowyer, seed 4; V dp-hamlet-75 Komnenissa Bryennios, the stable
  keeper, seed 4). 128's tip adds 32, on 7 cards in five towns, men among them: 128-S14 (3) regressed the line by itself.

### 124d — PREPARED on a side worktree against 3ee4b445c (its final sha not yet named; K12-S37 to come)

- Merge 358ef83d7 (side worktree, not on the branch). Conflicts: registers three (wiring census, lighting census, writer-reach
  baseline: the join's side, each by its door after); the shared three, KEPT BOTH:
  - `src/domain/factionRename.js`, the import block. Base: `substituteWholeWord` and `powerNameAfterArticle, powerSentenceName`.
    124e removed both (its power code and their uses moved to `powerNameMatch.js`); 124d kept both and added the `townRename`,
    `personRename`, `personMention` imports. Kept: 124d's four lines without the power-print import (0 uses left in the merged
    file; 124e's removal kept); `substituteWholeWord` stays (1 use, 124d's person pass).
  - `src/store/aiSlice.js :: applyCosmeticRename`: the signature takes both `power` (124e) and `selfId` (124d); the town road
    `townRename.js` (both); the person's copy by 124d's `personAiCopyPass` (lazy `factionRename.js`, K12-S13); the power's by
    124e's `powerRenameOfAiCopy`; 124e's comment on the power's copy kept.
  - `src/lib/narrativeMutations.js`: merged clean.
  - By JB-1: `helpers.js` 124d's exported `aiDataOf` only (the observed-shape checker exit 0); `vite.config.js` both lazy rows on
    factionRename.js's one line and both foot notes; `editCorpusRatchet.test.js` both comments, the pair measured at the end.
- A8's scan on the prepared tree: 5 importers (124d adds none; its AI copy imports `factionRename.js` dynamically).
- THE WRITER-REACH REGISTER at 124d's merge (K12-S36 void, the chair, 14:05): it CONFLICTS (129's freeze in the base, 965351de7;
  124d's re-freeze 68c843ee0, 007f2c857). Neither side whole on the joined tree: the base's side reds `writerReach.walker`
  "surfaceReach grammar round-trips" on `long on intent` (frozen web-transitive=N, live R: 124d's reader); 124d's side reds it on
  `judgments on generationCoherenceReceipt` (129's row, live web-transitive=N). 124e+124d green 52/52; base+124d red. The check
  HOLDs (12,726 judged, DARK 1,405, no debt). Its door (`--write`) asked of the chair; NOT run.
- RULED JB-5: the writer-reach door runs ONCE on the FINAL merged tree (after 124d's final sha and 128's new sha), clean tree,
  its own commit, before the lighting census; shrink-only; before/after figures and the two reconciled rows in the message.

## J3 — the base's side of the gates, measured ahead (CONFIRMED, on a worktree at 3b04efafc)

- (g) `npm run build` at the base; `VERIFY_DIST=1` `vendorPdfLazy`, `generationWorkerLazy`, `engineChunkLazy`: first paint raw /
  gzip / Brotli 1,211,455 / 386,806 / 324,596 (JOIN A's figures exactly); the generation worker 2,752,903 B (ceiling 2,579,708,
  red at the base: the line's own); the lazy engine chunk 938,024 B (ceiling 909,928, red at the base). 5 red of 99, all budgets.
- (c) the spawning tests (every test file that uses `child_process`, or imports a `tests/` helper that does: gitFixture,
  goldenRecordDoor, gitObjectStore, troubleHooksPoolsSnapshot, stablePickIds.shared), outside `tests/lint` and `tests/security`
  (whole in (d) and (f)): 128 files at the base, 20 red tests in 10 files (the edge bundles' reproducibility 5, the golden
  masters and the herald desk 5, the pin seam 6, the census and shift register 3, the cartography calibration 1). The list by
  title is the comparison for the tip.

### 128's new tip (edae4c23a, 128-S15: the revert of 128-S14 (3) and a one-holder arm) — CONFIRMED

- `git merge --no-ff edae4c23a` on top (89409d770): NO conflict. `regenerationPreservation.js` equals edae4c23a's;
  `generateSettlementPipeline.js` differs from edae4c23a's only by 127's own lines. 128's first merge stays in history.
- `officeTwinRules127` (the 127-33 kept-holder case) GREEN; 128's one-holder arm in `dealingLineOnceInTown` GREEN on the joined
  tree (18 of 18 across the two files).
- The 360-trial measure (JB-4 (3)) on the joined tree: second holders in 2 trials, the line's own two exactly (V dp-town-45 Ranveig
  Finsson seed 4; V dp-hamlet-75 Komnenissa Bryennios seed 4); 0 more.
- Births: equal to the 127 join 1,800 of 1,800 (the revert moves none); against the base 1,317, the union as before.
- 128's 16 test files on the joined tree: 177 passed, 2 red: `powerEconomyFreshness` A4 (the base's) and the phone census
  `/settlements floored 866 -> 867`: 124e's +1 (JB-3), CARRIED RED BY NAME, re-measured once on the final tree.
- CARRIED RED BY NAME until the final tree: `editCorpusRatchet` A8 (JB-2) and its pair (JB-1 (4)); the phone census (JB-3).

### 124d — CONFIRMED: merged fourth (81fdbffcb, 0bd05c0ea), then its final tip on top (671640401, 4228c81b6)

- 81fdbffcb merged with the conflicted paths taken from the prepared merge (358ef83d7, diffs above); K12-S37 merged clean. The
  chair's stopper hold found it merged locally and unpushed; RULED K12-S39 (124d stays): pushed 0bd05c0ea. Its final tip
  671640401 (K12-S38, K12-S40: the guard filter removed in `personRename.js`; tests; `personRenameDuringAdvance` carries `selfId`)
  merged on top (4228c81b6): one conflict, the lighting census (the join's side; its door last). Pushed.
- Births: equal to the previous join 1,800 of 1,800; against the base 1,317 (the union of 128 and 127).
- 124d's and 124e's 50 test files at 0bd05c0ea: 494 passed, 6 red: `editCorpusRatchet` A3, A4, A7 (the line's) and A8 (the held
  pin); `personRenameDuringAdvance` (a) (red at 124d's own tip too: `selfId`; cured in 671640401); `personRenameAiCopyServerBar`
  (1) "anti-vacuity … expected 63 to be 62". That last is GREEN at 124d's tip; PLACED (JB-6) by scratch merges: 127+124d 63,
  128-new+124d 62, base+124d 62. Every counted leaf dumped on both trees: 61 the same, 6 the same leaf paths in 127's title forms,
  ONE new: V dp-town-11 `.connectionsMap[7].from` "Christophoros Comnenus (the master baker)" (127 re-deals that town). With the pin
  at 63 (scratch, not committed) all 8 of the bar's tests green. RULED JB-6: a count following from 127's births; moved by
  measurement in its own commit. The cause inside 127's re-deal is INFERRED, not traced.
- 124d's own tip also reads the phone census `/settlements` 867 (unreported; JB-3).

## NEXT: the end-of-join registers once, in order (JB-6's pin; A8's count; the pair; the phone-floor rows; the writer-reach door,
JB-5; the wiring census if stale; the lighting census LAST); then gates (a) to (h); then `JOIN B <sha>`.

## THE END-OF-JOIN REGISTERS (CONFIRMED; each its own commit, in the agreed order; pushed at fdc9cb316)

| commit | register | figure |
|---|---|---|
| 09cabefb7 | JB-6: `personRenameAiCopyServerBar` references at narration | 62 -> 63 (127's re-dealt V dp-town-11, `.connectionsMap[7].from`) |
| 2fcfc0285 | JB-2: A8's src importers of `factionRename.js` | 4 -> 5 (124e's `powerNameHeld.js`) |
| c553b76f5 | JB-1 (4): the non-cascaded pair | [22, 14] -> [22, 2] (124e +1, 124d -12) |
| d1ff18757 | JB-3: phone census `/settlements` floored | 866 -> 868 (129 -1, 128 +1, 124e +1, 124d +1) |
| 72b016e33 | JB-7 / 124e-26: A8's anchored arm records the chair's grant (test only); mutants: a second ledger importer reds, a second use reds | A8 green |
| 89f985840 | the wiring census | 1497 -> 1498 (124d's own +1) |
| ac25f35f5 | JB-5: writer-reach `--write`, once | cohort 1365 -> 1365; HOLD 12,726 judged, DARK 1,405, no debt; walker 52/52 |
| fdc9cb316 | the lighting census, LAST | files 3977, parked 537, credited 3440, titles 32967, suiteTitles 9287 (base + each point's own delta + the seat's test) |

## J3 — THE GATES on fdc9cb316 (CONFIRMED), each against the base 3b04efafc

| gate | at the tip | against the base |
|---|---|---|
| (a) births C and V | 1,317 differ: 128 636 and 127 1,115 (434 in both; 681 by 127 alone, 202 by 128 alone); 124e 0; 124d 0; 0 outside | the sum of the stated moves as a union |
| (b) the points' own test files (128, outside lint and security, with the seat's test and the landing fixture's) and (c)'s spawning tests (128 files, the same list at base and tip), in 22 pieces | 2,447 passed, 18 red: the base's 20 spawning reds less the five golden-master and herald titles (green at the tip; the tip's goldens equal the base's state), plus `worldFactRederive` A7 and `powerEconomyFreshness` A4 (both on the base's whole-suite list), plus ONE new: `storedTitleHonorific127` F3 (JB-8 (1)) | see JB-8 |
| (c) the import-graph slice | NOT RUN by the chair's word ("SHARDS COVER (c)": the four shards LANDJB2 on fdc9cb316) | — |
| (d) `tests/lint` whole | 239 files, 3,472 passed, 4 red: proseComposed 1, proseCorpusBytes 2, siteCoherence 1 | the line's four |
| (e) typechecks (the push hook at fdc9cb316) | full 167 / 167; strict 1,113 / 1,113; eslint 0 errors | at their ceilings |
| (f) `tests/security` whole | 168 files, 2,194 passed, 0 red, 1 skipped | the base's 2,194 |
| (g) `npm run build`; first paint raw / gzip / Brotli | 1,215,652 / 388,618 / 326,008 (+4,197 / +1,812 / +1,412 against the base; the points' own raw figures sum to +4,210: 127 +2,201, 124d +1,259, 124e +657, 128 +93). The generation worker 2,760,628 B (+7,725; ceiling 2,579,708, red at the base). The lazy engine chunk 939,075 B (+1,051; ceiling 909,928, red at the base). The same five budget reds as the base; none moved (127-38, 127-40). `personRenameLazy` green; `powerNameMatch.js` lands only in `coherence-lazy` and the two workers, outside the entry's 8-chunk static closure | base 1,211,455 / 386,806 / 324,596 |
| (h) phone census `/settlements` | 868 by its door (the census green) | the base 865 |

THE SHARDS' NEW REDS (JB-8; placed and sent, nothing committed until the chair's word): (1) `storedTitleHonorific127` F3:
`personMention.js` 9 (listed 8) is the JSDoc word read as code after 124d's `SENTENCE_BREAK` regex literal holds quote marks;
`factionRename.js` 2 (listed 0) is 124d's `withLaterMentions` handing `gender` to the pronoun rule. (2) `implementationPackets`
"discharges a row…": `EM-R2` (128's `enrichNpcCoherence` signature) red at 128's tip; `EM-C4a` (124d's `renameNPC` call) red at
124d's tip; green at the base and 124e. (3) `powerStructure` F31: `relationshipArchetypes.js` 1 packed line, 127's own (red at its tip).

## THE SHARDS LANDJB2 ON fdc9cb316 (the chair's): 63 red = the line's 60 by name + the three of JB-8

### JB-9's cures (CONFIRMED; each its own commit)

| commit | cure | proof |
|---|---|---|
| eb1964230 | (1a) `personMention.js` `SENTENCE_BREAK`: the straight quotes written `\x22`, `\x27` (124d's line), a comment why | old against new literal over every string leaf of the 1,800 births: 6,878,942 strings, 281,687 matches, 0 differing (index, length), 0 differing splits; the six files that exercise it 89/89; `codeOf` counts 8 |
| 8e44e2fb2 | (1b) ruling 127-42: the closed gender list gains `factionRename.js: 2` (124d's pronoun) | the test 6/6; MUTANT a third `gender` in factionRename.js reds ("3 (listed 2)") |
| 878bb1a02 | (2) `PACKET_MANIFEST.json`: `EM-R2.requiredSymbols[2]` (128-S7 F2) and `EM-C4a.requiredSymbols[25]` (124d) set to the lines as they stand; both packets LANDED, none READY | implementationPackets 21/21; `validate`: 257 packets valid |
| 15a9e7160 | (3) `relationshipArchetypes.js`: 127's two imports on two lines | powerStructure 5/5 |

### JB-10 (named; nothing moved: the register is re-recorded at the close)

- (a) `generationForkCensus` "… the control row regenerated under both mocks": the control row's hash, pinned `71ea4d5f…`: the
  base `992a6d20…`; 128's tip edae4c23a alone `3eff13fc…`; 127's tip alone `b2d45c77…`; the join `83dafa70…`. BOTH 128 and 127
  move it, each alone to its own hash; the join composes the two (as the 434 births both points re-deal).
- (b) `safetyReaderBytes` "each town's every reader surface hashes as pinned": the base 3,172 moved surfaces, the join 3,173; the
  one more: `hxd-town-14 pdf.defense`. Its text (the PDF's Defense section's leaves) differs in ONE line, the healing house:
  base "Monastery or friary. Wounds and fevers treated one at a time; no beds to contain an outbreak." -> join "Monastic house.
  Wounds and fevers treated one at a time; …". Placed: 127's tip prints the join's words; the base, 128's, 124e's and 124d's
  tips print the base's. 127's U5 display name ("Monastery or friary" -> "Monastic house"), ruled in RULINGS-127 and on the
  owner's veto list (OWNER-VETO-127.md:73): covered by 127's own reading.

## THE GATES AGAIN on the tip after JB-9 (e797f5074 = the code of 15a9e7160 plus STATE), CONFIRMED

| gate | figure | against the base 3b04efafc |
|---|---|---|
| (a) births | equal to fdc9cb316 1,800 of 1,800 (the regex escape moves none); 1,317 against the base (128 636 ∪ 127 1,115; 124e 0; 124d 0; 0 outside) | the union of the stated moves |
| (b)+(c) the points' own test files and the 128 spawning files (32 pieces) | 2,831 passed, 25 red, 3 skipped: the base's 20 spawning reds; editCorpusRatchet A3, A4, A7; worldFactRederive A7; powerEconomyFreshness A4 (all on the base's lists); JB-8's two GONE; 0 new | 0 red not red at the base |
| (c) the slice | the shards (the chair's word) | — |
| (d) `tests/lint` whole | 239 files, 3,472 passed, 4 red: the line's four (proseComposed 1, proseCorpusBytes 2, siteCoherence 1) | the line's four |
| (e) typechecks | the push hook (full 167, strict 1,113, eslint 0 errors at fdc9cb316; re-read at this push) | at ceilings |
| (f) `tests/security` whole | 2,194 passed, 0 red, 1 skipped | the base's |
| (g) first paint raw / gzip / Brotli | 1,215,668 / 388,609 / 326,064 (+4,213 / +1,803 / +1,468; the points' raw figures sum +4,210); worker 2,760,644 B; engine chunk 939,075 B; the same five budget reds; none moved | 1,211,455 / 386,806 / 324,596 |
| (h) phone census `/settlements` | 868, the census 9 of 9 | 865 |
| the registers a source line could move, by check | wiring census `--check` 0; writer-reach HOLD 12,726 / DARK 1,405, exit 0; the lighting census walker green (in `tests/lint`); the phone census green | none moved |

## NEXT: push; `JOIN B <sha>` to the chair; the chair re-seats four shards; HOLD.

## JB-11 and JB-12 (after the shards LANDJB3 on 8407660277: the line's 60 plus ONE, 127's own)

- JB-11 (placed): `tests/ui/chronicleSnapshotShape.test.jsx` "INSTITUTIONS and NPCS render their real blurb…" FLIPS on every tree
  that holds 127. Alone, five runs each: the tip 3 of 5 red, fdc9cb316 4 of 5, 127's tip e123fd768 2 of 5, the line 0 of 5. The
  test births an UNSEEDED city; it reds when the draw holds a woman in one of 127's offices: the panel prints her form through the
  one print door (127-34), the expectation read the stored base word (127-33). Not timing, not a lazy module; not JB-9.
- JB-12 (the cure, a test change in 127's name; CONFIRMED): 06a133126 (the expected labels at lines 160 and 173 read
  `officeAsHeld(n)`; ONE seeded arm, `chronicle-woman-office-1`, Chrysoberge Attaleiates, stored "the priest", prints "the
  priestess"; RED FIRST and MUTANT: the panel put back to `n.role` reds the arm); c863541d6 (the lighting census by its door:
  titles 32967 -> 32968); ba3a43711 (the arm's dangling-colon check marked `// anchored:`, negativeAssertionAnchor's frozen 7; the
  census unchanged by a comment, its plain run green after). The unseeded test alone 20 times: 20 of 20 green. `tests/lint`
  whole: the line's four. Nothing under `src/` moved.

## HOLD after the push; the hand-over is written at the chair's word.
