# M1 · CULTURE LEAKS: measure and proposal

The HEADLINES seat, for the chair. **MEASURE AND PROPOSE ONLY: nothing built, no src file changed.** Written 2026-12-05,
06:40 UTC (`date -u`). Tree: `lane/headlines-2026-12-04` (src equal to the line's tip 9d8a1b64ac). The M2 harness is pushed:
**harness pushed 1e17fafe2e**.

## What I ran

- **Births:** **550**, that is **50 per culture** for each of the product's 11 cultures (not 100: each town is rendered
  whole twice, about 12 s a town). They are born at the defaults with the culture dial set (`DEFAULT_CONFIG`, random size,
  the store's random sliders) as the product births them: the pipeline, the locked-roster carry, the latent pantheon, and
  the public prose. Seeds are `m1-<culture>-<i>`. Every town's resolved culture equals its dial (550 of 550).
- **Surfaces, each rendered as printed:**
  - **the owner's page:** the real `OutputContainer`, every tab, sub-tab and disclosure walked (point 127's
    `pageCensusWalk.shared.mjs :: walkDossier`), with the voices' quotes;
  - **the players' page:** the real `PartyLinkView` over the served party-link dossier, walked the same way;
  - **the PDF:** the state-prose chapters as `StateProse.jsx` lays them (point 127's `printLinesOf`). The PDF's other
    chapters print the same record fields as the owner's page. Their view model was not judged line by line, because it
    also holds keys that never print.
- **Each hit is filed by WHERE IT IS WRITTEN:**
  - **stored:** the words (with at least 12 characters of their context) stand in a string of the stored town, which is
    written at birth;
  - **print:** they do not, so the line is composed at print.
  - The source is named as the stored path, or as the tab / chapter.
- The harness, the word lists and the judge are in `tools/` (README).

## The classes and their words

- **(1) Worship and church:**
  - point 127's frozen words (`tests/helpers/cultureTrueWords.js :: FROZEN_WORD_RE`), plus church, parish, chapel,
    cathedral, pulpit, crusade, sacrament, confession, saint, baptism, communion, catechism;
  - judged in **every** culture, on the owner's law "setting agnostic" (point 127);
  - "druid" outside the Celtic culture is a separate row (judgement: it is also a fantasy-genre word);
  - the civic words in 127's list (reeve, alderman, Lord Mayor) are moved to (4).
- **(2) Food, crops and animals:**
  - in a Mesoamerican town, the Old-World domesticates and drinks: wheat, barley, rye, oats, cattle, oxen, sheep, wool,
    goats, pigs/pork, horses, mules, chickens, ale, beer, mead, wine, grapes, olives, cheese, butter, dairy, milk, apples,
    cabbage, hops, beef, mutton, stables, ploughs;
  - outside it, the New-World crops: maize, potato, tomato, chile, cacao, turkey, llama, tobacco, vanilla.
  - Judgement removed "Stable" (an adjective), "pig iron" and "Ox" (a Mayan family name).
- **(3) Institutions:** the adventurers' guild (the owner's own example), in every culture.
- **(4) Titles and offices:**
  - another culture's own office word from `cultureOfficeTitles.js :: CULTURE_OFFICE_TITLES` (case-sensitive);
  - the English civic offices no culture of the product holds: Alderman, Lord Mayor, Reeve, Sheriff, Burgomaster outside
    the Germanic culture, Lord Burgomaster;
  - two hits that were personal names ("Regina", "Wali") are removed.
- **(5) My judgement, shown apart:**
  - "guild" outside the six European cultures;
  - the European feudal and coin words (manor, serfs, duke, fief, knight, baron, shilling…) outside them.

## The table: towns affected, of 50 per culture (stored / print)

A town counts once per class. "Stored / print" counts the towns with at least one hit of that kind, so a town can count
in both.

