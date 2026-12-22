# NAMES WIRE: STATE (NAMES WIRE 3 holds this lane since 22:28 UTC on 2026-12-21; NAMES WIRE 2 held this lane since 20:30 UTC on 2026-12-21; NAME POOLS 2 before)

Lane: lane/names-wire-2026-12-21, cut from lane/names-1-2026-12-20 at edfe8a0b (the chair's wiring order of about 16:50 UTC, 2026-12-21). WIRE.md and wire/ copied from lane/name-pools-2026-12-21 at 2288a7de.

## The re-check against the base (edfe8a0b)

- Every list at edfe8a0b equals the list the wire files were made against (23ad9156): no row is already in its list.
- Rows NAMES 6 took out of a list since join 27, compared after folding: 8 wire rows would put one back and are taken out of their files: NAMING_DATA.greek.maleNames Theophanes, Tryphon (279 to 277); NAMING_DATA.south_asian.settlementSuffixes abad, ganj, bagh, garh, halli, wadi (108 to 102).
- SLAVIC_FOUNDER_HOUSES is made in the code from SLAVIC_NICKNAMES; its file is not appended (it follows the nicknames).

## Built, by sha

- 9d0ee1f3: WIRE.md and wire/ copied and re-checked.
- bf6b709c, c8f841aa, a47bc2a2, 918d6dee: NAMING_DATA town-name halves (22 lists), women (10), men (10), family names (9).
- d3cdfcaf, c666a200, f0cf6341, 2865e947, aee98bd3, b49ba7cc, 9b4f769d, 5d6a7f2e, 792f7d93, 3989844f: the pools of the Germanic, Norse, Celtic (Gaelic and Welsh), Slavic, Latin, Greek, Arabic, South Asian, Steppe and Nahua.
- UNIT (0), NAMES WIRE 2 (the chair's check of 17:01 UTC): the Welsh list wired from WELSH.md GATHERED letter for letter: wire/WELSH_MEN.txt (72), wire/WELSH_WOMEN.txt (57); WELSH_MEN and WELSH_WOMEN in nameFormPoolsCeltic.js; CELTIC_POOLS.givens male = GAELIC_MEN + WELSH_MEN (318), female = GAELIC_WOMEN + WELSH_WOMEN (225); CELTIC_BRITTONIC.givens = WELSH_MEN + WELSH_WOMEN + the 58 wired before (187). Yves out of every Celtic given list (ruling of 13:03 UTC; Brittonic givens Welsh only). Red first in namesWired (2 cases), then green (136). By name: nameRowsCeltic and namesOwnLanguage fail the same cases before and after (nameRowsCeltic: one case went green); tonightConcreteFirst red before and after, not this lane's change. Sha: d9ec6f79.
- Each commit red first: its lists added to WIRED in tests/generators/people/namesWired.test.js, red, appended, green.
- COUNTS PER LIST: as WIRE.md's table, rows to add and size after, but NAMING_DATA.greek.maleNames adds 277 (size after 366) and NAMING_DATA.south_asian.settlementSuffixes adds 102 (size after 132): 12,394 rows wired over 95 lists (SLAVIC_FOUNDER_HOUSES follows SLAVIC_NICKNAMES). Breton 35 and Cornish 10 apart, not wired.

## Red on the base (edfe8a0b), before any change

- NAMES 6's 21 files (its STATE, edfe8a0b): taken as stated, run again by name where a re-aim touches them.

## Re-aimed (the owner's signing of 19:28:49 UTC on 2026-12-20): file, old, new, cause

- KIND: a list's size pinned (each moves by exactly the rows wired): tests/data/namingDecontamination.test.js, "pool sizes are preserved": east_asian maleNames 110 to 439, femaleNames 84 to 377, settlementSuffixes 30 to 107; mesoamerican maleNames 81 to 322, femaleNames 69 to 278, surnames 67 to 163. Cause: the owner's order, four times the pools.
- KIND (i), NAMES WIRE 2, a commit a file; cause for each: the owner's order, four times the pools; each by exactly the rows wired:
  - 03c5e089 tests/data/namingSignedSwaps.test.js, the length kept: south_asian.settlementSuffixes 30 to 132, greek.maleNames 89 to 366, greek.femaleNames 82 to 328.
  - 40149ffd tests/generators/people/nameRowsMesoamerican.test.js, the ruled counts: [27, 16, 26, 13] to [108, 64, 104, 50] (title: men 53 to 212, women 29 to 114).
  - 8ce18e1c tests/generators/people/nameRowsSteppe.test.js, STEPPE_CLANS 20 to 80.
  - e3c6cbbc tests/generators/people/nameRowsGreek.test.js, GREEK_KINDREDS, founders, kindreds 20 to 80 (title: twenty to eighty).
  - e6ab96b2 tests/generators/people/namesOwnLanguage.test.js: Norse bynames 40 to 137; Norse origins (men) 4 to 16; Celtic town endings 30 to 134; Gaelic epithets (men) 12 to 39; Welsh epithets (men) 12 to 24; Greek kindreds 20 to 80; Arabic nicknames (men) 3 to 12; Arabic town second words 21 to 106; Steppe traits 4 to 17. Each pin: the old literal, then the wired rows as literals in their order. Women's lists unchanged.
  - 3f09c486 tests/generators/people/nameRowsCeltic.test.js, the Welsh fathers' pattern: 3 to 12 names.

## THE NAMED RUN (the chair's order of about 19:20 UTC: the whole-suite sweep cut)

- The sweep over 1,342 files ran chunks 1 to 14 of 23 (60 files each, by the sorted list of files naming the name data or a town's making); chunks 15 to 23 NOT RUN. The whole suite runs at the join.
- THE NAMED LIST (153 files): `grep -rlE "namingData|nameFormPools|nameFormRows|nameMaker|nameForms|nameParts|NAMING_DATA|powerSentenceName" tests --include="*.test.*"` (73 files), plus the 84 files red on the tip in chunks 1 to 9, less tests/property/generatorGoldenMaster.test.js. Run by name in chunks of 40, three workers, on the tip (3989844f plus the re-aim) and on the base (edfe8a0b, a clean copy).
- Red on the tip: 99 files; red on the base: 77 files. RED ON THE TIP AND GREEN ON THE BASE (mine, by failing cases), 28 files:
- components/displayEconRelianceFoodWords.test.jsx 2
- components/goalNotCrossed.test.jsx 1
- components/personRenameRefusalLine.test.jsx 3
- components/seatWordsOnce.test.jsx 1
- components/tailDisplayCivicBatch1.test.jsx 1
- data/namingDecontamination.test.js 1
- data/namingSignedSwaps.test.js 3
- data/people/nameParts.test.js 2
- domain/bar4PeopleKinds.test.js 2
- domain/crisisStandInWords.test.js 1
- domain/dailyLifeMagicPractitioner.test.js 1
- domain/display/gapLineReadsChainLeaf.test.js 1
- domain/faithGroundMagicGate.test.js 1
- domain/personRenameReachesSentences.test.js 2
- domain/r3c8ReaderLinesTrue.test.js 1
- generators/bar3People2Rows.test.js 3
- generators/people/nameRowsArabic.test.js 4
- generators/people/nameRowsCeltic.test.js 5
- generators/people/nameRowsGreek.test.js 3
- generators/people/nameRowsLatin.test.js 2
- generators/people/nameRowsMesoamerican.test.js 2
- generators/people/nameRowsNorse.test.js 2
- generators/people/nameRowsSlavic.test.js 2
- generators/people/nameRowsSouthAsian.test.js 4
- generators/people/nameRowsSteppe.test.js 7
- generators/people/namesOffered.test.js 2
- generators/people/namesOwnLanguage.test.js 9
- generators/people/oneWordNameTaken.test.js 1

- THE KINDS SEEN (by the failure lines; not yet cured): (i) a list's size pinned (namingSignedSwaps, nameRowsMesoamerican's ruled counts, nameRowsSteppe 80 to 20, nameRowsGreek KINDREDS 80 to 20, namesOwnLanguage's Norse byname count): re-aim by the rows wired; (ii) a row's pool must equal or contain its culture's list (nameRowsGreek givens, nameRowsArabic every given name, nameRowsSouthAsian second names and place halves): the pool copies of the given names were not grown with namingData; the smallest cure is to append the same wired rows to the copies; (iii) "no authored word without its ground" (Arabic trades, Latin, Steppe clans, South Asian men, Nahua): the ground lists the tests read do not hold the new rows; (iv) a pool's form rules broken by a wired row (Latin third name Tertius ends -ius; Slavic nickname Kuritsyn ends -yn; Steppe trait Ba'atur with an apostrophe; Norse origin graenlendingr outside the pinned set; Norse no-born-name check; Celtic two-word given names Giolla na Naomh, Cu Uladh): such rows to be held out of that pool (a row out, never a rule loosened), or named to the chair; (v) drawn names pinned by seed (goalNotCrossed, crisisStandInWords, dailyLifeMagicPractitioner, faithGroundMagicGate, r3c8ReaderLinesTrue, personRename*, bar3People2Rows, bar4PeopleKinds, oneWordNameTaken, seatWordsOnce, tailDisplayCivicBatch1, displayEconRelianceFoodWords, gapLineReadsChainLeaf): re-aim each to the new drawn name of the same line, a commit a kind, or the fixture's seed kept by its own premise; (vi) Celtic great kindred share 0.06 below 0.2 (a drawn share moved by the larger pools: for the chair); (vii) namesOffered timed out under load: run alone.
- Stored reference towns: not run, not recorded.
- 4bb03a80: namingDecontamination's sizes re-aimed (kind (i)).

## Stored reference towns that go red (for the one re-record at the end; not recorded here)

## THE CHAIR'S CHECK OF 17:01 UTC (answered 20:25 UTC)

- The Welsh list (WELSH.md GATHERED on names-1: men 72, women 57) is NOT wired as its own list on this lane: its names were left out of wire/CELTIC_BRITTONIC.givens.txt as "already gathered". TO DO, red first in namesWired, a commit of its own: wire GATHERED as the Welsh list (Brittonic givens Welsh only; Breton and Cornish apart).
- East-Asian women: wired as gathered (NAMING_DATA.east_asian.femaleNames, 293 rows); short lists stay short.

## KIND (ii), NAMES WIRE 2: the copies grown with the same wired rows (34cadbab)

- GREEK_POOLS.givens: men + NAMING_DATA.greek.maleNames' 277 wired rows (366), women + femaleNames' 246 (322).
- ARABIC_MEN + 295, ARABIC_WOMEN_LISTED + 241: the list's wired rows that are unmarked, of one word, not the other sex's list's (Ubayda is wired to both lists) and not in the pool already. Not appended, for (iv): 34 men of two words (Abd al-..., Ubayd Allah, Jalaf Allah), 7 women of two words (Amat al-...).
- nameForms.js (the readers' declarations; FOR STRIKING: the smallest cure, the same rows): arabic kunya.names + the 295 (as ARABIC_POOLS.kunyaSons); arabic bynames + the 9 wired nicknames; celtic bynames + the 27 Gaelic and 12 Welsh wired epithets; steppe bynames + the 12 wired traits (Ba'atur not, (iv)); steppe kin.names + the 60 wired clans (as STEPPE_CLANS).
- Re-aim b2df9874 tests/generators/people/nameRowsGreek.test.js: men 89 to 366, women 76 to 322 (by exactly the rows wired).
- Re-aim bb2852b1 tests/generators/people/namesOwnLanguage.test.js: the Arabic nicknames seen, men 3 to 12 (by exactly the rows wired).
- After (ii), namesOwnLanguage reds only on (iv) rows: Norse plain letters (3) and 'inn hjaltlendingr;', Norse born names (2), Celtic 'Giolla Dhe' (a given of two words), Greek 'Philoxenids', Steppe Ba'atur.
- nameParts.test.js: its two failures (Cu Uladh; germanic 'Aldric Bach', the wired Germanic surname Bach is the Welsh epithet Bach) stand as before (ae8a7b97), for (iv).
- South Asian: no copy to grow; its failures are of grounds (iii) and of rows (iv): Abhinava and the other men of SOUTH_ASIAN_MEN not in the list; Gautam a wired family name that is a given name; garh, a place ending NAMES 6 took out of the list.

## KIND (iii), NAMES WIRE 2: grounds

- c183944f: a wired row's ground is its row in the wire file, written in the ground maps: ARABIC_GROUNDS + 90 (42 trades, 9 families, 21 tribes, 9 houses, 9 nicknames); LATIN_GROUNDS + 68 (women's third names); STEPPE_GROUNDS + 12 traits, 6 consort clans.
- HELD OUT, NO GROUND (in namesWired.heldOut.json, for the owner): STEPPE_CLANS Eljigin, Buyant, Dughlat (not in the culture's lists, the test's ground; Eljigin marked unsourced in namesOwnLanguage); also out of the Steppe kin declaration. SOUTH_ASIAN_PLACE_ENDINGS garh, halli, wadi (NAMES 6 took them out of the list).
- (ii) found here, same commit: SOUTH_ASIAN_PLACE_PREFIXES + the list's 28 wired prefixes the copy did not take (Dera ... Mettu). FOR STRIKING: Kali, Narayan, Gopal among them may be a god's names (the held-out halves are gods'); not on the test's holy list; kept.
- Re-aims: 199f03ce nameRowsSouthAsian and e4a9a557 nameRowsMesoamerican: the ground check also reads the wired rows' wire files (WIRED_MEN/WOMEN; WIRED_EV, WIRED_HB), and the high-born pins equal the chronicles' names and the wired rows; ace359f5 nameRowsSteppe clans 80 to 77; 07ae37ab namesWired holds the held-out rows out.
- After (iii): nameRowsMesoamerican green; Arabic and Latin grounds green; South Asian red only on Gautam (iv).

## THE CHAIR'S RULINGS OF 22:15 UTC

- TIMEOUTS, built: ecbea99a nameParts 'every culture's given names with every second name' 20000 to 900000 (measured alone 426.7 s); bebccc61 nameRowsSteppe 'one name alone' 50000 (23.4 s), 'the clan' 80000 (40.1 s), 'a trait in plain English of the pool' 60000 (30.3 s). Cause: the lists the owner ordered grown. No check changed.
- NOT YET BUILT: THE 60 GREEK KINDREDS ARE NOT TO STAY OUT. Write each in the pool's Greek form ('-idai', k for kappa, the pool's own letters, as its first twenty: Philokratidai, Philoxenidai), wire them again (GREEK_KINDREDS, the namesOwnLanguage KINDREDS literal, nameRowsGreek 20 to 80, namesWired.heldOut.json less GREEK_KINDREDS); leave out only a row whose Greek form cannot be formed with confidence, named here. The same for any other (iv) row held out only for being printed in English. Rows with a stray sign lose the sign and stay: 'inn farmadr', 'inn lutandi' (NORSE_BYNAMES), 'inn hjaltlendingr' (NORSE_ORIGINS); take them out of namesWired.heldOut.json and the re-aims (namesOwnLanguage bynames 134 to 136, origins list, nameRowsNorse origin pattern); the wire files keep their rows as shown.

## KIND (iv), NAMES WIRE 2: rows held out (cfd6fad6be; namesWired.heldOut.json 639d1df843), FOR THE OWNER: pool, row, the rule it breaks

- NORSE_BYNAMES: 'inn farmadr;', 'inn lutandi;' (a semicolon: plain letters; the born-name check); 'inn ungi' (the mark 'the Young', only where the father's name is his own).
- NORSE_ORIGINS: 'inn hjaltlendingr;' (a semicolon), 'inn graenlendingr' (the chair's list; the pinned set).
- LATIN_THIRD_NAMES: Tertius (no third name ends -ius). LATIN_THIRD_NAMES_WOMEN: Ianuaria (no woman's third name ends -ia).
- SLAVIC_NICKNAMES (and so SLAVIC_FOUNDER_HOUSES): Kuritsyn, Ptitsyn, Kunitsyn (a nickname ends -ov, -ev, -in). SLAVIC_TRADE_SONS: Kozhemiakin (a trade's son ends -ov, -ev); Kozhevnikov (the test's never-a-pool-name: 'not found' by its reading).
- STEPPE_TRAITS: Ba'atur, Qacha'u, Qo'a (a trait is one capital and lower-case letters); their grounds and declaration out with them.
- GAELIC_MEN: Cu Uladh, Giolla Bhearaigh, Giolla Dhe, Giolla Easpuig, Giolla Iosa, Giolla na Naomh; GAELIC_WOMEN: Bean Mhidhe, Bean Mhumhan (given names of two words not declared whole: the reader reads the first word).
- GREEK_KINDREDS: ALL 60 wired pairs (each kindred prints the English '-ids', e.g. Philocratids; the pool's rule is the Greek '-idai'). The pool stands at its 20.
- NAMING_DATA.arabic.maleNames: 34 of two words (Abd al-..., Ubayd Allah, Jalaf Allah) and Atiyya (a man's name never ends -iyya); femaleNames: 7 of two words (Amat al-...). Out of the lists, since the test holds every unmarked list name in its pool.
- NAMING_DATA.south_asian.surnames: Gautam (a given name of the list: no second name serves as a label). NAMING_DATA.germanic.surnames: Bach (read as the Welsh epithet Bach).
- CELTIC_BRITTONIC.nicknames: Du (an East Asian family name: 'Bao Du' read as a byname once the epithet was declared; Ddu stands for 'the Dark').
- Re-aims: nameRowsGreek kindreds 80 to 20 (title back to twenty); namesOwnLanguage Norse bynames 137 to 134, origins less the 2, Welsh epithets less Du, Greek kindreds back to the 20, Steppe traits less the 3; nameRowsNorse the men's origins 4 to 14 (the 12 wired less the 2).

## THE CHAIR'S RULINGS OF 21:2x UTC

- (1) b7143b3a nameRowsArabic 'declared whole' case: timeout 20000 to 120000; measured alone 59.9 s. No check changed.
- (2) The Arabic thorp nickname 0.1416 = 12/85: the trade's freed weight is lost where it should go to the father's form. RULED: cure at the seam that frees the weight; first count which cards in every culture lose freed weight. NOT YET BUILT (next after (iv)).

## QUESTIONS (each sent to the chair in one line; the proposed smallest answer)

- nameRowsArabic 'the part before the given name is declared whole': times out at 20 s, alone too: its check is every phrase against every given name of every list, and both grew about four times. Proposed: that case's own timeout raised (as namesOwnLanguage's heavy case has 120000), no check changed.
- (vi)-like: nameRowsArabic 'a nickname is borne once in a town': 0.1416 against below 0.132, the nickname form's weight is the pool's count in a hundred and the pool went 3 to 12. To the chair as a designed share moved by the larger pools.

## SEEN WHILE ON (i), FOR THE LATER KINDS

- (ii)-like, a copy not grown: readNameParts' declarations do not read the wired bynames (Maoilios Ballach, Bashir al-Darir, Jurchedei Yeke read as no byname); NAME_PART_DECLARATIONS.steppe.kin.names lacks the 60 wired clans (nameRowsSteppe:212).
- (iv): NORSE_ORIGINS 'inn hjaltlendingr;' (a semicolon: plain letters and the byname form); GREEK_KINDREDS 'Philocratids', 'Philoxenids' (not -idai).

## FOR STRIKING (NAMES WIRE 2)

- The 58 Brittonic givens wired before (Lowri ... Mihangel, WELSH.md's NOT CHECKED list) stand in CELTIC_BRITTONIC.givens only and are drawn by no pool, as before: old beside new, unchanged. Proposed smallest: leave as is.
- Gwyn (a Welsh man) is also the Welsh epithet Gwyn ('the Fair'): 'Gwyn Gwyn' can be drawn. Wired letter for letter as the owner saw it.
- Yves stays in NAMING_DATA.celtic.maleNames (not drawn by the Celtic row, which has its own givens): unchanged.

## NAMES WIRE 3 (from a24cac89, its order SEAT-NAMES-WIRE-3.txt)

- (a) BUILT: 102b3c1a, 59 of the 60 Greek kindreds back in the pool's "-idai" (rule: the founder's own stem; -ias to -iadai; -phon to -phontidai); namesWired.written.json holds each row as shown and as written. OUT: Euthydemidai, a real kindred's (the test's own list; the other 59 compared with it in both spellings).
- ae144eb0, ebd10d40: 'inn farmadr', 'inn lutandi', 'inn hjaltlendingr' back without the sign.
- No other (iv) row was held out only for being printed in English.
- FOUND STILL RED at a24cac89 in namesOwnLanguage and cured as kind (iv), HELD OUT, FOR THE OWNER: NORSE_BYNAMES 'inn Englandsfari', 'inn Hlymreksfari', 'inn Skald' (a capital; the list's form is lower case); CELTIC_EPITHETS Og (the Irish mark 'the Young', as 'inn ungi' is; 53161c2a). Proposed smallest: the three Norse rows back in lower case.
- (b) THE COUNT, fifteen towns a culture (three each of thorp to city): cards whose trade form takes nothing: Arabic 250 of 299 (weight spread over every form: LOST); Germanic 165 of 308, Celtic 200 of 256, Slavic 214 of 302 (to the inherited trade by their tables), Slavic South 12 and South Asian 173 of 287 (to the father): none lost. Norse, Greek, Latin, Steppe, Mesoamerican, East Asian: no such form. CURED 520f4fa0, the Arabic row alone.
- (d) CURED 511c5f69: the form drawn first, then a given name that can bear it (CELTIC_POOLS.kindredGivens). The high's great kindred 0.199 to 0.25. The same cure moved with it: the kindred 0.29 to 0.37 (design 35 beside the freed weight), the craft kindred, and the NOBLE's house 0.75 to 1 (its table is house alone; no noble is now Welsh-named).
- Every culture's form shares compared with edfe8a0b: also moved, not cured: one name alone, Greek and South Asian countryfolk 0.34 to 0.45 (toward the design's half: fewer names of the grown lists are guarded); the Arabic nickname by its own count rule.
- (f) TRACED: the test's TAGS list held the four old traits alone; re-aimed by the ten wired.
- CAUSE OF THE STEPPE TIMEOUTS CURED ea67238c: the maker formed every town compound for every name; no name moves; the three raised timeouts are back at the default (7512d212).
- RE-AIMED: 6ce06975 nameRowsGreek kindreds 20 to 79; 14e25b24 namesOwnLanguage Greek kindreds 20 to 79; f9588738 namesOwnLanguage Norse bynames 134 to 133, origins 14 to 15, Celtic epithets seen 12 to 38 and 12 to 23, Steppe traits seen 4 to 14; 7042d906 nameRowsNorse origins 14 to 15; 50e163e8 nameRowsSteppe tags 4 to 14; 379446d8 nameRowsCeltic GREAT 8 to 32; each by exactly the rows. nameRowsArabic 'a nickname is borne once' (the chair's word of 22:48 UTC, a consequence of the owner's order that every pool grow to four times): n/100 to min(n, 10)/100 (city) and min(n, 15)/100 (thorp), father 0.34 to 0.40 to 0.27 to 0.33: the old figures assumed the pool of 3, below the cap; planted: the cap out of the maker reds it (0.121 against 0.112).
- DRAWN NAMES MOVED (for the one re-record at the end): every culture whose list grew; since a24cac89, Arabic (the freed weight), Celtic (the form first), Greek nobles, Norse bynames and origins.

- (d), the chair's word of 22:54 UTC: a noble who draws no house: none exists (the noble's table is a house alone); Welsh-named nobles measured 0 of 5,000; left as ruled.
- (g2) BUILT 574224e4 (red first; planted twice, by the capital's rule and by the hyphen's). One join, src/data/people/townNameJoin.js, read by the birth, a founded steading and the editor's offered names. No draw moves. THE JOINS BY CULTURE:

| culture | second half as listed | printed |
|---|---|---|
| Celtic (Irish, Welsh) | lower case (30) | one word: Dunmor |
| Celtic (Irish, Welsh) | a capital (104, wired) | two words: Machaire Sionnach (was MachaireSionnach) |
| Arabic | the article, with or without its space (102) | a word of its own: Burj al-Fawqa (was Burjal-Fawqa); after a first half in al-: Bab-al-Hayr |
| Arabic | mahal, qila, qala, tappa, ziyarat | one word: Burjqila; after the article: Al-qila (as before) |
| Norse | no hyphen (30) | one word: Nordvik |
| Norse | a hyphen first (90, wired) | one word, no hyphen: Nordrud (was Nord-rud) |
| Germanic, East Asian, South Asian, Steppe, Mesoamerican | lower case | one word: Steinbach |
| Latin, Greek, Slavic | lower case | one word: Interamna, Neapolis, Novgorod |

- FOR THE CHAIR, not built: Latin, Greek and Slavic also write some pairs as two words (Portus Magnus, Nea Petra, Stara Zagora); the lists do not say which second halves are words, so all print as one, as before. NOT BUILT: the town map's street names form their stems with a join of their own (townCartography/cartographyWards.js; the map is tabled).
- Re-aim 2c11a571 tests/domain/editPools.test.js: the leaf's import fence 12 to 13 (the one join).

- (c) BUILT, a commit a file (the 14 commits "kind (v)" and "namesInSentences"): each pin the same town or the same card by id under its new name, every assertion kept. RE-PICKED BY THE PREMISE, the old seed in a comment: personRenameReachesSentences dp-village-98 to dp-village-575, dp-thorp-5200 to dp-thorp-3042; bar4PeopleKinds r2r-hamlet-18 to r2r-hamlet-55, r2r-village-41 to r2r-village-113; bar3People2Rows r2s-religious_conversion-village-0 to r2r-hamlet-260. A SAVED TOWN: personRenameRefusalLine's dp-hamlet-139 (no two people of one bare name are born in 1,500 hamlets and 531 towns now). TWO MATCHERS made exact: seatWordsOnce (the holder's whole name), namesInSentences (the town's own name set aside).
- Eleven of these cases were red on edfe8a0b too (names of December and of NAMES 4), cured here with their files.
- (g) THE NAMED RUN, part one (the 73 files naming the name data and the 12 of the 28 beside them; nameParts, namesOffered and the stored reference towns apart): red on the tip and green on the base: 23 cases, all cured but one. FOR THE CHAIR: oneWordNameTaken 'counted and pinned': names2-one-5 now holds a second pair of the one exempt shape, Julia Laeva (the pin says a second is a red). Proposed: the pin takes it beside Claudia Corva.
- RED ON BOTH, not this lane's: vendorPdfLazy 1, traditionDescription 2, generationForkCensus 3.
- THE 84 FILES of WIRE-STATE's list were never written down by name; the pattern of the 1,342 is found again (the 73's, or generateSettlement), so its first 540 are run whole in part two.
- (e) FOUND, a fault for readers and not a slow test: namesOfferedFor built every name the rules can make (one man in a city, base then tip): Greek 85,262 to 5,446,812 (0.06 to 7.0 s, 16 to 643 MB); Germanic 258,184 to 4,057,194 (0.2 to 5.5 s, 39 to 524 MB); South Asian 39,324 to 2,989,320; Steppe 73,620 to 896,067. Opening a person's page alone built it. The chair's order of 23:04 UTC: cure it, one name at a time from the maker.

- oneWordNameTaken: BUILT 2b63fd31 (the chair's word): the pin takes Julia Laeva beside Claudia Corva; a third is a red.
- THE NAME DIE (the chair's ruling of 23:04 UTC): BUILT; READ by READER 4 AND STANDS (the chair, 23:56 UTC): bcea233c (src and its own case, tests/generators/people/nameDie.test.js); b6cc88e7 the four tests that read the pool, every expectation kept.
  - A press makes ONE name by makeName, keyed by the birth, the person and the press (nameMaker.js drawOfferedName; typedWords.js drawPoolName); refused where the opening has shown it or a person bears it; tried again up to NAME_TRIES, 200, then "Nothing else fits here.". No list of whole names is built or held.
  - THE CHECK (nameIsOffered, isPoolName) runs the same rules that built the list, over only the parts that stand in the name asked about. Proved: on pools cut to be listed, every culture, both sexes and none, five standings; near misses of seven shapes; planted twice (a check that takes a part; a check that reads the name's start alone): both red. On the whole pools 3,000 names of the old list a culture: none refused.
  - No path that serves a share reads this check, on this lane or on the lift, rumours or limits lanes (searched): it is held all the same.
  - AT THE JOIN: the lift, rumours and limits lanes still hold namePoolOf in addPerson.js, personAttribute.js and TownPersonPage.jsx: this lane's side stands (the chair's word too). bcea233c and b6cc88e7 GO TOGETHER.
  - A mixed town's new person: the culture is drawn by the key first, then the name.
  - THE MEASURE, one man in a city; base and tip built the whole list for one press or one check, cured is the mean of 300:

| culture | base, list | tip, list | cured, first press ms | press ms | check ms |
|---|---|---|---|---|---|
| Germanic | 220 ms, 39 MB | 5451 ms, 524 MB | 4.4 | 0.35 | 0.21 |
| Norse | 11 ms, 7 MB | 208 ms, 27 MB | 1.5 | 0.50 | 0.35 |
| Celtic | 13 ms, 9 MB | 212 ms, 32 MB | 0.3 | 0.16 | 0.10 |
| Slavic | 3 ms, 6 MB | 3 ms, 8 MB | 0.5 | 0.04 | 0.03 |
| Greek | 63 ms, 16 MB | 7018 ms, 643 MB | 0.5 | 0.09 | 0.08 |
| Latin | 49 ms, 7 MB | 1061 ms, 24 MB | 1.4 | 0.10 | 0.06 |
| Arabic | 70 ms, 9 MB | 1222 ms, 47 MB | 3.6 | 0.59 | 0.47 |
| South Asian | 22 ms, 11 MB | 3174 ms, 351 MB | 0.9 | 0.49 | 0.04 |
| Steppe | 51 ms, 16 MB | 881 ms, 108 MB | 0.7 | 0.36 | 0.05 |
| Mesoamerican | 1 ms, 6 MB | 2 ms, 7 MB | 0.9 | 0.05 | 0.01 |
| East Asian | 5 ms, 6 MB | 98 ms, 23 MB | 0.1 | 0.04 | 0.03 |
| mixed, no gender | not run | not run | 0.9 | 0.27 | 0.70 |

  - IN A BROWSER (Chromium, a production build, 820 by 1180, the processor slowed six times, eight presses each, 0.9 s apart), a new person's name: WRITTEN in 15 to 51 ms Greek, 26 to 45 Germanic, 22 to 43 South Asian, 29 to 79 mixed; PAINTED in 156 to 409 ms, the rest of it the page's own ink blots and layout (profiled; no name code among the first sixteen costs). Before the cure the Greek town's presses did not finish in the 60 to 100 seconds the run was given. A phone was not tried: at its width a town is not changed.
- CHOICES NOT BUILT: the blots' redraw at each press (0.1 to 0.3 s at a slowed processor) is the page's own and not of this order.

- (e) nameParts alone: green, 38 of 38, 307 s (its raised limit stands). namesOffered: green, no limit raised.
- (g) THE NAMED RUN, part two (the first 540 of the 1,342 less the named: 502 files, on b6cc88e7; its 66 red files again on edfe8a0b): red on the tip and green on the base: ONE file, handlerNotCrossed, its setup, cured 3f408b2d (five of its nine cases are red on edfe8a0b too and stay). 111 other cases red on the tip are red on the base by the same name: not this lane's; a case red on both for a new reason would not show here.
- The name files, with the editor's, run again whole on the last code: green.
- NOT RUN: chunks 10 to 23 of the 1,342 files; the whole suite; the stored reference towns (nameHeldThroughAssembly A1 and generatorGoldenMaster go red until the one re-record).

- THE CHAIR'S CLOSING WORD (2026-12-22), BUILT: NORSE_BYNAMES 'inn englandsfari', 'inn hlymreksfari' and 'skald' back in lower case (a noun, so no "inn"), with a case that each prints after a given name; the bynames 133 to 136. Every file with pinned names run again: green.
- STAY OUT: Euthydemidai (the name of a real kindred, on the test's own list), Og (it is already the mark "the Young").
- RULED: Latin, Greek and Slavic town names stay in one word.

## RESUME PLAN

1. THE LIST OF SEAT-NAMES-WIRE-3.txt IS DONE, with the chair's (g2) and the name die. Nothing is owed on this lane; the seat is closed.
2. The rows held out stand in namesWired.heldOut.json, each with its reason above.
3. AT THE JOIN: bcea233c and b6cc88e7 together; this lane's side in addPerson.js, personAttribute.js and TownPersonPage.jsx; then the one re-record of the stored reference towns and the whole suite.
4. Run tests by name, logs read from files; push by `git push origin HEAD:refs/heads/lane/names-wire-2026-12-21`; never forced, no pull request.
