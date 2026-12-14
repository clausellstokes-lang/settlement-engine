# PEOPLES COUNT 1, unit 1: every table under `src` that holds words by a culture's id

Measured on `51b1991ab269faefeda0b3429f4af6849da5e4e3` (the join's tip at seating), by searching `src` for the eleven
ids and for their keys, not from the start file's list. The counts by culture, key by key, are in
`UNIT-1-TABLES.tsv` (made by `scripts/unit1-tables.mjs`; the last column is the eleven's middle value).

## The tables of words (counts by culture: germanic, latin, celtic, arabic, norse, slavic, east_asian, mesoamerican, south_asian, steppe, greek)

| file | key | what it holds | count by culture |
|---|---|---|---|
| `src/data/namingData.js` | `NAMING_DATA[c].settlementPrefixes` | first halves of a settlement's name | 30 in each |
| `src/data/namingData.js` | `NAMING_DATA[c].settlementSuffixes` | second halves of a settlement's name | 30 in each |
| `src/data/namingData.js` | `NAMING_DATA[c].maleNames` | men's given names | 119, 111, 94, 111, 100, 110, 110, 81, 100, 90, 89 (middle 100) |
| `src/data/namingData.js` | `NAMING_DATA[c].femaleNames` | women's given names | 103, 85, 80, 87, 86, 89, 84, 73, 90, 68, 82 (middle 85) |
| `src/data/namingData.js` | `NAMING_DATA[c].surnames` | family names, clans, nisbas, patronymics | 96, 84, 88, 68, 67, 91, 84, 67, 82, 62, 68 (middle 82) |
| `src/data/namingData.js` | `NAMING_DATA[c].titles` | 27 role words (mayor, guild, priest, ... sorcerer) | 27 in each |
| `src/data/namingData.js` | `NAMING_DATA[c].name`, `.description` | the culture's label and one line | 1 and 1 in each |
| `src/data/cultureOfficeTitles.js` | `CULTURE_OFFICE_TITLES[c][family][tier]` | the offices' own titles (a word, or a man's and a woman's) | cells filled: 23, 26, 18, 28, 22, 31, 22, 18, 28, 23, 20 (middle 23); distinct words: 14, 19, 9, 12, 8, 13, 8, 7, 14, 8, 8 (middle 9); family by family in the tsv |
| `src/data/faceHonorifics.js` | `FACE_HONORIFICS_BY_CULTURE[c][face]` | the honorific a person's face takes | faces filled: 1, 5, 4, 9, 5, 8, 1, 3, 4, 4, 3 (middle 4) |
| `src/data/cultureProfiles.js` | `CULTURE_PROFILES[c]` | the profile: key, label, scope, and eight lists (built form, civic pattern, exchange, foodways, sacred life, defence, social texture: 2 each; architectural details: 3) | the same in each |
| `src/data/cultureProfiles.js` | `CULTURE_LINE_SIBLINGS` | twins of the profiles' lines, keyed by the line's text, not by id | follows the profiles |
| `src/data/arrivalProse.js` | `ARRIVAL_PEOPLE[c]` | lines of the people met on arrival | 7, 7, 7, 8, 8, 8, 8, 8, 8, 8, 8 (middle 8) |
| `src/data/traditionCorpus.js` | `TRADITION_CULTURE_FLAVOR[c]` | three words that flavour a tradition's name | 3 in each |
| `src/generators/demandProfile.js` | `FACTION_DEMAND[faction][c]` | the goods each of six factions wants, by culture (the staples and food words of the demand) | six factions, 3 goods each, in each |
| `src/domain/summary/settlementQuickGuide.js` | `SCOPE_PHRASE[c]`, `INLAND_SCOPE_PHRASE[c]`, `QUICK_GUIDE_SIBLINGS` | the quick guide's line of what the culture is built around | 1 each, the siblings keyed by the phrase |
| `src/generators/stapleOf.js` | `STAPLE_LEANINGS` | the staple a culture leans to | 3 of 11 keyed (east_asian rice, south_asian rice, mesoamerican maize); the rest fall to bread grain |

NOT FOUND keyed by a culture's id under `src`: the houses' own words (no table of a house's culture name is keyed by
id on this tree; the names' lane holds the door, read in unit 7), the naming rules (code, not a table: unit 3 reads
them), the holders' forms of a title (`src/data/holderTitleForms.js`, `src/data/officeHolderForms.js`: keyed by title,
not by culture), the food words beyond the demand table (keyed by staple, not culture).

## The places in the code that name the eleven ids (each would gain a row for a twelfth)

| file | line | what |
|---|---|---|
| `src/data/worldFactOptions.js` | 46 | `CULTURES`, the canonical list of eleven; the Create page's and the gallery's chooser and the editor's pool read it |
| `src/generators/steps/resolveConfig.js` | 166 | `rng.pick(CULTURES)`: a town whose culture is left to the seed draws from that list |
| `src/domain/facts/factVocabulary.js` | 189 | the culture's admitted values |
| `src/domain/resolveCulture.js` | 23 | the doc line naming the eleven |
| `src/domain/display/churchWordCultures.js` | 12 | the six cultures whose house word is the church's |
| `src/domain/compendium/generated/compendiumData.generated.js` | 280 to 290 | the compendium's list, generated |
| `src/components/gallery/galleryUtils.js` | 29, 34 | the gallery's options, from `CULTURES` and the profiles' labels |
| `src/domain/edit/pools.js` | 203 | the editor's pool, from `CULTURES` |
