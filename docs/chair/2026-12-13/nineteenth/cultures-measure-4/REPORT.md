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
| LATIN (1) to (8) | not yet read (STATE, RESUME PLAN) |
| GREEK (1) to (8) | not yet read |
| SLAVIC (1) to (8) | not yet read |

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
