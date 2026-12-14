# FIRST SCREENS WORDS 1: STATE (kept current at every push)

Seat: FIRST SCREENS WORDS 1, a builder seat of the nineteenth chair (the chair is session_01FbPLbd8Yzbwhf42pzargjB).
Session: session_01FbPLbe9hixWFNm6RaJ5szL. Seated at 11:02 UTC on 2026-12-14 (N-136 point 3 (a)).
Start file: `docs/chair/2026-12-13/nineteenth/prompts/START-FIRST-SCREENS-WORDS-1.txt` on the record at `db4a7e99c0e3`,
sha256 `92d24c878706643518fe5bf58920559e0dda2c70ce0a3118521a22c0beef39fc`, checked at seating: equal.
Branch: `lane/first-screens-words-2026-12-14`, NEW, made at `94a279342d8d3f34d66b0d67d9d77609cdbab209` (the joined tree
after merge 36, the tip of `lane/fifth-join-2026-12-13` read by name at 11:02 UTC: equal).

## STEP 1, THE BASE (11:02 to 11:04 UTC)

A full clone (`git fetch --unshallow origin`), `npm ci` exit 0. By COMMON point 16 (d) the base figures are the joined
tree's (`docs/chair/2026-12-13/nineteenth/fifth-join/STATE.md`): ratchet 167 / 167, strict 1,113 / 1,113, lint 0 errors
and 40 warnings. The joined tree's reds are those its RESUME PLAN point 3 lists; none is this seat's.

## THE UNITS

