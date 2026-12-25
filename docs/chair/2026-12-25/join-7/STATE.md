# JOIN 7: all lanes into one copy

Branch lane/join-7-2026-12-25, cut from lane/last-checks-2026-12-25 at 9b75f00afb. No pull request, by the order.

## The lanes that are in

| Lane | Head merged | What clashed | How it was settled |
|---|---|---|---|
| wide-pages | 95145dedf6 | nothing | |
| wide-site | fe2f1f63f2 | generate-wash-outlines.mjs, wash-home.css | both wants kept: wide-site's deals (forge 6, commons 3) and `footOf`. Read at 1440, 1920 and 2560 px the first sheet's foot still ran 207 px and the second's 261 px, so both have a foot of their own too (3rd and 2nd deal: 148 and 182 px at the most). The css is the generator's. |
| wide-forms | c1ed1dae19 | HomeHero.jsx, siteGrammarSheet.test.js, sheetReader.js | wide-forms' line; one reader of sizes (its splitter) with the cases of all lanes |
| wide-text | e706d9d3c0 | page-widths-rule.spec.js, washWrapper, viewGrounds, siteGrammarSheet | the old rule's file is gone; its addresses are in e2e/every-page-uses-its-paper.spec.js, the pages that are read among those whose words fill the paper |
| wide-compendium | 5ef616ba89 | the size readers | the one reader; STILL_BEING_FITTED is empty; /set-new-password and a maker's page in the Gallery are added |
| chair-tests | 2f3bb94ed6 | nothing | |
| visit-tests | 090feee67d | createFirstScreen.guards | "Builder mode" and "Visit" |
| guidelines | 044377fcce | PageFailed, two account sections, libraryListStates, galleryPage.css, three censuses | the wide form of the page that failed; its colours with wide-forms' sizes; no cap; 3 px ring and the picture's height; the counts measured again (borderRadius 30, /forge 194, /settlements 265, the walk 1008) |
| import-cut | d221dec7b0 | nothing | |
| support-pictures | be10d893bd | nothing | |
| what-changes | 3aa6058ebf | editKitPage.css | the words' column as wide as the page leaves it, the right column what-changes' 16rem |
| site-search | 73d33cb027 | page-widths-rule.spec.js, RoadmapPage.jsx, pageBackgrounds.js | wide-text's page with each entry's lasting id; /search on the one paper and in the new test. The Roadmap has no mark beside an entry any more, so the search takes the state from the heading over it |
| cards-true | 364d705e87 | nothing | |
| saved-on-create | 181d424e1d | GenerateWizard, DossierRail, freshSaveSharingPage, phoneChromeFloor | both: a new town opens at its top, and the change to the saved page moves nothing; /forge 202 lines, for it reaches the saved page's files |

## Cures that are the join's own

- d. e2e/paper-edge-straightness.spec.js: the floor of the fade is 50 px.
- c. (a part) the site's search never finds the hidden Calamity page, and a test holds it.

## What is next

The proof of the first half (tests, build, boot, the look at the site), then the lanes of point 15 as each ends.

## What is red and why

22 cases of tests/ui/dossierRailLive, tests/ui/bookmarkLinesSwitch and tests/components/draftActionsInTheBox: named in last-checks' STATE;
lane/chair-cures-2026-12-25 sets them. The reds that stood before are in docs/chair/2026-12-25/guidelines/OLD_REDS.txt (on lane/guidelines-2026-12-24).

## Places where two lanes said the same thing in different words

None yet.

## Sentences proposed to the chair

None.

## A slip, for the chair

Three text searches of the join ran over all of tests/ and so read the nine closed files as well (one for the word sheetReader, one for the name of
the Calamity switch, one for names of changed files, whose exclusion did not hold and which named six of the nine). They only looked for a match:
nothing of the nine was printed, none was run and none was changed. Every later search takes git's list of files less the nine.
