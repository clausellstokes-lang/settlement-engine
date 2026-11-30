# POINT 127, CULTURE-TRUE TITLES: the census, the neutral table, 127b (U12), and the plan of the red test

**Seat:** CULTURE-TITLES 2, the thirteenth chair's builder. **Date:** 2026-11-30 (times from `date -u`).
**Status:** PROPOSALS ONLY. Nothing is built, and nothing in `src/` or `tests/` has changed. CONFIRMED by `git status`.
**Rulings applied:** the chair's 127-1 (08:05 UTC). The office ROLES go to 127b (U12), scoped in section 5 below. 127 keeps the clergy honorifics, the buildings and the prose words.

**The files beside this one:**
- `CENSUS-TABLES.txt`: every word, by surface and by culture, with the record fields that hold it.
- `CENSUS-SAMPLES.txt`: ten owner's-page lines a word, plus three from the players' page.
- `U12-MATCHERS.md`: the 33 office-word matchers.
- `U12-DIFF.txt`: the U12 birth measure.
- `U12-TESTS.txt`: the test files the scratch wiring reds.
- `tools/`: the instruments.

## 1. THE OUTCOME

1. **Some Christian or English word prints on almost every page.** The words are a clergy title, a Christian building, the word "church", an English civic office, or another nation's word. They print on the OWNER's page of **98.8% (C) / 95.9% (V)** of the 1,800 towns, and on the PLAYERS' page of **75.3% / 72.7%**. Without the word "church": 98.4% / 95.8%, and 71.4% / 69.0%.
   - The spread is flat across the eleven cultures: on the owner's page, "parish" prints in 95–99% of every culture's towns.
   - The cultures' own rows never leak. Every leak comes from a culture-blind base table or from stored prose.
2. **Most of it is BORN, not displayed.**
   - Of the 35 words that print, 27 sit in the born record (`CENSUS-TABLES.txt` §4).
   - The eight that print from a display leaf alone: Vicar, Father Abbot/Mother Abbess, Father/Mother, Goodman, Goodwife, Bailiff, monk(s) and nun(s).
   - The Faith tab's lines (`faithReading.js`) are a display leaf too, though the record holds their words in the house names.
   - Even if every display seam proposed below were built, the word "church" would still print in **977 of 1,800 towns (54%)**, and "parish" in **738 (41%)**, from stored prose. Most of that prose is catalogue descriptions, the power lines and the income row.
3. **The clergy titles are double.** Each one prints as a display HONORIFIC ("Dean Arjun Basu", `faceHonorifics.js`) and also as the card's STORED title ("…, the dean", `npcs[].title` / `role` and `relationships[].npc*Role`), in the same towns.
   - Dean: 862 towns print the honorific, 900 the stored title.
   - Bishop: 308 and 308. Abbot/Abbess: 263 and 321. Almoner: 95 and 95. Hospitaller: 28 and 28.
   - So a seam on the honorific alone does not clear the word (section 3, Q-F).
4. **127b / U12, measured (section 5).**
   - Wiring `officeTitleIn` at the one birth site moves **758 of 1,800 births (42.1%)**. Slavic 76%, arabic 70%, south_asian 65%; east_asian 21%.
   - The record changes outside the role copies in **232 towns (12.9%)**. This is the birth matchers misreading the new word: the seat-holder ranking, the secrets, the crisis cast.
   - A town born before the seat law moves 0 of 300.
   - After U12, the English office words left are **Alderman 39 cards, Burgomaster 13 (outside germanic), Lord Mayor 16, Mayor 11, Lord Burgomaster 7, Doge 2 and Reeve 2**. Those are 127's real office rows.

## 2. THE CENSUS IN SHORT (full tables: `CENSUS-TABLES.txt`)

**Corpora:** C 900 + V 900, SAMENESS-MEASURE's plan rows. Born as that seat births them, then rendered through the census walk: the owner's page with every group, sub-tab and disclosure; the session screen; the players' page.
- **Run:** `size-run.sh`, 2 shards × 2 pages, 07:58–09:00 UTC. All four exit codes 0, and 900 rows in each of the four files.
- **"held":** the case-blind attribution of the same towns' born records (`u12-births.mjs`, ATTRIB=1).