| n | row | unit | commit | state |
|---|---|---|---|---|
| 1 | 25 | ONE DOOR, ONE MARK | `1843bc1b84` (its door-sites rows in unit 2's commit) | BUILT |
| 2 | 26 | THE LINE OF A LINK THAT OPENS NOTHING | this commit | BUILT |
| 3 | 28 | THE NOTE LEAVES THE EMPTY LIBRARY | | NEXT |
| 4 | 29 | THE HINT UNDER "Polish with AI" | | |
| 5 | 8 grows | THE SMALLEST SIZE'S ONE WORD IN THE GALLERY | | |

### UNIT 1, ONE DOOR, ONE MARK (row 25; N-136 point 2 (c)), 11:05 to 11:09 UTC

MEASURED FIRST, every mount of the launch's pill (`AvailableAtLaunchPill`, 40 sites in 30 files) read beside the four
doors (`src/lib/underDevelopment.js`):
- THE ONE REACHABLE FALSE MARK: the Compendium's front page, the tile "My Custom Content"
  (`src/components/compendium/CompendiumDashboard.jsx`, `CompendiumHubGrid`): it wore the launch skin and the pill
  while the page it opens prints the door.
- THE GATE COMPONENT OF THAT PAGE (`src/components/compendium/CustomContentGate.jsx`, `CustomContentUpsell`): its two
  purchase buttons wore the pill; it is mounted only inside the custom content page, which prints the door while shut,
  so no reader sees it today; cured beside the tile as the brief names it.
- THE ACCOUNT MENU: no entry names a thing behind a door (its one pill is on "Upgrade", a purchase). Nothing to cure.
- ALREADY HELD BY THE DOOR before this unit: the Realm's tabs (`WarTab`, `RumorsTab`), `PlaceInRegionCard` (withheld
  while either door is shut), `NextActionRail`, `FaithSection`, `DeityAssignmentPanel`, `EventComposerDeityField`,
  `LandingBelowFold` (the Realm's ask withheld), `DecreeRegistryPage` (its Realm rung not drawn), `DossierLadderModal`
  (the mark after the Realm's sentence; the pill on the purchase rung, a tier). Every other pill is on a purchase.
- NAMED, NOT BUILT (tabled, COMMON point 10): `src/components/map/RealmLockedGate.jsx` and
  `src/components/instant/InstantWorldEntry.jsx` wear the pill on "See Cartographer"; both are mounted only inside the
  Realm's page, which prints the door while shut, so no reader sees them.

THE CURE: the tile, while its door is shut, wears `UnderDevelopmentMark` (the door's two words, read through the
door's own module and the copy key `doors.underDevelopment`; ground dark, its own line) and neither the launch skin nor
the pill, whatever `launchLocked` says. The gate component prints the same mark beside its name while the door is shut
and drops its two pills. The doors, their pages, their logic and the module's list are not changed.

PROOF: `tests/components/oneDoorOneMark.test.jsx` (6 cases: the build's state; the tile shut, the tile with its door
opened by the one helper; the gate shut, signed in and with no account; the gate with its door opened). RED FIRST on
the base: 3 failed of 6 (the tile shut; the gate shut, both arms). GREEN after the cure: 6 of 6. THE PLANT: the tile's
door check taken out (`doorShut` forced false, `locked` without it): the tile case red, 1 of 6; taken out, the file's
sha256 `f319ea7ebef2...` equal before and after. Run by name, green: `ui/compendiumPanel.smoke`,
`components/launchLock.upsells`, `design/compendiumHubPhone`, `components/signinRoadsInPlace`,
`lint/launchPillHostWrap.walker`, `lint/mutationCoverageManifest`, THE EDGE GUARD
(`architecture/engineCoreLazyEdge`, 3 of 3: NO EDGE ADDED; the compendium's chunk already imports the mark through
`CatalogTabs.jsx` and `RegistryHubs.jsx`). `lint/negativeAssertionAnchor.walker`: red by the base's one row alone
(`simulationDrawerPresentation.test.jsx`), the new file's negatives anchored.

FILES: `src/components/compendium/CompendiumDashboard.jsx`, `src/components/compendium/CustomContentGate.jsx`,
`tests/components/oneDoorOneMark.test.jsx` (new), `tests/ui/compendiumPanel.smoke.test.jsx`,
`tests/components/launchLock.upsells.test.jsx`, this STATE.

### UNIT 1, A FAULT FOUND AFTER ITS PUSH AND CURED IN UNIT 2'S COMMIT (11:13 UTC)

`tests/components/doorSites.walker.test.js` (every file under `src` that asks the registry or mounts the mark is a row
of a door-sites table) was red after unit 1 by its two files. Cured by a new table of this seat's own,
`tests/helpers/doorSites/oneDoorOneMark.js`, two rows, cure `marked` (SIGNED BY THE SEAT). Then green with
`doorMounts.walker`; and ten more files that read unit 1's files run by name, green (`lockedPriceSlots.census`,
`doorsCuresCensusRows`, `doorsGuideSites`, `underDevelopmentMark`, `buttonLaunchSkin`, `compendiumTierWord`,
`sellingDoors`, `engineAbsentContentSample`, `accountMenuRows`, `doorsCuresTeasers`: 93 of 93).

### UNIT 2, THE LINE OF A LINK THAT OPENS NOTHING (row 26; N-136 point 2 (d)), 11:11 to 11:14 UTC

ONE STRING, as ruled: `src/hooks/useGalleryPageState.js` (the branch where both share doors are shut) and its comment.
The doors' logic and what the page asks the server for are not touched. A words unit: red first released (N-96 (c));
the two pins follow the words in this commit (`tests/components/doorsCuresShareLink.test.jsx`, its constant and its
header; `tests/components/underDevelopmentDoors.test.jsx` D4). No other print of the old line in `src` or `tests`.

PROOF, by name, green: `doorsCuresShareLink`, `underDevelopmentDoors`, `hooks/useGalleryPageState`,
`doorSites.walker`, `doorMounts.walker`, `hooks/partyLinkRedirect` (6 files, 62 tests, after the walker's rows above).

FILES: `src/hooks/useGalleryPageState.js`, `tests/components/doorsCuresShareLink.test.jsx`,
`tests/components/underDevelopmentDoors.test.jsx`, `tests/helpers/doorSites/oneDoorOneMark.js` (new, unit 1's), this
STATE.

## FOR THE OWNER (old beside new, in plain words, his to strike)

| unit | where | old | new |
|---|---|---|---|
| 1 | The Compendium's front page, the tile "My Custom Content" (desk and phone) | the tile wears the gold launch look and the pill "Available at launch" | the tile wears "Under development" in the door's gold italic, the same two words its page shows; no launch look, no pill. Once the door opens, the tile wears the launch pill again until purchases open |
| 1 | The custom content page's upgrade card (seen by no one while the page's door is shut) | "Custom Compendium (Cartographer)"; its buttons wear "Available at launch" | "Custom Compendium (Cartographer) Under development"; its buttons wear no pill while the door is shut |
| 2 | The Gallery, an address that opens nothing while both share doors are shut | "This link is not available. Shared maps and campaigns are under development." | "This link is not available. If it led to a shared map or campaign, those are under development." |

## SIGNED BY THE SEAT (N-96)

| file | old | new | cause |
|---|---|---|---|
| `tests/ui/compendiumPanel.smoke.test.jsx` (H14) | the custom tile wears `data-skin="launch"` and the launch pill | the custom tile wears no launch skin and the door's mark; no tile wears the launch pill | the pin held the false mark unit 1 cures (N-136 point 2 (c)); both states now held by `oneDoorOneMark` |
| `tests/components/launchLock.upsells.test.jsx` (two `CustomContentUpsell` cases) | run with the registry's doors (custom content shut) | run with the custom content door opened by the one helper, as its FaithSection case already is | while the door is shut the card wears the door's mark, so the launch lock is pinned where the door is open; the shut state is `oneDoorOneMark`'s |
| `tests/helpers/doorSites/oneDoorOneMark.js` (new table, two rows) | no row for `CompendiumDashboard.jsx` or `CustomContentGate.jsx` | one row each, doors `custom-content`, cure `marked` | unit 1 made both files ask the registry and mount the mark; the sites walker counts every such file |

## NAMED, NOT BUILT

- Unit 1: `RealmLockedGate.jsx` and `InstantWorldEntry.jsx` wear the launch pill on a purchase inside the Realm's shut
  page (tabled, COMMON point 10; no reader sees them while the door is shut).

## FOR THE JOINER

- Unit 1: `src/components/compendium/CompendiumDashboard.jsx` and `CustomContentGate.jsx` (no other lane is known to
  hold them); `tests/ui/compendiumPanel.smoke.test.jsx` (H14 lines) and `tests/components/launchLock.upsells.test.jsx`
  (the two `CustomContentUpsell` cases); `tests/helpers/doorSites/oneDoorOneMark.js` (new). The launch pill's own words
  and the doors' module are untouched.
- Unit 2: `src/hooks/useGalleryPageState.js` (one string and its comment, in the branch where both share doors are
  shut); `tests/components/doorsCuresShareLink.test.jsx`, `tests/components/underDevelopmentDoors.test.jsx` (the line's
  pins). The plain seat's guard of the app's own voice may count the new line: it is the chair's ruled sentence.

## RESUME PLAN (kept current at every push)

1. A full clone (`git fetch --unshallow origin`), `npm ci`. Read COMMON-NINETEENTH, the start file above, N-136 on the
   record, and the first screens' reader's table (`lane/first-screens-read-2026-12-14`, its STATE, rows 25, 26, 28, 29
   and ROW 8 GROWS).
2. The units in the table's order, each its own commit, pushed after each by
   `git push origin HEAD:refs/heads/lane/first-screens-words-2026-12-14` (never forced, never --no-verify, no pull
   request). Before a push that changes an import under `src`: `tests/architecture/engineCoreLazyEdge.test.js` by name.
3. DONE: units 1 and 2. NEXT: unit 3.
