# Red tests to settle: facts

84 red cases in 47 files, as the full run over the joined copy of 2026-12-25 (bc09b96a62) printed them. "Old" was red the day before too.

## tests/data/dossierStateProseProjection.contract.test.js

- (old) SEAM car 4  -  the SHIFT REGISTER, printed and every pin recomputed (ARCH 8.6) MUTANT: a mechanism that moves without its row moving reds naming the mechanism
  `AssertionError: expected 3205 to be 3192 // Object.is equality`
- (old) SEAM car 4  -  the SHIFT REGISTER, printed and every pin recomputed (ARCH 8.6)  recomputes every pin from the leaves themselves  -  a pin is a measurement, not a promise
  `AssertionError: expected [ ...(5) ] to deeply equal []`

## tests/data/tensionSpareWordings.test.js

- (old) PAGE-2 T1  a tension's spare wordings, used always (4) every field but the tensions' descriptions is unchanged against the base (60 towns, 10 a size)
  `AssertionError: T1 (4): every field but the tensions' descriptions is unchanged against the base  -  1 of 60 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first o`

## tests/data/w2FixData12Rows.test.js

- (old) W2-FIX-DATA-12: the measured rows in the data lane's files #116: a commercial sawmill works the timber chain (r2r-town-1, r2s-under_siege-city-8, r2r-metropolis-5); r2r-town-12, with no timber house, keeps its timber unexploited
  `AssertionError: expected '- **Timber**  Partially exploited  ...' to match /  Unexploited  /`
- (old) W2-FIX-DATA-12: the measured rows in the data lane's files item 3 and the reader's A04: the smiths' dominant pool claims no living by the forges (r2s-infiltrated-metropolis-3, r2r-town-47) and speaks only where a smith stands (r2r-town-26, r2s-mass_migration-t
  `AssertionError: the forge line names the sound, not the living  -  2 of 2 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [0] r2r-metropolis-20  -  r2r-m`
