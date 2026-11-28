# K4 MEASURE: A RENAME LIFTS THE DM's HIDE (the chair's ruling K4, the ruling reader's A5)

RENAME-BUILD, 2026-11-28. Measured on 71620fe4d + K2-3 (the veil is untouched by both). Every count is a script's (CONFIRMED) unless marked PLAUSIBLE.

**The harness** (`tools/k4m-harness.jsx`, `tools/analyze-k4m.mjs`; `results/K4-measure.json`). All 900 births of C and all 900 of V, every size, births only. For each card kind of the share veil (`galleryVeil.js :: CARD_KINDS`), it takes every card id on the share payload (`galleryPayloadFor`) before and after each rename path, each by its own writer:
- **F:** the governing power (`applyFactionRenameToSettlement`, the writer of `renameFactionImpl`, the DM's action);
- **P:** the first person (`applyNpcRenameToSettlement`, the writer of `renameNpcImpl`);
- **H:** the first house (`applyInstitutionRenameToSettlement`, with no product caller);
- **T:** the town (`renameTownInRecord`, the writer of `renameSettlementImpl`).

And the DM's hide of the renamed card's description: `writeShareVeil(null, [{ address: 'field:<kind>:<id>:description', hidden: true }])`, made BEFORE the rename, read AFTER it on the served record (`toPublicSafe` plus `projectShareVeil`).

## The address kinds, and which a rename re-keys

| kind | its id (`CARD_KINDS[kind].idOf`) | born records carrying an own id | F (a power) | P (a person) | H (a house) | T (the town) |
|---|---|---|---|---|---|---|
| npc | `galleryMemberKey`: the own id, else `npc.<slug of the name>` | 27,391 of 27,391 / 26,218 of 26,218 | 0 | **0** | 0 | 0 |
| institution | `entityIdFor`: the own id, else the slug of the name | **0** of 34,407 / 0 of 33,099 | 0 | 0 | **900 of 900 towns** | 0 |
| faction | `factionIdFromName(name)` FIRST: always the name | **0** of 3,468 / 0 of 3,202 | **900 of 900 towns** | 0 | 0 | 0 |
| conflict | the own id, else the slug of `parties` plus `issue` (the parties are power names) | | **415 of 900 / 399 of 900 towns** (587 / 586 ids) | 0 | 0 | 0 |
| event, tension, relationship | the own id, else the slug of the name, title or ends | | 0 | 0 | 0 | 0 |
| tab, block, class (groupings, switches) | fixed vocabulary | | 0 | 0 | 0 | 0 |

## The DM's hide, made before the rename, after it (C | V)

| path | tested | hidden before | **LIFTED after** | by size |
|---|---|---|---|---|
| F, a power's rename (the product's action) | 900 / 900 | 900 / 900 | **900 / 861** | C: 150 of each size; V: thorp, hamlet and village 150 each, town 132, city 136, metropolis 143 |
| H, a house's rename (no product action) | 900 / 900 | 900 / 900 | **900 / 900** | every size |
| P, a person's rename | the person's id is its own, so no address moves | | 0 | |
| T, the town's rename | no address keys on the town's name | | 0 | |

- The 39 V towns not lifted: the served copy shows no governing description after the rename for another reason (PLAUSIBLE: the default veil or a hidden power). Not chased.
- **A conflict's hide** (its addresses are keyed on the power names in `parties`) moves on 415 and 399 towns, by the same arithmetic. It was not separately rendered.

## Where the overrides live, and how they are written (CONFIRMED by reading; the paths are the app's own)

- **They are stored** in the save row's `settlements.gallery_member_overrides`: the reserved key `$veil` holds the deltas (`galleryVeil.js :: VEIL_OVERRIDE_KEY`, `writeShareVeil`), and a person's card hide is `revealDm: false` under its id. They are outside the record, so the record's walk could not see them.
- **They are written by the client** in two writes, which the curate screen makes together (`hooks/useGalleryShareControls.js :: persistShare`):
  - `lib/gallery.js :: updateGalleryMetadata(saveId, { memberOverrides })`, a plain `supabase.from('settlements').update(...)` of the owner's own row, through `galleryMetadataPatch`;
  - the store's `updateSavedSettlement(saveId, { gallery_member_overrides })`. Its patch keys admit it: `settlementSliceHelpers.js :: SAVED_SETTLEMENT_PATCH_KEYS`.
