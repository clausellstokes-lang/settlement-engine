# CULTURE NAMES MEASURE 1: the report

A reader seat of the nineteenth chair. It changes no source and no test. Base: `5dc6b60bee462a0592afb2dd6589decaee9dc8a9`
(ASIAN MEASURE 1's close, read by name at seating). Every figure names the tool that took it; the tools are in `tools/`
beside this file and each runs again from the repository root. THE TABLE of question (2) is `TABLE.tsv` beside this file:
one row for a house and a culture and one for a face's title and a culture, 6,071 rows (282 houses and 185 faces, each
beside the eleven cultures, a record that names no culture, and a blend), written by `cn-table.mjs` from the proposals
held as data in `cn-proposals.mjs`. "Banked" below means the census plan's own 720 births (`censusPlan('r2')`).

## THE ONE TABLE

| question | answer, by its tool |
|---|---|
| (1) the inventory | `cn-inventory.mjs`: 282 names on 11 shelves over 180 families (Economy 80, Crafts 55, Religious 24, Infrastructure 22, Criminal 22, Government 20, Defense 19, Entertainment 16, Magic 11, Exotic 7, Adventuring 6); the chair's count holds. The seam maps 18 of them; 41 names print a shown label other than the key. 21 keys carry one world's word; the seam already prints a plain word for 11 of them; 10 still print one world's word in every culture: the charnel house (Christendom), Colosseum/arena and Gladiatorial school (Rome), Druid Circle and Bardic college (the Celtic world), Coaching inn, Alehouse, Ale house (England), Free company hall (14th-century Europe), Opera house (Italy). The rest are plain or the game's own. The services table holds 299 keys; its 43 that are no catalogue name are menus a house resolves to and never print as a house's name; 2 service names are house names ("Weekly market", "Black market bazaar"). Of 185 face titles, 6 print one world's word (the lanista, the doge, the impresario, the alewife, the castellan, the horse-coper) and 7 honorific pools hold one (Infirmarian, Minstrel and Bard, Leech, Cunning-Man, Bailiff, Seneschal, Lord Mayor). |
| (2) the table | `cn-table.mjs`: every cell PROPOSED, RULED or TODAY by a stated rule. Changed house cells: South Asian 24, East Asian 16, Arabic 18, Steppe 12, Mesoamerican 15 (each with "Grove Circle", RULED at N-6 point 3); Germanic 12, Latin 12, Celtic 10, Norse 9, Slavic 3, Greek 14; none for a record with no culture or a blend. Changed face cells: 14, 13, 14, 13, 13 in the five; 5, 1, 2, 2, 2, 3 in the six. THE SIX, read by their own profiles: only the Germanic-inspired (parish observance, saints) and the Slavic-inspired (temples or churches) name a church; the Latin, Celtic, Norse and Greek profiles are not churches' worlds, yet the church-word gate holds the church's words in all six. A BLEND reads, through that gate, as one of the five; no control offers one today. |
| (3) collisions and order | `cn-collisions.mjs` over all 6,071 rows, exit 0: no two houses of one tier block print one name in one culture, on the shown name or the label; no changed name equals another house's key or label, a services key, or a service's name (the one that did, Celtic "Sanctuary", a service of the great houses, was replaced by the profile's "Sacred enclosure"); no two faces of one tier print one title. One note, not a clash: U1's door prints "the head monk" for both the abbot and the senior abbot, on two rungs that never stand together. A-to-Z: 9 to 20 changed houses move letter per culture; a search for the old word ("worship", "colosseum", "ale") no longer finds the house. |
| (4) the reach | (a) `cn-reach.mjs`: 55 source files call the seam (and 5 more on the look's lane); the dossier's screen, the print and the export hold the record or can be handed it; the Compendium and the generate panel cannot (no town in view); the generate panel's services toggles print the catalogue's raw key today, past the seam. (b) `cn-scan.mjs` over the banked 720: a renamed house is named inside a stored sentence along 20 paths, chiefly the NPC goals (278 strings), the record's house descriptions (306), the services' lines (115), the quarter names ("Alehouse & Common", 38) and the structural positions (15); each is read at print, nothing stored moves. (c) `cn-lines.mjs`: of 356 lines that belong to the 28 renamed houses, 99 carry the old word; the church twins hold 11 of them. (d) the look's 5 twins, 9 call sites, named for the joiner. (e) the print holds the print's record at its root. |
| (5) the weight | `cn-scan.mjs`: a renamed house stands in South Asian 74 of 74 towns, East Asian 66 of 67, Arabic 60 of 60, Steppe 60 of 82, Mesoamerican 52 of 55, Germanic 66 of 69, Latin 58 of 63, Celtic 59 of 61, Norse 58 of 58, Slavic 7 of 64, Greek 67 of 67; a renamed face in 4 to 50 towns a culture. By house and tier below. |
| (6) the proposal | Nine units in order, each red first, nothing stored moved: CN-1 the door as a table keyed by house and culture (SOUTH ASIAN BUILD 2's twin, reshaped as N-8 point 8 rules); CN-2 the table whole by test; CN-3 the collision guard; CN-4 the walker and the veil's forms; CN-5 the stored sentences read at print; CN-6 the gate keyed by culture, and the blend read one way; then the rows as data, shelf by shelf: CN-7 the houses of worship and the dead, CN-8 the houses of drink, the road, the market and the water, CN-9 the houses of play and arms, with the faces and the lines that carry each old word. |

## (1) THE INVENTORY

**The catalogue** (`cn-inventory.mjs`, reading `institutionalCatalog.js`, the seam, `institutionServices.js`,
`faceHonorifics.js`, `holderTitleForms.js` and `poolMap.js`). 282 names, 180 families, the shelves as the one table
gives them. Each name, its tiers, its face and its shown label are in `TABLE.tsv` (columns `stored`, `tiers`,
`today_label`, `today_shown`).

**Whose word each name is.** The 21 keys that carry one world's word, with what prints today in every culture:

| world | keys | prints today |
|---|---|---|
| Christendom | Access to parish church; Parish church; Parish churches (2-5), (10-30), (50-100+) | Access to a house of worship; House of worship; Houses of worship (the seam) |
| Christendom | Cathedral (10,000+ only); Great cathedral | Great temple; Grand temple (the seam) |
| Christendom | Monastery or friary | Monastic house (the seam) |
| Christendom | Parish burial grounds | Burial grounds (the seam) |
| Christendom | Burial grounds and charnel house | as stored: the charnel house is Europe's rite |
| England | Lord's reeve; Village reeve | Lord's overseer; Village overseer (the seam) |
| England | Coaching inn; Alehouse; Ale house | as stored |
| Europe, 14th century | Free company hall | as stored |
| Rome | Colosseum/arena; Gladiatorial school | as stored |
| the Celtic world | Druid Circle; Bardic college | as stored |
| Italy | Opera house | as stored |

The other 260 names are plain English for a function (the trades, the markets, the mills and bakers, the law's and the
lord's houses, the watch, the garrison, the walls) or the game's own (magic, the exotic, adventuring, the thieves' and
assassins' guilds, the underground city). Three plain words were weighed and kept: "Almshouse" and "Workhouse" (alms and
compulsory labour for the poor are every world's, and the words are plain English), and "Rookery", which the catalogue
writes as a loft of message birds, not a slum.

**The services** (`institutionServices.js`). 299 keys. 43 are no catalogue name ("Church/Temple", "Monastery",
"Hospital", "Arena", "Grove Shrine" ...): menus a house resolves to (`resolveServiceCatalogKey`); none prints as a house's
name (the generate panel prints `catalogNames[0]`, a catalogue key; the narratives step reads the key only). Two service
names are house names and print as a row under another house: "Weekly market" under Market square, "Black market bazaar"
under Underground city. The seam's own guard counts the services keys among the names a label may not equal.

**The faces.** 185 titles and the seat. A card's printed title is its stored holder's form (`holderTitleForms.js`), read
through U1's door in the five (`titleShownIn`); its honorific is the registry's pool, or the culture's overlay
(`FACE_HONORIFICS_BY_CULTURE`). The plain words of CULTURE-TRUE 127 already stand for the dean, the bishop, the
hospitaller and the reeve's three. One world's word prints today in every culture for: the lanista (Rome), the doge
(Venice), the impresario (Italy), the alewife and her man's form the brewster (England), the castellan (Europe's
castle), the horse-coper (English dialect). Honorific pools with one world's word: the hospitaller's "Infirmarian" (a
monastery's office), the musician's "Minstrel" and "Bard", the healer's "Leech", the hedge wizard's "Cunning-Man", the
lord's appointee's "Bailiff", the steward's "Seneschal", the mayor's "Lord Mayor". The overlay of 2026-11-08 already
gives eleven cultures some words of their own (Raja, Khan, Emir, Jarl, Imam, Purohit, Shaman ...).

## (2) THE TABLE

`TABLE.tsv`, one row for a house and a culture: `kind`, `culture`, `shelf`, `stored`, `tiers`, `today_label`,
`today_shown`, `cell`, `proposed_label` (the seam's label form, keeping a count where the seam keeps one),
`proposed_shown` (stripped as `institutionHouseLabel` strips), `rule`, `reason`. A TODAY cell names its rule:

| rule | meaning |
|---|---|
| PLAIN | plain English for a function that world had; reads true and stays |
| GAME | the game's own house; no world's word |
| SEAM | the seam's neutral label of 2026-09-18 already reads true in this world |
| NOCOUNTER | no counterpart in that world; keeps the neutral name; the house standing there is a roster question, named and not a name |
| STAPLE | the mill and the Bakers: plain; where they stand goes by the bread share (the staple lane's U5), and the miller's face by culture is the South Asian builder's (E-150 (b) U6) |
| OWNER0918 | in the six, the church family kept as today until the chair rules |
| NEUTRAL, BLEND | a record that names no culture, and a blend: the seam's label (N-8 point 4 (a)) |

**THE FIVE** (pushed first, `8c517991f`):

| house (stored) | South Asian | East Asian | Arabic | Steppe | Mesoamerican |
|---|---|---|---|---|---|
| Parish church; (2-5), (10-30), (50-100+); Access to | Temple(s); Access to a temple | the same | Prayer hall(s); Access to a prayer hall | today's | Temple(s); Access to a temple |
| Cathedral (10,000+ only); Great cathedral | today's (Great temple, Grand temple) | today's | Great prayer hall; Grand prayer hall | Great sanctuary; Grand sanctuary | today's |
| the burial rungs | Cremation ground (T, H, V), Cremation grounds (W), Great cremation grounds (C), Cremation and burial grounds (M) | Great burial grounds (C) | the same | Burial mounds (V, W); Great burial grounds (C) | Great burial grounds (C) |
| Druid Circle | Grove Circle (RULED) | the same | the same | the same | the same |
| Alehouse; Ale house | Toddy shop | Wine shop | Date-wine house | Koumiss house | Pulque house |
| Coaching inn | Relay inn | Relay inn | Relay inn | Relay inn | today's (no counterpart) |
| Market square; Multiple market squares; Daily markets; District markets (5-10) | Bazaar(s); Daily bazaars; District bazaars (5-10) | Market ward(s) | today's | today's | Market plaza(s) |
| Aqueduct or water system | Tanks and water channels | today's | Water channels and cisterns | today's | today's |
| Free company hall | Mercenary hall | the same | the same | the same | the same |
| Opera house | Hall of music and dance | today's | Hall of music | today's | today's |
| Bardic college | College of music | College of music | College of music | today's | House of song |
| Gladiatorial school | Wrestling school | Martial school | School of arms | Wrestling school | Warriors' school |
| Colosseum/arena | Great arena | Great arena | Great arena | Great arena | Great ballcourt |

Each word is set against the profile's own lines (the table's `reason` cites them): the South Asian "temple tanks and
bazaars", "tanks ... water channels"; the East Asian "temple, shrine", "wards"; the Arabic "daily observance",
"waterworks", "dates"; the Steppe "major sanctuaries anchor regional gatherings", "ancestor", "fermented drinks"; the
Mesoamerican "neighborhood temples", "broad market plaza". Where a world did not bury its dead: the South Asian, which
burned most of them, takes the cremation ground; the Mesoamerican burned some and buried some, and its plain burial words
stand. "Arena" alone is a services key, so the great arena keeps an adjective. The Arabic houses of worship take "prayer
hall", the chair's own example, and not the living faith's word; the face's overlay there ("Imam") is the owner's word
of 2026-11-08 and stands.

**The faces in the five**, with their houses: the lanista (the wrestling master, the master of arms, the master of
youths), the alewife (the toddy seller, the wine seller, the date-wine seller, the koumiss maker, the pulque seller),
the coaching-inn keeper (the relay-inn keeper), the impresario (the master of the hall), the Mesoamerican college master
(the master of song) and arena master (the ballcourt master). By their own word: the doge (the first citizen), the
castellan (the keeper of the citadel, by U3's mechanism; East Asian "the commandant", EA-4's register), the horse-coper
(the horse-dealer). Honorifics only, the plain form of the pool: the hospitaller, the musician, the healer, the hedge
wizard, the lord's appointee, the steward, the mayor (the office word itself is EA-4's and CULTURES MEASURE 2's).
Named for other units and not proposed: the miller (U6), the abbot, the senior abbot, the archdruid, the grove elder
(U1), the dean and the bishop (127), the overlay's priest, headman, monarch, governor and garrison commander.

**NO COUNTERPART, kept and named as roster questions** (the cultures' readers' and builder's, not names): in the
Mesoamerican world no sheep, dairy, horse, pack animal, iron, malt, grape, barrel, mill-sawn timber, peat, glass or
press (the Shepherd, the Dairy farmer, the stables, the Coaching inn, the Caravanserai, the smiths, the Maltster, the
Vintner, the Cooper, the sawmills, the Peat cutter, the glassmakers, the Printing house); peat nowhere outside the six's
north; malt for ale not in the South Asian, Arabic or Steppe worlds; grapes not on the steppe.

**THE SIX, the record that names no culture, and the blend.**

| house (stored) | Germanic | Latin | Celtic | Norse | Slavic | Greek |
|---|---|---|---|---|---|---|
| the house of worship's five rungs | Church(es); Access to a church | Temple(s) | Sacred enclosure(s) | Temple(s) | today's | Temple(s) |
| Cathedral; Great cathedral | Cathedral; Great cathedral | today's | Great sanctuary; Grand sanctuary | today's | today's | today's |
| Lord's reeve; Village reeve | Lord's reeve; Village reeve | today's | today's | today's | today's | today's |
| Burial grounds and charnel house | today's | Great burial grounds | the same | the same | today's | the same |
| Druid Circle | Grove Circle | Grove Circle | today's (its own) | Grove Circle | Grove Circle | Grove Circle |
| Alehouse; Ale house | today's | Wine shop | today's | today's | today's | Wine shop |
| Market square; Multiple market squares | today's | Forum; Forums | today's | today's | today's | Agora; Agoras |
| Bardic college | today's | College of music | today's (its own) | today's | today's | College of music |
| Gladiatorial school | Fencing school | today's (its own) | School of arms | School of arms | School of arms | Wrestling school |
| Colosseum/arena | Great arena | today's (its own) | Great arena | Great arena | Great arena | Great arena |

THE ANSWER, beside the owner's word of 2026-09-18 and the stored lines. The owner's word took one setting's
Christendom off a roster that printed it for every setting. A table keyed by culture prints a culture's word only in
that culture's towns, so it does not breach that word. Read by their own profiles:
- **Slavic** ("formal temples or churches"): today's neutral labels read true. Kept.
- **Germanic** ("Parish observance coexists with household customs, saints"): its own word is the church's, the
  cathedral's and the reeve's. Putting them back in this one culture is the owner's call, which the chair puts to him or
  declines; the table proposes them, with the faces (the reeve, the dean, the bishop), so the cells exist either way.
- **Latin** (formal priesthoods, civic cult; the overlay's Pontifex), **Norse** (formal sanctuaries; the overlay's Godi)
  and **Greek** (sanctuaries, oracles, patron cults; the overlay's Hierophant): temples, not churches. The neutral label
  reads true; "Temple" reads truer.
- **Celtic** (sacred enclosures, groves, learned keepers): the profile's own words, "Sacred enclosure" and "Great
  sanctuary". The druid and the bard are this world's and stay here alone.
- **THE STORED LINES DISAGREE WITH FOUR OF THE SIX.** The gate (`churchWordCultures.js :: CHURCH_WORD_CULTURES`) holds the
  church's words for all six, so a Latin, Celtic, Norse or Greek town prints "the parish priest", "tithes" and "the
  cathedral bell tower" against its own profile. Only the Germanic and the Slavic profiles name a church. The leaf's plain
  words (temple, priest, offerings) read true in the other four.

**A record that names no culture** prints the seam's label on the roster and keeps the stored church words in lines (the
gate holds them for no culture). The neutral labels are the owner's 2026-09-18 law for exactly this record, and stay.

**A blend (`mixed`).** `resolveSettlementCulture` returns `mixed` (the config's culture, or `culturalIdentity.key`); the
two source traditions sit on `culturalIdentity.sourceKeys`. No control offers a blend (`worldFactOptions.js :: CULTURES`
holds the eleven) and no banked birth is one, so it is latent. TODAY, run through the gate and the leaf: the roster
prints the seam's label, but the gate reads `mixed` as not held, so a blend prints the five's plain words in lines and
titles even when both its keys are European ("the head monk", "said by an officiant", "grove keepers"). So does the legacy
alias `mediterranean`, which the profiles map to Latin but the gate does not. N-8 point 4 (a) prints the seam's label for
a blend; the gate does not agree with it (see THE CHAIR'S RULINGS MET).

## (3) COLLISIONS AND ORDER

`cn-collisions.mjs` over `TABLE.tsv`, every culture, exit 0:

| culture | changed houses | same-town clashes | equal to a key, label, services key, service name | face clashes | A-to-Z moves |
|---|---|---|---|---|---|
| south_asian | 24 | 0 | 0 | 0 | 20 |
| east_asian | 16 | 0 | 0 | 0 | 13 |
| arabic | 18 | 0 | 0 | 0 | 15 |
| steppe | 12 | 0 | 0 | 0 | 9 |
| mesoamerican | 15 | 0 | 0 | 0 | 12 |
| germanic | 12 | 0 | 0 | 0 | 8 |
| latin | 12 | 0 | 0 | 0 | 11 |
| celtic | 10 | 0 | 0 | 0 | 7 |
| norse | 9 | 0 | 0 | 0 | 8 |
| slavic | 3 | 0 | 0 | 0 | 3 |
| greek | 14 | 0 | 0 | 0 | 13 |

- "Same town" is one tier block of the catalogue: each block is complete, so two names in one block can stand together.
  Two rungs of one family may print one word (the South Asian thorp and village both "Cremation ground"): they never stand
  in one town.
- The guard reads service NAMES as well as the services keys: the first Celtic word, "Sanctuary", equalled a service of
  the cathedral rungs and of the "Church/Temple" menu, and was replaced.
- A-to-Z: a list ordered by the printed name moves the house ("House of worship" from H to T, "Colosseum/arena" from C
  to G); a search for the old word finds nothing ("worship", "colosseum", "gladiatorial", "ale", "coaching", "charnel",
  "druid", "bardic", "opera", "square"), and a search for the new word finds the house only where the door prints it.
  Both follow N-8 point 4 (b): order and search read the printed name; ids, keys and anchors stay on the stored one.

## (4) THE REACH

**(a) Every site that prints a house's name** (`cn-reach.mjs`, then read by hand). 55 files call the seam.

| reach | files |
|---|---|
| HOLDS THE RECORD | the dossier's tabs and panels (`SummaryTab.jsx`, `InstitutionsTab.jsx`, `DefenseTab.jsx`, `EconomicsTab.jsx`, `ResourcesTab.jsx`, `ViabilityTab.jsx`, `WhoRunsThisTownPanel.jsx`, `InteriorView.jsx`, the organic ledgers), the dossier's search (`dossierSearch.js`), the quick guide and the tonight sheet, the Foundry export (`journalPages.js`), the print at its root (E-157 point 2) |
| CAN BE HANDED IT | the leaves those pages call with houses alone: `EntityLink.jsx`, `InstitutionLink.jsx`, `npcComponents.jsx`, `serviceComponents.jsx`, `SupplyChainsPanel.jsx`, `chainHouses.js`, `chainNeedShown.js`, `defenseDisplay.js`, `dossierViewModel.js`, `engineKeysInText.js`, `impairedListShown.js`, `incomeDisplayName.js`, `institutionProfile.js`, `institutionSentenceNoun.js`, `resourceDisplayName.js`, `validationOnPage.js`, `pageCensusFindings.js`, `entityLinks.js`, `crisisHooks.js`, `traditionDescription.js`, and the print's sections and libraries (`Institutions.jsx`, `Services.jsx`, `NotableNPCs.jsx`, `CrisisSections.jsx`, `DefenseSecurity.jsx`, `EconomicsTrade.jsx`, `HistoryFounding.jsx`, `ViabilityAssessment.jsx`, `WhoRunsThisTown.jsx`, `SupplyChainFlow.jsx`, `headlines.js`, `viewModelBodySlices.js`, `EntityRef.jsx`) |
| CANNOT (a browse with no town in view prints the neutral name) | the Compendium (`CatalogTabs.jsx`, `institutionSearchEntries.js`); the generate panel's services toggles (`ServicesTogglePanel.jsx`, which can be handed the culture the config names, where it names one) |
| WRITES A STORED SENTENCE (never the culture's name) | `viability.js`, `people/goals.js`, `resourceGenerator.js`, `goalFamilies.js` |
| LISTS A HOUSE'S PRINTED FORMS FOR A VEIL | `galleryVeil.js`, `playersFeedAtRest.js` |

- SOUTH ASIAN BUILD 2's STATE names where "Druid Circle" printed over its 120 births: Systems/Institutions,
  Systems/Services, Systems/Power, World/NPCs, Print/Institutions, Print/Notable NPCs. They are among the rows above.
- A FINDING, pre-existing: the generate panel's services toggles print the catalogue's raw key ("Parish church",
  "Cathedral (10,000+ only)", "Monastery or friary") as each group's heading, past the seam (read in its source: `catName = catalogNames[0]`). It is a reachable page (no
  closed door).
- A FINDING ON THE VEIL WAS SENT TO THE CHAIR BY MESSAGE. What the door's unit must guarantee: every form the door
  prints for a house stands wherever a withheld house's forms are listed, proved red first.

**(b) The stored sentences that name a renamed house** (`cn-scan.mjs` over the banked 720; a string is a sentence where
it holds more than the name, a reference where it is the name alone). Sentences, by path, strings and the towns of each
culture's renamed houses:

| path | strings | what it is |
|---|---|---|
| `npcs[].goal` | 278 | the goal that names the house ("Leave more money at the alehouse ..."), written through the seam (`people/goals.js`) |
| `institutions[].desc` | 306 | the house's description as stored on the record ("A walk of a few miles to the village house of worship ...") |
| `availableServices.equipment[]` | 115 | a service's line copied onto the record ("Each district has its own market square ...") |
| `spatialLayout.quarters[]` | 38 | a quarter's name made from a house ("Alehouse & Common") |
| `npcs[].structuralPosition` | 15 | "... more disputes now end at the house of worship ..." |
| `economicViability.suggestions[]`, `.issues[]` | 12, 7 | the viability lines naming houses (`viability.js`) |
| `arrivalScene` | 7 | the cathedral in the arrival (Germanic 4, Celtic 2, Steppe 1) |
| `npcs[].secret`, `history.historicalCharacter`, `npcs[].activeConstraint` | 5, 5, 3 | an opera house, a house of worship |
| `generationCoherenceReceipt.repairs[]` | 18 | the receipt ("Colosseum/arena requires ...") |
| `simulationTrace[].causes[]` | 2,480 | engine keys ("processor.Parish church"), not sentences; where a trace prints was not traced here |

References (the name alone) stand on the cast's cards (`npcs[].institution`, 1,753), the services' rows
(`availableServices.*[].institution`), the chains (`economicState.activeChains[]`), the quarters' landmarks and the
crisis cast: each prints through the seam today and takes the door where it prints. HOW A SENTENCE PRINTS THE CULTURE'S
NAME WITH NOTHING STORED MOVED: the generators write the seam's label (lower-cased as a noun where a sentence wants one),
so the door's twin of `houseLabelsInText` replaces each spelling of a house the town holds by the culture's name at
print, longest first, as the seam already does for a count. A quarter's name and an NPC's goal take the same reading.

**(c) The lines that carry a house's old word** (`cn-lines.mjs`): of 356 lines that belong to the 28 renamed houses
(catalogue descriptions, variants and late siblings, services' names and lines, tags), 99 carry the word the renaming
leaves; the church twins (`institutionDescChurchTwins.js`) already hold 11 of them. The most: Coaching inn 11 ("coach"),
Gladiatorial school 10, Multiple market squares 8, Bardic college 7, the burial rungs 5 or 6 each ("buried", "grave",
"charnel"), Colosseum/arena 5, Ale house 5. A row's lines are twinned in the row's own unit, as the church's were.

**(d) The look's twins** (`lane/dossier-look-houses-2026-12-11` at `5ccbf2e902`, read by `git grep`, never picked): 5
files print a house's name through the seam (`InstitutionsRoll.jsx` 1, `PowerRegister.jsx` 3, `institutionsView.js` 1,
`powerView.js` 2, `servicesView.js` 2), named for the joiner; N-10 point 6 already tells the look they take the door at
the join. That lane does not hold U1's leaf: the join meets both.

**(e) The print** runs in its own worker and reads `domain/display/*`; it is handed the print's record at its root, so
its sections can be handed it. The door belongs in `domain/display/` and imports no catalogue (the seam's own law: no
`src/data/*` in the first-paint chunk).

## (5) THE WEIGHT

Over the banked 720 (`cn-scan.mjs`): towns where a renamed house stands, and where a renamed face sits, by culture.

| culture | births (T/H/V/W/C/M) | a renamed house | a renamed face |
|---|---|---|---|
| south_asian | 74 (14/8/13/16/11/12) | 74 | 34 |
| east_asian | 67 (10/7/14/10/8/18) | 66 | 35 |
| arabic | 60 (10/12/9/15/7/7) | 60 | 34 |
| steppe | 82 (14/11/10/13/16/18) | 60 | 50 |
| mesoamerican | 55 (13/8/8/5/13/8) | 52 | 29 |
| germanic | 69 (16/13/8/12/9/11) | 66 | 34 |
| latin | 63 (12/14/11/8/13/5) | 58 | 7 |
| celtic | 61 (8/8/16/11/12/6) | 59 | 5 |
| norse | 58 (6/13/8/11/7/13) | 58 | 10 |
| slavic | 64 (11/14/13/7/13/6) | 7 | 4 |
| greek | 67 (6/12/10/12/11/16) | 67 | 15 |

By house and tier (towns; T thorp, H hamlet, V village, W town, C city, M metropolis), the five:
- **South Asian**: the house of worship T10 H8 (access), V13, W16, C11, M12; the burial rungs T14 H8, V13, W16, C11, M12;
  Market square W16, Multiple market squares C11 M12, Daily markets C11, District markets M12; Aqueduct C11; Coaching inn
  W3 C7 M9; Bardic college C6 M10; Colosseum M11; Gladiatorial school M9; Opera house M5; Ale house V3; Free company hall
  W1; Druid Circle V1.
- **East Asian**: the house of worship T9 H7, V14, W10, C8, M18; Market square W10, Multiple market squares C8 M18;
  Coaching inn W3 C3 M14; Bardic college C4 M15; Colosseum M14; Gladiatorial school W1 C2 M12; the charnel rung C8; Ale
  house V6, Alehouse H1; Free company hall W1.
- **Arabic**: the house of worship T10 H12, V9, W15, C7, M7; Cathedral C2, Great cathedral M6; the charnel rung C7;
  Aqueduct C7; Coaching inn W3 C4 M5; Gladiatorial school W1 C2 M5; Bardic college C2 M5; Colosseum M6; Opera house M4;
  Alehouse H4; Free company hall W4.
- **Steppe**: Colosseum M17; the charnel rung C16; Great cathedral M15, Cathedral C5; Parish burial grounds W13,
  Graveyard V10; Coaching inn W1 C8 M13; Gladiatorial school W1 C2 M11; Ale house V4, Alehouse H3; Free company hall W2.
- **Mesoamerican**: the house of worship T10 H8, V8, W5, C13, M8; Market square W5, Multiple market squares C13 M8; the
  charnel rung C13; Bardic college C8 M7; Gladiatorial school C4 M4; Colosseum M5; Ale house V3, Alehouse H2; Druid Circle
  V1.

The six, by house, in `TABLE.tsv`'s cultures through the same tool: the house of worship in every Germanic, Latin,
Celtic, Norse and Greek town; Colosseum/arena M4 to M15 and Gladiatorial school in 4 to 11 towns a culture; the market
squares in Latin (W8, C13 M5) and Greek (W12, C11 M16); the drink in Latin (H5, V2) and Greek (H3, V1). The faces: the
castellan in 14 to 25 towns of each of the five, the coaching-inn keeper in 12 to 22, the lanista in 4 to 15 of every
culture but the Latin, the Germanic dean in 32 and bishop in 12.

## (6) THE PROPOSAL: A BUILDER'S UNITS, IN ORDER

Each red first; nothing stored moves; an old town is read and never rewritten; every new word old beside new in the
builder's STATE, the owner's to veto. A mechanism is keyed by culture from its first commit (N-8 point 6 (b)).

1. **CN-1, THE DOOR.** One function that takes the house (or its name) and the record and returns the culture's name
   where the table holds a cell, else the seam's label as today; and its house-label form (the seam's strip and plural
   after it). The table is data keyed by stored name and culture, its rows from `TABLE.tsv`. A record with no culture
   and a blend print the seam's label until CN-6 rules the blend. RED: "Parish church" in a South Asian record prints
   "House of worship" where the arm expects "Temple". LANE: SOUTH ASIAN BUILD 2, whose thin twin in
   `churchLinesElsewhere.js` IS this door (N-8 point 8 (a)); it is reshaped as the table in a commit apart.
2. **CN-2, THE TABLE WHOLE BY TEST.** A walker that re-derives every catalogue name (as the seam's own test does) and
   reds where a name lacks a cell in a culture (TODAY by a named rule counts as a cell). The staple lane's new huller row
   (its U5) joins the table at the join, its cells TODAY until ruled.
3. **CN-3, THE COLLISION GUARD.** Per culture: no two names of one tier block print one shown name or label; no printed
   name equals another house's key or label, a services key or a service's name; no two faces of one tier print one
   title. `cn-collisions.mjs` is its specification.
4. **CN-4, THE WALKER AND THE VEIL.** A source scan over the seam's callers: every print site that holds or can be
   handed the record reads the door, the rest listed by name (the Compendium, the generate panel). In the same unit, the
   guarantee of (4) (a): every form the door prints stands wherever a withheld house's forms are listed, red first.
   Then the print sites move to the door, batched by directory, each batch its own commit.
5. **CN-5, THE STORED SENTENCES.** The door's twin of `houseLabelsInText`: at print, a stored sentence naming a house
   the town holds reads the culture's name (the goals, the structural positions, the secrets, the constraints, the
   history line, the viability lines, the quarter names, the record's descriptions). Its proof counts the sentences it
   moves over the 720, by path, against (4) (b).
6. **CN-6, THE GATE BY CULTURE.** `CHURCH_WORD_CULTURES` becomes a cell of the same table: the church's words held where
   the chair rules (by the profiles, the Germanic and the Slavic), the leaf's plain words elsewhere. The blend read one way
   by the door and the gate (the chair's ruling, below). The alias resolved through `resolveCultureProfileKey` before the
   gate reads it.
7. **CN-7 TO CN-9, THE ROWS, shelf by shelf, each culture's words as data,** each with its faces and its lines of (4) (c)
   twinned in the same unit: CN-7 the houses of worship and the dead (the church family, the cathedral rungs, the burial
   rungs, Druid Circle); CN-8 the houses of drink, the road, the market and the water (the drink, the Coaching inn, the
   markets, the water system, the Free company hall); CN-9 the houses of play and arms (Opera house, Bardic college,
   Gladiatorial school, Colosseum/arena). The faces' honorifics go into the culture overlay (`FACE_HONORIFICS_BY_CULTURE`);
   their titles through U1's door (`titleShownIn`), keyed by culture. The castellan goes with U3; the East Asian office
   words with EA-4; the miller with U6.

FILES ANOTHER LANE IS WRITING: `churchLinesElsewhere.js`, `churchWordCultures.js` and `faceHonorifics.js` (SOUTH ASIAN
BUILD 2: U1b to U3); `institutionalCatalog.js` (the staple lane: `worksStaple`, the huller row); the look's
`organic/proving/*` twins (LOOK HOUSES 11). The seam's own file and its callers are edited by no unit above until CN-4's
batches, which a joiner must see beside the look's lane.

## THE CHAIR'S RULINGS MET, JUDGED (COMMON point 13)

- **N-8 point 4 (a), a blend prints the seam's label: RIGHT for the house's name, BUT THE GATE DISAGREES TODAY**, and
  the twin of N-6 point 3, read through the gate, would print "Grove Circle" in a blend. One reading must give way.
  PROPOSED: the door and the gate read a blend by its two keys: a culture's word where both keys print the same word,
  else the seam's label; the church's words held where both keys hold them. The plainer alternative: the gate holds a
  blend as it holds a record with no culture. The chair rules either; today no control makes a blend.
- **The gate's six (`CHURCH_WORD_CULTURES`), carried by N-8 point 4 (h) and E-150: WRONG FOR FOUR OF THE SIX** by their
  own profiles: the Latin, Celtic, Norse and Greek towns print the church's stored words against profiles that name
  temples, sanctuaries, groves and oracles. CN-6 cures it once the chair rules.
- **N-8 point 4 (c), "a service row"**: the seam's test reads the services keys; the guard should read the services'
  names as well (the Celtic "Sanctuary" case). Proposed in CN-3.
- **E-150 point 3 (c), narrowed by N-8 point 5: RIGHT.** Of the generic houses, the brewery and the vintner stay plain; the
  colosseum, the gladiatorial school, the opera house and the bardic college print another world's word outside it.
- **N-8 point 4 (e), never a living faith's term**: the houses keep it. The overlay of 2026-11-08 prints two living
  faiths' words for the priest (Imam, Purohit); that is the owner's own word and stands, named here only.
- **N-10 point 2**: the citation corrected as noted at seating. RIGHT.

## FOR THE OWNER'S SIGNING

Nothing: a reader signs nothing and moves no figure. Every proposed word is a new wording under the owner's veto. The
Germanic church's, cathedral's and reeve's words are his call under his word of 2026-09-18.

## APPENDIX: THE TOOLS AND HOW THEY RAN

From the repository root, after `npm ci`, scratch outside the repository, in this order (each exited 0):
1. `node docs/chair/2026-12-13/nineteenth/culture-names-measure/tools/cn-inventory.mjs <s>/inventory.json`: the counts of (1).
2. `node .../tools/cn-table.mjs docs/chair/2026-12-13/nineteenth/culture-names-measure/TABLE.tsv all`: 6,071 rows
   (`five` wrote the first push's 2,335).
3. `node .../tools/cn-collisions.mjs <TABLE.tsv>`: (3); exits 1 on a collision.
4. `node .../tools/cn-reach.mjs --lines`: (4) (a), its first read; the report's classes are that read checked by hand.
5. `node .../tools/cn-lines.mjs <TABLE.tsv>`: (4) (c).
6. `node .../tools/cn-scan.mjs <TABLE.tsv> <s>/scan720.json r2` (about 90 seconds): (4) (b) and (5) over the banked 720.
7. The blend's reading, run once by hand: `churchWordsHeld`, `titleShownIn` and `churchLineShown` over a record of
   culture `mixed` (keys germanic and latin), one of no culture, one Germanic, one `mediterranean`.
8. `git grep` over the look's tip `5ccbf2e902` for its twins (4) (d).

## THE FURTHER UNIT: THE CHAIR'S RULING ON THE FIVE (N-11 point 5), WHAT FOLLOWED

The ruling reached this seat after its close and binds it as a further unit (COMMON point 12). `TABLE.tsv` is written
again from `cn-proposals.mjs`; `cn-collisions.mjs` over it exits 0 in every culture.

- **(b) THE HOUSE OF DRINK, the chair's words:** Palm-wine house, Wine house, Date-wine house, Mare's-milk house,
  Agave-wine house (PROVISIONAL); their sellers as faces. The Latin and Greek "Wine shop" of this report takes "Wine
  house" by the same reading.
- **(c) JUDGED AGAIN.** Opera house: Steppe "Hall of music", Mesoamerican "Hall of dance" ("House of song" is the
  college's). Bardic college: Steppe "College of music". Vintner: South Asian "Palm-wine maker", Mesoamerican "Agave-wine
  maker" (PROVISIONAL with the drink); Steppe has no wine (NO COUNTERPART); Arabic and East Asian keep it (grape wine was
  known there). Workhouse: "Labour house" in the five; the six keep it (the workhouse stood across that world). Rookery:
  "Message loft" in all eleven: the catalogue's house is a loft of message birds, so the slang is not the catalogue's
  sense, but the word carries it and the plain name serves. OFFICE: Mayor and council, Lord's steward, Lord's appointee,
  Noble governor, Town hall, City hall, Royal seat, Palace/government complex take a cell OFFICE in the five, following
  EA-4, SOUTH ASIAN BUILD 2's U3, or CULTURES MEASURE 2's register; today's label until ruled.
- **(d) NO COUNTERPART, towns by tier** (`cn-scan.mjs`, the banked 720): Mesoamerican Cooper W1 C10 M8, Blacksmiths W2
  C13 M8, Sawmill (commercial) C10 M6, Glassmakers C6 M7, Stable district C6 M6, Coaching inn C5 M6, Printing house W1
  C4, Blacksmith V3, Shepherd collective T3, Dairy farmer H2 V1, Stable master V2, and one town each for the part-time
  smith, the Caravanserai, the Pack animal trader, the Glassblower and the Sawmill; Steppe Vintner W1 C7 M15, Peat cutter
  H2, Maltster H1; Arabic Maltster H1, Peat cutter H2; South Asian Peat cutter H1, Maltster V1; East Asian Peat cutter H1
  V4.
- **(e) A NAME IS BUILT WITH ITS LINES: the count of towns** (`cn-scan.mjs :: oldLineTowns`, per culture and renamed
  house: towns whose stored description, or whose services' names and lines, carry the word the renaming leaves or the new
  name denies). The most, by culture: South Asian Multiple market squares 23 and 23, Burial ground's services 22, Vintner's
  description 21 (grapes), Coaching inn 19 and 15, Parish burial grounds 16 and 16, Bardic college 16, Graveyard 10 and 13;
  East Asian Multiple market squares 26, Coaching inn 20, Bardic college 19, Gladiatorial school 12 and 15, Colosseum 14;
  Arabic Coaching inn 12 and 7, Gladiatorial school 4 and 8, Bardic college 7; Steppe Bardic college 23, Coaching inn 22
  and 10, Colosseum 17, Burial grounds and charnel house 16, Great cathedral 15, Gladiatorial school 11 and 14, Parish
  burial grounds 13; Mesoamerican Multiple market squares 21, Vintner 18, Bardic college 15, the charnel rung 13. The
  six's in `scan720b` likewise. JUDGED BY FAMILY: a twin by phrase serves where one word leaves (ale, coach, square,
  bard, gladiator, opera, charnel, workhouse, rook, druid); the Vintner's grapes and the drink's barley take the culture's
  own fruit in a phrase. THE SOUTH ASIAN CREMATION RUNGS are not a phrase swap: their lines speak of graves, burial and
  consecrated ground in every rung, so each line is written whole as a twin, or the row is struck for that culture. The
  line-by-line authoring and its proof are left to a successor (STATE's RESUME PLAN).
- **(f) THE BLEND** (`cn-blend.mjs` over 66 fresh blends, plan `cn1-mixed-<size>-<i>`): 36 of the 55 source pairs drawn;
  every pair of the eleven shares at least one renamed name (the Message loft alone makes it so), and the pairs that
  share the house of worship's word are the temple cultures' (Latin, Norse, Greek, East Asian, South Asian,
  Mesoamerican). The default of N-11 (f) is in the table: a blend prints the seam's label, the Druid Circle "Grove
  Circle" (RULED).
- **(h) A ROW OWED:** the rice huller the staple's U5 adds to the catalogue joins the table when it lands, its cells TODAY
  until ruled (CN-2's walker reds until it has them).
