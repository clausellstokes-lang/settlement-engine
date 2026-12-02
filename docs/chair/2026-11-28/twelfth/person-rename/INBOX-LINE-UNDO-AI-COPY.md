# INBOX, FOR THE LINE: THE UNDO RESTORES THE RECORD AND NEVER THE AI COPY (K12-S15 item 4; READER 124d's F4)

> Filed by PERSON-RENAME 3 (point 124d) on 2026-12-01, by the fourteenth chair's ruling K12-S15 (20:16 UTC): **NOT BUILT in 124d**
> (the line's own, the same before this branch); named in `TIP-124d.md`'s limits (L17). For the line to order.

**What a DM meets.** On a narrated save, the DM renames a person, then undoes it from the dossier. The record goes back to the old
name, but the narrative lens (the AI copy, `aiData.aiSettlement`, which the narrated page, the DM Compass tab and the PDF's AI
appendix render) keeps the NEW name. A redo puts the two back in agreement. A new rename from the undone state leaves the copy
on the FIRST new name while the record holds the second.

**Where.** `src/store/settlementVersionHistoryActions.js :: revertToSnapshotAction` writes `settlement` only; `aiData` is no part
of `versionHistory`, so no snapshot holds the copy as it stood.

**Counted** (READER 124d's fourth seat, probe SH scenario S2, the real store, a sample of 12 towns and 36 people;
`results/r4/shields-*` on `lane/reader-124d-2026-11-30`): after a rename and the undo, the copy and the record disagree for
**36 of 36 people, 325 leaves** at 124d's tip; **36 of 36, 304 leaves** on the line 08bbea4e7. The redo: 0. A new rename from the
undone state: 325 again, the copy under the first new name.

**The cure's choices, for the line (not decided here):** (a) the snapshot holds the AI copy too, and the revert restores it; or
(b) the revert re-derives the copy by the same person's pass, renaming it from the name the copy holds to the name the record now
holds (`factionRename.js :: personAiCopyPass`, 124d's), which needs no snapshot of the copy. (a) also covers every other edit a
snapshot undoes; (b) only the renames.
