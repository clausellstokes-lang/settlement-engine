# HOUSE NAMES MEASURE 4: the report

A reader seat of the nineteenth chair (the chair is session_01FbPLbd8Yzbwhf42pzargjB). It changes no source and no test.
Base `7c979411d8ce4ba8792bd075447bbe48ecc19106` (CULTURE NAMES MEASURE 1's close, read by name at seating). THE SECOND
PASS of the houses' names for the Germanic-, the Norse- and the Celtic-inspired cultures, by the owner's word of
2026-12-13 ("Look at all 180+ institutions to see and use the appropriate counterparts for each culture where appropriate
and relevant"), as N-18 point 4 rules it and N-19 point 11 seats it. Every figure names the tool that took it; the tools
are in `tools/` beside this file and each runs again from the repository root. "Banked" means the census plan's own 720
births (`censusPlan('r2')`).

## THE ONE TABLE

| culture | read | NEW (of them, the owner's proposals) | RULED | SAME | NOWORD | NOCOUNTER | GAME | STAPLE | faces NEW | collisions | lines with the old word | banked towns where a NEW house stands |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Germanic-inspired | whole, 282 of 282 and 185 faces | 31 (13) | 11 | 186 | 8 | 4 | 38 | 4 | 14 | exit 0 | 54 of 425 | 66 of 69 |
| Norse-inspired | whole, 282 of 282 and 185 faces | 36 (none: the six's church words are not this world's) | 18 | 105 | 12 | 71 | 36 | 4 | 13 | exit 0 | 92 of 446 | 58 of 58 |
| Celtic-inspired | whole, 282 of 282 and 185 faces | 34 (none) | 18 | 95 | 10 | 83 | 38 | 4 | 10 | exit 0 | 71 of 425 | 61 of 61 |

The figures above include THE FURTHER UNIT at the end of this report (seven cells); each culture's shelf tables stand as
at that culture's push, and the further unit lists the cells it moves.

## METHOD

- **THE QUESTION, for every name**: what the house is in the game (its catalogue row, description, services, face, goods:
  `institutionalCatalog.js`, `institutionServices.js`); what that world had for it and what it was called; the word to
  print by the bar of the start file (a word a table knows without a gloss; never a living faith's own term save the
  named exception; nothing of a later age than the culture's own; a word true of every world a key blends; a renaming
  and never a new house).
- **THE VERDICTS**: NEW (a proposal), RULED (the record's cell; a judgement rides in its reason), SAME (that world's own
  name is the plain word, with that world's word beside it), NOWORD (that world had it, its own word needs a gloss, plain
  English says no more), NOCOUNTER (that world had no such house; the name stays), GAME (the game's own), STAPLE (the
  staple lane's rows).
- **THE TOOLS**, each copied from the first reader's and changed: `hn4-proposals.mjs` (the words as data, with each
  culture's own word for every SAME cell); `hn4-table.mjs` (writes `TABLE-2.tsv` in the first reader's twelve columns,
  and stops when any house lacks a reasoned cell); `hn4-collisions.mjs` (the first reader's guard, renamed); `hn4-lines.mjs`
  (`cn-lines.mjs` widened: every line of a NEW house that carries its old word, named with the phrase that would stand in
  its place, written whole to `LINES-2.tsv`); `hn4-scan.mjs` (`cn-scan.mjs`, counting NEW cells alone over the banked 720).
- **THE SOURCES**, graded as the start file orders: RECALLED (a work known, by author, title and year), MAP (a search's
  summary), SEARCHED AND NOT FOUND. No search was run for the Germanic-inspired: its sources are RECALLED or the game's own
  files, named in each row.

## THE GERMANIC-INSPIRED (`germanic`)

**THE WORLD READ.** The German lands of the high and late middle ages, with the English parish's and manor's words beside
them. In the game: its people's names (Conrad, Dietrich, Heinrich; Müller, Schmidt); its office ladder
(`cultureOfficeTitles.js`: Bauermeister, Schultheiss, Vogt, Burgomaster, Zunftmeister, Marschall, Graf, König, Kaiser);
its overlay (the mayor's honorific "Burgomaster"); its profile ("Towns of timber and stone, run by guilds and estates";
the green; "Parish observance coexists with household customs, saints"; guild-regulated crafts and overland fairs; ale;
the hall at the head of the broad street). A key that blends two worlds takes a word true of both (N-8 point 7 (c)). The
gate holds the church's stored words here (N-12 point 4 (c)), so its lines print the parish, the tithes and the priest.

**THE COUNTS** (`hn4-table.mjs`), houses by shelf and verdict:

| shelf | NEW | RULED | SAME | NOWORD | NOCOUNTER | GAME | STAPLE |
|---|---|---|---|---|---|---|---|
| Economy (80) | 4 | 4 | 66 | 2 | 2 | 2 | 0 |
| Crafts (55) | 1 | 0 | 49 | 1 | 0 | 0 | 4 |
| Religious (24) | 11 | 2 | 11 | 0 | 0 | 0 | 0 |
| Government (20) | 6 | 0 | 8 | 6 | 0 | 0 | 0 |
| Infrastructure (22) | 3 | 1 | 18 | 0 | 0 | 0 | 0 |
| Defense (19) | 1 | 0 | 18 | 0 | 0 | 0 | 0 |
| Criminal (22) | 0 | 1 | 9 | 0 | 0 | 12 | 0 |
| Entertainment (16) | 3 | 3 | 8 | 0 | 2 | 0 | 0 |
| Magic (11), Adventuring (6), Exotic (7) | 0 | 0 | 0 | 0 | 0 | 24 | 0 |
| **all 282** | **29** | **11** | **187** | **9** | **4** | **38** | **4** |

Faces (185): 14 NEW, 10 named for another unit, 161 follow their houses unchanged.

### EVERY NEW CELL, SHELF BY SHELF, OLD BESIDE NEW

Lines are `hn4-lines.mjs` (the house's lines that carry the old word, of all its lines, each in `LINES-2.tsv` with its
twin). Towns are `hn4-scan.mjs` (banked births of this culture where the house stands, by tier: T thorp, H hamlet, V
village, W town, C city, M metropolis).

| shelf | stored (prints today) | new | why, in one line | source, grade | face | lines, and the twin | towns |
|---|---|---|---|---|---|---|---|
| Economy | Shepherd collective | Common flock | "collective" as a noun is a word of the twentieth century; the village kept one common flock under a hired shepherd | RECALLED: the Oxford English Dictionary for the noun; Werner Rösener, Peasants in the Middle Ages (1985) for the common herd | the head shepherd, unchanged | 0 of 5 | 2 (T2) |
| Economy | International trade center | Merchants' exchange | "international" is Bentham's coinage and "trade center" a modern phrase; that world's great towns had the merchants' exchange (Bruges' Beurs) and the Hanse's house | RECALLED: Jeremy Bentham, An Introduction to the Principles of Morals and Legislation (printed 1780); Philippe Dollinger, The German Hansa (1964) | the exchange master, unchanged: it agrees | 1 of 5: "international merchant representatives" to "foreign merchants' representatives" | 10 (M10) |
| Economy | Coaching inn | Relay inn | the scheduled coach is of the seventeenth century; that world's roads had inns that kept horses for hire and for relays; the five's ruled word (N-11 point 5) | RECALLED: Dorian Gerhold, Carriers and Coachmasters (2005) | the relay-inn keeper | 11 of 23: "scheduled coach departures" to "horses for hire"; "coaches on a schedule" to "horses kept ready"; "travellers by coach" to "travellers on the road"; "for coaches and dispatch riders" to "for travellers and dispatch riders"; "the coaching route" to "the relay road" | 13 (W2 C4 M7) |
| Economy | Caravanserai | Merchants' inn | the caravanserai is the Persian and Arab world's; that world lodged merchants, their beasts and their goods in walled courtyard inns | RECALLED, no work named | the merchants' innkeeper (Host) | 15 of 30, every description: "desert trade" to "overland trade"; "desert merchants", "desert traders" to "overland merchants"; "camels" to "horses and mules"; "caravans" to "wagon trains"; "the desert settlement" to "the settlement". NOT PRINTABLE YET until those phrases are twinned | 1 (M1) |
| Crafts | Jeweller | Goldsmith | that world worked precious metal and stones into rings and seals in the goldsmiths' craft and guild; "jeweller" is the later trade's word | RECALLED: T. F. Reddaway and Lorna E. M. Walker, The Early History of the Goldsmiths' Company 1327-1509 (1975) | the goldsmith (Goldsmith) | 0 of 15; its "Jewellery" services read true of a goldsmith | 3 (W3) |
| Religious | Access to parish church (Access to a house of worship) | Access to a parish church | PROPOSAL FOR THE OWNER: the profile's parish | the profile; N-18 point 4 (d) | none | 5 of 22: "house of worship" to "parish church" | 24 (T11 H13) |
| Religious | Parish church (House of worship) | Parish church | PROPOSAL FOR THE OWNER: the stored name itself | the profile | the priest (the overlay's, unchanged) | 1 of 14: "The temple space" to "The church" | 8 (V8) |
| Religious | Parish churches (2-5) (Houses of worship) | Parish churches | PROPOSAL FOR THE OWNER | the profile | the dean | 2 of 12: "houses of worship", "its house of worship" to "parish churches", "its parish church" | 12 (W12) |
| Religious | Parish churches (10-30) (Houses of worship) | Parish churches | PROPOSAL FOR THE OWNER | the profile | the dean | 1 of 10: "A house of worship to every quarter" to "A parish church to every quarter" | 9 (C9) |
| Religious | Parish churches (50-100+) (Houses of worship) | Parish churches | PROPOSAL FOR THE OWNER | the profile | the dean | 0 of 9 | 11 (M11) |
| Religious | Graveyard | Churchyard | PROPOSAL FOR THE OWNER: the consecrated ground about the parish church (Kirchhof) | RECALLED, no work named | none | 1 of 11: "beside the house of worship" to "beside the parish church" | 8 (V8) |
| Religious | Parish burial grounds (Burial grounds) | Churchyards | PROPOSAL FOR THE OWNER: each parish its own, as the house's line says | the house's own line | none | 0 of 13 (a churchyard is a burial ground: that word reads true) | 12 (W12) |
| Religious | Priest (resident) | Parish priest | PROPOSAL FOR THE OWNER: the house's line is the parish priest's (sacraments, tithes) | the house's own line | the priest, unchanged | 0 of 13 | 8 (V8) |
| Religious | Monastery or friary (Monastic house) | Abbey | PROPOSAL FOR THE OWNER: "Monastery" is a services key and may not print; its face is the abbot, who keeps an abbey | the guard, by execution | the abbot, unchanged | 0 of 15 | 1 (W1) |
| Religious | Cathedral (10,000+ only) (Great temple) | Cathedral | PROPOSAL FOR THE OWNER: the bishop's seat (Dom, Münster) | the house's own line | the bishop | 1 of 13: "the great temple" to "the cathedral" | 3 (C3) |
| Religious | Great cathedral (Grand temple) | Great cathedral | PROPOSAL FOR THE OWNER: the stored name itself | the house's own line | the bishop | 0 of 15 | 9 (M9) |
| Government | Lord's reeve (Lord's overseer) | Lord's reeve | PROPOSAL FOR THE OWNER: the stored name itself; the manor's officer, the English word that renders the German Meier and Schultheiss | RECALLED: H. S. Bennett, Life on the English Manor (1937) | the reeve | 0 of 5 | 2 (T2) |
| Government | Lord's appointee | Lord's bailiff | the register's word at a town is Vogt, which English renders "bailiff"; the face's pool already holds "Bailiff" | `cultureOfficeTitles.js`; RECALLED for the rendering | the lord's bailiff (Bailiff) | 1 of 10: "the lord's appointee" to "the lord's bailiff" | 1 (W1) |
| Government | Village reeve (Village overseer) | Village reeve | PROPOSAL FOR THE OWNER: the stored name itself; elected from the peasantry to order the labour dues | RECALLED: Bennett (1937) | the reeve | 0 of 10 | 1 (V1) |
| Government | Mayor and council | Burgomaster and council | the register's head of a town and its council is the Burgomaster, a word English has from that world | `cultureOfficeTitles.js`; the overlay; RECALLED: Merriam-Webster for the English word | the burgomaster (Burgomaster) | 1 of 18: "A mayor and council" to "A burgomaster and council" | 1 (W1) |
| Government | Guild consortium | Council of guilds | "consortium" is a later business word; the guilds' masters sat as the council after the guild risings of the fourteenth century | RECALLED: the Cologne Verbundbrief (1396) | the speaker of the guilds | 6 of 16: "a consortium of guild masters" to "a council of guild masters" | 2 (C1 M1) |
| Government | City-state government | Free city council | "city-state" is a coinage of the 1890s; that world's self-ruling towns were the free cities, under their council and burgomasters | RECALLED: W. Warde Fowler, The City-State of the Greeks and Romans (1893) | the first burgomaster | 1 of 16: "city-state territory" to "the free city's territory" | 3 (M3) |
| Infrastructure | Aqueduct or water system | Conduits and fountains | the aqueduct is Rome's; that world's towns piped water in timber and lead conduits to public fountains, as the house's line says | RECALLED: London's Great Conduit (1245); the Röhrbrunnen | none | 0 of 9 | 9 (C9) |
| Infrastructure | Advanced water infrastructure | Waterworks | "infrastructure" is a word of the twentieth century; the great towns raised water by wheels and towers (Wasserkunst) | RECALLED: Augsburg's water towers (from 1416) | none | 3 of 11: "aqueducts" to "conduits" | 11 (M11) |
| Infrastructure | Palace/government complex | Palace and chancery | "government complex" and "ministries" are later; that world governed from the prince's palace and its chancery (Kanzlei) | RECALLED, no work named | none (a seat) | 3 of 11: "ministries" to "the chancery's offices" | 11 (M11) |
| Defense | Citadel | Castle | the citadel is an Italian fortress of the sixteenth century; the inner fortress of that world's towns was the town castle (Burg), kept by the castellan | RECALLED, no work named | the castellan, unchanged: it agrees | 0 of 19 | 14 (W1 C6 M7) |
| Entertainment | Opera house | Hall of music | opera is Italy's, of 1600; that world's elite patronage of music was the court's musicians and the mastersingers' contests; the Arabic- and Steppe-inspired word | RECALLED: Peri's Euridice (1600); Hans Sachs and the Nuremberg mastersingers | the master of the hall | 1 of 12: "an original operatic work" to "an original work of music" | 7 (M7) |
| Entertainment | Brothel (red light district) | Brothels | the town-licensed brothels (Frauenhaus); "red light district" is a phrase of the 1890s, the phrase of N-20 point 11 (f) | RECALLED: Lyndal Roper, The Holy Household (1989), for Augsburg's civic brothel | the madam, unchanged | 0 of 12 | 8 (C4 M4) |
| Entertainment | Red light district | Brothel quarter | one of the four names of N-20 point 11 (f); the brothels' lane (Frauengasse) | as above | the district madam, unchanged | 0 of 12 | 12 (C5 M7) |

**THE FACES, NEW** (14): the relay-inn keeper; the merchants' innkeeper (Host); the goldsmith; the burgomaster; the
lord's bailiff; the speaker of the guilds; the first burgomaster (for the doge: one city's word); the master of the hall;
the fencing master (with the RULED Fencing school); and, PROPOSALS FOR THE OWNER with the reeve's and the church's words,
the reeve (the overseer today), the granary reeve (the granary keeper today), the peat-reeve (the peat-master today), the
dean (the senior priest today), the bishop (the chief priest today).

### THE OWNER'S PROPOSALS, JUDGED (the start file's (c))

The thirteen houses and five faces above marked PROPOSAL FOR THE OWNER are the church's and the manor's own words, the
one named exception to the rule against a faith's own term, made for his eye (N-18 point 4 (d), N-19 point 11 (b)).
- **JUDGED RIGHT**: the church's rungs as "Parish church" and "Parish churches" (the profile names parish observance, and
  the gate already prints the parish in its lines; "Church", the first reader's, was weighed and says less), the
  churchyard rungs, the parish priest, the cathedral rungs and the dean and the bishop with them.
- **JUDGED RIGHT, with its reason named**: the Abbey (the stored "Monastery" may not print, being a services key; the
  face is the abbot); the reeve's words (the reeve is England's office; in the German lands it was the Meier or the
  Schultheiss, whose usual English rendering is "reeve", so the word is true of both worlds the key blends).
- **THE SLAVIC-INSPIRED** (HOUSE NAMES MEASURE 5's culture, judged here only as the start file asks): it SHOULD have the
  like only if the owner takes these. Its gate already holds the church's words in its lines, so "Church" and
  "Cathedral" would agree with what it prints; against it stands its profile's "temples or churches", for which today's
  neutral word is the honest one. That reader weighs it.

### THE GOVERNMENT SHELF AND THE HOUSES OF OFFICE (looked at hardest)

| house | verdict | the word |
|---|---|---|
| Mayor and council | NEW | Burgomaster and council (the register: Burgomaster at a town and above) |
| Lord's steward | NOWORD | Meier, the lord's steward over a manor (the register's Vogt); "steward" is that office in English |
| Lord's appointee | NEW | Lord's bailiff (the register's Vogt) |
| Noble governor | NOWORD | Landvogt (a city), Statthalter (a metropolis); English renders both "governor" |
| Town hall, City hall | SAME | Rathaus: the town hall |
| Royal seat | NOWORD | Pfalz, the king's palace-seat (the register's König and Kaiser) |
| Palace/government complex | NEW | Palace and chancery |
| Lord's reeve, Village reeve | NEW, the owner's | the reeve |
| Village headman | NOWORD | Bauermeister or Schultheiss (the register) |
| Town council, City administration | SAME | the Rat and its clerks |
| Guild governance | SAME | the guild regime (Zunftregiment) |
| Guild consortium | NEW | Council of guilds |
| Merchant oligarchy | NOWORD | Patriziat, the patrician families; "patrician" would read as Rome's |
| City-state government | NEW | Free city council |
| Democratic assembly | NOWORD | Bürgerversammlung, the burghers' sworn assembly |
| Informal elder consensus, Head-of-household consensus, Household elder, Village elder | SAME | plain |
| Town crier | SAME | Ausrufer |
| Courthouse, Multiple courthouses, Multiple court buildings | SAME | Gericht |
| Small prison/stocks, Large prison, Massive prison | SAME | Pranger and Turm; Kerker |

### THE CELLS THAT KEEP TODAY'S NAME, AND WHY

- **NOWORD (9)**: the Caravaneer's post and the Caravan masters' exchange (the lord's escort of wagon trains, Geleit;
  "caravan" is plain English for merchants travelling in company); the Luxury goods quarter (the mercers, Krämer); the
  Lord's steward, the Noble governor, the Village headman, the Merchant oligarchy, the Democratic assembly and the Royal
  seat (above). (The two brothel houses were NOWORD at the first push; N-20 point 11 (f) made them NEW.)
- **NOCOUNTER (4)**: the Slave market and its district (no market in persons in that age); the Theaters and Multiple
  theaters (no permanent playhouse; plays were staged in the square and the church).
- **GAME (38)**: Magic, Adventuring and Exotic whole; the thieves', the assassins' and the underground houses; the
  Listening post (a trench word of 1915, weighed) and the Chroniclers' exchange; the Black market and its bazaar
  ("bazaar" is the Persian world's word, weighed: no word of that world reads plainly better).
- **SAME (187)**: each with that world's own word in `TABLE-2.tsv`. Weighed and kept as plain: "cartographer" and
  "textile" (later words, plain and clear); "sewage" (a later word; "sewers" its medieval twin); the Printing house,
  which is this world's own (Mainz, the 1450s); the Free company hall (the free companies of the fourteenth century had
  German captains).

### A FINDING BESIDE THE NAMES

The Caravanserai's description lines (two in the catalogue and four variants, at every tier) all speak of the desert
trade, camel stabling and caravans. In a Germanic-inspired town they put a desert where the profile has none, under any
name; the scan finds the house in 1 of the 69 banked births. Its twins (above) cure the name's lines; whether the house
should stand there at all is the roster's question (N-11 point 5 (d)), named and not answered.

### THE COLLISIONS' RUN

`hn4-collisions.mjs` over `TABLE-2.tsv`: exit 0. 40 changed cells (29 NEW, 11 RULED); no two houses of one tier block
print one name, on the shown name or the label; no new name equals another house's key or label, a services key or a
service's name; no two faces of one tier print one title, and no new honorific is another office's name. Barred on the
way: "Monastery" (a services key, hence the Abbey), "the guildmaster" (another face's title, hence the speaker of the
guilds), and the honorifics "Caravanserai Keeper", "Granary Keeper" and "Peat-Master", which kept the old word. 23
houses move in an A-to-Z list.

### THE WEIGHT

`hn4-scan.mjs` over the banked 720: 69 Germanic-inspired births (T16 H13 V8 W12 C9 M11). A NEW house stands in 66 of them;
a NEW face sits in 35 (the dean 32, the coaching-inn keeper 13, the granary reeve 12, the bishop 12, the lanista 8, the
impresario 7, the jeweller 3, the reeve 2, the lord's appointee 1, the caravanserai keeper 1, the peat-reeve 1). Each
house's towns are in the NEW table. The old word stands in a stored description in: Access to parish church 20 towns,
Coaching inn 13 (and its services in 10), Advanced water infrastructure 11, Palace/government complex 11, Parish
churches (2-5) 9, International trade center 4, Parish churches (10-30) 4, Graveyard 3, City-state government 3 (a
service), Guild consortium 2, Mayor and council 1, the Caravanserai 1. A NEW house is named inside a stored sentence along
the first reader's paths (the house descriptions 42 strings in 40 towns, the goals, the cast's lines), each read at print
by the door's twin of the seam (the first reader's CN-5); nothing stored moves.

### THE CHAIR'S RULINGS MET, JUDGED (COMMON point 13)

- **N-12 point 4 (a), the Germanic column.** Grove Circle, Fencing school, Great arena, and the alehouse, the market
  square and the charnel house as today: RIGHT (the fencing guilds' public prize-fights are this world's own; the
  Beinhaus is its own; the tournament lists were weighed for the arena). **The Bardic college as today: WRONG.** The
  bard is the Celtic world's word; this world's formal teaching of song was the mastersingers' song school (Singschule);
  "Song school", or the Latin- and Greek-inspired "College of music", would read true. The cell stands as RULED.
- **N-12 point 4 (b), amended by N-18 point 4 (d)**: RIGHT to amend; the proposals are tabled above.
- **N-12 point 4 (c), the gate holds the church's words here**: RIGHT, and the proposals agree with the lines it prints.
- **N-12 point 4 (d)**: "Workhouse" kept: right in the word, though the house (Zuchthaus, Arbeitshaus) is of the sixteenth
  and seventeenth centuries, later than the profile. "Rookery" kept: right.
- **N-18 point 4 (c), the counterpart first**: applied cell by cell; where the plain name stays, the cell says which of
  the three reasons keeps it.
- **N-19 point 6 (a)**: the druid's words held for the Celtic-inspired alone, so the Germanic Elder Grove Council reads
  plain beside the profile's groves: RIGHT.

## THE NORSE-INSPIRED (`norse`)

**THE WORLD READ.** The Viking Age, about 800 to 1050, as CULTURES MEASURE 3 read it over 124 births (its report at
`e3495247151d`, "THE AGE"), and I take its reading: the profile's long halls and boat sheds by a landing; law speakers
in assembly beneath a chieftain or royal representative; "Halls serve as trading places before specialized commercial
institutions emerge"; household rites, oath sites, burial memory and formal sanctuaries; crews, ringworks, earth banks,
beacons and a warrior following. Its register (`cultureOfficeTitles.js`): Jarl, Lawspeaker, Hersir, Stallari, King, High
King; its overlay: the lord and the headman Jarl, the priests Godi and Gydja. READ FIRST, by `git show` alone: that
report's renamed families, its leaks and coherence, its offices (with its names for the eight houses of office) and its
units M3-1 to M3-11, and its gate measure's druid and builder notes. WHAT A HOLDER OF A RENAMED HOUSE STILL PRINTS IN THE
OLD WORD, by its counts: the lanista (18 towns), the castellan (28), the charnel house's service, the gladiators' lines;
each face is tabled below with its house. Because this world had no specialized commercial institutions, no guilds, no
monks and no prisons, NOCOUNTER is this culture's commonest verdict after SAME: the house stands and keeps its name, and
whether it should stand there is the roster's question (N-11 point 5 (d)), named and not answered.

**THE COUNTS** (`hn4-table.mjs`), houses by shelf and verdict:

| shelf | NEW | RULED | SAME | NOWORD | NOCOUNTER | GAME | STAPLE |
|---|---|---|---|---|---|---|---|
| Economy (80) | 3 | 4 | 41 | 3 | 27 | 2 | 0 |
| Crafts (55) | 3 | 0 | 28 | 0 | 20 | 0 | 4 |
| Religious (24) | 2 | 9 | 3 | 2 | 8 | 0 | 0 |
| Government (20) | 6 | 0 | 4 | 4 | 6 | 0 | 0 |
| Infrastructure (22) | 7 | 1 | 5 | 3 | 6 | 0 | 0 |
| Defense (19) | 8 | 0 | 10 | 0 | 1 | 0 | 0 |
| Criminal (22) | 0 | 1 | 9 | 0 | 0 | 12 | 0 |
| Entertainment (16) | 3 | 3 | 5 | 0 | 5 | 0 | 0 |
| Magic (11) | 2 | 0 | 0 | 0 | 0 | 9 | 0 |
| Adventuring (6), Exotic (7) | 0 | 0 | 0 | 0 | 0 | 13 | 0 |
| **all 282** | **34** | **18** | **105** | **12** | **73** | **36** | **4** |

Faces (185): 12 NEW, 9 named for another unit, 164 follow their houses unchanged.

### EVERY NEW CELL, SHELF BY SHELF, OLD BESIDE NEW

Sources: CULTURES MEASURE 3's report (`e3495247151d`), read by `git show`, is the first source for this world; the rest is
RECALLED, the works named where one is: Else Roesdahl, The Vikings (1987, English 1991), for the towns, the ramparts, the
houses, the trade and the burials; Gwyn Jones, A History of the Vikings (1968), for the assemblies, the kings and jarls
and the warband; Jesse Byock, Viking Age Iceland (2001), for the thing, the lawspeaker, the goði and the hreppr. No
search was run.

| shelf | stored (prints today) | new | why, in one line | face | lines, and the twin | towns |
|---|---|---|---|---|---|---|
| Economy | Shepherd collective | Summer pasture | "collective" is a twentieth-century word; flocks went to the shared summer pastures and their shielings (sel, sæter) | the head shepherd, unchanged | 0 of 5 | 3 (T3) |
| Economy | International trade center | Trading hall | the profile's own words, "Halls serve as trading places"; one of the four names of N-20 point 11 (f) | the exchange master, unchanged | 1 of 5: "international merchant representatives" to "foreign merchants' representatives" | 13 (M13) |
| Economy | Docks/port facilities | Landing and boat sheds | the profile's own words: ships were beached at a landing and housed in boat sheds (naust) | the landing master ("wharfinger" is a later word) | 4 of 23: "dock" to "landing"; "wharfage" to "landing dues" | 9 (W2 C1 M6) |
| Crafts | Jeweller | Silversmith | that world's wealth was silver, worked into arm-rings and brooches | the silversmith | 0 of 15 | 0 |
| Crafts | Vintner | Wine merchant | no grape grew there; Rhenish wine came through the trading towns (M3-10) | the wine merchant | 9 of 23, every description: "Presses and ages wine from local grapes". PRINTABLE ONLY WITH WHOLE-LINE TWINS ("Buys wine brought from the south and sells it by the cask"), or the row is struck, as N-12 point 4 (f) rules the cremation rungs | 14 (W1 C3 M10) |
| Crafts | Village scribe | Rune carver | that world wrote in runes on wood and stone; parchment and letters came with the church | the rune carver | 8 of 9. NOT PRINTABLE YET: the line that stops it is "Copies letters, draws up simple contracts, reads documents for the illiterate", with its services "Letter writing", "Contract recording" and "Document reading": a written world's work, which runes did not do | 0 |
| Religious | Graveyard | Burial mounds | mounds were raised over the dead (haugr), the profile's "burial memory"; no burial mound prints today (M3) | none | 2 of 11: "Consecrated ground" (the church's line, which the leaf twins) to "Hallowed ground" | 8 (V8) |
| Religious | Parish burial grounds (Burial grounds) | Grave fields | a town's dead lay in grave fields of mounds and stone settings beyond it (Birka, Lindholm Høje) | none | 5 of 13: "congregation" to "household"; "sexton" to "keeper of the graves" | 11 (W11) |
| Government | Lord's steward | Jarl's steward | the lord here is the jarl, as the overlay prints him; his estates were kept by stewards (ármaðr) | the steward, unchanged | 0 of 14 | 1 (H1) |
| Government | Lord's appointee | Jarl's appointee | the lord here is the jarl | the jarl's appointee | 0 of 10 ("the lord's appointee" reads true of the jarl's) | 0 |
| Government | Noble governor | King's jarl | the register's appointed ruler of a city is the Jarl: a king's jarl governed for him, as at Hlaðir | the governor (the overlay's) | 6 of 14: "royal or ducal appointee" to "the king's jarl"; "noble fief" to "the king's land" | 1 (M1) |
| Government | Mayor and council | Lawspeaker and assembly | the register's word for a council's first is Lawspeaker; the profile's law speakers bargain in assembly | the lawspeaker | 9 of 18: "mayor", "council", "elected" to "lawspeaker", "assembly", "chosen at the assembly" | 3 (W1 M2) |
| Government | Democratic assembly | Freemen's assembly | the assembly (þing) where every free man spoke; "democratic" is the Greek world's word | the speaker of the assembly, unchanged | 6 of 16: "voters" to "free men"; "ordinances" to "laws" | 0 |
| Government | Royal seat | King's hall | the king held court in his hall | the monarch (the overlay's) | 6 of 14: "the crown" to "the king" | 3 (M3) |
| Infrastructure | Dwellings (1-8), (5-25), (15-100) (Dwellings) | Longhouses | that world lived in longhouses, the profile's "long halls" | none | 0 of 7 each | 6 (T6), 13 (H13), 8 (V8) |
| Infrastructure | Town hall | Assembly ground | the profile's own words: that world met in the open at its assembly ground | a seat | 1 of 12: "administrative center" to "the assembly's place" | 11 (W11) |
| Infrastructure | City hall | Assembly hall | a larger place's meeting hall | a seat | 2 of 16: "Impressive civic building" to "The assembly's great hall" | 20 (C7 M13) |
| Infrastructure | Advanced water infrastructure | Town wells | a great town of that age drew its water from many timber-lined wells, as at Hedeby; one of the four names of N-20 point 11 (f) | none | 3 of 11: "aqueducts" to "wells"; "fountains" to "troughs" | 13 (M13) |
| Infrastructure | Palace/government complex | Great hall | the profile's "Great halls": the seat of rule, which no house prints today (M3) | a seat | 3 of 11: "palace, ministries" to "the great hall and its men" | 13 (M13) |
| Defense | Town walls | Ringwork | the profile's own word: that age ringed its towns with earth banks and timber (Hedeby, the Trelleborg forts), not stone | none | 3 of 9: "Stone fortifications" to "Earth and timber banks" | 8 (W8) |
| Defense | City walls and gates | Ramparts and gates | as the rung below | none | 4 of 10: "Masonry walls" to "Earth and timber ramparts" | 7 (C7) |
| Defense | Massive walls and fortifications | Great ramparts | as the rung below | none | 3 of 8: "walls" to "ramparts" | 13 (M13) |
| Defense | Barracks | Warriors' hall | a warrior following lodged in its lord's hall | the garrison commander's, below | 3 of 12: "garrison" to "warband" | 5 (W5) |
| Defense | Garrison | Warband | the profile's "warrior following", never printed today (M3): the lord's sworn warband (lið, hirð) | the warband leader | 0 of 13 | 7 (C7) |
| Defense | Multiple garrisons | Warbands | as the rung below | the warband leader | 5 of 11: "garrison" to "warband" | 13 (M13) |
| Defense | Citadel | Stronghold | the citadel is the sixteenth century's and the castle a later age's; the inner fortress was the fort (borg) | the keeper of the stronghold (M3-6) | 0 of 19 | 14 (W1 C6 M7) |
| Defense | Free company hall | Mercenary hall | "free company" is a fourteenth-century European word; the five's ruled word | the company captain, unchanged | 0 of 13 | 1 (W1) |
| Magic | Traveling hedge wizard | Wandering seer | GAME, with a plain word that reads better: the small magic was the seer's, who went from farm to farm (the völva); "hedge wizard" is an English idiom | the seer | 0 of 10 | 0 |
| Magic | Hedge wizard | Village seer | as the rung below | the seer | 1 of 12: "hedge" to "village" | 0 |
| Entertainment | Opera house | Skalds' hall | opera is Italy's, of 1600; the high art under patronage was the skalds' verse in the king's hall | the chief skald | 1 of 12: "an original operatic work" to "a new poem" | 9 (M9) |
| Entertainment | Brothel (red light district) | Brothels | no counterpart is known in that age; the plain word, free of the 1890s phrase of N-20 point 11 (f) | the madam, unchanged | 0 of 12 | 8 (C4 M4) |
| Entertainment | Red light district | Brothel quarter | as the row above: one of the four names of N-20 point 11 (f) | the district madam, unchanged | 0 of 12 | 12 (C3 M9) |

**THE FACES, NEW** (12): the silversmith; the wine merchant; the rune carver; the landing master; the lawspeaker; the
jarl's appointee; the first citizen (for the doge, one city's word, though its house keeps its name); the chief skald;
the keeper of the stronghold (for the castellan, 14 towns); the master of arms (for the lanista, with the RULED School of
arms, 10 towns); the warband leader (for the garrison commander, 25 towns); the seer.

