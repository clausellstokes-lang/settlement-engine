# PERSON-RENAME TIP? 124d — DRAFT, NOT SENT (K12: a person's rename moves the generated sentences, by the town's rule)

> **DRAFT (06:51 UTC on 2026-11-30):** written before the merge with the survey (b340f50a0) and before the full check. It was never sent to the chair. See `STATE.md` beside it for the current state; the figures at the merge are in `results/merge/`.

- **Branch:** `lane/stack-124d-person-rename-2026-11-30`, cut from `lane/join-2026-11-14` at 8b450f0a5.
- **The tip:** the code and registers at db608b0d2, with this file in the commit on top.
- **The rule:** `docs/chair/2026-11-28/twelfth/OWNER-ANSWERS-2026-11-30.md` on lane/chair-2026-11-08. The owner left K12 to the chair; the chair decided the town's rule.
- **The chair's rulings to this lane (recorded at the chair):** (1) the edit's original follows, being the engine's sentence; the DM's field and value never move. (2) the bare base in a keyed goal: BUILD.
- **The patch:** `rename-tail/WIP-K12-person-sentences.patch` applies clean on 8b450f0a5 (`git apply --check`, CONFIRMED). It was taken whole, then its DM-words half was turned.
- **CONFIRMED** means executed. **PLAUSIBLE** means read only.
- The tables are in `K12D-MEASURE.md`; the raw rows are in `results/`; the probes and scripts are in `tools/`.

