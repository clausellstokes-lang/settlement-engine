# K3-2 (4) MEASURE: THE EIGHT CLASSIFIERS ON EVERY RENAMED POWER; with K3-3 (b), K2-8 (b) and K2-9's births

RENAME-BUILD, 2026-11-29, 00:07-00:53 UTC. The tree is 124b at 11a2a0f61 (K3-3 in). Every count is a script's (CONFIRMED).

**The method.**
- The script is `tools/k3c8-measure.test.js.txt`, a scratch vitest file run outside the tree's own suite. The analyser is `tools/analyze-k3c8.mjs`; the rows are in `results/K3c8-{C,V}.jsonl.gz`; the sums are in `results/K3c8-analysis.json`.
- The corpora are ALL 900 births of C and of V (`rmeasure/tools/plan-{C,V}.json`): every size, thorps to metropolises. 0 errors.
- In each town EVERY power is renamed ("The Ashen Compact of <word>"), one after another, by the DM's writer (`applyFactionRenameToSettlement(…, { storeKind: true })`, as `renameFactionImpl` passes it). C has 3,470 powers renamed, V 3,208.
- For each classifier, each power's verdict after the renames is compared with the same town never renamed.
- **"Fires"** = the classifier's NAME branch holds at birth. The classifiers that are private to their files (crisisCast's `isOccupier`, thievesGuild's `isGuildRow`, seatCircumstances' `outside_debt`) are run as their own expressions, copied from the line (named in the script).

## The eight

| classifier (site) | what it reads off the name | fires C / V | moved C / V | where it runs | proposal |
|---|---|---|---|---|---|
| `people/allegiance.js :: isCriminalPower` | /thie/, after the category | 36 / 128 | **0 / 0** | view | **EXEMPT**: the category decides on every firing power (164 fire, 0 move) |
| `crisis/crisisCast.js :: isOccupier` | an occupation, after the archetype | 12 / 9 | **12 / 9** | view (the crisis cast) | ROUTE: a new verdict `occupier` (no stored verdict answers it: "Occupation Authority" is filed military, so the archetype is the category's) |
| `dossier/powerStrata.js :: deciderOf` | the same, one word fewer | 12 / 9; towns whose decider moves 2 / 10 | **12 / 9** | view (the Power desk) | ROUTE: the same verdict `occupier` |
| `dossier/powerSupport.js :: backingArchetypeOf` | /craft\|artisan/ before the archetype | 128 / 207 | **128 / 207** ("Craft Guilds": craft -> merchant) | view (the backing arithmetic) | ROUTE: a new verdict `craft` |
| `seat/seatTable.js :: ownKindOf` | the same /craft\|artisan/ | 128 / 207 | **128 / 207** | view (the seat table) | ROUTE: the same verdict `craft` |
| `worldPulse/thievesGuild.js :: isGuildRow` | CRIMINAL_NAME_RE, or a bought hall's old name | 41 / 141 | **41 / 148** | the world pulse (simulation time) | ROUTE with a new verdict `guild`, OR NAME it with A5's world-pulse limit (the chair's call) |
| `seat/seatCircumstances.js :: outside_debt` | /creditor/ | 6 / 14 | **6 / 14** (towns' circumstances 6 / 13) | a coup and the world pulse | ROUTE with a new verdict `creditor`, OR NAME it with A5's limit (the chair's call) |
| `crimeSignal.js :: crimeHasThievesGuild` | /thie\|criminal guild/ on the criminal seats | 36 / 128 towns | **18 / 95 towns** | generation (`npcGenerator.js`, the underworld line), PLAUSIBLE by its callers | EXEMPT as generation: no reader after birth re-reads it (PLAUSIBLE; the page proof decides) |

- Every classifier that fires on fewer than 30 powers moves on EVERY power it fires on: occupation 21 of 21, creditor 20 of 20. A count of 30 would not change the call.
- The new verdicts (occupier, craft, guild, creditor) are each a boolean, written as the others are: once, where absent, by the DM's action only, dropped by a coup. They are NAMED HERE FOR THE CHAIR, AS THE RULING ASKS, BEFORE ANY IS BUILT.

## K3-3 (b): `seatTable.js :: formKindOf` in `holderOf` (the seat law's kind)

- With every power renamed, `holderOf(…).kind` moves on **71 C / 53 V towns**, owner's and reader's alike. On each it goes "noble" (R5) -> "government" (R4): a "Feudal Stewardship" seat renamed reads no form, and `contestKindOf` answers in its place.
- Whether a printed line moves is for the page proof (K8's run below). If one does, the verdict is `kind.form` (the form's kind, never its name), as K3-4 first framed it.

## K3-3 at scale

`officesOf` holds an office in 497 C and 444 V towns. After every power is renamed it moves on **0 / 0**.

## K2-9: the births (for the bytes claim)

- Births named a bare decimal: **0 / 0**.
- Births whose arrival or pressure sentence holds U+E000-U+E0FF: **0 / 0**.

## K2-8 (b): the three homes holding a whole word equal to a WORD of another stored name

Case-sensitive, whole word, as the cascade reads.
- The homes: `arrivalScene`, `pressureSentence`, and each crisis's `summary` in `stress` and `stressors`.
- The names: a person's first name and surname; each capitalised word of a house's or a power's name. The articles and "Old"/"New" are left out, and so is the town's own name.

| | C (900) | V (900) |
|---|---|---|
| towns with any such word | 553 | 531 |
| … a person's first name or surname | 342 (315 with no other kind) | 331 (302) |
| … a word of a power's name | 191 | 179 |
| … a word of a house's name | 135 | 118 |

- The words are mostly the forms' generic words: Council 111 / 122, Elder 45 / 39, Merchant 37 / 38, Town 35, Grand 32 / 23, Guild 24 / 29, City, Mayor, Household. After those come the people's own names, which the arrival scene speaks.
- A collision needs a DM to rename the town to one of these words, and then to rename it again. A town renamed "Council" or "Elder", or after one of its own people, is the case.
- READ (not measured): such a pick is not common. The limit stands as said unless the chair rules a guard.
