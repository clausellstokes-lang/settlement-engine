# NAMES WIRE: STATE (NAME POOLS 2 holds this lane)

Lane: lane/names-wire-2026-12-21, cut from lane/names-1-2026-12-20 at edfe8a0b (the chair's wiring order of about 16:50 UTC, 2026-12-21). WIRE.md and wire/ copied from lane/name-pools-2026-12-21 at 2288a7de.

## The re-check against the base (edfe8a0b)

- Every list at edfe8a0b equals the list the wire files were made against (23ad9156): no row is already in its list.
- Rows NAMES 6 took out of a list since join 27, compared after folding: 8 wire rows would put one back and are taken out of their files: NAMING_DATA.greek.maleNames Theophanes, Tryphon (279 to 277); NAMING_DATA.south_asian.settlementSuffixes abad, ganj, bagh, garh, halli, wadi (108 to 102).
- SLAVIC_FOUNDER_HOUSES is made in the code from SLAVIC_NICKNAMES; its file is not appended (it follows the nicknames).

## Built, by sha

- 9d0ee1f3: WIRE.md and wire/ copied and re-checked.
- bf6b709c, c8f841aa, a47bc2a2, 918d6dee: NAMING_DATA town-name halves (22 lists), women (10), men (10), family names (9).
- d3cdfcaf, c666a200, f0cf6341, 2865e947, aee98bd3, b49ba7cc, 9b4f769d, 5d6a7f2e, 792f7d93, 3989844f: the pools of the Germanic, Norse, Celtic (Gaelic and Welsh), Slavic, Latin, Greek, Arabic, South Asian, Steppe and Nahua.
- Each commit red first: its lists added to WIRED in tests/generators/people/namesWired.test.js, red, appended, green.
- COUNTS PER LIST: as WIRE.md's table, rows to add and size after, but NAMING_DATA.greek.maleNames adds 277 (size after 366) and NAMING_DATA.south_asian.settlementSuffixes adds 102 (size after 132): 12,394 rows wired over 95 lists (SLAVIC_FOUNDER_HOUSES follows SLAVIC_NICKNAMES). Breton 35 and Cornish 10 apart, not wired.

## Red on the base (edfe8a0b), before any change

- NAMES 6's 21 files (its STATE, edfe8a0b): taken as stated, run again by name where a re-aim touches them.

## Re-aimed (the owner's signing of 19:28:49 UTC on 2026-12-20): file, old, new, cause

- KIND: a list's size pinned (each moves by exactly the rows wired): tests/data/namingDecontamination.test.js, "pool sizes are preserved": east_asian maleNames 110 to 439, femaleNames 84 to 377, settlementSuffixes 30 to 107; mesoamerican maleNames 81 to 322, femaleNames 69 to 278, surnames 67 to 163. Cause: the owner's order, four times the pools.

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

## RESUME PLAN

1. Fetch lane/names-wire-2026-12-21; read the chair's wiring order (WIRE.md heads it), this file, WIRE.md.
2. Wire one list family a commit, red first: add the family's identifiers to WIRED in tests/generators/people/namesWired.test.js, see it red, append each list's wire file in order, see it green.
3. DONE: the named run on tip and base (above). NEXT: cure or re-aim the files listed red on the tip and green on the base, kind by kind as listed, a commit a kind; a row that breaks a pool's own rule comes out of that pool (the rule stands); name to the chair any figure the owner's order moved that is not a plain count.
4. Push each whole step by `git push origin HEAD:refs/heads/lane/names-wire-2026-12-21`; never the names lane, never forced, no pull request.
