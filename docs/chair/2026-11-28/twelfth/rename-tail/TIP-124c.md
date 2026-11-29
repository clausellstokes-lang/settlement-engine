# RENAME-TAIL TIP? 124c (K11 added; src and registers as at its tip) (written 18:58 UTC on 2026-11-29)

Branch: lane/stack-124c-rename-tail-2026-11-29, cut at d41511438; 52 commits with this record (K11 built after the first TIP at b2061bc64; see the units). The reader reads from this file. Each unit's
own MEASURE file holds its tables, and `results/` and `tools/` hold what was run. CONFIRMED by execution unless marked.

## THE UNITS
| unit | commits | proof |
|---|---|---|
| K5: a town's name may open on any capital | 327b420f9 red (6/6), a54170b8c | births 1,800/1,800 identical; pages: C 8 towns +227/-36, V 9 +258/-54, each a non-ASCII initial, 0 records moved (K5-PAGES.md) |
| K6: an id-less record keeps its id | 4d7bc31ff red, abc29f00b (a), 75698e783 (b), ce0a02d5c (the observed-shape door: one row re-addressed) | the draft adopted with its id; the rename stores the derived id |
| K2-10: the AI copy renames in order; a person's rename reaches it | e65695e9a red, 25c56216e, 2b79c426a | aiCopyRenamesInOrder |
| K2-11, AMENDED: the rename leaves the row's `config`; `storedConfigFor` carries the record's `name` | 3aec6d7aa, fafd94432, 1b0024ae0 red (12/12 red on d41511438; the tick reverts "Schwarzwalde", "Fordwick"), 0be582abd, 4697c97c1 | 12/12; 600 + 600 births, three column shapes, the re-derived town byte-equal and born-named; a stale column yields 600/600 |
| K2-12: the rename reaches the campaign's stores and the lived homes; (d) before campaignsLoaded | da4f760e6 red, f1c62858e, eb3bf8186 red, e88337b02, f95f10df4 red, f185a64ea | the lived world: 2,087 leaves -> 0; every surface 0 old-name lines (K2-12-MEASURE.md) |
| K7: not built (ruled) | a4949884c (the guard) | houseRenameDoorStaysShut |
| K10: a name that holds its role is not followed by it again | 05824de4c red (3/3), 544c94545, 5d3b7352a | doubled lines C 17 -> 0, V 42 -> 0; lines moved = doubled lines (0 mismatches); births identical |
| K11: a map-imported town's tick is the library's | a2234966c red (2/2), 82b21595f (`storedConfigFor`: the record's `_config` first, then the column) | 0 keys moved against the library's tick (both towns); 600 + 600 born towns, every column shape: the same input as the library; K2-11's file 7/7; 13 touching files 94/94 |
| K12: the person's rename reaches the stored sentences | AWAITING THE OWNER's WORD: person prose is owner-gated (`factionRename.js:496-511`; the pin `npcRename.test.js:323` kept). The cure and its test are on file: `WIP-K12-person-sentences.patch` (bd04271d2, d404889b8) | with the patch: full old name and possessive 0 on 126 + 137 people; others unmoved 263/263; rename back 260/263 (three full possessives come back stripped); V's 6 pages 77 -> 0 old-name lines |

## THE REGISTERS, EACH BY ITS OWN DOOR
- the observed-shape baseline (ce0a02d5c);
- the lighting census (9e98062fa: 3834 -> 3840; 98099182c: -> 3841). The each-family ceiling was kept by plain looping tests (4d38acc0a);
- the wiring census (47be9bf82: K5's three composer stamps; producerIndexFiles +2);
- the lighting census again for K11's test file (3841 -> 3842).

## THE GATES AT 47be9bf82
- `node scripts/check-observed-shape-readers.mjs`: exit 0.
- `typecheck:ratchet`: 167/167. `typecheck:domain:strict`: 1,113/1,113.
- births 1,800 of 1,800 identical to d41511438, after K10 (`tools/births-probe.test.js.txt`).
- `tests/lint`, EACH FILE ALONE, at 98099182c: 224 of 231 green (`results/lint-each-alone-98099182c.txt`).
  - Red on d41511438 too, failing titles identical (the line's own four): proseComposed 1, proseCorpusBytes 2, siteCoherenceRatchet 1.
  - This branch's, cured at their own sites in 09f6e1963 and 47be9bf82, each green alone after: seedLoopTotality, ruinFilterRoster, sourceCitationIntegrity, proseWiringCensus.
- `tests/property/editCorpusRatchet` (A3, A4, A7) is red identically on d41511438: the line's, not 124c's.

## THE LIMITS, NAMED
- **K2-8:** a town renamed to a word its own record already holds, then renamed again, rewrites that word too. The reader's example: "Quillmarsh keeps the Quillmarsh gate." On C, 4,159 of 5,898 such words would print so.
- **K2-9 (b):** the fail-closed arm is silent; reached 0 | 0 on 1,800 births.
- **K2-12's limits:**
  - a campaign the town has left;
  - a failed campaign load (named, with its repair);
  - an old name equal to another stored name (nothing is rewritten).
- **The two roads left:**
  - the Library's "Apply Saved Configuration", where the record comes first;
  - the campaign content preview: run, it generates with the old name, and a person sees neither name.
- **K7:** the house-rename door stays shut until the kind-from-name class is cured (the guard).
- **K12:** awaiting the owner's word, the cure on file.
- **K11:** a map-imported town that has ALREADY ticked holds the resolved `_config` in its record. That is stored data, not repaired on read; the import itself is not changed.

## READER 124's (D), FOR THE READER
- 06e333035 left unsaid: parked +2 and titles -47.
- 6c270dcfb's `veiled` (line 730) was not read by READER 124. This reader gets it by name.

## FOLLOWING THE TIP
- Then "THE INSTRUMENT LIVES" (K9's two measures).
