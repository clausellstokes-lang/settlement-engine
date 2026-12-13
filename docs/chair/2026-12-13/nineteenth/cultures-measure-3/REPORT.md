# CULTURES MEASURE 3: the report

A reader seat of the nineteenth chair. It changes no source and no test. Base: `557ffc64f22594063b181315b7d9193485b7a238`
(CULTURES MEASURE 2's close, read by name at seating, equal letter for letter to this checkout), whose product source is
SOUTH ASIAN BUILD 1's `201d400cd7`. The South Asian lane is read at `911bc459f6dc20cf0f9a75a54dc52d10322fdcd4` by a
read-only worktree outside this tree, never merged or picked. Every figure names the tool that took it; the tools are in
`tools/` beside this file, or are the earlier readers' on this branch, and every one runs again from the repository root.

**THE BIRTHS.** 386 dossiers rendered at this base by `sab-render.mjs` (every worker exit 0): Norse-inspired 124 (the
banked corpus's own 58, found by `sa-corpus-scan.mjs`, and 66 fresh: `no1r-<size>-<terrain>`, six sizes by seven
terrains, and `no1s-<crisis>-<size>` for famine, siege, religious conversion and plague by size); Celtic-inspired 127
(banked 61, `ce1r-` 42, `ce1s-` 24); Germanic-inspired 135 (banked 69, `ge1r-` 42, `ge1s-` 24). The plan is
`cm3-plan.mjs`'s. "Banked" means the corpus's own births.

## THE ONE TABLE

| culture, question | answer, by its tool |
|---|---|
| THE SLUR PASS (all three) | Read by hand, every entry of the five lists and the titles table of each, and every town name the two halves can make (900 a culture): ONE FIND. A modern slur, by its older spelling: `src/data/namingData.js`, key `celtic.maleNames`, index 51 (between index 50 "Seosamh" and index 52 "Ultan"). Sent to the chair at once. Norse-inspired: none found. Germanic-inspired: none found. No titles table holds one. Two finds that are not slurs go to question (4): a Germanic town name that is a notorious site's, and a Norse given name that reads as one notorious modern person. |
| THE GATE (a), (b): the Norse-inspired | 2,465 printed lines in 122 of 124 towns carry a word of the church's, the monastery's or the druid's families (`cm3-gate.mjs`). The gate's three readers, at the South Asian tip, change 1,219 of them in 118 towns; judged (`cm3-gate-verdicts.mjs`): THE TWIN SERVES for 1,025 (the temple's word is this culture's ruled word; the druid's twins read true here); the head monk's and the head nun's 194 lines in 33 towns do not. Not reached by any reader: 305 lines of U1c's kind in 78 towns, 121 of the monastery's family in 35, 107 of a face's word in 63, 327 of a house's name in 34 (the door's), and 386 of plain words that need no twin. |
| THE GATE (a), (b): the Celtic-inspired | 2,589 lines in 125 of 127 towns. The readers change 1,269 in 123 towns; judged: THE TWIN SERVES for 595; the temple's twins read WRONG here (the house prints "Sacred enclosure", the cathedral rungs "Great sanctuary" and "Grand sanctuary"): A TWIN OF ITS OWN for 336 lines in 68 towns; the head monk's 179 in 30; and the druid's twins must NOT print here: 159 lines in 23 towns are the druid's own and are KEPT. Not reached: U1c's kind 341 lines in 93 towns, the monastery's 112 in 31, a face's word 162 in 75, a house's name 308 in 34, plain words 394. |
| THE GATE (c): how | Each town born again at this base and checked equal to its render; a copy in memory whose culture alone is the blend's key; the leaf, the description's twins and the service word imported from the tip's worktree; nothing written anywhere but the tool's out file. |
| THE GATE (d): the druid | The leaf's six druid phrases and its one druid title ride the church's gate. They serve in the Norse- and Germanic-inspired (176 and 162 lines in 21 and 24 towns, every one beside the Elder Grove Council, none beside a Druid Circle) and must be kept in the Celtic-inspired. PROPOSED: one gate, two families: each phrase and title tagged by family, and a second held list for the druid's words (the Celtic-inspired and a record that names no culture). |
| THE GATE (e): the Germanic-inspired | Its church lines come of the same writers as the other two (148 of its 156 writers met there; of the 8 others, three are its own profile's lines); no church line says what its profile denies. The one family its profile and N-12's table deny is the druid's: 162 lines in 24 towns, which the leaf's druid twins serve. |
| NORSE (1) to (8) | NOT YET READ. |
| CELTIC (1) to (8) | NOT YET READ. |
| GERMANIC (1) to (8) | NOT YET READ. |
| THE MONASTERY IN THE THREE WORLDS THAT KEPT NO MONKS | NOT YET READ. |

## THE SLUR PASS (N-12 point 5 (h); N-8 point 9)

Read by hand, at this base, the five lists of each culture (`settlementPrefixes`, `settlementSuffixes`, `maleNames`,
`femaleNames`, `surnames`) and its `titles` table, and every town name the product can make of a culture's two halves
(`npcGenerator.js :: generateSettlementName` joins one prefix and one suffix; 900 names a culture, listed by a scratch
script and read whole). Counted from nought.

- **Celtic-inspired: ONE FIND.** `src/data/namingData.js`, key `celtic.maleNames`, index 51, between index 50
  ("Seosamh") and index 52 ("Ultan"): **a modern slur, by its older spelling.** It is an anglicised spelling of a given
  name the same list already holds at index 17 ("Tadhg"); dictionaries record that spelling as a derogatory byword for
  an Irishman and as the earlier spelling of the sectarian slur in use today. READ THIS SESSION: two searches'
  summaries (an encyclopaedia's entry on the slur, a dictionary of slang, a wiki dictionary's entry and two name
  dictionaries, each read as a summary). THE COUNTER-CLAIM was searched: the spelling is also a real surname; that holds,
  and does not lift the given name's sense, nor the list's second spelling of one name. Sent to the chair at once. The
  word is written in no file and no message. The cure is the builder's (N-17 point 9 shows the form: in place).
- **Norse-inspired:** no slur in any list, its titles table or its 900 town names.
- **Germanic-inspired:** no slur in any list, its titles table or its 900 town names.
- Two finds of another kind, NOT slurs, for question (4) of their cultures: the Germanic halves "Hart" (prefix 28) and
  "heim" (suffix 1) make the name of a castle that was a killing centre of the 1940s (also an ordinary village's name);
  the Norse given name "Varg" (`norse.maleNames` 38) is a word for a wolf and an outlaw, and today reads as one notorious
  modern person.

## THE GATE'S MEASURE (N-12 point 4 (c); the start file's first duty)

THE GATE AND ITS READERS, walked by name at this base and at the South Asian tip (`git grep churchWordsHeld`): the same
three files read it at both, `churchLinesElsewhere.js` (the leaf), `institutionDescShown.js` (the house description's
twins, `institutionDescChurchTwins.js`) and `chainNeedShown.js` (the service word). At the tip the leaf also imports
`CHURCH_WORD_CULTURES` for its door's guarantee. The gate holds the church's stored words for all six today.

### (c) HOW, by execution, with no file changed anywhere

`cm3-gate.mjs` births each of the 386 towns again through the pipeline alone at this base, with the render's own
config, and checks it equal to its render by its roster of houses: 386 of 386 equal. THE COPY: a shallow copy in memory
of the town's own record whose culture alone is changed, in both legs the culture read takes (`config.culture` and
`culturalIdentity.key`), to the blend's key `mixed`, which the gate does not hold (N-12 point 4 (c)); every other field
is the town's own object, read and never written. Every printed line of the town (every view the render walked, the
print's chapters with them) that carries a word of the families is handed, in the description reader's own order, to
the description's twins, the leaf's `churchLineShown`, and the service word; a bare tag to `churchTagsShown`; a line
that is a stored title to `titleShownIn`. All are imported from the read-only worktree of the South Asian tip. The gate's
own file is changed nowhere, in scratch neither. Two phrases are matched whole at their own call sites (the governing
chip; the chain need's "Cathedral repairs"); met inside a composed line they are counted as reached there.
`cm3-gate-read.mjs` gives each line its writer (the first source line that holds the line's own words, by `git grep`);
`cm3-gate-verdicts.mjs` judges each line for each culture. THE FAMILIES (`cm3-gate-families.mjs`): the earlier
readers' church regex split by family and widened by the clergy's, the monastery's and the druid's words.

### (a), (b) EVERY LINE, BY FAMILY AND VERDICT (towns/printed lines; `cm3-gate-verdicts.mjs`)

SERVES: a reader of the gate already holds a twin by phrase and its word reads true in this world. OWN (sanctuary): the
reader's twin prints the temple's word, which reads wrong in the Celtic-inspired, so it takes a twin of its own. OWN
(monastery): the twin prints "the head monk" or "the head nun". KEPT: the druid's own words in the Celtic-inspired,
which a reader would change and must not. U1C: a church's word no reader reaches, U1c's kind (N-12 point 5 (a)). NAME: a
house's printed name (the door's, not the gate's). HONORIFIC: a face's word from a table. PLAIN: a word any world with
priests says ("congregation", "preacher", "sermon", "cleric", a confession that is an admission). MONASTERY: the
monastery's family, no reader reaching it.

| culture | family | verdicts (towns/lines) |
|---|---|---|
| norse | worship | SERVES 118/518; PLAIN 80/364; U1C 75/261; HONORIFIC 42/42; MONASTERY 4/4; NAME 3/3; OWN (monastery) 2/2 |
| norse | monastery | NAME 33/324; OWN (monastery) 33/192; MONASTERY 35/108; HONORIFIC 33/65; SERVES 2/2 |
| norse | parish | SERVES 48/104 |
| norse | tithe | SERVES 51/138; U1C 12/22 |
| norse | rites | SERVES 21/42; PLAIN 13/22; U1C 2/4 |
| norse | druid | SERVES 21/174 |
| norse | cathedral | SERVES 19/47; U1C 13/18; MONASTERY 9/9 |
| celtic | worship | PLAIN 79/370; SERVES 123/338; U1C 90/285; OWN (sanctuary) 64/186; HONORIFIC 46/46; MONASTERY 2/2; OWN (monastery) 2/2; NAME 1/1 |
| celtic | monastery | NAME 30/292; OWN (monastery) 30/177; MONASTERY 31/99; HONORIFIC 30/59; KEPT 2/2 |
| celtic | parish | SERVES 35/73; OWN (sanctuary) 17/34 |
| celtic | tithe | SERVES 47/96; OWN (sanctuary) 49/90; U1C 15/38 |
| celtic | rites | SERVES 28/68; PLAIN 17/24; U1C 3/6 |
| celtic | druid | KEPT 23/157; HONORIFIC 27/57; NAME 3/15; unsorted 2/3 (a house's name on a card) |
| celtic | cathedral | OWN (sanctuary) 17/26; SERVES 10/20; U1C 11/12; MONASTERY 11/11 |

A line is counted under its first family; the families overlap little. Every writer, its counts in each culture, its
verdict in each and one line as stored: `GATE-WRITERS.md` beside this file.

**WHAT THE READERS ALREADY DO, AND WHERE THEIR WORD IS WRONG HERE.**
- The parish, the tithe and the income rows, the rites and the holy days, the layout lines, the governing chip, the
  powers' descriptions the leaf names, the crisis stake and the faith's hooks: the leaf's and the description's twins
  reach them all, and in the Norse-inspired every one reads true ("offerings", "the temple", "the faith", "priests",
  "a worshipper confided"). The bare tag "Church" on the print's house rows (118 Norse towns, 123 Celtic) is dropped by
  `churchTagsShown`.
- **THE CELTIC-INSPIRED: A TWIN OF ITS OWN WHEREVER A TWIN PRINTS THE TEMPLE'S WORD (336 lines, 68 towns).** Worded:
  "temple" -> "sacred enclosure" ("Hallowed ground about the sacred enclosure"; "Every quarter keeps its own sacred
  enclosure"; "Scores of sacred enclosures"; "Clustered around the sacred enclosure and green"); "Temple Offerings" ->
  "Sanctuary Offerings"; "Temple dues" -> "Sanctuary dues"; "the temple gains while the seat struggles" -> "the
  sanctuary gains while the seat struggles"; "temple sway", "temple guidance" -> "sanctuary sway", "sanctuary
  guidance"; the great temple of the cathedral's lines -> "the great sanctuary" ("The great sanctuary of the
  metropolis"; "Great sanctuary of the region"); "temple repairs" -> "sanctuary repairs"; "A stone temple anchors the
  high ground" -> "A great sanctuary crowns the high ground"; "The great temple's tower is the first thing visible" ->
  WITHHELD there, with its twin that presumes nothing ("A tower is the first thing visible") printed instead. So the
  temple's twins want one word per culture: the twin by phrase is keyed by culture, as N-8 point 6 (b) asks.
- **THE HEAD MONK AND THE HEAD NUN (194 Norse lines in 33 towns; 179 Celtic in 30)**: neither world, as its profile
  reads, kept monks. A twin of its own, in the house's plain words: "the head of the house" for the abbot and the
  abbess. It is the monastery's question, and the last duty of this seat reads it.

**LINES NO READER REACHES (U1c's kind), by writer, the largest first** (towns/lines, Norse then Celtic; the twin proposed;
every one in `GATE-WRITERS.md`):
- `domain/display/threatAssessment.js:149` "Clergy provide basic wound care: better than nothing, worse than a
  hospital." 42/42, 52/52; and the label "Clergy care" (`domain/display/defenseDisplay.js:394`), 42/42 in the Norse,
  52/52 in the Celtic: "Priests provide basic wound care: ..."; "Priests' care".
- `generators/power/factionStanding.js:372` (the garrison and the clergy) 19/38, 19/40; `claimStanding.js:72` (clergy
  at the margins) 16/32, 17/36; `factionStanding.js:348` (the clergy have more say) 11/22, 16/32;
  `rulingStructure.js:342, 389, 585, 589, 599` (2 to 4 lines each); `npcStructureVariants.js:145`; `powerSiblings.js:50`;
  `powerData.js:30` (a faction called "The Clergy Alliance", 2 Norse towns, 15 lines): "clergy" -> "priests", "the
  church" -> "the temple" (Norse) or "the sacred enclosure" (Celtic), or "the faith" where an institution is meant.
- `data/institutionDescColour.js:164` "Stone-built and central to everything. Tithing is not optional." 10/20, 11/22:
  "Offerings are not optional."
- The cathedral's lines no reader holds: `structuralValidator.js:285, 286` (the spire; "A cathedral dominates the
  skyline"), `historyData.js:1917, 1922` (a cathedral raised from quarry stone), the state prose
  (`dossierStateProse/general.generated.js:11660, 11671, 11682, 11693`: the cathedral stands taller; the cathedral
  bells; given it from the cathedral; a bishop's church): 13/18 Norse, 11/12 Celtic. Twins: "the great temple"
  (Norse) and "the great sanctuary" (Celtic) for the building; the spire and the bells WITHHELD (a spire and a bell are
  the church's own): their twins that presume nothing print instead.
- The city's and the mountain's layout lines ("church hill above the flood line", "below the church") 2 towns each: "temple
  hill", "below the temple" (Norse); "the sanctuary hill", "below the sanctuary" (Celtic).
- `institutionServices.js:1453` (the sexton) 6/12, 7/14: "the keeper of the grounds", the description twins' own word.
- Celtic only: `crisisDependence.js:922` "Tithe and dues" 3/9, `institutionServices.js:47` 3/6, `economicState.js:241`
  1/1 (already named by CULTURES MEASURE 2's C-1); `institutionalCatalog.js:928, 929` and `institutionDescVariants.js:54`
  ("No clergy"): "No priest".
- `stressFactions.js:397` ("its records and sacraments") 2/4, 3/6: "rites".

**THE MONASTERY'S FAMILY, no reader reaching it** (121 Norse lines in 35 towns, 112 Celtic in 31): the monastic
infirmary (`threatAssessment.js:144`, `healingLedger.js:27`), the monastic schools (`institutionServices.js:1174`), the
houses' descriptions (`institutionalCatalog.js:968`, `institutionDescColour.js:380, 459, 460`), "schooled at a
monastery" (`institutionDescColour.js:159, 160`), the novice's hook (`npcData.js:1229`), the state prose's monks
(`general.generated.js:11660, 11682, 11707, 11718, 11742`). Twin of its own, in the house's plain words ("the house's
infirmary", "the house's schools", "its keepers" for the monks and nuns), or WITHHELD where the line is a monk's rule
("The monks keep their own hours"): the monastery's question.

**A FACE'S WORD, no reader reaching it**: the honorifics "Abbot" and "Abbess" (33/65 Norse, 30/59 Celtic, with the cards'
"Connection: Abbot <name>"): the five print "Head Monk" and "Head Nun" by the honorifics' culture overlay
(`faceHonorifics.js`, SOUTH ASIAN BUILD 2's U1b), which keys the five alone; the two need their cell there. "Senior
cleric" is plain. The Celtic-inspired priest's title "Druid" (27 towns, 57 lines) is its own and stays.

**A HOUSE'S NAME, no reader reaching it** (327 Norse lines in 34 towns, 308 Celtic in 34): the monastery's rungs as printed ("Monastic
house", and the raw keys "Major monasteries" and "Multiple monasteries" on the services, the economics and the cards),
the Druid Circle. They are the door's and the names seat's (CN-4 to CN-9), not the gate's; a raw key that prints is the
CN-4 batches'.

### (d) THE DRUID'S WORDS RIDE THE SAME GATE

- **The leaf's druid phrases**, read from the phrases themselves (a pattern that names a druid): "Druidic consultation"
  -> "Counsel on the land"; "druids" -> "grove keepers"; "Druids" -> "Grove keepers"; "the archdruid" -> "the grove
  keeper"; "Druidic" -> "The grove keepers'"; "druidic" -> "grove"; and the title "the archdruid" -> "the grove keeper".
  The door's table row "Druid Circle" (-> "Grove Circle" in the five and a blend) is the druid's too.
- **Where the druid's lines stand** (`cm3-gate-verdicts.mjs`, and a count of the houses over the same lines): the Druid
  Circle is a village's house (its ceiling), and the Elder Grove Council its successor in towns and cities, already
  plain by name, whose description speaks of "senior druids". Norse-inspired: 176 lines in 21 towns, every one in a
  town of the Elder Grove Council (its description 42, the service "Druidic consultation" 57, the magic provision's
  lines 73, others 4); the Druid Circle stood in none of 124. Germanic-inspired: 162 lines in 24 towns, every one beside
  the Elder Grove Council; the Druid Circle in none of 135. So no line in these births names the druid beside a house
  that will print "Grove Circle"; the druid's lines print beside a council already plain, and the leaf's druid twins
  serve there in both.
- **Celtic-inspired**: 234 druid lines in 47 towns. If the Celtic-inspired left the church's gate as it stands, the
  leaf would change 159 of them in 23 towns ("senior grove keepers", "Counsel on the land", "The grove keepers'
  cultivation", "the grove keeper" for the archdruid), against N-12's table, which keeps the Druid Circle its own.
  Kept by the leaf as it stands: the priest's title "Druid" (27 towns, 57 lines) and the house's name (3 towns).
- **PROPOSED, ONE GATE THAT TELLS THE TWO FAMILIES APART** (the chair rules): each phrase and title of the leaf carries
  its family, church or druid (the leaf's table already groups them; the tag is data); the gate's file holds two lists,
  the cultures whose own the church's words are (the Germanic- and the Slavic-inspired, by N-12 point 4 (c)) and the
  cultures whose own the druid's words are (the Celtic-inspired); a record that names no culture holds both, a blend
  neither (N-11 point 5 (f)). A line is read through the church's phrases unless the first list holds the town, and
  through the druid's unless the second does; the title and the honorifics' archdruid alike. Nothing stored moves. The
  door's table row "Druid Circle" then takes "Grove Circle" in the Norse-, Germanic-, Latin-, Slavic- and
  Greek-inspired, and no Celtic cell, by N-12's table.

### (e) THE GERMANIC-INSPIRED KEEPS THE CHURCH'S WORDS

Its profile names the parish, the saints and a hall, church or manor. Its family lines (2,729 in 135 towns,
`cm3-gate.mjs`) come of the same writers as the Norse- and Celtic-inspired: 148 of its 156 writers are met there
(`cm3-gate-read.mjs` over each); the 8 others are three of its own profile's lines (`cultureProfiles.js:64, 79, 87`)
and five writers its births alone met. No church line says what its profile denies: the parish, the tithe, the saints, the cathedral, the bishop
and the monks are each a church of the profile's own world. THE ONE FAMILY ITS PROFILE AND N-12'S TABLE DENY is the
druid's: 162 lines in 24 towns, read in (d); the leaf's druid twins serve there.

### WHAT THE BUILDER OF THE ROWS FOR THE SIX TAKES FROM THIS MEASURE (N-17 point 8 (c))

1. The Norse-inspired can leave the church's words through the gate as it stands, save the head monk's and the head
   nun's lines and the monastery's family (the monastery's question), and with U1c's writers above joined to U1c.
2. The Celtic-inspired cannot leave through the gate as it stands: the temple's twins need a Celtic word (336 lines in
   68 towns), and the druid's words must be held apart (159 lines in 23 towns). Both are data keyed by culture on the
   leaf, the second with a second held list in the gate's file: the leaf and the gate are the cultures' builder's
   (N-17 point 8 (b)).
3. Every line above is read at print; nothing stored moves; an old town is read and never rewritten.

## THE CHAIR'S RULINGS MET, JUDGED (COMMON point 13)

- **N-12 point 4 (c), the gate holds for the Germanic- and Slavic-inspired and the four leave: RIGHT for the Norse- and
  Celtic-inspired**, whose profiles name temples, sanctuaries, groves and sacred enclosures and no church. **BUT ITS
  READING THAT THE DRUID'S WORDS GO WITH THE CHURCH'S IS WRONG for the Celtic-inspired**: one gate as it stands would
  change the Celtic-inspired's own druid (point (d)); the gate must tell the two families apart.
- **N-12 point 4's table, "Temple" for the Norse-inspired: RIGHT** by this measure: every twin of the leaf that prints the
  temple's word reads true there.
- **The leaf's head monk and head nun**, which N-12 point 4 (f) asks of three of the five, is asked of these two as
  well: neither profile keeps monks.

## APPENDIX: THE TOOLS AND HOW THEY RAN

From the repository root, scratch outside the repository (`<s>`), in this order:
1. `npm ci`; `node docs/chair/2026-12-11/eighteenth/south-asian-measure/tools/sa-corpus-scan.mjs <s>/r2-scan.json` (about
   two minutes): 720 births; norse 58, celtic 61, germanic 69.
2. `node docs/chair/2026-12-13/nineteenth/cultures-measure-3/tools/cm3-plan.mjs <s>/r2-scan.json <s>/render-plan.json`:
   386 rows.
3. `node docs/chair/2026-12-11/eighteenth/south-asian-build/tools/sab-render.mjs <s>/render-plan.json <s>/render-tip 4`
   (about eight minutes): 386 of 386, worker exits 0.
4. `git worktree add --detach <s>/sa-tip 911bc459f6dc20cf0f9a75a54dc52d10322fdcd4` (read only; nothing in it is changed).
5. `node docs/chair/2026-12-13/nineteenth/cultures-measure-3/tools/cm3-gate.mjs <s>/render-tip <s>/sa-tip <s>/gate.json`
   (about a minute; exit 0, 386 towns equal to their render, 7,783 family lines).
6. `cm3-gate-read.mjs <s>/gate.json <s>/read-<culture>.json --culture=<culture>` for norse, celtic and germanic (the
   writers by `git grep`; a few minutes each).
7. `cm3-gate-verdicts.mjs <s>/gate.json <s>/read-norse.json <s>/read-celtic.json [--md]`: the tables above, and with
   `--md` the rows of `GATE-WRITERS.md`.
