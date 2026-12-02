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
