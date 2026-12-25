# Audit of the joined release

Branch lane/audit-2026-12-25, cut from lane/join-7-2026-12-25 at 83a364e4, with lane/power-says-2026-12-25 (b2c25dfc) merged first; the merge was clean.
No pull request, by the order.

Looked at on a built copy and on the two dev servers of playwright.config.js, in Chromium. "Crawl" below: every page of a settlement opened by its tab, its last
line, its paper, its rooms, its lines' length, cut words and sideways scroll measured, its words kept and searched. Settlements read: a thorpe, a town and a city.
Sizes: 1440x900, 820x1180, 402x874, 1024x768, 1920x1080, 2560x1440, 720x450 (a desk at 200 percent), 1440x520 where a point asks.

## The points

### A. The pages of one settlement

| Point | Verdict | Where, and what was measured |
| --- | --- | --- |
| 209, 221 | holds | Crawl, saved, unsaved, shared. The paper is wholly gone 125 to 152 px under the last line of a long page, half gone about 100 px under it |
| 260 to 263 | cured at 820 | Pixel rows, header's arrow to sheet against paper to ribbon (the reading itself moves by up to 13): 60 and 60 at 1440, 60 and 57 to 73 at 1920 and 2560, 46 and 49 at 1024. At 820x1180 it was 60 against 30 to 43: the rule counted the footer, which waits behind the bar there. A phone's ground is the paper itself, so no picture shows |
| 210 | holds | Crawl: visitor, member, saved, forged, shared. In no bookmark and in no "Actions". (The page Campaign context says when narration opens; that is no such line) |
| 211, 239 | holds | Real wheel at 1440: a run up from 1,200 px stops at the top, nothing moves; after a pause the picture stands 1.1 s and the page is back; a strong run 1.6 s with its own way out and back on this busy machine |
| 213, 225 | holds | Forged, saved there, same address: quills and eyes, "Change ...", "Add ...", "Hide marks", Notes with Versions, Community with Sharing and Comments; "Undo" after a change on a saved page. A phone reads and does not edit, as ordered before |
| 215 | holds | Words of every page searched: none speaks of magic in the world at large |
| 216 | holds | Pictures at 1440 and 402: labels and entries on the page's own two lines, one spacing |
| 236, 247 | holds | No line ends early with nothing beside it, at any size; e2e/dossier-uses-the-screen green |
| 237 | holds | No sideways scroll, nothing cut, at the six sizes; the row of tabs scrolls in itself on a phone, by design |
| 242 | holds | e2e/town-opens-at-top (7 of 7) and visit-samples (all) |
| 246, 272 | holds | "Jump to" on every page at 820, 720 and 402, beside "Actions" where the page has any; no lone link; the arrow floats at the lower right on a phone |
| 253 | holds | Two words in Temperament; twelve hands of suggestions for Flaw, none contrary; the lists' own tests green |
| 257 to 259 | holds | A town, a city, a thorpe: 62, 97 and 43 sentences, none twice; the shared page shows none. "Preview as reader" asks the server, so it was not opened here; the served record's own tests are green |
| 258 | holds | "Could contend, bound to the ..." for the maker, "Could contend" for a reader |
| 268 | holds | First three in their row; the last part names a ruler again only where they answer to criminals; each criminal leader once |
| 269 | holds | 402 px: 40 px of painting left and right; the steps one block, 87 px from either side |
| 270 | cured | The Chronicle told its reader in plain words who may see it. Everything else already spoke as the clerk does |
| 271 | holds | "Active conflicts" before "Ties between the powers"; Relationships has neither it nor tensions |
| 212, 214 | holds | 153 conflicts of 90 forged settlements, village to metropolis, read by the site's own rule: a person on each side in all, at odds in all; 295 of 306 among the first three. 42 more in thorpes and hamlets, the same |

### B. The other pages

