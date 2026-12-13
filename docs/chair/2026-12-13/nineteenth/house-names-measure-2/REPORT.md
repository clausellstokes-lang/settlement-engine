# HOUSE NAMES MEASURE 2: the report

A reader seat of the nineteenth chair, by N-18 point 4: every one of the catalogue's 282 names, and every face, read
again for its counterpart in the East-Asian-inspired and then the South-Asian-inspired culture. It changes no source and
no test. Base: `7c979411d8ce4ba8792bd075447bbe48ecc19106` (CULTURE NAMES MEASURE 1's close, read by name at seating).
Every figure names the tool that took it; the tools are in `tools/` beside this file (the first reader's, copied under
names of this seat's and changed) and each runs again from the repository root. THE TABLE is `TABLE-2.tsv` beside this
file, in the first reader's twelve columns, written by `hn2-table.mjs` from the proposals held as data in
`hn2-proposals.mjs`. "Banked" means the census plan's own 720 births (`censusPlan('r2')`).

THE BAR, as the start file and N-18 point 4 (c) give it: the counterpart first, where that world had its own house,
office or place for the function and a word a table knows without a gloss; never a living faith's own term; no slur,
caricature or later age; one word true of every world a key blends; a renaming and never a new house, every line made
true by a twin of a phrase. THE VERDICTS: NEW, RULED, SAME, NOWORD, NOCOUNTER, GAME, STAPLE (a face may also be
ELSEWHERE, another unit's). Every cell's reason, with its sources and grades, is in the table.

THE SOURCES' GRADES: RECALLED (a work this reader knows, by author, title and year), MAP (a search's summary; no page
was opened), SNF (searched and not found). The web's pages do not open here; three searches were run for the East
Asian cells, and what they did and did not find is said where it is used.

## THE ONE TABLE

| question | answer, by its tool |
|---|---|
| (1) the inventory | `cn-inventory.mjs` (the first reader's, run once at the base): 282 names, 180 families, 11 shelves; 185 faces. Its `cn-table.mjs` writes the base's `TABLE.tsv` again byte for byte (sha256 equal); `cn-collisions.mjs` and `cn-lines.mjs` exit 0 at the base |
| (2) the table | `hn2-table.mjs`: 282 houses and 185 faces beside each culture (934 rows). East Asian houses: NEW 21, RULED 29, SAME 179, NOWORD 7, NOCOUNTER 7, GAME 35, STAPLE 4; faces NEW 7, RULED 13, ELSEWHERE 11, SAME 122, GAME 28, NOCOUNTER 4. South Asian houses: NEW 13, RULED 29, SAME 184, NOWORD 8, NOCOUNTER 9, GAME 35, STAPLE 4; faces NEW 1, RULED 16, ELSEWHERE 12, SAME 121, GAME 28, NOCOUNTER 7 |
| (3) the ladder | `hn2-collisions.mjs` over `TABLE-2.tsv`, exit 0 in both cultures: no two houses of one tier block print one name or label; no new name equals another house's key or label, a services key or a service's name; no two faces of one tier print one title; East Asian 32 and South Asian 33 houses move in an A-to-Z list |
| (4) the lines | `hn2-lines.mjs`: East Asian, of the 21 new names' 229 lines (descriptions, variants, late siblings, services' names and lines, tags), 37 carry an old word ("lord", "noble", "royal", "citizen", "weekly", "tavern", "international", "bazaar"); South Asian, of the 13 new names' 134 lines, 19 ("citizen", "inn", "aqueduct", "mayor", "international", "burial"); every one is made true by a phrase declared in `hn2-proposals.mjs :: LINES`; NOT PRINTABLE YET: none |
| (5) the towns | `hn2-scan.mjs` over the banked 720: of 67 East Asian births a renamed or ruled house stands in all 67 and a renamed or ruled face sits in 42; of 74 South Asian births, 74 and 39; a NEW name in 0 to 29 towns each (below) |
| (6) the cultures | East-Asian-inspired: CLOSED, pushed `968b3b3be39b`. South-Asian-inspired: CLOSED with this push |

## THE EAST-ASIAN-INSPIRED (`east_asian`)

THE WORLD READ. One key over three worlds: the Chinese of the Tang to the Song, the Korean of Silla and Goryeo, the
Japanese of Heian to Muromachi; read in the age its profile evokes (walled wards on an axial plan, examined and
appointed officials, guild brokerage, temples and shrines, canals). THE OFFICES follow EA-4's register (N-8 point 7
(c)), which stands: plain English of an appointed officialdom, one word true of all three. WHAT MOVES MOST is the
Government shelf: that world had no feudal lords over its towns, no mayors and no citizens. A county town was run by
a magistrate the court appointed and moved; a city was the seat of a prefecture; a town's own voice was its ward
heads and its elders; an estate belonged to a proprietor (a court house, a temple, an official family), not a lord.

THE NEW CELLS, shelf by shelf (towns: of the banked 720, by `hn2-scan.mjs`; T thorp, H hamlet, V village, W town, C
city, M metropolis; lines: `hn2-lines.mjs`, the lines that carry an old word and the phrase that stands in its place):

**Government** (7 new of 20)

| house (tiers) | prints today | new | why, in one line | sources (grade) | face | lines | towns |
|---|---|---|---|---|---|---|---|
| Lord's reeve (T) | Lord's overseer | **Estate overseer** | an estate there belonged to a proprietor, not a lord: the overseer of a Japanese estate or a Chinese manor for an absent owner; "estate" is true of all three | MASS74, TWITCHETT62, LEE84 (RECALLED) | the overseer, kept (it also serves the Village overseer) | 3 of 5: "a distant lord" to "a distant proprietor"; "a lord who never visits" to "a proprietor who never visits" | T1 |
| Lord's steward (HV) | Lord's steward | **Estate steward** | the estate's steward took the rents for an absent proprietor | MASS74, TWITCHETT62, LEE84 (RECALLED) | the steward, kept | 8 of 13: "the lord('s)" to "the proprietor('s)"; "noble authority" to "the proprietor's authority"; "the noble's will" to "the proprietor's will" | none in the 720 |
| Lord's appointee (W) | Lord's appointee | **County office** | a town was a county seat run by a magistrate the court appointed and moved | HUCKER85, LEE84, CHJ2 (RECALLED) | **the county magistrate** (County Magistrate) | 6 of 10: "a lord's appointed official" to "an official the court appointed"; "noble authority" to "the court's authority"; "the lord's" to "the court's"; "owed to the lord" to "owed to the court" | W1 |
| Noble governor (CM) | Noble governor | **Prefecture** | a city was a prefecture's seat under a prefect the court sent, no noble's fief | HUCKER85, LEE84, CHJ2 (RECALLED) | **the prefect** (Prefect; EA-4's to build) | 7 of 10: "a royal or ducal appointee" to "a prefect sent by the court"; "as a noble fief" to "as a prefecture of the realm"; "Noble administration" to "Prefectural administration"; "the crown or great noble house" to "the court" | C1 M5 |
| Town council (W) | Town council | **Council of elders** | a town's own council there was of its elders (Japanese towns' elders and the free ports' merchant elders; the elders a Chinese magistrate heard; the Korean local elders' office) | CHJ3, MORRIS77, LEE84 (RECALLED) | **the senior elder** (Elder) | 2 of 14: "prominent citizens" and "leading citizens" to "the town's (leading) elders" | none in the 720 |
| Mayor and council (WCM) | Mayor and council | **Council of ward heads** | no mayor: each walled ward had its head, and the heads sat together under the court's officials | HENG99, CHJ3 (RECALLED) | **the chief ward head** (Ward Head; EA-4's ward head) | 1 of 13: "A mayor and council" to "The ward heads in council" | W1 C1 M1 |
| Royal seat (CM) | Royal seat | **Palace city** | the crown's seat was the walled palace city at the head of the capital's axis; "royal" is Korea's word, "imperial" China's and Japan's, "palace city" all three's | HENG99, WRIGHT77, LEE84 (RECALLED) | the monarch, the overlay's (ELSEWHERE) | 3 of 10: "Royal audience" to "Audience at court"; "a royal governor" to "a governor of the court"; "royal administration" to "the court's administration" | C1 M1 |

