# Round 3: lands, sizes, magic, settings and peoples that no round had read

Sixteen settlements were forged as the Forge button sends them: no magic, little and much of it; desert, high mountain, a coast without a
harbour, a crossroads in the hills, places no road reaches; thorps and metropolises at peace; one setting of Create at a time at its lowest
and its highest; twelve peoples. Each was changed by its maker through the one door, printed before and after, and read whole by a reader of its own.
How to work: ../../2026-12-25/round-2/ORDER.md. Every class below was looked for again in fresh births and in changed settlements, on a tree
that holds the lanes still at work; what those lanes cure is not listed. "Must" is plainly false or meets a reader on the first pages.

## A. What a change of place tells anew and should not

### 1. People who came from elsewhere are born here after a change of road or size, and the other way round (must)
- Rule: where a person comes from is a fact of their past. A change of the place's road, land or size cannot move it.
- Shows: People, the card's line of origin; the quotes and rumours that read the same fact.
- Root: `src/domain/voices/roots.js :: composeRoots`. It is drawn when it is read, and the share of families that came is taken from today's size and today's road.
- Cure: the share is taken from the size and the road the settlement had at first (`_config.placeWas`, which every change of place lays down). Only the way they came ("by road", "by sea") is asked of today's place.

### 2. A feast changes its season, its meaning and its name when a road is cut (must)
- Rule: a feast belongs to the founding. A change may end a feast the place can no longer keep; it deals no feast anew.
- Shows: Traditions, and the sentence on the founding in it.
- Root: `src/domain/traditions/genesis.js :: readIdentity` and `resolveTierBand` read today's land, road and size.
- Cure: both read the first place. What a motif needs is still asked of today's record, so a feast of the tide goes when the sea does.

### 3. Grounds are "depleted" that this place never had (must)
- Rule: a ground can be used up only where it once lay.
- Shows: Resources, the list Depleted; the sentences and marks that read it.
- Root: `src/domain/facts/houseInputAtHand.js :: neverHeldGroundsUsed`: in a place no road reaches, every house short of its material tells of a ground used up. It never asks whether the road was cut only now, nor whether this land can hold such a ground: a desert gets a managed woodland and hunting grounds.
- Cure: no such ground is told where the settlement had a road at first, and none that the land cannot hold. The house stays short, as its mark says.

### 4. The history still tells of the harbour, the deposit or the road of another land (must)
- Rule: a founding or an old event that names the land must hold on the land of today, or be said without it.
- Shows: History, "Origin", "Early trial", the past events; Traditions quotes the founding.
- Root: the history is held as stored when the place changes (`placeChange.js`), and `src/domain/display/historyShown.js` never asks its lines about the land.
- Cure: at the print. A reason for the founding that names a harbour, a river, a deposit, a halt for caravans, a crossing or a position on the road asks for it; where it is gone, the line is said without it. An event in "the harbour and coastal districts" is told in "the lower districts" where no harbour is.

## B. What the land cannot give

### 5. The sea is a road, a harbour and a shipyard on a coast that has no harbour (must)
- Rule: a coast is not a port. People come by sea, ships burn and stores are stolen from ships only where a boat can land.
- Shows: People (every newcomer came by sea), History ("ships, warehouses, and dock buildings"), the secrets and ways of traders.
- Root: `roots.js :: composeRoots` and `src/generators/history/historyRouteContext.js` ask for the coast and not for the goods that come by water; lines in `src/data/people/titleSecretsPresentations.js` ask nothing.
- Cure: they ask `goods by water` (`src/domain/facts/water.js`). Events already stored are told by class 4.

### 6. A stream, a wood and timber houses in the desert (must)
- Rule: a line that names running water or a wood asks for land that has it.
- Shows: People (the fuller, the dyer, the tanner, the hunter), Institutions (cloth "often by water power", housing in timber), Economics (a local forest felled every year).
- Root: `src/data/people/titleSecretsPresentations.js`, `src/data/institutionDescNeeds.js` and `src/generators/economy/incomeLineSiblings.js` have no question about the desert on these lines.
- Cure: each line excludes the desert; the next line of its own list takes its place, or a plain line without the water.

