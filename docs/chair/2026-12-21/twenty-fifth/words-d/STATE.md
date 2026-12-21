# WORDS 3 on lane/words-d-2026-12-21 STATE

Base: fc53a5d44472e43cbe8a62e0f9d1364a02578cdb (lane/words-b-2026-12-21), cut by the chair's ruling (b) of 2026-12-21.
The earlier lane lane/words-c-2026-12-21 stands at 703548ba (groups A and B; its STATE is docs/chair/2026-12-21/twenty-fifth/words-c/STATE.md there).

## BUILT
- Unit 1, the two stale pins: f1957af2.
- Unit 2, the report box's line (held): ea555233.
- Unit 3, the search field's example: 3027abe8.

## RED AND WHY
- Unit 1 on the base: red, 3 cases sought a button "New link" (partyLinkShareDialog.test.jsx :51, :65; shareToGalleryReloadSeed.test.jsx :179).
- Not mine, red on the base: tests/components/shareToGalleryReloadSeed.test.jsx "all <ShareToGallery mounts pass ..." (expects 3 or more mounts, finds 0).
- Unit 3 on the base: red, tests/ui/dossierSearchExampleFinds.test.jsx 9 of 12 ("forger" found nothing in 3 of 4 born towns, on all three pages).

## NOT FOUND
- Unit 2: "Reports are reviewed by developer/admin accounts." is not on this base (cut by 3b20eb27); the line is written anew in the place and style of 68ddcf1be9.

## NOT BUILT
- (none)

## FOR STRIKING
- Unit 3: the field keeps the base's form "Search this dossier: <word>"; with no word found it reads "Search this dossier".
- Unit 3: the example is a common word of the search's table (dossierSearchWords.js), read from a starting point keyed to the town (id, else seed, else name; FNV-1a), the first that finds at least one result in the reader's own enumeration; a word of any person's name in the record the bar is given is skipped. src/domain/dossier/dossierSearchExample.js.

## SECURITY CLASS (unit 3)
- New file tests/security/dossierSearchExampleWithheld.test.js: (1) a word held only in a maker-only field is never a reader's example; (2) a person whose name is a common word: that word is no page's example; (3) every page's example is held by a row that page serves.
- Plants on a scratch copy, not committed: (A) enumerate as the maker for every reader -> case (1) red; (B) drop the name skip -> case (2) red. Both restored.

## TESTS RE-AIMED (file: old -> new, cause)
- tests/components/partyLinkShareDialog.test.jsx (3, one an absence) and tests/components/shareToGalleryReloadSeed.test.jsx (1): /^new link$/i -> /^make new link$/i (the page's "Make new link").
- tests/ui/dossierSearchExampleWords.test.jsx: 'Search this dossier: forger' -> 'Search this dossier' (a bare record with no tabs finds nothing).
- tests/ui/lookChromeSearch.test.jsx: 'Search this dossier: forger' -> the field's name alone, or with a common word of the table.

## RESUME PLAN
1. Read COMMON-TWENTY-FIFTH and this file.
2. Units 1 to 3 built and pushed (shas in BUILT); unit 2 joins after the chair's and a second reader's reading.
3. Wait for the chair's next order by message.
