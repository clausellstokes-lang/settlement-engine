# FEED-CURE 11 — state (a measuring seat of the seventeenth chair; branch `lane/feed-cure-d-2026-12-08`)

Cut at `2b815846b4a6b3238e26e6743b33a672c2297e97` (`lane/feed-cure-2026-12-06`). Unit 7d (G3) of the feed lane: MEASURE
ONLY. No product file and no test changed; nothing built. Rule 13: the particulars and the steps go to the chair by
message; this file holds counts and file names. CONFIRMED = executed in this seat (2026-12-08, 19:05 to 19:50 UTC).
The harness ran in a scratch worktree outside the tree and is not pushed (it is the recipe); it is the chair's by message.

## FIRST (the chair's interrupt, 2026-12-08 ~19:55 UTC): THE TREE EACH TABLE WAS TAKEN ON
Every table below was taken on the FEED lane's tree, `2b815846b4a6b3238e26e6743b33a672c2297e97`, which does NOT hold
unit 6 (6a to 6e). The finding's tree is the FIGURES lane, `lane/figures-2026-12-05` at
`f1c9f785c964b97ca2f10faa0af5461b8297a508` (fetched; detached worktree `../figures`, outside this tree).
Byte-equality between this tree and that tip (`git diff --stat HEAD FETCH_HEAD -- <files>`):
- Table (1), the mint sites: STANDS. Empty diff on `src/domain/events/mutateEntities.js`, `src/domain/entities/npcs.js`,
  `src/generators/people/representatives.js`, `src/data/institutionalCatalog.js`,
  `src/domain/worldPulse/factionDensityKernel.js`, `src/lib/entities.js`, `src/domain/factionProfile.js`,
  `src/domain/factionRelationshipUpdate.js`, `src/domain/npcProfile.js`, `src/kernel/slugify.js`,
  `supabase/functions/generate-narrative/entityRefWrapper.ts`. (Its counts of born things with 0 hits rest on the run
  of table (5) and fall with it.)
- Table (2), the readers: NOT TAKEN on the figures tree (to be taken there in any case). Differing files include
  `src/components/new/tabs/InstitutionsTab.jsx`, `PowerTab.jsx`, `ServicesTab.jsx`, `power/PowerStrata.jsx`,
  `src/domain/display/galleryVeil.js`, `src/domain/display/publicSafe.js`, `src/lib/gallery.js`.
- Table (3), where the row is made: DOES NOT STAND. Differing: `src/lib/gallery.js`,
  `supabase/migrations/214_*.sql`, and migrations 215, 216, 217 exist here and not there.
- Table (5), by execution: DOES NOT STAND. It rests on `tests/security/servedRecordPglite.js` (differs), the
  migration chain and the client's door (differ).
- Table (4): not written; it waits on (2).
FEED-CURE 11 STOP (2): the seat's context line is reached; tables (2), (3), (5) are to be taken on the figures tree by
the next seat. Nothing built; no migration; no stored shape.

## THE MEASURE ON THE FEED TREE 2b815846b (CONFIRMED there; see above for what stands)

