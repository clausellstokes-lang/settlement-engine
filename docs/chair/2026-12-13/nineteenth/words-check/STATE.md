a81a3e0bb06e2be9257f034b308e997af3874bd5

# WORDS CHECK 1: STATE (a reader seat of the nineteenth chair; written 13:42 UTC, family C added 14:17 UTC, on 2026-12-13)

The line above is `git rev-parse HEAD` at my start: the tip of `lane/south-asian-build-2026-12-13`, read by name at
seating and equal letter for letter. My branch `lane/words-check-2026-12-13` was made there and follows no lane.

## THE BASE (STEP 1, pushed at `ea0e14abbf89`)

- Seating message held. Start file `prompts/START-WORDS-CHECK-1.txt` on the record at `e52401b7b6ae`: sha256
  `6885adef12d5165d720660048ead1f7e03c9771bac858cad83e7553de500348c`, equal.
- Read: COMMON-NINETEENTH.md whole; the start file whole; of the chair's file N-39 whole, N-38 whole with table B,
  N-34 points 5 and 6, N-29 points 4 and 5, N-23 point 4, N-22 points 2 to 4, N-20 points 3, 4, 5 and 11, N-19
  point 8, N-18 point 4, N-12 points 4 and 5, N-8 point 4. Later, at the record's `68aaa6265afb`: N-40 points 1, 4
  and 5 (it names this seat; it rules the Norse-, Celtic- and Germanic-inspired ages as I had asked them; its point 4
  names the honorifics' class and its point 4 (d) says family C meets the chair's measure of it).
- Lead tips, read by `git show` alone: `lane/cultures-measure-3-2026-12-13` at `fefe4e0fef61`,
  `lane/cultures-measure-4-2026-12-13` at `62116daa7b77`, `lane/house-names-check-2026-12-13` at `4d11f9f1bbdc`.

## THE STORED WORDS I READ, BY FAMILY AND FILE (my own search of the base, `grep` over `src`)