### THE EIGHT HOUSES OF OFFICE, AND CULTURES MEASURE 3'S NAMES FOR THEM

All eight are NEW here. CULTURES MEASURE 3's names (its (3)) are taken for five: "Lawspeaker and assembly", "Jarl's
steward", "Jarl's appointee", "King's hall", "Assembly hall" (the City hall). THREE DIFFER, each with its reason: the
Town hall is the "Assembly ground" (the profile's own words; that report gave both halls one name, and each rung takes
its own); the Noble governor is the "King's jarl" (the register makes the city's appointed ruler a Jarl, so "Jarl's
governor" would set a governor under him); the Palace/government complex is the "Great hall" (its "High King's hall"
names a sovereign that a seat held by a council does not have, and stands beside the Royal seat's "King's hall" in a
metropolis). The rest of the shelf: the Town council, the Village headman, the Village reeve and the Lord's reeve are
NOWORD (the town's þing, the hersir or great farmer, the hreppr, the bryti); the City administration, the guilds' and
the merchants' rule, the City-state government and the Town crier are NOCOUNTER; the courts are NOWORD (the court sat
in the open at the assembly, dómr); the prisons NOCOUNTER (wrongs were paid by fines or outlawry).

### THE MONASTERY'S FAMILY (the start file's (f))

