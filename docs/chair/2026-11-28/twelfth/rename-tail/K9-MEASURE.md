# K9 MEASURE: THE OBSERVED-SHAPE CORPUS's TWO BLIND SPOTS (RENAME-TAIL, 03:16 UTC on 2026-11-29). MEASURE ONLY; NOTHING RE-RECORDED, NOTHING COMMITTED TO A SCRIPT

## BLIND SPOT 1: PRODUCER 2 NEVER LIVES ITS RECORDS
`scripts/lib/observed-shape-corpus.mjs` producer 2's only update of its saves is `if (Array.isArray(out?.saves) && out.saves.length) curSaves = out.saves;`,
never true: after twelve months its sixteen records are the born ones (READER 124; reproduced in K2-12). SCRATCH TREE `../k9` = this
branch at 05e426274 + `tools/k9-lived-producer2.patch` (each month's `settlementUpdates` replace their saves' records: READER 124's one
difference, without the store module). Each instrument run ALONE on HEAD and on the scratch tree. CONFIRMED by execution.
| instrument (its register) | HEAD (05e426274..f185a64ea) | the LIVED corpus |
|---|---|---|
| corpus shapes (`tools/k9-shapes.mjs`) | 1,748 shapes | 1,621 shapes; on shared shapes 601 keys GAINED, 166 LOST; 155 new shapes (most keyed by ids: candidates, contests, pair keys), 282 gone |
| `tests/lint/observedShapeReaders.walker` (the OSR inventory) | red 3 (THIS BRANCH's two identities, the stop of 02:5x) | red 6: THE ERASURE GUARD: 72 frozen rows vanish from the detector (keys a lived world carries); the live inventory unequal to the frozen; the UI cohort's counts move (identities 129 -> 123); plus the scratch's own detector-digest red (an artefact of the patch) |
| `tests/lint/newsHeadlineContract.walker`, `newsVoiceContract.walker` | green 8 / 8 | red: "Wizard News introductions drifted: expected 424, got 466" |
| `tests/lint/proseFamilyContract.walker` (K-REG-2) | green 8 | red 6 of 8: scalarRows 38,587 -> 40,559; the four-family reconstruction, the 58-identity freeze, the timeline, pulse-history and regional-log families move (`results/k9-prose-family-reds.txt`) |
| `scripts/check-writer-reach.mjs` (K-REG-2) | exit 0 (judged 12,726) | exit 1 at its first refusal: dark register row "rivalTriumphBand on warTerminationReads" UNVERIFIABLE (clause S): a lived world no longer carries the key above MIN_ROWS |
| `observedShapeCorpus.graph`, `observedShapeMigration`, `flavorFields.census` | (not run alone on HEAD here) | green 8 / 26 / 7 |
READING: every register recorded through producer 2 would move on a lived corpus, and four instruments go red: the OSR inventory
(rows ERASED, i.e. findings that are false on a lived world), the news contracts (+42 introductions), the prose family (+1,972 scalar
rows) and writer-reach (one dark row about nothing). None is re-recorded here; the cure's place (124c or its own unit) is the chair's.

## BLIND SPOT 2: THE CORPUS's SAVE SHAPE IS NOT A SAVE ROW
By execution (`tools/k9-save-rows.test.js.txt`, `results/k9-save-rows.json`): the corpus's `save` shape carries 5 keys (208 rows):
`campaignState`, `id`, `name`, `phase`, `settlement`. A product save row, saved and listed locally by `lib/saves.js`, carries 15:
`accessState`, `aiData`, `campaignState`, `categoryToggles`, `config`, `goodsToggles`, `id`, `institutionToggles`, `name`,
`savedAt`, `seed`, `servicesToggles`, `settlement`, `tier`, `versionHistory`; admitted from the cloud
(`admitSupabaseSavedSettlementRows`), 29: those (less the four toggle bags) and `gallery_description`, `gallery_image_alt`,
`gallery_image_url`, `gallery_importable`, `gallery_member_overrides`, `gallery_share_dm`, `gallery_share_narrated`,
`gallery_tags`, `gallery_title`, `inactiveReason`, `inactiveSince`, `is_public`, `public_slug`, `reactivatedFreeAt`,
`retentionExpiresAt`, `timestamp`, `unlisted_slug`, `visibility`. The corpus's `phase` is on no product row. SO EVERY READ OF
THOSE 24 KEYS ON A SAVE is a finding the instrument cannot judge (`config on save` is the one this branch met).