The other 13: SAME 9 (the elders' and householders' consensus, the household elder, the village headman, the village
overseer, the city administration, the village elder, the merchant oligarchy of the free ports, the town crier);
NOCOUNTER 4 (guild governance and the guild consortium: guilds there ruled no town; the city-state and the democratic
assembly: no city there governed itself). Each reason is in the table.

**Infrastructure** (1 new of 22)

| house (tiers) | prints today | new | why | sources | face | lines | towns |
|---|---|---|---|---|---|---|---|
| Palace/government complex (M) | Palace/government complex | **Imperial city** | the walled quarter of ministries and bureaux below the palace city (Chang'an's; Kaesong's imperial-city wall) | HENG99, LEE84 (RECALLED) | the seat (no face of its own) | 1 of 11: "Royal audiences" to "Audiences at court" | M18 |

The other 21: SAME 16; RULED 2 (the water system as today, the labour house); NOWORD 3: the Town hall and the City
hall (that world's counterpart is the yamen, the walled office where a county or prefecture was run and judged: a
word that needs a gloss), the Small prison/stocks (the cangue, a wooden collar worn in public: needs a gloss).

**Defense** (1 new of 19)

| house | prints today | new | why | sources | face | lines | towns |
|---|---|---|---|---|---|---|---|
| Citizen militia (HV) | Citizen militia | **Village militia** | no citizens there: the villagers' own militia, drilled by household groups | MCKNIGHT71, LEE84 (RECALLED) | the militia captain, kept | 1 of 12: "Armed citizen response" to "Armed villagers' response" | H1 V1 |

The other 18: SAME 16 (walls, gates, watch, levy, garrisons, the citadel, the mercenary quarter, the veterans'
lodge); RULED 1 (the mercenary hall); GAME 1 (the warden's lodge).

**Economy** (9 new of 80)

| house (tiers) | prints today | new | why | sources | face | lines | towns |
|---|---|---|---|---|---|---|---|
| Weekly market (VW) | Weekly market | **Five-day market** | that world kept no seven-day week: its markets met on fixed days of the ten-day count or the month, often every fifth day | SKINNER64, CHJ3 (RECALLED); MAP_JANGSI (MAP: Korea's five-day markets are later than the age; Japan's six-a-month markets SNF) | none | 2 of 15: "A weekly sale of local goods" to "A sale of local goods every fifth day"; "heartbeat of the week" to "heartbeat of the five-day round" | V1 W10 |
| Annual fair (W) | Annual fair | **Temple fair** | the great yearly fair came with a temple's festival | GERNET62, MENG1147, CHJ3 (RECALLED) | none | 0 of 15 | W4 |
| Major annual fairs (CM) | Major annual fairs | **Temple fairs** | as the rung below, at a city's scale | GERNET62, MENG1147 (RECALLED) | none | 0 of 13 | C5 M18 |
| International trade center (M) | International trade center | **Office of foreign trade** | foreign merchants were received, taxed and judged by the state's office (the Song's maritime trade office, the frontier markets' directorates, the guest hall at Hakata); "international" is a modern word | HUCKER85, CHJ2 (RECALLED) | **the trade commissioner** (Trade Commissioner) | 1 of 5: "international merchant representatives" to "foreign merchants' representatives" | M15 |
| Taverns (5-20) (W) | Taverns | **Wine houses** | a town's drinking houses served rice wine and food (Kaifeng's great wine houses, Kyoto's sake houses); the rung below is "Wine house", RULED | MENG1147, GERNET62, CHJ3 (RECALLED) | **the wine-house keeper** (Wine-House Keeper) | 1 of 12: "most taverns" to "most wine houses" | W10 |
| Inns and taverns (district) (CM) | Inns and taverns (district) | **Inns and wine houses (district)** | as the taverns; the inns stand | MENG1147, GERNET62 (RECALLED) | the innkeeper, kept | 0 of 11 | C8 M18 |
| Caravanserai (HVWCM) | Caravanserai | **Merchants' hostel** | the hostel and storehouse for travelling merchants and their goods; "caravanserai" is the Persian world's word | TWITCHETT68 (RECALLED) | **the hostel keeper** (Hostel Keeper) | 0 of 9 | W1 C1 M1 |
| City granaries (C) | City granaries | **Charity granaries** | the state's relief granaries that lent seed grain in spring and fed the hungry, in all three | TWITCHETT63, LEE84 (RECALLED) | the master of granaries, kept | 0 of 11 | C8 |
| State granary complex (M) | State granary complex | **Ever-normal granaries** | the state's price-steadying granaries, buying cheap and selling dear; the English name is the standard one | WILLWONG91, TWITCHETT63 (RECALLED); MAP_SANGPYEONG (MAP: a Joseon office of that name, first named 1608; the Goryeo and Japanese dates SNF) | the master of granaries, kept | 0 of 9 | M18 |

The other 71: SAME 61 (the trades of the land, the periodic market (that world's own, in English), the guilds, the
money shops, the pawnshop, the inns, the stables and the post station, the docks, the customs, the town granary, the
warehouses, the baths, the mint and the assay); RULED 7 (the house of drink, the relay inn, the market wards, the daily
and district markets as today); NOCOUNTER 1 (the peat cutter); GAME 2 (the listening post and the chroniclers'
exchange: that world's like, the court gazette, needs a gloss).

**Crafts** (none new of 55): SAME 46 (a smith is a smith; the fuller's block and the cooper's casks were that world's
too; it printed from woodblocks long before Europe); RULED 1 (the vintner, kept as ruled); STAPLE 4; GAME 2 (the
alchemists: that world's elixir-makers are alchemists in English); NOCOUNTER 2: the two sawmills (timber was sawn by
hand there; a saw driven by water or ox is not known to this reader in that world, RECALLED and not searched).

**Religious** (none new of 24): RULED 13 (the temples, the burial rungs, the grove circle, the great temples); SAME 6
(the wayside shrine, the resident priest, the monastic houses, the foundling home); NOWORD 4: the three hospital rungs
(the faith's "fields of compassion", Goryeo's great compassion hospitals, the Song's "wards of peace and relief": a
faith's own names or words that need a gloss) and the almshouse (the Song's houses for the care of the old and poor);
GAME 1 (the elder grove council).

**Entertainment** (2 new of 16)

| house | prints today | new | why | sources | face | lines | towns |
|---|---|---|---|---|---|---|---|
| Red light district (CM) | Red light district | **Pleasure quarter** | the courtesans' quarter (Chang'an's northern ward; later Japan's licensed quarters) is a "pleasure quarter" in English; "red light" is a nineteenth-century phrase | SUNQI884, GERNET62 (RECALLED) | the keeper of the houses, kept | 0 of 9 | C3 M10 |
| Brothel (red light district) (CM) | Brothel (red light district) | **Brothel (pleasure quarter)** | as the rung above | SUNQI884 (RECALLED) | the keeper of the house, kept | 0 of 9 | C3 M8 |

The other 14: SAME 10; RULED 4 (the opera house as today, the college of music, the martial school, the great arena).

**Criminal** (1 new of 22)

| house | prints today | new | why | sources | face | lines | towns |
|---|---|---|---|---|---|---|---|
| Black market bazaar (M) | Black market bazaar | **Black market quarter** | "bazaar" is the Persian and South Asian world's word; the like there, the Tang capital's "ghost market", needs a gloss and would read as the supernatural at a table | MAP_GUISHI (MAP) | the black marketeer, kept | 1 of 13: "a permanent underground bazaar" to "a permanent underground market" | M5 |

The other 21: SAME 15; RULED 1 (the message loft); GAME 5 (the thieves' and assassins' guilds, the underground city,
the whisper market).

**Magic, Adventuring, Exotic** (none new of 24): GAME 24. Where that world has a like it is named in the cell (the
village exorcist and diviner for the hedge wizard, the court's bureau of divination for the academy, the writer of
talismans for the scroll scribe, the river-king dragons); no plain word of its own reads better than the game's.

### THE FACES (East Asian)

NEW 7, each following its house: the lord's appointee to **the county magistrate**; the governor to **the prefect**;
the first councillor to **the senior elder**; the mayor to **the chief ward head**; the exchange master to **the trade
commissioner**; the tavern keeper to **the wine-house keeper**; the caravanserai keeper to **the hostel keeper**. Two
of them amend RULED honorifics (N-11 point 5 (a)): the lord's appointee's "Lord's Agent" and the mayor's "Mayor", each
of which served an office that world had not. KEPT with a reason of their own: the magistrate (the courthouse's face;
a town with the County office tells them apart as "the county magistrate" and "the magistrate"; "the judge" was
weighed and left, since that world's judge was the magistrate himself); the overseer (serves the Estate overseer and
the Village overseer alike); the steward; the monarch (the overlay's); the almoner; the impresario (with the opera
house, RULED as today). The faces of the new houses sit in East Asian towns of the banked 720: the exchange master 15,
the tavern keeper 10, the governor 6, the caravanserai keeper 3, the lord's appointee 1.

FOR THE CULTURES' LANE (the honorific pools are its builder's, N-12 point 5 (e)): County Magistrate, Prefect, Elder,
Ward Head, Trade Commissioner, Wine-House Keeper, Hostel Keeper, each with its face above; "Magistrate" alone is not
proposed for the county magistrate, since it is the courthouse face's own name and the honorific guard reds it.

### THE COUNTS (East Asian, houses)

| shelf | NEW | RULED | SAME | NOWORD | NOCOUNTER | GAME | STAPLE | all |
|---|---|---|---|---|---|---|---|---|
| Government | 7 | 0 | 9 | 0 | 4 | 0 | 0 | 20 |
| Infrastructure | 1 | 2 | 16 | 3 | 0 | 0 | 0 | 22 |
| Defense | 1 | 1 | 16 | 0 | 0 | 1 | 0 | 19 |
| Economy | 9 | 7 | 61 | 0 | 1 | 2 | 0 | 80 |
| Crafts | 0 | 1 | 46 | 0 | 2 | 2 | 4 | 55 |
| Religious | 0 | 13 | 6 | 4 | 0 | 1 | 0 | 24 |
| Entertainment | 2 | 4 | 10 | 0 | 0 | 0 | 0 | 16 |
| Criminal | 1 | 1 | 15 | 0 | 0 | 5 | 0 | 22 |
| Magic | 0 | 0 | 0 | 0 | 0 | 11 | 0 | 11 |
| Adventuring | 0 | 0 | 0 | 0 | 0 | 6 | 0 | 6 |
| Exotic | 0 | 0 | 0 | 0 | 0 | 7 | 0 | 7 |
| all | 21 | 29 | 179 | 7 | 7 | 35 | 4 | 282 |

### THE COLLISIONS' RUN (East Asian)

`hn2-collisions.mjs` over `TABLE-2.tsv`, exit 0: 50 changed or ruled houses; (a) same-town clashes 0; (b) equal to
another key, label, services key or service name 0; (c) face clashes 0 (the one note, as the first reader's: "the head
monk" on the abbot and the senior abbot, two rungs that never stand together); (d) 32 move in an A-to-Z list, and a
search for "lord", "noble", "royal", "mayor", "citizen", "weekly", "tavern", "caravanserai", "international",
"bazaar" or "red light" no longer finds the house in an East Asian town.

### THE STORED SENTENCES (East Asian)

`hn2-scan.mjs :: oldLineTowns`, the towns of the 720 whose stored description or services carry an old word of a new
name: the five-day market's services 11; the prefecture's description 6 and services 6; the office of foreign trade's
description 4; the wine houses' services 4; the village militia's services 2; the palace city's services 2 and
description 1; the estate overseer's 1 and 1; the county office's 1 and 1; the council of ward heads' description 1;
the black market quarter's description 1. Each is a stored copy of a line `hn2-lines.mjs` already covers, read at print
by the door's twin of the house's phrases (the first reader's CN-5); nothing stored moves.

### FINDINGS BEYOND THE NAMES (East Asian; named, not built)

- THE SERVICE ROW "Weekly market" under the market square (the RULED Market ward) prints in the same towns as the
  Five-day market; it takes the same phrase ("Five-day market") where the row's builder twins the market ward's lines,
  as the house and the service row share one name today.
- LINES OF KEPT HOUSES THAT READ ANOTHER WORLD, not the old word of any name here: the five-day market's "A charter from
  crown or lord is required" (markets there were licensed by officials); the brewer's ale and mead (the drink's family,
  N-11 point 5 (e)); the village headman's "Tithe and dues".
- THE OFFICE REGISTER'S PRESENT EAST ASIAN WORDS (`cultureOfficeTitles.js`: Daimyo, Daikan, Bugyo, Nanushi,
  Toshiyori, Tairo, Kumigashira, Obangashira) are one country's and one later age's, as N-8 point 7 (c) rules; their
  plain words are EA-4's, and the face titles proposed here use that register.

### THE CHAIR'S RULINGS MET, JUDGED (East Asian; COMMON point 13)

- **N-8 point 7 (c), EA-4's register: RIGHT.** The office houses follow it (county, prefecture, ward head).
- **N-11 point 5, the RULED cells: RIGHT, save one.** The Aqueduct or water system, RULED as today, is Rome's word: the
  cities of that world drew water by canals and wells (Chang'an's canals from the hills). A candidate, "Water canals",
  is the chair's to weigh; the cell stands as ruled. The Opera house as today is right (English calls that world's
  sung drama "opera"); the Market ward is right; the Vintner kept (N-12 point 4 (d)) is right (the Tang's western
  wine).
- **N-11 point 5 (a), the honorifics "Lord's Agent" and "Mayor": SUPERSEDED IN THIS CULTURE**, not wrong where they
  were ruled: they cured "Bailiff" and "Lord Mayor", but the lord and the mayor are not this world's.
- **N-11 point 5 (a), the doge's "the first citizen"**: it stands in East Asian (the city-state is NOCOUNTER there; the
  plain words read as the game's own).
- **N-12 point 5 (d), no house withheld: APPLIED.** The two sawmills, the peat cutter and the four councils with no
  counterpart keep their names.
- **N-18 point 4 (c): APPLIED.** Every TODAY cell says which of SAME, NOWORD, NOCOUNTER, GAME or STAPLE keeps it.

## THE SOUTH-ASIAN-INSPIRED (`south_asian`)

THE WORLD READ. One key over the worlds of medieval India, north and south: the Gupta and Rajput kingdoms, the Chola
south, the Deccan; read in the age its profile evokes (temple tanks and bazaars, a quarter for each trade with guilds
to run it, councils and assemblies, merchant and craft corporations, religious endowments, layered patrons and
offices). WHAT DIFFERS FROM THE EAST: that world HAD lords, nobles and kings (the feudatories who held villages and
towns of a king), so the lord's, the noble's and the crown's houses keep their plain names, each a SAME with its
reason; its towns had boards of five and assemblies, not mayors; its water was wells, tanks and stepwells; its road
lodgings were endowed rest houses; its charity was food. The Persian words of the later Sultanate and Mughal ages are
of a later age than the profile's, and the living faiths' own words are printed nowhere.

**Government** (2 new of 20)

| house (tiers) | prints today | new | why, in one line | sources (grade) | face | lines | towns |
|---|---|---|---|---|---|---|---|
| Mayor and council (WCM) | Mayor and council | **Council of five** | no mayor: a town was run by a board of five (the panchakula of the inscriptions, whose president the governor named; the panchayat) | MAP_PANCHAKULA (MAP); YADAVA73, MAJUMDAR18 (RECALLED) | **the head of the five** (Head of the Five; the register's "Sarpanch" in plain English) | 1 of 13: "A mayor and council" to "A council of five" | M2 |
| Democratic assembly (CM) | Democratic assembly | **Great assembly** | the assembly that chose its committees by lot and decided by vote (the sabha of the southern inscriptions, which called itself the great assembly); "democratic" is the Greek world's word | NILAKANTA55, STEIN80 (RECALLED) | the speaker of the assembly, kept | 8 of 12: "citizen(s)" to "the city's householders", "householders" or "member"; "Citizen registration" to "Registration of members" | M1 |

The other 18: SAME 17 (the lord's overseer, steward and appointee and the noble governor, since that world had lords
and fiefs; the royal seat; guild governance and the guild consortium, since the town boards of the Gupta plates sat
the chief banker, the caravan leader and the chief artisan; the merchant oligarchy, the merchant assemblies of the
market towns; the town council; the elders, the householders and the headman; the town crier, whose orders went out
by drum); NOCOUNTER 1 (the city-state: the old republics were long gone).

**Infrastructure** (2 new of 22)

| house (tiers) | prints today | new | why | sources | face | lines | towns |
|---|---|---|---|---|---|---|---|
| Multiple water sources (VW) | Multiple water sources | **Wells and tanks** | a village drew its water from wells and its tank, the stepped reservoir the profile names; the rung above is RULED "Tanks and water channels" | STEIN80, LIVINGSTON02 (RECALLED) | none | 0 of 8 | V13 W16 |
| Advanced water infrastructure (M) | Advanced water infrastructure | **Stepwells and great tanks** | a great city's water was its stepwells and great reservoirs with their channels, not aqueducts | LIVINGSTON02, STEIN80 (RECALLED) | none | 3 of 11: "aqueducts, cisterns, and (distributed) fountains" to "stepwells, (great) tanks, and channels" | M12 |

The other 20: SAME 18 (the town and city halls where assemblies met, the courts, the prisons, the palace, the great
library of the monasteries); RULED 2 (Tanks and water channels, the labour house).

**Defense** (1 new of 19)

| house | prints today | new | why | sources | face | lines | towns |
|---|---|---|---|---|---|---|---|
| Citizen militia (HV) | Citizen militia | **Village militia** | no citizens there: the villagers' own levy and watch | STEIN80 (RECALLED) | the militia captain, kept | 1 of 12: "Armed citizen response" to "Armed villagers' response" | V3 |

The other 18: SAME 16; RULED 1 (the mercenary hall); GAME 1 (the warden's lodge).

**Economy** (5 new of 80)

| house (tiers) | prints today | new | why | sources | face | lines | towns |
|---|---|---|---|---|---|---|---|
| Annual fair (W) | Annual fair | **Temple fair** | the great yearly fair came with a temple's festival and its pilgrims, the region's traders and cattle with them | STEIN80, HALL80 (RECALLED) | none | 0 of 15 | W6 |
| Major annual fairs (CM) | Major annual fairs | **Temple fairs** | as the rung below, at a city's scale | STEIN80, HALL80 (RECALLED) | none | 0 of 13 | C7 M11 |
| International trade center (M) | International trade center | **Foreign merchants' exchange** | the port cities' exchanges where foreign merchants traded through the guilds and brokers; "international" is a modern word | HALL80, THAPAR02 (RECALLED) | the exchange master, kept | 1 of 5: "international merchant representatives" to "foreign merchants' representatives" | M10 |
| Wayside inn (H) | Wayside inn | **Wayside rest house** | the road's lodging was the rest house kings and merchants endowed for travellers and pilgrims | STEIN80, THAPAR02 (RECALLED) | the innkeeper, kept (it serves the inns too) | 1 of 5: "there would be no inn" to "there would be no rest house" | none in the 720 |
| Travelers' inn (V) | Travelers' inn | **Travelers' rest house** | as the wayside rest house | STEIN80, THAPAR02 (RECALLED) | the innkeeper, kept | 3 of 11: "a single", "one" and "a lone" inn to rest house | V2 |

The other 75: SAME 63 (the weekly market, since that world kept the seven-day week; the caravanserai, a word English
has from the Persian world that reached this one; the merchant guilds; the bankers; the granaries; the customs post);
RULED 7 (the palm-wine house, the relay inn, the bazaars, the daily and district bazaars); NOWORD 2 (the taverns: the
drinking houses of the old law, the panagara; the public bathhouse: the bathing steps of the tanks and rivers, the
ghats, whose word needs a gloss at most tables); NOCOUNTER 1 (the peat cutter); GAME 2.

**Crafts** (none new of 55): SAME 39; RULED 1 (the palm-wine maker); STAPLE 4; GAME 2 (the alchemists); NOWORD 3 (the
three apothecaries: the physician's dispensary and the druggist, words that need a gloss); NOCOUNTER 6: the maltster
(the first reader's), the cooper (stores went in jars and leather), the two sawmills (timber sawn by hand), the
chandler (oil lamps, not tallow candles) and the printing house (books were copied by hand on palm leaf; printing came
with the Portuguese in 1556). The cooper, the chandler and the sawmills are RECALLED and not searched.

**Religious** (1 new of 24)

| house | prints today | new | why | sources | face | lines | towns |
|---|---|---|---|---|---|---|---|
| Almshouse (WCM) | Almshouse | **Feeding house** | the charity there was food: the endowed feeding houses for pilgrims, the poor and the old, the "feeding" the profile names among the sacred institutions' civic work | NILAKANTA55, STEIN80 (RECALLED); their own word SNF (MAP_TIRUMUKKUDAL) | the almoner, kept | 1 of 11: "Burial of the poor" to "Last rites of the poor" | W1 |

The other 23: RULED 13 (the temples, the cremation rungs, the grove circle, the great temples as today); SAME 5;
NOWORD 3 (the hospital rungs: the "house of the sick" endowed beside a temple's college, at Tirumukkudal, MAP);
NOCOUNTER 1 (the foundling home, RECALLED and not searched); GAME 1.

**Entertainment** (2 new of 16)

| house | prints today | new | why | sources | face | lines | towns |
|---|---|---|---|---|---|---|---|
| Red light district (CM) | Red light district | **Courtesans' quarter** | the city's courtesans' quarter (the vesha of the old dramas and manuals) is a "courtesans' quarter" in English; "red light" is a nineteenth-century phrase | KAMASUTRA, SHUDRAKA (RECALLED) | the keeper of the houses, kept | 0 of 9 | C7 M6 |
| Brothel (red light district) (CM) | Brothel (red light district) | **Brothel (courtesans' quarter)** | as the rung above | KAMASUTRA, SHUDRAKA (RECALLED) | the keeper of the house, kept | 0 of 9 | C3 M6 |

The other 14: SAME 10; RULED 4 (the hall of music and dance, the college of music, the wrestling school, the great
arena).

**Criminal** (none new of 22): SAME 16 (the black market bazaar among them: "bazaar" is the word English took from
this world); RULED 1 (the message loft); GAME 5.

**Magic, Adventuring, Exotic** (none new of 24): GAME 24, the likes named in the cells (the village exorcist and
charm-maker, the writer of amulets, the pandits' quarter, the serpent kings).

### THE FACES (South Asian)

NEW 1: the mayor to **the head of the five** (Head of the Five), with the Council of five; it amends the RULED "Mayor"
(N-11 point 5 (a)), an office that world had not. KEPT with a reason of their own: the speaker of the assembly (with the
Great assembly), the innkeeper (it serves the rest houses and the inns alike), the almoner (with the Feeding house),
the exchange master, the overseer. RULED 16, ELSEWHERE 12 (the overlay's and U1's), as the first reader and the chair
left them. FOR THE CULTURES' LANE: "Head of the Five".

### THE COUNTS (South Asian, houses)

| shelf | NEW | RULED | SAME | NOWORD | NOCOUNTER | GAME | STAPLE | all |
|---|---|---|---|---|---|---|---|---|
| Government | 2 | 0 | 17 | 0 | 1 | 0 | 0 | 20 |
| Infrastructure | 2 | 2 | 18 | 0 | 0 | 0 | 0 | 22 |
| Defense | 1 | 1 | 16 | 0 | 0 | 1 | 0 | 19 |
| Economy | 5 | 7 | 63 | 2 | 1 | 2 | 0 | 80 |
| Crafts | 0 | 1 | 39 | 3 | 6 | 2 | 4 | 55 |
| Religious | 1 | 13 | 5 | 3 | 1 | 1 | 0 | 24 |
| Entertainment | 2 | 4 | 10 | 0 | 0 | 0 | 0 | 16 |
| Criminal | 0 | 1 | 16 | 0 | 0 | 5 | 0 | 22 |
| Magic | 0 | 0 | 0 | 0 | 0 | 11 | 0 | 11 |
| Adventuring | 0 | 0 | 0 | 0 | 0 | 6 | 0 | 6 |
| Exotic | 0 | 0 | 0 | 0 | 0 | 7 | 0 | 7 |
| all | 13 | 29 | 184 | 8 | 9 | 35 | 4 | 282 |

### THE COLLISIONS' RUN (South Asian)

`hn2-collisions.mjs` over `TABLE-2.tsv`, exit 0: 42 changed or ruled houses; (a) 0; (b) 0; (c) 0 (the one note again:
"the head monk" on the abbot and the senior abbot); (d) 33 move in an A-to-Z list, and a search for "mayor",
"democratic", "aqueduct", "almshouse", "citizen", "inn", "international" or "red light" no longer finds the house in a
South Asian town.

### THE STORED SENTENCES AND THE ROSTER'S QUESTIONS (South Asian)

`hn2-scan.mjs :: oldLineTowns`: the stepwells' description 12; the foreign merchants' exchange's description 5; the
village militia's services 3; the travellers' rest house's description 2; the great assembly's description 1 and
services 1. Each is a stored copy of a line `hn2-lines.mjs` covers, read at print; nothing stored moves. THE HOUSES
WITH NO COUNTERPART, towns of the 720 by tier (the roster's question, N-11 point 5 (d), the chair's to rule): the
sawmill (commercial) W6 C7 M12; the cooper W6 C6 M12; the chandler W4 C7 M11; the printing house C5; the foundling
home C1; the peat cutter H1; the maltster V1; the sawmill V1; the city-state M1. In the East Asian, by the same run:
the sawmill (commercial) W1 C7 M16; the sawmill V3; the peat cutter H1 V4; guild governance W2; the guild consortium
C2 M1; the democratic assembly M2.

### FINDINGS BEYOND THE NAMES (South Asian; named, not built)

- THE OFFICE REGISTER'S SOUTH ASIAN WORDS (`cultureOfficeTitles.js`): "Faujdar" and "Subahdar" are Mughal titles, and
  "Sarpanch" a later Persian compound, of a later age than the profile's; they are the cultures' builder's (U3's) to
  weigh, of N-12 point 5 (h)'s kind "a word of another age". The face proposed here for the Council of five says the
  register's "Sarpanch" in plain English.
- LINES OF KEPT HOUSES THAT READ ANOTHER WORLD, not the old word of any name here: the almshouse's "church endowment"
  (the church's gate and leaf); the village headman's "Tithe and dues"; the chandler's tallow (a NOCOUNTER house).
- U3 OF THE EIGHTEENTH CHAIR'S SOUTH ASIAN BRIEF gives "the noble fief" a plain word: that world held fiefs of its
  kings, so the plain word may keep "fief"; the noble governor keeps its name here.

### THE CHAIR'S RULINGS MET, JUDGED (South Asian; COMMON point 13)

- **N-11 point 5, the RULED cells: RIGHT.** The bazaars (the word English took from this world), the tanks and water
  channels (the profile's own words, and the rungs below and above now take the same water), the palm-wine house and
  maker, the relay inn, the mercenary hall, the hall of music and dance, the college of music, the wrestling school,
  the great arena, the labour house, the message loft, the great and grand temples as today. The cremation rungs are
  right as names; their lines are the row builder's, written whole or struck (N-12 point 4 (f)).
- **N-12 point 5 (e), "Purohit" leaves: RIGHT** (a living faith's own title).
- **N-11 point 5 (a), the mayor's "Mayor": SUPERSEDED IN THIS CULTURE** by the head of the five.
- **U3 (the eighteenth chair's) and N-8 point 7: RIGHT IN KIND.** The office words follow the culture's register; this
  reader's houses keep "lord" and "noble" where that world had them.
- **N-18 point 4 (c): APPLIED**, and with it the start file's "every such cell says which": the lord's houses are SAME
  here and NEW in the East, each with its reason.

## APPENDIX: THE TOOLS AND HOW THEY RAN

From the repository root, after `npm ci`, scratch outside the repository, in this order (each exited 0):
1. The first reader's tools once at the base: `cn-inventory.mjs <s>/inventory.json`; `cn-table.mjs <s>/TABLE-rerun.tsv
   all` (equal to `TABLE.tsv`); `cn-collisions.mjs` and `cn-lines.mjs` over `TABLE.tsv`; `cn-scan.mjs` over the 720.
2. `node docs/chair/2026-12-13/nineteenth/house-names-measure-2/tools/hn2-table.mjs
   docs/chair/2026-12-13/nineteenth/house-names-measure-2/TABLE-2.tsv`: the table for the cultures closed so far.
3. `node .../tools/hn2-collisions.mjs <TABLE-2.tsv>`: the ladder; exits 1 on a collision.
4. `node .../tools/hn2-lines.mjs <TABLE-2.tsv>`: the lines of every NEW cell (`--all` prints the clean lines too).
5. `node .../tools/hn2-scan.mjs <TABLE-2.tsv> <s>/scan720.json r2` (about 90 seconds): the towns and the stored
   sentences.
