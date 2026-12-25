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

- b. "Ana" is not found in "Ana Maria": src/domain/townEdit/namesStanding.js, tests/ui/heldNamesWhole.test.js.
- c. (a part) the site's search never finds the hidden Calamity page, and a test holds it.
- d. e2e/paper-edge-straightness.spec.js: the floor of the fade is 50 px.
- e. The first screen after the day's free town runs the paper's full length already (wide-forms took the box of 720 px away); its case stands in
  e2e/every-page-uses-its-paper.spec.js.
- f. "Designer mode": the search held it as a typed word; it has "builder" and "builder mode" in its place.
- docs/BRAND_AND_STYLE.md: its table of measures said the two old sheets; it says the one paper now. The paragraph under "Widths" is written anew, for
  the chair's reading. The line "To be filled" on where a settlement's paper ends stands until chair-cures is in.

## The proof of the first half

- npm run build: green. scripts/boot-smoke.mjs --dist dist: PASS, 810 of 810 chunks. No ring among the 810 chunks and 14095 edges.
- typecheck 167 of 167, domain-strict 1113 of 1113, lint 0 errors (the push hook).
- 137 test files changed by the lanes, and the dormancy fence (green, its number unmoved): seven reds, each settled in its own commit, and one that waits,
  tests/ops/migrationRehearsal (no change 267 until account is in).
- Browser, chromium, 145 of 145: paper-edge-straightness, town-opens-at-top, saved-on-create, site-search, jump-to, ribbon-one-on-every-page,
  home-scroll-cue, corner-buttons-box, pulled-page-keeps-its-places, wide-forms, compendium-wide.
- Looked at, at 1440x900, 820x1180, 390x844 and 2560x1440: home, Pricing, Guide, About, Terms, Privacy, Roadmap, Compendium front, section and entry,
  Search, Support, sign-in, page not found, Create (visitor, member, after the day's town, the long form), Library, Account (Profile, Data and
  privacy, Support), a forged town, saved, its Overview, NPCs, Economics, Services and Power, "Add NPC" and "Change institutions". Nothing cut, nothing over
  another thing, no sideways scroll. The Gallery was seen to open, and is not yet looked at in pictures.

## What is next

The lanes of point 15 as each ends (leaving-create, account, tonight and wide-dossier are being joined), then the wording pass.

## What is red and why

- 22 cases of tests/ui/dossierRailLive, tests/ui/bookmarkLinesSwitch and tests/components/draftActionsInTheBox: named in last-checks' STATE;
  lane/chair-cures-2026-12-25 sets them.
- tests/ops/migrationRehearsal: see above.
- The reds that stood before are in docs/chair/2026-12-25/guidelines/OLD_REDS.txt. Beside them, red at e604dbd5d4 too:
  tests/design/organicHousesTowns (2), organicPeopleTowns (2), organicSamples (1), the sample settlements the chair renews at the end.
- A wider run (556 files that name a file two lanes changed) is under way as this is written.

## For the chair

- src/domain/townEdit/houseWorking.js asks generators/economy/goodsAtSeam.js (import-cut): a new edge from domain to generators, written into the list of
  tests/build/domainGeneratorsBoundary.test.js with its reason, as the lists before it were. That list is to shrink; strike it if you see another way.
- The page /search lists the site's pages in two columns at a desk, as its lane built it.

## Places where two lanes said the same thing in different words

None yet.

## Sentences proposed to the chair

None.

## A slip, for the chair

Three text searches of the join ran over all of tests/ and so read the nine closed files as well (one for the word sheetReader, one for the name of
the Calamity switch, one for names of changed files, whose exclusion did not hold and which named six of the nine). They only looked for a match:
nothing of the nine was printed, none was run and none was changed. Every later search takes git's list of files less the nine.
