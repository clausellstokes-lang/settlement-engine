# NAMES POOLS 1: STATE

Lane: lane/name-pools-2026-12-21, cut from lane/names-1-2026-12-20 at a54bbc1c. Research, documents only: no file under src, no test, nothing wired.

THE OWNER (about 05:55 UTC, 2026-12-21): "Expand every name pool to quadruple I would say." and "Names outside of English is encouraged but maintained with an English version of lettering like pinyin".

## Done by sha

- 5d23e3da: this file and the table.
- dba60db3: Arabic, Steppe and Latin small pools.
- e3a6876d: every people's file as at 06:26 UTC.
- 4951a450: every file as at 06:31 UTC.
- the next commit after 4951a450: the South Asian women and this STATE as at 06:33 UTC (the round's tip).

## Per people: pools, today, target (four times), reached

Whole means four times reached on sources. Short means the seat stopped: either the record ran out after search (stated in the people's file) or the round's time ran out (marked "paused"). A short list is never filled.

| people | file | pool: today -> reached (target) | whole |
|---|---|---|---|
| Germanic | germanic.md | DWELLINGS 8->32; NICKNAMES 26->104; TRADES 36->144; place first halves 30->120; second halves 30->120; femaleNames 103->412; surnames 96->384; maleNames 118->472 | WHOLE, every list |
| Norse | norse.md | place first halves 30->120 (117 distinct: today's list holds three twice); second halves 30->120; NORSE_WOMEN 76->304; NORSE_MEN 77->308; ORIGINS 4->10 (16; six coined English rows struck); BYNAMES 40->87 (160); BYNAMES_WOMEN 39->86 (156); namingData femaleNames, maleNames, surnames not begun (surnames are patronymics built from given names: not grown by this method) | the halves and the row pools of women and men whole |
| Celtic | celtic.md | BRITTONIC.fathers 3->12; CRAFT_KINDREDS 5->20; BRITTONIC.givens 7->28 (all Welsh); GREAT_KINDREDS 8->32; place first halves 30->120; second halves 30->108 (120); femaleNames 80->268 (320; Irish, Welsh, Breton and Cornish tagged apart); EPITHETS 12->32 (48, paused); KINDREDS 15->42 (60, paused); noForms is a rule list | five lists whole |
| Latin | latin.md | SINGLE_WOMEN 6->24; SINGLE_MEN 12->48; THIRD_NAMES 63->252; FAMILY_NAMES 59->236; femaleNames 85->340; FORENAMES 16->17 (64; the praenomina are a closed set); THIRD_NAMES_WOMEN 50->100 (200; only feminines found written, none built from a man's name); place first halves 30->54 (120); second halves 28->38 (120) | five lists whole |
| Arabic | arabic.md | NICKNAMES 3->12; FAMILIES 3->12; TRIBES 7->28; TRADES 14->56; HOUSES 5->14 (20; record short, al-Mikali held out as a dynasty); place first halves 30->47 (120); second halves 30->40 (120; Arabic seldom has fixed second elements) | four pools whole |
| Mesoamerican (Nahua block) | mesoamerican.md | NAHUA_EVERYONE.female 16->64; BIRTH_ORDER 5->8 (20; closed by the language); HIGH_BORN.female 13->32 (52; record short); HIGH_BORN.male 26->68 (104); EVERYONE.male 27->104 (108); place first halves 30->90 (120); second halves 30->62 (120); namingData femaleNames 73->185 (292; the Maya women not filled, the record being short) | one pool whole |
| Steppe | steppe.md | TRAITS 4->16; CONSORT_CLANS 2->4 (8; the other wife-giving houses are peoples); CLANS 20->50 (80; Rashid al-Din's list not opened; Oghuz tribes not searched, the pool being Mongol); place first halves 30->77 (120); second halves 30->79 (120); femaleNames 68->138 (272) | one pool whole |
| Slavic | slavic.md | TRADE_SONS 8->32; SEAT_ENDINGS 3->6 (12); SEAT_PREFIXES 15->17 (60); FOUNDER_HOUSES 20->39 (80); NICKNAMES 22->44 (88); place first halves 30->41 (120); second halves 30->46 (120); femaleNames 89->116 (356) | one pool whole; the rest paused, not short in the record |
| Greek | greek.md | place first halves 30->44 (120; ancient and modern-only tagged apart, ancient alone 34); second halves 30->41 (120; ancient and pre-Greek alone 37); femaleNames 82->175 (328, paused: LGPN holds many more); row pools not begun | none |
| East Asian | east_asian.md | place first halves 30->83 (120; Chinese 55, Japanese 22, Korean 6); second halves 30->79 (120; C 56, J 18, K 5); example towns confirmed by search or the row marked and left out of the count | none |
| South Asian | south_asian.md | place first halves 30->83 (120); femaleNames 90->278 (360; one source read, a second not reached); second halves 30->139 (120: 19 over, the chair may cut the one-source rows; Persian loans tagged; Sinhala, Nepali, Sindhi and Gondi elements tagged by language) | the second halves |

THE SOURCES ARE THINNER THAN TWO A NAME in many rows: every file marks "(one source)" where it is so, and several rest on an encyclopaedia list that cites the study rather than on the study opened (each file's "Sources opened" says which). Strongest first: Germanic (Foerstemann, Socin, Bahlow, Kohlheim), Norse (Lind, Rygh, Finnur Jonsson), Latin (Kajanto and Schulze through lists), Celtic (Woulfe; the Placenames Database of Ireland), then the rest.

FOR THE CHAIR'S RULING: Steppe "the Fool" and "the Foul"; Greek "Agia" (a saint-element); Celtic "the Lame" and "the Blind" (Irish annals); Germanic women's names admitted by a feminine second element where Foerstemann does not mark the sex; Celtic today's 30 second halves are English and Norse, not Celtic; South Asian Persian loans; Arabic al-Hariri and al-Qushayri kept as nisbas borne by many.

Not quadrupled, being rules, calendars or exclusion lists rather than draw pools: *_HELD_OUT, *_NOT_FORMED, *_NOT_DRAWN, *_FAMOUS_ALONE, *_HOUSES_NOT_BUILT, *_PAIRS_OF_HISTORY, *_REGNAL, NORSE_RULER_BYNAMES, NORSE_GENITIVE, TZIN, DAY_NUMBERS (13) and DAY_SIGNS (20), ARABIC_HONORIFICS, SLAVIC_ENDINGS.

## Sources that opened

Each people's file ends with "## Sources opened" (author, title, year, and what was reached: the work itself, or a list or search result citing it) and "## Held out" (names refused and why).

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
3. THE ORDER (the first chair's, 06:12 UTC): the halves of a place's name first, then the women's lists, then family, then men; the row pools last. What remains, in that order:
   (a) place halves short of 120: Slavic (41, 46), Greek (44, 41), Arabic (47, 40), Latin (54, 38), Steppe (77, 79), East Asian (83, 79), South Asian (first 83), Mesoamerican (90, 62), Celtic (second 108). Seek a toponymy dictionary for each people (e.g. Rospond for Polish, Smilauer for Czech, Hansen and Nielsen for the Greek poleis, Rivet and Smith for Roman Britain, a Chinese, Japanese and Korean gazetteer).
   (b) women's lists (namingData femaleNames): Slavic 116 of 356, Steppe 138 of 272, Greek 175 of 328, Mesoamerican 185 of 292, Celtic 268 of 320, South Asian 278 of 360, and not begun: Arabic (87), Norse (86), East Asian (84).
   (c) family (namingData surnames): every people but Germanic; Norse surnames are patronymics and are not grown by this method.
   (d) men (namingData maleNames): every people but Germanic.
   (e) the paused row pools: Celtic EPITHETS and KINDREDS, Slavic SEAT_ENDINGS, SEAT_PREFIXES, FOUNDER_HOUSES, NICKNAMES, Steppe CLANS, Mesoamerican HIGH_BORN.male and EVERYONE.male, Norse BYNAMES, BYNAMES_WOMEN, Greek NEVER_ALONE and KINDREDS, South Asian MEN, WOMEN, PLACE_PREFIXES, PLACE_ENDINGS.
   East Asian: keep Chinese (pinyin), Japanese (Hepburn) and Korean (Revised Romanization) apart, as ROWS-1 (iv) of the twenty-fourth sitting tagged them.
4. Push each people's file when whole to lane/name-pools-2026-12-21 (plain push with the hook, never forced, never master, no pull request) and update this STATE in the same push.
