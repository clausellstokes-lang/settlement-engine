# SHARE — state (a builder seat of the sixteenth chair; branch `lane/share-2026-12-06`)

Cut from the server's lane `lane/server-veil-2026-12-06` at 1f0a10cdb2 (HEAD at the cut: `git rev-parse HEAD` =
1f0a10cdb298538860bcf5e7344784e199a2a644, checked 2026-12-06 12:37 UTC). CONFIRMED = executed in this seat; PLAUSIBLE
otherwise. Hours from `date -u`. The particulars that reached this seat by message go into no pushed file (rule 13).

The guarantee this lane serves: the living-world snapshot a map share stores and serves tells nothing the players'
pages of its member towns withhold, on the page or in the record as served.

## UNIT 1, MEASURE FIRST: DONE (CONFIRMED; section written 2026-12-06 13:14 UTC)

THE SEEDS (harnesses kept as `tools/gen.scratch.test.js.txt` and `tools/scan.scratch.test.js.txt`; drop the suffix,
copy into `tests/security/zz/` of a SCRATCH tree). 40 campaigns `share-camp-<i>`, four members each (save ids are
UUIDs), member tiers village to metropolis; the criminal dial 80 and the infiltrated stress on every member of odd i
and on member c of every campaign (c's seed searched until it hides a power, a house and a veiled person); each
member's hidden houses and powers hit by the product's events (`applyEvent`: damage and impair on each house;
impair, expose and kill-leader on each power; a riot, a plague, a raid); members carry a patron and a cult; 14 monthly
ticks of `advanceCampaignWorld` over a topology with war fronts, trade dependencies, routes, authority and
protection, war and racket or famine stressors; rules: half `realistic_regional` with faith on, half
`dramatic_campaign`. On the 40: every campaign has a member hiding a power, a house, a veiled person and a withheld
title (40 of 40 each); sieges in 34, trade wars in 17, dispositions in 20, a pantheon in 40, chronicle lines in 40,
arc lines in 37.

THE SNAPSHOT, made as the editor makes it (`mapShareSnapshot.js :: mapShareWorldSnapshot`, all five sections, then
`lib/gallery.js :: publishMapParams`; the realm-arc digest by `realmArcSummary.js :: buildRealmArcSummary` beside it,
as `MapShareEditor.jsx :: buildShareOpts` does), twice: the member view AS THE EDITOR HOLDS IT
(`MapShareEditorOverlay.jsx`: `{ name, tier, settlement }`, no id) and the same entries WITH the save id. Every
string, by section and key, matched for each member's hidden power names (`publicSafe.js :: hiddenPowerNamesOf`),
hidden house forms (name, display name, label; houses the players' record at rest does not hold), veiled people
(a card whose role or title the record at rest withholds) and their withheld titles (VEIL-CURE 2's rule), all IN ANY
LETTER CASE (`foldCase`), and every save id.

THE SNAPSHOT AS SERVED: the tree's PGlite chain (every file through 217), the owner and profile set up by
`tests/security/servedRecordPglite.js :: servedRoads` (reused for its `q`, `anon` and owner), one `saved_maps` row per
snapshot, read back AS ANON on the two read roads of a map share: `get_gallery_map` (`world.snapshot`,
`realmArcSummary`) and `get_unlisted_map` (`world_snapshot`, `realm_arc_summary`). These are the only functions of the
chain whose bodies read `gallery_world_snapshot` or `gallery_realm_arc_summary` besides the write path
(`publish_map`, the trigger `_saved_maps_world_snapshot_guard`, `_gallery_world_snapshot_is_safe`), found by a scan of
`pg_proc` on the booted chain. Both serve the stored value as stored: served = stored, 80 of 80 rows, both roads.

| section (strings, per shape) | hidden power | hidden house | veiled person | withheld title | save id in an id field | save id where a NAME belongs, editor's view (no id) | the same, with the id |
|---|---|---|---|---|---|---|---|
| worldClock (40) | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| pantheon (240) | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| warNetwork (2,186) | 0 | 0 | 0 | 0 | 857 (channels from/to, siege target and coalition, trade-war buyer and winner, disposition id) | 205 (siege targetName 45, coalitionNames 55, trade-war buyerName 26, winnerName 26, disposition name 53) | 0 |
| chronicle (14,996) | 0 | 0 | 96 (all printed on the member's players' page: the card at rest carries the name) | 0 | 1,881 (affectedSettlementIds) | 1,881 (affectedSettlementNames) | 0 |
| dashboard (231) | 0 | 0 | 0 | 0 | 0 | 71 (realmArcLines: "The War of <id>, where <id> lays siege.") | 0 |
| the stored realm-arc digest (37) | 0 | 0 | 0 | 0 | 0 | 37 (the same lines, joined) | 0 |
| AS SERVED, both roads | the same rows, string for string, for the four sections the server stores (below) | | | | | | |

- THE SERVER REFUSES THE CHRONICLE AT WRITE (CONFIRMED, a surprise for the chair): `_gallery_world_snapshot_is_safe`
  rejects any key matching `.*chronicle.*` at any depth, the snapshot's own top-level `chronicle` key included (a probe:
  `{schemaVersion:1, chronicle:[]}` is refused; the four other section keys pass). The trigger refused 80 of 80
  five-section snapshots ("World snapshot contains a forbidden private key and cannot be stored"); `publish_map` calls
  the same check before its update (read in its body). So on this chain a share with the chronicle section on is
  refused at publish and at save, and no stored row can hold a chronicle: the rows were stored and served with the
  four other sections. The regex entered with 089 (25dfd4210c, 2026-06-26), one day after 088 began storing snapshots.
- WHY 0 hidden names, by construction (pinned by a test in unit 2, not cured): worldClock is numbers and a season
  (`publicWorldClock`); pantheon is deity ids, deity names from the members' deity snapshots, a tier and counts
  (`publicPantheon`); warNetwork and the dashboard's arc lines are member settlement names, commodity labels, deity
  names and ids (`publicSieges`, `publicTradeWars`, `publicDispositions`, `publicChannels`, `publicRealmArcLines`;
  `realmArcSummary.js :: realmArcLines` reads the same kinds); simulationRules is an allowlist of five rule keys. No
  section reads a power, a house or a person. The chronicle's headlines pass the players' feed
  (`playersChronicleAtRest`): powers masked, hidden-house lines dropped; its 96 person hits name a person whose card
  the page prints (the names, not the withheld titles: 0 title hits, whole word or substring).
- THE SAVE ID: the editor's member view carries no id, so every name lookup (`worldSnapshotPublic.js :: buildNameById`,
  keyed by `item.id ?? item.settlement.id`; `realmArcSummary.js :: buildNameById`, keyed by `item.id` alone) misses and
  the name field falls back to the raw id. With the id on each entry: 0. This is unit 2's one cure.
- Ids in id fields (from, to, targetId, coalition, buyerId, winnerId, disposition id, affectedSettlementIds) are the
  snapshot's shape. The players' view prints one of them: `CampaignStatePanel.jsx` titles each channel chip
  "<type>: <from> to <to>" with the raw ids (PLAUSIBLE until unit 2's page proof; named, not this lane's look).

## UNIT 2, THE SNAPSHOT A SHARE MAKES: BUILT 3551266022 (CONFIRMED; section written 2026-12-06 13:49 UTC; an earlier copy
said 13:44, a label written without `date -u` in the same command, corrected here)
- THE CURE (the one cause unit 1 found): `MapShareEditorOverlay.jsx`'s member view, the list the editor makes the
  snapshot and the realm-arc digest from, now carries each member's save id (`{ id, name, tier, settlement }`). The
  snapshot maker (`mapShareSnapshot.js`) is unchanged: it cannot recover an id its caller dropped, and the member view
  is built in that one place. No new rule: the serializer's and the digest's own lookups now resolve.
