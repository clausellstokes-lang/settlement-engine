# CULTURES WIRE 1: STATE

Lane `lane/cultures-wire-2026-12-21`, cut from `lane/names-wire-2026-12-21` at `3989844f825441ea3c6f7678d875c1dae6d8e12a`
(names-wire stood there at the start). Sources: `lane/cultures-2026-12-21` at `0983f75319965abff7d4d1706d54520c8350e363`.
Keys: `west_african` ("West-African-inspired"), `east_african` ("East-African-inspired").

## RED ON THE BASE (before anything was touched, 19:47 UTC)

- `tests/data/namingDecontamination.test.js` "pool sizes are preserved": east_asian femaleNames is not 84 (the names-wire
  lane's own wiring; not this lane's).
- `tests/generators/people/namesOffered.test.js` "every name the maker makes lies inside what is offered" and "the editor's
  pool reads it": both time out at 20 s on the base itself (359 s and 296 s, measured in a base worktree, 20:40 UTC).

## THE MEASURE (step 0, on the base)

| # | holds a culture | file :: table | a key it lacks | this lane |
|---|---|---|---|---|
| 1 | the random draw | `src/data/worldFactOptions.js :: CULTURES` (11, by `rng.pick`) | n/a | NOT CHANGED (ruling a) |
| 2 | the form's choice | `src/components/ConfigurationPanel.jsx` over `CULTURE_PROFILE_KEYS` (profile order) | not offered | grows by the two profiles |
| 3 | the gallery filter, labels | `src/components/gallery/galleryUtils.js :: CULTURE_OPTIONS, CULTURE_LABELS` (from CULTURES) | not offered; label prints the key | a chosen list: the 11 then the two |
| 4 | the editor's culture pool | `src/domain/edit/pools.js 'worldFact.culture'` (CULTURES) | not offered | the chosen list |
| 5 | the profile | `src/data/cultureProfiles.js :: CULTURE_PROFILES` | `resolveCultureProfileKey` -> 'mixed' | two profiles |
| 5b | the blend's two draws | same, `materializeCulturalIdentity` picks over `CULTURE_PROFILE_KEYS` | n/a | held to the 11 (a stored mixed town must not move) |
| 6 | given names, second names, town halves, role titles | `src/data/namingData.js :: NAMING_DATA` | -> germanic | two entries |
| 6b | the blend's name draw | `src/generators/npcGenerator.js :: CULTURE_KEYS` (keys of NAMING_DATA) | n/a | held to the 11 |
| 7 | the name forms | `src/data/people/nameFormRows.js`, `src/generators/people/nameMaker.js` | today's rule (given + second) | two rows; the West in two blocks (Hausa, Yoruba) keyed by the birth |
| 8 | office titles by size | `src/data/cultureOfficeTitles.js :: CULTURE_OFFICE_TITLES` | base ladder / today's | the plain entry (its walker demands a row with `sovereign`) |
| 9 | face honorifics | `src/data/faceHonorifics.js :: FACE_HONORIFICS_BY_CULTURE` | the registry | nothing: each people's title stands before the name, in the maker |
| 10 | house words | `src/data/houseNamesByCulture.js` | the stored label | the faith's three cells; the highland's two |
| 10b | renamed houses' lines, role words | `houseNameLinesByCulture.js`, `houseRoleWordsByCulture.js` | none / the stored | written only where 10 renames |
| 10c | the door's culture list | `src/domain/display/churchLinesElsewhere.js :: EVERY_CULTURE` (by hand) | a form not listed | the two keys (the security case's list) |
| 11 | church words | `src/domain/display/churchWordCultures.js` (six European) | neutral words | nothing |
| 12 | staple | `src/generators/stapleOf.js :: STAPLE_LEANINGS` | bread grain | nothing (ruling 5) |
| 13 | faction goods | `src/generators/demandProfile.js :: FACTION_DEMAND` | to be read at the build | where a table must hold |
| 14 | arrival lines | `src/data/arrivalProse.js` | to be read at the build | the profile's lines |
| 15 | traditions' words | `src/data/traditionCorpus.js :: TRADITION_CULTURE_FLAVOR` | to be read at the build | three words |
| 16 | quick guide's scope | `src/domain/summary/settlementQuickGuide.js` | to be read at the build | one line, its article |
| 17 | fact vocabulary | `src/domain/facts/factVocabulary.js :: CULTURE_WORDS` | n/a | the two keys |
| 18 | the compendium | `scripts/generate-compendium-data.mjs`, its generated file | n/a | NOT BUILT (not named) |