| class | germanic | latin | celtic | arabic | norse | slavic | east_asian | mesoamerican | south_asian | steppe | greek | all, of 550 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| (1) worship / church | 40 (40/13) | 38 (38/6) | 39 (39/10) | 30 (30/4) | 37 (37/10) | 39 (39/5) | 41 (41/8) | 36 (36/15) | 40 (40/9) | 33 (33/8) | 33 (33/9) | **406** (406/97) |
| (1b) druid (judgement) | 9 | 8 | (own) | 8 | 6 | 7 | 8 | 10 | 6 | 3 | 5 | 70 |
| (2) Old-World food in Mesoamerica; New-World crops elsewhere | 0 | 0 | 0 | 0 | 0 | 0 | 0 | **46 (46/29)** | 0 | 0 | 0 | 46 |
| (3) adventurers' guild | 16 | 14 | 17 | 12 | 15 | 17 | 17 | 18 | 13 | 12 | 10 | **161** (161/161) |
| (4) titles and offices | 0 | 7 (7/4) | 7 (7/5) | 7 (6/4) | 5 (4/4) | 6 (6/5) | 8 (6/8) | 3 (2/3) | 9 (9/7) | 7 (6/7) | 8 (8/8) | **67** (61/55) |
| (5a) "guild", outside Europe (judgement) | – | – | – | 40 | – | – | 41 | 40 | 33 | 33 | – | 187 |
| (5b) feudal / coin words, outside Europe (judgement) | – | – | – | 16 | – | – | 6 | 15 | 14 | 17 | – | 68 |

- **At least one foreign word of classes 1 to 4: 420 of 550 towns.** By culture: germanic 40, latin 38, celtic 40,
  arabic 32, norse 37, slavic 39, east_asian 41, mesoamerican 46, south_asian 41, steppe 33, greek 33.
- **By surface:** the owner's page and the players' page print nearly the same set (worship 406 / 402, adventurers
  161 / 161, food 46 / 46; towns). The PDF's state prose adds the Overview desk's cathedral lines
  (71 towns).
