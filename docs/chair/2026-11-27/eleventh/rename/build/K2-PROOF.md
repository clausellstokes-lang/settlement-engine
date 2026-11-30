# K2 PROOF: THE OLD NAME LEAVES THE STORED SENTENCES

RENAME-BUILD, 2026-11-28. Base: 5ad631588 (with K1).

**The commits**
- 0acc29494: the store test, RED on the base, 3 of 3.
- ee6fe4dc6: the cure (`src/domain/townRename.js` and its three writers).
- 29c9aa139, then f7649f61e: the AI narrative (the chair's ruling K2-1): RED on the base, then the cure.
- 8bfe1a5f9: the case of a name the DM typed (K2-1 (iv)).

**The measure:** `M3-K2-stored.md`. Every count below is a script's (CONFIRMED).

**The harnesses**
- `tools/k2-harness.jsx`: each birth is renamed to "Quillmarsh" by `renameTownInRecord` (the one writer the store's rename, the unsaved rename and the detail copy all call), then renamed back. Every view is walked as the app renders it: the tabs, the PDF composers, Foundry and Tonight.
- `tools/f3-harness.jsx`: every stored string leaf after the rename, and the shared page.

## The proofs

| proof | C | V |
|---|---|---|
| births (the first 300 of each corpus, every size) | 300, 0 errors | 300, 0 errors |
| pages still printing the old name after the rename, any view (`tools/analyze-k2.mjs`) | **0** (0 lines) | **0** (0 lines) |
| a rename back: pages not byte for byte | **0** | **0** |
| a rename back: records not byte for byte (K2-1 (i), asked on 200) | **0 of 300** | **0 of 300** |
| another stored name changed (people, houses, powers, quarters, neighbours) | **0** | **0** |
| lines moved otherwise than by the name (`tools/analyze-k2-else.mjs`) | 3 pages, explained below | 1 page, explained below |
| (ii) births renamed (all 900 of each corpus, `tools/analyze-f3.mjs`) | 900, 0 errors | 900, 0 errors |
| (ii) stored string leaves still holding the old name, whole word, any path (`name` aside) | **1 leaf on 1 town: `generationCoherenceReceipt.judgments[].findings[].evidence`**, left alone by rule (M3-K2) | **0** |
| (ii) the generation receipt changed | **0 of 900** | **0 of 900** |
| (iii) the SHARED page of a renamed town re-saved (its stamp composed after the rename; the first 300): pages holding the old name | **0 of 300** (0 lines; the stamp holds it 0 times) | **0 of 300** (0; 0) |
| (iii) a share whose stamp was composed BEFORE the rename (the same record): pages holding the old name | **300 of 300**, 7,107 lines; the stamp holds it 300 times | **300 of 300**, 7,373 lines; 300 |

**What the lines moved count.** These are lines moved otherwise than by the old name put to the new by whole word. A line where the page glues the name to the next word ("Linyuanthorp", 600 lines on each corpus) is counted as moved by the name. The pages left:
- **C, dp-thorp-21 Ögedeidavan and dp-hamlet-49 Ögedeikum:** the desk lines a name opening on "Ö" loses (the defect sent to the chair at the K1 TIP: `properFill`'s ASCII `/^[A-Z]/`) come back under "Quillmarsh". They are K1's two pages, and not a K2 move.
- **C and V, dp-thorp-148 Qal'atoasis:** Foundry prints the apostrophe as `&#39;`. Unescaped, the line is the name substitution, so the count is my analyser's, not a move.

**What a share stamped BEFORE the rename shows.** The shared page prints its stamped prose (`publicProse`, composed at save), so a share stamped before the rename prints the old name until the next save re-stamps it. The persisting write the rename makes (`persistSaveUpdate`, then `supabaseUpdate`) re-stamps the save it renames (PLAUSIBLE, by reading). A share composed before the rename and never re-saved is the case counted above. These are its lines by view, on C (V in brackets):
- Defense 2,328 (2,461);
- Economics 1,524 (1,526);
- Power 896 (912);
- History 558 (562);
- Overview 396 (416);
- Traditions 370 (335);
- Outlook 308 (340);
- Resources 300 (300);
- Magic 269 (272);
- Daily Life 156 (246);
- Services 2 (3).

## The named limits

- **K2-8 (the chair's ruling, 22:14 UTC; READER 124's finding 6): a rename back is byte for byte ONLY where the new name stood in no home before.**
  - A town renamed to a word its own stored sentences already hold, then renamed again or back, has that word rewritten too. The cascade cannot tell the town's new name from the same word already in a home.
  - CONFIRMED by execution (`renameTownInRecord`): Ana, arrival scene "Ana keeps the Ford gate.". Renamed Ford, it reads "Ford keeps the Ford gate."; renamed back to Ana, "Ana keeps the Ana gate.".
  - K2-1's "a rename back is byte for byte" (proof (i), 0 of 300 above) holds on the births because no birth was renamed to a word its homes held ("Quillmarsh").
  - Nothing is built for it (no new field). The head of `src/domain/townRename.js` says it. Its reach on C and V is measured in `K2-8-MEASURE.md`.

## The cases (`tests/domain/townRename.test.js`, `tests/store/townRenameCascade.test.js`)

- the four homes and the `stressors` mirror, a possessive included; nothing else touched;
- a crisis list;
- "Fordham" and "salt" left alone;
- THE MASKED CASE ("Ford Abbey", "Ana Ford");
- THE DO-NOTHING CASE (the old name IS a house's name: only `name` changes);
- Unicode, hyphenated and multi-word names;
- a rename back, a no-op and a blank name;
- (iv) a DM-typed note or an edited description is not rewritten;
- the saved town, the unsaved town and the detail copy (born towns of every size);
- the AI narrative handed to `applyCosmeticRename` once, and not for a no-op.

## K2-3: point 124's cure (the reader's landing-stopper; the chair's ruling K2-3)

**The commits**
- 61446b672: the red tests, through the store's own actions (3 of 3 red), plus townRename's DM-typed case re-pointed to edit through `applyUserEdit` (red).
- 0e0ca449c, (A): an edited home is not rewritten; its ledger's `originalValue` follows, through `userEdits.js :: rekeyUserEditOriginal`.
- 864b6e493, (B): the AI copy takes the record's rule (`townRename.js :: townNameRewrite`, read by `narrativeMutations.js :: applyTownRenameToAiData`).

**The proof on every birth** (`tools/k23-harness.jsx`, `results/K2-3-proof.txt`; CONFIRMED). Both homes are edited through `applyUserEdit`, the town is renamed by its writer, then each edit is reverted. An AI copy (the record itself) is renamed by the slice's own town rule.

| | C (900) | V (900) |
|---|---|---|
| edited homes | 1,784 (1,135 of whose engine sentences hold the name) | 1,795 (1,176) |
| (A) the field moved / the ledger's value moved | **0 / 0** | **0 / 0** |
| (A) the ledger's original not the engine's sentence renamed | **0** | **0** |
| (A) a revert not that sentence / a revert holding the old name | **0 / 0** | **0 / 0** |
| (B) the AI copy's name fields (people, houses, powers) moved | **0** | **0** |
| (B) another stored name's count moved in the AI copy | **0** | **0** |
| (B) the AI copy's homes differ from the record's cascade | **0** | **0** |

**K2's proofs, re-run on the cured tree** (864b6e493; bundles built from it; `results/K2-pages-cure.txt`, `K2-else-cure.txt`, `K2-F3-cure.txt`). Every figure is the same as at 71620fe4d:
- pages printing the old name: 0 of 300 and 0 of 300;
- a rename back: 0 pages and 0 records not byte for byte;
- other names moved: 0;
- lines moved otherwise than by the name: the same 3 C pages and 1 V page, explained above;
- F3: 1 receipt leaf, kept by rule (C); the receipt unchanged on 900 of 900 twice;
- a re-saved share holds the old name on 0 of 300 and 0 of 300 pages; a share stamped before the rename, on 300 and 300.

The only figure that moved is C's lines moved by the name, 15,724 -> 15,732, because the earlier bundle predated K1b's traditions.