WALKER CASES THAT PIN THE COUNT OR THE LIST (re-aimed, a file a commit): `tests/components/gallery/facetAlignment.test.js`
(CULTURE_OPTIONS 11), `tests/data/cultureOfficeTitles.test.js` (11 keys), `tests/domain/cultureProfiles.test.js` (11),
`tests/domain/editPools.test.js` (culture pool 11), `tests/domain/settlementQuickGuide.test.js` (11, and its scope
digest), `tests/pdf/headlinesStanding.walker.test.js` (its own list of 11, read at the build). 109 test files read a
culture list; the rest walk it without a count and are run by name at each step.

## RED AND WHY (on the tip)

- `tests/property/generatorGoldenMaster.test.js` "covers the full corpus": the corpus (`tests/helpers/goldenMasterCorpus.js`)
  walks CULTURE_PROFILE_KEYS, so it gains the West's 42 rows and the East's 42 (609 rows). THE CHAIR'S RULING (21:2x UTC): the
  corpus stays whole; the 84 new rows are recorded at the program's one re-record at the end, as new rows only; until then
  this case stays red here. MEASURED (a hash of every existing row on the base and on the tip): after the West, 525 of 525
  byte for byte the same; after the East, 525 of 525 the same. No stored town moves.
- "byte-identical to the golden master": red on the base already (the lane's unsigned goldens), the same 525 rows listed.
- namingDecontamination and namesOffered: as RED ON THE BASE.

## THE SAMPLES (step 3; forged at the tip, a town each, its culture chosen, `settType` town, `DEFAULT_CONFIG` otherwise)

Pictures, 390 wide (the page's top above its people, the WORLD tab's NPCs): `docs/chair/2026-12-21/twenty-fifth/cultures-wire/samples/hausa.png`, `yoruba.png`, `highland.png`.
Text as forged, the first twelve persons with their roles, and the culture's lines as they print: the `.txt` beside each.
The ruler: none of the three towns holds a sovereign house; each is governed by its mayor's or aldermen's face (Garin-kuka:
Baiwa daughter of Shekarau, Mayor; Ile-pupa: Motunrayo Adunni, Alderman; Endagebeya: Samra Krestos son of Takla Hawaryat,
Mayor), so no people's title prints in them. The titles before a name are held by `culturesAfrican.test.js` instead.
The food line prints the engine's own food sentence before the culture's (the record's food model), as in every culture.

```
PEOPLE hausa; seed "sample-west-2"; culture west_african; tier town
TOWN: Garin-kuka
  Baiwa daughter of Shekarau (Mayor)
  Nuhu son of Danjuma (the watch captain)
  Danasabe son of Nuhu (the dean)
  Maitama son of Dogo (the harbour master)
  Lamis daughter of Abdulahi (the cooper)
  Shekarau son of Umaru (the smelt master)
  Maitama son of Abubakar (the cartographer)
  Danladi son of Abubakar (the charter master)
  Maryamu daughter of Danlami (the master of the hunt)
  Dogo son of Danlami (the senior craft-guild master)
  Mariamma daughter of Umaru (the wharfinger)
  Saratu daughter of Balarabe (the granary reeve)
LINES: label West-African-inspired; scope: Walled towns of earth, their compounds and markets, under a ruler and a council of titled officers.
  built: An earth wall pierced by gates closes the town, its compounds, and its market.
  civic: A ruler governs with a council of titled officers, each office holding its own place in the council's order.
  exchange: Kola travels north from the forest, and salt, cloth, and copper come south in return.
  food: The herds' milk and mutton and fish from the local waters anchor the table. Cowpeas, dried fish traded inland, and milk and meat from the herders round out the table.
  sacred: Household shrines and the town's shrines keep the rites of the gods, each tended by its own keepers.
  defence: Bowmen muster from the quarters, and horsemen ride out where the open country allows.
  social: Praise names spoken aloud carry a person's standing and the deeds of their family.
  detail: compound walls of red earth enclose shaded yards

PEOPLE yoruba; seed "sample-west-0"; culture west_african; tier town
TOWN: Ile-pupa
  Taye Adio (the watch captain)
  Motunrayo Adunni (Alderman)
  Talabi Asake (the smelt master)
  Akinleye Ajani (the dean)
  Talabi Ajike (the grove elder)
  Talabi Abike (the granary reeve)
  Abeni Arike (the warehouse factor)
  Ajayi Adio (the tavern keeper)
  Abeni Abebi (the house boss)
  Adisa Adigun (the bowyer)
  Ojo Ariyo (the senior craft-guild master)
  Taiwo Atunke (the innkeeper)
LINES: label West-African-inspired; scope: Walled towns of earth, their compounds and markets, under a ruler and a council of titled officers.
  built: Rooms of earth, round and square, gather around the open yard of each household's compound.
  civic: The titled officers advise the throne and, when they must, stand against it.
  exchange: Kola travels north from the forest, and salt, cloth, and copper come south in return.
  food: What it puts on the table itself is the day's catch.
  sacred: The past is kept in words spoken aloud, and those who keep a family's words are honoured guests.
  defence: Bowmen muster from the quarters, and horsemen ride out where the open country allows.
  social: Praise names spoken aloud carry a person's standing and the deeds of their family.
  detail: compound walls of red earth enclose shaded yards

PEOPLE highland; seed "sample-east-0"; culture east_african; tier town
TOWN: Endagebeya
  Samra Krestos son of Takla Hawaryat (Mayor)
  Egzi Kebra daughter of Giyorgis (the dean)
  Walatta Dengel daughter of Tasfa Seyon (the granary reeve)
  Lazab Warqa daughter of Zamikael (the master butcher)
  Egzi Kebra daughter of Walda Maryam (the post's master)
  Amata Giyorgis daughter of Tomas (the beast master)
  Amata Giyorgis daughter of Awsabyos (the watch captain)
  Walda Giyorgis (the miller)
  Rom Ganayala daughter of Walda Giyorgis (the innkeeper)
  Tesfaye son of Bekele (the tavern keeper)
  Walatta Dengel daughter of Filpos (the carriers' master)
  Asmeret daughter of Abebe (the apothecary)
LINES: label East-African-inspired; scope: Round thatched houses on the hillsides, weekly markets, and a royal court that travels between strongholds.
  built: Round houses of stone or wattle, under conical roofs of thatch, gather on the hillside.
  civic: An appointed governor rules the district, and the village's quarrels go first to the elders' judgement.
  exchange: A weekly market trades grain, cloth, and bars of rock salt.
  food: Its own food is cheese and smoked meat from the grazing herds.
  sacred: Fasting days and feast days order the year, and the great holy days gather everyone.
  defence: The strong place is a flat-topped mountain, hard to climb and easy to hold.
  social: Land is held for service, and a person is known by the father's name.
  detail: conical thatched roofs crowd the slope
```

## BUILT

- the measure: `66dfb563e1`.
- THE WEST (step 1): `f745e1b986` the key `west_african`, its label, profile's lines and tables, the chosen list (ruling a;
  `tests/generators/culturesChosenOnly.test.js`, 3 of 5 red on the base); `3da32b5c4e` the Hausa and the Yoruba from `wire/`
  (`tests/generators/people/culturesAfrican.test.js`, red on the base: its module absent); the maker in
  `src/generators/people/africanName.js` (nameMaker.js stays under its 800 lines); re-aims `50b117bb7f` to `c1ebaaffa0`;
  the row type's two fields `301c988a9b` (pushed).
- THE EAST (step 2): `33ad6cf493` the key `east_african`, its label, profile's lines, tables, the highland's two houses (Katama the
  royal seat, Gebeya the market square), the faith's shrine cells; `04d36ed35e` the highland people from `wire/` (49 and 6 men, 15
  and 2 women; one class a name, ruling 4; Negus at a city, Negusa Nagast at a metropolis, a man's alone; Azmach the
  commander; the town Adi-, Amba-, May-, Enda- with "gebeya"); re-aims 1d665a1258, 322b6a8fd7, 6360e1e9b4, 6ba2b469b4, be167878bc, c4beb7a097.

