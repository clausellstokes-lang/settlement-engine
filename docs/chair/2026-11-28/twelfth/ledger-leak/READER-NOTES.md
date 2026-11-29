# READER LEDGER-LEAK: notes (the independent reader, session_01ACmDYXyBeb9ahJNQgGvAiS)

Tree judged: origin/master db832c892 against the builder's patch (sha256 6690b14e36305564823136ae9dc4bacdcf0173894508ccfcc236812f795f4e71,
82,546 bytes, 1,538 lines, 18 files +1226/-25), received by message in three parts and one erratum, decoded mechanically from this
session's own transcript (the transport's 4-space indent and its three XML entities undone; the erratum applied as the builder wrote it),
sha256 EQUAL; `git apply --check` exit 0; applied in a scratch worktree of master. Nothing of what is judged was changed.

## 00:59 UTC on 2026-11-29: H1, the client channels (72 towns, my own births)
- BIRTHS: master's own generator, master's own config sweep (`scripts/deep-profile-generations.mjs :: configForIndex`), indices 3+37k
  (k 0..71; all six tiers, 12 each), seeds `rd-<i>`; births sha equal on both trees (e7a9df2a1995b561).
- PLANT: every (kind, entity, path) of `EDITABLE_FIELDS` at the store's own resolver (`settlementSliceHelpers.js :: _resolveEntity`),
  the generated words marked first IN PLACE on the born object, typed over through `applyUserEdit`: 10,077 plants, 6,859 with generated
  words. THREE ROUTES: `shared` (the born object edited in place: its by-reference copies are edited with it); `immer` (the store's
  route: `settlementSlice.js :: applyUserEditAction` edits an Immer draft); `saved` (saved, reopened, then edited). `immer` and
  `saved` give the same bytes (owner sha 1d49364104a6).
- Scripts: scratch `work/lib.mjs`, `work/h1-channels.mjs`; outputs `out/h1-master.json`, `out/h1-cure.json`.

| channel (route immer = saved) | entries | master: originalValue / editedAt / value | cure: the same three | master: originals readable (in a ledger + elsewhere) | cure |
|---|---|---|---|---|---|
| `toPublicSafe` | 6,537 | 3,492 / 6,537 / 6,537 | 0 / 0 / 0 (6,537 bare) | 3,492 + 3,493 | 0 + **3,493** |
| `galleryPayloadFor` into `$veil.snapshot` | 6,537 | the same | 0 / 0 / 0 | 3,492 + 3,493 | 0 + **3,493** |
| the party link (unmarked) | 6,537 | the same | 0 / 0 / 0 | 3,492 + 3,493 | 0 + **3,493** |
| a fresh share, default veil | 6,293 → 6,274 | 3,370 / 6,293 / 6,293 | 0 / 0 / 0 | 3,370 + 3,304 | 0 + **3,304** |
| every person revealed per member | 9,069 | 5,952 / 9,069 / 9,069 | **2,460 / 2,532 / 2,532** | 7,963 + 3,493 | **4,471 + 3,493** |
| owner; `full: true`; `galleryPayloadFor(shareDm)` | 10,077 | whole | whole | sha EQUAL master = cure (1d49364104a6; e057abe902e4) | |

**WHERE THE 3,493 ARE (not a ledger: a COPY the edit never reached):** `defenseProfile.institutions.<walls|garrison|magicDef|charter|watch|
mercenary|militia>[].desc` 246 (the house again, filed by the defence profile); `factions[].members[].role` 627 and
`.personality.<dominant|flaw|modifier|speech|tell>` 2,620 (the person again, on the faction roster). At birth these are the SAME objects
as `institutions[]` and `npcs[]`; the store's Immer draft (and any save) parts them, so the edit lands on one home and the other keeps
the generated words as its own field. Route `shared`: 21 (personality only). Example: rd-114 (thorp Saraibaliq), house Palisade:
`institutions[].desc` = the DM's words; `defenseProfile.institutions.walls[0].desc` = "Pointed stakes driven in a rough circle. …",
master and cure alike.

## 01:20 UTC on 2026-11-29: the builder's tests, the type gates, what moved, the hidden-text walk
- THE BUILDER's RED FIRST (CONFIRMED): its two test files run unchanged on a clean master worktree: `ledgerLeak.test.js` 7 red of 11 (the
  seven titles it names), `ledgerLeakSql.pglite.test.js` red at its net-current pin, 5 arms skipped. On the cure: 18 of 18 green (9 s).