Corpus: 12 births of this seat's own making (six tiers, two criminal dials), each SERVED through the migration chain
under PGlite as anon (`tests/security/servedRecordPglite.js :: servedRoads`) on four roads (the gallery share at rest,
the campaign map member, the party link, the owner's opted-in full share), stamped and unstamped, and the page's record
cut by the client's door (`atRestOfRoad`); every players' tab (19) and the chronicle rendered with every fold open
(the veil-cure pages harness's renderer). "Printed" = the folded text of every rendered tab of that road.

(1) FAMILIES OF IDENTIFIER MINTED FROM A NAME, with the mint site:
| family | mint site | name source |
|---|---|---|
| power row `id` | `src/domain/events/mutateEntities.js :: addFaction` | typed |
| house row `id` | `src/domain/events/mutateEntities.js :: addInstitution` | typed |
| person card `id` (added, and a power's founder) | `src/domain/entities/npcs.js :: createNpc` (via `mutateEntities.js :: addNpc`, `:: foundingMemberFor`) | typed (the founder's default name holds the power's) |
| a house's representative card `id` (and every edge and cast slot that names it) | `src/generators/people/representatives.js :: cardIdFor` (a veiled house already takes the opaque form) | the house's roster name |
| a house's `catalogId` (house rows, defence rows) | the institutional catalog (`src/data/institutionalCatalog.js`) | the product's catalog name |
| density-emerged power `id` | `src/domain/worldPulse/factionDensityKernel.js` | a house name (not exercised by this corpus: no ticks run) |
| ids recomputed from a name at read time | `factionIdFromName` (6 copies in `src`: `lib/entities.js`, `domain/factionProfile.js`, `domain/factionRelationshipUpdate.js`, `domain/npcProfile.js`, two in the bundles' sources) and `supabase/functions/generate-narrative/entityRefWrapper.ts` | the CURRENT name (so it reads back a printed name) |
Born person cards (`npc_<n>` / role forms) and born power rows (no stored `id`) hold no person's or power's own name:
0 hits over 359 born people and 47 born powers renamed. The town's own rename: 0 identifier hits on 12 of 12.

(2) READERS ON THE PLAYERS' ROADS (by file; joins and links measured by grep, PLAUSIBLE where marked):
- links and anchors: `src/domain/dossier/entityLinks.js` (a person's and a house's anchor and link are built FROM the
  stored `id`; a power's from its current name, its stored `id` registered as an alias), the `EntityLink` callers
  `src/components/new/tabs/power/PowerStrata.jsx`, `src/components/dossier/EngineSections.jsx`,
  `src/components/new/tabs/InstitutionsTab.jsx`, `src/components/dossier/DossierSearchResults.jsx`,
  `src/domain/people/cardDoor.js`, `src/domain/voices/cardIds.js` (name-derived or positional).
- joins between rows: `src/components/new/npcComponents.jsx`, `src/components/new/tabs/RelationshipsTab.jsx` (edges to
  cards by id), `src/domain/dossier/realmEntityWeb.js`, `src/domain/crisis/crisisCast.js` (`holderId`),
  `src/domain/display/galleryVeil.js` (`idOf`, `ownIdOr`), `src/domain/display/veilRename.js`,
  `src/components/new/tabs/PowerTab.jsx`; PLAUSIBLE: `generalDeskRead.js`, `HousesBlock.jsx`, `WatchPanel.jsx`,
  `RumorsTab.jsx`, `WarTab.jsx`.
- joins into the product catalog by `catalogId`: `src/domain/display/institutionProfile.js`, `institutionDescShown.js`,
  `chainHouses.js`, `crisisStoppedRow.js`, `validationOnPage.js`, `veilWithheld.js`, `galleryVeil.js`,
  `src/domain/dossier/faithReading.js`.
- keys of maps: the economic state's house-keyed maps (served), `entityLinks.js` (`byId`), the owner's share veil
  (`gallery_member_overrides`, keyed by card id; its deltas carry card addresses).
- The power's member list (`memberNpcIds`) has no page reader (engine readers only).

(3) WHERE THE PLAYERS' ROW IS MADE: WHEN SERVED, by the server (`get_gallery_dossier`, `get_gallery_map`,
`get_unlisted_dossier`; latest definitions in `supabase/migrations/216_event_log_public_mask.sql` and
`204_bare_user_edit_ledgers_public.sql`) from the STORED owner's record, then cut again by the client's door
(`src/lib/gallery.js :: atRestDossier`). Two stored copies are made AT SHARE TIME and served after the server's pass:
the snapshot share's frozen copy (`gallery_member_overrides.$veil.snapshot`, the default mode) and the share veil's keys
and deltas. So stored rows on the hosted database hold these identifiers today, and would still hold them after any
cure in the code; a cure in the client changes the page, not the bytes served. That part is the owner's alone: no
stored shape touched, no migration written or proposed here.

(4) THE CHAIR'S FIRST THOUGHT, TESTED AGAINST (2): sent by message (where it holds, where it fails, the smallest cure).

(5) BY EXECUTION (the red-first figures; after the renames, an identifier counted only where the old name in every
form is printed nowhere on that road's 20 rendered pages):
| scope | road | served: identifier strings / rows / records | page record: strings / rows / records | page DOM anchors |
|---|---|---|---|---|
| the four typed families | gallery at rest | 84 / 48 / 12 of 12 | 48 / 48 / 12 of 12 | 48 |
| the four typed families | map member | 84 / 48 / 12 of 12 | 48 / 48 / 12 of 12 | 48 |
| the four typed families | party link | 84 / 48 / 12 of 12 | 48 / 48 / 12 of 12 | 48 |
| the four typed families | full share | 84 / 48 / 12 of 12 | 48 / 48 / 12 of 12 | 48 |
| every power, person, house and the town | at rest, member, link (each) | 1,657 / 450 things of 910 renamed / 12 of 12 | 1,596 / 431 | not run |
| every power, person, house and the town | full share | 2,391 / 476 / 12 of 12 | 2,302 / 476 | not run |
Stamped equals unstamped on every row. The bulk of the wider scope is the catalog family and the representative cards
with their edges (by path: `institutions[].catalogId` 366, `npcs[].id` 273, `relationships[].from`/`.id`/`.to`
252/252/167, cast slots 32, defence `catalogId` 35, house-keyed map keys 16); a few are resource and chain keys that
merely equal a house's name (7). The no-rename control was not run by this seat.

