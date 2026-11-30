# RENAME-TAIL TIP? 124c (the shield stopper, A, B, C, D, E and rung 47) (written 00:30 UTC on 2026-11-30)

- **Branch:** lane/stack-124c-rename-tail-2026-11-29, cut at d41511438.
- **The tip:** the code and registers at 67bca37e7, and this file in the commit on top of it. The delta from the last TIP (61336001e) is 23 commits to 67bca37e7.
  - Seat 1 (RENAME-TAIL) built the shield stopper.
  - Seat 2 (RENAME-TAIL 2, from 7833846) built A to E and rung 47.
- **Where things are:** each unit's own MEASURE file holds its tables; `results/` and `tools/` hold what was run.
- **CONFIRMED** means executed. **PLAUSIBLE** means read only, and is marked.

## THE UNITS SINCE 61336001e
| unit | commits | proof |
|---|---|---|
| THE SHIELD STOPPER (READER 124c, 20:10): a rename never rewrites another town's words | 84aeeed24 red, 3cadf6f5a cure (`storedNamesOf`: every `name`, `faction`, `label`, `*Name` shields) | 96 two-step renames, 0 leaves moved (`results/stopper-measure.jsonl`) |
| (A) the town's event log follows the rename, in the same act | ef510c342 red (3 of 3); d4a33ac51 cure; 0bd06d7ad red (every rename record keeps its words: 5 towns, both orders); bb7bdcc65 cure (RENAME_SETTLEMENT exempt **by its kind**) | townRenameCascade 6 of 6. A -> B -> C leaves "A is now known as B." and "B is now known as C."; A -> B -> A leaves "A is now known as B." and "B is now known as A.". **Pages**: READER 124c's own store probe on 60 born towns at d4a33ac51 (`results/a-pages/`): 180 old-name lines, every one the rename's record; the coup line gone (18 of 18 before) |
| (B) K11 WITHDRAWN | fc50d6e10 (82b21595f and a2234966c reverted in one commit; C needs no part of it) | K2-11's file 7 of 7 after the revert |
| (C) the one reader carries a name ONLY on the owner's rename mark | 5c02094ae red (3 of 3); 77db459ac cure (`nameSetByOwner`, written only by `renameTownInRecord`; `storedConfigFor` carries it only while it EQUALS the name); 940d2e38d red, d82d4aa34 cure (the gallery import scrubs it) | **900 + 900 born towns vs d41511438**: the birth, the tick's input, the Library's form and the regenerated town byte-equal; 0 of 1,800 carry a name (`results/c-proof/`). The mark: no public road; it survives save, reload, normalize, the account export and import; one writer, the four writers' five call sites (a source guard) |
| (D) a map-imported town's rename survives "Apply Saved Configuration" | 4960842ac red; 1aa5d9204 cure (`helpers.js :: applySavedConfigOf`, the same name rule; `onLoad` calls it, a source pin) | renameSurvivesRegeneration 18 of 18 |
| (E) the K12 patch amended ON FILE (NOT in the tree; the owner's) | d65c981ec | Applies at 67bca37e7 (`git apply --check`). In a scratch worktree with the patch applied, its 29 touching files are 415 of 418 (8 skipped); the only reds are editCorpusRatchet A3/A4/A7, the line's. DM-edited homes move field, ledger value and original. The 12 cascaded paths leave NPC_NON_CASCADED_SURFACES (14 -> 2) for a new NPC_SENTENCE_SURFACES |
| OSR rung 46 -> 47 | daee9f00d act 1, e72bc7aae act 2 (the governed ritual: Same 1551, New 2; review + builder with a refused tampered control) | bank 79/53 -> 85/58; `tests/lint/observedShape*` 175 of 175; the gate exits 0 |

## FOR THE READER, IN ONE LINE EACH
- **Which renames write the record "X is now known as Y.":** only `renameSettlementImpl`, on a CANON save. Every caller passes there: the dossier header, the change queue's rename-settlement, and the Library's detail (`renameDetailSettlement` only mirrors the store).
- **The DM-full share and the gallery import:** the DM-full share carries the mark; the gallery import scrubs it.
- **Rung 47's four banked rows of `type on eventLog`:** CONFIRMED by a plant (`osr-rung47/NOTES.md`):
  - NarrativeArchivePanel.jsx:99 `hit.type`: TOP-LEVEL (explained by the declared writers).
  - chronicleFeed.js:61 `raw.type`: TOP-LEVEL (explained).
  - chronicleFeed.js:61 `inner.type`: the INNER Event, still §346.1's mis-binding, banked only because the instrument tags by identity.
  - mutate.js:205 `event.type`: BOTH, top-level on flat rows and the inner Event on nested ones.
- **A false sentence in the declaration's `why` (for a later instrument seat; not re-minted, by the chair's word):** "Read by townRename.js :: renameTownInEventLog (every rename record keeps its words), chronicleFeed.js, mutate.js and NarrativeArchivePanel.jsx". Under "The kind of a FLAT canon chronicle row", that is false of `inner.type` and of `event.type` on nested entries.
- **The writer set of a top-level `type` on eventLog entries:**
  - `settlementRenameHelpers.js` (renameSettlementImpl, recordCanonFlavorEntryImpl);
  - `settlementSlice.js :: destroySavedSettlement`.
  - The instrument takes one `writer` per identity; the `why` lists both.
