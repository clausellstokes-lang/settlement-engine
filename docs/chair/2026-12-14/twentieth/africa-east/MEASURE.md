# AFRICA EAST RESEARCH 1: STEP 1, THE MEASURE (the frame of the research)

Written 16:10 UTC on 2026-12-14, on `lane/africa-east-research-2026-12-14` at `becc57644ed6` (the join's tip, merge 45),
read-only. The culture measured is the Arabic-inspired (`arabic`), the nearest to this seat's in the frame and the one
whose name forms row is the newest. Every level a culture holds is listed by file, with its shape and the file of this
seat's that answers it. Nothing of the product is changed by this seat.

## THE LEVELS, BY FILE

| # | level | where it is held (file, key) | its shape for one culture | answered by |
|---|---|---|---|---|
| 1 | given names, by sex | `src/data/namingData.js` `NAMING_DATA.<culture>.maleNames`, `.femaleNames`; on the name forms lanes, a pools file a culture (`src/data/people/nameFormPools<Culture>.js` on `lane/name-forms-c-2026-12-14` at `289380fc2298`) | arabic: 112 and 89 in today's list; the row's own pools 90 and 72; THE BAR 70 a sex | `<people>.tsv` (lists `given-m`, `given-f`) |
| 2 | second names | `NAMING_DATA.<culture>.surnames`; on the name forms lanes the row's pools by kind (arabic: trades 15, parent's trade 15, home elsewhere 8, families 3, tribes 7, houses 5, titles of reign 6 and the woman's 1, honorifics 8, nicknames 3) | a closed, authored list a kind; never made by a rule (N-20 point 3 (d)) | `<people>.tsv` (list `second`, with its kind in the note) |
| 3 | the name's form and its rule | `src/data/people/nameFormRows.js` (name forms lanes): a row a culture: `forms` (each kind with `kin`, `later`, `before`, `woman`), `standings` (sovereign, noble, servant, high, bishop, middling, country), `alone` by tier, `womanEnding`, `marks`, `numbers`, `guard` | arabic not yet wired; germanic, norse, latin wired | `NAMING-RULES.md`, each people's rule in those columns, with its reasons |
| 4a | titles of offices, by family and size | `src/data/cultureOfficeTitles.js` `CULTURE_OFFICE_TITLES.<culture>`: thirteen families (sovereign, appointed, headman, council, assembly, elders, merchant, guild, faith, military, arcane, underboss, crime_boss) over six sizes (thorp to metropolis), a cell a word or a woman's and a man's pair; `null` keeps today's | arabic: 7 families | `TITLES.tsv` |
| 4b | the face's honorific | `src/data/faceHonorifics.js` `FACE_HONORIFICS_BY_CULTURE.<culture>`, over 212 faces of `FACE_HONORIFICS` | arabic: 13 faces; 21 faces are re-worded by some culture | `TITLES.tsv` |
| 4c | a renamed house's face's role word | `src/data/houseRoleWordsByCulture.js` | arabic: 7 rows ("the magistrate" to "the judge") | `TITLES.tsv` (the plain words) |
| 4d | titles stored by culture | `NAMING_DATA.<culture>.titles`, 27 keys | printed by no call today (N-115 point 10 (d)) | named in `TITLES.tsv`, not filled |
| 5 | the houses' own names | `src/data/houseNamesByCulture.js` `HOUSE_NAMES_BY_CULTURE[<stored name>].<culture>`, through the one door; the catalogue (`src/data/institutionalCatalog.js`) holds 282 distinct houses: Economy 80, Crafts 55, Religious 24, Government 20, Infrastructure 22, Defense 19, Criminal 22, Magic 11, Adventuring 6, Entertainment 16, Exotic 7 | 75 rows on this tree (96 on the second rows lane, merge 46); arabic: 28 cells | `HOUSES.tsv` |
| 6 | the words of a faith's houses and the lines a renamed house needs | `src/data/houseNameLinesByCulture.js` (phrase twins by culture); `src/domain/display/churchLinesElsewhere.js`; `src/domain/display/churchWordCultures.js` (the six European cultures keep the church's words; a town of the five others prints the neutral word) | arabic: one set of phrase twins | `HOUSES.tsv` (a faith's house keeps the plain name; which set the culture joins is for the chair) |
| 7 | the halves of a place's name | `NAMING_DATA.<culture>.settlementPrefixes`, `.settlementSuffixes`, joined with no space (`src/generators/npcGenerator.js` line 1308; `src/domain/worldPulse/settlementLifecycleKernel.js`; `src/domain/townCartography/cartographyWards.js`) | 30 first halves, 30 second halves | `PLACES.tsv` |
| 8a | the staple | `src/generators/stapleOf.js` `STAPLE_LEANINGS` (culture to one grain of the closed list: bread grain, rice, maize; every culture not listed leans to bread grain) | arabic: not listed, bread grain | `STAPLES.md` |
| 8b | what the table eats | `src/data/cultureProfiles.js` `.foodways` (two sentences), `src/data/foodwaysPrintSiblings.js` | arabic: two sentences | `STAPLES.md` |
| 8c | the goods each kind of power wants | `src/generators/demandProfile.js` `FACTION_DEMAND.<kind>.<culture>`, six kinds (government, economy, military, religious, magic, criminal), three goods each | arabic: 18 goods | `STAPLES.md` (the goods of the lands, with sources) |
| 9 | the culture's profile in prose | `src/data/cultureProfiles.js`: label, scope, builtForm, civicPattern, exchangePattern, foodways, sacredLife, defensePattern, socialTexture, architecturalDetails, institutionBias; `src/domain/summary/settlementQuickGuide.js` (one line); `src/data/arrivalProse.js` (about eight beats); `src/data/traditionCorpus.js` `TRADITION_CULTURE_FLAVOR` (three words) | arabic: about 25 sentences and three words | `PROFILE.md` |
| 10 | the stored choice itself | `src/data/worldFactOptions.js`, `src/domain/facts/factVocabulary.js`, `src/domain/resolveCulture.js` | one id a culture | none: a builder's (N-145 point 8 (c), signed by the chair) |

## WHAT THIS SETTLES FOR THE RESEARCH

- Levels 1 to 8 are the start file's A to G. LEVEL 9, THE PROFILE, is a level the start file does not name. It is answered
  in one file, `PROFILE.md`: the researched grounds for each field, a candidate line where the grounds carry one, each the
  chair's to rule and the owner's to strike. That is the cheaper of the two honest readings (the other being to leave it
  unresearched); named under SIGNED BY THE SEAT at the close.
- THE STAPLE'S CLOSED LIST holds three grains. The East's staples of the age (sorghum, finger millet, teff, ensete) are
  none of them. STAPLES.md says what grew where and sets it beside the closed list. It proposes nothing of the engine.
- THE PEOPLES under the culture are set by `PEOPLES.md`; a people's names, titles and rules of naming are its own (N-76
  point 1 (b)); the houses, the food and the plain words are the culture's.