| Point | Verdict | Where, and what was measured |
| --- | --- | --- |
| 206, 224, 244 | broken for sign-in and register | All others stand on the one wide sheet, their lines as long as it (e2e/every-page-uses-its-paper, 91 of 91). See 1 below; the page Search and the A to Z set their lists in two columns, see "To decide" |
| 221 | holds | 99 to 116 px under the last line at 1440 |
| 237 | holds | 39 addresses at 402, 820, 1440, 1920, 2560 and at 200 percent: no sideways scroll, nothing cut |
| 222 | holds | One gap of 24 px between buttons, 20 between rows, on all pages with sections; each press lands (e2e/jump-to, all green) |
| 222, 223 | holds | e2e/corner-buttons-box, all green: one button, fades in near the corner, no down button |
| 227 | holds | Not on the front page, not in the menu, not in the A to Z, not in the search; its address leads to the front page. The entry on the Great Calamity under Living world is another page and was left standing on purpose (compendium-true) |
| 228, 255 | holds, one word missing | In the ribbon on every page; results in groups, each at its exact place; names from inside a settlement found nowhere; Support when nothing is found. See 3 |
| 229, 230, 234, 235 | holds | Pictures at 1440, 820, 402 and 1440x520; e2e/home-scroll-cue green |
| 231 | holds | The same seven links; e2e/ribbon-one-on-every-page |
| 243, 245 | holds | e2e/leaving-create, back-one-screen, back-one-subpage |
| 243 (the name) | holds | "Builder mode" alone |

### C. Account, Support, Gallery, Library

| Point | Verdict | Where, and what was measured |
| --- | --- | --- |
| 217, 218, 219, 220, 241 | holds | Every section of the Account opened, words and buttons read, two looked at |
| 226 | holds | e2e/support-pictures, all green |
| 256 | holds | Opened as a visitor, at the very top of its Overview |
| 200 to 202 | holds | Library and Forge; the Gallery's pages are another's |
| 199 | holds on a desk and a tablet | 15 kinds of page at 1440, one at 820. On a phone none of these pages is offered. See "To decide" |
| 187 | broken for wool, and for iron ore in villages | See 2 |
| 194 | holds | "(transit)" stands with "Brought in and sold on" under it |
| 189 | broken | See 3 |

## Broken, not cured here

1. SIGN-IN AND REGISTER. /signin and /register draw a white box over a darkened home page, not the sheet. It keeps its old shape on purpose (wide-forms, STATE). A
   page of its own is a new part.