| family | word | owner C / V | players C / V | cultures | held in record |
|---|---|---:|---:|---:|---:|
| clergy | Dean ("Dean X", "the dean") | 50.0 / 50.0% | 50.0 / 50.0% | 11 | 100% (npcs[].title, role, institution.title) |
| clergy | Abbot (Lord Abbot, Father Abbot, "the senior abbot") | 19.8 / 15.9% | 30.9 / 24.8% | 11 | 100% |
| clergy | Bishop (Bishop, Lord Bishop, "the bishop", "Bishop's seat") | 18.9 / 15.3% | 18.9 / 15.3% | 11 | 100% |
| clergy | Sexton (catalogue description) | 16.7 / 16.7% | 16.7 / 16.7% | 11 | 100% (institutions[].desc) |
| clergy | Abbess (Lady Abbess, Mother Abbess) | 14.7 / 11.8% | 14.4 / 11.4% | 11 | 100% |
| clergy | Vicar | 7.9 / 7.6% | 7.9 / 7.6% | **5** (the 6 cultures with their own priest word never print it) | 0%: display |
| clergy | Almoner | 5.8 / 4.8% | 5.8 / 4.8% | 11 | 100% |
| clergy | Prelate (Great cathedral's description) | 4.7 / 2.9% | 4.7 / 2.9% | 11 | 100% (desc) |
| clergy | Father Abbot / Mother Abbess | 3.8 / 3.1% | 3.8 / 3.1% | 11 | 0%: display |
| clergy | Hospitaller | 1.3 / 1.8% | 1.3 / 1.8% | 11 | 100% |
| clergy | chaplain (a plot hook) | 0.0 / 0.8% | 0 / 0% | 6 | 100% (safetyProfile.plotHooks) |
| building | parish | 98.2 / 95.2% | 31.6 / 28.9% | 11 | 100% (names, keys; the Faith tab prints it from display) |
| building | ecclesiastical (courts) | 26.6 / 27.2% | 26.6 / 27.2% | 11 | 100% (desc; 8 governments) |
| building | cathedral | 21.2 / 17.7% | 21.2 / 17.7% | 11 | 100% (names, keys) |
| building | parishes (descriptions) | 10.8 / 10.8% | 10.8 / 10.8% | 11 | 100% (desc) |
| building | friary ("Monastery or friary") | 3.8 / 3.1% | 3.8 / 3.1% | 11 | 100% (name, key) |
| building | parishioner (plot hook) | 3.6 / 3.7% | 0 / 0% | 11 | 100% (npcs[].plotHooks) |
| church | church | 98.6 / 95.4% | 52.9 / 50.4% | 11 | 100% |
| church | churches | 50.0 / 50.0% | 0.1 / 4.4% | 11 | 100% |
| civic | Reeve (honorific; "Granary Reeve", "Peat-Reeve"; faces; 'Elected Reeve') | 24.4 / 24.0% | 24.4 / 24.0% | 11 | 100% |
| civic | Mayor | 20.4 / 12.7% | 20.4 / 12.7% | 11 | 100% |
| civic | Goodman (the midwife's man, the eldest householder) | 17.0 / 15.6% | 31.7 / 29.8% | 11 | 0%: display |
| civic | Goodwife | 14.7 / 14.2% | 0 / 0% | 11 | 0%: display |
| civic | Lord Mayor (office) | 9.8 / 2.9% | 9.8 / 2.9% | 11 | 94% (npcs[].role) |
| civic | aldermen (council prose; 'Council of Aldermen') | 5.2 / 3.8% | 5.2 / 3.8% | 11 | 100% (powerStructure) |
| civic | Alderman (office) | 2.9 / 3.3% | 2.9 / 3.3% | 11 | 100% (npcs[].role) |
| civic | Bailiff | 1.4 / 1.1% | 1.4 / 1.1% | 11 | 0%: display |
| nation | Burgomaster / Lord Burgomaster / Doge (offices) | 0 / 2.8%, 0 / 0.8%, 0 / 0.9% | the same | 10, 4, 5 | 100% (npcs[].role) |
| monastic (kept) | monastery, monastic, monk(s), nun(s) | 31.7 / 24.8%, 17.0 / 14.3%, 19.8 / 14.9%, 6.8 / 4.4% | the same | 11 | — |

**Printed 0 times in 1,800 towns.** Pastor, Reverend, Curate, Rector, Parson, Deacon, Archdeacon, Archbishop, Prioress, Friar, Cardinal, Canoness, Verger, Patriarch, Pope, Monsignor; chapel, abbey, priory, nunnery, convent, minster, chantry, rectory, vicarage, deanery, diocese, bishopric, churchyard; Sheriff, Burgess, Beadle, Squire, Yeoman, Shire; every calendar word.
- Pastor and Reverend are in the priest's pool, but the pick never lands on them in these corpora.

**THE FALSE-HIT READ** (ten printed lines a word, `CENSUS-SAMPLES.txt`). Four false hits were found and corrected in the counters:
1. **"Lent".** It read "Lent money" in 42 of 42 lines. The counter now takes the season only, and the season prints 0 times.
2. **A bare "Mother X".** All 36 towns are the FOUNDLING home's house-mother, not clergy. It is split into its own row and KEPT (Q-K below).
3. **"nun".** It read the Arabic name "Dhul-Nun al-Bukhari"; a hyphen before it now excludes a name. Arabic falls from 19.1% to its true share.
4. **"Mass".** The predecessor's correction ("Mass Migration") stands.

Every other sampled line is a true hit.

## 3. THE NEUTRAL TABLE (127 proper: clergy, buildings, prose; one row a word)

**The columns:**
- **Moves:** DISPLAY (no birth byte moves) or BIRTH (the record's bytes move).
- **Keys:** the source CODE lines that read the word as a key, comments dropped (`keycount.sh`).
- **Rec.:** KEEP, R-DISP (replace at display) or R-BIRTH (replace at birth).

**The neutral words are PROPOSALS.** Each is plain English with no single faith's office in it, and none is another registry title. `faceHonorifics.js :: namesAnotherOffice` would refuse a form that names another office (e.g. "High Priest" for the bishop).

| # | word | source (`file :: key`) | moves | keys | prints (owner C/V) | proposed neutral | rec. | reason |
|---|---|---|---|---:|---|---|---|---|
| A1 | Vicar (and Pastor, Reverend, Father/Mother in the same pool) | `faceHonorifics.js :: FACE_HONORIFICS["the priest"]` | DISPLAY | 0 (pool only) | 7.9 / 7.6% | `[{ male: 'Priest', female: 'Priestess' }]` | R-DISP | The honorific is resolved at render. **The owner's own example of 2026-11-07 is "Pastor Robert Thomas"** (the file's header): the owner's to confirm against the owner's constraint of 03:34 on 2026-11-30 ("setting agnostic") |
| A2 | Father/Mother (the elder priest) | `FACE_HONORIFICS["the elder priest"]` | DISPLAY | 0 | 0% (no elder priest born in C/V) | `['Elder Priest', { male: 'Elder Priest', female: 'Elder Priestess' }]` | R-DISP | The same pool family as A1 |
| A3 | Father Abbot / Mother Abbess; Lord Abbot / Lady Abbess | `FACE_HONORIFICS["the abbot"]`, `["the senior abbot"]` | DISPLAY | 0 | 3.8 / 3.1%; within Abbot's 19.8 / 15.9% | "the abbot": `[{ Abbot, Abbess }]`; "the senior abbot": `[{ Abbot, Abbess }, { male: 'Senior Abbot', female: 'Senior Abbess' }]` | R-DISP | "Father Abbot" and "Lord Abbot" are Christian forms |
| A4 | Abbot / Abbess and their faces ("the abbot", "the senior abbot") | `institutionalCatalog.js` faces; `poolMap.js` 'Abbot/Abbess'; `CLERIC_RANKS` | BIRTH (if changed) | 9 + `CLERIC_RANKS` | 19.8 / 15.9% | — | **KEEP** | Cross-faith English: an abbot heads a Buddhist monastery as well. The chair's leaning (monastery, monk, nun) extends to abbot |
| A5 | Bishop, Lord Bishop (honorific) | `FACE_HONORIFICS["the bishop"]` | DISPLAY | 0 | 18.9 / 15.3% | `[{ male: 'Chief Priest', female: 'Chief Priestess' }]` | R-DISP | "Chief priest" is the plain English title of a temple's head in several faiths |
| A6 | "the bishop" (the face, stored) | `institutionalCatalog.js` faces of 'Cathedral (10,000+ only)' and 'Great cathedral' → `npcs[].title`, `role`, `relationships[].npc*Role` | BIRTH, or a display seam (Q-F) | 4 | 308 towns print it | form "the chief priest" | Q-F | The face is a KEY (`poolMap`, honorific, hook and goal tables), so the key stays and only the printed form changes |
| A7 | Dean (honorific) | `FACE_HONORIFICS["the dean"]` | DISPLAY | 0 | 50.0 / 50.0% (862 towns) | `[{ male: 'Senior Priest', female: 'Senior Priestess' }]` | R-DISP | The commonest clergy word, in half of all towns |
| A8 | "the dean" (the face, stored) | faces of 'Parish churches (2-5)', '(10-30)', '(50-100+)' | BIRTH, or a display seam (Q-F) | 3 | 900 towns print it | form "the senior priest" | Q-F | As A6 |
| A9 | Hospitaller; Brother/Sister Hospitaller | `FACE_HONORIFICS["the hospitaller"]`; the face of 'Small hospital' | DISPLAY (honorific); BIRTH (face) | 5 | 1.3 / 1.8% | `['Infirmarian', 'Keeper of the Sick']`; form "the keeper of the sick" | R-DISP (+ Q-F) | "Hospitaller" names a Christian order |
| A10 | Almoner | `FACE_HONORIFICS["the almoner"]`; the face of 'Almshouse' | — | 10 | 5.8 / 4.8% | — | **KEEP** | Secular English: an almoner gives alms, and hospital almoners are secular. For the chair: the alternative is "Alms-Keeper" |
| A11 | Sexton | `institutionDescVariants.js` (Parish burial grounds' descriptions) → `institutions[].desc`, `availableServices.information[].desc` | BIRTH | 0 | 16.7 / 16.7% | "the grave-keeper" | R-BIRTH (127c) | Stored prose; no seam reaches it |
| A12 | prelate | `institutionDescVariants.js` (Great cathedral) → `institutions[].desc` | BIRTH | 0 | 4.7 / 2.9% | "the region's highest priest" | R-BIRTH (127c) | Stored prose |
| A13 | chaplain ("the garrison chaplain") | a plot hook → `economicState.safetyProfile.plotHooks[]` | BIRTH | 0 | 0 / 0.8% | "the garrison priest" | R-BIRTH (127c) | Stored prose |
| A14 | Mother X (the foundling home) | `FACE_HONORIFICS["the foundling-mother"]` | — | 7 | 1.4 / 2.6% | — | **KEEP** | A house-mother, not clergy (a false hit of the clergy family; 36/36 lines) |
| B1 | parish, parish church(es), churches (the Faith tab) | `faithReading.js :: KIND_WORDS.parish`; `faithLinesOf` ("…walk to the next village's parish church…", "…the siege keeps its people from the next village's parish church") | DISPLAY | 0 (KIND_RE reads raw names and stays) | 98.2 / 95.2% (Faith tab 735 lines) | "house(s) of worship" (§934.13's own label); "…the next village's house of worship…" | R-DISP | Registry: `registeredWords.js :: religiousHouses` already reads "houses of worship" with the same atom (`church`): no matcher change |
| B2 | the catalogue's parish-church names | `institutionDisplayName.js :: INSTITUTION_DISPLAY_NAMES` | DISPLAY | 91 + 45 | — | (done: "House of worship") | KEEP (built) | Already the seam |
| B3 | "Cathedral (10,000+ only)" → printed "Cathedral"; "Great cathedral" | `INSTITUTION_DISPLAY_NAMES` (the first maps to "Cathedral"; the second is unmapped); `faithReading.js :: KIND_WORDS.cathedral` | DISPLAY (see the caveat) | 17 + 24 (+179 'cathedral' substrings) | 21.2 / 17.7% (Services, Power, Economics, NPCs "member of …") | "Great temple" / "Grand temple"; faith words "great temple(s)" | R-DISP | **Caveat:** `institutionDisplayName` is also read by three GENERATORS (`viability.js`, `resourceGenerator.js`, `people/goals.js`) into stored sentences. A new map row moves those births; the build measures it first |
| B4 | "Monastery or friary" | `INSTITUTION_DISPLAY_NAMES` (unmapped) | DISPLAY (same caveat) | 15 (+55 'friary') | 3.8 / 3.1% | "Monastery" | R-DISP | A friary is a Christian mendicant house; the monastery is kept |
| B5 | parishes, "keeps its own parish", "Scores of parishes" | `institutionDescVariants.js`, `institutionDescColour.js` → `institutions[].desc` | BIRTH | 0 | 10.8 / 10.8% | "congregations", "houses of worship" | R-BIRTH (127c) | Stored prose |
| B6 | "Every parish served"; "said by the parish priest" | `institutionServices.js` (the service desc lines) → `availableServices.*[].desc` | BIRTH | 0 | 300 towns; 113 towns | "Every quarter served"; "said by a priest, who comes or is sent for" | R-BIRTH (127c) | Stored prose |
| B7 | parishioner | `npcs[].plotHooks[]` (a hook template) | BIRTH | 0 | 3.6 / 3.7% | "a worshipper" | R-BIRTH (127c) | Stored prose |
| B8 | ecclesiastical (courts) | `institutionDescVariants.js`, `institutionDescColour.js`, `institutionalCatalog.js` desc → `institutions[].desc` | BIRTH | 0 | 26.6 / 27.2% | "religious courts" | R-BIRTH (127c) | Stored prose |
| B9 | Ecclesiastical Council, Church Council (government NAMES) | `rulingStructure.js`; `cultureOfficeTitles.js :: GOVERNMENT_FAMILY`; `seatTable.js` | DISPLAY, by a new seam `governmentDisplayName` | 11 + 12 (17 + 14 test files) | 8 towns (ecclesiastical) | "High Temple Council", "Temple Council" | R-DISP | §934.13's law: a key keeps its spelling and one seam prints the label |
| C1 | church (the Faith tab's lines) | `faithReading.js :: faithLinesOf` ("has no church of its own", "No church building stands…") and `FAITH_YOURS_LINE` ("The faith's god and the church's name are yours to set.") | DISPLAY | `registeredWords.js :: temple` spares the invitation BY ITS WORDING | Faith tab 1,172 lines; 98.6 / 95.4% | "house of worship"; "The faith's god and the name of its house of worship are yours to set." | R-DISP | **The registry's spared pattern must be re-spelled to the new line, with the same scope** (a matcher MOVES, it is not loosened: the red test pins that the old pattern's protection holds) |
| C2 | "Church Tithes", "Church Tithes & Rents" (income NAMES) | `economicState.js` (keys); matched in `treasury.js`, `crisisDependence.js`, `safetyLineTruth.js`, `faithReading.js` | DISPLAY, by a new seam `incomeDisplayName` | 8 | 286 towns (Economics) | "Temple Tithes", "Temple Tithes & Rents" | R-DISP | As B9 |
| C3 | church in STORED prose (descriptions: "Consecrated earth ringing the church", "Church endowment…", "…for the church"; `rulingStructure.js` / `claimStanding.js` "The Church holds substantial temporal power…"; `npcStructureVariants.js` "Has no say over the church…"; `crisisCast.js` "the church gains…") | as named | BIRTH | 0 | **977 / 1,800 towns print "church" outside the Faith tab** | by sense: "the temple", "the faith", "the clergy" | R-BIRTH (127c), or KEEP (Q1) | Stored prose across about six writers |
| D1 | Goodman / Goodwife | `FACE_HONORIFICS["the eldest householder"]`, `["the midwife"]` (the man's form) | DISPLAY | 4 + 7 | 17.0 / 15.6%; 14.7 / 14.2% | "the eldest householder": `['Elder', 'Householder']`; "the midwife": `[{ male: 'Birth-Attendant', female: 'Midwife' }, 'Birth-Attendant']` | R-DISP | English forms of address. POWERS-9's ruling ("a man is no Midwife") is kept |
| D2 | Reeve as an HONORIFIC ("Reeve", "Granary Reeve", "Peat-Reeve") | `FACE_HONORIFICS["the reeve"]`, `["the granary reeve"]`, `["the peat-reeve"]` | DISPLAY | 22 (+ "the granary reeve" faces) | 24.4 / 24.0% | "Overseer"; "Granary Keeper", "Granger"; "Peat-Master" | R-DISP | An Old English office |
| D3 | the reeve faces, stored; "Lord's reeve", "Village reeve" (catalogue NAMES) | `institutionalCatalog.js`; `INSTITUTION_DISPLAY_NAMES` (unmapped) | names DISPLAY; faces as Q-F | 9 + 16 | 386 towns print "the … reeve" | names "Lord's steward", "Village overseer"; forms "the overseer", "the granary keeper", "the peat-master" | R-DISP (+ Q-F) | As B3 and A6 |
| D4 | Bailiff, Lord's Bailiff | `FACE_HONORIFICS["the lord's appointee"]` | — | 4 | 1.4 / 1.1% | — | **KEEP** | Plain English for an appointed estate officer; the product's own gloss of Vilicus is "the estate's bailiff" (TITLES-2) |
| D5 | aldermen in the council line ("A full council governs the city: aldermen, guild masters…") | `rulingStructure.js` → `powerStructure.factions[].desc` | BIRTH | 0 | 5.2 / 3.8% | "councillors" | R-BIRTH (127c) | Stored prose |
| D6 | "Council of Aldermen" (a criminal seat's government NAME) | `rulingStructure.js`; `GOVERNMENT_FAMILY` | DISPLAY (`governmentDisplayName`) | 7 | 18 towns | "Council of Notables" | R-DISP | As B9 |
| D7 | Mayor (the face's honorific; 'Mayor and council'; 'Town Mayor') | `FACE_HONORIFICS["the mayor"]`; catalogue | — | 17 + roleClass etc. | 20.4 / 12.7% | — | **KEEP** | Cross-culture English (the chair's leaning); the census shows no culture where it reads wrong |
| E1 | the office ROLES: Mayor, Lord Mayor, Alderman, Lord Alderman, Burgomaster, Lord Burgomaster, Doge, Reeve (role) | `officeTitles.js :: OFFICE_TITLES` → `castPowers.js:436` | BIRTH | 33 matchers (`U12-MATCHERS.md`) | as section 2 | — | **127b (U12)** | Ruling 127-1 item 2; section 5 |
| F1 | monastery, monastic, monk(s), nun(s) | catalogue; `dossierStateProse/general.generated.js` | — | — | as section 2 | — | **KEEP** | Cross-faith English (the chair's leaning; the census shows no culture where they read wrong) |

### The predecessor's five open questions, answered as PROPOSALS

- **Q1, "church" itself.**
  - IN SCOPE at DISPLAY now (C1): the Faith tab prints it in 98.6 / 95.4% of towns, and every line there is a display leaf.
  - The stored prose (C3) is a separate birth pass, **127c**. After 127's display seams, "church" still prints in **977 / 1,800 (54%)**: descriptions, power lines, the NPC constraint, the crisis line.
  - The owner may instead rule that "church" is generic English, as "temple" is. Then C3 is KEEP, and C1 is kept for the "parish" in it alone.
- **Q2, stored prose** (descriptions, service lines, hooks: A11–A13, B5–B8, C3, D5).
  - Births move, so this is **127c, one pass of the description and service tables after 127**, with figures for the owner's signature.
  - The births 127c would move: Sexton 300 towns, ecclesiastical 484, parishes 194, Prelate 68, parishioner 65, chaplain 7, the "Every parish served" and "parish priest" service lines 300 and 113, and church in prose up to 977. The union is not yet taken; the build takes it first.
  - A read-time word swap over stored prose (the `houseLabelsInText` precedent) is NOT proposed: it would rewrite sentences word by word, against grammar and against a DM's edits.
- **Q3, the government and income NAMES that are keys** (B9, C2, D6). YES, through two new display seams on §934.13's law: `governmentDisplayName` and `incomeDisplayName`, beside `institutionDisplayName.js`.
  - The keys keep their spelling, every matcher stays, and saved worlds render the new label at read.
  - Each seam's print sites are the work: the build lists them by a source scan, and the rendered grid reds a site that was missed.
- **Q4, Mayor, monastery, monk, nun.** KEEP all four (D7, F1), and Abbot/Abbess too (A4).
  - No culture reads them wrong in the census: they print flat across all eleven.
  - Mayor as an office ROLE is U12's.
- **Q5, Burgomaster and Doge.** They go to 127b (ruling 127-1).
  - After U12: Burgomaster prints 30 cards, 17 of them germanic, where it is the culture's own word. The other 13, Lord Burgomaster's 7 and Doge's 2 remain fallbacks of the merchant family in cultures with no merchant row. Those are 127's office rows (section 5 (iv)).
- **Q-F (new), the clergy and reeve FACE titles stored on the card** ("the dean", "the bishop", "the hospitaller", "the reeve", "the granary reeve", "the peat-reeve"). Two cures, measured:
  - **(a) The mint form, BIRTH.** A row in `data/holderTitleForms.js :: HOLDER_TITLE_FORMS` writes the neutral form into `card.title` and `role` at the two mints. `card.institution.title` keeps the registry face that every key reads (`faceOfRole`; the TAIL-TITLES K-C law). One leaf, one table, and no matcher of the face moves. **Births move: 900 / 1,800 (every town, city and metropolis: all hold "the dean"); 984 with the three reeve faces.**
  - **(b) A display seam, `faceTitleShown`.** No birth moves, but it is installed at every site that prints a card's `title`, `role` or `relationships[].npc*Role`: **about 60 files** in components, pdf, foundry, domain/display, dossier and summary (`grep '\.(role|npc1Role|npc2Role)\b'`; titles not counted). Saved worlds are covered at read.
  - **My recommendation: (a)**, unless the chair holds that no birth moves in 127. Then (b), with the rendered grid as its net. One leaf against 60 print sites is the narrower change and the established mechanism, and the births it moves change one printed word each (the bytes of the title and role copies).

## 4. THE RED TEST, AND WHAT THE BUILD WOULD MOVE (127 proper: the R-DISP rows; Q-F as ruled)

**Arm A, a pure scan** (`tests/data/cultureTrueFallbacks.test.js`, no render):
- It reads every FALLBACK table:
  - `FACE_HONORIFICS` (the base pools, never `FACE_HONORIFICS_BY_CULTURE`);
  - every value of `INSTITUTION_DISPLAY_NAMES`;
  - `faithReading.js`'s printed words (`KIND_WORDS`, `faithLinesOf` over a fixture of every case, `FAITH_YOURS_LINE`);
  - the two new seams' values;
  - and, under Q-F (a), `HOLDER_TITLE_FORMS`' neutral rows.
- It reds on any word of a FROZEN list: the census's families A–E, less the KEEP rows A4, A10, A14, D4, D7 and F1.
- **Red on today's tree: CONFIRMED by the census** (Vicar, Dean, Goodman and the rest stand in the pools today).
- **The mutant:** restore "Vicar" to the priest's pool, and the arm reds.

**Arm B, a rendered grid.** One C town per culture at town size (11 towns: "the dean" and "the bishop" live from town up), plus one hamlet per culture for the Faith tab's access line (11 more).
- It renders the owner's page and the players' page through the census walk.
- It asserts that no word of the frozen list prints, except:
  - a word that culture's own rows hold (germanic's Burgomaster);
  - the 127c and 127b rows until those land, listed by name in the test as a SHRINK-ONLY register.
- **Red on today's tree: CONFIRMED by the census** (Dean in every town of the grid's size).

**What the build moves (127 proper, the R-DISP rows):**
- **Births: 0, with two exceptions.**
  - B3/B4's map rows, where the three generators that read `institutionDisplayName` write those houses' labels into stored sentences. To be counted before the build, by the same 900 + 900 births.
  - Q-F (a), if ruled: **900 / 1,800**, or **984** with the reeve faces.
- **Pages.** Every owner's page that prints a row's word: the Faith tab alone is 98.6 / 95.4%, and the clergy honorifics about 58%. The players' page: 75.3 / 72.7% of towns hold some word of the families.
  - **A saved world's players' page keeps the OLD word at any DRAWN desk site until the owner's next save.** The stamp `publicProse` is composed at save (`publicProse.js`, rule 1), so the new word reaches a saved world's players' page then.
  - Honorifics and labels resolved at read change at once.
- **Goldens and pins by name** (they move by their owners' doors; I re-record none):
  - **printed-word pins:** `tests/data/faceHonorifics.test.js`, `faceHonorificsGender.test.js`, `midwifeHonorific.test.js`; `tests/components/people6InstitutionFaceLinks.test.jsx` (Pastor, Reverend); `tests/generators/bar3People2Rows.test.js`, `bar8Powers.test.js`; the page-law helpers `tests/helpers/pageLaws/law2.mjs`, `law2Marks.mjs`, `law14K.mjs`, `law15K.mjs`; `tests/domain/coherence/vocabularyPageFindings.test.js` (the invitation line); `tests/domain/faithAccessUnderSiege.test.js`, `tailCrisisBatch1.test.js` (the access line); `tests/components/dossierDepthTabs.test.jsx` ("keeps the faith"), `faithTabChurch.test.jsx` (Church Tithes); `tests/components/houseLabelMachinery.test.jsx`, `tests/domain/houseLabelEveryForm.test.js` ('Cathedral'); `tests/components/tailDisplayCivicBatch1/2.test.jsx` (government names, if B9/D6 print there);
  - **registers:** `tests/lint/presumedThings.widened.register.json` holds the access line's text (it moves by its own door);
  - **the legacy save:** `tests/fixtures/legacy-saves/people-car-v1-2026-11-07.json` is a fixture of a saved world. It does not move: the seams read it.
  - The raw-key tests (Church Council 17 files, Ecclesiastical Council 14, Monastery or friary 13, Great cathedral 11) read KEYS and do not move under a display seam.
- **First-paint bytes.** `src/data/*` is in the eager first-paint chunk (`institutionDisplayName.js`'s header).
  - The pool edits are about −40 bytes net.
  - Two new seams of about 0.4 KB each go in `domain/display/`. Whether they are eager or lazy follows their callers; the build measures the chunk against its budget, and a budget is never re-recorded by me.

## 5. 127b / U12, MEASURE ONLY (ruling 127-1 item 3)

**(i) The spec, as the record holds it.**
- TITLES-1, the 7th chair's CT1–CT6 of 2026-11-20 on the owner's word ("a jarl instead of a mayor … that upgrades to a king or emperor for a city or metropolis"), built the table and its resolver as NEW FILES, with no reader edited.
- SEAT-1-PROPOSAL §15 and SEAT-3/4/5-HANDBACK item 17 order **U12**:
  - the writer, `castPowers.js :: rankPowers` → `card.role`, called under the seat law only, and gated again on a cast regeneration (`narrativeGenerator.js`);
  - a missing cell falls back to today's `OFFICE_TITLES[form] || CIVIC_OFFICE_BY_SIZE[tier] || 'Mayor'`;
  - every matcher of an office word reads `officeWordInfo`, and the regent rule reads `officeWordInfo(word).crown`;
  - the sovereign is Royal Authority on a royal-seat house with no war or occupation and no other crown;
  - criminal titles go by size only.
- SEAT-4 item 39: **the power band is read from the BASE office role, never from the culture's word**. U12 owes a red arm for it: for every culture row, the band under the culture's word equals the band under the base word.
- The file's own header: "SEAT-1 calls this resolver under its own birth law, so a saved town keeps the title it was born with".
- U12 was ordered after the titles line was merged again. **It was never built:** `git log --all -S "officeTitleIn("` over src/generators and src/domain is empty. CONFIRMED.

**(ii) The writers and the matchers** (`U12-MATCHERS.md`).
- **ONE writer** (`castPowers.js:436`).
- **33 matchers**: 19 run at birth (3 of them also at read) and 14 at display.
- **About 22 must read `officeWordInfo`** or the stored government's family. Six birth rows read the POOL role or the house title (unaffected), and three read free text (left alone).
- The ones the measure below caught missing the new word:
  - `seatHolder.js :: SEAT_TITLES / seatTitleRankOf`. A "Consul" does not rank, so the seat-holder is lost: in C dp-city-80 the first card becomes the watch commander, and a conflict is dropped.
  - `rareSecrets.js`'s elder tests: an elder who is a "Sarpanch" draws another secret.
  - `crisisCast.js`'s role regexes: another person is cast.

**(iii) The scratch wiring, measured** (a scratch tree OUTSIDE the repository; never pushed).
- **The wiring:** `castPowers.js:436` becomes `seatsByHolder(settlement) && officeFamilyOfForm(power) ? officeTitleIn({ family, tier, culture: resolveSettlementCulture(settlement), government: power, sex: leader.card.gender }) : officeTitleFor(power, tier)`.
  - `sovereign` is false: SEAT-1's sovereign reading is not built.
- **The corpora:** C and V, 900 + 900, born by `u12-births.mjs` on both trees. `U12-DIFF.txt` has every figure.

| measure | figure |
|---|---|
| births moved (the whole record's hash) | **758 / 1,800 (42.1%)**: thorp 33%, hamlet 43%, village 51%, town 51%, city 38%, metropolis 37% |
| by culture | slavic 75.9%, arabic 69.9%, south_asian 65.2%, steppe 52.3%, mesoamerican 50.9%, latin 25.6%, greek 25.2%, celtic 24.7%, germanic 23.5%, norse 22.3%, east_asian 21.4% |
| commonest moves | Elder → Starosta 46, Sarpanch 45, Biy 35, Ilama 28, Sheikh 24, Sheikha 24, Huehue 23; Mayor → Ra'is 22; First Magnate → Shahbandar 14, Nagarsheth 14; Lord Mayor → Consul 14 (the full list is in the file) |
| THE RIPPLE (sections moved with every role copy removed) | **232 towns (12.9%)**: npcs 223, relationships 204, prominentRelationship 39, pressureSentence 37 (it names the word: expected), powerStructure 25, conflicts 25, generationCoherenceReceipt 15, stress 5 |
| a town born with NO seat-law marker (a save from before the law, regenerated): today vs wired | **0 / 300 moved**; all read law v1. A pre-law saved town prints today's title exactly. CONFIRMED |
| test files red on the wired tree only (`U12-TESTS.txt`; 115 named files run on both trees, 09:14–10:06 UTC) | **7 assertions in 4 files.** `castPowers.test.js` (2: the leader's office pinned as a literal, "expected 'Nagarsheth' to be 'First Magnate'"; N8's control). `representatives.test.js` (1: "expected 'Calpullec' to be 'Reeve'"). `seatHolder.test.js` (1: 9 thorps and hamlets no longer seat the governing power: the `SEAT_TITLES` miss). `seatChainHolder.test.js` (3: the kept-form transfers 5 of 6; the tonight sheet 3 of 4; U5-STALE's hat "…and Burgomaster" for "…and Mayor"). **Red on BOTH trees: 32 assertions in 18 files, every one a golden or pinned-corpus test** ("525 of 525 rows differ"; "41 of 41 golden rows moved"). This lane's generator golden master was last recorded on 2026-11-19 (a7a25bd39), and the generators have changed since (7cf78d72f, 2026-11-28): stale pending the owner's signed door. Pre-existing; neither repaired nor re-recorded. U12's move of the goldens cannot be read through them, so the birth diff above is the measure (758 / 1,800) |

- **Pages moved.** Every moved birth changes the leader's printed role on the NPC card, the Power tab, the relationships and the session screen. That is 758 towns, and the ripple's 232 move other lines too. A rendered diff of the wired tree was NOT run: UNVERIFIED beyond the record.
- **(iv) After U12: the English or Christian office words that still print as fallback** (cards on the wired tree).

| word | cards | by culture | by tier | proposed neutral (127's office rows) |
|---|---:|---|---|---|
| Alderman | 39 | every culture but germanic and south_asian (they have a guild row) | town | "Guild Councillor" |
| Burgomaster | 30 (**17 germanic, its own word: stays**) | latin 2, celtic 1, norse 2, east_asian 1, mesoamerican 1, steppe 3, greek 3 | town 21, city 6, metropolis 3 | "First Merchant" |
| Lord Mayor | 16 | mesoamerican 6, south_asian 10 | city 7, metropolis 9 | KEEP with Mayor (D7), or "High Mayor" |
| Mayor | 11 | mesoamerican 5, south_asian 6 | town | KEEP (D7) |
| Lord Burgomaster | 7 | latin 2, celtic 2, mesoamerican 1, greek 2 | city | "High Merchant" |
| Doge | 2 | germanic 1, celtic 1 | metropolis | "First Senator" |
| Reeve | 2 | latin 2 | village | "Elected Overseer" |
| (plain English, kept) | | Elder 254, First Magnate 89, Master of the Guilds 81, Household Elder 63, Warden of the Council 19, Archmage of the Senate 17, Headman 16, … | | KEEP |

- **The cure of (iv):** the neutral words go into `officeTitles.js :: OFFICE_TITLES` (today's fallback, BIRTH, moving only these cards' towns), or a culture row is filled where a sourced word exists (TITLES-2's law: never a guessed word).
- **U12's own build is the chair's to rule.** It is the writer plus about 22 matchers to `officeWordInfo`, SEAT-4 item 39's band arm, and the goldens the 758 births move (the owner's to sign).

## 6. THE INSTRUMENTS (`tools/`, all docs only)

- `size-run.sh`, `size.owner.render.jsx`, `size.player.render.jsx`, `walk.shared.mjs`, `birth.shared.mjs`: the render (the pilot's).
- `census.words.mjs`: the 91 words.
- `census-analyze.mjs`: the census reader.
- `u12-births.mjs`, `u12-run.sh`, `u12-diff.mjs`: the U12 measure, plus the case-blind attribution (ATTRIB=1).
- **Not committed, kept in the session's scratch:** the 3,600 render rows, the 2 × 1,800 birth rows, and the scratch tree. Each one is rebuilt by its command.
