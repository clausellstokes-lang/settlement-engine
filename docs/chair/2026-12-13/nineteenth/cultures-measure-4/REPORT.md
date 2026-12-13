# CULTURES MEASURE 4: the report

A reader seat of the nineteenth chair. It changes no source and no test. Base: `557ffc64f22594063b181315b7d9193485b7a238`
(CULTURES MEASURE 2's close, read by name at seating), whose source is SOUTH ASIAN BUILD 1's U1 (`201d400cd7`). The
readers of the gate are read at the South Asian lane's tip `911bc459f6dc20cf0f9a75a54dc52d10322fdcd4` (read by name at
seating) from a read-only worktree of it outside this tree, never merged and never picked. Every figure names the tool
that took it; the tools are in `tools/` beside this file, or are the earlier readers' on this branch, and every one runs
again from the repository root (the appendix).

**THE BIRTHS.** 392 dossiers rendered at this base by `sab-render.mjs` (the print handed the print's record, E-157 point
2), 06:56:46 to 07:03:56 UTC, every worker exit 0: Latin-inspired 129 (the banked corpus's own 63, found by
`sa-corpus-scan.mjs`, and 66 fresh: `la1r-<size>-<terrain>`, six sizes by seven terrains, and `la1s-<crisis>-<size>` for
famine, siege, religious conversion and plague by six sizes); Greek-inspired 133 (banked 67, `gr1r-` 42, `gr1s-` 24);
Slavic-inspired 130 (banked 64, `sl1r-` 42, `sl1s-` 24). The plan is `cm4-plan.mjs`'s. No banked birth resolves to the
legacy token.

## THE ONE TABLE

