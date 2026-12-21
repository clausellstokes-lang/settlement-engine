# NAMES POOLS 1: STATE

Lane: lane/name-pools-2026-12-21, cut from lane/names-1-2026-12-20 at a54bbc1c. Research, documents only: no file under src, no test, nothing wired.

THE OWNER (about 05:55 UTC, 2026-12-21): "Expand every name pool to quadruple I would say." and "Names outside of English is encouraged but maintained with an English version of lettering like pinyin".

## Done by sha

- (this file and the table): see the commit that carries this line; each later push updates the list below.

## Per people: pools, today, target, reached

| people | file | pools in this round | reached | whole? |
|---|---|---|---|---|
| Arabic | arabic.md | NICKNAMES 3, FAMILIES 3, HOUSES 5, TRIBES 7, TRADES 14 | NICKNAMES 12, FAMILIES 12, HOUSES 14 (short: Bulliet 1972 names no other house that is not a town, dynasty, faith or lineage; al-Mikali held out as a dynasty), TRIBES 28, TRADES 56; most on one source (de Luna, Arabic Names from al-Andalus, 2008), marked | four of five whole |
| Celtic | celtic.md | BRITTONIC fathers 3, givens 7, CRAFT_KINDREDS 5, GREAT_KINDREDS 8, EPITHETS 12, KINDREDS 15 | in work | no |
| Steppe | steppe.md | CONSORT_CLANS 2, TRAITS 4, CLANS 20 | CONSORT_CLANS 4 (short: the other wife-giving houses are peoples), TRAITS 16 ("the Fool", "the Foul" flagged for the chair's tone check), CLANS 50 (short: Rashid al-Din's list not opened; Oghuz tribes not searched, the pool being Mongol) | one of three whole |
| Slavic | slavic.md | SEAT_ENDINGS 3, TRADE_SONS 8, SEAT_PREFIXES 15, FOUNDER_HOUSES 20, NICKNAMES 22 | in work | no |
| Germanic | germanic.md | DWELLINGS 8, NICKNAMES 26, TRADES 36 | in work | no |
| Latin | latin.md | SINGLE_WOMEN 6, SINGLE_MEN 12, FORENAMES 16, THIRD_NAMES_WOMEN 50, FAMILY_NAMES 59, THIRD_NAMES 63 | SINGLE_WOMEN 24, SINGLE_MEN 48, FORENAMES 17 (closed set: Caeso alone added), THIRD_NAMES_WOMEN 100 (only feminines found written; none built from a man's name), THIRD_NAMES 252, FAMILY_NAMES 236; many on one source, marked | four of six whole |
| Mesoamerican (Nahua block) | mesoamerican.md | BIRTH_ORDER 5, HIGH_BORN f 13, EVERYONE f 16, HIGH_BORN m 26, EVERYONE m 27 | in work | no |
| Norse | norse.md | ORIGINS 4, BYNAMES_WOMEN 39, BYNAMES 40, WOMEN 76, MEN 77 | in work | no |
| Greek | not begun | NEVER_ALONE f 22, m 27; KINDREDS 20 pairs | 0 | no |
| South Asian | not begun | PLACE_PREFIXES 20, PLACE_ENDINGS 30, MEN 58, WOMEN 63 | 0 | no |
| East Asian | not begun | namingData only (no row pool file) | 0 | no |
| all eleven | not begun | namingData.js: 55 lists, 3,555 names (target 14,220) | 0 | no |

Not quadrupled, being rules, calendars or exclusion lists rather than draw pools: *_HELD_OUT, *_NOT_FORMED, *_NOT_DRAWN, *_FAMOUS_ALONE, *_HOUSES_NOT_BUILT, *_PAIRS_OF_HISTORY, *_REGNAL, NORSE_RULER_BYNAMES, NORSE_GENITIVE, TZIN, DAY_NUMBERS (13) and DAY_SIGNS (20), ARABIC_HONORIFICS, SLAVIC_ENDINGS.

## Sources that opened

(filled per people at each push)

## The table: every pool as it stands at a54bbc1c

Counted by a script that imports src/data/namingData.js and every export of src/data/people/nameFormPools*.js and counts each array of strings (distinct count in brackets where it differs).

| people | file | pool | names today |
|---|---|---|---|
| germanic | namingData.js | settlementPrefixes | 30 |
| germanic | namingData.js | settlementSuffixes | 30 |
| germanic | namingData.js | maleNames | 118 |
| germanic | namingData.js | femaleNames | 103 |
| germanic | namingData.js | surnames | 96 |
| latin | namingData.js | settlementPrefixes | 30 |
| latin | namingData.js | settlementSuffixes | 28 |
| latin | namingData.js | maleNames | 110 |
| latin | namingData.js | femaleNames | 85 |
| latin | namingData.js | surnames | 84 |
| celtic | namingData.js | settlementPrefixes | 30 |
| celtic | namingData.js | settlementSuffixes | 30 |
| celtic | namingData.js | maleNames | 94 |
| celtic | namingData.js | femaleNames | 80 |
| celtic | namingData.js | surnames | 88 |
| arabic | namingData.js | settlementPrefixes | 30 |
| arabic | namingData.js | settlementSuffixes | 30 |
| arabic | namingData.js | maleNames | 111 |
| arabic | namingData.js | femaleNames | 87 |
| arabic | namingData.js | surnames | 68 |
| norse | namingData.js | settlementPrefixes | 30 (28 distinct) |
| norse | namingData.js | settlementSuffixes | 30 |
| norse | namingData.js | maleNames | 100 |
| norse | namingData.js | femaleNames | 86 |
| norse | namingData.js | surnames | 67 |
| slavic | namingData.js | settlementPrefixes | 30 |
| slavic | namingData.js | settlementSuffixes | 30 (22 distinct) |
| slavic | namingData.js | maleNames | 110 |
| slavic | namingData.js | femaleNames | 89 |
| slavic | namingData.js | surnames | 91 |
| east_asian | namingData.js | settlementPrefixes | 30 |
| east_asian | namingData.js | settlementSuffixes | 30 (28 distinct) |
| east_asian | namingData.js | maleNames | 110 (108 distinct) |
| east_asian | namingData.js | femaleNames | 84 |
| east_asian | namingData.js | surnames | 84 (82 distinct) |
| mesoamerican | namingData.js | settlementPrefixes | 30 |
| mesoamerican | namingData.js | settlementSuffixes | 30 |
| mesoamerican | namingData.js | maleNames | 81 |
| mesoamerican | namingData.js | femaleNames | 73 |
| mesoamerican | namingData.js | surnames | 67 |
| south_asian | namingData.js | settlementPrefixes | 30 |
| south_asian | namingData.js | settlementSuffixes | 30 |
| south_asian | namingData.js | maleNames | 100 |
| south_asian | namingData.js | femaleNames | 90 |
| south_asian | namingData.js | surnames | 82 |
| steppe | namingData.js | settlementPrefixes | 30 |
| steppe | namingData.js | settlementSuffixes | 30 |
| steppe | namingData.js | maleNames | 90 |
| steppe | namingData.js | femaleNames | 68 |
| steppe | namingData.js | surnames | 62 |
| greek | namingData.js | settlementPrefixes | 30 |
| greek | namingData.js | settlementSuffixes | 30 (29 distinct) |
| greek | namingData.js | maleNames | 89 |
| greek | namingData.js | femaleNames | 82 |
| greek | namingData.js | surnames | 68 |
| Arabic | nameFormPoolsArabic.js | ARABIC_FAMILIES | 3 |
| Arabic | nameFormPoolsArabic.js | ARABIC_HONORIFICS | 8 |
| Arabic | nameFormPoolsArabic.js | ARABIC_HOUSES | 5 |
| Arabic | nameFormPoolsArabic.js | ARABIC_MEN | 90 |
| Arabic | nameFormPoolsArabic.js | ARABIC_NICKNAMES | 3 |
| Arabic | nameFormPoolsArabic.js | ARABIC_PAIRS_OF_HISTORY | 19 |
| Arabic | nameFormPoolsArabic.js | ARABIC_REGNAL | 5 |
| Arabic | nameFormPoolsArabic.js | ARABIC_TRADES | 14 |
| Arabic | nameFormPoolsArabic.js | ARABIC_TRIBES | 7 |
| Arabic | nameFormPoolsArabic.js | ARABIC_WOMEN | 72 |
| Arabic | nameFormPoolsArabic.js | ARABIC_WOMEN_LISTED | 42 |
| Arabic | nameFormPoolsArabic.js | ARABIC_WOMEN_RESEARCHED | 30 |
| Celtic | nameFormPoolsCeltic.js | CELTIC_BRITTONIC.givens | 7 |
| Celtic | nameFormPoolsCeltic.js | CELTIC_BRITTONIC.fathers | 3 |
| Celtic | nameFormPoolsCeltic.js | CELTIC_BRITTONIC.noForms | 4 |
| Celtic | nameFormPoolsCeltic.js | CELTIC_CRAFT_KINDREDS | 5 |
| Celtic | nameFormPoolsCeltic.js | CELTIC_EPITHETS | 12 |
| Celtic | nameFormPoolsCeltic.js | CELTIC_GREAT_KINDREDS | 8 |
| Celtic | nameFormPoolsCeltic.js | CELTIC_KINDREDS | 15 |
| Germanic | nameFormPoolsGermanic.js | GERMANIC_DWELLINGS | 8 |
| Germanic | nameFormPoolsGermanic.js | GERMANIC_NICKNAMES | 26 |
| Germanic | nameFormPoolsGermanic.js | GERMANIC_NOT_FORMED.prefixes | 2 |
| Germanic | nameFormPoolsGermanic.js | GERMANIC_NOT_FORMED.endings | 4 |
| Germanic | nameFormPoolsGermanic.js | GERMANIC_TRADES | 36 |
| Greek | nameFormPoolsGreek.js | GREEK_NEVER_ALONE.male | 27 |
| Greek | nameFormPoolsGreek.js | GREEK_NEVER_ALONE.female | 22 |
| Latin | nameFormPoolsLatin.js | LATIN_FAMILY_NAMES | 59 |
| Latin | nameFormPoolsLatin.js | LATIN_FORENAMES | 16 |
| Latin | nameFormPoolsLatin.js | LATIN_PAIRS_OF_HISTORY | 69 |
| Latin | nameFormPoolsLatin.js | LATIN_SINGLE_MEN | 12 |
| Latin | nameFormPoolsLatin.js | LATIN_SINGLE_WOMEN | 6 |
| Latin | nameFormPoolsLatin.js | LATIN_THIRD_NAMES | 63 |
| Latin | nameFormPoolsLatin.js | LATIN_THIRD_NAMES_WOMEN | 50 |
| Mesoamerican | nameFormPoolsMesoamerican.js | DAY_NUMBERS | 13 |
| Mesoamerican | nameFormPoolsMesoamerican.js | DAY_SIGNS | 20 |
| Mesoamerican | nameFormPoolsMesoamerican.js | MESOAMERICAN_HELD_OUT | 13 |
| Mesoamerican | nameFormPoolsMesoamerican.js | NAHUA_BIRTH_ORDER | 5 |
| Mesoamerican | nameFormPoolsMesoamerican.js | NAHUA_EVERYONE.male | 27 |
| Mesoamerican | nameFormPoolsMesoamerican.js | NAHUA_EVERYONE.female | 16 |
| Mesoamerican | nameFormPoolsMesoamerican.js | NAHUA_HIGH_BORN.male | 26 |
| Mesoamerican | nameFormPoolsMesoamerican.js | NAHUA_HIGH_BORN.female | 13 |
| Mesoamerican | nameFormPoolsMesoamerican.js | TZIN.asStored | 1 |
| Norse | nameFormPoolsNorse.js | NORSE_BYNAMES | 40 |
| Norse | nameFormPoolsNorse.js | NORSE_BYNAMES_WOMEN | 39 |
| Norse | nameFormPoolsNorse.js | NORSE_GENITIVE.arNames | 9 |
| Norse | nameFormPoolsNorse.js | NORSE_GENITIVE.arEndings | 6 |
| Norse | nameFormPoolsNorse.js | NORSE_MEN | 77 |
| Norse | nameFormPoolsNorse.js | NORSE_ORIGINS | 4 |
| Norse | nameFormPoolsNorse.js | NORSE_RULER_BYNAMES | 6 |
| Norse | nameFormPoolsNorse.js | NORSE_WOMEN | 76 |
| Slavic | nameFormPoolsSlavic.js | SLAVIC_FOUNDER_HOUSES | 20 |
| Slavic | nameFormPoolsSlavic.js | SLAVIC_NICKNAMES | 22 |
| Slavic | nameFormPoolsSlavic.js | SLAVIC_SEAT_ENDINGS | 3 |
| Slavic | nameFormPoolsSlavic.js | SLAVIC_SEAT_PREFIXES | 15 |
| Slavic | nameFormPoolsSlavic.js | SLAVIC_SOUTH_FATHERS | 29 |
| Slavic | nameFormPoolsSlavic.js | SLAVIC_TRADE_SONS | 8 |
| SouthAsian | nameFormPoolsSouthAsian.js | SOUTH_ASIAN_FAMOUS_ALONE | 39 |
| SouthAsian | nameFormPoolsSouthAsian.js | SOUTH_ASIAN_HELD_OUT | 37 |
| SouthAsian | nameFormPoolsSouthAsian.js | SOUTH_ASIAN_HOUSES_NOT_BUILT | 7 |
| SouthAsian | nameFormPoolsSouthAsian.js | SOUTH_ASIAN_MEN | 58 |
| SouthAsian | nameFormPoolsSouthAsian.js | SOUTH_ASIAN_PLACE_ENDINGS | 30 |
| SouthAsian | nameFormPoolsSouthAsian.js | SOUTH_ASIAN_PLACE_HELD_OUT | 10 |
| SouthAsian | nameFormPoolsSouthAsian.js | SOUTH_ASIAN_PLACE_PREFIXES | 20 |
| SouthAsian | nameFormPoolsSouthAsian.js | SOUTH_ASIAN_WOMEN | 63 |
| Steppe | nameFormPoolsSteppe.js | STEPPE_CLANS | 20 |
| Steppe | nameFormPoolsSteppe.js | STEPPE_CONSORT_CLANS | 2 |
| Steppe | nameFormPoolsSteppe.js | STEPPE_MEN | 84 |
| Steppe | nameFormPoolsSteppe.js | STEPPE_MEN_LISTED | 45 |
| Steppe | nameFormPoolsSteppe.js | STEPPE_MEN_RESEARCHED | 39 |
| Steppe | nameFormPoolsSteppe.js | STEPPE_NOT_DRAWN | 2 |
| Steppe | nameFormPoolsSteppe.js | STEPPE_TRAITS | 4 |
| Steppe | nameFormPoolsSteppe.js | STEPPE_WOMEN | 69 |
| Steppe | nameFormPoolsSteppe.js | STEPPE_WOMEN_LISTED | 23 |
| Steppe | nameFormPoolsSteppe.js | STEPPE_WOMEN_RESEARCHED | 46 |
| Greek | nameFormPoolsGreek.js | GREEK_KINDREDS (pairs) | 20 |
| Slavic | nameFormPoolsSlavic.js | SLAVIC_ENDINGS (rows of 5 forms) | 73 |

THE ORDER CHANGED (the first chair, by the second chair, 06:12 UTC): THE HALVES OF A PLACE'S NAME FIRST (settlementPrefixes and settlementSuffixes of namingData.js, people by people, 30 to 120 each), THEN the women's lists, THEN family, THEN men. Every seat was turned to the place halves at about 06:17 UTC.

## RESUME PLAN (the next account's seats go on alone, one seat a people)

1. Fetch lane/name-pools-2026-12-21; read this file and the people's file here.
2. One seat a people. In each people's file, take the pool marked short of its target in the counts table, smallest first, and go on from its last admitted name. The method binds as in the seat's prompt: real names of that people in its own language, plain English letters (standard romanization), no invented or rule-built name, no English meaning as a name, no king's, dynasty's, saint's or one famous person's own name, women's names as women's, subcultures kept with their people, no slur, no outsiders' term; each name on a source opened or a search shown, two sources preferred, one-source names marked. Short of four times after honest research: stop and state the count.
3. Peoples not begun, in this order (smallest pools first): Greek (row pools), South Asian (row pools), then the namingData.js lists of every people, settlementPrefixes and settlementSuffixes (30 each, the halves of a place's name) first, then surnames, femaleNames, maleNames. East Asian has only namingData lists; keep Chinese (pinyin), Japanese (Hepburn) and Korean (Revised Romanization) apart, as ROWS-1 (iv) of the twenty-fourth sitting tagged them.
4. Push each people's file when whole to lane/name-pools-2026-12-21 (plain push with the hook, never forced, never master, no pull request) and update this STATE in the same push.
