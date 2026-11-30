# PERSON-RENAME TIP? 124d (K12: a person's rename moves the generated sentences, by the town's rule)

- **Branch:** `lane/stack-124d-person-rename-2026-11-30`, cut from `lane/join-2026-11-14` at 8b450f0a5.
- **The rule:** `docs/chair/2026-11-28/twelfth/OWNER-ANSWERS-2026-11-30.md` on lane/chair-2026-11-08. The owner left K12 to the chair by name; the chair decided the town's rule.
- **The patch:** `rename-tail/WIP-K12-person-sentences.patch` applies clean on 8b450f0a5 (`git apply --check`, CONFIRMED). It was taken whole, then its DM-words half was turned.
- **CONFIRMED** means executed. **PLAUSIBLE** means read only.
- The tables are in `K12D-MEASURE.md`; the raw rows are in `results/`; the probes and scripts are in `tools/`.

## THE UNITS
| unit | commits | proof |
|---|---|---|
| K12, red first | df5595e22 (tests only) | 13 of 26 red on 8b450f0a5's src, each for its intended reason; npcRename.test.js and crisisRenameCascade.test.js red at import (`results/red-first-base-src.txt`). CONFIRMED |
| K12, the cure | e26606e1d | The 6 touching files are 47 of 50. The 3 reds are editCorpusRatchet A3/A4/A7, with assertions identical on 8b450f0a5 (the line's). Mutants M1-M9 are each red, and the tree is green after each restore (`results/mutants.txt`). CONFIRMED |
| the strict gate | 6af590456 | `typecheck:domain:strict` was +1 at e26606e1d (TS2345). Now 1,113 of 1,113. CONFIRMED |
| no any-cast | a859f70ca | `domainAnyCastBaseline` was 4 red at 6af590456 (the patch's two `@type {any}`). Now 19 of 19. CONFIRMED |
| the writer-reach register, by its door | 83261724a (`check-writer-reach.mjs --write`, shrink-only) | One identity gains a reader (`prominentRelationship on settlement`, web-transitive N to R); the cohort stays 1,366 -> 1,366. The line's own unfrozen drift (closure sizes, detector digest) is separated in the message by running the same door on 8b450f0a5. writerReach is 52 of 52 at the tip, and 52 of 52 on the base. CONFIRMED |
| the measure | 23820091b (docs) | See below. CONFIRMED |
| the lighting census, by its door | e343c3bf0 (`LIGHTING_CENSUS_REFREEZE`) | Files 3841 -> 3844, titles 32251 -> 32267, suite titles 8993 -> 8997; the walker is 34 of 34. CONFIRMED |

## WHAT THE RULE DOES (factionRename.js :: applyNpcRenameToSettlement)
- **The generated sentences.** The person's sentence homes go through `townRename.js :: personNameRewrite`, which uses the town's shields and do-nothing rule. The homes are `npcs[].goal.short/long` and `.secret.what/stakes`, `relationships[].description/tension`, `prominentRelationship.full/phrasing/tension`, and `pressureSentence`. The prominent tie's `npc1`/`npc2` move by equality. The rule knows two forms: the full name, and the bracketed name's stripped possessive.
- **The DM's own words are never rewritten (the town's rule, K2-3 (A)).** This holds on ANY path the entity's ledger holds, registered editable or not. The field and the ledger `value` stay as typed, and `editedAt` is kept. Only `originalValue`, the engine's sentence, follows, so a revert prints the generated sentence under the new name. The patch's `rekeyUserEdit` (the power's rule) is not taken. The DM's notes, canon and chronicle are not homes of this rule (a test pins it).
- **The register, by its own door.** NPC_NON_CASCADED_SURFACES goes from 14 to 2 (a shrink). Twelve rows move to NPC_SENTENCE_SURFACES, and the ledger's history cites the owner's page. The pins moved too: `tests/domain/npcRename.test.js` (the old :323 pin, rewritten as the 124d pin), editCorpusRatchet [21, 14] -> [21, 2], and the crisisRenameCascade walker.

## THE MEASURE (900 + 900, as K12-MEASURE.md did; CONFIRMED)
- **Generated old-name leaves for the renamed person:**
  - C: 2,319 people (126 bracketed), 31,493 -> 0.
  - V: 2,305 people (137 bracketed), 31,141 -> 0.
  - The stripped possessive: 49 -> 0 and 78 -> 0.