- RED FIRST: `tests/security/mapShareSnapshotWithholds.test.jsx` mounts the overlay over the store, presses "Share to
  gallery" and reads the bag the editor hands `shareMap`, on three campaigns of its own seeds (four members, run forward
  as unit 1's). On the parent: red 2 of 3 (the editor's arm: 179 faults, every one a save id in a name field; the
  control); green 4 of 4 with the cure (a PLANTED arm added after the first red: a chronicle line naming each hidden
  power, in another letter case too, and each hidden house).
- PLANTS (restored byte for byte, sha256 checked): the id dropped from the member view: 2 red (the editor's arm, the
  control), and it is sweep plant #159 (perl anchor executed: one FAIL line with the expected title); the players' feed
  bypassed in `mapShareSnapshot.js`: the PLANTED arm red (the natural seeds' chronicle names no hidden thing even
  without the feed, which is why the arm was added). Manifest: a `mutation` entry with #159's label; `MUTATED_FILES`
  gains the overlay.
- THE OWNER'S FACES (executed, parent 1f0a10cdb2 against the cure, 52 campaigns: unit 1's 40 and 12 more born with no
  dial): the editor's markup before and after pressing publish, and the owner's export (`buildWorldExport`, dm), by
  hash: 52 of 52 identical each.
- THE PLAYERS' PAGES of a map share (the party road `CampaignPlayerView` over `adaptUnlistedCampaign`; the gallery road
  `CampaignWorldView` over a `get_gallery_map` payload; the snapshot as the client makes it, five sections): NONE of
  the 52 campaigns hides nothing (every member town of the 12 no-dial campaigns still veils a person), so no campaign
  could show the "identical where nothing hides" half; the cure moves the pages of all 52, by section: chronicle 52 (the
  affected towns' names only: headlines identical on 52 of 52, ids identical), warNetwork 52, dashboard 49, the digest
  49; worldClock 0, pantheon 0, the envelope 0. Raw save ids printed: the party road 2,553 -> 852, the gallery road
  1,369 -> 0.
- STOP ON ONE PART (the guarantee's "no section prints a save id where a name belongs"): the 852 left are the party
  road's channel chips, `CampaignStatePanel.jsx` titling each public channel "<type>: <from> to <to>" with the two raw
  save ids. The snapshot's `warNetwork.channels[]` carries ids only (`from`, `to`), by its shape. Not built (a page
  change and a stored-shape change are both outside "the one place the snapshot is made"). Choices for the chair:
  (a) the snapshot maker adds each channel's member names beside its ids and the panel prints them; (b) the panel
  prints the channel's type without the ids; (c) leave it, named.
- NAMED LIMIT: a name field whose id is no member of the list (a member dropped from the campaign, a non-canon save)
  still falls back to the id (the serializer's own `nameById.get(id) || id`); on the seeds: 0.

## UNIT 3, A STORED SHARE: STOPPED ON THE MEASUREMENT (CONFIRMED; 218 NOT WRITTEN)
- The read functions serve the snapshot as stored (unit 1: `get_gallery_map`, `get_unlisted_map`, 80 of 80 equal).
- BUT THE WRITE PATH REFUSES THE CHRONICLE: executed on the chain as an authenticated owner, `publish_map` with the
  editor's five sections: "World snapshot contains a forbidden private key and cannot be shared"; with the four other
  sections: published. The trigger refuses the same at save (unit 1). The editor's default is all five sections on
  (`MapShareEditor.jsx :: enabledSections`). So on a database with 089 no stored share holds a chronicle, and a DM's
  campaign share with the chronicle on is refused at publish and at save. A PRODUCT DEFECT FOR THE CHAIR, not built.
- The four sections a row can hold: 0 hidden names, made and served, on 40 campaigns (unit 1), by construction. So the
  guarantee "a stored snapshot not made by the release's client is served with no section that can name a hidden
  thing" holds today with no server change on every row a chain with 089 can hold. The only rows the server pass could
  act on were stored before 089 (088 began storing on 2026-06-25; 089's regex 2026-06-26). The owner can count them on
  the hosted database: `select count(*) from public.saved_maps where gallery_world_snapshot ? 'chronicle'`.
- Not built: the stamp, migration 218, the client twin, the DM's sentence. If built (the chair's (b) below): the stamp
  would be ONE NAMED FIELD, not schemaVersion 2: `publish_map` and the trigger refuse any schemaVersion but 1, and the
  serializer's constant also stamps the owner's export (a version rise there moves the owner's face).
- MEASURED BEFORE BUILDING: test files that hold a stored map-share snapshot: 14 name one; schemaVersion 1 literals in
  5 (galleryPublishMapContract 2, migrationRehearsal 1, galleryMapMemberCount.pglite 6, galleryWorldSnapshotScanner.pglite
  30, savedMapsSnapshotTrigger.pglite 7); none moves (nothing built); every page prints a stored snapshot as stored.
- CHOICES FOR THE CHAIR: (a) no server act: the measurement stands as the proof; (b) the chronicle toggle made to
  work: either the editor stops sending a section the server refuses (client only), or the server admits the
  snapshot's own top-level `chronicle` key (a migration); with the server's admission, unit 3's stamp and read pass
  become real and 218 is the place.

## UNIT 4, THE CENSUS LEARNS THE READERS IT MISSES: BUILT c4413eb955, RED BY FINDING (CONFIRMED; written 2026-12-06 14:02 UTC)
- MEASURE (a scratch harness, kept outside the tree): the readers executed on SHARE's own seeds: unit 1's 40 campaigns
  and 12 more with a spatial digest, `infoMode: 'unreliable'` and `settlementPoliticsEnabled` (81 politics blocs,
  1,041 rumor records), and 16 criminal-dial births with the product's events and their log kept. Matched as unit 2's
  test matches (hidden power any case; hidden house forms whole word; withheld titles whole word any case):
  | reader | how executed | strings or renders | withheld names |
  |---|---|---|---|
  | `realmArcSummary.js :: realmArcLines`, `:: buildRealmArcSummary` | 52 campaigns, members with and without the id | 232 | 0 |
  | `RumorsTab.jsx` (through `settlementRumors(`) | rendered, the player view and the public dossier, over the store's campaign | 416 renders | 0 |
  | `OutputContainer.jsx :: collectChronicle`, the public road (`publicChronicle`, no save entry) | the at-rest chronicle of each birth | 8 entries | 0 |
  | `OutputContainer.jsx`, the owner's player-view preview (a save entry, its log) | the same births | NOT PROVEN | a finding, sent by message (rule 13) |
  | `politicsRead.js :: settlementBlocs`, `:: realmPolitics` in `composers.js :: playerSafeBrief`, `:: factionBrief` (player) and the player slices that compose them (`stateSlicers.js :: selectSlices`) | 52 campaigns | NOT PROVEN | a finding, sent by message (rule 13) |
- BUILT (tests only): arm (f)'s SURFACE gains `components/OutputContainer`, `components/new/tabs/*` and
  `domain/display/realmArcSummary`; FEED gains `buildRealmArcSummary(`, `realmArcLines(`, `settlementBlocs(`,
  `realmPolitics(`. Rows 12 -> 17 (the count pin moved with them): the digest and its two callers (`MapShareEditor.jsx`,
  `ShareToGallery.jsx`) and the Rumors tab LISTED in READS_NONE, each with its structural predicate and its proof in a
  comment; `composers.js`'s row now also requires that no politics be read, which does not hold.
- RED FIRST (scratch tree at the parent): two planted readers (a tab calling `settlementRumors` with the realm feed; a
  gallery file calling `realmArcLines`): the parent's census 1 of 1 GREEN with both planted (unseen); the widened
  census names both; with them removed it is green (with the two findings excused, scratch only).
- RED BY FINDING, AT THE TIP: arm (f) reds on exactly two names: `src/domain/briefs/composers.js` (its row's predicate)
  and `src/components/OutputContainer.jsx` (unlisted). CONFIRMED: with those two excused in a temporary copy (restored,
  sha256 checked), arm (f) is green, rows 17, `through` unchanged. Not cured here (outside this lane's
  brief; the particulars and where a cure would sit went by message). FOR THE CHAIR: rule whether the census stays red
  until those readers are cured or proven, and seat the cures.

## THE SEAT CLOSES (the chair's order, read 2026-12-06 ~14:26 UTC; context past its line)
- BUILT: unit 1 (measured, 16c4517e5d); unit 2 (3551266022, its STATE 284bdaa9e1); unit 4 (c4413eb955, red by finding;
  its STATE 608176e264). Unit 3: STOPPED on the measurement (no migration, no stamp, no sentence).
- NOT BUILT, for the successor (the chair's two rulings reached this seat with the close and were NOT started): the
  channel chips on the party road (unit 2's STOP part); unit 3 as re-ruled, client only: the chronicle's row leaves
  the editor.
- GATES: `tests/domain` whole was started at 13:50 UTC on 284bdaa9e1's tree and STOPPED by the close before it
  finished: no result. NOT RUN: `tests/security` whole, `tests/lint` whole, `tests/ops`, the chain's suite. RUN, by
  name: `mapShareSnapshotWithholds` 4 of 4; `mapShareFeedAtRest` and `mapIdNormalization` green with it (10 of 10);
  `playerFilesAtRest` arm (f) red on exactly two names by finding (above); `mutationCoverageManifest` (TOTALITY red on
  figures' two files only, the join's ruled red), `negativeAssertionAnchor.walker`, `seedLoopTotality.walker` green;
  eslint on the touched files clean. The push hook (typecheck ratchet, strict domain, lint) passed on each push.
- PLANTS: #159 in `scripts/mutation-sweep.sh` (the overlay's member id dropped; `MUTATED_FILES` gains the overlay);
  unnumbered, executed and restored (sha256): the players' feed bypassed in `mapShareSnapshot.js`; arm (f)'s two
  planted readers (planted files, scratch tree only).
- HARNESSES KEPT (`tools/*.txt`; drop the suffix, copy into `tests/security/zz/` of a SCRATCH worktree with
  `node_modules` linked; never collected in the tree): `gen.scratch.test.js` (env GEN_OUT, GEN_FROM, GEN_TO; GEN_PLAIN=1
  births with no dial; GEN_U4=1 a spatial digest, unreliable news and settlement politics), about 10 s a campaign;
  `scan.scratch.test.js` (env GEN_IN, SCAN_OUT, SCAN_SERVE=1 serves through the chain as anon), about 10 min for 40;
  `pages.scratch.test.jsx` (env GEN_IN comma list, PAGES_OUT; run on the parent and the cure, compare by hash), about 6
  min for 52. The reader harness of unit 4 is not kept in the tree (rule 13).

## Next
The successor: the chair's two rulings; then the gates whole (none finished here), read by name against the server's
lane's lists.

---

# SHARE 2 — state (the seat that takes over `lane/share-2026-12-06`; the chair is session_01ACmDYYQmmXkaPJsNmz7sMx)

HEAD at the take-over: b7f1455620 (SHARE's close; `git merge-base --is-ancestor b7f1455620 HEAD` held, checked
2026-12-06 14:42 UTC). CONFIRMED = executed in this seat; PLAUSIBLE otherwise. Hours from `date -u`.

## UNIT A, THE CHANNEL CHIPS: BUILT 1019cead3e (CONFIRMED; section written 2026-12-06 15:04 UTC)

WHERE EACH ROAD'S PAGE GETS ITS NAMES (read in the code, then executed):
| road | payload | names the page holds | how they reach the panel |
|---|---|---|---|
| gallery page (`CampaignWorldView`) | `get_gallery_map`: `members[]` (`old_id` = the save id, `name`), `world` | each member's `name` by `old_id`; then the snapshot's own pairs | `memberNames` (a Map built from `members`), on all three panel mounts (War tab, Faith tab, the panel below) |
| party link (`CampaignPlayerView` over `adaptUnlistedCampaign`) | `get_unlisted_map` (migration 168): name, description, cover, world snapshot, sections, digest; NO members | the snapshot's own pairs only | none handed: the panel reads the pairs from the snapshot it is given |
The snapshot's pairs (`CampaignStatePanel.jsx :: heldNames`): a siege's `targetId`/`targetName` and `coalition[k]`/
`coalitionNames[k]`, a trade war's buyer and winner, a disposition's `id`/`name`, a chronicle tick's
`affectedSettlementIds[k]`/`affectedSettlementNames[k]`. A "name" equal to its own id is not held (a row stored while
the editor's member view carried no id has the id in every name field). No stored shape changed.

BUILT: the channel chip by the ruling (`channelTitle`): both ends named `<type>: <from> to <to>`, one `<type>: <name>`,
neither the type alone. MY JUDGMENT, VETOABLE: the same rule applied to every place the panel prints a settlement the
snapshot keys by id (the siege row's target and coalition, the trade war chip's title, the chronicle tick's affected
towns), so a row stored before SHARE's unit 2 cure prints names or the existing fallbacks ("A settlement", "A power", "a market"), never an id. No word added.

| proof | parent b7f1455620 | cure 1019cead3e |
|---|---|---|
| `tests/security/campaignPanelPrintsNoSaveId.test.jsx` (5 campaigns: SHARE's 3 + SHARE 2's 2, `mapShareSeeds.js`) | 3 of 4 red (no save id; the chips by the ruling; the planted chips) | 4 of 4 green |
| save ids printed inside the panels, the editor's snapshot, party / gallery (tabs pressed), 5 campaigns | 76 / 76 | 0 / 0 |
| the same, a row stored before the cure (member view without the id, five sections) | 227 / 491 | 0 / 0 |
| plant #160 (sweep): the chip titled with the raw ids | 3 red (expected title: one FAIL line) | restored, sha256 OK |
| plant, by hand (not in the sweep: its labels must be unique, one per file): the War tab mounted without `memberNames` | 1 red (the chips by the ruling) | restored, sha256 OK |
| neighbours: `mapShareSnapshotWithholds`, `galleryCampaignsTab`, `ledgerLeakPartyAndCampaign`, `ledgerLeakCriminalIncomeRoads`, `ledgerLeakChronicleRoads`, `mapShareFeedAtRest`, `veilMarksPerProducer`, `guidanceRegistry.walker` | | 8 files, 88 green |
| `mutationCoverageManifest` | | 9 of 10; TOTALITY red on the figures lane's two files only (known, the join's ruling) |
| eslint on the touched files | | clean |
Files: `src/components/gallery/CampaignStatePanel.jsx` (heldNames, nameFor, namesFor, channelTitle; the `memberNames`
prop), `src/components/gallery/CampaignWorldView.jsx` (hands `memberNames`), `tests/security/campaignPanelPrintsNoSaveId.test.jsx`
(new), `tests/security/mapShareSeeds.js` (new: SHARE's seeds moved verbatim, plus `MORE_CAMPAIGNS`),
`tests/security/mapShareSnapshotWithholds.test.jsx` (imports the seeds; no assertion changed), the sweep (#160,
`MUTATED_FILES` gains the panel), the manifest (one entry).
NAMED, NOT THE PANEL: the realm-arc digest line the party link prints above the panel (`CampaignPlayerView`) is stored
text; on a row stored before the cure it carries "The War of <id>" (SHARE unit 1's 37 of 37); the cured editor writes
names. Not changed here (a stored string, outside the panel).

## UNIT B, THE SHARE PUBLISHES: BUILT 69c4a7b49d (CONFIRMED unless marked; section written 2026-12-06 15:46 UTC)

THE SAVE AS THE CLIENT MAKES IT, MEASURED FIRST (the chain booted in PGlite; `saved_maps`'s columns at the head read
from `information_schema`): `galleryMapMetadataPatch` names gallery_description, gallery_image_alt, gallery_tags,
gallery_updated_at, and when given gallery_image_url, gallery_importable, gallery_realm_arc_summary,
gallery_facet_member_band, gallery_facet_dominant_culture, gallery_facet_tier_spread, gallery_facet_at_war,
gallery_facet_aliveness, gallery_facet_world_age, gallery_share_world, gallery_world_sections, gallery_world_snapshot.
| column the patch names | on `saved_maps` at the head | the server-owned-columns guard (`_guard_server_owned_columns`) |
|---|---|---|
| gallery_updated_at | ABSENT (`settlements` has it, migration 019) | n/a |
| every other column above | present | not guarded (the guard holds moderation, featured, view and import counts, retention) |
The reader's finding STANDS (executed): every details save of a published map was refused, whatever its snapshot:
`column "gallery_updated_at" of relation "saved_maps" does not exist`. Cured on the client (the patch stops naming it;
no migration). THE "UPDATED" TIME: no map share page prints one (the tiles and `get_gallery_map` carry `published_at`;
the three-column fallback `updated_at || gallery_updated_at || published_at` is the settlements dossier's, in
`sanitizeTile`/`sanitizeDossier`). On a save `saved_maps.updated_at` moves (its trigger `set_updated_at_saved_maps`;
executed: 2026-01-01 -> the save's hour) and `published_at` does not.
A SECOND GUARD READ, NAMED: on the chain WITHOUT the hosted default privileges (`chainDb`), the cured save is refused
`permission denied for function _gallery_world_snapshot_is_safe` (the guard is a SECURITY INVOKER trigger; 089 revokes
the check from public). Under the hosted defaults (`hostedDefaultHarness.js :: bootHostedChain`) every save is accepted,
and migration 212 records the check as LEFT OPEN to users by name. The proof runs under the hosted defaults. That the
live database holds those defaults is PLAUSIBLE (212's own record), not executed here.
THE SERVER'S ALLOWLIST FOR THE SECTIONS COLUMN: there is none by name. `publish_map` and the trigger run the forbidden-
key scan over `gallery_world_sections`; it reads object KEYS, and a list of strings has none, so any names pass
(executed: a list naming every section, and `['chronicle']`, both pass). The snapshot's own `chronicle` key is refused
(the scan's `.*chronicle.*`).

| proof | parent d60aa0a877 (+ the one export line) | cure 69c4a7b49d |
|---|---|---|
| `tests/security/mapShareStoredSections.test.jsx` | 5 of 5 red | 5 of 5 green |
| the default share (5 campaigns), publish / save | 5 refused ("World snapshot contains a forbidden private key and cannot be shared") / 5 refused (the column) | 5 / 5 accepted |
| at publish, every combination x 5 campaigns | 32 offered combinations: 160 publishes, the 80 holding the chronicle refused | 16 combinations: 80 of 80 accepted, stored as chosen |
| at save, the same | 160 of 160 refused (the column) | 80 of 80 accepted, stored as chosen |
| a persisted list naming the chronicle | refused (the column); five toggles shown | accepted; four toggles; written back as the four |
| the twin pin (offered keys and `WORLD_SECTION_KEYS`, each section alone, the chain's check and the trigger) | `chronicle` refused by both | every key stored; the two lists equal |
| plant #161 (sweep): the chronicle's row back in `WORLD_SECTIONS` | 4 red (the twin pin's FAIL line once) | restored, sha256 OK |
| plant by hand (one label per file): `gallery_updated_at` back in the patch | 3 red | restored, sha256 OK |
| neighbours: `mapShareSnapshotWithholds`, `galleryPublishMapContract`, `mapShareGalleryFields`, `mapShareEditorPreserveOnOmit`, `mapShareEditorCachedShareKind`, `mapShareFeedAtRest`, `campaignPanelPrintsNoSaveId`, `unlistedCampaignAdapter`, `editTravel`, `pgliteHookTimeoutRatchet` | | green |
| `mutationCoverageManifest` | | TOTALITY red on the figures lane's two files only (known) |

THE PLACES THAT LIST THE SECTIONS (a scan of `src` for the five keys together and for `'chronicle'`):
| place | holds | done |
|---|---|---|
| `WorldSectionToggles.jsx :: WORLD_SECTIONS` | the offered rows | chronicle's row out; comments say four |
| `lib/gallery.js :: WORLD_SECTION_KEYS` | the client's allowlist (publish and save) | chronicle out; exported (the twin pin reads it); comment says four |
| `MapShareEditor.jsx :: buildShareOpts`, `ALL_SECTION_KEYS` (from WORLD_SECTIONS) | the maker's options; the enabled keys written | chronicle option out; a persisted key not offered is inert (every write reads the keys through ALL_SECTION_KEYS); comment says four |
| `galleryMapsUtils.js :: KIND_OPTIONS` | the share kind's helper line | the phrase out |
| `mapShareSnapshot.js` (JSDoc options), `worldSnapshotPublic.js` (options) | the maker's five options | KEPT (the later lane's client half) |
| `CampaignStatePanel.jsx :: SECTION_KEYS`, `GalleryCampaigns.jsx` header comment | the panel's five sections | KEPT (the panel's Chronicle section stays) |
| `worldExport.js` | the player export's snapshot | not the share's; unchanged |
| the server: `publish_map`, `_saved_maps_world_snapshot_guard` | the forbidden-key scan, no names | not changed (above) |

THE WORDS (the owner has a veto on each; nothing added):
| where | old | new |
|---|---|---|
| the toggles, a row | label "Chronicle" (checkbox "Share Chronicle"); helper "The headline log of what happened each tick across the realm." | (the row is gone) |
| the share kind's helper line | "The map populated with its settlements, plus the living world you choose to reveal: the in-world clock, the chronicle, the pantheon, its wars and settlement network, and the dashboard." | "The map populated with its settlements, plus the living world you choose to reveal: the in-world clock, the pantheon, its wars and settlement network, and the dashboard." |

EXPECTATIONS MOVED WITH THE RULING (old -> new): `galleryPublishMapContract` "a full share-opts bag…": sections
`['worldClock','chronicle']` -> `['worldClock']`; `mapShareSnapshotWithholds` NOT VACUOUS: the editor's snapshot holds
the four (was five), and the chronicle's counts and the hidden-name scan now read the maker's own five-section snapshot
beside it (the PLANTED arm too, with a floor on its printed lines), so no check left the chronicle; `mapShareFeedAtRest`
`pagePrints`: the page is handed the five sections a row holding a chronicle serves (was the sections through
`publishMapParams`, which now drops it), its assertions unchanged.
FILES: `src/lib/gallery.js`, `src/components/gallery/{WorldSectionToggles,MapShareEditor}.jsx`,
`src/components/gallery/galleryMapsUtils.js`, `tests/security/mapShareStoredSections.test.jsx` (new),
`tests/security/{mapShareSnapshotWithholds,mapShareFeedAtRest}.test.jsx`, `tests/lib/galleryPublishMapContract.test.js`,
the sweep (#161; `MUTATED_FILES` gains the toggles), the manifest (one entry).

## UNIT C, THE LANE'S GATES: RUN (CONFIRMED; section written 2026-12-06 17:19 UTC)
Each through `scripts/gate-tail.sh`, each to its own log, one after another, on 69c4a7b49d's tree (16:00 on, with the
anchor fix fe16966c04 for components, security and domain). Every red re-run on a worktree of the base 1f0a10cdb2.
| gate | files / tests | red, by name | on the base 1f0a10cdb2 |
|---|---|---|---|
| tests/lint (15:46-16:00) | 240 / 3,473: 12 files, 23 tests red | `negativeAssertionAnchor.walker` (MINE: the panel test's bare `not.toMatch`; cured fe16966c04, the walker 9 of 9); `ledgerCitationIntegrity`, `mutationCoverageManifest` (TOTALITY: the figures lane's two files), `observedShapeReaders.walker` (3), `proseComposed.walker`, `proseCorpusBytes` (2), `proseWiringCensus.walker` (9), `ruinFilterRoster.walker`, `siteCoherenceRatchet`, `sovereigntyLightingContract.walker`, `tuningRegister.walker` (2), `writerReach.walker` | the 11 others: red there, the same count each (TOTALITY the same title). Not mine, named |
| tests/ops | 15 / 120 | none | |
| tests/components | 496 / 3,632: 3 files, 5 tests red | `dossierPhoneFloorAllViews` (2), `pdfCureIncomeMixServed` (2), `phoneChromeFloor.census` (1) | red there, the same counts. Not mine |
| tests/security | 204 / 2,604 (1 skipped): 1 red | `playerFilesAtRest` arm (f) (`src/domain/briefs/composers.js` named first) | green there: red by SHARE's unit 4 finding (known; another seat's cure; untouched) |
| the chain's suite (the 125 `tests/security/*.pglite.test.*`, read in the security run) | 125 files | none | |
| tests/domain (16:33-17:11) | 1,455 / 21,182: 5 files, 8 tests red | `editWorldFactResources` (2), `governmentNameClassifiers127`, `mergeLadderHeldKeys` (3), `townCartographyCalibration`, `worldFactRederive` | red there, the same counts. Not mine |
The new and moved files of this seat, in those runs: `campaignPanelPrintsNoSaveId`, `mapShareStoredSections`,
`mapShareSnapshotWithholds`, `mapShareFeedAtRest`, `galleryCampaignsTab`, the editor's component tests: green.

## THE SEAT'S END (SHARE 2)
- BUILT: unit A 1019cead3e (STATE d60aa0a877); unit B 69c4a7b49d (STATE 2fd4919dc7); the anchor fe16966c04; unit C run.
- PLANTS: #160 (the panel's chip, in the sweep), #161 (the chronicle's row, in the sweep); by hand, restored: the War
  tab without its names, the column back in the save's patch. NO stored figure re-recorded; none rose.
- FOR THE CHAIR: the save's guard under a chain without the hosted default privileges (unit B, named); the realm-arc
  digest stored before the cure (unit A, named); the eleven lint, three components and five domain reds of the base.
- NOT RUN: the mutation sweep whole (its two new plants were executed by hand, each restored by sha256).

---

# SHARE 3 — state (the seat that takes over `lane/share-2026-12-06`; the chair is session_01ACmDYYQmmXkaPJsNmz7sMx)

HEAD at the take-over: 6daeb1ba3b954c11a02e43fff1d71a1110e9ddc6 (SHARE 2's close; the local branch was fast-forwarded to it from origin, checked 2026-12-06 17:59 UTC).
CONFIRMED = executed in this seat; PLAUSIBLE otherwise. Hours from `date -u`. The particulars that reached this seat by
message go into no pushed file (rule 13); this seat's figures of a failure are in its turn's final message only.

THE GUARANTEE THIS SEAT BUILDS (the amend of guarantee 3): for any stored row, on either road a map share reaches its
readers by, no save id is printed where a settlement is named: in the living-world panel, in every print of the stored
realm-arc digest, in text or in any attribute a reader can see.

## PART 1, MEASURE FIRST: DONE (CONFIRMED on the parent 6daeb1ba3b954c11a02e43fff1d71a1110e9ddc6; section written 2026-12-06 17:59 UTC)

THE PLACES a players' road prints text the product wrote into a map row from the campaign (a scan of `src` for every
reader of the row's world fields and digest, then the pages rendered):
| place | the row's field | road | the product's or the sharer's |
|---|---|---|---|
| the living-world panel (`CampaignStatePanel.jsx`) | `gallery_world_snapshot`, `gallery_world_sections` | party link (`CampaignPlayerView`); gallery detail (`CampaignWorldView`: the War and Faith header tabs, the panel below) | the product's |
| the realm-arc digest, the party link (`CampaignPlayerView.jsx`, from `galleryUnlisted.js :: adaptUnlistedCampaign`) | `gallery_realm_arc_summary` | party link | the product's |
| the realm-arc digest, the campaigns list's opened detail (`GalleryCampaigns.jsx`, from `get_gallery_map` through `lib/gallery.js :: fetchGalleryMap`) | `gallery_realm_arc_summary` | gallery | the product's |
| the campaigns list's card (`GalleryCampaigns.jsx`: world age, member count, aliveness, at war) | the facets (`list_gallery_maps`; the tile carries no digest) | gallery | the product's: fixed labels and numbers, no settlement named |
| the member rail and the pins (`CampaignWorldView.jsx`) | the members' own saves (`get_gallery_map` members), not the map row | gallery | the member's own record |
| the title, the description, the tags, the image and its text | the sharer's typed words | both | the sharer's: listed, not cured |
A correction to the brief, by reading: `lib/gallery.js :: sanitizeDossier` (the one with `sanitizeRealmArcSummary`) is the
SETTLEMENT dossier's read, not the campaigns detail's.

MEASURED (`tests/security/mapShareStoredRowNames.test.jsx`, then a scratch copy that counts by place and hashes the
pages, kept out of the tree), on the lane's five seed campaigns (`mapShareSeeds.js`), each page rendered whole (the
party link's player view; the gallery's list with its card, the detail opened, its War and Faith tabs pressed), on the
rows: as the cured editor stores them; as the editor stored them before the cure (SHARE's unit 1 member view); the five
shapes only a direct row write makes (the brief's list); a trade war CONSTRUCTED as the pulse writes one (Part 3), both
ways. The cured editor's rows hold the guarantee at every place, the digest printed as stored. Where the other rows did
not hold it, Part 2 cures it; which place and which road, and the figures, are in the seat's final message only (rule 13).
Guarantee 1 on the constructed trade war (no page names a thing a member's record hides, any letter case): holds on all
four pages, parent.
NAMED, NOT THIS UNIT: the panel's chronicle headlines and the pantheon's deity names are product text
too; a direct row write could put an id there; the chronicle section is a later lane's, and a deity names no settlement.

## PART 2, THE CURE BY RULE: BUILT 61abc959d3 (CONFIRMED; section written 2026-12-06 19:22 UTC)
- (a) ONE PREDICATE (`CampaignStatePanel.jsx :: isIdText`): a text is an id, not a name, when it holds a run shaped like
  a save id's head (eight hex, a hyphen, four hex; any letter case) or a whole token equal to an id the page knows (the
  members handed in; the snapshot's settlement id fields: a siege's target and coalition, a trade war's buyer and winner,
  a disposition, a chronicle tick's affected towns, a channel's two ends), read the same way (`idKey`: spaces round it
  dropped, one letter case). `heldNames` (its hold), `nameFor` and `namesFor` refuse such a text as a name, a field
  with no id beside it included; a held name is keyed and looked up by `idKey` on both sides. MY JUDGMENT, VETOABLE: the
  shape is read as "holds an id's head anywhere", not "is exactly an id", so a name holding an id among other words, and
  a digest cut short inside an id (the maker's 600-character bound), are refused too.
- (b) ONE HELPER FOR THE STORED DIGEST (`CampaignStatePanel.jsx :: heldDigest`): each whole save id, and each id the page
  knows as a whole token, is replaced by the name the page holds for it; if the predicate still finds an id, the digest
  is not printed at all. No splitting into sentences. Both prints read through it: `CampaignPlayerView.jsx` (the names:
  the snapshot's pairs) and `GalleryCampaigns.jsx`'s opened detail (its members by `memberNamesOf`, which
  `CampaignWorldView.jsx` now shares, and the snapshot's pairs). The scan in the test holds every rendering file that
  reads the stored digest's field (its imports aside) to the helper and to no raw print of the field.
- No stored shape, no server, no printed word changed (the digest's text is the stored text or the same text with names
  where ids were; the fallbacks "A settlement", "A power", "a market" are the panel's own).

## PART 3, A TRADE WAR, CONSTRUCTED: BUILT in the same test (CONFIRMED; CONSTRUCTED, not a natural run)
Read first: `tradeWar.js :: evaluateTradeWar` writes `worldState.tradeWarState[<stablePart(buyer)>:<stablePart(commodity)>]
= { winnerId, incumbentId, buyerId, commodityId, lastFlipTick, updatedTick }`; `warStatus.js :: liveTradeWars` and the
maker's `publicTradeWars` read an entry with `lastFlipTick` set. CONSTRUCTED on the first seed campaign after its
fourteen ticks: the buyer member c (the member that hides a power, a house and a person), the winner member a, the
incumbent member b, the commodity the a-to-c trade channel carries. Run through the overlay ("Share to gallery"), then
`publishMapParams`, and as a row before the cure; both roads rendered whole. Guarantee 1 (no page names a hidden power,
house or withheld title, any letter case): holds, parent and cure. Guarantee 3: the trade war chip is titled by the
members' names on both roads for the cured editor's row; for the row before the cure, by the members' names on the
gallery and by names or the panel's fallback words on the party link; no save id on any of the four pages (cure).

## THE PROOFS (CONFIRMED unless marked; parent = 3c01ad2452, whose `src` is SHARE 2's 6daeb1ba3b; written 2026-12-06 19:22 UTC)
| proof | parent | cure 61abc959d3 |
|---|---|---|
| `tests/security/mapShareStoredRowNames.test.jsx` (11 tests; the parent read in a detached worktree, the file copied in) | 7 red: a row stored before the cure; the rows no editor makes; the gallery names the digest; the digest helper; the predicate; the scan; guarantee 3 on the trade war. 4 green: the cured editor's rows (the digest as stored), the planted scan, not vacuous, guarantee 1 | 11 of 11 green |
| the cured editor's pages, by sha256 (5 seed campaigns x 2 roads, the trade war's 2, the two shapes that held: 16 pages) | recorded | 16 of 16 identical |
| plant #162 (sweep): the party link's digest printed raw | | 4 red (a row stored before the cure, the rows no editor makes, the scan, guarantee 3); restored, sha256 OK; the sweep's perl anchor applied to a copy |
| plant #163 (by hand): the gallery detail's digest printed raw | | 5 red (the four above and the gallery names the digest); restored, sha256 OK |
| plant #164 (by hand): the predicate without the id's shape | | 1 red (the digest helper); restored, sha256 OK |
| plant #165 (by hand): ids read without one letter case | | 2 red (the digest helper, the predicate); restored, sha256 OK |
| plant #166 (by hand): the digest printed with an id left | | 3 red (a row stored before the cure, the digest helper, guarantee 3); restored, sha256 OK |
| plant #167 (by hand): a name with no id beside it printed as given | | 1 red (the rows no editor makes); restored, sha256 OK |
| the files that import a touched file (a scan): `galleryCampaignsTab`, `guidanceRegistry.walker`, `premiumGateSingleSource`, `campaignPanelPrintsNoSaveId`, `ledgerLeakChronicleRoads`, `ledgerLeakCriminalIncomeRoads`, `ledgerLeakPartyAndCampaign`, `mapShareFeedAtRest`, `mapShareStoredRowNames`, `playerFilesAtRest`, `veilMarksPerProducer`, `galleryDetailRestore`; with `mutationCoverageManifest`, `unlistedCampaignAdapter` | | 14 files, 130 of 132 green; red: `playerFilesAtRest` arm (f) (`composers.js`, known: another lane cures), `mutationCoverageManifest` TOTALITY (the figures lane's two files, known) |
| eslint on the five touched source and test files | | 0 errors (2 warnings, `GalleryCampaigns.jsx`'s own, on lines not touched) |

THE GATES, each through `scripts/gate-tail.sh` to its own log, on 61abc959d3's tree:
| gate | files / tests | red, by name | on the parent |
|---|---|---|---|
| tests/security (18:34-18:59 UTC) | 205 / 2,615 (1 skipped): 2 red | `playerFilesAtRest` arm (f); `mapShareSnapshotWithholds` PLANTED: a 20-second timeout under the whole directory's load | arm (f): red there (SHARE 2's unit C; known). `mapShareSnapshotWithholds`: green on SHARE 2's run; it imports no touched file; re-run alone at the tip 19:20-19:22: 4 of 4 green. A timeout, not the cure's |
| tests/lint (18:59-19:20 UTC) | 240 / 3,473: 11 files, 22 tests red | `ledgerCitationIntegrity`, `mutationCoverageManifest` (TOTALITY: the figures lane's two files), `observedShapeReaders.walker` (3), `proseComposed.walker`, `proseCorpusBytes` (2), `proseWiringCensus.walker` (9), `ruinFilterRoster.walker`, `siteCoherenceRatchet`, `sovereigntyLightingContract.walker`, `tuningRegister.walker` (2), `writerReach.walker` | each red on the base, the same count (SHARE 2's unit C list, its own anchor red cured since); none names a touched file |
NOT RUN: tests/components, tests/domain, tests/ops, the mutation sweep whole (its new plant #162 executed by hand). No stored
figure re-recorded; none rose. No printed word changed.

WHAT CHANGED, FILE BY FILE (61abc959d3): `src/components/gallery/CampaignStatePanel.jsx` (`isIdText`, `idKey`, `heldNames`
returning the known ids beside the names, `nameFor`, `namesFor`, `memberNamesOf`, `heldDigest`); `CampaignPlayerView.jsx`
and `GalleryCampaigns.jsx` (the stored digest through `heldDigest`); `CampaignWorldView.jsx` (`memberNamesOf`, no
behaviour change); `tests/security/mapShareStoredRowNames.test.jsx` (new); `scripts/mutation-sweep.sh` (#162;
`MUTATED_FILES` gains the player view); `scripts/mutation-coverage-manifest.json` (one entry).

FOR THE CHAIR: commit aad4d417ed (pushed, then repaired by 3c01ad2452 within minutes) carried in its STATE diff, by
place and road, which stored shapes did not hold on the parent: a breach of rule 13 by this seat, named in the final
message; only a history rewrite (the owner's) removes it.

## THE SEAT'S END (SHARE 3)
BUILT: part 1 (aad4d417ed, kept to form 3c01ad2452); parts 2 and 3 (61abc959d3); this STATE. Next: none of this seat's.

## SHARE 4
Seated 2026-12-06 20:24 UTC. HEAD fdf90360b0 (holds fdf90360b0: it is fdf90360b0). Parts: 1 (the id check costs no more than the row), 2 (the scan sees a fallback print).

### SHARE 4 STOPPED BY THE OWNER'S ORDER (the chair's message; written 2026-12-06 20:47 UTC)
The gallery's Maps and Campaigns pages are closed for this release; the unit stops where it stood. The amend is owed
before those pages reopen; a successor resumes here. CONFIRMED means executed here; the rest is UNVERIFIED.

BUILT AND PROVEN (CONFIRMED): the measurement of the parent (3c01ad2452) and of the lane's tip (fdf90360b0) on rows of
the seat's own, both roads, every list the panel prints filled and the digest naming each id, three runs, the median.
Sizes S1 < S2 < S3 < S4, each the one before doubled. Ratios only (the figures went by message):
| | party link: tip / parent | gallery: tip / parent | party: growth per doubling, parent / tip | gallery: growth per doubling, parent / tip |
|---|---|---|---|---|
| S1 | 1.3 | 3.6 | | |
| S2 | 2.7 | 7.3 | 1.5 / 3.1 | 1.6 / 3.2 |
| S3 | 4.7 | 16.8 | 2.0 / 3.5 | 1.9 / 4.5 |
| S4 | not measured (the tip's run was stopped by the order) | | 2.1 / - | 2.1 / - |
The brief's reading holds: on the tip the time grows faster than the row; on the parent it about doubles.

BUILT, NOT PROVEN (committed with this note, "unfinished, not accepted"; no test of it run, no plant, no gate):
- `src/components/gallery/CampaignStatePanel.jsx`: `isIdText` asks about the known ids once per text: `keyIndexOf`
  reads the known set once into a tree of folded letters (cached per set), `keysIn` walks it from each place a token
  may start and confirms each id found by its own sticky expression (`tokenRe(key, 'iuy')`, built once per id);
  `foldOf` (exported) is the case-blind reading, three pairs joined by hand. `heldDigest`: when every known id is one
  whole token of letters that fold only to letters, each token of the text is read once and named by itself; otherwise
  the ids are applied longest first as before, each only while the text holds it. The argument that both give the
  rule's answers is in the code's comments; only an executed equality run makes it CONFIRMED.
- `tests/security/mapShareStoredRowNames.test.jsx`: THE EQUALITY (the rule as SHARE 3 wrote it, kept verbatim as the
  reference, against the cure on the lane's rows and on ids of every shape), THE WORK (counts expressions built and run
  and lookups, rows doubled twice, at most 2.25 per doubling, on the editor's ids and on ids of another script), THE
  FOLD (every fold class the expression engine reads, by an exhaustive scan: one `foldOf` per class, and only the one
  named class crosses a token's bounds); part 2: the scan's `rawPrint` also names the stored digest's field written as
  a fallback or a conditional's branch, with a new PLANTED arm of six such forms.
- Executed one-off, not in the file: the exhaustive fold scan in plain node found 1,482 classes; three were apart under
  the case maps (the three joined by hand) and one class crosses a token's bounds (the one named). eslint on the two
  files: 0 errors.

NOT STARTED: the cure's bench run and the page byte-identity (the scratch harness and the dumps were stopped before
they ran); the red-first runs (the new arms on the tip; part 2's plant `{digest || realmArcSummary}` in the player view,
green on the old scan, red on the new); the plant of part 1 (the check made to miss one known id); the gates.

A SUCCESSOR RESUMES: run `tests/security/mapShareStoredRowNames.test.jsx` at this commit (every arm green, or cure);
the new arms red on fdf90360b0; the plants; a bench of its own against the parent (the bar: at most twice the parent's
time at each size, about doubling per doubling); the gates as the brief names them. A limit of the cure's scope is
named in the seat's final message.