2. AN IMPORT TAKEN OFF IS NOT FELT WHERE A WORKSHOP TAKES EITHER OF TWO WARES. To see it: a town with weavers and no flocks; Economics, "Change trade goods", Imports, take
   off Wool, Save. Only the line Wool goes. Before, the page's own income line says that the work stops when the wool does not come; after, the line is reworded and
   nothing stops, nothing is dearer. Counted over forged settlements: wool felt in 0 of 21, iron ore in villages in 1 of 15; iron in towns and cities in 26 of 28 and
   their iron ore in 13 of 14, as wished (three times the price, stopped, short, in the siege's words, and no new row).
   Likely cause: src/data/supplyRecipes.js:200 (wool or flax) and :231 (iron or its ore); src/domain/supply/goodsAccount.js:373 (sidesOf) cuts the ware taken off alone,
   and the other one, which no list names, still comes. The account of goods is another builder's.
   Beside it: with iron taken off, "What changes" names a dearer good and what is left, and not that the blacksmiths stop and the watch goes short. Its files read no mark of a
   workshop (src/components/townPages/followsTold.js, toldWhole.js).
3. EVERYDAY WORDS.
   "cops" finds nothing in the settlement's search, on /search or in the Compendium. src/domain/dossier/dossierSearchWords.js:224 and src/lib/siteSearch/siteWords.js:108 hold
   police and sheriff, not cop or cops.
   The Compendium's own two searches match letters and know no everyday word: "sheriff" finds nothing in either, "pub" finds a public bathhouse on the front page, and
   "church" finds nothing in the section Institutions. src/components/CompendiumPanel.jsx (the section's filter), src/domain/compendium/searchIndex.js:195.
4. THE PRIVACY PAGE'S DESCRIPTION SAYS WHAT IS NOT SO (found on the way). src/lib/seo.js:96: research data "sent only if you opt in". The policy, the Account and the box of
   sign-in say it is on until it is turned off. It stands on /search and is what a search engine prints. The site's search reads that file, so it was left alone.
   Proposed: "The SettlementForge privacy policy: what is collected, what you can turn off, and how to ask for deletion."

## To decide

- One column: /search lists the pages in two columns until a word is typed (src/styles/searchPage.css:10), the A to Z stands in two (src/styles/compendiumPage.css:139). Both were
  set so on purpose.
- "What changes" on a narrow page stands over the words, not under them (src/components/townPages/townPages.css:90, "near the press"). It shows at 200 percent zoom, never on a phone.
  Taking an institution off names an import first, then the people.
- The Terms name the choice "AI model" in the Account, which is not drawn there until launch (src/components/legal/TermsPage.jsx:176).
- Words not yet saved on a page that edits are lost when the window becomes as narrow as a phone's: a phone turned from its side to upright does it. The page that edits is taken
  down at 600 px and is empty when it comes back.

## Cured here

- 270: src/components/changeLog/changeLogWords.js. tests/ui/changeLogTab.test.jsx was red with the new words and is green (90).
- 260 to 263 at 820: src/styles/siteWash.css, the window left is shorter by the bar at its foot. A new case in e2e/paper-ends-with-its-text.spec.js: 67 px where 99 were due, now 99; in pixel rows 60 and 60 at 820, 60 and 62 at 768.
- e2e/ribbon-one-on-every-page.spec.js: three cases were red before this lane too. They measured the last trace of a settlement's paper by the rule before the equal rooms;
  they read the card now.
- e2e/wide-forms.spec.js: the case of the editing pages was red before this lane too. It asked that a page shorter than the window end with its text; it leaves such a page to
  e2e/paper-ends-with-its-text.spec.js, as dossier-editing-pages does.

## Sentences for a reader that are new here

1. "Every change to this settlement, newest first. Off the record." The head of the page Chronicle, under Notes (src/components/changeLog/changeLogWords.js).

## Red, and why

Nothing by this lane. Run in Chromium: 22 spec files, some 370 cases. Red, and each red over the build made before this lane's cures as well where it says so:
- e2e/dossier-editing-pages.spec.js, six of 18 (at 1024, 1440 and 2560, both parts): "the last line has its room". Red before too, with readings that move from run to run
  (-20.8 to 1.5 rem). Measured by hand on the same pages, from the first frame on and once they stand: the last press ends 33 px over the paper's end, nothing under
  it. The cause of the reading was not found.
- e2e/site-search.spec.js, "a key press shows its results within a tenth of a second": 250 ms in the middle at ten keys in 1.2 seconds, before too. With a key every 0.7 seconds
  14 to 69 ms from the key to the drawn answer: the search is quick, and this machine, which has no graphics chip, falls behind in painting.
- Red once with three browsers at once, green since with less beside them: back-one-subpage (the Gallery, at a desk and on a phone), top-picture (under a second).

## How to run it again

- npm run build:edge-shared in a second worktree (its output is not committed), node e2e/support/engineServer.mjs from there, then the two dev servers of playwright.config.js.
- npx playwright test --project=chromium --trace off <file>, for the files named above; no source file may be edited while they run, or the store is loaded twice. The browser on this machine is newer than the project's Playwright, so launchOptions
  need its path.
- GATE_MUTEX_TIER=shared sh scripts/gate-mutex.sh --run -- npx vitest run --maxWorkers=2 tests/ui/changeLogTab.test.jsx tests/design/siteGrammarSheet.test.js tests/build/paperEdge.test.js