| family | the stored words | the files that hold them (file:line at the base) |
|---|---|---|
| E | the castellan | `people/poolMap.js:200`; `institutionalCatalog.js:1286` (the citadel's face); `faceHonorifics.js:152` |
| E | the manor; the Lord's steward's fief line | `power/rulingStructure.js:490`; `nobleRoles.js:11`; `institutionDescVariants.js:450-451`; `institutionalCatalog.js:1058`; `institutionDescVariants.js:1063-1064`; `display/institutionVocabulary.js:269` |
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

WRITERS THE MEASURES' REPORTS DO NOT NAME (by `grep` of the four reports; printing not measured by me): the pool form
"Constable" beside "Castellan" (`faceHonorifics.js:152`); the noble governor's fief gloss
(`display/institutionVocabulary.js:269`); "Lord Alderman" (`officeTitles.js:26-28`); "The Aldermen's Board"
(`powerData.js:82`); the history role "Escaped Slave/Serf" (`historyData.js:1102`).

## METHOD

The start file's: each stored word asked of the world's age; five grades (STANDS, STANDS THIN, DOES NOT STAND, NOT
FOUND, NOCOUNTER IN KIND); every row that does not stand asked twice, as the claim and as its denial; a search's
summary graded MAP, a page read whole PAGE READ, a work known RECALLED; no link in any pushed file. THE SEARCHES ARE
RUN BY HELPERS, one family at a time and only for it: a brief written once to my scratch (the rules, the grades, the
stored words with their lines, the output's shape), each helper given two or three cultures, their ages, the
candidates to test and a hard cap of searches, the caps summing under the turn's 200. Each helper writes one table
file to my scratch; I assemble `REPORT.md` and `FOR-THE-BUILDER.md` from those files by shell, read every row's verdict
and reading's word myself, send the rows that do not stand to the chair as each helper closes, and add my own notes
(the report's "THE READER'S NOTES"). Family E's brief, its five helper files and the assembly commands are in my
scratch only; the report keeps each helper's table and every query it ran.

## DONE AND NOT DONE

- STEP 1: done, pushed `ea0e14abbf89`.
- FAMILY E: DONE, in this push. 110 cells (11 cultures, keys E1 to E10), 166 searches in one turn: stands 9, thin 11,
  do not stand 70, not found 0, no counterpart 20. Every row that did not stand was sent to the chair by message as
  its helper closed (four messages, about 13:36 to 13:39 UTC; two of my labels ran ahead of the clock and were said so
  by name). My own reading beyond the helpers' grades: the seat titles "Burgomaster", "Lord Burgomaster" and "Doge"
  are nations' own words, so where a world had no merchants' government the plain "the first of the merchants" prints
  (report note 1; FOR-THE-BUILDER's last section).
- FAMILY C: DONE, in its own push, in a second turn (the search count restarted by a scheduled message to myself at
  13:44 UTC). 334 rows graded over the overlay, the ladders, the latent title lists (by class) and the stored-face
  class; 176 searches: stands 117, thin 35, do not stand 141 (93 print today, 48 latent), not found 9, no counterpart
  32. Every row that did not stand was sent to the chair as its helper closed (five messages, 14:11 to 14:16 UTC; one
  label, 14:13, ran about a minute ahead and was said so). The five waiting cells read: four do not stand, "Strategos"
  stands. My own finding beyond the helpers: a ladder cell of a family with no base ladder cannot be emptied, since it
  falls back to the culture-blind seat title ("Burgomaster", "Doge", "Alderman", "Mayor"); FOR-THE-BUILDER gives the
  in-cell words. The stored-face class: the four built cultures' 28 pairs by execution (the names' rows lane at
  `49edaa3e8dc1`), the six's pairs as the record names them; the census of the six is the builder's measure (N-40
  point 4 (c)).
- READ AT THE RECORD'S `3cda12c129ba` BEFORE THIS PUSH: N-41 point 8 (NOCOUNTER prints the plain word naming the
  game's own office; a nation's own title never prints outside its culture) and N-42 point 7 (family E's table ruled;
  a cross-table first; its (i) names four items for family C and its (j) sends the claim "First Senator" for the
  Latin-inspired seat of the Doge). THOSE ARE FAMILY C'S ADDENDUM, DONE at 14:30 UTC in this turn (8 searches more,
  184 in the turn): "First Senator" does not stand ("Magistrate"); four Norse government names do not stand ("Town
  Assembly", "City Assembly", "Assembly", "Free Men's Assembly"), "Grand Council" thin; "senate" stands as plain
  English; the renamed houses' governments follow their houses (a cross-table row). In REPORT's family C section and
  FOR-THE-BUILDER's addendum table; the one table updated.
- FAMILY I: not begun.

## RESUME PLAN (a successor starts here alone)

1. Fetch the record (`git fetch origin +refs/heads/lane/chair-2026-11-08:refs/remotes/origin/lane/chair-2026-11-08`)
   and read the chair's entries newer than N-40 that name this seat, the cultures' words or a ruled age. A ruling on
   family E's rows binds as a message does.
2. (DONE at 14:17 UTC; kept for the record of how it was asked.) FAMILY C in a NEW TURN (the search count restarts per turn). The cells: `FACE_HONORIFICS_BY_CULTURE`
   (`faceHonorifics.js:272-406`), `CULTURE_OFFICE_TITLES` (`cultureOfficeTitles.js:135-226`), each culture's `titles`
   in `namingData.js`. FIRST the cells that wait (the Celtic-inspired sovereign beside its headman; the Greek-inspired
   commander's and high priest's cells; the Slavic-inspired "Golova"; the Latin-inspired "First Consul"; the
   Norse-inspired headman's honorific), then every other cell; the four cells ruled on 2026-12-13 as claims (the
   Latin-inspired first magistrate "Magistrate"; the Germanic-inspired free city's "Burgomaster"; the Celtic-inspired
   council's "Elder"; the Steppe-inspired cells of N-34 point 6 (c)); and N-40 point 4's ruled "Master" and "Posadnik".
   TABLE THE STORED-FACE CLASS (seating message point 5 (c), N-40 point 4): for every culture, each stored face whose
   ruled face differs, the honorific that prints today beside the reading's word. The leads found in passing are in
   the report's family E note 5. A plainly standing cell takes no search (RECALLED). Helpers by the same method, caps
   summing under 190.
3. FAMILY I in a further new turn: read STAPLE BUILD's STATE on `lane/staple-build-2026-12-12` first (what is ruled;
   open none of it again), then one table, a food word by a culture.
4. Close: `REPORT.md` one table whole, `FOR-THE-BUILDER.md`, this file; push; send `WORDS CHECK 1 READ <sha>`.
