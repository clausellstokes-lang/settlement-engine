a81a3e0bb06e2be9257f034b308e997af3874bd5

# WORDS CHECK 1: STATE (a reader seat of the nineteenth chair; written 13:11 UTC on 2026-12-13)

The line above is `git rev-parse HEAD` at my start: the tip of `lane/south-asian-build-2026-12-13`, read by name at
seating and equal letter for letter. My branch `lane/words-check-2026-12-13` was made there and follows no lane.

## THE BASE (STEP 1)

- Seating message held. Start file `prompts/START-WORDS-CHECK-1.txt` on the record at `e52401b7b6ae`: sha256
  `6885adef12d5165d720660048ead1f7e03c9771bac858cad83e7553de500348c`, equal.
- Read: COMMON-NINETEENTH.md whole; the start file whole; of the chair's file N-39 whole, N-38 whole with table B,
  N-34 points 5 and 6, N-29 points 4 and 5, N-23 point 4, N-22 points 2 to 4, N-20 points 3, 4, 5 and 11, N-19
  point 8, N-18 point 4, N-12 points 4 and 5, N-8 point 4.
- Lead tips, read by `git show` alone: `lane/cultures-measure-3-2026-12-13` at `fefe4e0fef61`,
  `lane/cultures-measure-4-2026-12-13` at `62116daa7b77`, `lane/house-names-check-2026-12-13` at `4d11f9f1bbdc`.

## THE STORED WORDS I READ, BY FAMILY AND FILE (my own search of the base, `grep` over `src`)

| family | the stored words | the files that hold them (file:line at the base) |
|---|---|---|
| E | the castellan | `people/poolMap.js:200`; `institutionalCatalog.js:1286` (the citadel's face); `faceHonorifics.js:152` |
| E | the manor; the Lord's steward's fief line | `institutionalCatalog.js:1058`; `institutionDescVariants.js:1063-1064`; `display/institutionVocabulary.js:269` |
| E | the serfs | `narrativeGenerator.js:331` (with its keys in `foundingRowAdmits.js:329`, `facts/founder.js:34`); `historyData.js:1102` |
| E | the reeve; the elected reeve | `power/rulingStructure.js:120, 172, 328` |
| E | the aldermen | `power/rulingStructure.js:336`; `officeTitles.js:26-28`; `people/poolMap.js:181`; `powerData.js:82`; `historyData.js:164` |
| E | the burgomaster of a merchants' government | `officeTitles.js:24` ("Burgomaster", "Lord Burgomaster") |
| E | the ducal government | `power/rulingStructure.js:127, 346-347` |
| E | the merchant senate | `power/rulingStructure.js:195, 250, 364`; `officeTitles.js:24` ("Doge") |
| C | the honorifics' overlay, 77 cells | `faceHonorifics.js:272-406` (`FACE_HONORIFICS_BY_CULTURE`) |
| C | the office ladders, 70 rows | `cultureOfficeTitles.js:135-226` (`CULTURE_OFFICE_TITLES`) |
| C | the title lists, 27 keys a culture | `namingData.js` `titles`, at lines 396, 779, 1144, 1513, 1869, 2262, 2643, 2967, 3342, 3665, 4007 |
| I | the foodways lines, 21 | `cultureProfiles.js` (11 `foodways` lists) |
| I | the meat line; the butter; the vintner's grapes; ale, mead and wine; the manor's mill law | `institutionServices.js:599, 913`; `institutionalCatalog.js:610, 722`; `institutionDescVariants.js:50-51, 122-123, 274-275, 664`; `arrivalProse.js:153`; `supplyGoods.js:205` |

WRITERS THE MEASURES' REPORTS DO NOT NAME (by `grep` of the four reports; printing not measured by me): the
pool form "Constable" beside "Castellan" (`faceHonorifics.js:152`); the noble governor's fief gloss
(`display/institutionVocabulary.js:269`); "Lord Alderman" (`officeTitles.js:26-28`); "The Aldermen's Board"
(`powerData.js:82`); the history role "Escaped Slave/Serf" (`historyData.js:1102`).

## METHOD

The start file's: each stored word asked of the world's ruled age (or, for the Norse-, Celtic- and Germanic-inspired,
the age HOUSE NAMES CHECK 2 asked, as the seating message orders); five grades (STANDS, STANDS THIN, DOES NOT STAND,
NOT FOUND, NOCOUNTER IN KIND); every row that does not stand asked twice, as the claim and as its denial; a search's
summary graded MAP, a work known RECALLED; no link in any pushed file. Helpers search only for the table I am in.

## DONE AND NOT DONE

- STEP 1: done (this file).
- FAMILY E: not begun. FAMILY C: not begun. FAMILY I: not begun.

## RESUME PLAN

1. Fetch the record and read the chair's entries newer than N-39 that name this seat, the cultures' words or a
   ruled age.
2. FAMILY E for the eleven cultures, the five first, then the six in N-38 point 3 (d)'s order; close it in
   `REPORT.md` and `FOR-THE-BUILDER.md`; push; one line to the chair.
3. FAMILY C, then FAMILY I, the same way. Close with `WORDS CHECK 1 READ <sha>`.