### 7. Marshlands, a managed woodland and extensive grain fields in the desert (must)
- Rule: a resource is named so that it can lie in this land.
- Shows: Resources, Economics ("local wetlands exhausted"), the troubles that speak of the marsh.
- Root: `src/data/resourceData.js`: these grounds forbid some roads and no land, so a desert draws them.
- Cure: the draw is not touched. The names are said as a desert has them. More than words would be to stop drawing them; see "For the owner" in STATE-lands.md.

### 8. Trade that passes through a place no road reaches (must)
- Rule: where no road reaches, nothing passes through: no goods on their way elsewhere, no merchants from distant regions, no partner to quarrel with, no second supply route, no caravans to join.
- Shows: Overview ("half the goods are only passing through"), Services (the fair, the caravans), Plot hooks ("the other supply route", "at the crossroads"), Economics ("poorer for what it spends on bringing food in"), Outlook ("comes in by caravan"), History (every isolated place had a "mountain trade").
- Root: the lines' own tables ask nothing about the road: `general.generated.js` (corpus), `institutionServices.js`, `historyData.js`, `npcData.js`, `economy.generated.js` (corpus), `foodBalance.js` / `outlookShown.js`, and `historyRouteContext.js`, which calls "isolated" a mountain.
- Cure: each asks `route: isolated`, with its twin or the next line.

## C. Sizes

### 9. A house's catalogue name, with its count in brackets, stands in the list of incomes (must)
- Rule: a house is called on every page by the name its page has.
- Shows: Economics, income sources, after a change of size: "Bakers (5-15)", "Multiple criminal factions"; and in the sentences that quote the list.
- Root: `src/domain/display/incomeDisplayName.js`: a row that a house brings (`institution`) is not known to it.
- Cure: such a row is called by the house's printed name.

### 10. "Most people here live by it" beside a twentieth of the income (must)
- Rule: a line that says what most people live by asks the row's share.
- Shows: Economics, the harvest, after a change of size.
- Root: `src/domain/display/economicsCrisisMarks.js :: harvestLineShown` asks a famine only.
- Cure: the second sentence is left out where the harvest is a small part of the income.

### 11. One taproom, one monastery, one smithy, and a midwife who knows every family, in a metropolis (should)
- Rule: a line that speaks of one house, or of everybody knowing everybody, asks how many there are and how large the place is.
- Shows: Overview (arrival, faith), Daily life, Institutions (the smelter), Economics, People.
- Root: `narrativeData.js`, `general.generated.js` (corpus), `cultureProfiles.js`, `gatheringPlaces.js`, `institutionDescVariants.js`, `economy.generated.js` (corpus), `titleSecretsPresentations.js`.
- Cure: the atoms `several taverns`, `several smithies` and the size, on each line.

### 12. Officials, an outgrown founding and great ships in a thorp (should)
- Rule: a thorp or a hamlet has no body of officials, has not outgrown its founding, and builds no large vessels.
- Shows: Power ("Officials ... are badly paid"), History ("has grown well past that since"), Economics (needed: "timber (for large vessels)").
- Root: `power.generated.js` and `general.generated.js` (corpora), `src/data/geographyData.js`.
- Cure: each asks the size; the need for large timber asks a yard that builds ships.

### 13. A night guard and a day guard on the walls of a thorp that keeps a levy (should)
- Rule: a watch by turns needs somebody who keeps watch.
- Shows: Daily life. Root: `src/data/dailyLife/dawnWork.js`, B17 asks only that somebody bears arms.
- Cure: it asks for soldiers or a paid watch.

## D. Years

