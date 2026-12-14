# PEOPLES COUNT 1, unit 3: the bar, measured

1,320 towns born on `51b1991ab269` (`scripts/unit3-rosters.mjs 20`): eleven cultures, six sizes, twenty seeds a cell,
the terrain turned through seven and magic off in one town of four. Per cell in `UNIT-3-ROSTERS.tsv`; the whole names
met twice before the roster's own qualifier in `UNIT-3-COLLISIONS.tsv` (`scripts/unit3-collisions.mjs`).

## What one town holds today (the middle of the eleven cultures' middles, and the most seen)

| size | named people, middle (most) | distinct given names, middle | distinct family names, middle | people sharing a given name with another of the town |
|---|---|---|---|---|
| thorp | 2 (5) | 2 | 2 | 0 to 7.5 per cent |
| hamlet | 4 (11) | 4 | 4 | 0 to 10.6 |
| village | 8 (18) | 8 | 7 | 0 to 9.9 |
| town | 25 (40) | 24 | 19 | 8.4 to 16.9 |
| city | 58 (82) | 51 | 35 | 20.9 to 31.1 |
| metropolis | 82 (91) | 66 | 55 | 31.1 (germanic) to 46.1 (mesoamerican) |

THE MEASURE IS THE METROPOLIS: at most 91 named people, about 45 of one sex. A WHOLE NAME MET TWICE: in 88 of the 1,320
towns (186 people), nearly all cities and metropolises: from 2 of 20 metropolises (norse, east_asian) to 10 of 20
(steppe). Every one is printed with a qualifier (`src/generators/npcDisplayNames.js`: the role in brackets, or "the
Elder" and "the Younger" on a veiled card), so no two cards print alike.

## The naming rule each culture's code applies today

ONE RULE FOR ALL ELEVEN (`pickFirst`, `src/generators/npcGenerator.js:229`): a given name drawn by sex from the
culture's list, then a family name drawn from the FIRST SHARE of the culture's family list by the town's size (thorp
12 per cent, at least 3; hamlet 20; village 35; town 60; city 80; metropolis 100), so that a small place shares few
family names. NO CULTURE BUILDS A NAME FROM PARTS: no father's name is made from the men's list, no byname of a trade
or a place, no one name alone; a woman takes the same family list as a man (a Norse-inspired woman is "Brynhild
Haraldsson"; a Slavic-inspired woman "-ov", never "-ova", but one entry). The forms ruled for each culture (N-15,
N-18, N-29) are not on this tree. A culture left "mixed" draws a culture for each name.

## How the bar was reached

With a list of G names of one sex and about 45 people of that sex in the largest town, the share of people who meet
another bearing their given name is 1 - (1 - 1/G)^44. Today's figures agree with it (the middle list of 100 men gives
36 per cent; measured 31 to 46 across the eleven, the middle 34).

| given names of one sex | 40 | 50 | 60 | 70 | 80 | 90 | 100 | 120 |
|---|---|---|---|---|---|---|---|---|
| share in the largest town | 67% | 59% | 52% | 47% | 43% | 39% | 36% | 31% |

Whole names met twice in one metropolis, expected, with G given names a sex and F family names: 990 pairs a sex,
twice, over G times F: today's middle (G 100, F 82) 0.24 a town, measured 0.2; G 70 and F 60 gives 0.47, which is
today's worst (steppe, measured 0.5); G 70 and F 50 gives 0.57.

## THE BAR: RULED BY THE CHAIR AS PROPOSED (its message of 05:42 UTC on 2026-12-14, recorded at N-115 point 10), a tuning value and the owner's to change

Sharing a given name within one town is no defect (N-112 point 1): the share is the bar's measure only, and no cure is
proposed for it.

A people stands where its lists, counting only entries with no mark of another culture, another age or invention,
hold:

1. AT LEAST 70 GIVEN NAMES FOR EACH SEX. At 70 the largest town reads as the thinnest culture reads today (47 per cent
   share a given name; mesoamerican 46). Below 60 one person in two shares a given name. N-112 point 1 (a) stands: a
   name met in another town is no defect.
2. AT LEAST 60 FAMILY NAMES OR BYNAMES, WHERE THE PEOPLE'S RULE DRAWS THE SECOND PART FROM A LIST. At 60 a whole name
   meets its twin in about one metropolis of two, today's worst, and the roster's qualifier covers it.
3. NO SECOND LIST, WHERE THE PEOPLE'S RULE BUILDS THE SECOND PART FROM THE GIVEN NAMES (a father's name: Norse,
   Arab "ibn", Greek "son of", Rus' "-ovich"): the men's list is the father's list, and 70 men give 4,900 whole names
   a sex. A byname of the town's own (a trade, a place) needs no list of its own: the product holds the words.
4. WHERE A SHARE BEARS ONE NAME ALONE (N-18 point 3), the given lists carry it: the condition of N-18 point 3 (c)
   gives a second part to any card whose given name is already borne.
5. THE SMALLEST PLACES ARE NOT THE MEASURE (N-113 point 1 (c)): a village names 8 people.

## THE RULED NAME FORMS AND WHERE THEY ARE BUILT (the chair's word of 05:42 UTC)

They are not on this tree: their lane, `lane/name-forms-build-2026-12-13`, closed at `51cb5a82bdaf` with no writer, was
never joined. Its STATE, read by `git show`: ONE CULTURE'S FORMS ARE BUILT THERE, THE GERMANIC-INSPIRED
(`NAME_FORM_ROWS.germanic`, its pools in `nameFormPoolsGermanic.js`). Its second part is A BYNAME as a rule (the card's
own trade, an office, a dwelling, a nickname, a seat or an origin made from the culture's place halves), OR THE FATHER'S
NAME (the men's list), OR A NAME DRAWN FROM A LIST (the 36 of today's family names that name a trade or an office), OR
ABSENT (one name alone, by size and standing, N-18 point 3). The other ten cultures' rows were never built: the lane's
resume plan holds them in order (Norse, Celtic, Latin, Slavic, Greek, then the five).

UNDER THAT BUILT FORM NO SHORTFALL OF UNIT 4 CHANGES: the German people stands either way, its given names being the
same lists and its second parts mostly made, not drawn.