- **They are applied on the client**, on every public read (`lib/gallery.js :: sanitizeDossier`, `projectShareVeil(toPublicSafe(...), overrides)`). The server twin, `_gallery_apply_veil`, is a migration not landed ("CLIENT MIRROR", `gallery.js:858-864`). Migration 208 serves the overrides less their snapshot (`#- '{$veil,snapshot}'`). The person's `revealDm` is also spliced server-side (093), keyed by the person's id, which a rename never moves.
- **A snapshot share** freezes its public copy at `$veil.snapshot`, under the OLD names. A hide re-keyed to the new id alone would stop hiding there, so a cure must ADD the new address and KEEP the old one (fail-closed).

**The verdict for K4:** the cure needs only the app's own existing write path, the same two writes the curate screen makes. No SQL, server function or migration is needed. So, by the ruling: BUILD IT IN K4. The power's rename (F) carries every affected address (faction and conflict) to the new key, keeping the old.
- **Named, not built:** the house's rename (H, no product action); a partner save's overrides (a neighbour whose relationship names the power: not measured); the gallery's published copy, refreshed by the next save or export as today.

## K4 PROOF: THE CURE AT SCALE (point 124b; 439e9a91b red, dd57dfc54 the cure)

**The harnesses** (CONFIRMED; bundles built from the cured tree):
- `tools/k4p-harness.jsx`: the measure's harness, plus the cure's own leaf, `veilRename.js :: carryVeilAcrossRename`. This is the call `renameFactionImpl :: carryShareVeil` makes before its two writes.
  - Each birth's hide is read on the served record three times: before the rename; after it without the carry (today's fault); after it with the carry.
  - Results: `results/K4-proof.txt` (`tools/analyze-k4p.mjs`).
- `tools/k4c-harness.jsx`: the conflict arm.
  - A conflict's CARD hide is read as the card's DEPTH (its stakes, description and hooks; `galleryVeil.js :: resolveVeil`). The card itself stays, with its parties and issue on the identity floor. So this arm counts the conflicts whose depth shows.
  - It runs on a stride sample: every third row, 300 of each corpus, every size.
  - Results: `results/K4-proof-conflicts.txt`.
  - k4p's own conflict count read the cards, not their depth. That count is void, and is replaced by this arm.

| | C | V |
|---|---|---|
| births | 900, 0 errors | 900, 0 errors |
| **F, a power's rename:** the governing power's description, hidden before the rename | 900 | 900 |
| after the rename, WITHOUT the carry (today's fault): the hide lifted | 900 | 861 |
| **after the rename, WITH the carry: the hide lifted** | **0** | **0** |
| **conflicts naming the power** (stride sample): their card hidden before the rename; their depth shown before | 356 on 126 towns; 0 shown | 400 on 140 towns; 0 shown |
| after the rename, without the carry: the depth back on the shared page | 356, on 126 of 126 towns | 400, on 140 of 140 towns |
| **after the rename, with the carry: the depth back** | **0** | **0** |
| H, a house's rename (NO product action): the carry holds it too | lifted 900 without, 0 with | 900, 0 |

The store's own path is the unit test `tests/security/renameKeepsTheVeil.test.jsx`. It renders the shared Power tab and opens the governing row, through `renameFaction`. It also checks that both addresses are saved: the new one, and the old one for a snapshot.

**NAMED, not built** (as above): a partner save's overrides; the gallery's published copy, refreshed by the next save.

**A note on reading the conflict arm (by design, X-21e, `resolveVeil`; PLAUSIBLE by reading):** a `card:` hide of any kind but a house hides the card's depth. The card itself stays on the shared page with its identity floor (for a conflict, its parties and issue). So "still hides" is read as "the depth stays off".
