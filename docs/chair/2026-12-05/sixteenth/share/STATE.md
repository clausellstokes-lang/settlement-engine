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

## Next
Unit 2: the member view carries the save id (red first on the seeds), the guarantee pinned for every section. Unit 3:
measure the version-1 fixtures and what each page prints; the write refusal above decides whether the server must act.
