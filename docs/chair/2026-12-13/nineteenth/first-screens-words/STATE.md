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
| 2 | 26 | THE LINE OF A LINK THAT OPENS NOTHING | `2693cfd5b9` | BUILT |
| 3 | 28 | THE NOTE LEAVES THE EMPTY LIBRARY | `11c9bb5326` | BUILT |
| 4 | 29 | THE HINT UNDER "Polish with AI" | `69c9826e77` | BUILT |
| 5 | 8 grows | THE SMALLEST SIZE'S ONE WORD IN THE GALLERY | this commit | BUILT |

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

### UNIT 3, THE NOTE LEAVES THE EMPTY LIBRARY (row 28; N-136 point 2 (f)), 11:15 to 11:18 UTC

MEASURED FIRST: the note's one mount is `src/components/settlements/SampleDashboard.jsx` (the empty Library's body,
mounted by `SettlementsPanel.jsx` while the Library holds no save): `SurveyorNote` (topic library, moment empty) with
its dismiss button ("Dismiss the note"), shown until a reader's dismissal of the whisper `library_empty_invitation` is
stored. Nothing else mounts a note of that register (the chair's search, confirmed: `SurveyorNote` has no other mount).
WHAT BINDS THE MOUNT: the guidance registry's whisper row (`src/domain/display/guidanceRegistry.js`, host
`SampleDashboard`), held by `domain/guidanceRegistry.walker` (every whisper renders through its host); that whisper
was the Library page's only one, the liveness anchor of two tests of the page of origin (`lint/guidanceOrigin.walker`,
`store/guidancePageOrigin`); `copy/wordsBuildC.pins` V5 (the dismiss control's label); `lint/lucideTotality`'s
shrink-only register of lucide importers (the control's `X`).

THE CURE: the note, its dismiss control and their state leave `SampleDashboard.jsx`; the empty Library is its label
("Start from a sample"), its one line and its samples. The registry's whisper row goes with its mount (the cheapest
honest move: an allowlist row in `UNWIRED_WHISPERS` would let a file off a guard). No stored key of a reader's
dismissals is read, written or migrated: the component no longer reads it.

PROOF: `tests/components/emptyLibraryNoNote.test.jsx` (2 cases: no account; signed in with no save: the label, the
line, no note, no signature, no dismiss control, nothing written to storage). RED FIRST on the base: 2 of 2 failed. GREEN
after: 2 of 2. THE PLANT: the note's mount put back alone, without its control: 2 of 2 red; taken out, the file's
sha256 `4e03f626114e...` equal before and after. By name, green: `guidanceRegistry.walker`, `guidanceOrigin.walker`,
`guidancePageOrigin`, `lucideTotality`, `wordsBuildC.pins`, `ui/settlementsPanel.smoke`, `ui/libraryLivingSurface`,
`data/sampleSettlements`, `store/onboardingNudge`, `components/surveyorNote`, `domain/guidanceNotes`,
`mutationCoverageManifest`, `components/narrativeArchivePanel`, `lint/testRatchet`, `scripts/baseStateCapsule`,
`store/deadOperationRatchet`, `domain/events/realmCoverage.walker`, THE EDGE GUARD (3 of 3: NO EDGE ADDED; the unit only
removes imports). Red, THE BASE'S: `negativeAssertionAnchor.walker` (its one base row alone);
`sovereigntyLightingContract.walker` 2 (run alone at the base in a scratch worktree: the same two cases, the estate's
file count pinned at 3,996, received 4,352 at the base and 4,354 here, this lane's new files; re-measured by no seat).

FILES: `src/components/settlements/SampleDashboard.jsx`, `src/domain/display/guidanceRegistry.js`,
`tests/components/emptyLibraryNoNote.test.jsx` (new), `tests/copy/wordsBuildC.pins.test.js`,
`tests/lint/guidanceOrigin.walker.test.js`, `tests/store/guidancePageOrigin.test.js`, `tests/lint/lucideTotality.test.js`,
this STATE.

### UNIT 4, THE HINT UNDER "Polish with AI" (row 29; N-136 point 2 (g)), 11:19 to 11:22 UTC (a label first written 11:24, corrected in unit 5's commit)

A words unit (red first released, N-96 (c)). THE COPY: `ai.inlineHint` reads "{cost} credits" alone
(`src/copy/en.js`; its readers: the rail's Polish rung, `NextActionRail.jsx`, and the samples' rail `LookRail.jsx`,
whose `costOf` takes the hint's first part and so reads the whole: its comment re-worded). THE INLINE CARD
(`src/components/settlement/AIInlineCard.jsx`): its cost sentence reads "Costs N credits." alone, the singular kept
("Costs 1 credit."); "streams section by section" and "Partial failures keep your raw draft intact, and you can revert
to raw any time." go; handed no price it states none, as before. Its first sentence "Polish this draft with AI." STANDS:
the ruling names the cost sentence (near line 69) and the working and reassurance beside it; that line is neither
(SIGNED BY THE SEAT, N-96 (b), the cheaper of two readings; the chair may strike it).

PROOF, by name: `components/liveFaultsMarkAndPrice` (the price pins re-aimed to the paragraph's exact words, both
numbers), `exportLaunchTeaser`, `launchLock.dossier`, `nextActionRailNarrateGate`, `doorsWorksRows`,
`settlementDossierHeroLiveState`, `actionsPanelRelocation`, `ui/dossierRailLive`, `ui/sectionListLive`: green.
`lint/presumedThings.walker` ARM 1: red by the base's three rows alone (merge 33's: `ServicesTab.jsx`,
`ViabilityTab.jsx`, `ServicesBill.jsx`), none of this unit. No import changed.

FILES: `src/copy/en.js`, `src/components/settlement/AIInlineCard.jsx`, `src/components/organic/samples/look/LookRail.jsx`
(a comment), `tests/components/liveFaultsMarkAndPrice.test.jsx`, this STATE.

### UNIT 5, THE SMALLEST SIZE'S ONE WORD (ROW 8 GROWS; N-136 point 2 (i)), 11:23 to 11:27 UTC

MEASURED FIRST, every print of a size a reader sees under the Gallery, the Library, the page that makes a settlement and
the pricing page, built from the stored id and not through the one reader (`src/components/new/design.js`
`TIER_LABELS`, held equal to `SIZE_LABEL` by `tests/copy/tierWord.census.test.js`):
- THE GALLERY: the collections (`src/lib/galleryHubs.js`, read by `GalleryHubPage.jsx`'s heading, its "more
  collections" list, the prerendered pages and the sitemap): the title by casing the id ("Thorp Settlements") and the
  line by the bare id ("Every public thorp ... of thorp scale"). CURED. The Gallery's cards, detail, filter chips and the
  creator's other works already read the one reader.
- THE LIBRARY: the ledger row (`src/components/settlements/SettlementCard.jsx`), desk cell and phone line, printed the
  stored id under CSS capitalising ("Thorp"). CURED. The empty Library's sample cards (`SampleCard.jsx`) case the id
  too, but the three samples are a village, a town and a city: no smallest size prints. NAMED, NOT BUILT.
- THE PAGE THAT MAKES A SETTLEMENT: its size list reads `generate.sizes.*` (the one word); the founding samples
  (`src/components/generate/FoundingWorlds.jsx`) case the id like the Library's samples, the same three: NAMED, NOT
  BUILT.
- THE PRICING PAGE: no print of a size built from the id.

THE CURE: both sites read `TIER_LABELS` (falling back to the id as before for an id no table names). The collection's
address keeps the id (`/gallery/tier/thorp`); its line lower-cases the word ("Every public thorpe in the gallery:
settlements of thorpe scale"), as the refusal sentence does. Node imports the reader cleanly (the prerender and sitemap
scripts read the collections).

PROOF: `tests/copy/smallestSizeOneWord.test.jsx` (5 cases: the reader and the tier facts agree; every size has its
collection; each collection's title and line by the word; the Library row of a saved thorp, desk and phone, reads
"Thorpe" and never "Thorp", a metropolis "Metropolis"). RED FIRST on the parent's two sources: 3 of 5. GREEN after: 5 of
5. THE PLANT: the desk cell put back to the cased id: the desk case alone red; restored, sha256 of both files
(`25d1436e678d...`, `1a217faa2f2f...`) equal before and after. By name, green: `tierWord.census`, `lib/galleryHubs`,
`build/sitemap`, `build/prerenderRoutes`, `lib/doorsCuresSearchLines`, `settlementCardRealmName`,
`settlementCardSignals`, `libraryRowDateAndDelete`, `campaignFolderTheadA11y`, `launchLock.libraryHeaderLanding`,
`mutationCoverageManifest` (after its row, below), THE EDGE GUARD (3 of 3: NO EDGE ADDED; the Gallery's chunk already
holds the reader; the Library's is lazy). `negativeAssertionAnchor.walker`: the base's one row alone.

FILES: `src/lib/galleryHubs.js`, `src/components/settlements/SettlementCard.jsx`,
`tests/copy/smallestSizeOneWord.test.jsx` (new), `scripts/mutation-coverage-manifest.json` (one row), this STATE.

## FOR THE OWNER (old beside new, in plain words, his to strike)

| unit | where | old | new |
|---|---|---|---|
| 1 | The Compendium's front page, the tile "My Custom Content" (desk and phone) | the tile wears the gold launch look and the pill "Available at launch" | the tile wears "Under development" in the door's gold italic, the same two words its page shows; no launch look, no pill. Once the door opens, the tile wears the launch pill again until purchases open |
| 1 | The custom content page's upgrade card (seen by no one while the page's door is shut) | "Custom Compendium (Cartographer)"; its buttons wear "Available at launch" | "Custom Compendium (Cartographer) Under development"; its buttons wear no pill while the door is shut |
| 2 | The Gallery, an address that opens nothing while both share doors are shut | "This link is not available. Shared maps and campaigns are under development." | "This link is not available. If it led to a shared map or campaign, those are under development." |
| 3 | The Library with no saves (no account, or signed in with none) | above "Start from a sample": "A NOTE FROM THE SURVEYOR. Your shelves stand empty, and that is only the first morning of your survey. Every realm here began exactly where yours does now. – S." with a close button | nothing above "Start from a sample": the label, its one line and the three samples |
| 4 | A saved settlement's page, the rail's "Polish with AI" (and the samples' rail) | "5 credits · streams section by section · partial failures keep your raw draft intact" | "5 credits" |
| 4 | The edit mode's inline card "Want table-ready prose?" | "Polish this draft with AI. Costs 5 credits, streams section by section. Partial failures keep your raw draft intact, and you can revert to raw any time." | "Polish this draft with AI. Costs 5 credits." (no price handed: "Polish this draft with AI.") |
| 5 | The Gallery's collection of the smallest size (its page and the "more collections" list) | "Thorp Settlements"; "Every public thorp in the gallery: settlements of thorp scale, shared by their DMs." | "Thorpe Settlements"; "Every public thorpe in the gallery: settlements of thorpe scale, shared by their DMs." (the address stays /gallery/tier/thorp) |
| 5 | The Library's list, the size of a saved settlement of the smallest size (desk and phone) | "Thorp" | "Thorpe" |

## SIGNED BY THE SEAT (N-96)

| file | old | new | cause |
|---|---|---|---|
| `tests/ui/compendiumPanel.smoke.test.jsx` (H14) | the custom tile wears `data-skin="launch"` and the launch pill | the custom tile wears no launch skin and the door's mark; no tile wears the launch pill | the pin held the false mark unit 1 cures (N-136 point 2 (c)); both states now held by `oneDoorOneMark` |
| `tests/components/launchLock.upsells.test.jsx` (two `CustomContentUpsell` cases) | run with the registry's doors (custom content shut) | run with the custom content door opened by the one helper, as its FaithSection case already is | while the door is shut the card wears the door's mark, so the launch lock is pinned where the door is open; the shut state is `oneDoorOneMark`'s |
| `tests/helpers/doorSites/oneDoorOneMark.js` (new table, two rows) | no row for `CompendiumDashboard.jsx` or `CustomContentGate.jsx` | one row each, doors `custom-content`, cure `marked` | unit 1 made both files ask the registry and mount the mark; the sites walker counts every such file |
| `src/domain/display/guidanceRegistry.js` | the whisper `library_empty_invitation` (host `SampleDashboard`) | the row taken out, a comment in its place; the surface `library` kept, its comment re-worded | its one mount left by the chair's ruling; a registry row whose host renders nothing would red the walker, and an `UNWIRED_WHISPERS` row would let it off the guard |
| `tests/lint/guidanceOrigin.walker.test.js`, `tests/store/guidancePageOrigin.test.js` | the Library page in the loop of anchored absences, anchored by its one whisper | the Library page held EMPTY of whispers (`toEqual([])`), the loop anchored on the other pages as before; `shownOn('settlements')` still asserted | a defect of the tests' form the removed row exposes (no anchor exists on an empty page); held stronger, not weaker |
| `tests/copy/wordsBuildC.pins.test.js` RULED-7 V5 | new line `aria-label="Dismiss the note"` must stand | new line `null` (the old line "Dismiss the library note" still must not print) | the control left with its note, by the chair's ruling |
| `tests/lint/lucideTotality.test.js` (shrink-only register) | row `src/components/settlements/SampleDashboard.jsx` | the row deleted, a LEFT comment in its place | the file no longer imports lucide (its `X` left with the control); the register says delete a row when its file clears |
| `tests/components/liveFaultsMarkAndPrice.test.jsx` (b) | `/Costs 5 credits,/`, `/Costs 1 credit,/` | the paragraph's exact words, "Polish this draft with AI. Costs 5 credits." and "... Costs 1 credit." | the pin follows the ruled words |
| `src/components/settlement/AIInlineCard.jsx` (a reading, N-96 (b)) | | "Polish this draft with AI." kept before the price | the ruling names the cost sentence and what stood beside it; the cheaper reading keeps the card's first line |
| `scripts/mutation-coverage-manifest.json` | no row for `tests/copy/smallestSizeOneWord.test.jsx` | one `rationale` row in the established form (red at the parent, the plant, the standing reason) | the totality contract enumerates every test under `tests/copy`; unit 5 added the file |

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
- Unit 3: `src/components/settlements/SampleDashboard.jsx`; `src/domain/display/guidanceRegistry.js` (one whisper row
  out); `tests/copy/wordsBuildC.pins.test.js` (V5), `tests/lint/guidanceOrigin.walker.test.js`,
  `tests/store/guidancePageOrigin.test.js`, `tests/lint/lucideTotality.test.js`. A lane that adds a whisper to the
  Library page should anchor those two tests on it again.
- Unit 4: `src/copy/en.js` (`ai.inlineHint` alone), `src/components/settlement/AIInlineCard.jsx` (the paragraph),
  `src/components/organic/samples/look/LookRail.jsx` (a comment), `tests/components/liveFaultsMarkAndPrice.test.jsx`.
  The plain seat's lane holds `src/copy/en.js` too: a meeting there is line by line.
- Unit 5: `src/lib/galleryHubs.js` (the size collections' title and line; it now imports
  `src/components/new/design.js`), `src/components/settlements/SettlementCard.jsx` (two cells; it now imports the same),
  `tests/copy/smallestSizeOneWord.test.jsx` (new), `scripts/mutation-coverage-manifest.json` (one row, a file both sides
  of most merges change: take both sides' rows).

## RESUME PLAN (kept current at every push)

1. A full clone (`git fetch --unshallow origin`), `npm ci`. Read COMMON-NINETEENTH, the start file above, N-136 on the
   record, and the first screens' reader's table (`lane/first-screens-read-2026-12-14`, its STATE, rows 25, 26, 28, 29
   and ROW 8 GROWS).
2. The units in the table's order, each its own commit, pushed after each by
   `git push origin HEAD:refs/heads/lane/first-screens-words-2026-12-14` (never forced, never --no-verify, no pull
   request). Before a push that changes an import under `src`: `tests/architecture/engineCoreLazyEdge.test.js` by name.
3. DONE: units 1 to 5, all pushed. NEXT: what the chair sends by message, each as a unit; until then, closed.