No monks in that world. A head monk and his house do not read true there. What it had in their place: no community of
the kind; its religious authority was "distributed between local ritual specialists and powerful patrons" (the
profile): the goði who kept the temple and the seeress who went among the farms, who are already the priest's honorific
and, by this table, the seer's house. So the Monastery or friary, the Multiple monasteries and the Major monasteries
(5-10) are NOCOUNTER: the name stays; their lines are M3-4's. They stand in the Norse-inspired towns as CULTURES
MEASURE 3 counted (731 lines in 37 towns).

### THE CELLS THAT KEEP TODAY'S NAME, AND WHY

- **NOWORD (12)**: the Merchant guilds' three rungs (félag, the merchants' sworn fellowship); the Wayside shrine (hörgr);
  the Priest (resident) (goði; the overlay prints Godi); the Lord's reeve, the Village headman, the Village reeve and the
  Town council (above); the three courts (dómr).
- **NOCOUNTER (73)**, by kind: the commerce of later ages (the inns and taverns, the coaching inn, the caravanserai and
  the caravan houses, the way station, the carriers, the post, the harbour office, the toll bridge, the customs house,
  the granaries, the money changers and banks, the pawnbroker, the auction house, the assay office, the chartered weekly
  market, the luxury quarter); the crafts and the guilds of later ages (the craft guilds and the guild rungs of the
  bowyers, cobblers and tailors, the apothecaries, the sawmills, brick, glass, printing, maps, the mine's shafts,
  alchemy); the church's charities and orders (the hospitals, the almshouse, the foundling home, the monasteries); the
  town's later works (the aqueduct, the sewers, the library, the prisons, the city administration, the guilds' and
  merchants' and the city-state's rule, the crier, the standing watch); and the theatres, the gaming houses and the
  brothel.