- TYPE GATES on the patched tree (CONFIRMED): `npm run typecheck:ratchet` exit 0 (167 errors, ceiling 167); `npm run
  typecheck:domain:strict` exit 0 (1113, ceiling 1113).
- WHAT MOVED, master against cure, path by path (scratch `work/h2-veil.mjs`, both trees in one process, 72 towns, two routes):
  the owner's record NOTHING; `toPublicSafe(…, {full: true})` NOTHING; `toPublicSafe`, the snapshot, the per-member reveal: ONLY
  `_userEdits.<path>.{value, originalValue, editedAt}` removed (no field, no other key); a fresh share under the default veil: the same,
  and 19 `powerStructure.factions[]._userEdits` gone whole (the criminal powers' description is hidden by default: the entry leaves with
  it); `projectShareVeil` over the owner's `full: true` share: 633 `npcs[]._userEdits.<path>` entries and the same 19 ledgers removed
  (a secret hidden by the default class switch no longer leaves its typed words and its original in the person's ledger), nothing else.
- THE HIDDEN-TEXT WALK (scratch `work/h2-veil.mjs`, `work/h2b-veil-classified.mjs`): every address `curateModelFor` offers (14,384 over 72
  towns: groupings, class switches, whole-card eyes, field eyes), each closed alone against the same address open, and all at once;
  the hidden text = every string leaf (8 characters or more) the closing removes; searched in every string leaf of the served copy
  (equal, or within). OCCURRENCES LEFT IN A LEDGER: master 8,919; cure 0. Ledger entries naming a removed field: master 3,389; cure 0.
  `_authored: true` on a card with no ledger left: master 0; cure 505 (resting + all-closed copies together; 19 at rest).
  What still matches on the cure, classified by the card each occurrence sits in: another record's own text or an identity fact
  (a house's name on its service rows and in the economy's chains; catalogue tags equal to a category; templated appearance phrases
  shared by people, 425 prose; 14 lasting effects an event and a current tension both state; 20 conflict stakes two conflicts share).
  NOT a copy of the same card anywhere (the 176 "same card" hits are a tag equal to the card's own `priorityCategory`).
- **E. A HOUSE HIDDEN WHOLE BY THE DEFAULT VEIL IS STILL NAMED**: 122 houses hidden whole at rest, 46 named in
  `economicState.activeChains[].processingInstitutions[]` (51) or `.label` (6): rd-299 "Thieves' guild (powerful)", rd-225 "Street gang",
  "Front businesses" (rd-77, rd-225, rd-262). Master 46 of 122; cure 46 of 122. The builder's totality test cannot see it: it tokenizes
  no floor key, only whole leaves of 12 characters or more, and only what an address removes BEYOND the resting veil.

## 01:25 UTC on 2026-11-29: THE SQL (scratch `work/sqlkit.mjs`, `work/h3-sql.mjs`; out `out/h3.json`)
- THE MIGRATION AS A MIGRATION: master's WHOLE chain 001..203 applied under PGlite statement by statement (203 files, 2,870
  statements; 22 fail for the environment alone: `pgcrypto`, `pg_cron`, `storage.foldername`; none in the gallery chain), so the
  REAL tables, triggers and net-current functions stand; then `204_bare_user_edit_ledgers_public.sql` AS A FILE: applied whole, no error.
- THE CATALOGUE before and after (pg_proc, by execution): `get_gallery_dossier(text)`: body changed; `search_path` `public` →
  `public, pg_temp`; SECURITY DEFINER, owner, volatility, result type and grants (anon, authenticated) THE SAME.
  `_gallery_sanitize_public_json(jsonb, text[])`: body only. NEW: `_gallery_bare_user_edits(jsonb)`,
  `_gallery_public_member_overrides(jsonb, boolean)`: immutable, not definer, `search_path = public, pg_temp`, executable by
  the owner alone (anon, authenticated, service_role: false). `import_gallery_dossier`, `get_unlisted_dossier`, `get_gallery_map`,
  `_gallery_apply_member_overrides`, `_gallery_dm_full_json`: untouched.
- THE RPCs AS anon (24 towns, the product-route plant; `set role anon`), master (203) → master + 204:

| answer | entries | 203: originalValue / editedAt / value | + 204 | originals readable in a ledger, 203 → 204 | elsewhere (the stale copies), both |
|---|---|---|---|---|---|
| `get_gallery_dossier.data` (live share) | 2,269 | 1,207 / 2,269 / 2,269 | 0 / 0 / 0 | 1,207 → 0 | 1,146 |
| `get_gallery_dossier.gallery_member_overrides` (a snapshot share stored by master's client) | 2,269 | 1,207 / 2,269 / 2,269 | 0 / 0 / 0 | 1,207 → 0 | 1,146 |
| the same, the row the owner's DM share (`gallery_share_dm`) | 3,413 | whole | whole (byte-equal, both columns) | 2,985 → 2,985 | 1,546 |
| **the same, a snapshot frozen with the DM switch ON, the switch since OFF** | 3,413 | 2,339 / 3,413 / 3,413 | 0 / 0 / 0, **and 402 `secret` keys before and after** | 2,985 → 0 | 1,546 |
| `get_gallery_dossier.data`, every person revealed per member | 3,077 | 2,009 / 3,077 / 3,077 | **802 / 808 / 808** | 2,665 → **1,458** | 1,146 |
| `import_gallery_dossier.data` (a premium reader) | 2,269 | 1,207 / 2,269 / 2,269 | 0 / 0 / 0 | 1,207 → 0 | 1,146 |
| `get_unlisted_dossier.dossier` (the party link) | 2,269 | the same | 0 / 0 / 0 | 1,207 → 0 | 1,146 |
| `get_gallery_map.members[].settlement` (a shared campaign's 24 members) | 2,269 | the same | 0 / 0 / 0 | 1,207 → 0 | 1,146 |
| the narrated share (`ai_data.aiSettlement` as the base) | 2,269 | the same | 0 / 0 / 0 | 1,207 → 0 | 1,146 |

  Every OTHER column of `get_gallery_dossier` (all but `data`, `gallery_member_overrides` and the two times): the same on all seven row kinds.
- THE DIFFERENTIAL: `_gallery_sanitize_public_json` (204) against the cure's `toPublicSafe`, the WHOLE document, canonical JSON:
  144 of 144 records equal (72 towns × two routes); master's 189 against master's `toPublicSafe`: 144 of 144.
  `_gallery_bare_user_edits(a snapshot master's client stored)` = the snapshot the cure's client now stores: 72 of 72.
- ODD SHAPES (11): SQL = client on 10; a ledger whose path key is the EMPTY STRING: SQL keeps `{"": {}}`, the client drops it (bare
  either way: no word leaks). A ledger under another key (`_useredits`, `userEdits`) passes whole on all three: the cure is by the
  exact key (the product writes no other).
- THE BACKFILL (192 planted rows): the count query 48; first run rewrites 48 rows (the 24 snapshot shares and the 24 frozen-DM
  snapshots; the DM share untouched); every other column the same EXCEPT `updated_at`, MOVED on all 48 by the table's own
  `set_updated_at_settlements` trigger (the gallery's "recently updated" order and each tile's date move with it); second run:
  0 rows; count 0. A banned account's row, a moderation-banned row and an inactive row do not stop it (run as the owner role).

## 01:29 UTC on 2026-11-29: the real store, the mutants, the readers, the import, the line's chain
- **A, WITH THE REAL STORE** (scratch `work/storeEdit.test.js`, vitest, master's own `useStore` with its Immer middleware;
  `useStore.getState().applyUserEditAction('institution', i, 'desc', …)` on six births, every house that also sits in a defence
  bucket): 21 defence rows; the house edited 21; THE COPY STILL THE GENERATED WORDS 21; served by `toPublicSafe` 21; frozen by
  `galleryPayloadFor` 21. (Hamlet Ravenaker, "Palisade or earthworks": the copy says "Basic wooden palisade or earthwork berm. Slows
  raids and creature incursions."; town Xochioatl "Town watch": "Watchmen serving part-time. Night patrols and gate duty.")
  The copy is PRINTED: `DefenseTab.jsx :: ForceCard` draws `{i.desc}` from `defenseProfile.institutions.*`; the PDF's view model
  holds the original at `defense.armedForces.<fortifications|standing|…>[].desc` (24 towns, the served record: 22 + 24 + …).
- THE MUTANTS (scratch `work/mutants.mjs`; 32, each alone in a COPY of the cured tree, the builder's two files run on each):
  KILLED 24. SURVIVE 8:
  M03 `publicSafe.js :: bareUserEdits` keeps an entry though its field is not served (the test that names the rule, "a stripped key
  leaves no trace", passes because the deep denylist strips the ledger's own key `secretNote`, not because of the rule; the SQL
  twin of the same mutant IS killed); M04 an emptied ledger left as `{}`; M06 a ledger that is not an object passed through;
  M14 `galleryVeil.js :: applyVeil` leaves a house hidden whole in the defence buckets (no birth of mine or of the builder puts
  a hidden-whole house in a bucket: 0 of 122); S10 the new helper left executable by PUBLIC; S11 `get_gallery_dossier`
  re-stated WITHOUT `security definer` (the patch's tests pin its text and never CALL it; called as anon under the real chain it
  works, see the SQL block); and two equivalents: M18 (`editedValueOf` always the field: equal while the field mirrors the
  record) and S12 (the grant to anon dropped: a `create or replace` keeps 147's grant).
- THE TWO READERS (scratch `work/h5-readers-import.mjs`, 72 towns): `powerSupport.js :: houseBacksOf`: the owner's record, master
  against cure: moved 0 of 72; a served record, each tree's own projection through its own reader: moved 0 of 72 (2,619 houses the
  DM spoke for). `crisisCast.js :: effectiveCastOf`: moved 0 and 0 (39 crises, 39 read as edited). The control: master's reader
  on the cure's served record moves in 72 of 72 towns (backs) and 38 (cast): the fallback is needed, and holds.
- THE PDF's CHAPTERS read one view model (`src/pdf/lib/viewModel.js :: buildViewModel`): the owner's record: equal 72 of 72; a
  served record: the only paths that differ are under `_userEdits` (24 towns: 29 paths, none outside a ledger).
- **THE IMPORT** (`galleryImportSettlement.js`: the served record becomes the importer's OWN; `importScrub.js ::
  scrubImportedEditState` drops `dmLayer` and `decrees` only): master: `getOriginalValue` hands the importer the original on 3,492
  entries and `revertUserEdit` restores it (the Revert chip of `EditableText.jsx`: the original ON A PAGE). Cure: 6,537 bare
  entries ride in; `revertUserEdit` writes `undefined` into the field on 6,537 of 6,537.
- **THE NUMBER** (scratch `work/h4-line.mjs`; the line `lane/join-2026-11-14` @ d41511438, its 204 to 211 as they stand):
  master's chain, then the cure's 204: the sanitizer bare (12 towns: 1,067 entries, 0 originals). Then the line's own files, all
  statements applied: at the line's `205_drop_retired_faction_public_keys.sql` THE LEDGERS ARE WHOLE AGAIN (570 originalValue,
  1,067 editedAt, 1,067 value) and stay so through 211 (205, 206, 207 and 210 each re-state `_gallery_sanitize_public_json`
  without the block). `get_gallery_dossier` is not re-stated on the line: the snapshot stays bare. Two files numbered 204 after a
  merge forward: `204_bare_user_edit_ledgers_public.sql`, `204_engine_generation_report.sql`.

## 01:38 UTC on 2026-11-29: THE PAGES, and three more questions of the SQL
- THE PAGES (scratch `work/pagesWalk.test.jsx`, vitest + jsdom, copied into a COPY of each tree; the real `OutputContainer` and
  `PublicDossierView`, every group, every sub-tab, every in-place disclosure opened, as master's own
  `tests/components/dossierPhoneFloorAllViews.test.jsx` walks them; every text node and every title / aria-label kept): 6 towns
  (one per tier, the store-route plant: rd-114, 151, 188, 3, 40, 77), 6 pages each, 724 views, about 46,000 lines. master walked
  twice (the instrument against itself: 0 lines differ), the cure once.

| page | views | lines that differ, master against cure | lines that PRINT an original: master / cure |
|---|---|---|---|
| the owner's tabs (DM view) | 136 | 0 (*) | 21 / 21 |
| the gallery page, a fresh share (live, default veil) | 117 | 0 | 21 / 21 |
| the gallery page, a snapshot share | 117 | 0 | 21 / 21 |
| the party link (unmarked) | 117 | 0 | 21 / 21 |
| the gallery page, the owner's DM share (`full: true`) | 120 | 0 | 21 / 21 |
| the gallery page, every description eye closed | 117 | 21, all Systems/Defense, on master only | 21 / 0 |

  (*) five lines of one lazily loaded block of Systems/Power in rd-114 ("Assign a patron god to awaken the settlement's religion
  layer." …) were on master and not the cure in my first run and on the cure and not master in the second: the walk's own timing
  (it appears on BOTH trees), not a move.
  EVERY printed original is under Systems/Defense: `DefenseTab.jsx :: ForceCard` draws `{i.desc}` from
  `defenseProfile.institutions.*`, the copy the edit never reached (finding A). The last row is the cure's one claimed move on a
  reader's page (a closed description eye now also takes the description off the house's defence card).
- NOT RENDERED: the PDF itself and the player World Book as painted pages (their view model was compared instead: equal outside
  `_userEdits`; the copies' originals sit in it at `defense.armedForces.*[].desc`); the Foundry journal; the phone layout.
- THE SERVER HAS NO VEIL ON master (scratch `work/h3c-sql-more.mjs`, 12 towns, master's chain + 204): a share with every description
  eye closed: 921 hidden typed descriptions; STILL IN `get_gallery_dossier.data` 921; in the stored snapshot it returns 921; in what
  the cure's client projects for the page 0. (`gallery.js :: sanitizeDossier` says so itself: "CLIENT MIRROR"; the server veil is
  the line's 206 to 208.) So "a hidden field's text is nowhere" is true of the PAGE's record, not of the RPC's answer, on production.
- LL-6's SHAPE, TRIED AS A SCRATCH QUERY ONLY (nothing of the judged tree changed): the stored snapshot through the row's own
  projection, `_gallery_apply_member_overrides(_gallery_sanitize_public_json(snapshot), _gallery_dm_full_json(snapshot), overrides,
  false, importable, false)`: on a public snapshot equal to the helper's answer 12 of 12; on a snapshot holding one person revealed
  per member the person is kept (12 of 12; its ledger whole: the per-member point again); on a frozen DM snapshot with the switch
  off: `secret` keys 280 by the helper, 12 by this projection (the 12 of the one person revealed per member).
- THE COST of 204 under PGlite (12 towns): the sanitizer 1,143 ms (189) against 930 ms (204); `get_gallery_dossier` on a snapshot
  share 5,073 ms against 5,219 ms: no cost worth a line.

## 01:44 UTC on 2026-11-29: PATCH 2 (the cure at the chair's rulings of 00:44 and 00:57), received and judged so far
- RECEIVED as an incremental on patch 1 (two parts, no erratum): sha256 ce9e35bf09600fdb48f9b7672230d56799ce9d905a67cd50a148620079308cbf,
  42,363 bytes: EQUAL. Applied on master + patch 1 in a second scratch worktree (`git apply --check` 0); the whole regenerated by
  the builder's own recipe: sha256 47e6cb97bb5b224fffd7788554897f28520a81fb840ed88b3e35c9be8b33be14, 108,589 bytes: EQUAL.
- ITS TESTS: 42 of 42 green on its tree (`ledgerLeak.test.js`, `ledgerLeakSql.pglite.test.js`, `gallerySanitizer.pglite.test.js`); the
  same three files on the PATCH 1 tree: 7 red, exactly its seven new arms (the reveal client and SQL, `_authored` ×3, the revert,
  the import): each new rule is red first against patch 1.
- THE CLIENT CHANNELS on patch 2 (72 towns, `out/h1-cure2.json`): the per-member reveal (every person revealed): 9,069 entries, ALL
  bare, 0 / 0 / 0, 0 originals in a ledger (patch 1: 2,532 whole, 4,471 originals). `_authored` on a card with no ledger left, the
  default veil at rest: 0 (patch 1: 19). The owner's record, `full: true`, `galleryPayloadFor(shareDm)`: sha equal to master.
  `toPublicSafe`, the snapshot, the party link: byte-equal to patch 1. The stale copies: 3,493, unchanged (LL-5 is not in patch 2).
- **STOPPER 3 (patch 2 only): THE OWNER's OWN REVERT** (scratch `work/h6-revert-owner.mjs`): `userEdits.js :: revertUserEdit` now
  restores only when the record HAS an `originalValue` key; a saved record is JSON, so an edit of a field with no generated value
  is stored `{ value, editedAt }`. Every entry of the owner's saved record reverted on master and on patch 2 (72 towns, 10,077
  entries): the field differs after Revert on 3,147 (master: gone; patch 2: the DM's typed words stay): `institution:backs` 2,619,
  `historicalEvent:summary` 387, `crisis:castRoles` 39, `settlement:prominentRelationship.phrasing` 30, `npc:goal.short` 24,
  `npc:secret.what` 24, `npc:personality` 24. In memory before any save the two agree. Sent to the chair at 01:43 UTC (my message
  said 01:44: a minute ahead of the clock; and my message of 01:37 wrote one citation wrongly: the symbol is
  `settlementPendingEdits.js :: QUEUE_WIRED_PROSE_PATHS`).
- PATCH 2's SQL (`out/h3-cure2.json`; master's chain, then patch 2's 204 as a file: no error; 24 towns by RPC as anon, 144 records
  by function): every person revealed per member: `get_gallery_dossier.data` 3,077 entries, ALL bare, 0 originals in a ledger
  (patch 1: 808 whole, 1,458 originals); every other answer as on patch 1 (bare); the DM share byte-equal; the sanitizer = patch
  2's `toPublicSafe`, whole document, 144 of 144; the catalogue: `_gallery_apply_member_overrides` body only (still executable by
  PUBLIC, as on master; the helper it now calls is not: a direct anon call of its reveal branch would be refused, the definer
  RPCs are not); `get_gallery_dossier` search_path as on patch 1. The frozen DM snapshot: 402 `secret` keys still (LL-6 not built).

## 02:03 UTC on 2026-11-29: PATCH 2, the rest: mutants, the import, what moved, the pages, the gates
- THE MUTANTS OF PATCH 2's NEW RULES (scratch `work/mutants2.mjs`; 17, each alone in a copy of the patch 2 tree; the builder's
  three files, and master's `tests/domain/userEdits*.test.js` for the revert pair): KILLED 15. SURVIVE 2: P2-M11
  `userEdits.js :: fillBareEditRecords` overwriting records that are ALREADY whole (no test holds "records already whole are left
  as they are": the owner's DM share imported, whose ledgers travel whole, would lose its originals to the field); P2-S5 the
  revokes from anon and authenticated dropped (no test reads a grant).
- THE IMPORT ON PATCH 2 (scratch `work/h7-import-p2.mjs`, the tree's own `normalizeSettlement` then `scrubImportedEditState`, 72
  towns): 6,537 entries, each `{ value, originalValue }` = its field (6,537 of 6,537); Revert keeps the field 6,537 of 6,537; no
  original anywhere in a ledger; `_authored` kept on 3,531 cards; `houseBacksOf` and `effectiveCastOf` on the copy answer as on
  the page: moved 0 and 0; a record nobody edited comes back the very object: 72 of 72. The owner's DM share imported: equal to
  master's import, 72 of 72 (8,918 originals travel, as ruled). Master's import of the default share: 3,492 originals in the
  importer's hands, Revert restores 3,492.
- WHAT MOVED, master against patch 2 (`out/h2-cure2.json`, 72 towns): the owner's record NOTHING; `full: true` NOTHING; the default
  channels and the per-member reveal: only under `_userEdits`; a fresh share and the DM share through the veil: also
  `powerStructure.factions[]._authored` removed 19 times (the criminal powers whose description the default veil hides: ruling
  (b)). The hidden-text walk on patch 2: in a ledger 0; entries naming a removed field 0; `_authored` with no ledger 0 (patch 1: 505).
- THE PAGES ON PATCH 2 (6 towns, 724 views): as on patch 1: 0 lines differ from master but the 21 Defense lines under a closed
  description eye; 21 originals printed on each of the five other pages, as on master.
- **THE GATES ON THE PATCH 2 TREE** (`work/gates-p2.sh`, each through `scripts/gate-tail.sh`): `npm run typecheck:ratchet` 0 (167 of
  167); `npm run typecheck:domain:strict` 0 (1113 of 1113); bare eslint on the 12 touched files 0; `npm run
  validate:migration-head` 0 (head 204, contiguous; "PENDING DEPLOY: prod applied head=203"); `npm run
  check:observed-shape-readers` 0 (2,045, the frozen inventory). THE 154 TEST FILES THAT NAME A TOUCHED MODULE (outside tests/lint):
  150 green, 1 skipped, **2 RED (3 tests) THAT ITS ACCOUNT DOES NOT NAME**: `tests/docs/architectureFreshness.test.js` ("states the
  real migration count"; "CURRENT_STATE.md states the real migration head and the real applied-head gap") and
  `tests/docs/docCounts.test.js` ("ARCHITECTURE.md states the real migration count"): each "expected 203 to be 204": the patch
  adds a migration and moves `docs/DEPLOY.md`, not `ARCHITECTURE.md` nor `docs/CURRENT_STATE.md`. Both files green on master (33 of
  33). `tests/lint` (198 files, each walker): 197 green, 1 red, the one it declares:
  `sovereigntyLightingContract.walker.test.js` "THE CENSUS IS AN ASSERTION" (the estate's file count 2942 against 2940: its two
  new test files; its refreeze wants a clean tree). On patch 1 the same lint result (197 of 198) and the same two type gates.
- NOT SAID BY ITS ACCOUNT, besides the two docs: `projectShareVeil` over the owner's MARKED DM share moves (the entries of fields
  the default veil hides leave: 652 entries on 72 towns, 633 of them a person's `secret.what`): right by rule 2, but its table
  says "DM share: moved 0", which is true of `galleryPayloadFor(shareDm)` only. `publicSafe.js :: bareUserEdits` says "Exported
  for galleryVeil.js", which does not import it.

## 02:23 UTC on 2026-11-29: PATCH 3 (LL-6 as first built), received and judged; STOPPER 4; the first push ran no hook
- RECEIVED as an incremental on patch 2 (two parts; the builder's erratum to part 1 applied mechanically: one line `---` for `-`):
  sha256 d7b3f7c0da9beb9d90ed7d73424c611c9d5b9c9c590433a46e76caec22ac1655, 37,581 bytes: EQUAL; the whole regenerated: sha256
  9f54eacb1c50948ba67eb646c29f4b44b5ed37d94649f667a641974cc00120a5, 131,110 bytes: EQUAL. Beyond patch 2 it changes
  `ShareToGallery.jsx`, `useGalleryShareControls.js`, `galleryVeil.js` (one new function), the migration, the backfill, one test
  file new and one moved, and its own account. `userEdits.js` is not touched: STOPPER 3 stands on patch 3.
- ITS TESTS: 48 of 48 on its tree (4 files); its 5 LL-6 arms red on the patch 2 tree.
- **STOPPER 4 (sent 02:06 UTC): `galleryVeil.js :: snapshotNeedsRefreeze` answers true whenever the switch is off**, so every "Save
  gallery details" with the switch off re-takes the frozen copy from the town of today. Executed through the screen (scratch
  `tests/reader/refreezeSideEffect.test.jsx` in a copy of the tree): a snapshot share that never revealed DM content, Manage
  gallery, Save gallery details, nothing else touched: the copy sent is today's town, `at` = now; master re-writes the copy as
  held. The alternative measured (scratch `work/h8-clamp.mjs`, 24 towns): the HELD copy clamped to its own public projection
  `galleryPayloadFor(heldSnapshot, { shareDm: false, memberOverrides })`: identity on a public copy 24 of 24; a DM-wide copy 402
  `secret` keys to 0 and equal to a fresh public freeze of the same record 24 of 24; one person revealed per member kept, equal 24
  of 24. THE CHAIR AMENDED LL-6 at 02:12 on it (the cure never re-takes a snapshot from the town; the clamp; the switch turned on
  as master does; red first; client and SQL proved equal on one fixture): PATCH 4 is to carry it.
- MORE ARMS THROUGH THE SCREEN (scratch `work/refreezeArms.test.jsx`, the patch 3 tree against master's screen): (A) a mount with NO
  town record (`saves.js` gives `settlement: null` for a row that is not active; `GalleryDetail.jsx` passes `ownedSave.settlement`),
  the switch off: patch 3 DROPS the frozen copy (mode snapshot, no snapshot, `at` = now: the page then renders the live row);
  master keeps it as held. (B) the switch turned ON: patch 3 re-freezes today's town DM-wide; master keeps the held public copy.
  (C) the switch on and unchanged: as held on both. (D) a DM-wide copy, the switch turned off: patch 3 re-freezes today's town,
  public; master keeps the DM-wide copy (the LL-6 fault). (E) a live share: no copy on both. With no saved tags the mount itself
  throws on a null town on master too (`ShareToGallery.jsx :: suggestedTagsFor`, a default parameter does not cover null): not
  the cure's.
- PATCH 3's SQL (`out/h3-cure3.json`: master's chain, 203 files, then its 204 as a file: no error; 24 towns as anon): against patch
  2 ONE column of one variant moves: a frozen DM snapshot with the switch off, `get_gallery_dossier.gallery_member_overrides`:
  3,413 entries and 402 `secret` keys to 2,269 entries, ALL bare, 0 `secret` keys, and its hash EQUAL to the answer for the public
  frozen copy of the same towns (24). Every other answer byte-equal to patch 2's. The sanitizer = patch 3's `toPublicSafe`, whole
  document, 144 of 144. Catalogue as on patch 2.
- THE SNAPSHOT READ ON SHAPES ITS TESTS DO NOT HOLD (scratch `work/h9-sql-p3.mjs`, 12 towns, 8 shapes, 96 rows, as anon): a public
  frozen copy; one with a person revealed per member; a DM-wide copy with the switch off; that with one person revealed; that
  with one person explicitly hidden: the answer EQUALS what patch 3's client freezes now with the same switch and overrides, 60 of
  60; `secret` keys only on the revealed person (12 and 12); all ledger entries bare; the read twice = the read once 96 of 96; the
  rest of the overrides (deltas, mode, `at`, the member entries) untouched 96 of 96. The owner's DM share (three shapes): byte-equal
  to the stored row 36 of 36. THE BACKFILL's OWN COUNTS: `snapshots_to_rewrite` 60, `public_dm_wide_snapshots` 36: exactly the rows
  it then rewrites (60; the 36 DM shares untouched); after it 0 and 0; a second run changes 0 rows; `secret` keys at rest in the
  DM-wide copies 840 to 12 (the revealed person's); `updated_at` moves on every rewritten row (now said in its header).
- COST of the read under PGlite (12 towns, `get_gallery_dossier` as anon on a snapshot share, total): 203: 7.6 s; patch 2: 8.3 s;
  patch 3: 9.0 s (the copy now goes through the whole sanitizer as well as the row): about a fifth more than master.
- A FREEZE IS THE PAGE's, NOT THE WIRE's (master and every patch): a snapshot share whose live row has moved on since the freeze:
  the later text is in `get_gallery_dossier.data` of the same answer 12 of 12 (in the frozen copy 0). With finding 5 (no server
  veil): what a reader's page does not show is still in the answer the server gives.
- LL-6 AT THE PAGE's MODEL (scratch `work/h10-ll6-page-model.mjs`, 72 towns): master's page built from a DM-wide copy under a switch
  now off IS its page from the public copy, 72 of 72 (72 of 72 with a person revealed); patch 3's differs from master's only under
  `_userEdits` and `_authored`, 72 of 72; `secret` keys in either page model 0. Its account's "the page moves 0 lines" holds.
- THE CLIENT CHANNELS ON PATCH 3 (`out/h1-cure3.json`, 72 towns, three routes): every channel byte-equal to patch 2's (22 of 22
  hashes on the two routes that run held); the owner's record, `full: true`, `galleryPayloadFor(shareDm)` equal to master's on all
  three routes; the stale copies 3,493 (LL-5 is not in patch 3).
- THE TABLE ITSELF: the policy "Public dossiers are world-readable" (008) is dropped by 020 and nothing re-creates it; the one
  select policy left is the owner's (by reading; under PGlite anon is refused the table outright, which is the scaffold's grants).
- NOT RUN ON PATCH 3: the gates and the mutants of its re-freeze rule (the rule is replaced in patch 4).
- MY OWN LAPSE: the first push of these notes (928e26495) ran NO hook: the husky shims existed only in my first worktree. Not
  `--no-verify`; the same effect. Told to the chair at 02:06; `npx husky` run in the push worktree; recorded by the chair.
