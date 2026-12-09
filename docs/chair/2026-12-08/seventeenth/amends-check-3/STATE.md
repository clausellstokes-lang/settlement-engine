STATE: `git rev-parse HEAD` = cdd43784ba505aab9a3b9dbe4c02002aa6e83abd (the join `lane/fourth-join-2026-12-06`; this branch made from it, nothing merged into it).

# AMENDS CHECK 3: the doors lane read before it joins

A READER seat of the seventeenth chair. The lane read: `lane/doors-cures-2026-12-08` at 32e27953b207cbc64fe6267f34476818f3d6e185 (base c27c4038816b72bb9a5333b3580b44c70fd9f8f6; unit 1 at 4af42013b), fetched read only into a detached worktree outside this checkout, never merged, never pushed. Its STATE read only from "# DOORS 25" to the end. Built once (`npm ci`; `npm run build -- --mode e2e --outDir <dir>`; the vite build whole, the postbuild prerender failing as foretold). Began 04:24 UTC, 2026-12-09. No pull request. No real account signed in: the walks use the e2e build's own mock-auth seam.

## THE WORD OF THE WHOLE READ: AC3 AMEND

| part | row | word |
|---|---|---|
| B | B3 what the table lacks | AC3 AMEND |
| B | B1 word for word | AC3 STANDS |
| B | B2 reached or not | AC3 STANDS where read (rows 1, 4, 5, 7, 8, 11, 16); NOT READ by render: rows 9, 10, 13, 14, 15, N2 |
| B | B4 the count by class | AC3 STANDS |
| A | A1 the old guarantee against the new | AC3 AMEND |
| A | A2 the builder's plants 12, 13, 14, 15, 10 | AC3 STANDS (plant 10 red more widely in my form) |
| A | A3 four plants of my own | AC3 AMEND |
| A | A4 liveness, the ledger unmounted | AC3 STANDS |
| A | A5 the arm three times, the four neighbours | AC3 STANDS |
| A | A6 the files the diff names | AC3 STANDS |

THE AMENDS, said as guarantees:

1. THE TABLE: it lists every sentence a person can meet, reached while its door is closed, that names or promises a closed thing, marked or not (the table already lists one marked row, 18); the sites in B3 below join it, each with its reach and its class, before the owner decides from it.
2. THE ARM: while the Realm is closed, it reads what the DM Screen prints and speaks the way a person meets it: a word split across elements is one word to it, as it was to DOORS 24's arm; every state a person reaches through the screen's controls is walked, the commonest outcome of applying the ledger's entries among them; and every attribute a screen reader speaks or a select displays is read.

## PART B: THE OWNER'S TABLE (31 entries; row 20 is ten sites)

### B3: WHAT THE TABLE LACKS (sent to the chair at once, in two messages)

HOW: my own walker (`tools/walkPages.mjs`) served the e2e build and took 121 states in Chromium: every route of `src/lib/routes.js` as a signed-out visitor and as a free account; the Account's eight sections; the Library and a saved town with one save; the DM Screen with a town open; Create after a town is made and saved, the palette, the feedback panel, the account menu, the sign-in dialog, both Create modes; then `tools/walkTabs.mjs` took a saved town's eight dossier tabs, the town a draft and canon. The registry not doubled (all four doors closed), nothing opened. Each state dumped: the visible text, every text node (hidden ones too), every spoken name or tip (aria-label, aria-description, aria-roledescription, aria-valuetext, title, alt, placeholder) and the head's description and title lines. `tools/sieveDumps.mjs` sieved them for the closed-thing words (the Realm, the living world, a world that runs or advances, the pulse, a clock or tick, sieges and wars, a pantheon or patron deity, rumours, neighbours, custom content and homebrew, shared maps, campaigns and worlds; then a second pass for the auspice, the Chronicler and the Letter): 311 distinct lines, each read against the table. Beside it, a grep of `src` for the same words in strings (1847 lines; the copy files `src/copy/*` read line by line, 76 lines), and the components behind the hits that the walk could not reach read by source.