- **GAME (36)**: Magic save the hedge wizards, Adventuring and Exotic whole; the thieves', the assassins' and the
  underground houses; the Listening post and the Chroniclers' exchange.
- **SAME (105)**: each with that world's own word in `TABLE-2.tsv` (the smith, smiðr; the bath house, baðstofa; the
  levy, leiðangr; the thrall trade, as at Dublin and Hedeby; the kings' coin from about 995; and their like).

### THE COLLISIONS' RUN

`hn4-collisions.mjs` over `TABLE-2.tsv`: exit 0. 52 changed Norse cells (34 NEW, 18 RULED); no clash of any kind; 40
houses move in an A-to-Z list.

### THE WEIGHT

`hn4-scan.mjs` over the banked 720: 58 Norse-inspired births (T6 H13 V8 W11 C7 M13). A NEW house stands in all 58; a NEW
face sits in 26 (the garrison commander 25, the castellan 14, the vintner 14, the lanista 10, the wharfinger 9, the
impresario 9). Five NEW houses stand in none of the 58 (the Silversmith, the Rune carver, the Jarl's appointee, the
Freemen's assembly, the two seers). The old word stands in a stored line in: the Vintner 14 towns, the Palace, the Massive
walls and the Multiple garrisons 13 each (and that house's services in 7), the Parish burial grounds 11 (and its
services in 11), the Docks' services 9, the City hall 8, the Town walls 8, the City walls 7, the Graveyard 5, the
Barracks 5, the Town hall 3, the Royal seat 3, the Mayor and council 3, the Docks 2, the Noble governor 1. A NEW house is
named inside a stored sentence along the first reader's paths (among them the guards' effectiveness line in 25 towns
and the chains' labels in 25), each read at print by the door's twin of the seam; nothing stored moves.

### THE CHAIR'S RULINGS MET, JUDGED (COMMON point 13)

- **N-12 point 4 (a), the Norse column.** "Temple" for the church's rungs, the cathedral rungs as today, Great burial
  grounds, Grove Circle, the alehouse as today, School of arms, Great arena: RIGHT. **The market square as today:
  ARGUABLE**: that world's market stood on the strand by the landing, and "square" is the later town's. **The Bardic
  college as today: WRONG**: the bard is the Celtic world's; this world's poets were the skalds, taught master to
  apprentice; "Skalds' school" would read true (and stands apart from the Opera house's "Skalds' hall" above).
- **N-12 point 4 (c), the Norse-inspired leaves the church's words**: RIGHT, as CULTURES MEASURE 3 found; the names above
  agree with the leaf's plain words.
- **N-12 point 4 (d)**: "Workhouse" kept: right in effect (no house of the kind stood there, and its name would stay),
  wrong in its reason here, for the poor were boarded among the farms (the hreppr). "Rookery" kept: right.
- **N-19 point 6 (a)**: the druid's words held for the Celtic-inspired alone, so the Norse Elder Grove Council reads plain
  beside the sacred grove: RIGHT.

## THE CELTIC-INSPIRED (`celtic`)

**THE WORLD READ.** The early medieval Gaelic and British world of kin and king, before towns (about 500 to 1100), with
the druid and the poet kept, as the profile has it: "Kin districts and open assemblies, with pasture and earthworks around
them"; round compounds among later rectangular halls; an assembly green, a defended height, a sacred enclosure; kin
groups, learned mediators and an assembly; hospitality; pastoral wealth, seasonal fairs, metalwork, tribute and
fosterage; wells, groves and learned keepers; ditches and banks; war bands and kin levies. Its register: Pencenedl and
Chieftain for the head, Maer for the lord's officer, Vergobret for the council's first, Penteulu for the war captain,
Chieftain, King and High King; its overlay: the headman Chieftain, the priests Druid. READ FIRST, by `git show` alone:
what CULTURES MEASURE 3 holds of it (its gate measure's (d): 234 druid lines in 47 towns, the druid's words this world's
own; its builder note: the temple's twins take "sacred enclosure", 336 lines in 68 towns) and CULTURES MEASURE 4 (only
that the druid's and the bard's words are this world's). No culture reader has read it whole; CULTURES MEASURE 5 does so
beside this seat. Sources are RECALLED: Fergus Kelly, A Guide to Early Irish Law (1988), for the hostel, the judges, the
kindred, the fairs, sick-maintenance, fosterage and the bees; Nancy Edwards, The Archaeology of Early Medieval Ireland
(1990), for the ringforts, the round houses, the souterrains and the fewness of coin; Thomas Charles-Edwards, Early
Christian Ireland (2000), for the kings and the kindreds. No search was run.

**THE COUNTS** (`hn4-table.mjs`), houses by shelf and verdict:

| shelf | NEW | RULED | SAME | NOWORD | NOCOUNTER | GAME | STAPLE |
|---|---|---|---|---|---|---|---|
| Economy (80) | 5 | 4 | 30 | 1 | 38 | 2 | 0 |
| Crafts (55) | 2 | 0 | 28 | 0 | 21 | 0 | 4 |
| Religious (24) | 3 | 9 | 3 | 1 | 8 | 0 | 0 |
| Government (20) | 3 | 0 | 5 | 5 | 7 | 0 | 0 |
| Infrastructure (22) | 7 | 1 | 5 | 3 | 6 | 0 | 0 |
| Defense (19) | 8 | 0 | 10 | 0 | 1 | 0 | 0 |
| Criminal (22) | 0 | 1 | 9 | 0 | 0 | 12 | 0 |
| Entertainment (16) | 3 | 3 | 5 | 0 | 5 | 0 | 0 |
| Magic (11), Adventuring (6), Exotic (7) | 0 | 0 | 0 | 0 | 0 | 24 | 0 |
| **all 282** | **31** | **18** | **95** | **10** | **86** | **38** | **4** |

Faces (185): 9 NEW, 8 named for another unit, 168 follow their houses unchanged.

### EVERY NEW CELL, SHELF BY SHELF, OLD BESIDE NEW

| shelf | stored (prints today) | new | why, in one line | face | lines, and the twin | towns |
|---|---|---|---|---|---|---|
| Economy | Shepherd collective | Summer pasture | "collective" is a twentieth-century word; herds went to the summer pastures (the booley, the hafod) | the head shepherd, unchanged | 0 of 5 | 2 (T2) |
| Economy | International trade center | Strangers' market | the great fairs kept a market of foreign merchants (the Óenach Carmain's); N-20 point 11 (f) | the exchange master, unchanged | 1 of 5: "international merchant representatives" to "foreign merchants' representatives" | 4 (M4) |
| Economy | Wayside inn | Wayside hostel | the house of hospitality on the road was the hostel (bruiden), whose keeper fed all comers by law; the profile's "hospitality" | the innkeeper, unchanged (shared with the district of inns, which keeps its name) | 1 of 5: "inn" to "hostel" | 1 (H1) |
| Economy | Travelers' inn | Hostel | as the rung below | as above | 3 of 11: "inn" to "hostel" | 4 (V4) |
| Economy | Inn (multiple) (Inns) | Hostels | as the rung below | as above | 0 of 7 | 11 (W11) |
| Crafts | Jeweller | Goldsmith | its workers in precious metal (the cerd) made the brooches and gold collars | the goldsmith | 0 of 15 | 2 (W2) |
| Crafts | Vintner | Wine merchant | no grape grew there; wine came by sea from Gaul | the wine merchant | 9 of 23, every description: it presses grapes. PRINTABLE ONLY WITH WHOLE-LINE TWINS, as the Norse-inspired | 15 (W1 C8 M6) |
| Religious | Wayside shrine | Holy well | the profile's own "wells": the place of prayer with no keeper | none | 6 of 18: "roadside", "by the road" to "at the spring" | 7 (T3 H4) |
| Religious | Graveyard | Burial mounds | the kindred raised mounds over its dead (ferta), which marked its land | none | 2 of 11: "Consecrated ground" (the church's line, which the leaf twins) to "Hallowed ground" | 16 (V16) |
| Religious | Parish burial grounds (Burial grounds) | Kin burial grounds | each kindred kept its own burial ground, as the house's line has each congregation keep its own | none | 5 of 13: "congregation" to "kindred"; "sexton" to "keeper of the graves" | 11 (W11) |
| Government | Village headman | Head of kindred | the register's word for a hamlet's head is Pencenedl, the head of the kindred | the head of the kindred (the overlay's "Chieftain" stays its honorific) | 0 of 12 | 3 (H3) |
| Government | Mayor and council | Council of the kindreds | the profile's authority is the kin groups' with the assembly; the register's council word, Vergobret, is the Gauls' and would need a gloss; "Chieftain" already names two offices here (CULTURES MEASURE 5 at `7481d8f2f`, read before this push), so it is not given a third | the first of the council | 3 of 18: "mayor" to "first of the council"; "elected" to "chosen" | 3 (W1 C1 M1) |
| Government | Democratic assembly | Open assembly | the profile's own "open assemblies"; "democratic" is the Greek world's word | the speaker of the assembly, unchanged | 6 of 16: "voters" to "free men"; "ordinances" to "laws" | 2 (C2) |
| Infrastructure | Dwellings (1-8), (5-25), (15-100) (Dwellings) | Roundhouses | the profile's round compounds: round houses of wattle and timber | none | 0 of 7 each | 8 (T8), 8 (H8), 16 (V16) |
| Infrastructure | Advanced water infrastructure | Town wells | that world drew its water from wells; N-20 point 11 (f) | none | 3 of 11: "aqueducts" to "wells"; "fountains" to "troughs" | 6 (M6) |
| Infrastructure | Town hall | Assembly green | the profile's own words | a seat | 1 of 12: "administrative center" to "the assembly's place" | 11 (W11) |
| Infrastructure | City hall | Assembly hall | a larger place's meeting hall | a seat | 2 of 16 | 18 (C12 M6) |
| Infrastructure | Palace/government complex | Great hall | the king's great hall was the seat of rule; N-20 point 11 (f) | a seat | 3 of 11: "palace, ministries" to "the great hall and its men" | 5 (M5) |
| Defense | Town walls | Earthen ramparts | the profile's "ditches and banks", not stone | none | 3 of 9: "Stone fortifications" to "Banks and ditches" | 9 (W9) |
| Defense | City walls and gates | Ramparts and gates | as the rung below | none | 4 of 10 | 12 (C12) |
| Defense | Massive walls and fortifications | Great ramparts | as the rung below | none | 3 of 8 | 6 (M6) |
| Defense | Barracks | Warriors' hall | the retinue lodged in its lord's hall | the garrison commander's, below | 3 of 12: "garrison" to "warband" | 2 (W2) |
| Defense | Garrison | Warband | the profile's own "war bands" | the warband leader | 0 of 13 | 12 (C12) |
| Defense | Multiple garrisons | Warbands | as the rung below | the warband leader | 5 of 11 | 6 (M6) |
| Defense | Citadel | Hillfort | the profile's "defended height": the fort on the height (dún) | the keeper of the hillfort | 0 of 19 | 11 (C7 M4) |
| Defense | Free company hall | Mercenary hall | the five's ruled word | the company captain, unchanged | 0 of 13 | 1 (W1) |
| Entertainment | Opera house | Harpers' hall | opera is Italy's, of 1600; the high art under the king's patronage was the harper's and the poet's | the chief harper | 1 of 12: "an original operatic work" to "a new lay" | 3 (M3) |
| Entertainment | Brothel (red light district); Red light district | Brothels; Brothel quarter | no counterpart is known; the plain words of N-20 point 11 (f) | unchanged | 0 of 12 each | 7 (C6 M1); 10 (C5 M5) |

**THE FACES, NEW** (9): the goldsmith; the wine merchant; the first of the council (for the mayor); the head of the kindred (for the
headman); the first citizen (for the doge); the chief harper; the keeper of the hillfort (for the castellan, 11 towns);
the master of arms (for the lanista, with the RULED School of arms); the warband leader (for the garrison commander, 20
towns).

### THE GOVERNMENT SHELF, THE HOUSES OF OFFICE AND THE MONASTERY'S FAMILY

The eight houses of office: the Mayor and council, the Town hall, the City hall and the Palace are NEW (above); the
Lord's steward and the Lord's appointee are NOWORD (maer, the register's word for the lord's officer; "steward" says it),
as is the Lord's reeve; the Noble governor is NOWORD (the over-king's client king); the Royal seat is SAME (the royal
seat, as at Tara and Cashel). The Town council is NOWORD (óenach), the courts NOWORD (the brehon, who judged in the open);
the City administration, the guilds' and merchants' rule, the City-state government, the Village reeve, the crier and the
prisons are NOCOUNTER (wrongs were paid by honour-price and secured by hostages). THE MONASTERY'S FAMILY (the start file's
(f)): the profile keeps no monks; a head monk does not read true in a world of druids and poets; what it had in their
place, its learned keepers' houses, are already the Druid Circle, the Elder Grove Council and the Bardic college. The three
monastery houses are NOCOUNTER. The Priest (resident) is NOWORD: the overlay prints Druid as his honorific, and a plain
word serves on the house.

### THE CELLS THAT KEEP TODAY'S NAME, AND WHY

- **NOWORD (10)**: the Communal root cellar (souterrain); the Priest (resident) (druid); the three lord's houses (maer);
  the Noble governor; the Town council (óenach); the three courts (brehon).
- **NOCOUNTER (86)**: as the Norse-inspired, and more, for a world before towns and coin: the standing markets, the
  merchants' guilds, the money changers, banks, mint and assay office; the inns' district and the taverns; the ports,
  the warehouses and the granaries; the bathhouse; the scribe (writing was ogham on stone and wood, "ogham carver"
  weighed); the hospitals, the almshouse and the foundling home (the law bound the kin to keep its sick and poor, and
  children were raised by fosterage); the monasteries; the prisons; the library (the learned kept their lore in memory).
- **GAME (38)**: Magic, Adventuring and Exotic whole (the hedge wizard weighed: the druid is the priest's here and the
  wise woman names one sex, so no word reads plainly better); the criminal shelf's own houses.
- **SAME (95)**: each with that world's word in `TABLE-2.tsv` (the smith, gobae; the wright, saer; the fair, óenach;
  the royal seat, as at Tara).

### THE COLLISIONS, THE WEIGHT AND THE RULINGS MET

`hn4-collisions.mjs` over `TABLE-2.tsv`: exit 0 in all three cultures; 49 changed Celtic cells (31 NEW, 18 RULED); 35
move in an A-to-Z list; the table tool itself stopped once, on a Celtic house with no cell (the Slave market district),
which now has its own. `hn4-scan.mjs`: 61 Celtic-inspired births (T8 H8 V16 W11 C12 M6); a NEW house stands in all 61, a
NEW face sits in 24 (the garrison commander 20, the vintner 15, the castellan 11, the lanista 5, the impresario 3, the
jeweller 2, the headman 1). The old word stands in a stored line in: the Vintner 15 towns, the Parish burial grounds 11
(and its services 11), the Graveyard 10, the Town walls 9, the Wayside shrine's services 7, the Travelers' inn 4, the
Town hall 4, and fewer. RULINGS MET: "Sacred enclosure" and its rungs, "Great sanctuary" and "Grand sanctuary", Great
burial grounds, the Druid Circle and the Bardic college as its own, School of arms and Great arena: RIGHT. The market
square as today: ARGUABLE (trade went on at the fair on the assembly green). "Workhouse" kept: right in effect, wrong
in its reason here (the kindred kept its poor). "Rookery" kept: right. N-19 point 6 (a), the druid's words held for
this culture: RIGHT, and every name above reads true beside them.

## N-20 POINT 11 (f): THE FOUR NAMES OF A LATER AGE, TABLED FOR MY CULTURES

N-20 (written 08:36 UTC, read at 08:41 UTC before the second push) rules that "Red light district", "International trade
center", "Advanced water infrastructure" and "Palace/government complex" hold phrases of a later age in every culture,
and that HOUSE NAMES MEASURE 4 and 5 table them for the six. A fifth key holds the same phrase, "Brothel (red light
district)", the Brothel's rung at a city and a metropolis, and is tabled beside them. Banked towns are `hn4-scan.mjs`'s.