| part, culture, question | answer, by its tool |
|---|---|
| THE GATE (a) the lines | `cm4-gate.mjs`, a copy in memory of each town read as a blend: LATIN 128 of 129 towns print a church or druid word, 1,978 lines; GREEK 132 of 133, 2,525 lines. Of them, a reader of the gate already holds a twin for 1,110 lines in 122 towns (Latin) and 1,461 in 130 (Greek); 397 and 369 lines carry only the plain words the five already print (monastery, monastic, monk, nun, novice, heresy) and stand; 471 lines in 93 towns and 695 in 99 carry a church or druid word NO READER of the gate reaches (`cm4-gate-join.mjs`). |
| THE GATE (b) the twins | Every twin the readers hold SERVES in both worlds but two, which want A TWIN OF THEIR OWN: the churchyard's "about the temple" (the classical dead lay outside the walls; Latin 10 towns, Greek 16, `cm4-gate.mjs`'s json) and the great temple's "tower" (no classical temple had one; latent). WITHHELD: none. The head monk and the head nun SERVE beside a house that prints "Monastic house". The lines no reader reaches are U1c's kind: of them, lines that carry "clergy", a word no earlier reader counted, come from 20 writers in the Latin births and 21 in the Greek (four already in EA-1's list), in 79 and 82 towns, 254 and 232 lines (threatAssessment's wound care the widest, 44 and 42 towns), so U1c widens by them for every culture. |
| THE GATE (d) the druid | The druid's words ride the church's gate today. In the births: Latin 19 towns (3 with the Druid Circle), Greek 26 (none), Slavic 28 (1), 182, 186 and 209 lines, nearly all from the Elder Grove Council's description and the magic economy, and every one has a druid twin in the leaf that reads true in all three. PROPOSED: one gate file, two predicates, the druid's words held for the Celtic-inspired alone (and a record that names no culture), in step with N-12's "Grove Circle" in every other culture. |
| THE GATE (e) Slavic | Its profile names "temples or churches" and denies nothing of the church: 0 lines. Three writers name a thing of the Latin church alone (indulgences, dispensations), 11 towns, 25 lines; its names hold Catholic and Orthodox Slavs alike, so they read true for part of that world: named, no defect. |
| THE GATE (f) the alias | `cm4-alias.mjs`: a birth from `mediterranean` stores `latin` at `config.culture` and `culturalIdentity.key` (only `_config.culture` keeps the token) and is otherwise equal to a `latin` birth. A record still carrying the token is read NOT HELD today: it prints the five's plain words where a `latin` town prints the church's, and the door finds no cell for it. Every reader through `resolveSettlementCulture` hands the token on raw. THE ONE RESOLUTION: the alias table alone, inside `resolveSettlementCulture`, never `resolveCultureProfileKey`'s whole rule. |
| THE SLUR PASS | Latin, Greek and Slavic: the five lists and the titles table of each read for a slur alone: NONE FOUND in any of the three. |
| LATIN, the renamed families | `cm4-culture.mjs`: every town that holds a renamed house prints a line that carries its old word: the alehouse's ale, brewster and alewife beside "Wine house" (14 of 14 towns, 250 lines), "bardic" beside "College of music" (22 of 22, 199), the charnel house and ossuary beside "Great burial grounds" (24 of 24, 205), the druid's (3 of 3). "Market square" beside "Forum" (59 of 59) reads true and stands. No row is struck: each family's lines can be made true. |
| LATIN (1) parity and leaks | 8 of 17 profile lines print with no condition (the eleven's median is 10); names 111, 85, 84; office families 7. LEAKS: ale and the brewery 80 towns (1,308 lines) where the profile and the ruled house say wine; mead 23; the estate's words 62 (688: the castellan 24, the manor 24, the reeve 7, aldermen 7, the ducal government 2, serfs 3); "Lord Burgomaster" 3; bards 22; the druid 19; another culture's personal name 0 (`am-leaks.mjs`, `cm4-culture.mjs`). |
| LATIN (2) coherence and the age | Its civic world prints widely (courts 125 towns, patrons and charters 94, tolls 90, squares 83, contracts 74, fountains 63, preserved fish 58, processions 55, notaries 48); OLIVE OIL prints in none, pulses in none, arcades, confraternities and priesthoods only inside its own sentences; the food card admits its foodways sentence in 5 of 129. THE AGE: the people, the honorifics and the ruled houses are Rome's; the profile's civic life and the town names are its medieval heir's; the church's words, the castellan and the duke pull to the heir. The keyword `council` leans to the druids' Elder Grove Council. "Lorica segmentata fittings" (9 towns) is one period's term; "Lead for pipe organs" (latent) is the church's. |
| LATIN (3) offices and honorifics | The office table is Rome's one register and prints NOWHERE in the 129; "First Consul" is a later age's. The honorifics print and fit: Prefect 43 towns, Tribune 19, Domina and Dominus 13 and 3; the pool's "Abbot" and "Abbess" (24 towns) want the culture's cells. No living faith's title prints; the latent titles "Miles Templi" and "Inquisitor" are the church's. |
| LATIN (4) the naming lists | Famous Romans as everyday names: Nero 53 towns, Brutus 52, Cato 50, Cicero 47, Tacitus 39, Scipio 38, Caesar 38, Messalina 16, Seianus 14; Caligula's horse Incitatus 14; gods Egeria 17, Perenna 14, Quirinus 9; "Afer" (a people) 11, "Eques" (a class) 7; another world's Yelena 21, Xenia 20, Isidora 18, Walpurga 13; two spellings (Iulius and Julius). Town names join medieval Italian prefixes to Latin and Greek endings. No slur. |
| LATIN (5) food and drink | Bread 86 towns, wine 63, fish 72; olive oil 0, pulses 0; ale 80 and mead 23 sit wrong; "Beef, pork, mutton" 33 reads true for this world. |
| LATIN (6) to (8) | Blind writers: the church's, the house of drink's ale, the estate words, the burgomaster, the bards', the druid's, the food card's frame. Its own data: the naming list, the abbot's cells, "First Consul", the `council` keyword, two demand goods, the foodways. Pictures: `la1r-metropolis-coastal` and `la1r-village-desert`. Units M4-1 to M4-10 (the proposal). |
| THE HOUSE-NAMES PASS (N-18 point 4 (e)) | NOT TAKEN at this seat's line: owed for all three, before the Greek and the Slavic (STATE) |
| GREEK, the renamed families (CULTURES MEASURE 6) | `cm4-culture.mjs`, `cm6-extra.mjs`: every town that holds a renamed house prints a line that carries its old word or denies its name: the charnel house beside "Great burial grounds" (22 of 22 towns, 186 lines), ale and the alewife beside "Wine house" (10 of 10, 221), "bardic" beside "College of music" (35 of 35, 307), the lanista and the gladiators beside "Wrestling school" (22 of 22, 545), gladiatorial games beside "Great arena" (23 of 23). "Market square" beside "Agora" (72 of 72) reads true and stands. No row is struck. |
| GREEK (1) parity and leaks | 9 of 17 profile lines print with no condition; names 89, 82, 68, below every median; office cells at the village 1, the least of the eleven. LEAKS: ale 88 towns (1,441 lines), mead 28; the estate's words 67 (552: the castellan 35, the manor 17, the alderman 6, the reeve 5, "a noble fief" 5, serfs 3); "Lord Burgomaster" 3; bards 35; the druid 26; Rome's arena (the lanista 22, gladiatorial games 10); another culture's personal name 0 (`am-leaks.mjs`, `cm4-culture.mjs`, `cm6-extra.mjs`). |
| GREEK (2) coherence and the age | Its civic world prints widely (patrons 94 towns, musters 89, the agora 75, citizens 74, associations 66, magistrates 61, assemblies 52, theaters 45); mysteries, oracles, stoas, tax-farming and the wrestling ground print only inside its own sentences; pulses nowhere; olives as imports alone. THE AGE: the profile, the ruled houses, the offices and the honorifics are the classical polis's; the lists are the Christian empire's: of 4,077 people, 0.19 bear a name of the scriptures, of Christ or of an apostle and 0.18 a classical one; the titles are its court's and its church's; the town names are modern Greek, with saints' prefixes (11 towns) and a Germanic "burg" (2). The keyword `council` leans to the druids' council; `academy` reaches only the Academy of magic. |
| GREEK (3) offices and honorifics | The office table is the polis's (Archon, Epistates, Polemarch, Demarch, Harmost, Basileus) and prints nowhere but "Archon" in 1 town. Two of its three honorifics key a role no face holds: Strategos ("the commander") and Hierophant ("the high priest") print nowhere, while the watch and the garrison commanders print in 49 and 55 towns styled by the pool. The latent titles hold a living faith's ("Hieromonachos") and an inverted rank ("Despotes" for a town's lord). |
| GREEK (4) the naming lists | 34 of 89 men's, 35 of 82 women's and 11 of 68 surname entries carry a defect: names of God and of gods (Christos, Emmanuel, Heracles, Tyche, Platytera), famous persons (Achilles, Aristoteles, Hypatia, Penelope), titles and dynasties as given names (Basilissa, Despoina, Komnenissa; Laskaris, Phokas), rulers' numbers (Alexios II), another world's (Kalojan 44 towns, Loudovika, Manuela), "Eire", -issa forms, modern pet forms (Maroula), doubled entries, second spellings. Town parts: "burg", saints' prefixes. No slur. |
| GREEK (5) food and drink | The foodways sentence prints in no town; bread 92, fish 81, wine 81, porridge 31, cheese 14, olives 14 (imports alone), pulses 0. Ale 88 and mead 28 sit wrong; so do "Beef, pork, mutton" (44) and the dairy's butter (7). |
| GREEK (6) to (8) | Blind writers: the church's, the ale, the estate words, the bards', the druid's, the arena's and the school's lines, the meat line and the butter, the honorific "the high priest". Its own data: the naming lists and the town parts, the titles, the "the commander" cell, two keywords, three demand goods, the foodways. Pictures: `gr1r-metropolis-coastal` and `gr1r-village-coastal`. Units M4-11 to M4-17 (the proposal). |
| SLAVIC, the renamed families (CULTURES MEASURE 6) | `cm4-culture.mjs`, `cm6-extra.mjs`: the lanista and the gladiators beside "School of arms" (14 of 14 towns, 332 lines), gladiatorial games beside "Great arena" (14 of 14), the druid's words beside "Grove Circle" (1 of 1, 25 lines). No row is struck. |
| SLAVIC (1) parity and leaks | 11 of 17 profile lines print with no condition; names 110, 89, 91, above every median; the office table and the honorifics among the fullest. LEAKS: the druid 28 towns (209 lines); Rome's arena 14; the German town law's aldermen 4 and "Lord Burgomaster" 3; modern names in 79 towns; another culture's personal name 0. The manor, the reeve, the castellan, ale and wine read true here and are no leak. |
| SLAVIC (2) coherence and the age | Its timber, compounds, wells, elders, fairs and springs print widely (130, 130, 130, 94, 92, 86 towns); the retinue only inside its own sentences; RYE, MILLET and KVASS nowhere. THE AGE: the profile, the offices and the honorifics are early Rus'; the lists are all Slavdom over a thousand years: of 3,498 people 0.18 bear an old Slavic name and 0.10 a modern name or a pet form; the surnames include Romanov, Medvedev and Zhukov; "burg", "pol", "nick" and "vich" end more town names than "grad" and "gorod". The keyword `timber` reaches no house. |
| SLAVIC (3) offices and honorifics | The office table is early Rus' but for "Golova" and "Tsar", and prints nowhere; the honorifics fit and print (Voivode 41 towns, Boyar 16, Starosta 4). The latent titles are modern Russian, with wrong offices ("Patriarch" for a priest), an underscore and English words. |
| SLAVIC (4) the naming lists | 18 of 110 men's, 25 of 89 women's and 6 of 91 surname entries carry a defect: modern names and pet forms (Svetlana, Zhanna, Denis; Tanya, Zina), famous moderns' surnames, a goddess (Zorya), a people (Horvat), another world's (Guido, Ezechiel, Xeno), the wrong sex's (Jordanka, Zhukova), second spellings; the suffixes hold eight endings twice, "burg" among them. No slur. |
| SLAVIC (5) food and drink | The staple sentence prints in no town; bread 89, fish 75, dairy 72, cabbage 29, kasha 26, mushrooms 16, mead 16; rye, millet and kvass 0. Ale, beef and wine read true here. |
| SLAVIC (6) to (8) | Blind writers: the school's and the arena's lines, the druid's, the town law's, the house of drink (no kvass), the food card's frame. Its own data: the naming lists and the town endings, the titles, "Golova", `timber`, one demand good, the foodways. Pictures: `r2r-metropolis-37` and `sl1r-village-desert`. Units M4-18 to M4-21 (the proposal). |

## THE GATE'S MEASURE (N-12 point 4 (c))

**ITS READERS, WALKED BY NAME** (`git grep churchWordsHeld`), the same three at this base and at the South Asian tip:
`chainNeedShown.js` (`chainServiceShown`, the chain card's service word), `institutionDescShown.js` (a house's description,
through the identity-keyed twin sets of `institutionDescChurchTwins.js`, then the leaf), and the leaf
`churchLinesElsewhere.js` (`churchLineShown`, its phrase table; `titleShownIn`; `churchTagsShown`). At the tip the leaf
also imports `CHURCH_WORD_CULTURES` (for the door's guarantee) and holds the door, `houseNameShownIn`, which reads the
culture straight and is NOT behind the gate: the six print the seam's label there because its table holds no cell for
them. Between this base and the tip the gate, the label seam, `resolveCulture.js` and the five data files do not differ
(`git diff --stat`, 0 lines); the leaf differs by 91 lines; `institutionDescShown.js` and `chainNeedShown.js` do not.

### (a) THE LINES, BY FAMILY

`cm4-gate.mjs --culture=<key>`; a line counts once, under its first family in the tool's order; "the house of worship and
its priest" holds the bare "Church" tag the print lays under every house of worship (Latin 122 towns, Greek 130).

| family | Latin towns, lines | Greek towns, lines |
|---|---|---|
| the house of worship and its priest (church, chapel, clergy, chaplain, pulpit, ecclesiastical) | 128, 615 | 131, 690 |
| the monastery, its abbot and its abbess | 28, 486 | 42, 860 |
| the tithe and the income rows | 57, 252 | 63, 281 |
| the druid | 19, 182 | 26, 186 |
| the inquisition and heresy (found beside the families named) | 25, 135 | 32, 153 |
| the parish | 50, 100 | 62, 126 |
| the powers' descriptions | 31, 66 | 34, 72 |
| the cathedral and the bishop | 18, 62 | 27, 72 |
| the rites and the holy days | 19, 38 | 26, 52 |
| the governing chip | 11, 22 | 8, 16 |
| the village's layout lines | 20, 20 | 17, 17 |

Each writer, with its source line, its reader and the twin the copy prints, is in `GATE-TABLE.md` beside this file (130
rows). By class (`cm4-gate-join.mjs`, towns counted once per class):

| class | Latin towns, lines | Greek towns, lines |
|---|---|---|
| a reader of the gate holds a twin | 122, 1,110 | 130, 1,461 |
| the plain words alone, which the five already print (monastery, monastic, monk, nun, novice, convent, heresy): they STAND | 46, 397 | 58, 369 |
| a church or druid word that NO READER of the gate reaches | 93, 471 | 99, 695 |

### (b) EACH LINE: THE TWIN SERVES, A TWIN OF ITS OWN, OR WITHHELD

Judged against each culture's own profile (the Latin-inspired: shrines, processions, confraternities and formal
priesthoods, civic cult; the Greek-inspired: sanctuaries, mystery associations, oracles, patron cults) and N-12's ruled
"Temple". Towns are Latin, Greek (`GATE-TABLE.md`).

| the stored phrase (writer) and the twin a reader holds | towns | word |
|---|---|---|
| "Temple Tithes" and the income line ("... collected by resident clergy", `economicState.js:247`), to "Temple Offerings" and "Offerings, gifts, and fees for funeral and other rites" | 33, 34 | THE TWIN SERVES: both worlds' temples took offerings and dues, and neither a tithe |
| "Mandatory tithes", "Tithes are compulsory", "Performs sacraments, collects tithes" and their kin (`institutionalCatalog.js:939, 959`, `institutionDescColour.js:163, 165, 166`), to temple dues, the rites, the offerings | 10 to 13, 3 to 9 each | SERVES |
| the conversion's "The tithe is split" (`stressTypes.js:157, 248`); the merchants' grievance and "Merchants pay for churches ... and indulgences" (`factionDynamics.js:771, 774`) | 2 to 6 each | SERVES |
| the parish: "Every parish served." (`institutionServices.js:1209`), "said by the parish priest" (`:1542`), the parishes by the score and every quarter's own parish (`institutionalCatalog.js:942`, `institutionDescColour.js:456, 457`), to the quarter, the priest, the temples | 24, 22; 7, 9; 3 to 9 | SERVES: Rome and the Greek city alike counted temples by the score and a priest by his rite |
| the role word "the abbot", "the abbess", "the senior abbess", to "the head monk", "the head nun" (ties, Traditions, the patron line, the cast) | 24, 39 (126 and 267 lines) | SERVES. The house stands in every culture (N-12 point 5 (d)) and prints "Monastic house" at the seam, so its head agrees with it. Rome kept no monks, but the Latin profile's confraternities and its medieval heir kept them, and the Greek list's own priest is a monk-priest ("Hieromonachos"). A twin of its own here would mean renaming the house too: named, not proposed |
| the bishop's title, to "the chief priest", "the chief priestess", "the head of the faith"; the cathedral's descriptions (`institutionDescVariants.js:1259, 1260, 2369`, `institutionalCatalog.js:974`), to the region's highest religious authority, the great temple | 3 to 6, 4 to 8 | SERVES: Rome's chief pontiff and the Greek high priest |
| the courts: "ecclesiastical", to "religious" (`institutionalCatalog.js:1193, 1194`, `institutionDescColour.js:403, 404, 467, 468`) | 4 to 9, 7 to 11 each | SERVES |
| the rites: "is godparent to", to "stood witness at the naming of" | 17, 21 | SERVES: both worlds named a child on a set day before witnesses |
| "Formal church forgiveness ... canon" (`servicesGenerator.js:262`) and "Indulgences and dispensations" (`crisisDependence.js:525`), to "Formal absolution ... the sacred law" and "Absolutions and grants"; "A parishioner confessed", to "A worshipper confided" | 5, 9; 5, 9; 1, 5 | SERVES: the plain word covers what that world called expiation |
| the governing chip "church sway", "church guidance"; the village layout lines (church and green), to temple | 11, 8; 9, 10 | SERVES |
| the crisis stake "the church gains" (`crisisCast.js:250`); the powers' "Church holds substantial temporal power" (`rulingStructure.js:593`); the pulpit | 11, 20; 18, 23 | SERVES |
| the fraud line (`safetyProfile.js:474`), the garrison's chaplain (`:761`), the woodcarver's reliquaries, the poorhouse and the foundlings' house "funded by church" | 1 to 14 each | SERVES |
| "A stone cathedral anchors the high ground", to "A stone temple anchors the high ground" | latent here | SERVES, and reads truest of all here: the citadel's temple |
| THE CHURCHYARD: "Hallowed ground about the church." (`institutionDescVariants.js:434`) and "Consecrated earth ringing the church." (`:435`), to "about the temple" and "ringing the temple" | 6, 6; 4, 10 | A TWIN OF ITS OWN. The classical dead lay outside the walls along the roads, never in a temple's ground; burial beside the house of worship is the Christian centuries' (below). Candidates: "Hallowed ground beyond the last houses, along the road." and "Consecrated earth outside the settlement, beside the road." The graveyard's own description, which no reader reaches (`institutionalCatalog.js:950`, "Consecrated ground beside the house of worship ... a travelling clergyman ... the congregation", 12, 5 towns), wants the same: "Consecrated ground outside the settlement, beside the road, with a priest to close each grave." |
| "The cathedral bell tower is the first thing visible", to "The great temple's tower is the first thing visible" | latent here | A TWIN OF ITS OWN: a classical temple had no tower. Candidate: "The great temple's roof is the first thing visible"; the twin "A tower is the first thing visible" stays |
| the druid's phrases, to the grove keepers (below, (d)) | 19, 26 | SERVES |
| the bare "Church" tag; "Cathedral repairs" on a chain card, to "Temple repairs" | 122, 130; 17, 19 | SERVES |

WITHHELD: none. No phrase of either world needs a line taken away; each either serves or wants its own words.

THE GRADE OF THE CHURCHYARD'S CLAIM. READ THIS SESSION, two searches' summaries, graded as a map: that the Roman law of
the Twelve Tables, as Cicero's "On the Laws" (book 2) preserves it, forbade burying or burning the dead within the city,
and that most Greek cities placed their cemeteries along the roads outside the walls, Athens's Kerameikos outside its
gates (a museum's page on Greek cemeteries; an encyclopaedia's page on the Kerameikos). THE COUNTER-CLAIM, searched: burial
inside the walls and around churches grew from the fourth century and became common in the fifth and sixth, with the
Christian centuries (an encyclopaedia's page on intramural burial; an article on burial and the church in fifth and sixth
century Rome, in the Papers of the British School at Rome). It confirms the reading: the churchyard is the Christian age's.

**THE LINES NO READER REACHES** (U1c's kind, N-12 point 5 (a)), Latin and Greek towns, each row in `GATE-TABLE.md`:

| writer | Latin, Greek towns | kind |
|---|---|---|
| "Clergy provide basic wound care: better than nothing, worse than a hospital." and the defence chip "Clergy care" (`threatAssessment.js:149`) | 44, 42 | NEW: no list names it |
| the powers' clergy lines: `factionStanding.js:348, 372`, `claimStanding.js:72, 153`, `rulingStructure.js:342, 389, 587`, `powerStrata.js:607`, `narrativeText.js:531`, `governanceNarrative.js:444`, `stressFactions.js:450`, the faction "The Clergy Alliance" | 17, 24 at the widest (`factionStanding.js:372`) | NEW |
| the shrines' "No clergy" lines (`institutionalCatalog.js:928, 929`, `institutionDescVariants.js:54, 62, 198, 2122`); the faith's thieves' "clergy" (`warFaith.generated.js:6637`) | 2 to 4 each | NEW |
| the graveyard's own line (`institutionalCatalog.js:950`) | 12, 5 | NEW, and its own twin is above |
| the face's honorific "Abbot", "Abbess", "Archdruid" before a name ("Connection: Abbess ...") | 24, 39 (139 and 226 lines); archdruid 3, 0 | THE CULTURE'S OWN DATA, not the gate: `faceHonorifics.js`'s cells for these keys |
| the city's "church hill"; the arrival scene's cathedral siblings (`structuralValidator.js:285, 286`); the state prose's cathedral and monastery lines (`dossierStateProse/general.generated.js:11660` to `:11742`); "cathedral raised" (`historyData.js:1917`); the conversion summary's tithe; the constraint line (`npcStructureVariants.js:145`); `rulingStructure.js:589, 596, 599`, `claimStanding.js:164` | 1 to 11 each | ALREADY NAMED (ASIAN MEASURE 1's EA-1, ruled to U1c) |
| "Druid Circle" printed inside a line | 3, 0 | THE DOOR'S (the label seam's other callers, CN-4) |
| the arson hook's confession | 2, 4 | STAYS (E-157 point 4 (c)) |

WHY "CLERGY" WAS MISSED. The earlier readers' church family (`am-church-left.mjs`, `am-leaks.mjs`) holds no "clergy",
"monastery" or "heresy"; the leaf itself treats "clergy" as the church's word (its twins print "priests"). These writers
are blind to culture, so they print the same in a town of the five; U1c widens by them for every culture. The five's
counts are not taken here.

### (c) HOW IT WAS TAKEN

`cm4-gate.mjs` births each rendered town again through this base's pipeline exactly as the render does (the census dials,
the row's size, crisis and `over`; the public prose is not composed, since its composer imports a page component node
cannot load and the twins' facts are the record's houses), then makes A COPY IN MEMORY, `{ ...town, config: {
...town.config, culture: 'mixed' } }`: the culture alone changed, to the blend's key, which the gate reads as not held.
Nothing is written. Each printed line that carries a church or druid word is handed, with the copy, to the readers of the
gate imported from the read-only worktree of the South Asian tip: `churchLineShown`, the description twins (resolved as
`institutionDescShown.js :: cultureWordsOf` resolves them, on the owner's page), `titleShownIn`, `chainServiceShown`, and
`churchTagsShown` for the bare tag; the governing chip and a chain card's service phrase are read on their fragment, as
the product prints each as its own element. The gate's own file is changed nowhere, in scratch neither. Whether every
surface that prints a line reads the leaf is the South Asian lane's measure and is not taken again.

### (d) THE DRUID'S FAMILY

The leaf's druid phrases and titles: "Druidic consultation" to "Counsel on the land"; "druids" and "Druids" to "grove
keepers"; "the archdruid" to "the grove keeper" (phrase and title); "Druidic" to "The grove keepers'"; "druidic" to
"grove"; and the door's "Druid Circle" to "Grove Circle". The druid's two houses: the Druid Circle (a village's, its face
the archdruid) and the Elder Grove Council (a town's and above, its face the grove elder, its description "a council of
senior druids").

| culture | towns with a druid line | of them with the Druid Circle | lines | where the lines come from |
|---|---|---|---|---|
| Latin | 19 | 3 | 182 | the Elder Grove Council's description (11 towns), the magic economy's "druidic provision", "Druidic consultation", "Druidic forest management" (7 to 11 each) |
| Greek | 26 | 0 | 186 | the same writers (the council 20 towns, "Druidic consultation" 18) |
| Slavic | 28 | 1 | 209 (25 in the one town) | the same writers (the council 20 towns, "Druidic consultation" 21); one face styled "Archdruid" and one "supplied by Druid Circle" |

In the Latin- and the Greek-inspired every druid line leaves with the church's words, and every twin reads true there:
both worlds kept sacred groves with their own keepers. In the Slavic-inspired, which keeps the church's words, the druid's
lines stay as stored beside a house N-12 prints "Grove Circle": "a council of senior druids", "Druidic consultation", and
a Grove Circle whose face is styled "Archdruid". The leaf's druid twins serve there as written.

PROPOSED, the chair rules: ONE GATE, TWO PREDICATES. `churchWordCultures.js` keeps `churchWordsHeld` and adds
`druidWordsHeld`, true for the Celtic-inspired alone and for a record that names no culture; the leaf marks each of its
druid phrases and the archdruid's title as the druid's, and reads that predicate for them. Then the druid's plain words
print wherever N-12 prints "Grove Circle" (every culture but the Celtic), and the Celtic-inspired keeps its own. The
face's "Archdruid" honorific follows the same predicate in the honorifics' cells.

### (e) THE SLAVIC-INSPIRED, WHICH KEEPS THE CHURCH'S WORDS

Its profile: "Formal temples or churches coexist with ancestor customs, seasonal festivals, springs, and household
rites." It denies nothing of the church: no line says what it denies (0). Three writers name a thing of the Latin church
alone: "Indulgences and dispensations" (`crisisDependence.js:525`), "Merchants pay for churches, hospitals and
indulgences" (`factionDynamics.js:774`), "forged dispensations" (`safetyProfile.js:474`): 11 of 130 towns, 25 lines.
Its naming list holds Catholic Slavs (Václav, František, Wojciech, Tomislav) beside Orthodox ones, so they read true for
part of that world: named for the owner, no defect.

### (f) THE LEGACY ALIAS FOR THE LATIN-INSPIRED

By execution (`cm4-alias.mjs`), a city and a village born from the same seed with `culture: 'mediterranean'` and with
`culture: 'latin'`: both store `latin` at `config.culture` and `culturalIdentity.key`; the token survives only at
`_config.culture`, the raw config no culture reader reads; and the two records are equal once `_config` is set aside. So
no new birth carries the token where the gate reads. A RECORD THAT STILL CARRIES IT (a town saved before the birth's
mapping; this clone is shallow and cannot date the mapping), stood in for by a copy of the Latin city with both culture
fields set to the token, prints today:

| reader | the token | latin | a town of the five |
|---|---|---|---|
| the gate | not held | held | not held |
| the leaf: "Tithes are collected.", "Every parish served.", "the abbot" | the five's plain words | as stored | the plain words |
| the bishop's title; the bare tag; "Cathedral repairs" | "the head of the faith"; dropped; "temple repairs" | as stored | the plain words |
| the door: "Druid Circle" | "Druid Circle" (no cell) | "Druid Circle" | "Grove Circle" |
| the label seam: "Parish church" (it takes no record) | "House of worship" | the same | the same |

So such a record already reads as if the Latin-inspired had left the gate; once the culture's rows join the door it would
print the seam's labels where a `latin` town prints a forum and a temple. EVERY READER: the six files that read a record's
culture through `resolveSettlementCulture` (the gate, `factsOf.js`, `cardDoor.js`, `generateCampaignPDF.js`,
`generateWorldBook.js`, and at the tip the door) hand the token on raw; `resolveCultureProfileKey` is called at the birth
(`resolveConfig.js:172`) and inside `cultureProfiles.js` alone. Forty-seven files read `.culture` raw; the print side's
fourteen: `ConfigurationPanel.jsx`, `ShareToGallery.jsx`, `galleryMapsUtils.js`, `WizardCloseout.jsx`,
`PlacementDetailCard.jsx`, `tracePresentation.js`, `dmLayer.js`, `fieldDeclarations.js`, `generationForkRegistry.js`,
`seatKeeper.js`, `settlementQuickGuide.js`, `gallery.js`, `cultureOnPage.js`, `IdentityDailyLife.jsx`. TABLES STILL KEYED
BY THE TOKEN: `traditionCorpus.js:127` (its own row), the alias row itself (`cultureProfiles.js:646`); none of the
profiles, the naming lists, the office titles, the honorifics or the door holds one. THE TOKEN IN TESTS AND GOLDENS: as
birth input only (42 rows of `generator-golden-master.json`, 84 of `dossier-prose-manifest-golden.json`, 42 of
`cartography-calibration-corpus.json`, and about twenty test files); every such birth is a Latin birth, so A CHANGE TO WHAT
THE LATIN-INSPIRED PRINTS MOVES THE DOSSIER PROSE MANIFEST'S ROWS FOR THEM: the builder lists them for the owner's
signing.

WHAT THE BUILDER'S ONE RESOLUTION MUST COVER: inside `resolveSettlementCulture` (`domain/resolveCulture.js`, "the ONE
culture read"), the alias table alone (`mediterranean` to `latin`), keeping a record with no culture as no culture and an
unknown token as it stands; never `resolveCultureProfileKey`'s whole rule, which reads no culture as Germanic and an
unknown token as the blend. That one line covers the gate, the door, the facts, the card door and both exporters; the
print side's fourteen raw readers are listed for the builder to route through it, as that module's own header asks.

### THE CHAIR'S RULINGS MET HERE, JUDGED (COMMON point 13)

- **N-12 point 4 (c), the Latin- and the Greek-inspired leave the church's words: RIGHT as their ruled names read them**
  (temple, forum, agora, arena, a gladiators' school and a wrestling school). Its one cost is the age: the Latin profile's
  confraternities, notaries and charters and the Greek list's Byzantine names are the church's centuries. Each culture's
  reading (2) says where its parts pull apart.
- **The druid riding the church's gate (E-150 point 3 (b), U1): RIGHT while the six moved together, WRONG once they part.**
  The Slavic- and Germanic-inspired keep the church's words and would keep the druid's beside a house that prints "Grove
  Circle". Proposed above: the gate's second predicate.

## THE SLUR PASS (N-12 point 5 (h); N-8 point 9)

Read at 06:56 UTC, while the render ran, in `src/data/namingData.js`: for each of `latin`, `greek` and `slavic` the five
lists (`settlementPrefixes` 30, `settlementSuffixes` 30, `maleNames` 111, 89 and 110, `femaleNames` 85, 82 and 89,
`surnames` 84, 68 and 91) and its `titles` table (27 keys each), for a slur alone. NONE FOUND in the Latin-inspired, NONE
in the Greek-inspired, NONE in the Slavic-inspired. What the pass saw that is no slur goes to each culture's question (4).

## LATIN-INSPIRED (`latin`), READ WHOLE

The profile (`src/data/cultureProfiles.js:101-143`): "Stone towns built round civic squares, run by patrons and lawyers."
The naming list (`src/data/namingData.js:426-808`): "Roman/Italian/Spanish influenced". 129 births.

### THE RENAMED FAMILIES (N-11 point 5 (e)), FIRST

`cm4-culture.mjs --culture=latin`: the towns that hold each house, and in them the printed lines carrying the old word or
a denial of the ruled name (the house's own stored name among them, which the door renames).

| house, ruled name | towns holding it | towns printing the old word | lines, by word | the lines, judged |
|---|---|---|---|---|
| the house of worship, "Temple" | (the gate's measure) | | | the gate's (b): every twin serves but the churchyard's and the tower's |
| Burial grounds and charnel house, "Great burial grounds" | 24 | 24 | 205: charnel 153, ossuary 52 | A TWIN BY PHRASE: "the charnel house" and "the ossuary" to "the tombs"; the classical dead were burned or laid in tombs along the roads, and bones were not stacked in a charnel house |
| Alehouse, Ale house, "Wine house" | 14 | 14 | 250: ale 96, brewster 76, alewife 44, the brewer and brewing 30, beer 4 | A TWIN BY PHRASE: ale to wine, the brewster and the alewife to the wine seller (N-11 point 5 (b)'s face); "brewed" and "brewing" to "kept" or "poured" |
| Market square, Multiple market squares, "Forum" | 59 | 59 | 422: market square 148, market squares 274 | STANDS: a forum is the town's market square, and the line reads true beside it; only the house's printed name moves |
| Bardic college, "College of music" | 22 | 22 | 199: bardic 199 | A TWIN BY PHRASE: "bardic" to "musical" or "of music"; the bard is the Celtic world's |
| Druid Circle, "Grove Circle" | 3 | 3 | 56: archdruid 28, druid 17, druids 6, druidic 5 | the gate's (d): the leaf's druid twins serve |
| Gladiatorial school; Colosseum | as today, its own | | | its own words stand |

NO ROW IS STRUCK for the Latin-inspired: each family's lines can be made true by a twin by phrase.

### (1) PARITY AND LEAKS

Parity (`sa-parity.mjs`, `sa-bias-reach.mjs`, as they stand): 8 of 17 profile lines print with no condition (CULTURES
MEASURE 2 gives the eleven's median as 10); 3 lines with a twin; male, female and surnames 111, 85, 84 (the median 100,
85, 82); place prefixes, suffixes, titles 30, 30, 27; the office table 7 families, filled cells at thorp, hamlet, village
and town 1, 1, 3, 7; 5 honorifics of its own; 4 keywords, every one reaching a name.

THE FAMILIES OF LEAK, SET FOR THIS WORLD and why: a thing of another of the six's worlds or of another age, read against
this profile (councils, magistrates, patrons, wine, temples). `am-leaks.mjs --culture=latin --cluster
--families=estate,title,name,bread,meat,dairy,wine`, and `cm4-culture.mjs` for the drink:

| family, and why | towns | printed lines | the words, by towns | writers |
|---|---|---|---|---|
| the church's words (another age's faith beside a ruled temple) | 128 | 1,978 | the gate's measure | the gate's table |
| ale, beer, the brewer (the profile's drink and the ruled house are wine) | 80 | 1,308 | ale 78, the brewer 41, the brewery 40, beer 12, the alehouse 8 | the brewery's and the alehouse's lines; "Bulk ale ... where water is unsafe" (`institutionServices.js:677`) |
| mead (a northern drink) | 23 | 46 | | the drink's and the magic's lines |
| the estate's and England's law words (the profile names councils, magistrates, patrons) | 62 | 688 | the castellan 24 (154 lines), the manor 24, the reeve 7 (233 lines), aldermen 7, serfs 3, castles 4, the ducal government 2 (199 lines) | `poolMap.js:200`; the manor's mill (`institutionalCatalog.js:610`); `rulingStructure.js:120, 127, 172, 336, 347`; `narrativeGenerator.js:331` |
| another culture's title | 6 | 37 | "Lord Burgomaster" 3 (31 lines), "archdruid" 3 | `officeTitles.js:24`; the honorifics' pool |
| the bard (the Celtic world's) | 22 | 199 | "bardic" | the Bardic college's name and lines |
| the druid (the Celtic world's) | 19 | 182 | | the gate's (d) |
| another culture's personal name | 0 | 0 | | |

Of the estate's words, the castellan and the duke are the medieval heir's own and read true if the chair reads the
culture so; the manor, the reeve, the aldermen and the burgomaster are of no Latin age.

### (2) COHERENCE, AND THE AGE

Read against the profile's own lines (`cm4-culture.mjs`; "outside" is a line that is not the profile quoting itself):

| the profile promises | towns outside its sentences | only inside |
|---|---|---|
| courts; patrons; charters; tolls; contracts; clients | 125; 94; 94; 90; 74; 70 | 2; 0; 0; 0; 0; 1 |
| squares; fountains; processions; magistrates; notaries; warehousing | 83; 63; 55; 54; 48; 48 | 0; 6; 10; 1; 5; 4 |
| preserved fish; aqueducts; baths; tiled roofs; columns | 58; 40; 36; 27; 13 | 3; 0; 0; 40; 23 |
| arcades; confraternities; priesthoods; courtyards; pulses; OLIVE OIL | 0; 0; 0; 2; 0; 0 | 38; 26; 26; 36; 5; 0 |

What sits wrong, read as a person of that world would read it: the house of drink pours ale and its keeper is an alewife;
mead is drunk; olive oil, the oil of this world's lamps, kitchens and baths, prints nowhere, not even inside the
profile's own sentence, which the food card admits in 5 towns of 129; a druids' council and a bardic college stand in a
town of magistrates and patrons; the estate is a manor run by a reeve, and a merchant city's council sits under a "Lord
Burgomaster".

THE AGE (N-15 point 4 (d); N-17 point 5 (b) leaves it open). The people are Rome's (a praenomen or a nomen and a
cognomen; Nero, Cato, Cicero), and so are the honorifics (Dominus, Prefect, Tribune, Pontifex), the office table (Consul,
Praetor, Proconsul, Legate) and N-12's ruled houses (Temple, Forum, the gladiators' school and the arena). The profile's
civic life is its medieval heir's: confraternities, notaries, charters, legal corporations, "reused columns" that "give
the civic center a layered age", arcaded market fronts; so are the town names (Castel, Rocca, Torri, Lido, Monte) and the
latent titles "Miles Templi" and "Inquisitor". THE TOWN READS AS ROME, by everything a table meets first (its people, its
squares, its forum and its arena), with the commune's civic life laid over it. They pull apart at the church's words,
the castellan, the duke and the town names. THIS SEAT'S READING, the chair's to rule: Rome, as N-15 and N-12 already lean;
then the profile's confraternities read as Rome's religious associations, its notaries as its scribes, and the town
names' medieval halves are the ones the cultures' builder weighs.

THE KEYWORDS (`sa-bias-reach.mjs`): `council` (1.1) reaches the Town council, the Mayor and council AND THE ELDER GROVE
COUNCIL, the druids' house: in a world of councils of magistrates it leans to the druid; named wrong, to be read against
the councils of magistrates alone. `court` (1.08) the courthouses, `bath` (1.12) the public bathhouse, `market` (1.06)
twelve markets: each leans to the house it names, right.

THE ESTATE'S AND THE LAW'S WORDS against a profile in which councils, magistrates and patrons rule and courts judge: the
manor, the reeve, the aldermen and the "Lord Burgomaster" are another world's (above); candidates for the Latin key in
the register of its own table: "the estate" for the manor, "the bailiff" for the reeve (the table's own Vilicus is the
estate's bailiff), "the councillors" for the aldermen, "the First Magistrate" for the burgomaster.

THE DEMAND ROWS (`demandProfile.js`): the criminal row ("Stolen silver plate", "Undeclared wine and oil", "Forged land
titles") reads true and is no caricature. "Lorica segmentata fittings" (the military row, 9 towns) is one period's
technical term for one army's armour: candidate "Plate armour fittings", the owner's to weigh. "Lead for pipe organs"
(the religious row, latent) is the church's instrument: candidate "Lead for temple roofs".

### (3) THE OFFICES AND THE HONORIFICS

THE OFFICE TABLE (`cultureOfficeTitles.js:143-151`): Princeps, Rex and Regina, Imperator and Imperatrix; Vilicus and
Vilica, Procurator, Legate, Proconsul; Praetor; Consul, First Consul; Tribune of the People; Decurion, Centurion, Dux;
Magister, Archmagister. ONE TRADITION'S, Rome's, the naming list's own world, and the ladder reads upward true. It PRINTS
NOWHERE in the 129 (`cm4-culture.mjs`). One defect: "First Consul" (the metropolis's council) is a later age's,
the French consulate's; candidate "Senior Consul". No living faith's title; no inverted rank.

THE HONORIFICS (`faceHonorifics.js:276-282`): the lord "Dominus" and "Domina" (3 and 13 towns), the high priest
"Pontifex" (0), the watch captain "Tribune" (19), the watch and garrison commanders "Prefect" (43). Known to a table and
fitting: they stand. THE ABBOT'S CELLS: with no cell of its own the culture prints the pool's "Abbot" and "Abbess" before
a face's name (24 towns, 139 lines); with the gate's leaving, the Latin cells take "Head Monk" and "Head Nun" as the five
have them, and "Grove Keeper" for the archdruid by the druid's predicate.

THE OFFICE REGISTER AND THE EIGHT HOUSES OF OFFICE (N-12 point 4 (d)): the register stands as Rome's; the eight would
then print, as candidates for the names' builder: "Mayor and council" as "Magistrates and council"; "Town hall" as
"Council house"; "City hall" as "Great council house"; the lord's steward, the lord's appointee, the noble governor, the
royal seat and the palace as today. The names' collision guard reads each.

THE LATENT TITLES (`namingData.js` `latin.titles`, none prints): "Miles Templi" (the templar) and "Inquisitor" are the
church's orders; "Contrabandista" is Spanish of a later age. Candidates when the gate leaves: "Miles Sacer", "Quaesitor".

### (4) THE NAMING LISTS

`cm4-culture.mjs`, towns and printed lines on the people's surfaces (no person counted; NAME FORMS MEASURE 1 reads the
surname list and the name's form, and is not repeated):

| kind (N-12 point 5 (h)) | entries (`namingData.js latin`, list and index) | towns |
|---|---|---|
| a name that reads as one famous person | Nero (male 7, surname 12) 53; Brutus (male 21, surname 5) 52; Cato 50; Cicero 47; Tacitus 39; Scipio 38; Caesar (surname 6) 38; Lucretia (female 28) 22; Zenobia (female 48) 18; Hadrian (male 30) 17; Plinius 17; Messalina (female 30) 16; Seianus (male 48) 14; Tertullian (male 52), a church author, 13 | |
| a horse's name | Incitatus (male 98), Caligula's horse | 14 |
| a god's name | Egeria (female 53) 17; Perenna (female 34) 14; Quirinus (surname 83) 9 | |
| a people's name; a class word | Afer (surname 69, "African") 11; Eques (surname 73, "knight") 7 | |
| another world's name | Yelena (female 73) 21; Xenia (female 72) 20; Isidora (female 57) 18; Walpurga (female 71), a Germanic saint, 13; Perdix (surname 82) 12; Orestes (surname 81) 11 | |
| two spellings of one name | Iulius (male 31) beside Julianus; Iulia (female 25) beside Julia (female 6) | 16, 17 |
| a town's name no one language makes; a suffix of another world | medieval Italian prefixes (Castel, Rocca, Torri, Lido, Faro) joined to Latin endings (urbs, civitas, castra, forum) and to the Greek "polis" (suffix 0) | in most town names |

### (5) THE FOOD AND THE DRINK

The profile: "Bread grains, pulses, garden produce, oil or rendered fats, wine, and preserved fish form the staple
pattern." (`cm4-culture.mjs`): bread 86 towns, fish 72, wine 63, the porridge and the pottage 27 (Rome's puls: true);
OLIVE OIL 0, pulses 0, garum 0; the food card admits the sentence in 5 of 129. What sits wrong: ale 80 towns (1,308
lines) and mead 23, where the profile and the ruled "Wine house" pour wine. The meat line "Beef, pork, mutton" (33 towns)
reads true here: pork was this world's meat. The staple's mix is not taken again.

### (6) WHAT IS SHARED

BLIND TO CULTURE, one mechanism keyed by culture cures the line everywhere: the church's writers (the gate and U1c, with
the clergy writers); the alehouse's and the brewery's ale (the house of drink's lines with its name, and U6); the
estate's and law's words and the burgomaster (U3); the bards' and the druid's words (the names' lines, the gate's second
predicate); the food card's frame (U6). THE CULTURE'S OWN DATA: the naming list (`namingData.js`); the abbot's and the
archdruid's honorific cells (`faceHonorifics.js`); "First Consul" (`cultureOfficeTitles.js`); the keyword `council`
(`cultureProfiles.js`); two demand goods (`demandProfile.js`); the foodways' olive oil and pulses, which no house or
good carries.

### (7) THE PICTURES (N-12 point 5 (i))

Worth the owner's look, old beside new: a Latin town today prints the church's words beside "House of worship", an
alehouse with an alewife, a druids' council and a bardic college; new, a temple, a forum, a wine house and the great
burial grounds. The two births that would show him the most: `la1r-metropolis-coastal` (a metropolis holding five of the
renamed houses) and `la1r-village-desert` (a village holding three). This seat takes none.

### (8) THE PROPOSAL: UNITS IN ORDER (the Latin rows; the Greek and the Slavic join as each closes)

Each red first (the test red at its base), cured, a plant that reds it, the plant out and the file's sha256 shown equal;
nothing stored moves, old towns are read and never rewritten (N-8 point 6 (b)); every changed visible line old beside new
for the owner's veto.

1. **M4-1, THE GATE PARTS AND THE ALIAS RESOLVES** (the cultures' builder; N-12 point 4 (c)). The alias table alone inside
   `resolveSettlementCulture`; the Latin- and the Greek-inspired leave `CHURCH_WORD_CULTURES` (with CULTURES MEASURE 3's
   two); `druidWordsHeld`, the Celtic-inspired alone. Red first: a Latin record prints the church's stored words. Moves
   the twinned lines: Latin 1,110 in 122 towns. Files: `churchWordCultures.js`, `resolveCulture.js`, the leaf (the
   cultures' builder's alone). Golden: the dossier prose manifest's 84 rows of births keyed by the token, for signing.
2. **M4-2, THE TWINS OF THEIR OWN** (the cultures' builder): the churchyard's two lines and the graveyard's line, and the
   temple's tower, keyed for the Latin- and the Greek-inspired; Latin 10 and 12 towns.
3. **M4-3, U1c WIDENED BY THE CLERGY WRITERS** (the South Asian lane's U1c, every culture): the writers of the gate's
   table that carry "clergy"; Latin 79 towns.
4. **M4-4, THE HONORIFICS' CELLS** (the cultures' builder, after U1b, which writes the file): the abbot and the abbess as
   Head Monk and Head Nun for the Latin key (24 towns); the archdruid by the druid's predicate.
5. **M4-5, THE LATIN ROWS AND THEIR LINES** (the NAMES seat, its CN-5 and CN-7 to CN-9, after M4-1): Temple, Great burial
   grounds with its charnel lines' twins (24 towns), Grove Circle, Wine house with its ale lines' twins (14), Forum (59),
   College of music with "bardic" twinned (22). The door's guarantee binds each new form: EVERY FORM THE DOOR PRINTS FOR A
   HOUSE STANDS WHERE A WITHHELD HOUSE'S FORMS ARE LISTED.
6. **M4-6, THE ESTATE'S WORDS** (the South Asian U3, keyed by culture; CULTURES MEASURE 2's C-3): the manor, the reeve,
   the aldermen and the burgomaster for the Latin key, 62 towns, with the candidates of (2).
7. **M4-7, THE NAMING LIST** (the cultures' builder for the given names and the town halves; the name forms' builder for
   the surname list, N-12 point 6 (f)): the famous persons, the horse, the gods, the people's and class words, the other
   worlds' names, the spellings, the Greek ending. New births' stored names move: signed by the chair, shown to the
   owner; old towns are read, never renamed.
8. **M4-8, THE KEYWORD `council`** (the cultures' builder, after the South Asian U5; CULTURES MEASURE 2's C-6): read against
   the councils of magistrates, not the druids' council. A roster of new births that moves is named red and signed.
9. **M4-9, THE DEMAND ROWS AND "First Consul"** (the cultures' builder): "Lead for pipe organs", "Lorica segmentata
   fittings" (the owner's to weigh), "First Consul"; a new birth's stored import label moves with its row, signed.
10. **M4-10, THE FOOD WORDS** (the staple's U6 and the South Asian U6; C-7 (b)): the foodways' olive oil, pulses and wine
    admitted by the food card; mead held to the worlds that drank it.

### THE RECORD READ BEFORE PUSH 2: N-18 (written 07:25 UTC), WHAT BINDS THIS SEAT

- **N-18 point 5 (c), "THE LATIN-INSPIRED FOLLOW ROME"** (for a person's name): this seat's reading of the age, made
  before it was read, agrees, and gives the same for the town: Rome by its people, its offices and its ruled houses.
- **N-18 point 4 (e) ORDERS THIS SEAT THE HOUSE-NAMES PASS** for its three cultures (every house of the catalogue read again
  for its counterpart, as `prompts/START-HOUSE-NAMES-MEASURE-2.txt` words it, under N-18 point 4 (c), "THE COUNTERPART
  COMES FIRST"), after the gate's measure and the slur pass and before the rest of its order. It reached this seat after
  the Latin-inspired section above was written; that section is pushed as made, and the pass is NOT TAKEN at this seat's
  line: it heads the RESUME PLAN, before the Greek- and the Slavic-inspired.
- N-18 point 6, a third slur, is the Celtic-inspired list's and not this seat's.

## GREEK-INSPIRED (`greek`), READ WHOLE (CULTURES MEASURE 6)

Read by CULTURES MEASURE 6, this lane's successor seat, at the same base, over births it remade by the appendix's steps
1 to 3 (08:18:02 to 08:24:56 UTC by the clock, every exit 0, 392 of 392). The Latin rows of `cm4-culture.mjs` over them
came out equal to the Latin section's to the line (205, 250, 422, 199 and 56), so they are the same births. The profile
(`src/data/cultureProfiles.js:501-542`): "An agora at the centre, civic associations, and houses climbing the hillside."
The naming list (`src/data/namingData.js`, from `:3695`): "Byzantine and ancient Greek influenced - from the ancient polis
to the Eastern Roman Empire". 133 births (banked 67, `gr1r-` 42, `gr1s-` 24). Beside the earlier tools, this seat's
`cm6-extra.mjs` counts what they do not: a renamed house's own lines, more of the naming list, each town's name read back
into its parts, the demand goods, and the age of the given names.

### THE RENAMED FAMILIES (N-11 point 5 (e)), FIRST

`cm4-culture.mjs --culture=greek` and `cm6-extra.mjs --culture=greek`, in the Latin section's columns:

| house, ruled name | towns holding it | towns printing the old word | lines, by word | the lines, judged |
|---|---|---|---|---|
| the house of worship, "Temple" | (the gate's measure) | | | the gate's (b): every twin serves but the churchyard's (16 Greek towns) and the tower's (latent) |
| Burial grounds and charnel house, "Great burial grounds" | 22 | 22 | 186: charnel 138, ossuary 48 | A TWIN BY PHRASE, as the Latin's: "the charnel house" and "the ossuary" to "the tombs"; the Greek dead lay in tombs along the roads outside the walls (the gate's (b)) |
| Alehouse, Ale house, "Wine house" | 10 | 10 | 221: ale 82, brewster 57, alewife 28, the brewer and brewing 49, beer 5 | A TWIN BY PHRASE, as the Latin's |
| Market square, Multiple market squares, "Agora" | 72 | 72 | 485: market square 176, market squares 309 | STANDS: an agora is the polis's market square and its gathering ground, and the line reads true beside it; only the house's printed name moves |
| Bardic college, "College of music" | 35 | 35 | 307: bardic 307 | A TWIN BY PHRASE, as the Latin's |
| Gladiatorial school, "Wrestling school" | 22 | 22 | 545: gladiatorial 241, its face "the lanista" 150 (all 22 towns), gladiator 114, gladiators 40; and its description "Trains fighters for public spectacle. Recruits from prisoners, debtors, and volunteers. Feeds the arena circuit." 5 towns, 10 lines | A TWIN BY PHRASE: "the lanista" to "the trainer"; the gladiator words to "wrestler" and "athletic"; the description to "Trains wrestlers and boxers for the games. Takes citizens' sons and paid professionals alike. Feeds the festival circuit." The polis's wrestling ground trained free men for the games; fighters bought from prisons and debts for a spectacle are Rome's arena |
| Colosseum/arena, "Great arena" | 23 | 23 | 120: colosseum 120 (the house's own stored name, which the door renames); gladiator words 383 lines in the 23 towns (many of them the school's beside it); its one description "Gladiatorial games or monster fights. Massive scale." 10 towns, 20 lines | A TWIN BY PHRASE: the description to "Athletic games, chariot races or monster fights. Massive scale."; the gladiator words as the school's |
| Druid Circle, "Grove Circle" | 0 | 0 | 0 | none in the births; the druid's lines are the gate's (d) (26 towns) |

NO ROW IS STRUCK for the Greek-inspired: each family's lines can be made true by a twin by phrase.

### (1) PARITY AND LEAKS

Parity (`sa-parity.mjs`, `sa-bias-reach.mjs`, as they stand): 9 of 17 profile lines print with no condition (the
eleven's median 10); 4 lines with a twin, the most of the eleven; male, female and surnames 89, 82, 68 (the medians 100,
85, 82: below all three, the surnames near the least, 62); place prefixes, suffixes, titles 30, 30, 27; the office table
6 families, filled cells at thorp, hamlet, village and town 1, 1, 1, 6 (the village the least of the eleven), 7 distinct
title words (the median 8); 3 honorifics of its own, two keyed to a role no face holds ((3)); 5 keywords, one reaching only
a house of magic ((2)).

THE FAMILIES OF LEAK, SET FOR THIS WORLD and why: a thing of another of the six's worlds or of another age, read against
this profile (assemblies, magistrates, councils, citizens' levies, sanctuaries and mysteries, wine and oil). `am-leaks.mjs
--culture=greek --cluster --families=estate,title,name,bread,meat,dairy,wine`, `cm4-culture.mjs` and `cm6-extra.mjs`:

| family, and why | towns | printed lines | the words, by towns | writers |
|---|---|---|---|---|
| the church's words (another age's faith beside a ruled temple) | 132 | 2,525 | the gate's measure (push 1, not taken again) | the gate's table |
| ale, beer, the brewer (the profile's drink and the ruled house are wine) | 88 | 1,441 | ale 86, the brewer 47, the brewery 44, beer 20, the alehouse 6 | the brewery's and the alehouse's lines, as the Latin's |
| mead (a northern drink) | 28 | 56 | | the drink's and the magic's lines |
| the estate's and England's law words (the profile names assemblies, magistrates, councils and citizens' levies) | 67 | 552 | the castellan 35 (233 lines), the manor 17, the alderman 6 (61 lines), castles 6, a noble fief 5 (133 lines), the reeve 5 (68 lines), serfs 3, the duke 2 | as the Latin's; the Lord's steward's description "A royal or ducal appointee governs; the city operates as a noble fief." (`institutionalCatalog.js:1058`) |
| another culture's title | 3 | 35 | "Lord Burgomaster" 3 | `officeTitles.js:24` |
| the bard (the Celtic world's) | 35 | 307 | "bardic" | the Bardic college's name and lines |
| the druid (the Celtic world's) | 26 | 186 | | the gate's (d) |
| Rome's arena (beside a ruled wrestling school and great arena) | 22; 23 | 545; 20 | at the school the lanista 22 towns, gladiator words 22; the arena's description 10 | `institutionalCatalog.js:1646` (the school) and `:1654` (the arena) |
| another culture's personal name | 0 | 0 | | |

Of the estate's words the castellan reads nearest true (the profile's fortified high precinct had its commander); the
rest are of no Greek age.

### (2) COHERENCE, AND THE AGE

Read against the profile's own lines (`cm4-culture.mjs`; pulses by `cm6-extra.mjs`'s count):

| the profile promises | towns outside its sentences | only inside |
|---|---|---|
| patrons; musters and levies; the agora; citizens; associations; magistrates | 94; 89; 75; 74; 66; 61 | 2; 1; 0; 52; 13; 1 |
| towers; assemblies; theaters; harbours; brokers; festivals | 53; 52; 45; 29; 29; 26 | 17; 19; 11; 21; 24; 55 |
| shrines; an academy or philosophy; sanctuaries; olives; cheese; coin exchange | 22; 20; 17; 14; 13; 7 | 44; 0; 40; 0; 1; 34 |
| whitewash; colonnades; stoas; mysteries; oracles; tax-farming; the wrestling ground; pulses | 6; 1; 0; 0; 0; 0; 0; 0 | 33; 27; 41; 29; 29; 36; 0; 0 |

What sits wrong, read as a person of that world would read it: the house of drink pours ale and its keeper is an
alewife; mead is drunk; the wrestling school's master is a lanista who takes prisoners and debtors for a spectacle, and
the great arena's games are gladiators'; a druids' council and a bardic college stand in a town of assemblies; the
estate is a manor run by a reeve, and a city "operates as a noble fief" under "a royal or ducal appointee"; the
mysteries, the oracles, the stoas, the tax-farmers and the wrestling ground print only inside the profile's own
sentences, and no house carries them; pulses print nowhere, and olive oil only as an import (the demand rows, 14 towns).

THE AGE (N-18 point 5 (c); the start file's point 3). The profile is the classical polis: an agora, stoas, assemblies,
citizenship, mystery associations, oracles, citizens' levies. So are N-12's ruled houses (Temple, Agora, Wrestling
school, Wine house, Great arena), the office table (Archon, Epistates, Polemarch, Demarch and Komarch, Sparta's Harmost,
Basileus) and the honorifics (Archon, Strategos, Hierophant). THE LISTS ARE THE CHRISTIAN EMPIRE'S: the surnames are its
great houses (Komnenos, Doukas, Palaiologos, Kantakouzenos, Laskaris) and its historians' place-names (Akropolites,
Attaleiates, Choniates); the titles table is its court and its church (Despotes, Protospatharos, Exarchos,
Hieromonachos); the town names join modern Greek village words (Kato, Ano, Nea; vrysi, limani, chorio, rema, skala) and
saints' prefixes (Agios, Agii, Hagio, Evange: 11 towns) to classical endings, with a Germanic "burg" (2 towns). THE GIVEN
NAMES, by `cm6-extra.mjs` over the 4,077 people of the 133 towns' NPC Quick References: 766 (0.19, in 101 towns) bear a
name of the scriptures, of Christ or of an apostle (Ioannes, Michael, Symeon, Christodoulos, Christos, Maria, Anna and
their like: 30 entries), which no classical polis bore; 735 (0.18, in 100 towns) a name of the classical stories,
authors and gods (Achilles, Aischylos, Penelope, Tyche: 27 entries); 2,576 (0.63) the lists' other names, most of them
the Christian empire's saints' and rulers' (Athanasios, Georgios, Gregorios, Nikephoros, Theophylaktos), some borne in
both ages. The two sets are this seat's reading, recalled and not sourced; the tool holds them by name.

WHERE THEY PULL APART: a citizen of a polis of oracles and mystery associations, whose church's words the gate takes
away, bears a scripture name in one case of five and an imperial saint's or ruler's in most of the rest; a woman bears
an empress's title or a dynasty's name as her given name (Basilissa, Sevaste, Despoina, Komnenissa, Palaiologissa: (4));
a village is named for a saint. N-18 point 5 (c) splits the forms rightly (the polis for the many, the empire's great
houses for the great), and its forms hold whatever the names; but the many's given names are the empire's. THIS SEAT'S
READING, the chair's to rule: the polis, as the profile, N-12's houses and the office table already lean; then the
given-name lists want the polis's own names for the many (Alexandros, Demetrios, Dionysios, Nikon, Philippos and their
like, which the lists already hold, and more of that kind), the empire's houses stay for the great as N-18 rules, the
scripture names leave with the church's words, and the town names' saints and "burg" leave with them. No form of a name
is proposed here and no list is sorted (the name forms' builder's).

THE KEYWORDS (`sa-bias-reach.mjs`): `council` (1.08) reaches the Town council, the Mayor and council AND THE ELDER GROVE
COUNCIL, the druids' house: named wrong, as the Latin's. `market` (1.08) twelve markets and `theater` (1.12) the
theaters: right. `dock` (1.08) the docks (and the airship docking, a house of high magic): right. `academy` (1.06)
reaches ONE house, the Academy of magic: in a polis the academy is philosophy's and rhetoric's, and the catalogue holds
no such house, so the keyword leans a magic school alone; named, the owner's to weigh.

THE ESTATE'S AND THE LAW'S WORDS against a profile in which assemblies, magistrates and councils rule and citizens
muster: the manor, the reeve, the aldermen, the serfs, the noble fief and the "Lord Burgomaster" are another world's
(above); the castellan of a fortified height reads nearer true. Candidates for the Greek key, in plain words a table
knows: "the estate" for the manor; "the steward" for the reeve; "the councillors" for the aldermen; "the bondsmen" for
the serfs; "A governor sent by a king rules; the city pays and obeys." for the noble fief; "the First Archon" for the
burgomaster; and, the owner's to weigh, "the citadel's commander" for the castellan.

THE DEMAND ROWS (`demandProfile.js:27, 41, 55, 69, 83, 99`; `cm6-extra.mjs`): the criminal row ("Stolen silver" 7 towns,
"Undeclared olive oil" 2, "Forged citizenship documents" latent) reads true and is no caricature; so do the religious row
("Fine pottery for libations" 19 towns, "Olive oil for sacred lamps" 2) and the economy's amphorae (12). Three wordings
sit wrong: "Rare earths and pigments" (the magic row, latent) is a later age's chemistry, candidate "Ochre and mineral
pigments"; "Sulfur and brimstone" (latent) names one thing twice, candidate "Sulfur and pitch"; "Bronze armour
components" (the military row, 5 towns) is a modern register, candidate "Bronze armour fittings".

### (3) THE OFFICES AND THE HONORIFICS

THE OFFICE TABLE (`cultureOfficeTitles.js:219-226`): Basileus and Basilissa (the sovereign, at town and city), Harmost
(the appointed governor: Sparta's over a subject city), Komarch and Demarch (the headman), Archon (the council),
Epistates (the assembly's president), Polemarch (the military). ONE TRADITION'S, the classical polis's (Athens's, with
Sparta's harmost), which is the profile's world and not the naming list's; the ladder reads upward true and no title is a
living faith's. It PRINTS NOWHERE in the 133 but "Archon" in one town (`cm4-culture.mjs`). Two gaps, both latent: the
metropolis's sovereign cell is empty where the town's and the city's hold Basileus; the village holds the headman alone.

THE HONORIFICS (`faceHonorifics.js:359-363`): "the mayor" Archon (1 town), "the commander" Strategos, "the high priest"
Hierophant. TWO OF THE THREE KEY A ROLE NO FACE HOLDS: no house of the catalogue gives a face "the commander" or "the high
priest" (its `face:` rows, read by `grep`), so Strategos and Hierophant print in no town, while the watch commander prints
in 49 Greek towns and the garrison commander in 55, styled by the pool's "Captain" (75 towns) or "Commander" (27). The
Latin cells key "the watch commander" and "the garrison commander" for their Prefect (43 towns): keyed so, Strategos
would print. "The high priest" keys no face in any culture (the Latin's Pontifex prints in none either): blind to
culture, named. The words themselves fit the profile and stand. THE ABBOT'S CELLS: with no cell of its own the culture
prints the pool's "Abbot" and "Abbess" before a face's name (17 and 22 towns by this seat's narrower read; the gate's
measure gives 39 towns, 226 lines); with the gate's leaving, the Greek cells take "Head Monk" and "Head Nun" as the
Latin's (M4-4), and "Grove Keeper" for the archdruid by the druid's predicate. The pool's "Lord" styles a lord's face in
25 towns: a word every table knows, glossed by its card's role row; it stands.

THE OFFICE REGISTER stands as the polis's; the labels the eight houses of office would print are the houses' reader's
(below). THE LATENT TITLES (`namingData.js:4007`, `greek.titles`, none prints): the empire's court and church.
"Hieromonachos" (the priest) is a living faith's own title, an Orthodox monk-priest (N-12 point 5 (e)'s first kind),
candidate "Hiereus"; "Despotes" (the lord) is the emperor's next rank and inverts the ladder for a town's lord, candidate
"Kyrios"; "Strategos" (the guard) titles a guard as a general, candidate "Phylax"; "Protokometes" (the guild master) is a
village headman's office, "Krites" (the overseer) a judge's and "Agyrtes" (the fence) a begging priest's: each a wrong
office. "Exarchos", "Protospatharos" and "Koiaistor" are the empire's and stand if the chair reads the culture so.

### (4) THE NAMING LISTS

`cm4-culture.mjs` (its Greek table) and `cm6-extra.mjs` (the kinds it adds): towns that print the entry on the people's
surfaces (a count of lines, not of people; a family name on the men's list and a given name on the surname list are
counted in their flagged place alone). Of the lists' entries, 34 of the 89 men's, 35 of the 82 women's and 11 of the 68
surnames carry one of these defects; the surname entries are the name forms' builder's (N-12 point 6 (f)). No slur (push
1's pass).

| kind (N-12 point 5 (h)) | entries (`namingData.js greek`, list and index), towns |
|---|---|
| a name of God, a god or a holy figure | Christos (male 72) 23, Xristos (male 68) 25, Emmanuel (male 18) 18, Heracles (male 23) 24, Tyche (female 66) 19, Platytera (female 51, an epithet of the Virgin) 22 |
| a name that reads as one famous person | Achilles (male 0) 20, Agamemnon (1) 18, Aischylos (2) 17, Aristoteles (9) 17, Diogenes (16) 13, Sofokles (54) 22, Xenophon (67) 19; Hypatia (female 29 and 77) 35, Penelope (49) 28, Kassandra (34) 19, Elektra (19) 22 |
| a title or an office as a given name or a surname | Kyr (male 31, "Lord") 11; Basilissa (female 7, "Empress") 21, Sevaste (57, "Augusta") 22, Despoina (12 and 74, "Lady") 39; Protostrator (surname 48, a high command) 34 |
| a dynasty's or a city's name as a woman's given name | Komnenissa (female 35) 21, Palaiologissa (47) 22, Laskarina (38) 16, Komnenou (80) 21; Nikomedissa (46) 21, Makedonissa (40) 21 |
| a family's or a dynasty's name on the men's given-name list (in a given name's place) | Argyros (male 8) 17, Laskaris (79) 25, Melissenos (80) 21, Phokas (82) 19, Tornikes (85) 25, Vranas (86) 24, Sarantenos (84) 15, Apokaukos (88) 15, Zournaras (87) 24 |
| a ruler's number on a given name | Alexios II (male 70) 25, Andronikos I (71) 23, Georgios II (75) 21 |
| another world's name | Raoul (male 83, a Norman name; as surname 49 it is the empire's own family of that name) 37 anywhere; Kalojan (surname 22, a Bulgarian ruler's given name) 44; Loudovika (female 39) 17; Manuela (41) 20 |
| a man's name or a saint's epithet made a woman's by -issa (that world's -issa made a dignity's or a wife's title) | Chrysostomissa (female 11) 20, Panteleimonissa (48) 21, Symeonissa (59) 19, Podromissa (52) 17 |
| a nation's name as an English reader reads it; a word that is no woman's name | Eire (female 15) 14; Eirenaion (75, a neuter) 24 |
| a modern name, a pet form or a modern family name | Maroula (female 43, a pet form of Maria) 17, Christodoulaki (9, a modern family name's form) 25, Dimitra (13) 22, Drosida (14) 16 |
| the same entry twice (the draw weighs it double) | Alexandros (male 3 and 69) 28, Demetrios (15 and 73) 35, Despoina (female 12 and 74), Hypatia (29 and 77) |
| two spellings of one name, or a misspelling | Michail (male 38) 19 beside Michael; Constantinos (14) 17 beside Konstantinos; Thodoros (59) 16; Theofanis (61) 23; Vasileios (66) 22 beside Basileios; Filippos (20) 25 beside Philippos; Simeon (52) 24 beside Symeon; Irene (female 31) 25 and Irini (78) 20 beside Eirene; Eleni (20) 28 beside Helene; Ekaterini (18) 21; Evdokia (26) 20; Poulcheria (53) 22; surnames Comnenus (11) 49, Vryennios (61) 18, Tornikios (57) 21, Palaiolagos (42, Palaiologos misspelt) 36, Zonoras (66, Zonaras misspelt) 16 |
| a given name on the surname list, or a woman's form there (in a surname's place) | Alexios (surname 1) 50, Niketas (40) 38, Zoe (65) 18, Skleraina (51, a woman's form) 30 |
| a town's name no one language makes; a suffix of another world; the church's word | the Germanic "burg" (suffix 6) in 2 towns (Aristoburg, Megalburg); a saint's or the gospel's prefix (Agios 3, Agii 4, Hagio 20, Evange 17) in 11 towns; modern Greek village words (Kato, Ano, Palaio, Nea; vrysi, limani, chori, chorio, rema, skala, kastro) beside the classical "polis" (10 towns); "Athena" (prefix 13), a goddess, in 7 |

### (5) THE FOOD AND THE DRINK

The profile: "Grain, pulses, olives or other oil crops, wine, vegetables, cheese, and fish vary with terrain and trade."
(`cultureProfiles.js:518`) prints in NO town: the food card never admits it; "Market supply and imported grain become
politically charged as population grows." prints in 13. (`cm4-culture.mjs`, `cm6-extra.mjs`): bread 92 towns, fish 81,
wine 81, the porridge and the pottage 31 (the polis's barley porridge: true), vegetables 20, olives 14 (26 lines, every
one an import row of the demand table), cheese 14, goats 7; PULSES 0. What sits wrong: ale 88 towns (1,441 lines) and
mead 28 (56), where the profile and the ruled "Wine house" pour wine; the meat line "Beef, pork, mutton"
(`institutionServices.js:599`, 44 towns), where this world ate mutton, goat and pork and beef mostly from the sacrifice,
candidate for the Greek key "Mutton, goat, pork"; the dairy's "milk, butter, and cheese" (`institutionDescVariants.js:123`,
`institutionalCatalog.js:196`; 7 towns, 24 lines), where this world cooked with oil and named butter a foreigners' food
(RECALLED: Pliny the Elder, Natural History, book 28), candidate "milk and cheese". The staple's mix is not taken again.

### (6) WHAT IS SHARED

BLIND TO CULTURE, one mechanism keyed by culture cures the line everywhere: the church's writers (the gate and U1c); the
alehouse's and the brewery's ale (U6 and the house of drink's lines); the estate's and the law's words, the Lord's
steward's fief line and the burgomaster (U3); the bards' and the druid's words (the names' lines; the gate's second
predicate); the gladiatorial school's and the arena's lines (the names' lines, keyed for the two cultures that rename the
houses, the Greek- and the Slavic-inspired); the meat line and the dairy's butter (U6); the honorific keyed to "the high
priest", which no face holds in any culture. THE CULTURE'S OWN DATA: the naming lists and the town halves
(`namingData.js`); the titles table; the "the commander" cell and the abbot's cells (`faceHonorifics.js`); the keywords
`council` and `academy` (`cultureProfiles.js:540`); three demand goods; the foodways' olive oil, pulses and cheese,
which no house or good carries; the sovereign's empty metropolis cell.

### (7) THE PICTURES (N-12 point 5 (i))

Worth the owner's look, old beside new: a Greek city today prints a gladiatorial school with its lanista beside an arena
of gladiatorial games, an alehouse with an alewife, a bardic college and a druids' council; new, a temple, an agora, a
wrestling school, a great arena, a wine house and a college of music. The two births that would show him the most:
`gr1r-metropolis-coastal` (four renamed houses, the wrestling school and the great arena among them) and
`gr1r-village-coastal` (an ale house that would print "Wine house", with its alewife and its ale). The resume plan's pick
`gr1r-city-plains` holds three (the agora, the great burial grounds, the college of music): the metropolis shows more.
This seat takes none.

### (8) THE PROPOSAL: THE GREEK ROWS (M4-11 and on)

Each as the Latin rows: red first, a plant that reds it, nothing stored moved, old towns read and never rewritten, every
changed visible line old beside new for the owner's veto.

11. **M4-11, THE GREEK ROWS' LINES** (the NAMES seat, its CN-5 and CN-7 to CN-9, after M4-1; as M4-5): Temple; Great
    burial grounds with the charnel lines' twins (22 towns; `institutionalCatalog.js:952`); Wine house with the ale lines'
    twins (10; `:364, 365`); Agora (72, its lines stand); College of music with "bardic" twinned (35; `:1608`); Wrestling
    school with its face, its gladiator words and its description twinned (22; `:1646`); Great arena with its description
    (10; `:1656`) and the gladiator words (23) twinned; Grove Circle. The candidates are in the renamed families' table.
    The door's guarantee binds each new form: EVERY FORM THE DOOR PRINTS FOR A HOUSE STANDS WHERE A WITHHELD HOUSE'S
    FORMS ARE LISTED.
12. **M4-12, THE GREEK HONORIFIC CELLS** (the cultures' builder, after U1b, which writes the file; with M4-4): Strategos
    keyed to "the watch commander" and "the garrison commander", as the Latin's Prefect is (`faceHonorifics.js:361`; 49
    and 55 towns print those faces today); the abbot's and the abbess's cells as M4-4 (39 towns); the archdruid by the
    druid's predicate. NAMED, BLIND TO CULTURE: "the high priest" keys no face in any culture (`:362`, and the Latin's);
    whether a face takes that role is the catalogue's question.
13. **M4-13, THE GREEK ESTATE'S WORDS** (the South Asian U3 keyed by culture; C-3; with M4-6): the castellan, the manor,
    the reeve, the aldermen, the serfs, the Lord's steward's fief line (`institutionalCatalog.js:1058`, with its variants
    `institutionDescVariants.js:1064` and `institutionDescColour.js:384`) and the burgomaster (`officeTitles.js:24`) for
    the Greek key, 67 towns, with the candidates of (2).
14. **M4-14, THE GREEK NAMING LISTS** (the cultures' builder for the given names and the town halves; the name forms'
    builder for the surname list, N-12 point 6 (f)): the 34 men's and 35 women's entries of (4) (`namingData.js:3762,
    3853`), the town parts "burg" and the saints' prefixes (`:3730` and the prefixes above it), the 11 surname entries
    (`:3937`). THE AGE OF THE GIVEN NAMES IS THE CHAIR'S TO RULE FIRST ((2)). New births' stored names move: signed by the
    chair, shown to the owner; old towns are read, never renamed.
15. **M4-15, THE GREEK KEYWORDS** (the cultures' builder, after the South Asian U5; C-6; with M4-8): `council` read
    against the polis's councils and not the druids'; `academy`, which reaches the Academy of magic alone, the owner's to
    weigh (`cultureProfiles.js:540`). A roster of new births that moves is named red and signed.
16. **M4-16, THE GREEK DEMAND GOODS AND TITLES** (the cultures' builder): "Rare earths and pigments" and "Sulfur and
    brimstone" (`demandProfile.js:83`), "Bronze armour components" (`:55`); the titles table's "Hieromonachos",
    "Despotes", "Strategos", "Protokometes", "Krites" and "Agyrtes" (`namingData.js:4007`, latent). A new birth's stored
    import label moves with its row, signed.
17. **M4-17, THE GREEK FOOD WORDS** (the staple's U6 and the South Asian U6; C-7 (b); with M4-10): the foodways' olive
    oil, pulses and cheese admitted by the food card (`cultureProfiles.js:518`); ale and mead as M4-10; the meat line
    (`institutionServices.js:599`, 44 towns) and the dairy's butter (`institutionDescVariants.js:123`, 7 towns) keyed for
    the Greek-inspired.

### FOR THE HOUSES' READER (HOUSE NAMES MEASURE 5), ONE LINE EACH

- "Mayor and council", "Town hall" and "City hall" print a mayor and a hall in a polis of archons and a council house.

### THE CHAIR'S RULINGS AND THE LINES MET HERE, JUDGED (COMMON point 13)

- **N-18 point 5 (c), the polis for the many and the empire's great houses for the great: RIGHT in its forms.** It does
  not reach the given names, which are the empire's ((2)): the age of the given names is the chair's to rule.
- **N-19 point 6 (b), "clergy" stands in every culture: RIGHT here.** The polis's priests held civic offices, and the plain
  word reads as "the priests" at a table.
- **N-12 point 4's "Wrestling school" and "Great arena": RIGHT as names; each is built with its lines** (M4-11), since
  every town that holds the school prints its lanista and every town that holds the arena prints gladiators.
- **The Latin section's (b), "the Greek list's own priest is a monk-priest ('Hieromonachos')", does not carry its
  weight.** That title is the latent titles table's and the church's ((3)); the profile's polis kept no monks. The head
  monk and the head nun still serve beside a house that prints "Monastic house", as that section says; the monastery's
  family in the worlds that kept no monks is CULTURES MEASURE 5's (N-19 point 11 (c)).
- **The head table's row "THE HOUSE-NAMES PASS"** is answered: N-19 point 11 gives that pass for these three cultures to
  HOUSE NAMES MEASURE 5, and this seat tables no house's name.

## SLAVIC-INSPIRED (`slavic`), READ WHOLE (CULTURES MEASURE 6)

The profile (`src/data/cultureProfiles.js:273-315`): "Timber compounds and common land, between river and forest." The
naming list (`src/data/namingData.js`, from `:1899`): "Eastern European/Russian influenced". 130 births (banked 64,
`sl1r-` 42, `sl1s-` 24), of the same render. The gate's (e) is taken (push 1): this world keeps the church's words, and
its profile denies nothing of the church.

### THE RENAMED FAMILIES (N-11 point 5 (e)), FIRST

`cm4-culture.mjs --culture=slavic` and `cm6-extra.mjs --culture=slavic`:

| house, ruled name | towns holding it | towns printing the old word | lines, by word | the lines, judged |
|---|---|---|---|---|
| Gladiatorial school, "School of arms" | 14 | 14 | 332: gladiatorial 142, its face "the lanista" 92 (all 14 towns), gladiator 72, gladiators 26; its description 3 towns, 6 lines | A TWIN BY PHRASE: "the lanista" to "the master of arms"; the gladiator words to "fighter" and "arena"; the description to "Trains fighters for the arena and for hire. Recruits from debtors, the landless, and volunteers. Feeds the arena circuit." A school of arms trains fighting men; the lanista and his gladiators are Rome's |
| Colosseum/arena, "Great arena" | 14 | 14 | 80: colosseum 80 (the house's own stored name, which the door renames); gladiator words 229 lines in the 14 towns; its description "Gladiatorial games or monster fights." 2 towns, 4 lines | A TWIN BY PHRASE: the description to "Fist fights, champions' bouts or monster fights. Massive scale." (this world's own fist fights and champions' single combats, RECALLED); the gladiator words as the school's |
| Druid Circle, "Grove Circle" | 1 | 1 | 25: archdruid 9, druid 8, druidic 6, druids 2 | the gate's (d): the leaf's druid twins serve, by the druid's predicate (N-19 point 6 (a)); in this world, which keeps the church's words, the druid's lines leave by that predicate alone |

NO ROW IS STRUCK for the Slavic-inspired.

### (1) PARITY AND LEAKS

Parity (`sa-parity.mjs`, `sa-bias-reach.mjs`): 11 of 17 profile lines print with no condition (the median 10); 1 line
with a twin; male, female and surnames 110, 89, 91 (the medians 100, 85, 82: above all three); place prefixes, suffixes,
titles 30, 30, 27, though the suffixes hold eight endings twice ((4)); the office table 7 families, filled cells at
thorp, hamlet, village and town 3, 3, 4, 7, and 10 distinct title words, among the fullest of the eleven; 8 honorifics
of its own (the median 5); 5 keywords, one reaching no house ((2)).

THE FAMILIES OF LEAK, SET FOR THIS WORLD and why, read against this profile (princely and appointed officers, assemblies
and elders, tribute and estate obligations, timber, river trade, rye and cabbage, temples or churches, palisades,
retinues). Unlike the Greek's, the estate's words and the ale are this world's own and are no leak here (below).

| family, and why | towns | printed lines | the words, by towns | writers |
|---|---|---|---|---|
| the druid (the Celtic world's) | 28 | 209 | | the gate's (d) |
| Rome's arena (beside a ruled school of arms and great arena) | 14 | 332; 4 | at the school the lanista 14, gladiator words 14; the arena's description 2 | `institutionalCatalog.js:1646` and `:1654` |
| the German town law's words (a later age's, which came to Slavic towns with the town charters) | 4; 3 | 38; 29 | the alderman 4; "Lord Burgomaster" 3 | as the Latin's; `officeTitles.js:24` |
| another age's names: the modern names and pet forms, and the surnames of a dynasty, a head of state and a marshal | 79; 26, 24, 23 | | (4) | `namingData.js` |
| the Latin church's alone (indulgences, dispensations) | 11 | 25 | | the gate's (e): named, no defect (the names hold Catholic Slavs) |
| another culture's personal name | 0 | 0 | | |

NO LEAK HERE, read against the profile: the manor (24 towns), the reeve (5, 146 lines), the castellan (25, 139 lines),
the serfs (3) and the duke (2): the profile's "tribute, estate, and court obligations" under "princely or appointed
officers" are a prince's estate, its steward, its fortress commander and its bound peasants (the office table's own Tiun
is the reeve); ale and beer (79 towns), since the Slavs brewed beer beside their mead and kvass; wine and the vintner
(59), grown in the southern lands of this blended world and imported in the north.

### (2) COHERENCE, AND THE AGE

Read against the profile's own lines (`cm4-culture.mjs`):

| the profile promises | towns outside its sentences | only inside |
|---|---|---|
| timber; compounds; wells; elders; fairs; springs | 130; 130; 130; 94; 92; 86 | 0; 0; 0; 16; 0; 27 |
| furs; greens; bathhouses; painted fronts; assemblies; pickling and fermenting | 55; 46; 41; 36; 34; 30 | 3; 18; 0; 48; 24; 100 |
| cabbages; wax; princes; palisades; mushrooms; tribute | 29; 24; 23; 18; 16; 14 | 0; 7; 21; 0; 0; 23 |
| ancestors; ditches; kitchen gardens; riverbanks and river stairs; retinues; rye; millet | 5; 3; 2; 1; 0; 0; 0 | 33; 0; 30; 31; 31; 0; 0 |

What sits wrong, read as a person of that world would read it: a school of arms whose master is a lanista, and an
arena of gladiators (14 towns); a druids' council and druidic consultation (28 towns) beside the springs and the
ancestor rites; the retinue only inside the profile's sentences; rye and millet, the profile's grains, nowhere, nor
kvass; town names that end in a Germanic "burg" more often than in "grad" or "gorod"; people who bear the names of a
twentieth-century city and the surnames of a dynasty, a head of state and a marshal.

THE AGE. The profile is the early medieval East Slavs': timber compounds on a riverbank, communal assemblies with
elders and princely officers, tribute, wax and furs, palisades, a lord's retinue, temples or churches beside ancestor
rites. So are the office table (Knyaz, Tiun, Namestnik, Posadnik, Starosta, Gost, Voivode: early Rus') and the
honorifics (Starosta, Boyar, Voivode). Two office words are a later age's: "Golova" (the city's head of the eighteenth
and the nineteenth centuries' town charters) and "Tsar" (Muscovy's from the sixteenth century; the Bulgarian rulers'
from the tenth, so it reads true for the southern part of this world). THE LISTS ARE ALL SLAVDOM OVER A THOUSAND YEARS:
the East, the South and the West Slavs' given names together (Ivan, Mykola, Zoran, Wojciech, Vaclav). By `cm6-extra.mjs`
over the 3,498 people of the 130 towns' NPC Quick References: 620 (0.18, in 96 towns) bear an old Slavic name of two
parts or an early prince's (Yaroslav, Sviatoslav, Vsevolod, Gleb, Olga, Ludmila: 35 entries); 362 (0.10, in 79 towns) a
modern name or a pet form (Svetlana, a name made for a poem of the early nineteenth century; Zhanna, Viktoriya, Denis,
Vadim, Ruslan; Tanya, Zina: 20 entries); 2,516 (0.72) the lists' other names, most of them the church calendar's (Ivan,
Mikhail, Nikolai, Fedor). The surnames are the modern hereditary surnames of two nations (the Russian -ov, -ev and -in;
the Serbian and the Croatian -ić), among them a dynasty (Romanov), a modern head of state (Medvedev) and a marshal
(Zhukov). The town names end in "burg" (9 towns), the empire's "pol" (8), an English "nick" (8) and a father's "vich" (6)
more often than in "grad" and "gorod" (7). The titles table is modern Russian ((3)). The two sets are this seat's
reading, recalled and not sourced; the tool holds them by name.

WHERE THEY PULL APART: a prince's town of the river trade whose people bear the names of a twentieth-century city, and
whose names are a German or an imperial suburb's. THIS SEAT'S READING, the chair's to rule: early Rus', as the profile,
the office table, the honorifics and N-18 point 3 (b) ("the Rus' commoner") already read it; then the church calendar's
names stand (the profile's "temples or churches"), the old Slavic names stand, and the modern names and pet forms, the
three famous surnames, "Golova", "burg", "nick", "vich" and "pol" leave, and the modern titles take the old words.
Whether the South and the West Slavs' names stay beside the East's, one Slavic-inspired world of three branches, is the
owner's to weigh (the gate's (e) reads them as Catholic and Orthodox Slavs alike). No form of a name is proposed and no
list is sorted.

THE KEYWORDS (`sa-bias-reach.mjs`): `timber` (1.1) REACHES NO HOUSE of the 282 names: dead; the catalogue's woodworking
houses carry no such word, and whether the keyword should read them is the owner's to weigh. `bath` (1.14) the Public
bathhouse, `river` (1.08) the River ferry, the River boatyard and the Barge and river transport company, `granary` (1.08)
the Town granary and the State granary complex, `communal` (1.08) the Communal root cellar: each leans to the house it
names, right.

THE ESTATE'S AND THE LAW'S WORDS against a profile of "tribute, estate, and court obligations" under "princely or
appointed officers": the manor, the reeve, the castellan, the serfs and the duke read true (above). The aldermen (4) and
the "Lord Burgomaster" (3) are the German town law's, which came with the town charters of a later age: named, the
owner's to weigh beside the age.

THE DEMAND ROWS (`demandProfile.js:24, 38, 52, 66, 80, 96`; `cm6-extra.mjs`): the criminal row ("Forged documents" 46
towns, "Stolen furs and amber" 5, "Undeclared silver" latent) reads true and is no caricature; "Beeswax candles" (28),
"Silver ornaments and coins" (14), "Amber and beeswax" (13) and "Horses from the steppe" (2) read true. One wording sits
wrong: "Folklore herbs and mushrooms" (the magic row, 2 towns), whose "folklore" is a word of the nineteenth century;
candidate "Wise-women's herbs and mushrooms".

### (3) THE OFFICES AND THE HONORIFICS

THE OFFICE TABLE (`cultureOfficeTitles.js:176-184`): Knyaz and Knyaginya (the sovereign at a town), Grand Knyaz and
Grand Knyaginya (a city), Tsar and Tsaritsa (a metropolis); Tiun (the appointed, thorp to village) and Namestnik (town
and above); Starosta (the headman, thorp to village) and Posadnik (town and above); Golova (the council); Starosta (the
elders, at every size); Gost (the first of the merchants); Voivode (the military, village and above). ONE TRADITION'S,
early Rus' (Kiev's and Novgorod's), but for "Golova" and "Tsar" ((2)); the ladder reads upward true and no title is a
living faith's. It PRINTS NOWHERE in the 130 (`cm4-culture.mjs`). "Golova" is named, the owner's to weigh.

THE HONORIFICS (`faceHonorifics.js:313-322`): Starosta for the eldest, the village elder and the headman (4 towns, 5
lines); Boyar and Boyarina for the lord (16 and 13 towns); Voivode for the war-leader, the commander, the garrison
commander and the governor (41 towns, 94 lines). They fit the profile and print: they stand. "The commander" keys no
face, as the Greek's; the garrison commander carries the Voivode here. The abbot's cells: this world keeps the church's
words, and the pool's "Abbot" and "Abbess" read true where its monasteries stand.

THE OFFICE REGISTER stands as early Rus'; the eight houses' labels are the houses' reader's (below). THE LATENT TITLES
(`namingData.js:2262`, `slavic.titles`; none prints but "Master", an English word that other writers print): modern
Russian words for a world of princes ("Sledovatel", an investigator; "Upravlyayushchiy", a manager; "Kapitan";
"Kontrabandist"; "Pisatel", a writer, for a clerk); wrong offices ("Patriarch" for a priest, a living faith's highest
title and an inverted rank; "Boyar" for a mayor, a noble's rank; "Voivode" for a guard and "Voevoda", a second spelling,
for a council, a war-leader's title each time); "Nachalnik_Porta", printed with an underscore; "Master" and
"Gildsmaster" in English; "Paladin", another world's. Candidates when it prints: "Svyashchennik" for the priest,
"Posadnik" for the mayor, "Strazhnik" for the guard, "Veche" for the council, "Dyak" for the clerk (RECALLED).

### (4) THE NAMING LISTS

`cm4-culture.mjs` (its Slavic table) and `cm6-extra.mjs` (the kinds it adds), towns as for the Greek. Of the lists'
entries, 18 of the 110 men's, 25 of the 89 women's and 6 of the 91 surnames carry one of these defects; the surname
entries are the name forms' builder's. No slur (push 1's pass).

| kind (N-12 point 5 (h)) | entries (`namingData.js slavic`, list and index), towns |
|---|---|
| a modern name in a list of one age, or a pet form | Svetlana (female 5) 17, Natasha (3) 14, Zhanna (47) 16, Snežana (85) 13, Vesna (69) 13, Larisa (26) 15, Inna (21) 10, Angela (15) 15, Viktoriya (44) 18, Liliya (28) 14; Denis (male 26) 17, Artem (19) 12, Vadim (58) 18, Ruslan (50) 12; the pet forms Tanya (female 40) 19, Sonya (39) 21, Olia (35) 15, Zina (48) 23, Luba (29) 15, Lesya (27) 11 |
| a famous person's or a dynasty's name | Medvedev (surname 39) 26, Romanov (45) 24, Zhukov (59) 23 |
| a god's name | Zorya (female 49, the dawn's goddesses) 15 |
| a people's name | Horvat (surname 65, "a Croat") 20 |
| another world's name | Timur (male 56) 11, Guido (105) 15, Ezechiel (103) 12, Wenceslas (88) 16, Xeno (89) 19, Lukas (42) 12 |
| a name on the wrong sex's list | Jordanka (male 76) 12; Zhukova (surname 58) 23 |
| two spellings of one name | Bohdan (male 21) 16 beside Bogdan; Dmytro (27) 17 beside Dimitri; Jevgeni (37) 6 beside Evgeny; Christo (69) 15 beside Hristo; Wenceslas beside Vaclav; Vasyl (60) 10 beside Vasili; Mykola (45) 14 beside Nikolai; Josip (38) 14 beside Iosif; Darya (female 18) 20 beside Daria; Nataša (63) 12 beside Natasha; Jelena (77) 14 and Olena (34) 16 beside Yelena; Lyudmyla (30) 20 beside Ludmila; Kateryna (24) 17 beside Ekaterina; Vira (45) 14 beside Vera; Gordanka (75) 14 beside Gordana; surname Kovalyov (32) 27 beside Kovalev |
| a town's name no one language makes; a suffix of another world | the suffix list holds eight endings twice (burg, ichi, ka, ki, ko, nick, no, tsy: 22 endings in 30 entries); the Germanic "burg" (suffixes 8 and 20) in 9 towns (Dobroburg, Celoburg, Vysokoburg, Polaburg); the English "nick" (15 and 27) in 8; a father's "vich" (7) in 6; the empire's "pol" (4) in 8; the English "Raven" (prefix 25) in 3; beside "grad" and "gorod" in 7 |

### (5) THE FOOD AND THE DRINK

The profile: "Rye, millet, cabbage, mushrooms, river fish, dairy, and preserved forest foods form the staple pattern."
(`cultureProfiles.js:290`, which needs a river) prints in NO town; "Fermentation, pickling, and drying stretch the
harvest through winter." prints in 110. (`cm4-culture.mjs`): bread 89 towns, fish 75, dairy 72 (milk 36, butter 5,
cheese 4), cabbage 29, the porridge and the pottage 26 (this world's kasha: true), mushrooms 16, mead 16 (true), barley
4, oats 1; RYE 0, MILLET 0, KVASS 0. Ale and beer (79), "Beef, pork, mutton" (37) and the butter read true here; wine
and the vintner (59) read true for the southern lands and as an import in the north. What sits wrong is what never
prints: the profile's two grains and its everyday drink. The staple's mix is not taken again: the profile's rye and
millet print in none of the 130 towns.

### (6) WHAT IS SHARED

BLIND TO CULTURE, one mechanism keyed by culture cures the line everywhere: the gladiatorial school's and the arena's
lines (the names' lines, keyed as the Greek's); the druid's words (the gate's second predicate); the German town law's
words (U3); the house of drink's lines, which pour no kvass (U6); the food card's frame, which admits the profile's
staple sentence in no Slavic town and no Greek town (U6); the honorific key "the commander", which no face holds. THE
CULTURE'S OWN DATA: the naming lists and their doubled and foreign town endings (`namingData.js`); the titles table;
"Golova" (`cultureOfficeTitles.js:180`); the keyword `timber` (`cultureProfiles.js:312`); "Folklore herbs and mushrooms"
(`demandProfile.js:80`); the foodways' rye, millet and kvass.

### (7) THE PICTURES (N-12 point 5 (i))

Worth the owner's look, less than the Greek: this world keeps its church's words and its houses of worship and renames
three houses only. The two births that would show him the most: `r2r-metropolis-37` (the school of arms and the great
arena, beside the public bathhouse its profile leans to) and `sl1r-village-desert` (the one Druid Circle of the 130, to
print "Grove Circle", its face styled "Archdruid"). The resume plan's `r2r-village-11` holds no renamed house. This seat
takes none.

### (8) THE PROPOSAL: THE SLAVIC ROWS (M4-18 and on)

18. **M4-18, THE SLAVIC ROWS' LINES** (the NAMES seat, after M4-1; as M4-11): School of arms with its face, its gladiator
    words and its description twinned (14 towns; `institutionalCatalog.js:1646`); Great arena with its description (2;
    `:1656`) and the gladiator words (14) twinned; Grove Circle (1), its druid's lines by the druid's predicate. The
    candidates are in the renamed families' table. The door's guarantee binds each new form: EVERY FORM THE DOOR PRINTS
    FOR A HOUSE STANDS WHERE A WITHHELD HOUSE'S FORMS ARE LISTED.
19. **M4-19, THE SLAVIC NAMING LISTS** (the cultures' builder for the given names and the town halves; the name forms'
    builder for the surname list): the 18 men's and 25 women's entries of (4) (`namingData.js:1966, 2078`), the doubled
    and foreign suffixes and "Raven" (`:1902, 1934`), the 6 surname entries (`:2169`). THE AGE OF THE GIVEN NAMES IS THE
    CHAIR'S TO RULE FIRST ((2)). New births' stored names move: signed by the chair, shown to the owner; old towns are
    read, never renamed.
20. **M4-20, THE SLAVIC KEYWORD, OFFICE AND TITLES** (the cultures' builder): `timber`, which reaches no house
    (`cultureProfiles.js:312`), read against the woodworking houses or retired, the owner's to weigh; "Golova"
    (`cultureOfficeTitles.js:180`), the owner's to weigh; the titles table's wrong offices, modern words and underscore
    (`namingData.js:2262`, latent); "Folklore herbs and mushrooms" (`demandProfile.js:80`). A roster or a stored import
    label that moves is named red and signed.
21. **M4-21, THE SLAVIC FOOD WORDS** (the staple's U6 and the South Asian U6; C-7 (b); with M4-10 and M4-17): the
    foodways' rye, millet, cabbage and mushrooms admitted by the food card (`cultureProfiles.js:290`); kvass and mead in
    the house of drink's lines for the Slavic key.

### FOR THE HOUSES' READER (HOUSE NAMES MEASURE 5), ONE LINE EACH

- "Mayor and council" prints a mayor in a world of the posadnik and the town's assembly.

### THE CHAIR'S RULINGS AND THE LINES MET HERE, JUDGED (COMMON point 13)

- **N-12 point 4's "School of arms" and "Great arena" for the Slavic-inspired: RIGHT as names; each is built with its
  lines** (M4-18): every town that holds them prints the lanista and the gladiators.
- **The Slavic-inspired keeps today's labels for its houses of worship (N-12 point 4): RIGHT**, beside a profile of
  "temples or churches"; the gate's (e) found nothing it denies.
- **N-19 point 6 (a), the druid's words held for the Celtic-inspired alone: RIGHT, and it matters most here.** This world
  keeps the church's words, so without the second predicate its one Grove Circle would keep a face styled "Archdruid",
  and 28 towns a council of senior druids.
- **The Latin section's (6) counts the estate's and the law's words among the blind writers' leaks.** For the
  Slavic-inspired the manor, the reeve, the castellan and the serfs are the profile's own "estate and court
  obligations": a unit keyed by culture (U3, M4-6, M4-13) leaves them standing here, and only the aldermen and the
  burgomaster are the owner's to weigh.

## APPENDIX: THE TOOLS AND HOW THEY RAN

From the repository root, after `npm ci` (exit 0), scratch outside the repository (`<s>`), a read-only worktree of the
South Asian tip at `<wt>` (`git worktree add --detach <wt> 911bc459f6dc20cf0f9a75a54dc52d10322fdcd4`, its `src` made
read-only, the repository's `node_modules` linked beside it):
1. `node docs/chair/2026-12-11/eighteenth/south-asian-measure/tools/sa-corpus-scan.mjs <s>/r2-scan.json` (two minutes):
   720 births; latin 63, greek 67, slavic 64.
2. `node docs/chair/2026-12-13/nineteenth/cultures-measure-4/tools/cm4-plan.mjs <s>/r2-scan.json <s>/render-plan.json`:
   392 rows.
3. `node docs/chair/2026-12-11/eighteenth/south-asian-build/tools/sab-render.mjs <s>/render-plan.json <s>/render-tip 4`
   (seven minutes): 392 of 392.
4. `node docs/chair/2026-12-13/nineteenth/cultures-measure-4/tools/cm4-gate.mjs <s>/render-tip <s>/render-plan.json <wt>
   --culture=<key> --json=<s>/gate-<key>.json` for each of the three (about ninety seconds each), then `cm4-gate-join.mjs
   <s>/gate-latin.json <s>/gate-greek.json <s>/gate-slavic.json --floor=3` (`GATE-TABLE.md`).
5. `node docs/chair/2026-12-13/nineteenth/cultures-measure-4/tools/cm4-alias.mjs <wt>` (under a minute).
6. Each culture, over `<s>/render-tip` (seconds each, no birth): `node
   docs/chair/2026-12-13/nineteenth/cultures-measure-4/tools/cm4-culture.mjs <s>/render-tip --culture=<key>`; `node
   docs/chair/2026-12-13/nineteenth/asian-measure/tools/am-leaks.mjs <s>/render-tip --culture=<key> --cluster
   --families=estate,title,name,bread,meat,dairy,wine --lines=8`; and with no argument
   `docs/chair/2026-12-11/eighteenth/south-asian-measure/tools/sa-parity.mjs` and `sa-bias-reach.mjs`.

### THE APPENDIX CONTINUED (CULTURES MEASURE 6)

7. Steps 1 to 3 remade at this base (08:18:02 to 08:24:56 UTC by the clock, every exit 0, 392 of 392: latin 129, greek
   133, slavic 130), then `cm4-culture.mjs <s>/render-tip --culture=latin` as the check that they are the same births:
   its renamed rows equal the Latin section's to the line.
8. Each culture, over `<s>/render-tip` (seconds, no birth): `node
   docs/chair/2026-12-13/nineteenth/cultures-measure-4/tools/cm6-extra.mjs <s>/render-tip --culture=<greek|slavic>`: a
   renamed house's own lines, the naming list's further kinds, each town's name read back into its parts, the demand
   goods, and the age of the given names (its two sets are this seat's reading, held by name in the tool).
