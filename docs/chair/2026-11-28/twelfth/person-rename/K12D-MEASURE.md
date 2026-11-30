# K12 / POINT 124d MEASURE: A PERSON's RENAME AND THE GENERATED SENTENCES, BY THE TOWN's RULE (PERSON-RENAME; written 03:07 UTC on 2026-11-30)

**The rule** comes from the owner's grant and the chair's decision: `docs/chair/2026-11-28/twelfth/OWNER-ANSWERS-2026-11-30.md`, on `lane/chair-2026-11-08`.
- A person's rename moves the GENERATED sentences about that person, with the town's shields and do-nothing rule.
- The DM's own words are never rewritten, on any path.

**The code:** `src/domain/factionRename.js :: applyNpcRenameToSettlement`, with `townRename.js :: personNameRewrite` (at e26606e1d, its gate fixes 6af590456 and a859f70ca, and the bare base 4cdbdb454 / 6c8651f00).

**Method.** As `rename-tail/K12-MEASURE.md`, over plan-C and plan-V (900 + 900 births).
- Who is renamed: every bracketed person, plus the three plain people the record's sentences name most. Each is renamed alone by the product's writer.
- The probe is `tools/k12d-measure.test.js.txt`, run as `tests/domain/zz_k12d.test.js`. The analysis is `tools/analyze-k12d.py`, printing `results/k12d-summary.txt`.
- CONFIRMED (executed) unless marked.

| measure | C | V |
|---|---|---|
| towns / people renamed (bracketed + plain) | 900 / 2,319 (126 + 2,193) | 900 / 2,305 (137 + 2,168) |
| generated leaves naming the person (whole word, outside the name keys), before | 31,493 | 31,141 |
| the same after the rename | **0** | **0** |
| the bracketed name's stripped possessive, before -> after | 49 -> 0 | 78 -> 0 |
| other people's, houses' and powers' names unmoved | 2,319 / 2,319 | 2,305 / 2,305 |
| do-nothing cases met (the old name IS another stored name) | 0 | 0 |
| rename back (A to B to A) byte for byte | 2,317 / 2,319 | 2,304 / 2,305 |
| **DM-written lines** (every person-sentence home naming the person, edited by `applyUserEdit`), kept as typed (field and ledger value) | **22,877 / 22,877** | **22,571 / 22,571** |
| the same edited homes: the engine's original follows (no old name left in `originalValue`) | 22,877 / 22,877 | 22,571 / 22,571 |
| births byte-identical to 8b450f0a5 (sha1 of the record) | 900 / 900 | 900 / 900 |

**The rename back's three exceptions are one cause, the generator's FULL possessive.**
- Each `npcs[].secret.what` reads "Has been reading Mist Finsson (the cartographer)'s correspondence ...". The other two: C dp-metropolis-82 (Orlin Ivanov) and V dp-town-148 (Anand Bhatt).
- Out, it becomes "Odalric Venn's". Back, it can only take the form the generator writes for a possessive, the stripped one: "Mist Finsson the cartographer's".
- This is named, with its own test: "THE NAMED EXCEPTION ..." in `tests/domain/personRenameReachesSentences.test.js`.

**The PDF bytes** (`tools/k12d-pdf.test.jsx.txt`, then `pdftotext`; `results/pdf/pdf-summary.txt`). These are V's six towns of the rename-page run. Each renames the person the record names most, and renders the whole SettlementPDF before and after.
- The full old name goes to 0 on all six: 26, 22, 26, 18, 32 and 21 before.
- The stripped possessive goes to 0 (2, 1, 1 before).
- At e26606e1d, one line was left, in dp-village-99: the BARE BASE form below. Re-rendered at f1ee003a3 (with the bare-base build), it is 0, and the six towns print no line of the renamed person under an old form.
  - dp-town-137's "Judith Steiner the ferry keeper's" is ANOTHER person, rightly unmoved.

**THE BARE BASE FORM: found, put to the chair, BUILT on the chair's ruling of 03:09 UTC.**
- The generator also names a bracketed person by the bare base, with no bracket and no possessive. Example: dp-village-99's goal.long "Clear the debt to Pradeep Kapur without anyone ever learning there was one.". Its intent target is `npc_citizen_militia`, "Pradeep Kapur (the militia captain)". A second person shares the base: "Pradeep Kapur (the boat-headman)".
- The text alone cannot say who is meant. The goal's keyed intent can: `goal.intent[w].target` {kind: 'npc', id}.
- BUILT (4cdbdb454; 6c8651f00 reads the intent by its own key): `townRename.js :: personBareNameRewrite` applies only to a goal keyed by id to the renamed person, before the sentence rule.
- Counts (`tools/k12d-bare.test.js.txt`; `results/bare-*.jsonl` at f1ee003a3, `results/bare-*-before-the-build.jsonl` at e26606e1d):

| | C | V |
|---|---|---|
| bracketed people with a bare-base leaf (towns) | 95 (51) | 112 (58) |
| of them, a second person shares the base | 87 | 103 |
| goals keyed by intent to the renamed person: before -> after | **79 -> 0** (were 79 -> 79 before the build) | **79 -> 0** (were 79 -> 79) |
| goals keyed to ANOTHER person (asserted unmoved) | 83 -> 83 | 79 -> 79 |
| other homes: the NAMED LIMIT (unattributable by text; the do-nothing rule) | 116 -> 116 | 162 -> 162 |

- Re-measured with the build at f1ee003a3's src. Every figure in the first table is unchanged, the rename back included (4,621 of 4,624: the keyed goals come back byte for byte). Births are 900 of 900 and 900 of 900.
- Mutants (`results/mutants-bare.txt`), each red:
  - MB1: the id test dropped, so a goal keyed to a same-base other person moves (the chair's named mutant);
  - MB2: the bare rule after the sentence rule;
  - MB3: the own-form shields dropped;
  - MB4: the bare rule's own do-nothing dropped.

**The mutants** (`tools/mutants.py`, in a scratch worktree; `results/mutants.txt`). M1 to M9 are each red. The tree is green again after each is restored.
- M1: no ledger branch.
- M2: the power's rule.
- M3: the original does not follow.
- M4: no stripped possessive.
- M5: no do-nothing rule.
- M6: no `_userEdits` bucket.
- M7: no relationship sentences.
- M8: no shields.
- M9: no tie keys.