| stored | Germanic-inspired | Norse-inspired | Celtic-inspired |
|---|---|---|---|
| International trade center | Merchants' exchange (10 towns) | Trading hall (13) | Strangers' market (4) |
| Advanced water infrastructure | Waterworks (11) | Town wells (13) | Town wells (6) |
| Palace/government complex | Palace and chancery (11) | Great hall (13) | Great hall (5) |
| Red light district | Brothel quarter (12) | Brothel quarter (12) | Brothel quarter (10) |
| Brothel (red light district) | Brothels (8) | Brothels (8) | Brothels (7) |

The Germanic-inspired brothel houses were NOWORD at the first push (`19981a3aeb32`) and are NEW now; the Norse-inspired
trade center, water house and brothel houses were NOCOUNTER and are NEW now, the brothels' plain word standing where that
world had no counterpart, since the later age's phrase is the fault in every culture. FOR THE PLAIN COLUMN (a blend and a
record that names no culture), which the chair rules when the six's tables are in, the plain words these tables share
are offered: "Brothel quarter" and "Brothels"; and, as plain words of no one world, "Merchants' exchange", "Waterworks"
and "Palace".

## THE FURTHER UNIT: THE CHAIR'S MESSAGE OF 08:22 UTC, READ AFTER THE CLOSE