- (old) W2-FIX-DATA-12: the measured rows in the data lane's files the reader's C02/C08 (HIGH): the PDF's Architecture row holds the detail to its row's declaration (r2r-village-5 no market; r2r-city-26 no palisade, no river; r2s-occupied-thorp-3 no landing; r2r-villa
  `AssertionError: the detail names what the town lacks: the PDF prints no Architecture row  -  4 of 5 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [0] r`

## tests/data/w2FixData4Round.test.js

- (old) W2-FIX-DATA-4: round two's medium lines in this lane's files a sense line that fills the place needs the house it names: bells a church in a town, the arms trade a smith (ROUND-3 HIGH #46 #600; REVIEW-W2A-3 #184)
  `AssertionError: expected 'The river bends around Longxi, so tha...' to contain 'A smith tests a new blade against a p...'`
- (old) W2-FIX-DATA-4: round two's medium lines in this lane's files the arrival holds the culture's materialized detail to its own declaration (#183; ROUND-3 HIGH #87 #112 #117)
  `AssertionError: the arrival prints the materialized detail's refused line nowhere, and still prints  -  1 of 3 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first`

## tests/domain/display/churchLinesElsewhere.test.js

- (old) U1: every traced line prints its plain word in a town of the five, and as stored in the six U1b (2), the confession tie (E-157 point 4 (a)): the one who hears keeps the other's secrets
  `AssertionError: expected 'Asha Rao stood witness at the naming ...' to be 'Asha Rao hears Vikram Iyer\'s trouble...' // Object.is equality`
- (old) U1: every traced line prints its plain word in a town of the five, and as stored in the six a record that names no culture prints as stored; a template keeps its names
  `AssertionError: expected 'They denounce the criminals in public...' to be 'Asha Rao stood witness at the naming ...' // Object.is equality`

## tests/domain/display/criminalSwayReadsHall.test.js

- (old) the "criminal sway" chip reads the hall's rung, never the crime structure alone r2r-village-10: the hall at "equilibrium" gives a lesser agent a voice, and the chip says nothing
  `AssertionError: expected 'corrupted' to be 'equilibrium' // Object.is equality`

## tests/domain/display/gapLineHousesByKind.test.js

- (old) R1: a house of the missing house's trade finishes the work, and one finisher silences the line the four true lines still print (Tanners alone): r2r-town-115, r2s-mass_migration-town-75
  `AssertionError: r2s-mass_migration-town-75: expected [] to deeply equal [ Array(1) ]`
- (old) R1: a house of the missing house's trade finishes the work, and one finisher silences the line the reader's towns: no half-way line beside the house that finishes the work (REVIEW-R2-STAGES finding 1)
  `AssertionError: a half-way line prints beside its finisher  -  1 of 6 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [1] r2r-city-20  -  r2r-city-20: ex`
- (old) the half-way line names only the houses the roster lacks by kind (item 1) a true half-way line still prints: r2r-hamlet-16, a stone quarry and no masons
  `AssertionError: expected [] to deeply equal [ Array(1) ]`

## tests/domain/display/goodNamesPrinted.test.js

- (NEW) THE TABLE OF A GOOD'S PRINTED NAME: stored names as keys, British spelling as values, nothing else (e) the closed list: the leaf is imported by its print-site files alone
  `AssertionError: expected [ ...(25) ] to deeply equal [ ...(24) ]`

## tests/domain/display/guardLineShips.test.js

- (old) the guard line ships finished an eye on the guard assessment takes the finished sentence with it
  `AssertionError: expected '{"activeConditions":[{"id":"condition...' to contain 'the pay for keeping order is being cut'`
- (old) the guard line ships finished the pay line the owner's player view prints is on the players' page
  `AssertionError: expected 'The garrison and city watch are well ...' to contain 'the pay for keeping order is being cut'`

## tests/domain/display/houseNameCallers.scan.test.js

- (old) unit 2: every caller of the label seam reads the door, or is named with why, or is pending no importer is unclassed: each is named, pending, or reads the door
  `AssertionError: importers of the seam that do not read the door and are in no list: expected [ Array(1) ] to deeply equal []`

## tests/domain/display/noOneRingWhereRingsRival.test.js

- (old) no "one ring" where rings rival (#1172, #1202, #716, #750, #813) the reader's towns: one organisation in the 36 (and round three's governed town); rival rings kept in the guard towns
  `AssertionError: a town reads the wrong criminal structure  -  1 of 40 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [39] r2r-city-5  -  r2r-city-5: exp`

## tests/domain/display/offerStepsServed.test.js

- (old) the steps a reader is served a step stands beside a service of the same institution, and leaves without one
  `AssertionError: expected [ { name: 'Spell scrolls', ...(3) } ] to deeply equal [ { name: 'Spell scrolls', ...(2) } ]`
- (NEW) the steps a reader is served an import from the Gallery keeps every step it was served; a file made for players is cut as their page is
  `AssertionError: expected [ ...(2) ] to deeply equal [ ...(2) ]`
- (old) the steps a reader is served the maker's own veil: the law, the rows' prices and the goods' steps are served, the steps of the entries as above
  `AssertionError: expected [ { ware: 'bread', ...(2) } ] to deeply equal [ { ware: 'bread', step: 'double' } ]`
- (old) the steps a reader is served the readers' record: the law, the rows' prices and the goods' steps are served, the steps of the entries as above
  `AssertionError: expected [ { ware: 'bread', ...(2) } ] to deeply equal [ { ware: 'bread', step: 'double' } ]`
- (old) the steps a reader is served the shared copy: the law, the rows' prices and the goods' steps are served, the steps of the entries as above
  `AssertionError: expected [ { ware: 'bread', ...(2) } ] to deeply equal [ { ware: 'bread', step: 'double' } ]`

## tests/domain/display/priceListNames.test.js

- (old) PRICE-NAMES: a printed price-list row is never named by a guess (a) each wrong pair prints no catalogue name it is not (two towns each from the 600)
  `AssertionError: the wrong pairs are met in the 600 (non-vacuity): expected 24 to be greater than or equal to 30`
- (old) PRICE-NAMES: a printed price-list row is never named by a guess (b) the census: every guessed-only label met in the 600 is in the table (a new label reds until classed)
  `AssertionError: a guessed label the table does not class: expected [ 'boots', 'clothing', ...(6) ] to deeply equal []`

## tests/domain/display/priceMoves.test.js

- (old) what costs more and what costs less a good by its ware and once, any other by its kind; the biggest move first, then the page's order
  `Error: pricedTown: the town has no service Pastries (any)`
- (old) what costs more and what costs less told is only what stands with a price on both sides
  `Error: pricedTown: the town has no service Pastries (any)`

## tests/domain/display/tensionCause.test.js

- (old) a kind with no table every tension of a born town with a table prints a sentence of its kind; every other reads null
  `AssertionError: every tension prints its own kind's sentence  -  1 of 18 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [13] ["hxd-city-1",{"name":"Ocom`
- (old) force_unpaid_or_cut holds on its served arms alone (CAUSES-PARITY B) the three plain-toPublicSafe faults (PAGE-9 caf3509e7, build/CAUSES-WIRING-PARITY/pairs.2026-11-20.txt) each is reborn with payCut on the owner record, and its crime_wave sentence is the same
  `AssertionError: r2s-infiltrated-metropolis-5: expected false to be true // Object.is equality`
- (old) the pick, as measured on every born town and every kind of the table, the sentence is the measure's pick
  `AssertionError: the measure's pick  -  2 of 18 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [8] ["hxd-village-2",{"name":"Cobaquemecan","tier":"villag`

## tests/domain/dossier/backingBaseYardstick.test.js

- (old) the yardstick: the ledger stands closer with the base, by family and by crisis every family of rule and every crisis of the sample
  `AssertionError: crisis:succession_void: with 41.44, without 40.59: expected 41.43986761527842 to be less than or equal to 40.59338379226777`

## tests/domain/dossier/dossierSearchWords.test.js

- (NEW) SEARCH 1 (W1): the table is measured by the catalogue every own word of every group is a word the pages can print: the catalogue's, or one the data, the generators or the domain write
  `AssertionError: expected [ 'long night' ] to deeply equal []`

## tests/domain/editKit/readyTexts.test.js

- (old) each kind, on twelve settlements of every size the pressure line
  `AssertionError: expected [ 'Navaselo', ...(2) ] to deeply equal [ 'Navaselo', ...(2) ]`

## tests/domain/events/rulingPowerWordFollowsShare.test.js

- (old) ENGINE-CURE 20  after a change of ruling power, the word is the band of the share the clergy's two lines stand by their settler's own predicate, both ways (a raised word the weight line, a lowered word the margins line); the power that took the seat prints nei
  `AssertionError: expected 0 to be greater than 0`
- (old) ENGINE-CURE 20  after a change of ruling power, the word is the band of the share the reader's ten targets, under both causes, are all walked
  `AssertionError: expected 24 to be 22 // Object.is equality`
- (old) ENGINE-CURE 20  after a change of ruling power, the word is the band of the share undo, in canon, restores the roster whole (every target)
  `AssertionError: expected 12 to be 11 // Object.is equality`

## tests/domain/facts/census2dTables.test.js

- (old) STRESS_DESCS, CULTURE_PROFILES_DAILY and CULTURE_ARCHITECTURAL_DETAILS carry the ledger's declarations every ledger line is at its path, verbatim
  `AssertionError: CULTURE_PROFILES_DAILY: expected [ Array(1) ] to deeply equal []`
- (old) STRESS_DESCS, CULTURE_PROFILES_DAILY and CULTURE_ARCHITECTURAL_DETAILS carry the ledger's declarations every row declares what the ledger says (R-B1; scoped calm is silence)
  `AssertionError: CULTURE_PROFILES_DAILY: expected [ Array(1) ] to deeply equal []`

## tests/domain/facts/census2eTables.test.js

- (old) STRESS_DESCS, CULTURE_PROFILES_DAILY and CULTURE_ARCHITECTURAL_DETAILS carry the ledger's declarations every ledger line is at its path, verbatim
  `AssertionError: CULTURE_PROFILES_DAILY: expected [ Array(1) ] to deeply equal []`
- (old) STRESS_DESCS, CULTURE_PROFILES_DAILY and CULTURE_ARCHITECTURAL_DETAILS carry the ledger's declarations every row declares what the ledger says (R-B1; scoped calm is silence)
  `AssertionError: CULTURE_PROFILES_DAILY: expected [ Array(1) ] to deeply equal []`

## tests/domain/facts/census2fColour.test.js

- (old) R-AO: the read bare lines of the mixed pools are marked colour, and declare nothing the arrival senses
  `AssertionError: herbs.dominant[4]: expected false to be true // Object.is equality`

## tests/domain/facts/seatOutranked.test.js

- (old) its one declaring line: DS-POW-4  Holding v3 control r2s-under_siege-city-5: the seat stands under a power the page rates higher, so the line is refused there
  `AssertionError: expected false to be true // Object.is equality`

## tests/domain/facts/textOf.test.js

- (old) textOf the arrival tables carry their declarations (CENSUS-2b item 3), each read back to a template
  `AssertionError: expected 311 to be 303 // Object.is equality`

## tests/domain/people/hallDecidesUnderOccupation.test.js

- (old) the hall's none rung claims the criminals' standing only, never that the hall decides for itself r2r-town-16 (guard, calm): the hall line still clears the head, the second and the third
  `AssertionError: expected 'Nobody at the head of Religion answer...' to match /takes orders from the criminals|gives.../`
- (old) the hall's none rung claims the criminals' standing only, never that the hall decides for itself r2s-occupied-city-3 (occupied): the hall line clears the three of the criminals and does not say they decide for themselves
  `AssertionError: anchored: the crime structure the hall line reads: expected 'semi-organized' to be 'organized' // Object.is equality`
- (old) the hall's none rung claims the criminals' standing only, never that the hall decides for itself r2s-occupied-town-6 (occupied): the hall line clears the three of the criminals and does not say they decide for themselves
  `AssertionError: anchored: the crime structure the hall line reads: expected 'semi-organized' to be 'organized' // Object.is equality`

## tests/domain/people/hallLineReadsCrime.test.js

- (old) POWERS-14  the hall line reads the town's criminal structure every town of the read prints the none rung's line its crime structure admits
  `AssertionError: every town of the read prints the none rung's line its crime structure admits  -  1 of 8 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. `

## tests/domain/rumors/rumourNames.test.js

- (old) a rumour of two: the NPC whose name gives way leaves the card and the new one stands there; one named twice is named once
  `TypeError: Cannot read properties of undefined (reading 'id')`

## tests/domain/seat/crisisMovesUnsaid.test.js

- (old) what a town says by a hidden power, on the reader's face a recent conflict that names a hidden power is not told, nor the pressure line where it is the same; another's stands
  `AssertionError: positive control: expected 'The Warrior Lord has been debating ma...' to contain 'The military commanders want more pow...'`
- (old) what a town says by a hidden power, on the reader's face no line on the safety of a town names a hidden power; its other sentences stand
  `AssertionError: positive control: expected 'Most of the place is safe enough, tho...' to contain 'organized crime has a limited foothol...'`
- (old) what a town says by a hidden power, on the reader's face the word on public order loses the trade with it, in the seat and beside it, and is read by the same band
  `AssertionError: positive control: expected 'Unstable' to be 'Unstable (pervasive organized crime)' // Object.is equality`
- (old) what a town says by a hidden power, on the reader's face where the criminals are the government, the safety line leaves with the word, another power of the trade shown or not
  `AssertionError: positive control: expected [ 'Unstable', 'Dangerous', ...(1) ] to deeply equal [ ...(3) ]`

## tests/domain/seat/rulerBornChosenSent.test.js

- (old) a place whose government is named for the one who rules the besieged town of a born lady, word for word; under an occupation she answers to the occupiers
  `AssertionError: expected [ 'Knigsbeck', 'Town Mayor', ...(1) ] to deeply equal [ 'Knigsbeck', 'Warrior Lady', ...(1) ]`

## tests/domain/seat/seatChainHolder.test.js

- (old) 1. RED FIRST: the six kept-form transfers, through U5-STALE: every surface names the holder's person the six: each form kept, the seat passed to Merchant Guilds, the hat on the holder's first, named by every surface
  `AssertionError: the six kept-form transfers  -  5 of 6 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [1] {"settType":"town","seed":"u7p-town-43","form"`
- (old) 5. the self-check: no false finding on the six, and a person truly outside the seat's house still raises it the six after the transfer: no finding; u7p-town-3 (R4), the seat's top rung named for a person outside it: seat_outside_governing_faction
  `AssertionError: the six, the self-check  -  5 of 6 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [1] {"settType":"town","seed":"u7p-town-43","person":"`
- (old) 8. the tonight sheet names the old house's person by no office word after the transfer the four whose hooks list the old person: the office word sits on the holder's first alone
  `AssertionError: the four, the tonight sheet  -  4 of 4 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [0] {"settType":"town","seed":"u7p-town-43","oldPe`

## tests/domain/townEdit/addPersonOverlay.test.js

- (old) town editor: the political overlay, for the newcomer alone chained adds: some newcomer carries the overlay's secret and presentation; nothing the delta does not list changes
  `AssertionError: secrets repeated and listed, pinned: expected +0 to be 1 // Object.is equality`

## tests/domain/townEdit/bookOfWorkings.test.js

- (NEW) the book of workings a conflict its maker changed stays while its crisis goes on, whatever power leaves with the institution
  `AssertionError: the premise: one conflict, and a party of it leaves with the institution: expected [ [ 'Elders', 'Manor' ] ] to deeply equal [ [ Any<String>, 'Artisans' ] ]`

## tests/domain/townEdit/importCures.test.js

- (NEW) what follows on other pages the Compendium and the Guide say it
  `AssertionError: expected 'Exports are what a settlement sells: ...' to contain 'imports are what it lacks and brings ...'`

## tests/domain/townEdit/importTakenOff.test.js

- (NEW) down the whole line whatever is taken off, no line joins anywhere, and put back it gives the settlement as it was
  `AssertionError: expected [ 'Grapes and must', ...(2) ] to deeply equal [ 'Grapes and must', [], [] ]`

## tests/domain/townEdit/personAttributeConstraint.test.js

- (old) a person's constraint the maker's line stands: a person added, a tie changed, a person removed, and the cast dealt anew over a kept person
  `AssertionError: set-person-attribute: no_option: expected false to be true // Object.is equality`

## tests/domain/townEdit/powerCards.test.js

- (NEW) a crisis's sentence follows what stands the last armed people go and nobody is deployed; they come back and they are
  `AssertionError: expected 'Town watch; it enforces ordinances, m...' to match /Fully deployed for containment\./`
- (NEW) a crisis's sentence follows what stands the last of the clergy go and it goes with them; they come back and it is there again
  `AssertionError: expected 'The village priest is the most educat...' to match /charitable work among new arrivals/`

## tests/domain/townEdit/removeEntry.test.js

- (NEW) each kind, on every size a quarrel goes from both its homes and from the note of its two powers alone, which reads as it did before the quarrel
  `AssertionError: expected 7 to be 8 // Object.is equality`
- (NEW) each kind, on every size a tie goes; neither line of the Overview repeats it, also where the other person's own tie back stands; no figure and no other tie moves
  `AssertionError: expected '{"name":"Mazraat al-Mudawwar","tier":...' to be '{"name":"Mazraat al-Mudawwar","tier":...' // Object.is equality`

## tests/domain/townEdit/seatKept.test.js

- (NEW) the seat comes back the Occupiers come and gone, on their own and after two changes of ruler
  `AssertionError: city 0, under Military: expected { government: [ ...(8) ], ...(3) } to deeply equal { government: [ ...(8) ], ...(3) }`

## tests/domain/townEdit/setQuarrel.test.js

- (old) what stands on it afterwards a goal aimed at the other side follows the conflict; one whose power is out of it is dealt again
  `AssertionError: {"follows":0,"dealt":0}: expected [ false, false ] to deeply equal [ true, true ]`

## tests/domain/voices/voicePlan.test.js

- (old) V-6-b (the chair's ruling V-8, 22:14 UTC): the stability case says V-6's rule exactly (ii) one `anyone` line added to crisis.seat moves a speaker only earlier in a seat card's own order, or along a chain of mouths spent and tempers heard
  `AssertionError: a chain of at least two links stands in the sample (dp-city-34 since point 124e U3: the seat card, then links by a mouth and a temper): expected 1 to be greater than or equal to 2`
- (old) V-9 (10): where the ruling power holds the seat of another named power, BOTH rows are of the seat C dp-village-8: a governed-side line on the seat's card is never signed by one of the seat
  `AssertionError: a seat card speaks: expected 0 to be greater than 0`
- (old) V-9 (13)-a: the seat card's state is the page's own word for the seat (the band the prose reads); Holding draws seat-secure a Contested seat draws seat-contested (C dp-town-27; V dp-town-42, a split seat, on both rows)
  `AssertionError: every Contested seat  -  1 of 2 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [0] ["dp-town-27","town",{},1]  -  dp-town-27 Town Counci`
- (old) V-9 (13)-a: the seat card's state is the page's own word for the seat (the band the prose reads); Holding draws seat-secure a Critical seat counts as doubted, where no legitimacy flag says so (C dp-town-533)
  `AssertionError: neither flag doubts the seat: expected [ false, true ] to deeply equal [ false, false ]`
- (old) V-9 (13)-a: the seat card's state is the page's own word for the seat (the band the prose reads); Holding draws seat-secure dp-town-60: a Holding seat's cards are seat-secure, and print neither a contest under way nor a denial of any rival
  `AssertionError: dp-town-60: a seat card stands: expected 0 to be greater than 0`
- (old) the chair's ruling V-2: the cause of a crisis never voices it as one who suffers it V-4 (C) narrows it: dp-village-98's target, the peat cutter of the Elders (which LOSE), is no cause; the instigator's own power is
  `AssertionError: the instigator, of the Merchants that gain: expected false to be true // Object.is equality`

## tests/simulation/tierInertiaEnvelope.test.js

- (old) directive 6 / J-D6  -  TIER INERTIA under an equal held stressor load the low rung responds to matched stressors: the village arm clears its derived floor
  `AssertionError: village drift under matched stressors: floor 93 derived from a measured 0.N at N=400 (3.657 sigma). A red here means low-tier settlements STOPPED responding to stressors, which would make every ceiling below vac`

## tests/store/chronicleEveryDoor.metropolis.test.jsx

- (NEW) a metropolis: every kind of the change pages add-crisis
  `AssertionError: add-crisis: what differs on the pages and does not stand in its entry: expected [ ...(2) ] to deeply equal []`
- (NEW) a metropolis: every other road a crisis, then "Undo", then "Redo", then an earlier state restored, undone and brought again
  `AssertionError: crisis: what differs on the pages and does not stand in its entry: expected [ ...(2) ] to deeply equal []`

## tests/store/chronicleEveryDoor.town.test.jsx

- (NEW) a town under siege: every kind of the change pages change-place
  `AssertionError: change-place: what differs on the pages and does not stand in its entry: expected [ ...(2) ] to deeply equal []`

## tests/store/locksEngine.test.js

- (NEW) REGEN  -  a stored id carries nobody, and follows an authored keeper as data a stored id follows an AUTHORED keeper to the slot it inherited (data kept true for a veto)
  `AssertionError: premise: the veiled person, by identity: expected 'npc_charcoal_burner' to be 'npc_veiled_4060b95b35e7281b' // Object.is equality`

## tests/store/npcStateRegenRebind.test.js

- (old) REGEN  -  a person's world state follows the person, and the stranger inherits nothing a graduated keeper keeps ONE durable identity across the slot move
  `AssertionError: premise: the keeper, by identity: expected 'npc_taverns_5_20' to be 'npc_monastery_or_friary' // Object.is equality`
- (old) REGEN  -  a person's world state follows the person, and the stranger inherits nothing npcStates re-key the keeper, drop everyone replaced, and never cross settlements
  `AssertionError: premise: the keeper, by identity: expected 'npc_taverns_5_20' to be 'npc_monastery_or_friary' // Object.is equality`

## tests/store/pinnedNpcRegenRemap.test.js

- (old) REGEN  -  a pin follows its subject through the roster reroll a pinned, authored NPC keeps its pin when the reroll moves its id
  `AssertionError: premise: the keeper, by identity: expected 'npc_taverns_5_20' to be 'npc_monastery_or_friary' // Object.is equality`

## tests/store/powerRenameNameWhole.test.jsx

- (old) (a) the narrated page prints the typed name C dp-city-39: "The Mages' Compact" renamed "Q"
  `AssertionError: The Mages' Compact is a power: expected -1 to be greater than or equal to 0`
- (old) (b) the record's tension roster takes the typed name C dp-hamlet-56: "The Highborn Circle" renamed "Ashen Hand"
  `AssertionError: premise: a side of a tension: expected [ 'Free Elder Council', ...(1) ] to include 'The Highborn Circle'`
