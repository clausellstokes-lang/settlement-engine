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
| Germanic-inspired | whole, 282 of 282 and 185 faces | 27 (13) | 11 | 187 | 11 | 4 | 38 | 4 | 14 | exit 0 | 54 of 362 | 66 of 69 |
| Norse-inspired | not yet read | | | | | | | | | | | |
| Celtic-inspired | not yet read | | | | | | | | | | | |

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
| Entertainment (16) | 1 | 3 | 8 | 2 | 2 | 0 | 0 |
| Magic (11), Adventuring (6), Exotic (7) | 0 | 0 | 0 | 0 | 0 | 24 | 0 |
| **all 282** | **27** | **11** | **187** | **11** | **4** | **38** | **4** |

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

- **NOWORD (11)**: the Caravaneer's post and the Caravan masters' exchange (the lord's escort of wagon trains, Geleit;
  "caravan" is plain English for merchants travelling in company); the Luxury goods quarter (the mercers, Krämer); the
  Lord's steward, the Noble governor, the Village headman, the Merchant oligarchy, the Democratic assembly and the Royal
  seat (above); the Brothel (red light district) and the Red light district (the town-licensed brothel, Frauenhaus; "red
  light district" is a phrase of the 1890s, and "Brothel quarter" would say as much: named for the owner).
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

`hn4-collisions.mjs` over `TABLE-2.tsv`: exit 0. 38 changed cells (27 NEW, 11 RULED); no two houses of one tier block
print one name, on the shown name or the label; no new name equals another house's key or label, a services key or a
service's name; no two faces of one tier print one title, and no new honorific is another office's name. Barred on the
way: "Monastery" (a services key, hence the Abbey), "the guildmaster" (another face's title, hence the speaker of the
guilds), and the honorifics "Caravanserai Keeper", "Granary Keeper" and "Peat-Master", which kept the old word. 22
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

Not yet read.

## THE CELTIC-INSPIRED (`celtic`)

Not yet read.

## FOR THE OWNER'S SIGNING

Nothing: a reader signs nothing and moves no figure. Every proposed word is a new wording under the owner's veto, and
none prints until its lines agree (N-11 point 5 (e)).
