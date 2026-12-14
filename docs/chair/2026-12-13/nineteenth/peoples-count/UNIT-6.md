# PEOPLES COUNT 1, unit 6: the size of one culture

Read on `51b1991ab269`. NOTHING OF THIS UNIT IS ORDERED BUILT; it is for the owner before anything is.

## (i) What a twelfth culture must hold to stand as the eleven stand

THE TABLES (unit 1; the count is the eleven's middle value; "at the bar" is unit 3's proposal for one people)

| file | key | to fill | at the bar |
|---|---|---|---|
| `src/data/namingData.js` | settlementPrefixes, settlementSuffixes | 30 and 30 | the same |
| `src/data/namingData.js` | maleNames, femaleNames | 100 and 85 | 70 and 70 |
| `src/data/namingData.js` | surnames | 82 | 60, or none where the second part is the father's name |
| `src/data/namingData.js` | titles; name; description | 27; 1; 1 | the same (the 27 print nowhere today, unit 7) |
| `src/data/cultureOfficeTitles.js` | the offices' own titles | 23 cells, 9 words | the same, or none: an absent cell falls to the base ladder, and no call reads the table with a culture today |
| `src/data/faceHonorifics.js` | honorifics by face | 4 faces | the same |
| `src/data/cultureProfiles.js` | the profile, and the twins of its lines | key, label, scope, 17 lines; a twin for each line a test pairs | the same |
| `src/data/arrivalProse.js` | ARRIVAL_PEOPLE | 8 lines | the same |
| `src/data/traditionCorpus.js` | TRADITION_CULTURE_FLAVOR | 3 words | the same |
| `src/generators/demandProfile.js` | FACTION_DEMAND, six factions | 18 goods | the same |
| `src/domain/summary/settlementQuickGuide.js` | SCOPE_PHRASE, INLAND_SCOPE_PHRASE, QUICK_GUIDE_SIBLINGS | 2 phrases and their siblings | the same |
| `src/generators/stapleOf.js` | STAPLE_LEANINGS | a row only if it leans off bread grain | the same |

IN ALL, ABOUT 415 ENTRIES TO RESEARCH AND WRITE FOR ONE CULTURE AT TODAY'S MIDDLE (327 names and name halves, 88
words and lines), about 350 at the bar.

THE PLACES IN THE CODE THAT GAIN A ROW: `src/data/worldFactOptions.js:46` (`CULTURES`, which the gallery, the editor's
pool and the seed's draw read); `src/domain/facts/factVocabulary.js:189`; `src/domain/resolveCulture.js:23` (a doc
line); `src/domain/display/churchWordCultures.js:12` (only for a culture whose houses take the church's words); the
compendium's generated file, made again. THE CREATE PAGE'S CHOOSER (`src/components/ConfigurationPanel.jsx:370`) lists
the profiles and gains its row with the profile.

THE TESTS AND STORED FIGURES: 15 test files spell out all eleven ids (among them the stored census of the Create page,
the golden master, the prose manifest golden, the cartography corpus, the culture-true grid, the offices' and the
honorifics' own tests); 39 read the list and follow it; the golden corpus (`tests/helpers/goldenMasterCorpus.js`)
crosses every culture with six sizes and seven terrains, so A TWELFTH CULTURE ADDS 42 GOLDEN ROWS, and every golden
and stored figure keyed by culture is the owner's signing.

DOES A TWELFTH ID MOVE ANY TOWN THAT STANDS? YES. A town whose culture was left to the seed draws it by
`rng.pick(CULTURES)` (`src/generators/steps/resolveConfig.js:166`): with twelve ids the same draw lands on another
culture for most seeds, and the town is another town. A "mixed" town draws each name's culture from the naming table's
keys (`src/generators/npcGenerator.js:221`): its names move too. A town born with its culture named does not move.

## (ii) The East-Asian-inspired culture made two, as ruled (the mainland keeps the id; the islands' culture is new)

From unit 2, entries (clean in brackets):

| list | the mainland keeps (Chinese, Korean) | moves to the islands (Japanese) | Filipino or Vietnamese |
|---|---|---|---|
| place halves | 58 of 60 | 2 ("Kita", "Nishi") | 0 |
| men's names | 68 Chinese (56), 19 Korean syllables | 23 (13) | 0 |
| women's names | 43 Chinese (36), 13 Korean (4) | 28 (7) | 0 |
| family names | 45 Chinese (45), 20 Korean | 19 (0: few bore one before the modern age) | 0 |
| the 27 titles | 27 (Chinese) | 0 | 0 |
| offices' own titles | 0 | 22 cells (Japanese) | 0 |
| honorifics | 0 | 1 face, "Daimyo" | 0 |
| profile, arrival lines, flavour, demand, guide | all, written for the whole | none of its own | none |

WHAT EACH HALF THEN LACKS AGAINST THE BAR: THE MAINLAND, Chinese: 14 men, 34 women, 15 family names, and its offices
and honorific (it keeps none; they fall to the plain words); Korean stays a candidate. THE ISLANDS: nearly a whole
culture: 58 place halves, 57 men, 63 women, a short list of clans' names, 27 titles, the honorific's other faces, and
every line of the profile, the arrival, the flavour, the demand and the guide (about 120 words and lines), plus a
staple leaning; the Filipino half has nothing and its stock is doubtful (unit 4).

## (iii) The two African-inspired cultures of N-76 point 2: THE SIZE ALONE

| figure | West-African-inspired | East-African-inspired |
|---|---|---|
| entries to research for its first people, at the bar (names 260, words and lines 88) | about 350 | about 350 |
| for each further people of it (names only) | about 260 | about 260 |
| places in the code | the 5 of (i), and the tables of (i) | the same |
| tests to move | the 15 that spell the ids, the 42 golden rows each, every golden and figure keyed by culture | the same |
| the staple's tables needing rows | `src/generators/stapleOf.js` (STAPLE_GRAINS, STAPLE_LEANINGS, LIVES_ON_WORDS, BREAD_NOT_FIRST_LINES, BREAD_SHARE_ROWS), `src/domain/foodways.js` (the grain phrases' twins), `src/data/supplyGoods.js` (each good's kind), `src/generators/demandProfile.js` (FACTION_DEMAND), the food's display words (`src/domain/display/tradeListDisplay.js` HARVEST_CROP_GOOD) | the same |

Both are also the only additions that move the seed's draw twice and need staples the engine does not hold: the
three grains it knows are bread grain, rice and maize. No row is proposed.