UNLISTED, reached while the door is closed (the table's own classes):

| # | where a person meets it | the sentence, word for word | door; reached | class | path |
|---|---|---|---|---|---|
| U1 | About, What this Is (also where /about, /how-to and /compare/* land), every visitor, UNMARKED | "Once a campaign advances, 16 live causal variables sit under every settlement (...) Above them ride 9 pressures (...) Advance time and they shift together: a war drains economic capacity, which lowers the settlement's strength, which feeds the drive back toward peace. That loop is why the war layer ends its own wars." | Realm; YES | PLAIN | `src/components/howto/AboutManifesto.jsx:247-253` |
| U2 | the same page, the comparisons, UNMARKED (implicit: a contrast that says SettlementForge runs time) | "What it does not do is move time forward or tell you why the place is the way it is. Draw the world there, then let SettlementForge simulate ..."; "... and it does not run time forward." | Realm; YES | PLAIN (borderline) | `src/components/about/CompareSection.jsx:63,71` |
| U3 | the Gallery, every visitor, UNMARKED | the filter "Has patron deity" (its label and spoken name): the same thing as row 13's "Has deity", which the table counts closed | Realm, custom content; YES | PLAIN | `src/components/gallery/GallerySidebar.jsx:99` |
| U4 | any dossier's War tab, almost always (the tab is always in the strip; with no war read-model it shows this), under the "Available at launch" pill, UNMARKED | "From here you raise {name}'s troops, send them out, call them home, and read what they report back." | Realm; YES | PLAIN (the sibling of row 10) | `src/components/new/tabs/WarTab.jsx:118-128` |
| U5 | the Guide, every visitor | "Custom items appear in the Settlement Editor catalog and sync to your account.": after the mark that ends the My Custom Content sentence, a sentence of only the closed thing with no mark of its own | custom content; YES | PLAIN | `src/components/HowToUse.jsx:499` |
| U6 | the Library's campaign strip, beside 20a and 20b | tip "Dominant faith: {name} ({tier})" over "{name} · {tier}"; tip "Wizard News recency" over "News this week" / "News {n} week(s) ago"; tip "Festivals whose window opens later this season (from the world's traditions)." over the almanac line | Realm; ONLY WITH OLDER DATA | PLAIN (under 20a's one mark) | `src/components/settlements/RealmStrip.jsx:167-169,174-179,185-186` |
| U7 | the landing, every visitor, MARKED at its heading | "THE REALM" / "CARTOGRAPHER" [mark] / "Make it canon. Then let the world happen to it." [mark] / "Canonize the draft and Cnocby becomes part of your campaign: ... Put it on the world map in the Realm with the towns around it, tie them together by trade and grudge, and add your own gods, guilds and goods in the Compendium." / "Then advance time. ..." / the demo "ADVANCE TIME · WEEK 12", "REALM CLOCK", "Advance time", "Beside it, the region: what the neighbours did while Cnocby was busy." | Realm, custom content; YES | ALREADY MARKED (and SELLING: it names Cartographer) | `src/copy/landing.js:171-226` |
| U8 | the landing, the Cartographer card, every visitor | "Unlimited saves, unlimited exports, and gallery import. The living simulation: the Realm, wars that end themselves, and custom content." [mark] | Realm, custom content; YES | ALREADY MARKED, SELLING | `src/copy/landing.js:288` |
| U9 | Pricing, every visitor, each with its mark | "Advance time and the region runs for years"; "The self-ending war layer: sieges, coalitions, conquest"; "The living pantheon: deities contest converts and rise"; "Custom content"; "Set a realm to living, and when you come back after a week or a season the time has passed: wars resolved, prices moved, chronicles written."; "Compile homebrew content"; "Construct a realm from intent"; "The living Realm (advance time, neighbours)" | Realm, custom content; YES | ALREADY MARKED, SELLING | `src/copy/en.js:695-697`; `src/copy/pricingPage.js:33,102,142,145` |
| U10 | the Gallery's two hubs, beside row 12's blurbs | the titles "Settlements at War", "The Most Alive Worlds" (in each hub's strip) and their head lines (og:title; the description is the blurb) | Realm; YES | PLAIN; SEARCH for the head lines | `src/lib/galleryHubs.js:56,63` |
| U11 | the Library's notes, borderline (a lower-case realm, as row 10 counts one) | "Every realm here began exactly where yours does now." (the empty shelf, every visitor); "... the realm rewards a keeper who lets places touch." (several saves) | Realm; YES | PLAIN (borderline) | `src/copy/en.js:928,937` |

Of note, not sentences: the header's "Realm" on every page and the palette's "Go to Realm" name the Realm; its page shows the door. CHECKED AND NOT A MISS: the next-action rail's "Send it to the Realm" / "Open the Realm" are withheld by the door (`NextActionRail.jsx:161,187,286`); the Guide's living-world section, its World Map row, its Library row and "The Realm's map" carry the mark; the About page's custom content and neighbours sentence carries the mark; the Account's SB3 carries it.

NOT SEARCHED: the configured build (the Gallery with listings, a listed settlement's public frame, a party link); the dossier's inner sections by render (Rumors, War, Faith, Institutions, Services: read by source only, so rows 8, 10, 20g to 20j and U4 are not proved by a render of mine); states that need three or five saves, a canon campaign or a campaign folder (row 13, row 14, the strip: by source); hover-only tips and popovers that mount on hover; the PDF and JSON exports (the World Book, the campaign and settlement PDFs; `src/pdf/sections/FaithWar.jsx` holds 18 hits, EXPORT, unread); phone widths; email; the Compendium's entries other than one (its sections were walked); `src/data` and `src/generators` (the made town's own fiction); the staff-only editor and Admin.

### B1: WORD FOR WORD

Every one of the 31 entries read at the tip by the path the table gives: ALL MATCH, word for word. Notes, none a mismatch: row 15's chapter is 'The Realm Map' in source (capitals as printed); row 3's clause "and {n} custom-content definition(s)" prints only when that count is not zero; row 10's added DM sentence is gated by `dmView`; row 20c's label "Clock-bound" stands at `PhaseBadge.jsx:130` beside the tip at 121; row 19's five siblings counted at `accountImport.js:209-238`.

### B2: REACHED OR NOT

By my render (the walker): row 1 YES (/about/guide, visitor and free account); row 4 YES (/about/guide); row 5 YES (the Guide's, the Gallery's and the default head lines; the default on 21 states); row 7 YES (a saved town: "In the Realm", tip "Living in the Realm."); row 8 YES (a saved town: the Institutions help); row 11 YES (the head of /compendium/living-world); row 16 YES (/terms, /refunds). Each as the table says. NOT READ by render: row 9 (no campaign of two canon towns on a confirmed channel was built), row 10 (the Rumors section not opened by my walk), row 13 (five saves), row 14 (a third save), row 15 (the World Book), N2 (its trigger not driven). For these the table's reach stands unproved by me.

### B4: THE COUNT

31 = PLAIN 23 + SELLING 3 + SEARCH 2 + LEGAL 1 + EXPORT 1 + ALREADY MARKED 1. PLAIN 23 = LEFT 11 + the mark 9 + left out 3, each list as the table names it. NEW 3. Reached: YES 16, ONLY WITH OLDER DATA 12, NO 3. Every sum holds.

## PART A: THE ARM (`tests/components/doorsCuresCensusRows.test.jsx`, its first row)

### A1: THE OLD GUARANTEE AGAINST THE NEW

One thing the old held is no longer held: DOORS 24's arm read the page's `textContent`, which joins the text of neighbouring elements, so a closed word split across two elements (or two text nodes) was read whole; the new arm reads node by node, joined by line breaks, so the same split word is read as two pieces and is not seen. PROVED: the same plant against DOORS 24's arm (its file from c27c40388, put beside the arm for one run, then removed) RED 1 of 8, exactly the first row, by EXCLUSION; against the new arm GREEN 8 of 8. Control: DOORS 24's arm unplanted at the tip GREEN 8 of 8. Everything else the old held the new holds (the same anchor, the same nothing-open row, the same empty-line row).

### A2: THE BUILDER'S PLANTS, MADE AGAIN FROM ITS WORDS

| plant | the builder's table | mine | restored |
|---|---|---|---|
| 12, the ledger's two card titles name the letter | RED 1 of 8, by EXCLUSION | RED 1 of 8, the first row, by EXCLUSION | `TableLedgerPanel.jsx` d6f33c684e014256 EQUAL |
| 13, a span naming the letter in the dossier's facts line | RED 1 of 8, by EXCLUSION | RED 1 of 8, the first row, by EXCLUSION | `DmScreen.jsx` aaeb33d03d39d9c1 EQUAL |
| 14, the faces' control's spoken name names the letter | RED 1 of 8, by EXCLUSION | RED 1 of 8, the first row, by EXCLUSION | `DmScreen.jsx` aaeb33d03d39d9c1 EQUAL |
| 15 (control), the fixture's tier holds both words | GREEN 8 of 8 | GREEN 8 of 8 | the arm's file 446b70b950ba5d42 EQUAL |
| 10, a subtitle on the head naming the letter | RED 1 of 8, exactly this row | RED 2 of 8: the first row AND the nothing-open row, both by EXCLUSION (a subtitle on the head shows in both states; the builder's form, not given in its words, may show only with a town open) | `DmScreen.jsx` aaeb33d03d39d9c1 EQUAL |

### A3: FOUR PLANTS OF MY OWN (RULE 13: their forms went to the chair by message; this file says only what is not held)

| plant | what it is | result |
|---|---|---|
| (i) | the closed thing named in a state of the screen the arm does not walk | GREEN 8 of 8: A FINDING. The arm walks the ledger's apply only to its failed and partial outcomes. |
| (ii) | the closed thing named in an attribute the arm does not read | GREEN 8 of 8: A FINDING. Left out of the arm's read, among what a screen reader speaks or a page displays: a select option's `label`, an optgroup's `label`, an input button's `value`, `aria-keyshortcuts`, the braille labels, text that CSS writes (`::before`/`::after` content, which jsdom does not compute), and names by reference (`aria-labelledby`, `aria-describedby`) to an element outside the rendered container, as a portal puts one. |
| (iii) | the closed thing named with the word split across two elements | GREEN 8 of 8: A FINDING (and A1's loss). |
| (iv) | the closed thing named in the screen's own words in the line that carries the town's name | RED 1 of 8, the first row, by EXCLUSION. The set-aside by value takes out only whole strings of the fixture's town, so the screen's own words beside them stay read; it could hide a fault only where the screen printed its own words byte-equal to one of the fixture's own values, which is not a fault of the screen's words. |

Each planted file restored, sha256 equal (`TableLedgerPanel.jsx` d6f33c684e014256, `DmScreen.jsx` aaeb33d03d39d9c1); the scratch worktree's status empty after every run.

### A4: LIVENESS

The ledger no longer mounted by the screen: RED 2 of 8 (the first row: "expected [] to deeply equal [ 'ledger' ]"; and the row with the Realm opened, which asks for all four panels). The arm does not pass on an emptier page. `DmScreen.jsx` restored, aaeb33d03d39d9c1 EQUAL.

### A5: THE RUNS, BY NAME (`sh scripts/gate-tail.sh npx vitest run <file>`, at the tip, unplanted)

| file | result |
|---|---|
| `tests/components/doorsCuresCensusRows.test.jsx` | GREEN 8 of 8, three times (exit 0 each) |
| `tests/components/doorSites.walker.test.js` | GREEN 4 of 4 |
| `tests/lint/presumedThings.walker.test.js` | GREEN 43 of 43 |
| `tests/components/underDevelopmentDoors.test.jsx` | GREEN 28 of 28 |
| `tests/lint/negativeAssertionAnchor.walker.test.js` | GREEN 9 of 9 |

### A6: THE FILES THE DIFF NAMES

`git diff --name-status c27c4038816b72bb9a5333b3580b44c70fd9f8f6..32e27953b207cbc64fe6267f34476818f3d6e185`: two files, both modified: `docs/chair/2026-12-08/seventeenth/doors-cures/STATE.md` and `tests/components/doorsCuresCensusRows.test.jsx`. No source file changed, as the builder says.

## COUNTS

States walked 121 + 18 tab states; sieve lines read 311 + 16; source lines grepped 1847 (copy files 76 read whole); plants 15 runs (my 4, the builder's 5, A1's 2, A4's 1; 3 more are the unplanted arm), every one restored with sha256 equal; test runs by name 19. Tools: `tools/walkPages.mjs`, `tools/walkTabs.mjs`, `tools/sieveDumps.mjs`, `tools/plant.py` (a reader's tools, never the product's). The dumps and run logs stay in the seat's scratchpad.

## NOT READ

B2 by render for rows 9, 10, 13, 14, 15 and N2. B3 where listed under NOT SEARCHED above. To resume: `node tools/walkPages.mjs <tree> <dist> <out>` then `node tools/sieveDumps.mjs <out>`; the inner dossier sections want a walker that presses their own buttons (they carry no tab role).
