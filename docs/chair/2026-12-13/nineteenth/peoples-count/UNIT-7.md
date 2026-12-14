# PEOPLES COUNT 1, unit 7: the census of print sites

Every place under `src` that prints an office's word, an honorific or a house's name, read on `51b1991ab269`, by the
faces of N-73 point 1 (b) and (c): (1) a person's card, a list or a table; (2) with a name, or where the town's people
speak; (3) where the page itself explains and names no one; (4) an export. THE MAP FOR THE PAIRING'S BUILD; nothing of
it is built here.

## The two tables of the culture's own office words print nowhere

| table | its reader | prints today |
|---|---|---|
| `namingData.js` `titles` (27 a culture) | `pickCulturalTitle` (`src/generators/npcGenerator.js:247`) hands one to `resolveGeneratedNpcTitle` at birth; the card's title is set again after it | NOWHERE: none of the 39,101 cards of unit 3 holds one |
| `cultureOfficeTitles.js` (the offices' own titles) | `officeTitleOf`, called once (`src/domain/seat/holderOfSeat.js:136`), with no culture, to ask whether the seat's word is a crown | NOWHERE the culture's word |

THE OFFICE'S WORD THAT PRINTS TODAY, AND WHETHER IT READS THE CULTURE:

| call (file, function) | what it prints | reads the culture? |
|---|---|---|
| `src/generators/people/representatives.js` `officeTitleFor(government, tier)` | writes the holder's role at birth from `src/data/officeTitles.js` | NO |
| `src/data/officeHolderForms.js` `officeAsHeld(card, role)`, the one print door of a person's office (37 files call it: the tabs, the sheet for tonight, the dossier and the world book, the session's screen, the voices) | the stored role, or its woman's form | NO |
| `src/data/cultureOfficeTitles.js` `officeTitleOf`, `officeTitleIn`, `todayOfficeTitle` | nothing printed (above) | the culture's rows are never handed a culture |

The office's word that does print is the plain table's, by government (`src/data/officeTitles.js`, through
`officeAsHeld`): the same in every culture. IT HOLDS THREE NATIONS' OWN WORDS, "Burgomaster", "Lord Burgomaster" and
"Doge", which N-41 point 8 (b) rules never print outside their own culture; their print was not counted here.

## The honorific: where the culture's own word prints (`src/data/faceHonorifics.js`, chosen by the town's culture)

| site (file, function) | what it prints (all but the last row read the town's culture, through `honorificOfTitle`'s place) | face |
|---|---|---|
| `src/domain/people/cardDoor.js` `cardHonorificOf`, `faceNameOf` | the door: the culture's word where the face has one, else the plain word | |
| `src/components/new/npcComponents.jsx:315` (via `seatKeeperDisplay.js` `shownHonorificOf`) | the culture's word alone, before the name, on the person's card | (1) and (2) |
| `src/components/organic/proving/peopleView.js:159` | the same, the look's twin | (1) and (2) |
| `src/components/new/tabs/InstitutionsTab.jsx` (via `connectionOf`, `faceNameOf`) | the house's face: the culture's word and the name, in the house's row | (1) and (2) |
| `src/components/organic/proving/institutionsView.js` | the same, the look's twin | (1) and (2) |
| `src/domain/people/seatKeeper.js` `keeperHonorificOf`, `keeperFormOf`, `seatKeeperLineOf`, `seatKeeperStyledNameOf` | an empty seat's keeper: the culture's word in the caretaker's form ("Regent", "Acting ...") before the name | (2) |
| `src/domain/dossier/powerStrata.js:467` | the seat row's keeper sentence | (2) |
| `src/components/new/npcComponents.jsx:138` | the keeper's form on its card | (1) and (2) |
| `src/domain/people/patronage.js:271` `dmPowerViewOf`, read by `WhoRunsThisTownPanel.jsx`, `PowerRegister.jsx` (twin) and `src/pdf/lib/viewModel.js` | the keeper's form as a place in the powers' view | (1) |
| `src/domain/summary/tonightSheet.js:550` | the keeper's form on the sheet for tonight | (4) |
| `src/pdf/lib/viewModel.js` (the printed dossier) and `src/foundry/generateFoundryModule.js` (the module for a virtual tabletop, built from the same view model) | the keeper's form only; NO OTHER CARD PRINTS AN HONORIFIC in either | (4) |
| `src/generators/people/ties.js:48`, `src/domain/people/patronage.js:197` (`styledTitleOf`) | the plain styled title ("the lady"), never the culture's word | (2) |

THE PHONE'S VIEW and THE SECOND SCREEN (`src/components/session/SessionMode.jsx`) render the same cards: they print.
THE PLAYERS' PAGE (`src/components/PublicDossierView.jsx`, through `OutputContainer`): A SITE PRINTS THERE. No plain
file export was found under `src`.

## The house's name (`src/domain/display/institutionDisplayName.js`, the label seam)

THE PAIRING'S STARTING TABLE for the house's name stands in that lane's STATE (`docs/chair/2026-12-13/nineteenth/names-build/STATE.md`, its part "THE PAIRING'S STARTING TABLE", at `393f566eaef4`): pointed to, not repeated. THE NAMES' LANE HOLDS ITS OWN CENSUS (`lane/names-build-2026-12-13` at `393f566eaef4`, read by `git show` and not
changed: `tests/domain/display/houseNameCallers.scan.test.js` and its STATE): every importer of the seam reads the
culture's door or is named with why (17 named: the Compendium's two with no town, three stored sentences written at
birth, the matchers, the look's two twins), and NOTHING IS PENDING at its tip. THE DOOR IS NOT ON THIS TREE: the
names' lane is not joined, so here all 57 importers print the seam's plain display name:

| where | importers | face |
|---|---|---|
| `src/pdf/sections`, `src/pdf/lib`, `src/pdf/primitives` | 13 | (4) the printed dossier |
| `src/foundry/journalPages.js` | 1 | (4) the module |
| `src/domain/summary` (the sheet for tonight, the quick guide) | 2 | (4) and (3) |
| `src/components/new` (the tabs) | 10 | (1) and (2) |
| `src/components/organic` (the look's twins) | 8 | (1) and (2) |
| `src/components/primitives`, `src/components/interior` | 3 | (1) |
| `src/components/compendium` | 2 | (3): no town in view |
| `src/domain/display`, `src/domain/dossier`, `src/domain/traditions`, `src/domain/rumors`, `src/domain/crisis`, `src/domain/coherence` | 15 | (2) sentences, and helpers that print nothing |
| `src/generators` (stored sentences at birth) | 3 | (2), read at print |

ADDED BY THIS SEAT TO THE NAMES' CENSUS: nothing beyond the seam was found that prints a house's name and is not on its
lists; the honorific sites above are not in its scope.

## Counted by face

By file, each counted once, where most of it prints (the tabs under (1)):

| face | the honorific (culture's word) | the office's own word | the house's name |
|---|---|---|---|
| (1) a card, a list, a table | 6 (the two cards, the two house rows, the keeper's card, the powers' view) | 0 | 21 |
| (2) with a name, or the town's speech | 3 (the keeper's sentence and line; the styled titles are plain) | 0 | 18 |
| (3) the page explains, names no one | 0 | 0 | 3 |
| (4) exports | 3 (the dossier, the module, the sheet for tonight: the keeper's form only) | 0 | 15 (the dossier 13, the module 1, the sheet 1) |
