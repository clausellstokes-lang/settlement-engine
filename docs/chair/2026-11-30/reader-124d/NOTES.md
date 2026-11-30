# READER 124d: NOTES (a fresh reader seat of the thirteenth chair, session_01FbPLbfwr9Z4QGmaBvzwqyi)

- **The seat:** READER 124d, a reader. It changes no source and no test. It runs, plants in scratch worktrees, and writes these notes.
- **The branch:** `lane/reader-124d-2026-11-30`, cut on the line `lane/join-2026-11-14` at b340f50a0.
- **What is judged:** point 124d (K12, a person's rename), `lane/stack-124d-person-rename-2026-11-30` at ae0488ccc565ecb68835fabfc85474f0b4246de7, against the line b340f50a0, for a landing.
- **CONFIRMED** means executed by this seat, with its rows under `results/`. **PLAUSIBLE** means read, not executed.
- Every hour here is from `date -u` on 2026-11-30.

## LIVE STATE (updated at every push)

| step | state |
|---|---|
| 1. ancestry and the diff | DONE (CONFIRMED) |
| 2. the builder's mutants, and my own | NOT STARTED (waits for the measure: one heavy run at a time) |
| 3. my measure through the real store | RUNNING: 265 of 300 towns of the "all" sample and 1,477 of 1,500 of the "special" pass are in; the 35 metropolises left run one town per process |
| 4. the hazards | TWO STOPPERS (S1, S2) and the table below; L1 to L5 not yet judged in writing |
| 5. gates and sizes from fresh dists | NOT STARTED |
| 6. the interim | STOPPER 1 sent alone at 09:49 UTC, STOPPER 2 at 09:58 UTC; the interim follows this push |
| 7. the final | NOT STARTED |

**The very next step:** the interim; then the measure's tables when its last towns end, the births against the line, the mutants, the gates.

## SET UP (CONFIRMED)

- `git fetch --unshallow origin`: complete (16,418 commits on the line).
- Worktrees outside the repository: `/home/user/chair` (the chair's record, da1437bee, read only), `/home/user/w124d` (the tip ae0488ccc, `npm ci` exit 0), `/home/user/line` (b340f50a0, the main checkout's node_modules by a link).
- Scratch: `/home/user/r124d/` (probes, outputs). Every probe is copied to `tools/` as a `.txt`, and run as `tests/domain/<name>.test.js` in a scratch worktree.

## STEP 1: THE ANCESTRY AND THE DIFF (CONFIRMED)

- `git merge-base --is-ancestor b340f50a0 ae0488ccc`: true. The merge base is b340f50a0 itself.
- 22 commits, one of them the merge of the line (c920ede99). 60 files changed.
- `src`: two files only, `src/domain/factionRename.js` (+158 lines of diff) and `src/domain/townRename.js` (+58). Both read whole, with the store's writer `src/store/settlementRenameHelpers.js` and the ledger `src/domain/userEdits.js`.
- Tests: three new (`tests/domain/personRenameReachesSentences.test.js`, `tests/store/personRenameDuringAdvance.test.js`, `tests/foundry/personRenamePrints.test.js`) and three moved pins.
- Registers: `scripts/.writer-reach-baseline.json`, `tests/lint/.lighting-census-baseline.json`.

**What the builder's own probes do NOT do (read from `tools/k12d-*.test.js.txt` on its branch):**
- Every one calls the domain function `applyNpcRenameToSettlement` directly. None goes through the store's `renameNPC`.
- The new name is always the plain "Odalric Venn". No new name holds the old one, holds a bracket, or is a name another person holds.
- "Other names unmoved" compares the name KEYS of the other people, houses and powers. It does not count their forms inside sentences.
- "Old-name leaves" counts the FULL old name, whole word. It does not count the generator's later-mention forms (below, F2).

## S1. STOPPER (sent 09:49 UTC): A NEW NAME THAT HOLDS THE OLD ONE IS WRITTEN TWICE, OR BROKEN (CONFIRMED)

**The finding.** A rename whose new name holds the old name as a whole word writes a doubled or malformed name into generated sentences. It is 124d's own code: on the line a person's rename moves keys only.

**How run:** `tools/zz_r124d_contains.test.js.txt`, through `useStore.getState().renameNPC` (the composed store of `src/store/index.js`; only `lib/saves.js` is stubbed). Born V dp-village-98 and dp-village-99, every plain person (9), four new names each.

| rename of a born person | home | the tip writes |
|---|---|---|
| Minghao Ma -> Old Minghao Ma | `npcs[2].goal.short` | "Make sure no one else learns how much is owed to Old Old Minghao Ma." |
| Minghao Ma -> Minghao Ma II | the same | "... owed to Minghao Ma II II." |
| Minghao Ma -> Minghao Ma (the elder) | `relationships[0].description` | "Daiyu Li spent seven years at Minghao Ma (the elder) the elder's side." |
| Daiyu Li -> Sir Daiyu Li (the elder) | `relationships[1].description` | "Sir Sir Daiyu Li (the elder) the elder's first post came from that word." |

| | renames | write a wrong sentence | wrong leaves | do not come back byte for byte |
|---|---|---|---|---|
| the tip ae0488ccc (`results/contains-tip-ae0488ccc.jsonl`) | 36 | 14 | 23 | 8 |
| the line b340f50a0 (`results/contains-line-b340f50a0.jsonl`) | 36 | 0 | 0 | 0 |

**The cause (read; it matches every row).** Two rules run in sequence over one text, and the second finds the old name inside what the first wrote.
1. `src/domain/factionRename.js :: applyNpcRenameToSettlement` (its `goalRuleOf`) composes `sentence(bare(v))` for a goal keyed by id to the renamed person. For a PLAIN old name, `src/domain/townRename.js :: bareOf` is the name itself, so the two rules are the same substitution, run twice.
2. `src/domain/townRename.js :: personNameRewrite` composes `full(possessive(v))`. Where the new name holds a bracket and its base holds the old name, the possessive pass writes "<base> <role>'s", and the full pass then rewrites the old name inside it.

**Reach.** Any DM who adds a title, a number or a bracket qualifier to a person's name, in any town. The record is stored, so every page that reads it prints it.

**My judgement:** a fault that must be cured before the landing. It is in the brief's own stopper class (a rename writes a word it must not), and the commonest kind of rename reaches it.

## F2. THE GENERATOR's LATER MENTION KEEPS THE OLD NAME (CONFIRMED on examples; the count is running)

**The finding.** `src/data/people/personMention.js :: secondMentions` writes a person's LATER mention in a sentence as a pronoun, the role, the SURNAME or the GIVEN NAME. The rename rule knows the full name, the stripped possessive and the keyed bare base. It does not know the surname or the given name, so they stay.

Examples, through the store's `renameNPC`, the new name "Odalric Venn" (C births):
- dp-thorp-87, Eirik Ragnarsson: "Someone else has learned what favour Odalric Venn owes Brynjar Eriksson, and now has a hold on Ragnarsson too."
- dp-thorp-109, Gregor Weber: "Florentin Schneider needs Odalric Venn's seal on certain papers; Weber needs the fence's silence about certain others."
- dp-hamlet-8, Vasili Petrov: "Evtim Fedorov wants Odalric Venn's position, and Petrov wants the smith's reputation."

- Such a sentence now reads as naming three people where it names two. The home (`relationships[].description`, `.tension`) is not an editable field, so a DM cannot mend it by hand.
- The builder's claim "old-name leaves in generated sentences go to 0" is true of the FULL name only. This form is in none of its limits L0 to L7.
- The counts over the two corpora follow with the measure.

## S2. STOPPER 2 (sent 09:58 UTC): THE SHIELD KNOWS ANOTHER NAME ONLY BY ITS STORED LETTERS (CONFIRMED)

**The finding.** A person's rename rewrites ANOTHER name wherever the generator prints that name in a form that is not its stored string.

**How run:** `tools/zz_r124d_hazards.test.js.txt` (row D) and `tools/zz_r124d_hazards2.test.js.txt` (rows Q), through the store's `renameNPC` and `renameFaction`. Rows in `results/hazards-tip-ae0488ccc.jsonl` and `results/hazards2-tip-ae0488ccc.jsonl`.

| the DM's acts | what the person's rename then writes |
|---|---|
| C dp-town-2 (Qingan): "Masao Deng (the warehouse factor)" renamed "Masao Deng", then "Odalric Venn" | the OTHER man's possessive, 2 leaves: "Lingling Zhang kept Odalric Venn the brewer's name out of a scandal that ruined two others. Masao Deng (the brewer) has voted with Lingling Zhang ever since." |
| the same town: "Masao Deng (the brewer)" renamed "Masao Deng", then "Odalric Venn" | a goal keyed by id to the warehouse factor: "Fix a problem Odalric Venn has left standing in the Merchant Guilds, and make sure everyone knows who fixed it." |
| C dp-hamlet-139 (Qingxian): "Fang Sun (the stable keeper)" to "Fang Sun" to "Odalric Venn" | 3 of 3 goals keyed by id to Fang Sun (the dairy farmer), for one: "Make Odalric Venn admit, in public, that they were wrong." |
| V dp-village-99: the power "Elder Council" renamed "The Tukaram Kapoor Company", then Tukaram Kapoor renamed | "Be the one Gopal Banerjee sends whenever something must be done for the Odalric Venn Company this season." The power is still "The Tukaram Kapoor Company". |

- **Controls in the same run:** a power renamed "Tukaram Kapoor Company" (no article) and "Tukaram Kapoor's Men": 0 moved. The town renamed "Tukaram Kapoor Landing": 0 moved, and the town's name, mark and both config homes kept.
- **The cause (read).** `src/domain/townRename.js :: ruleOver` shields each stored name that holds the old one, by its exact letters (`rewrite`). The generator prints a bracketed person's possessive stripped (`src/data/people/personMention.js :: qualifiedPossessives`), names that person in a goal by the bare base (`src/generators/people/goals.js :: personName`), and prints a power by its article form ("the ..." for a stored "The ..."). None of those is the stored string.
- **Reach.** No birth: 0 plain namesakes of a bracketed person in the births read. A DM reaches the first three rows in two acts (drop the bracket from one of two same-named people, then rename that person again). Rows 2 and 3 break the chair's ruling "goals keyed to another person never move". Row 4 is the brief's own hazard, a DM-typed power name rewritten.
- **PLAUSIBLE, not run:** the town's landed rule (point 124c) has the same hole for a power's article form.
- **My judgement:** cure it with S1.

## THE HAZARDS, ONE BY ONE (CONFIRMED unless marked; the same two probes)

| the road | what happens | my judgement |
|---|---|---|
| an edited field (the store's `applyUserEditAction`, the four registered homes) | the field and the ledger `value` stay as typed; the original follows; a revert prints the engine's sentence under the new name | HOLDS (counts in the measure) |
| an edit AFTER the rename, then the rename back; the DM typing the new name BEFORE the rename | typed words kept both ways; the original comes back as born | HOLDS |
| a DM note (`aiData.dossierNotes`) and the AI chronicle | kept byte for byte | HOLDS |
| a custom rite, `dmNotes`, `userCanon`, `notes` planted on the record; `customContent.traditions` | 0 leaves moved | HOLDS |
| the undo (`recordSnapshot`, an edit, a rename, `revertToSnapshot`) | the live record and the saved row equal the snapshot; typed words kept | HOLDS |
| the account import (`lib/accountImport.js :: prepareSettlementEntry`) | both ledgers travel; after a rename the typed words are kept and the originals follow | HOLDS |
| the share, full | the ledger travels with its `originalValue` | HOLDS |
| the share, not full, then the gallery import's scrub chain, then a rename by the importer | the projection carries the DM's `pressureSentence` and NO ledger; the importer's rename writes "Odalric Venn is mine, says the DM." | **the one road found where typed words are rewritten.** The copy holds no ledger, so the product cannot tell typed from generated. Not 124d's code. A LIMIT TO NAME |
| a town the DM named for the person | the town's name, mark and config homes kept; 0 sentences moved | HOLDS |
| a power the DM named for the person, with "The" | the power's name is rewritten inside a goal | **S2** |
| a rename INTO a name another person holds | the keys move; NO sentence moves (10 of 10 keep the old name); both people now hold one name | see L2 below |
| one of those two renamed again | BOTH people take the new name; no sentence moves; renaming the other back moves both again | see L2 below |
| a rename to a house's, a power's or the town's name, and back | out: 10 sentences move. Back: the name key comes back, the 10 sentences do NOT ("Farmland is about to call it in.", "Kamalaabad is about to call it in.") | the do-nothing rule on the way back. On the line these sentences never moved. A LIMIT TO NAME (a second cause for "a rename back restores") |
| a common word as a name ("Someone", "Each", "Neither"), then renamed | the generator's own words are rewritten: "Odalric Venn else has learned what favour ..." | the town's rule as copied (whole word, by case). A LIMIT TO NAME |
| odd new names (14: spaces, `$&`, brackets, nested brackets, a private-use character, case only, the same name, empty, 300 letters, a line break, non-ASCII, astral) | trimmed; `$` written as typed; the same name and the empty one refused; a private-use character moves the key and no sentence (fails closed); every other comes back byte for byte | HOLDS |
| a canon town | the rename refuses; nothing moves | HOLDS |
| the AI copy, a new name that holds the old one | "Tukaram Kapoor (the elder) the elder's town." and "Sir Sir Tukaram Kapoor (the elder) the elder's town." | **S1 reaches the AI copy** |

- Probe 4's row F1 is spoiled and is NOT evidence: every scenario there used one save id, and an earlier scenario's late AI write landed on it. Probe 5 gives each scenario its own save and waits for the AI queue.

## STILL TO RUN

- The measure's tables (running). The births against the line. The builder's own probe, re-run. The mutants. The gates and sizes.
- A one-word name that is another person's later mention (probe 5's row M found no third person in a thorp).
- L1 to L5, each judged.