## THE UNITS
| unit | commits | proof |
|---|---|---|
| K12, red first | df5595e22 | 13 of 26 red on 8b450f0a5's src, each for its intended reason; 2 files red at import (`results/red-first-base-src.txt`). CONFIRMED |
| K12, the cure (the town's rule) | e26606e1d | The touching files are 47 of 50. The 3 reds are editCorpusRatchet A3/A4/A7, identical on 8b450f0a5. Mutants M1-M9 are each red (`results/mutants.txt`). CONFIRMED |
| its gate fixes | 6af590456 (strict +1 cured), a859f70ca (the patch's two `@type {any}` removed) | strict 1,113 of 1,113; domainAnyCastBaseline 19 of 19. CONFIRMED |
| the bare base in a keyed goal, red first | 1971bc228 | 7 of 18 red on e15e32ece's src (`results/red-first-bare-base.txt`). CONFIRMED |
| the bare base, the cure | 4cdbdb454; 6c8651f00 (the intent read by its own key: the observed-shape gate) | Keyed goals 79 -> 0 and 79 -> 0. Goals keyed to another person are unmoved (83, 79), asserted. Mutants MB1 (the id test dropped, the chair's), MB2, MB3 and MB4 are each red (`results/mutants-bare.txt`). CONFIRMED |
| the writer-reach register, by its door (`--write`, shrink-only) | 83261724a, 6cb1c3bd4 | Seven identities GAIN a web-transitive reader; none turns dark (cohort 1,366 -> 1,366). The line's own unfrozen drift (closure sizes, detector digest) is split out in 83261724a's message by the same door run on 8b450f0a5. CONFIRMED |
| the lighting census, by its door | e343c3bf0, f1ee003a3 | Files 3841 -> 3844, titles 32251 -> 32273, suite titles 8993 -> 8998. CONFIRMED |
| the measure and the TIP | 23820091b, e15e32ece, db608b0d2, this commit | docs only |

## WHAT THE RULE DOES (factionRename.js :: applyNpcRenameToSettlement)
- **The generated sentences.** The person's sentence homes pass through `townRename.js :: personNameRewrite`: the town's shields and do-nothing rule, plus the stripped possessive. The homes are the goals, the secrets, the relationship sentences, the prominent tie's three sentences, and the pressure line. The tie's two ends move by equality.
- **A goal keyed by `goal.intent[w].target` {kind:'npc', id} to the renamed person** also takes `personBareNameRewrite` first. The bare base goes to the new name's bare base, with the same shields and do-nothing.
- **The DM's own words are never rewritten (the town's rule, K2-3 (A); the chair's reading (1)).** This holds on any path the entity's ledger holds. The field, the ledger `value` and `editedAt` stay as typed. Only `originalValue`, the engine's sentence, follows. The patch's `rekeyUserEdit` is not taken.
- **The register, by its own door.** NPC_NON_CASCADED_SURFACES goes from 14 to 2 (a shrink); 12 rows move to NPC_SENTENCE_SURFACES, citing the owner's page. The pins moved too: `npcRename.test.js` (the old :323 pin, rewritten), editCorpusRatchet [21, 14] -> [21, 2], and the crisisRenameCascade walker.

## THE MEASURE (900 + 900, at f1ee003a3's src; CONFIRMED)
- **Generated old-name leaves:**
  - C: 2,319 people, 31,493 -> 0.
  - V: 2,305 people, 31,141 -> 0.
  - The stripped possessive: 49 -> 0 and 78 -> 0.
  - Keyed bare base: 79 -> 0 and 79 -> 0.
- **Other names unmoved:** 2,319 of 2,319 and 2,305 of 2,305.
- **DM-written lines kept as typed:** 22,877 of 22,877 and 22,571 of 22,571. Their originals followed: the same counts.
- **Births:** 0 of 1,800 move (sha1 equal to 8b450f0a5's).
- **Rename back:** 4,621 of 4,624 byte for byte.
  - The ONE named exception is the generator's full possessive. One example: "reading Mist Finsson (the cartographer)'s correspondence" comes back as "Mist Finsson the cartographer's".
  - The 3 cases: C dp-city-40, C dp-metropolis-82, V dp-town-148. The exception has its own test.
- **The PDF bytes** (whole SettlementPDF; pdftotext; V's six towns):
  - the renamed person's every old form prints 0 on all six;
  - the full name was 26, 22, 26, 18, 32 and 21 before.

## IN SCOPE, EACH WITH A TEST (CONFIRMED green)
- **Two people of one name:** both keys move, no sentence moves, and back is byte for byte. It is a guard (green at base), and M5 reds it.
- **A rename during an advance** (the store's await):
  - lands on the written record (red first);
  - refuses when the roster moved;
  - keeps the DM's words (red first).
- **A lifecycle "New X" after the owner's rename:** the person's sentences move; the town's name, mark, configs and chronicle are unmoved (red first).
- **Rename back:** both towns, plus the named exception (red first).
- **The shared page:** `toPublicSafe`, both modes (red first).
- **The PDF's view model and the Foundry zip's bytes** (red first). The PDF's own bytes are covered by the measure.
- **A DM-edited home:** both towns, every home, unregistered paths too, the Library's immutable form, and a keyed goal (red first).
- **The bare base:** keyed to the person moves; keyed to another and unkeyed stay; a bracketed new name; the full form inside a keyed goal; the bare rule's own do-nothing (red first).

## THE NAMED LIMIT
- A bare base outside a keyed goal (C 116, V 162 leaves) is left, by the do-nothing rule: a second person shares the base, and the text cannot say which.

## THE GATES
- **`npm run check:tail`:** NOT COMPLETED. Two runs were killed: one by the 30-minute background limit, and one by the chair's stop order at 06:51 UTC. See STATE.md.
- **`node scripts/check-observed-shape-readers.mjs`:** exit 0 at 6c8651f00 (later commits are registers and docs). CONFIRMED
- **Typechecks:** `typecheck:ratchet` 167 of 167; `typecheck:domain:strict` 1,113 of 1,113 (at 6c8651f00). CONFIRMED
- **`tests/store/operationRegistry.walker.test.js`:** 24 of 24 (at 4cdbdb454). CONFIRMED
- **`tests/lint`, each file alone:** 228 of 231 at f1ee003a3, and 228 of 231 on 8b450f0a5, with the SAME files and failing titles: proseComposed 1, proseCorpusBytes 2, siteCoherenceRatchet 1 (the line's four). CONFIRMED
  - Mine, found and cured on the way: domainAnyCastBaseline, writerReach (by its door), sovereigntyLightingContract (by its door).

## NOT CHECKED
- Cloud rows and the hosted database; the edge bundle: not reached.
- Whether, in the product, a draft save's person can be renamed while a canon world advances: PLAUSIBLE. The store test drives the interleaving directly.
- The PDF's own bytes inside a test: the test reads the view model the PDF draws from, and pdftotext read the bytes in the measure.
- The AI copy (K2-10) under the new forms: it shares personNameRewrite (with the possessive) but NOT the keyed bare base, which is record-only. Covered only by K2-10's own tests.
- The first-paint bytes: townRename.js is eager and grew, and the build plus tests/build were never run. UNVERIFIED; see STATE.md.