## NOT FOUND

- No atlas was read for a joined West town name: only "Okiti-pupa" (the research's one named whole) is refused.

## NOT BUILT

- The compendium's culture list (`scripts/generate-compendium-data.mjs`): not named in the order.
- The Mande, the coast, the Nile people (the chair's rulings 1 to 3).

## FOR STRIKING (old beside new, one line each)

- The Hausa second part: "Umaru, son of Dauda" (OWNER-CULTURES.md) prints "Umaru son of Dauda": the name reader splits on
  spaces, and a comma would break every reading of the given name.
- Where a second part is needed: the father's always, but a countryfolk person whose given name no one of the town bears
  bears it alone (no source gives a share).
- The two peoples share a West town half and half (no source gives a share); keyed by the town's birth under 'people'.
- The Hausa pair within a class (DATED with DATED), as the owner's twelve examples show; ruling 4 named the highland only.
- The Yoruba given name is drawn from the rows not marked oriki; the praise name from the oriki of the sex; the ruler and
  the council's first bear the title and the given name alone ("Oba Ajayi", "Bashorun Kolade"), the headman and the
  governor the whole ("Baale Idowu Adigun").
- The people's title stands in the name (by the face's title: the lord, the monarch, the headman, the mayor, the first
  councillor, the governor, the royal governor), not in the culture-keyed title tables (one culture, two peoples).
- The faith's houses print "Shrine", "Shrines", "Access to a shrine" (the chair's ruling (b)); the research's second
  sitting had "Temple". Their two lines twinned with "shrine".