- **Other names unmoved:** 2,319 of 2,319 and 2,305 of 2,305.
- **DM-written lines** (every home naming the person, edited by `applyUserEdit`):
  - kept as typed: 22,877 of 22,877 and 22,571 of 22,571;
  - their originals followed: the same counts.
- **Births:** 0 of 1,800 move; every record's sha1 equals 8b450f0a5's.
- **Rename back:** 4,621 of 4,624 byte for byte.
  - The ONE named exception is the generator's full possessive. One example: "reading Mist Finsson (the cartographer)'s correspondence" comes back as "Mist Finsson the cartographer's".
  - The 3 cases: C dp-city-40, C dp-metropolis-82, V dp-town-148. Each has its own test.
- **The PDF bytes** (whole SettlementPDF; pdftotext; V's six towns):
  - the full old name goes to 0 on all six (26, 22, 26, 18, 32, 21 before);
  - one bare-base line is left (below).

## IN SCOPE, EACH WITH A TEST (CONFIRMED green; red first where marked)
- **Two people of one name:** both keys move; no sentence moves (the do-nothing rule); back byte for byte. Green at base, so it is a guard; M5 reds it.
- **A rename during an advance** (the store's await, `tests/store/personRenameDuringAdvance.test.js`):
  - (a) the written record still holds the person: the rename lands on it, sentences included (red first);
  - (b) the roster moved: it refuses, and the AI copy is untouched;
  - (c) the DM's words on the written record stay (red first).
- **A lifecycle "New X" after the owner's rename:** the person's sentences move; the town's name, mark, configs and chronicle are unmoved; back byte for byte (red first).
- **Rename back:** both towns byte for byte, plus the named exception (red first).
- **The shared page:** `toPublicSafe`, both modes, holds no old name (red first).
- **The PDF and the Foundry zip:** the PDF's view model and the zip's bytes hold no old name (red first). The PDF's own bytes come from the measure above.
- **A DM-edited home:** field and value as typed, the original follows. Both towns, every home, two unregistered paths among them, and the Library's immutable form (red first).

## THE FINDING, SENT TO THE CHAIR (~03:05 UTC), A LIMIT UNTIL RULED: THE BARE BASE FORM
- The generator also names a bracketed person by the bare base. Example: dp-village-99's goal.long "Clear the debt to Pradeep Kapur without anyone ever learning there was one.". Its intent target is `npc_citizen_militia`, "Pradeep Kapur (the militia captain)". A second person shares the base: "Pradeep Kapur (the boat-headman)".
- The text cannot tell the two apart, so it is left. After the rename, the goal reads as the other person.
- C | V: goals keyed by intent to the renamed person 79 | 79, all left; goals keyed to another person 83 | 79; other homes 116 | 162.
- Proposed, not built: those goals rewrite the bare base by the durable id.

## THE GATES AT e343c3bf0
- `npm run check:tail`: SEE THE MESSAGE (filled at the run's end).
- `node scripts/check-observed-shape-readers.mjs`: exit 0 (at e26606e1d; the later commits touch no reader). CONFIRMED
- `typecheck:ratchet` 167 of 167; `typecheck:domain:strict` 1,113 of 1,113 (at a859f70ca). CONFIRMED
- `tests/store/operationRegistry.walker.test.js`: green (at e26606e1d). CONFIRMED
- `tests/lint`, each file alone: 228 of 231 at e343c3bf0, and 228 of 231 on 8b450f0a5 with the SAME files and failing titles.
  - The reds are the line's four: proseComposed 1, proseCorpusBytes 2, siteCoherenceRatchet 1.
  - Mine, found by this run and cured: domainAnyCastBaseline (a859f70ca), writerReach (83261724a), sovereigntyLightingContract (e343c3bf0).
  - CONFIRMED (`tools/lint-each.sh`).

## THE QUESTIONS PUT TO THE CHAIR
1. (~02:30) The brief says "field, value and original stay the DM's". The town's rule moves the original, which is the engine's words. I built reading (1), the town's rule: field and value stay, and the original follows. Reading (2), all three stay, is one line and its tests.
2. (~03:05) The bare base form: build or limit.

## NOT CHECKED
- Cloud rows and the hosted database: not reached.
- The edge bundle: not touched.
- Whether a draft save's person can be renamed while a canon world advances in the product: PLAUSIBLE. The store test drives the interleaving directly.
- The PDF's own bytes inside a test: the test reads the view model the PDF draws from, and the bytes were read by pdftotext in the measure only.
- The Library lane against a real Supabase row.
- The AI copy (K2-10) under the new possessive form: covered only by K2-10's own tests in the touching set.