- **Where it is written:** almost every affected town has the word **stored**. Every town with a print-time hit also has a
  stored one, except 6 towns for titles. The print-time hits come from:
  - the Overview desk (127c's own `overview-cathedral` row);
  - the Economics need line "Cathedral repairs here depend on stone brought in." (`domain/display/chainNeedShown.js`,
    over the chain-service label `data/economicData.js :: CATHEDRAL_REPAIRS`);
  - lines composed over a stored name (a faction's or a house's) at print.

## The twenty most frequent lines (verbatim, owner's page and players' page)

| # | towns | class | where | source (stored path, or tab) | line |
|---|---|---|---|---|---|
| 1 | 161 | adventurers | stored | `institutions[].name` | Multiple adventurers' guilds |
| 2 | 128 | worship | stored | `economicState.incomeSources[].desc` | Temple Tithes Tithes, offerings, and fees for burial and sacramental services collected by resident clergy. |
| 3 | 92 | adventurers | print | `Systems/Economics` | Multiple adventurers' guilds · Veteran's lodge |
| 4 | 87 | worship | stored | `availableServices.healing[].desc` | Every parish served. Religious observance accessible to all. |
| 5 | 54 | worship | print | `Systems/Economics` | Cathedral repairs here depend on stone brought in. |
| 6 | 51 | worship | stored | `institutions[].desc` | Carves functional and decorative items from wood: tool handles, religious figures, furniture inlays. Produces sacred images and reliquaries for the church. |
| 7 | 44 | druid | stored | `availableServices.information[].name` | Druidic consultation |
| 8 | 41 | worship | stored | `institutions[].desc` | Works wood into the useful and the ornamental alike (tool handles, holy figures, inlay for furniture) and makes the sacred images and reliquaries the church requires. |
| 9 | 39 | worship | stored | `institutions[].desc` | Scores of parishes, from fifty to a hundred and more. The faith reaches every street of the city. |
| 10 | 39 | worship | stored | `availableServices.information[].desc` | The sexton records who lies where. Consulted in inheritance disputes as often as in mourning. |
| 11 | 39 | worship | stored | `institutions[].desc` | Administers the sacraments and gathers the tithe. Frequently the sole person here who can read. |
| 12 | 37 | worship | stored | `availableServices.healing[].desc` | Funeral rites, said by the parish priest, who comes or is sent for. |
| 13 | 37 | worship | stored | `institutions[].desc` | Each congregation keeps its own burial ground, and one that has filled its ground buries beyond the town's edge instead. The sexton holds the register of who lies where, which is the town's longest unbroken record and th |
| 14 | 36 | worship | stored | `institutions[].desc` | Several courts sitting at once, each to its province: commercial, criminal, appellate, ecclesiastical. |
| 15 | 33 | worship | stored | `institutions[].desc` | Each congregation buries its own, and the sexton keeps the roll that inheritance disputes are settled from. Guilds buy plots together so their members lie among their trade. |
| 16 | 33 | druid | stored | `institutions[].desc` | A council of senior druids who govern their circle's relationship with the settlement around it. They may maintain a hidden grove beneath the streets, mediate between the settlement's growth and wild places, or serve as  |
| 17 | 33 | worship | stored | `institutions[].desc` | Consecrated earth ringing the church. |
| 18 | 31 | worship | stored | `institutions[].desc` | Hallowed ground about the church. |
| 19 | 31 | worship | stored | `institutions[].desc` | Separate courts for trade, for crime, and for the church. |
| 20 | 30 | worship | stored | `institutions[].desc` | A ground for each congregation, and burial out beyond the houses where a ground has filled. The sexton's register of who lies where is the town's longest unbroken record. |
The source files of these lines:
- `economicState.incomeSources[].desc` comes from `generators/economy/economicState.js`.
- `availableServices.*` comes from `data/institutionServices.js :: INSTITUTION_SERVICES`.
- `institutions[].desc` comes from `data/institutionalCatalog.js` and `data/institutionDescVariants.js`, drawn at birth and
  re-answered at print by `domain/display/institutionDescShown.js`.
- "Multiple adventurers' guilds" is the catalogue key, printed through `domain/display/institutionDisplayName.js`.
- The faction lines come from `generators/power/rulingStructure.js` and `power/claimStanding.js`.
- The titles come from `data/officeTitles.js :: OFFICE_TITLES` through `seat/holderOfSeat.js`.
- Many of these are 127c's named allowances (`tests/components/cultureTrueGrid.shared.mjs :: ALLOWANCES`): sexton,
  church-embedded, church-temporal, woodcarver-church, church-endowment, ecclesiastical-courts, quarter-parish, prelate,
  parish-served, parish-priest-rites, npc-no-say-church, crisis-church-gains, overview-cathedral.

## What the tree already knows, and whether each class goes through it

| mechanism (path :: symbol) | what it does | class: covered, word missing from its table / surface does not go through it |
|---|---|---|
| `src/domain/display/institutionDisplayName.js :: INSTITUTION_DISPLAY_NAMES` (`institutionDisplayName`) | renames a house at PRINT, setting-neutral, the same in every culture ("Parish church" → "House of worship", "Great cathedral" → "Grand temple"); a saved town is cured | **(3)** house NAMES go through it; "Multiple adventurers' guilds" is simply **not in its table**. Descriptions, services, income lines and NPC goals do **not** go through it |
| `src/data/cultureOfficeTitles.js :: CULTURE_OFFICE_TITLES` / `officeTitleOf` (resolved at birth by `src/domain/seat/holderOfSeat.js`; point 127, TITLES-1..3) | an office's title by family, size and culture; an empty cell FALLS BACK to today's `data/officeTitles.js :: OFFICE_TITLES` | **(4)** the seat holder's title goes through it; "Lord Mayor", "Alderman", "Burgomaster", "Lord Burgomaster" and "Doge" are that **fallback**: the culture's council, guild or merchant cell is **empty**. Written at birth, so a saved town keeps its title. A government's NAME ("Elected Reeve", `power/rulingStructure.js`) does **not** go through it |
| point 127's judge: `tests/helpers/cultureTrueWords.js :: FROZEN_WORD_RE` with `tests/components/cultureTrueGrid.shared.mjs :: ALLOWANCES` (17, shrink-only; ceiling 17) | a test, not a mechanism: the frozen words may print only under a named allowance, cured by 127b (the office words) and 127c (one birth pass over the stored prose) | **(1)** most worship lines here ARE 127c's allowances. The cure planned (one birth pass) reaches **new towns only** |
| AR-8 (FAITH-CURE): the war-and-faith desk's pools (`data/dossierStateProse/warFaith.generated.js`) reworded, judged by `ARM_B_WORD_RE` | the same neutral words in every culture; **no per-culture mechanism** | **(1)** only that desk goes through it; the stored pools above do not |
| `src/data/cultureProfiles.js :: CULTURE_PROFILES[c].foodways` read by `generators/foodGenerator.js :: cultureFoodwaysOf`; `cultureInstitutionMultiplier` | the culture's own food sentence; a per-culture weight on the catalogue at birth | **(2)** only the foodways sentence knows the culture. The services menus, catalogue descriptions, chains and resources are culture-blind and do **not** go through it. The institution weight is a birth-time door that L could use |

## The proposal, in units by size

| unit | what | towns moved (of 550) | saved towns | new wordings (the owner's veto) | stored figures | work (my estimate) |
|---|---|---|---|---|---|---|
| **S1** | **A house-name seam row:** "Multiple adventurers' guilds" → a neutral label in `INSTITUTION_DISPLAY_NAMES` | 161 (the name lines; 11 NPC goals that quote it are stored and stay) | **cured** | 1 | none | ½ day |
| **S2** | **The chain-service label at print:** "Cathedral repairs" → "Temple repairs" (`CATHEDRAL_REPAIRS` as `chainNeedShown` prints it) | 54 | cured | 1 | none (the label is printed, not stored) | ½ day |
| **S3** | **A stored-LINE seam** (`institutionDisplayName`'s pattern for whole lines, keyed by the exact stored text): each worship line above (the services' lines, the income line, the faction lines, the house descriptions with a sibling set, the NPC constraint, the crisis stake) prints a neutral twin. This is 127c's list, done at print, not at birth | worship: about 400 (the composed paragraphs, the arrival scene and the public prose, are not single keys and stay) | **cured** | about 40–60 lines | none at birth; printed bytes | 2–3 days with the census |
| **M1** | **Titles:** fill the empty council, guild and merchant cells of `CULTURE_OFFICE_TITLES` for the ten cultures that fall back, with sourced words (TITLES-2's practice); and the government's name by culture | 67 | not cured (written at birth), unless a print re-read of the seat's title by `officeTitleOf` (an S, about 1 day more) | about 20–40 cells | the seat holder's title in new births, and every line that quotes it | 2 days, plus sourcing |
| **M2** | **Worship pools reworded at birth** (127c's own unit): the catalogue descriptions, description variants, services, income line, faction lines, arrival scene and crisis stakes, setting-neutral in every culture | about 400 | new towns only (S3 cures the saved ones) | about 60–80 lines | the stored prose of new births, and goldens that hash it | 2–3 days |
| **M3** | **Food:** the culture-blind pools that print Old-World goods in a Mesoamerican town gain a culture condition and a Mesoamerican twin (the services' ale, wine, beef/pork/mutton, wool, ploughs, horses; brewery, vintner, stables, tanner descriptions; the need lines) | 46 of 50 Mesoamerican towns | new towns only, unless an S3-style seam | about 50 lines, sourced | Mesoamerican births' stored prose | 3 days, plus sourcing |
| **L1** | **The catalogue by culture at birth** (`cultureInstitutionMultiplier`): no brewery, vintner, stables district or horse-dealer in a Mesoamerican town; the druid circle and the adventurers' guild weighted by culture | 46 + 70 + 161 (partly) | new towns only | few (the houses go; no lines) | **draws move in every town of those cultures**: goldens, stored figures | 2–4 days |
| **L2** | **Resources and chains by culture:** Mesoamerican staples (maize, beans, squash, turkey, cacao) in place of cattle, wool and horses in the resource and chain tables | 46 | new towns only | about 20 goods and their lines | the economy of every Mesoamerican birth | a week |

**THE STANDING TEST** (for any unit): this harness made a test. It is a foreign-word census per culture over fixed births,
over the rendered owner's page, players' page and PDF state prose, with the classes above:
- pinned at **zero** for each cured class;
- with point 127's shrink-only allowances for the rest;
- with a planted line that reddens it.

Point 127's grid (`cultureTrueGrid.*`) is the frame: today it judges the frozen words, not the culture of the town.

**What I would put in this release:** S1, S2 and S3 cure saved towns, move no draw and need about 45 new lines between them.
M1 is the natural next unit (the table already exists; only its cells are empty).

## What CANNOT be promised

1. **A list catches only its words.** A culture-foreign idea in words not on it is not caught: a feast's calendar, a court
   of appeal, a "gothic" townscape, a bell tower, a knightly order spelled another way. Neither is a concept no single
   word carries (a European class structure; a monotheist assumption in a sentence with no church word).
2. **Words that are also names, or have two senses:** "Stable" (the adjective), "Ox", "Regina", "Wali", "ward", "pig
   iron". The census needs a judge's eye on each new word, or it reds on names.
3. **Genre is not culture:** druids, adventurers' guilds and wizards are the setting's fantasy words. Whether they leak is
   the owner's ruling, not a list's.
4. **Personal names** (another culture's naming pool) were not measured. Neither were custom content or a DM's own
   words.
5. **Composed paragraphs** (the arrival scene, the public prose blocks) are written whole at birth. A line seam cannot
   key them, so they need the birth pass (M2) or a sentence-level rewrite.
6. **50 per culture, not 100:** the rates' error is about ±7 points a cell.

## After unit CL (the floor and the tail): the claim of record, restated

The same 550 births and the same harness, with one word list on both sides: `tools/m1Words.mjs` as it now stands, where
"tithe(s)" is a church word. The BEFORE is the base 263d1572be; the AFTER is the CL tail's tip 9e99ec447a (CL-2,
CL-3a declared, CL-3b), measured 2026-12-05. This restatement replaces the earlier "420 → 404", which was taken with the
old list on both sides. On the new list, the base reads 421: it counts one more town, whose only foreign word is a tithe.

| measure | before | after |
|---|---|---|
| births byte-equal | | 550 of 550 |
| towns whose owner's page changed (and whose players' page changed) | | 161 (the same 161), no European town |
| towns whose PDF state prose changed | | 0 |
| non-European towns printing a church word in a house's description, owner's page | 114 | **0** |
| the same, players' page | 114 | **0** |
| of which a tithe (owner's page) | 38 | **0** |
| towns with any foreign word of classes 1 to 4 | 421 | **405** |
| worship class, towns (owner / players) | 407 / 403 | 376 / 364 |

Not in CL's scope, and left for after the deploy: the tithe outside a description (the Economics tab's "Temple Tithes"
row and the faith's state line "Tithes are collected"), the druids and the reeve in a description, and every class
other than worship.

The owner's page and the players' page now differ in **146 of the 550 towns (282 shown houses)**. Every one is a line of
the CL table, and no European town is among them. The game master's page reads the declared "temple" line; the
players' page reads the neutral twin, which reads no fact. Three examples are in `CL-WORDINGS.md`.