- The faction goods' magic row: "Rare herbs and roots" (the plain entry; the table otherwise falls to the Latin row).
- The East's ruler's title only at a city (Negus) and a metropolis (Negusa Nagast), as the rows size them; below, the plain
  word. A woman sovereign bears no title (the rows: "Negest" not shown, the plain word).
- The East's two parts: no comma ("Abebe son of Kebede"), as OWNER-CULTURES.md writes it.
- The East's office table holds the plain entry, like the West's: its titles stand in the name, one rule for both cultures.

## SIGNED BY THE SEAT (re-aims; a file a commit)

- `tests/domain/cultureProfiles.test.js`: 11 -> 12 profiles; the West-African-inspired added.
- `tests/data/cultureOfficeTitles.test.js`: 11 -> 12 rows; the West's plain entry.
- `tests/domain/display/churchLinesElsewhere.test.js`: the Druid Circle row + `west_african: 'Grove Circle'`.
- `tests/domain/editPools.test.js`: the culture pool's source CULTURES -> CHOSEN_CULTURES; 11 -> 12.
- `tests/components/gallery/facetAlignment.test.js`: the facet and NAMING_DATA against CHOSEN_CULTURES; 11 -> 12; the
  data and domain lists still against the drawn eleven.
- `tests/domain/settlementQuickGuide.test.js`: 11 -> 12 (twice); the article list + "a West-African-inspired"; the scope
  digest 05b9e6d78861 -> 88e0e1bf1cd4 (the West's scope added).
- THE EAST, the same six files again, a commit each: 12 -> 13; the Druid Circle row + `east_african`; the article list +
  "an East-African-inspired"; the scope digest 88e0e1bf1cd4 -> abdc5f6d8e0a.

## RESUME PLAN

1. Read the seating page (record branch, `docs/chair/2026-12-21/twenty-fifth/seats/SEAT-CULTURES-WIRE-1.txt`) and this file.
2. Steps 1 and 2, the West and the East: DONE (see BUILT). Pattern for the East: `nameFormPoolsAfrican.js` (pools),
   `nameFormRows.js` (a row; one people, so no blocks), `nameForms.js` (declarations: compoundGiven for two-word names),
   `namingData.js` (`blend: false`), `cultureProfiles.js` (+ CHOSEN_ONLY_CULTURES), `domain/worldFactOptions.js`.
3. Step 3, the samples: DONE (THE SAMPLES above). The whole order is built; the seat stands by.
4. Open: the golden corpus's 84 new rows wait for the program's one re-record (the chair's ruling). Tests: run by name. Tests: run by name; namesOffered is red on the base (timeouts).
