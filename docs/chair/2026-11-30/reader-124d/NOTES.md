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
| 3. my measure through the real store | DONE (CONFIRMED): 1,800 towns, 9,620 renames |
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

## STEP 3: THE MEASURE THROUGH THE REAL STORE (CONFIRMED; ended 10:12 UTC)

**How run.** `tools/zz_r124d_measure.test.js.txt`, by `tools/run-measure.sh.txt` and the two `run-*-rest.sh.txt`. Every rename is `useStore.getState().renameNPC(index, "Odalric Venn")` on the composed store of `src/store/index.js`, each from a fresh `hydrateFromSave` of the born record. Only `lib/saves.js` (the cloud seam) is stubbed. Every DM line is typed by the store's own `applyUserEditAction`, and reverted by `revertUserEditAction`.

**The sample, and why.** The builder renamed every bracketed person and the three plain people a town's sentences name most, by the domain function. I took:
- "all": EVERY named person of every sixth town (rows 0, 6, 12, ... of each plan: 25 towns of each size, 150 + 150 towns, 8,995 people), so the people the sentences name least, and the people who share a surname, are in;
- "special": in the other 750 + 750 towns, every bracketed person, every epithet name, every person a later mention names, and every person who shares a base with another.
- So every one of the 1,800 births is opened, and every bracketed person of both corpora is renamed (126 and 137, the builder's own counts).

**The oracles are not the builder's.** An edge's ends are its `from` and `to` ids. A goal's subject is its keyed intent's target id. A later mention is found by the generator's own rule (`personMention.js`): a word of the person's name standing alone after the person's first mention in the same sentence, with every person's full name, possessive and base masked.

| measure | C | V |
|---|---|---|
| towns opened / renames through the store (all of them `true`) | 900 / 4,931 | 900 / 4,689 |
| the old FULL name, whole word, outside name keys: before -> after | 24,617 -> **0** | 23,010 -> **2** (both inside "Rong Xu (the lady)", another person's name, rightly shielded) |
| the stripped possessive (every bracketed person) | 49 -> 0 | 78 -> 0 |
| the bare base in goals keyed by id to the renamed person | 79 -> 0 | 79 -> 0 |
| goals keyed by id to ANOTHER person: how many moved | 0 of 199,305 | 0 of 170,179 |
| leaves moved OUTSIDE the declared key and sentence homes | 0 | 0 |
| an edge that moved and does not hold the person as an end | 0 | 0 |
| other people's, houses', powers', quarters' and the town's name keys moved | 0 | 0 |
| the saved row equal to the live record after the rename | 4,931 / 4,931 | 4,689 / 4,689 |
| the rename back, through the store, byte for byte | 4,929 / 4,931 | 4,688 / 4,689 |
| the DM's lines typed by `applyUserEditAction` on the four registered homes that name the person: kept as typed, field and ledger value, live and saved row | 2,382 / 2,382 | 2,235 / 2,235 |
| the same: the engine's original follows; a revert prints the plain rename's sentence | 2,382 and 2,382 | 2,235 and 2,235 |
| the whole record after the reverts equal to the plain rename's | every one | every one |
| **the generator's LATER MENTION (the surname or the given name alone): before -> after** | **352 -> 352**, 243 people in 243 towns | **285 -> 285**, 210 people in 210 towns |
| two people of one name at birth; a one-word name at birth | 0; 0 | 0; 0 |
| the bare base of a bracketed name left in a sentence home that is not a keyed goal (the builder's L0, counted strictly) | 0 | 0 |

- **The builder's figures that mine can be set beside agree to the unit:** the bracketed people 126 and 137; the stripped possessive 49 and 78; the keyed bare base 79 and 79; and the rename back's three exceptions are the same three (C dp-city-40 Mist Finsson, C dp-metropolis-82 Orlin Ivanov, V dp-town-148 Anand Bhatt), one cause, the generator's full possessive.
- **The later mention in the "all" sample:** 35 of 150 C towns and 39 of 150 V towns hold a person whose rename leaves one (about a quarter of towns); 35 of 4,608 and 39 of 4,387 people (under 1 in 100).
- **The reach of S1 in the same sample:** 2,115 of 4,592 plain people in C and 1,943 of 4,372 in V are the keyed target of at least one goal. For each of them a new name that holds the old one is written twice in that goal.
- **One process fault of mine, cured, with no effect on the rows:** the stub `vi.fn` kept every persisted record, so two shards grew past 6 GB (one died, one I stopped). Their remaining 37 metropolises were run one town per process with a plain stub; every exit is 0.
- **The rows:** `results/measure-{C,V}-{all,special}-tip-ae0488ccc.jsonl` (one line per town, one array per renamed person: name, bracketed, keys moved, sentences moved, moved outside, full before and after, stripped before and after, goals keyed to the person, their bare base before and after, goals keyed to another that moved, later mentions before and after, back equal, DM homes, kept, original follows, revert). `results/measure-analysis-tip-ae0488ccc.json` holds the sums and the examples.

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

## F2. THE GENERATOR's LATER MENTION KEEPS THE OLD NAME (CONFIRMED: 637 of 637 left, in 453 of 1,800 towns)

**The finding.** `src/data/people/personMention.js :: secondMentions` writes a person's LATER mention in a sentence as a pronoun, the role, the SURNAME or the GIVEN NAME. The rename rule knows the full name, the stripped possessive and the keyed bare base. It does not know the surname or the given name, so they stay.

Examples, through the store's `renameNPC`, the new name "Odalric Venn" (C births):
- dp-thorp-87, Eirik Ragnarsson: "Someone else has learned what favour Odalric Venn owes Brynjar Eriksson, and now has a hold on Ragnarsson too."
- dp-thorp-109, Gregor Weber: "Florentin Schneider needs Odalric Venn's seal on certain papers; Weber needs the fence's silence about certain others."
- dp-hamlet-8, Vasili Petrov: "Evtim Fedorov wants Odalric Venn's position, and Petrov wants the smith's reputation."

- Such a sentence now reads as naming three people where it names two. The home (`relationships[].description`, `.tension`) is not an editable field, so a DM cannot mend it by hand.
- The builder's claim "old-name leaves in generated sentences go to 0" is true of the FULL name only. This form is in none of its limits L0 to L7.
- **The count (the measure above):** C 352 of 352 left, V 285 of 285; one person in each of 243 and 210 towns. No rename moved one.
- **It reaches the printed page.** The PDF of C dp-thorp-109 after the rename, read by pdftotext (`results/pdf-summary-tip-ae0488ccc.jsonl`): "Florentin Schneider needs Odalric Venn's seal on certain papers; Weber needs the fence's silence about certain others."
- **My judgement:** cure it in 124d, by the generator's own rule (a later mention takes the new name's surname or given name, or the whole new name where it has one word). If the chair names it instead, it is a limit a DM will see in about one town in four.

## S2. STOPPER 2 (sent 09:58 UTC): THE SHIELD KNOWS ANOTHER NAME ONLY BY ITS STORED LETTERS (CONFIRMED)

**The finding.** A person's rename rewrites ANOTHER name wherever the generator prints that name in a form that is not its stored string.

**How run:** `tools/zz_r124d_hazards.test.js.txt` (row D) and `tools/zz_r124d_hazards2.test.js.txt` (rows Q), through the store's `renameNPC` and `renameFaction`. Rows in `results/hazards-tip-ae0488ccc.jsonl` and `results/hazards2-tip-ae0488ccc.jsonl`.

| the DM's acts | what the person's rename then writes |
|---|---|
| C dp-town-2 (Qingan): "Masao Deng (the warehouse factor)" renamed "Masao Deng", then "Odalric Venn" | the OTHER man's possessive, 2 leaves: "Lingling Zhang kept Odalric Venn the brewer's name out of a scandal that ruined two others. Masao Deng (the brewer) has voted with Lingling Zhang ever since." |
| the same town: "Masao Deng (the brewer)" renamed "Masao Deng", then "Odalric Venn" | a goal keyed by id to the warehouse factor: "Fix a problem Odalric Venn has left standing in the Merchant Guilds, and make sure everyone knows who fixed it." |
| C dp-hamlet-139 (Qingxian): "Fang Sun (the stable keeper)" to "Fang Sun" to "Odalric Venn" | 3 of 3 goals keyed by id to Fang Sun (the dairy farmer), for one: "Make Odalric Venn admit, in public, that they were wrong." |
| V dp-village-99: the power "Elder Council" renamed "The Tukaram Kapoor Company", then Tukaram Kapoor renamed | "Be the one Gopal Banerjee sends whenever something must be done for the Odalric Venn Company this season." The power is still "The Tukaram Kapoor Company". |
| C dp-hamlet-8: Vesna Aleksandrov renamed "Petrov" (one word), then "Bjorn Halvard" (probe 8, row M; found after the message) | the later mention of ANOTHER man, Vasili Petrov: "Evtim Fedorov wants Vasili Petrov's position, and Bjorn Halvard wants the smith's reputation." On the line this sentence does not move (`results/hazards3-line-b340f50a0.jsonl`). |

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
| two people of one BRACKETED name, one renamed (the builder's L1; probe 8, row T) | both keys move; 0 sentences move; the stripped possessive stays 3 of 3 | HOLDS, by construction (no test holds it) |
| two people of one name, and the AI copy (probe 8, row U) | the record's sentences do nothing; the AI copy writes "Third Person rules. Third Person mills." for BOTH people | the LINE's (the same on b340f50a0): point 124c's K2-10, not 124d |
| the Library's road (`components/settlements/helpers.js :: withNpcRenamed`) against the store's, on records the DM edited | 18 of 18 records equal, 17 edits among them | HOLDS |
| a person renamed, then the lifecycle's resettle "New X" (the builder's L4, the other order); a bracketed person renamed on a reborn town | the old name 0 after the resettle; the new name's sentences 13 of 13 and 11 of 11; on the reborn town the full name and the stripped possessive 0, the town's name unmoved, back byte for byte | HOLDS |

- Probe 4's row F1 is spoiled and is NOT evidence: every scenario there used one save id, and an earlier scenario's late AI write landed on it. Probe 5 gives each scenario its own save and waits for the AI queue.

## THE BUILDER's LIMITS, EACH JUDGED

| limit | what I found | a limit a DM can live with, or a fault? |
|---|---|---|
| **L0** a bare base outside a keyed goal: 116 and 162 leaves left | MISCOUNTED. The builder's pattern (`tools/k12d-bare.test.js.txt` on its branch) leaves out only the renamed person's own role, so it counts the OTHER namesake's stripped possessive. V dp-village-99: the boat-headman's "3 elsewhere" are the militia captain's 3 possessives. Counted with every person's full name and possessive masked, the person's sentence homes hold 0 (the measure, every bracketed person) | not a limit at all, if the births scan confirms 0 outside the sentence homes too. The TIP should say so |
| **L1** a bracketed twin's stripped possessive, held by construction | CONFIRMED by a run through the store (probe 8, row T): both keys move, 0 sentences, the possessive 3 of 3 kept | a DM can live with it. A guard test costs little and should come with the cures (the mutant R3 says whether any test holds it today) |
| **L2** renaming one of two people of one name moves both | CONFIRMED through the store (probe 4, row A; probe 8, row U). The RECORD: both name keys and every join move, on the line and at the tip alike; no sentence moves at either. The AI COPY: both people's sentences move ("Third Person rules. Third Person mills."), on the line and at the tip alike. No act of the product parts the two again: renaming either moves both | a FAULT, but the LINE's (the join by name, and 124c's K2-10), which 124d neither makes nor worsens. It breaks the letter of the owner's rule where the other person's name was typed by the DM. It needs its own point (refuse a name another person holds, or join by id). It need not hold 124d |
| (unnamed) a rename INTO a name another person holds | CONFIRMED: the keys move and NO sentence moves, 10 of 10 keep the old name. Cause (read): `townRename.js :: personShieldsOf` takes "the new name is among the people" to mean the record is renamed already, so the old name stays among the shields and the rule is null | the rule's do-nothing by accident. Safe (nothing wrong is written), and the sentences keep the one name that still tells the two people apart. TO NAME |
| **L3** a rename during an advance | The builder's three store cases stand (read; not re-run by me). Its premise is wrong in one word: the advance asks that the WORLD be canonized (`campaignAdvanceSession.js`, `world_not_canonized`), and the rename refuses on a canon TOWN (`renameNpcImpl`, the town's own `phase`). `campaignWorldPulseDeferred.js` canonizes the world's state and writes no member town's phase. So an open DRAFT town of a canonized world can be written by an advance: the case is reachable, not only plausible. PLAUSIBLE (read, not run): a stale advance that commits after the rename overwrites it, keys and sentences together, as it would on the line | a limit a DM can live with for 124d: the cascade is one producer over one record, so a rename lands whole or not at all. The lost update is the line's |
| **L4** a lifecycle "New X" | CONFIRMED for both gaps the builder named (probe 8, rows X and X2): a person renamed and then a resettle keeps every renamed sentence; a bracketed person renamed on a reborn town leaves 0 old forms and comes back byte for byte. One word of its text is wrong for the same reason as L3: a resettle is a canon-WORLD outcome, and a person's rename refuses on a canon TOWN | holds; no limit left |
| **L5** the PDF's bytes inside a test | see the PDF run below | a limit a DM can live with (a test gap, not a product fault) |
| **L6** the AI copy shares the rule | S1 reaches it (probe 5, rows F): "Tukaram Kapoor (the elder) the elder's town." | cured with S1 |
| **L7** cloud rows, the hosted database, the edge bundle | not reached by me either (no hosted database, by the chair's rule 1) | stands as named |

## STILL TO RUN

- The measure's tables (running). The births against the line. The builder's own probe, re-run. The mutants. The gates and sizes.
- A one-word name that is another person's later mention (probe 5's row M found no third person in a thorp).
- L1 to L5, each judged.