The chair's message (sent 08:22 UTC, reaching this session only at 08:58 UTC, after its close) asks nothing back and is
carried by N-20 point 11 (f), already met above. Its one further ask, to look for other names of that kind (a later age's
phrase) in my cultures, finds seven cells that the pass had left. Each is the chair's to accept, the owner's to strike:

| culture | stored | was | now | why | lines | towns |
|---|---|---|---|---|---|---|
| Germanic-inspired | Democratic assembly | NOWORD | NEW: Burghers' assembly | the burghers' sworn assembly (Bürgerversammlung); "burgher" is a word English has from that world, so by the bar a word serves without a gloss, and the NOWORD cell was wrong | 0 of 16 ("voters" and "ordinances" read true of it) | 1 (M1) |
| Germanic-inspired | Docks/port facilities | SAME | NEW: Docks and wharves | "port facilities" is a later phrase; that world's harbours were quays and wharves, kept by the wharfinger | 0 of 23 | 13 (W6 M7) |
| Norse-inspired | Guild consortium | NOCOUNTER | NEW: Council of guilds | no counterpart; the plain word, free of "consortium", as the Germanic-inspired | 6 of 16: "consortium" to "council" | 4 (C2 M2) |
| Norse-inspired | City-state government | NOCOUNTER | NEW: Free city council | no counterpart; the plain word, free of "city-state", a coinage of the 1890s | 1 of 16: "city-state territory" to "the free city's territory" | 3 (C2 M1) |
| Celtic-inspired | Guild consortium | NOCOUNTER | NEW: Council of guilds | as the Norse-inspired | 6 of 16 | 4 (C3 M1) |
| Celtic-inspired | City-state government | NOCOUNTER | NEW: Free city council | as the Norse-inspired | 1 of 16 | 1 (M1) |
| Celtic-inspired | Docks/port facilities | NOCOUNTER | NEW: Docks and wharves | no port in that age; the plain word, free of "port facilities" | 0 of 23 | 11 (W3 C5 M3) |

Their faces: "the consortium speaker" takes "the speaker of the
guilds" in the Norse- and the Celtic-inspired, as in the Germanic-inspired; the wharfinger and the first citizen stand.
WEIGHED AND LEFT, each a later word that is plain and clear and names a house that world had or that is the game's own:
"cartographer", "textile", "sewage", "waystation", "listening post", "black market", "front businesses". "Small
prison/stocks" stands: the stocks and the lock-up are the Germanic-inspired world's own, and the Norse- and the
Celtic-inspired had no prisons (NOCOUNTER). The guard exits 0 over all three cultures after the unit (1,401 rows); 217 of
1,296 lines of the renamed houses carry the old word.

## FOR THE OWNER'S SIGNING

Nothing: a reader signs nothing and moves no figure. Every proposed word is a new wording under the owner's veto, and
none prints until its lines agree (N-11 point 5 (e)).