### 14. Graves worn nameless and a feud older than memory in a place of twenty years (must)
- Rule: a line that needs old age asks the settlement's age.
- Shows: Institutions (the burial ground), Overview (the feud over the boundary marker), Power ("the same family has led this place for as long as anyone remembers").
- Root: `institutionalCatalog.js` / `institutionDescNeeds.js`, `src/data/smallPlacePressures.js`, `src/data/governmentGrid.js` ask no age.
- Cure: each asks for a place older than living memory, with a twin for a young one.

## E. Magic

### 15. Potions and ritual components in a world without magic (must)
- Rule: where magic does not exist no page names a magical good.
- Shows: Economics (exports, produced locally, supply chains), Resources ("healing potions"), Institutions (the price of a healing draught).
- Root: the names are keys, printed as they stand (`src/domain/display/goodNamesPrinted.js` and its callers), and never ask whether magic exists.
- Cure: at the print, by the same reader that every list uses: a remedy is a remedy. The key stands.

### 16. A caster who passes through now and then is counted as living here (must)
- Rule: a travelling hedge wizard comes "now and then, with the smallest spells". Nobody relies on them for healing or wards, and they were not born here.
- Shows: Magic (relied upon for healing; uses in the economy "Common"), Defence ("detection, wards and counterspells"), Overview, People ("has been here since birth").
- Root: `src/domain/magicReliance.js :: practisingInstitutions` and its readers know no difference between a house and a visitor; `roots.js` likewise.
- Cure: the readers of wards and healing leave the visitor out; the origin line of such a person is not told.

## F. One page against itself

### 17. "Supply chains (1 active)" above "Running (2)" (should)
- Root: `src/components/new/tabs/economicsView.js :: flowFiltersOf`: the head counts cards that print a word, the filter counts all that run.
- Cure: the head counts by the filter.

### 18. Incorruptible, and sells the college's places (must)
- Rule: a temperament that denies a wrong yields to a secret that is one. The rule stands (`src/data/npcData.js :: temperamentYieldsToSecret`); its words miss secrets of many titles.
- Cure: the words cover every secret of `titleSecretsPresentations.js`; a test reads the whole table.

### 19. "Safe", and "some streets are held by violence" (should)
- Root: `src/domain/display/defenseDisplay.js :: criminalOpNote` says one line for every gang, whatever the safety.
- Cure: a second line for a place that is safe.

### 20. Broken sentences (should)
- "What grapes ... needs comes in": plural. "since its founding by royal decree, and a century of money forced into the place". "a great trade house that outgrew every other settlement". "In the insurgency, it is aimed at". "The Merchants' Assembly ... hold because". Each at its own table.

## G. After the join (the root lies in a file that a lane still holds)
21. The game master's verdict on a rumour denies a quarrel, a debt or a secret that another page states (rumours: r1-voices).
22. Two ties on one pair deny each other: a duel never forgiven and a trusted counsel; a marriage, and a friendship to be kept quiet; "who gave them a horse", of a husband (ties: r1-ties, slips-people).
23. A fuller, a woodcarver or a potter is short of a ware that the place makes, or that the trade does not use (slips-economy).
24. A chain runs at full on a ground that is worked out and is fed by no import; a landing whose fish is gone still feeds the place (slips-economy).
25. The rookery, a loft of message birds, is the answer to "who buys stolen goods" (r1-voices).
26. A scribe who follows a mage in the seat is given the caster's title (slips-power).
27. A quarrel between powers gets another subject and other people when a house or the road changes, though both stand (conflict-people).
28. "Organized Crime answers to one head" under "Loosely organized" (slips-defence reasoned it; the two lines still read as opposites).
29. Titles of another people beside the names: a lord with a Japanese title among Korean names (r2-persons).

## H. Seen, and not a fault of a line
- A metropolis made a village keeps every house of the metropolis: the maker's own choice, and the Outlook says what is too large.
- "No changes here" on the page of changes: the pages were printed from the bare record.
