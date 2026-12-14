# AFRICA WEST RESEARCH 1: THE MEASURE (step 1)

Written 16:10 UTC on 2026-12-14, on the lane's base `becc57644ed6e3ec8a98a6e21ae3eac06669c66b` (the join's tip). Read
on my own tree, the Arabic-inspired culture taken as the one culture followed through every level; the name forms,
which are not yet on the join's tree, read on their own lane (`lane/name-forms-c-2026-12-14` at `289380fc2298`), read
only. Nothing of the product is changed by this seat.

## THE LEVELS AT WHICH A CULTURE IS HELD, BY FILE

| # | Level | File and key | The shape a culture fills | My file |
|---|---|---|---|---|
| 1 | Given names | `src/data/namingData.js :: NAMING_DATA[culture]` `.maleNames`, `.femaleNames` | two flat lists (Arabic-inspired: 111 men, 87 women) | `<people>.tsv` |
| 1b | Second names | the same, `.surnames` | one flat list (68) | `<people>.tsv` (list `second`, only where the people's rule draws from a list) |
| 1c | A row's pools | `src/data/people/nameFormPools<Culture>.js` (name forms lanes, not on the join yet) | men; women; the own trade's word by face title; place words that make an origin byname; the families', tribes', houses' names (an authored closed list); titles of reign; honorifics; nicknames in plain English; the grounds of each authored word | `<people>.tsv`, `NAMING-RULES.md` |
| 2 | The name forms' row | `src/data/people/nameFormRows.js` (forms with columns kin / later / before / woman; standings sovereign, noble, servant, high, bishop, middling, country with weights; the one name alone by tier; the woman's ending; marks of a generation; a sovereign's numbers; a guard) and `src/data/people/nameForms.js :: NAME_PART_DECLARATIONS` (particles and what each reads: father, place, byname, house; marks; numbers; given names of two words) | one row a culture, and its declarations | `NAMING-RULES.md` |
| 3a | Titles of offices, by family and size | `src/data/cultureOfficeTitles.js :: CULTURE_OFFICE_TITLES[culture]` | 13 families (sovereign, appointed, headman, council, assembly, elders, merchant, guild, faith, military, arcane, underboss, crime_boss) by 6 sizes; the faith row is always absent; no culture holds a criminal row; an absent cell falls back | `TITLES.tsv` |
| 3b | Titles by role | `src/data/namingData.js :: NAMING_DATA[culture].titles` | 27 role keys (mayor, guild, priest, guard, lord, lady, merchant, sage, wizard, inquisitor, master, captain, archmage, templar, harbor_master, overseer, magistrate, clerk, healer, banker, guild_master, tax_collector, fence, smuggler, council, alchemist, sorcerer) | `TITLES.tsv` |
| 3c | A face's honorific | `src/data/faceHonorifics.js :: FACE_HONORIFICS_BY_CULTURE[culture]` | keyed by the face's stored title; 21 titles carry a culture's cell somewhere (the lord, the headman, the eldest, the village elder, the governor, the royal governor, the occupying governor, the monarch, the mayor, the priest, the elder priest, the high priest, the abbot, the senior abbot, the archdruid, the grove elder, the garrison commander, the commander, the war-leader, the watch commander, the watch captain) | `TITLES.tsv` |
| 4a | The houses' own words | `src/data/houseNamesByCulture.js :: HOUSE_NAMES_BY_CULTURE` | 75 rows keyed by the house's stored name, one column a culture; an absent cell prints the plain name | `HOUSES.tsv` |
| 4b | The lines a renamed house needs | `src/data/houseNameLinesByCulture.js` | culture to phrase twins (stored fragment, the culture's line) | named for the builder in `HOUSES.tsv` notes; no lines written |
| 4c | A face's role word after a renamed house | `src/data/houseRoleWordsByCulture.js` | culture to stored face title to role word | `HOUSES.tsv` (a column) |
| 5 | The words of a faith's houses | `src/domain/display/churchWordCultures.js :: CHURCH_WORD_CULTURES` (the six European cultures keep the church's words), `src/domain/display/churchLinesElsewhere.js` | a culture outside the six prints the neutral words with no row of its own | none: a new culture is outside the six and prints the neutral words; a house of a faith keeps the plain name |
| 6 | The halves of place names | `src/data/namingData.js :: settlementPrefixes`, `settlementSuffixes` | 30 and 30, joined with no space (`npcGenerator.js :: generateSettlementName`); a prefix may end in a hyphen | `PLACES.tsv` |
| 7a | The staple grain | `src/generators/stapleOf.js :: STAPLE_GRAINS` (a CLOSED list: bread grain, rice, maize), `STAPLE_LEANINGS` (culture to grain; a culture not named leans to bread grain), `RICE_WET_TERRAINS` | a culture names one grain of the three | `STAPLES.md` |
| 7b | What the table eats | `src/data/cultureProfiles.js :: foodways` (two sentences), `src/data/foodwaysPrintSiblings.js` (a sentence's twin where it presumes) | sentences | `STAPLES.md` |
| 7c | The goods each faction wants | `src/generators/demandProfile.js :: FACTION_DEMAND` | 6 factions (government, economy, military, religious, magic, criminal) by 3 goods | `STAPLES.md` (food goods) and `PROFILE.md` (the rest) |
| 8 | The profile | `src/data/cultureProfiles.js` | label, scope, builtForm, civicPattern, exchangePattern, sacredLife, defensePattern, socialTexture, architecturalDetails, institutionBias | `PROFILE.md` |
| 8b | Arrival lines of the people | `src/data/arrivalProse.js` (keyed by culture) | about ten short scenes | `PROFILE.md` (the facts a writer would draw on; no lines written) |
| 8c | Flavour words | `src/data/traditionCorpus.js :: TRADITION_CULTURE_FLAVOR` | 3 adjectives | `PROFILE.md` |
| 8d | The scope phrase and the article | `src/domain/summary/settlementQuickGuide.js` (one phrase a culture; "a" or "an" by label) | one phrase | `PROFILE.md` |
| 9 | The vocabulary of keys | `src/data/worldFactOptions.js :: CULTURES`, `src/domain/facts/factVocabulary.js :: CULTURE_WORDS`, `src/domain/resolveCulture.js`, the generated compendium | the key itself | none: the builder's (N-145 point 8 (c) signs the two new values) |

## WHAT THE MEASURE CHANGES IN MY BRIEF

- (a) A NINTH FILE, `PROFILE.md`, for levels 7c (beyond food), 8, 8b, 8c and 8d, which the start file's A to G do not
  name and the measure shows a culture holds. Facts with sources a builder draws on; I write no product sentence.
- (b) THE STAPLE GRAIN IS A CLOSED LIST OF THREE, and the West's staple grains in the age (millet, sorghum, the African
  rice, fonio) are none of them but one in part (rice). This is the "new staples in the engine" N-76 point 2 named. I
  propose nothing of the engine: `STAPLES.md` says what grew where, against the list as it stands.
- (c) THE FAITH'S HOUSES NEED NO ROW: a new culture is outside the six that keep the church's words, so it already
  prints the neutral words. A house of a faith keeps the plain name (the start file).
- (d) THE NAME FORMS ROW IS RULES, NOT LISTS (the start file, C): `NAMING-RULES.md` gives each people's rule in the
  row's own terms (forms, standings, the one name alone, the woman's form, marks, particles) so a builder can fill a
  row, with no shares invented: where the age gives no share, it says so.
