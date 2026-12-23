# RUN 8, STATE

## REPORT

1. Lane `lane/run-8-2026-12-23`, cut from `lane/quills-3-2026-12-22` at f829cd2ad8; that lane has not moved since.
2. 36 red cases at the start in 26 files; 29 are green, 7 stay red and are with the chair.
3. The widest cause is 81215189b0, every major power for every settlement.
4. Four cures on the site, each its own commit; none moves a draw or a letter of a forged settlement.
5. No test deleted, skipped or weakened; no shrink-only ceiling raised.
6. Nothing changed in src/generators, src/data or supabase.
7. For the chair's word first: a spelling sweep (ea521f2beb) changed one word of the Privacy text; the pin follows it, HELD.
8. The 7 left: 1 root of the chooser walker, 1 name said twice, 1 anchor, 2 spelling, 1 under-claims, 1 heading.
9. setQuarrel.test.js has one red case at the base too; it is RUN 12's.

## RE-AIMED, BY CAUSE

- 81215189b0 (every major power; R126, R128 to R132)
  - commit "The registers name the readers of every major power": powerKindNameReads, noLegacyFactionReaders (its readerFace row is of d92fcf67bc and 0da22468ed), supplyRecipes, voiceMechanics, nameListColumns.
  - commit "The stored towns and figures are read again": journalMarksCrisisRows, journalPrintsTheTabsLeaf, personRenamePrints, pdfCureGoalResourceKeys, mundaneRealmAcceptance and its design page, dossierDeviceCeilings (a new seed; only the crisis cell fell), crisisMoves (its seed loops collect their failures).
- bb5ba13db2 (R119, R120): savedSettlementPatchKeysWalker, four hand-throughs to five.
- 02b1f6452a: wordsBuildC.pins, one row out, one re-keyed.
- ea521f2beb (British spelling, R127): oneSpelling, 22 spent rows out; stablePickIds, 15 re-wordings by the door; legalLinkInk, HELD.
- f2355a8c94 (the blocs' names): namesInSentences CN1.
- 600859f219: proseDrawnAnchors, the foundingWorldBones row out.
- edb14c58fd, 22982294ba, 52f85aa452, e7e7c13fd4 (literals written into tests): governmentPerson, bar4MarkPromise and bar4RecordHouseInput read the words from their source.
- eleven shift records born 2026-12-22: sourceCitationIntegrity, tree 186 to 197. 5eba5101f9, b1e5deb4bf, 039e32d9cb, 5f6d32e81c, e0df72b2a5, 8cb915cc2d, 3b97cb3eaf, 84ead0acc1, 4d5039d5be, 8f479a7bd4, 75e49793c0.

## CURED ON THE SITE

- src/domain/townEdit/setQuarrel.js: three fork labels in place of one with the delimiter inside; same derived seed. Fault from e59118fc65.
- src/domain/townEdit/setTie.js: the same, two labels. Fault from 823a4d303a.
- src/domain/editKit/sentenceHomes.js: the house's clone in place of a JSON round trip; a path that never was an editable field left the list. Fault from bb5ba13db2.
- src/domain/seat/crisisCurb.js: the ruler is known by the row, not by the name. Fault from 81215189b0.

## FOR THE CHAIR

- LEGAL. ea521f2beb changed "lean toward" to "lean towards" in the Privacy text. The pin follows it so the case guards the text as it stands. Needs the chair and the second reader; turning the one word back gives the old pin.
- CHOOSER. src/domain/institutions/crisisAnswers.js, about line 222, sorts by nearness, house weight and roll. The walker's stop law keeps a seat from classing it. Ready cure: `'src/domain/institutions'` in SCAN_ROOTS and one row, STAY, read at birth only.
- NAMES TWICE. The tie lines of the generators say a person's name twice in a sentence. Smallest cure: a pronoun in place of the second name in those lines. It is forge text.
- ANCHORS. tests/security/galleryCommentVotes.pglite.test.js:192 and galleryReactionPick.pglite.test.js:207 ask on purpose that a thing is absent. Ready cure: a row of 1 each in FROZEN_UNANCHORED, reason "DELIBERATE: negative-presence (policy family)". The walker's notes say both "pin them" and "never add a file".
- SPELLING. Four names in src/data/crisisMoves.js are the same stored strings as institutionBacking.js holds. Ready rows, keeper "stored-or-matched": `["center","ddcab81dd928f3b4",1]`, `["labor","e339e3430d03a309",1]`, `["parlors","26d3b5a0047061ec",1]`, `["theaters","dc2fef697e28ea8e",1]`.
- HEADINGS. whoRunsThisTownPanel.test.jsx:51 "The hall and the criminals" and listsClosedDoorsOrder.test.jsx:21 "Religious authority" are headings of the page that happen to match drawn prose. Ready cure: a row of 1 each with that reason.
- UNDER-CLAIMS. 2326 against a ceiling of 2103. The parent of 0f86cd1e46 reads 2103 exactly. The corpus has six files, so all six are given, then the ten widest blocks (now, before 0f86cd1e46):
  - economy 620, 514; general 592, 554; defense 560, 494; power 242, 237; warFaith 196, 188; stressors 116, 116.
  - DS-DEF-5 236, 180; DS-ECO-12 211, 143; DS-GEN-3 134, 134; DS-GEN-13 112, 96; DS-DEF-12 111, 111; DS-GEN-18 110, 90; DS-ECO-2 103, 86; DS-WAR-1 95, 95; DS-ECO-9 90, 90; DS-POW-6 81, 81.
  - The widest rises by pool: DS-DEF-5 ARCANE: alchemists +35; DS-ECO-12 TRADE PROFILE, both present +25; DS-GEN-18 STALLED +20; DS-GEN-13 NO-MARKET +16; DS-ECO-12 INCOME MIX, one source +13.

## LEFT AND WHY

- chooserTotality, 1 case: the stop law; 81215189b0.
- namesInSentences CN2, 1 case: 5 against 4, only shrinks; forge text; 81215189b0 moved the cast.
- netCurrentExtractorAnchor, 1 case: a rule that contradicts itself, over files of tests/security.
- oneSpelling, 2 cases: new rows are the chair's to give; 81215189b0.
- proseComposed, 1 case: only shrinks; forge text; 0f86cd1e46.
- proseDrawnAnchors, 1 case: the frozen list takes a new file on the chair's word only.
- tests/domain/townEdit/setQuarrel.test.js, 1 case, "a goal aimed at the other side follows the conflict": red at f829cd2ad8 without this lane's changes; on RUN 12's list.