- **§346.1 superseded for `type` alone (the chair, 23:10):** `targetId on eventLog` stays refused.

## THE REGISTERS, EACH BY ITS OWN DOOR
- **The observed-shape register:** schema 47 by the governed migration (e72bc7aae).
- **The lighting census (67bca37e7):** files 3842 -> 3841 (B), titles 32240 -> 32251, suite titles 8989 -> 8993.
- **The wiring census (`node scripts/wiring-census.mjs`):** run at the tip, no movement.

## THE GATES AT 67bca37e7
- **`node scripts/check-observed-shape-readers.mjs`:** exit 0.
- **`typecheck:ratchet`:** 167 of a ceiling of 167. **`typecheck:domain:strict`:** 1,113 of a ceiling of 1,113.
- **Births:** 1,800 of 1,800 identical to d41511438 (C's proof).
- **`tests/lint`, EACH FILE ALONE:** 228 of 231 green (`results/lint-each-alone-67bca37e7.txt`). `ledgerCitationIntegrity` is green with its local ref (`refs/heads/review-fixes-2026-07-08`) fetched.
  - Red on d41511438 too, run alone there with the same failing titles (`results/lint-reds-on-d41511438.txt`): proseComposed 1, proseCorpusBytes 2, siteCoherenceRatchet 1. These are the line's four.
- **Other reds met in the touching runs, each red on d41511438 too (identical):**
  - `tests/property/dmLayerGoldenIsolation` A7 (525 rows);
  - `tests/property/dossierProseManifest` (three: 1,050 rows moved; 213 vs 214);
  - `tests/property/editCorpusRatchet` A3, A4, A7.

## THE LIMITS, NAMED, EACH WITH ITS COUNT
- **The shield's limit (the chair, 21:1x):** a capitalised ordinary word in plain prose, renamed to and then renamed again, moves.
  - 1,264 bare capitalised words in 18,608 leaves of the lived store ("Clock" 616 engine summaries, "Ideal" 482).
  - It covers the PRINTED forms of stored names too. Example: Sanctacastra's power "Military/Guard" prints "The Guard is pressing a challenge"; a second rename from "Guard" makes it "The Quillmarsh is pressing ...".
  - "Guard" alone is 320 of the 1,264.
- **K2-8:** a town renamed to a word its own record already holds, then renamed again, rewrites that word too. On C, 4,159 of 5,898 such words.
- **K2-9 (b):** the fail-closed arm is silent: 0 of 0 on the lived world, and 0 of 1,800 births.
- **K2-12's three limits:**
  - a campaign the town has left (580 leaves keep the old name);
  - a failed campaign load (named, with its repair);
  - an old name equal to another stored name (nothing is rewritten).
- **The two roads left:**
  - the Library's "Apply Saved Configuration", where the record comes first, now with the one reader on every road;
  - the campaign content preview: run, it generates with the old name, and a person sees neither name.
- **K7:** the house-rename door stays shut (its guard).
- **K12:** awaits the owner's word; the amended cure is on file.
- **K11's limit is STRUCK.** K11 was withdrawn: on the served road a map member's tick is refused at staging (`no_seed`), base and tip alike. That refused tick goes to the chair's prerelease list as the line's.

## THE HOURS (`date -u`)
- Seat 2 installed at 21:00:32 UTC.
- This TIP was written at 00:30 UTC on 2026-11-30, so about 3 h 30 min in all.
