# LAST LOOKS: where it stands

Branch lane/last-looks-2026-12-25, cut from lane/join-7-2026-12-25 at a38767e1. No pull request, by the order.

## What stands, by the numbers of the order

- 1. "Visit" for every button, picture and name that leads to a settlement: GalleryCard, GalleryListCard, GalleryMoreByCreator, SettlementCard (the name;
  the button beside it said it already), en.js hero.welcomeBack.openCta. In a row of the Library two things are now spoken "Visit {name}", the name and the button.
- 2. "Magic" for "Magic in the world" everywhere. Stored keys stay.
- 3. "and" for "&" in every heading, name, print, journal and search: src/domain/display/printedNames.js, incomeDisplayName.js, institutionDisplayName.js and the
  headings themselves. No stored name moved. tests/components/andWrittenOut.test.jsx (new) walks the three samples whole, page, print and journal;
  AND_CENSUS=1 walks twelve more settlements. Left: the files of the Realm's map (three headings), by the order.
- 4. EditableText: "Edit".
- 5. "cannot be published".
- 6. generators/narrativeText.js: six lines called the one who governs "it" or "its". See "Text of new settlements that moves".
- 7. History's age is the heading of a section (h2). "Daily life" and "Traditions" begin with the word of their tab: they were the two pages of a
  settlement's own text that had no heading of any kind. See "Where the order and the code differ", 1.
- 8. "against" in new/SummaryTab.jsx.
- 9. The comments.
- 10. The report form, the comments, the lines of a failed save or export, "Close", the brass plate (14 px at a desk, its disc's letter 13 on a phone).
  sweep.mjs measured every address and every page of a dossier: see "The measure".
- 11, 12. Fields of the report forms and of Support are a line; "Remove" is brown.
- 13. One red: src/domain/state/bands.js and the components. SaveQuotaMeter was cured in the join.
- 14. The chosen tab of the sign-in form is in the deepest ink.
- 15. 32 px between the columns of Foundations, of Magic's uses and of Divine influence (primitives/NameColumns.jsx, LABEL_VALUE_ROOM).
- 16. Cured in the join already: "What changes" stands in that column from the first moment, so the words end at it from the start.
- 18. Every row that waited for a lane holds (tests/docs/brandAndStyle.test.js, 12 of 12). The sentences no test holds were read against the tree: true, but one,
  set right (the column "What changes" stands from the first moment), and one that waits for lane/search-ideas-2026-12-25: "Related", in "Searching".
- 19. The five rows are in. "What they say" is written from lane/power-says-2026-12-25 and names no file, since the test asks that a file be there.
- 20. Of the fifteen points: cured here 1 and 2 (GalleryListCard.jsx, SettlementCard.jsx, en.js), 3 (GalleryReportDialog.jsx, GalleryComments.jsx), 4
  (SaveToLibraryButton.jsx, ExportDraftButton.jsx), 5 (DialogClose.jsx), 6 (AccountMenu.jsx, PublicAvatar.jsx), 7 (FeedbackWidget.jsx), 8 (PictureField.jsx), 9
  (HistoryTab.jsx), 10 but for the closed Realm (DailyLifeTab.jsx, TraditionsTab.jsx), 11 (bands.js and the components), 12 (SummaryTab.jsx), 13
  (AuthPanel.jsx), 14 (EmptyState.jsx, DesktopOnlyGate.jsx, track-voice-overhaul.mjs), 15 (pageBackgrounds.js).

- 17. Looked at and it holds: e2e/town-opens-at-top.spec.js, every case green. Nothing changed.
- 21. Measured; nothing to cure. See "The first page".

## The first page

Built twice, the start commit and this lane, and every script index.html loads was followed to its end: nine files each time.

- Before: 1,144,606 bytes, 371,116 gzipped. After: 1,144,793 bytes, 371,182 gzipped. The budget is 1,175,492.
- The two files the order names, src/domain/facts/accountMarks.js and src/domain/display/wareNames.js, are not in the first page, and were not over the
  start commit: their words stand in the file engine-shared-lazy, which the first page does not load. They are in the list EAGER_FIRST_PAINT_MODULES through one seed,
  src/domain/facts/needNotBroughtIn.js, but since 2026-12-22 the true graph decides (SOURCE_EAGER_MODULES).
- What is left on it is what the store holds from the first moment: the events of a settlement and the tables they read, the largest of them
  src/data/institutionalCatalog.js (142,047 bytes of source) and src/data/governmentGrid.js (64,737). To take them off, a press that answers at once today
  would have to wait for a file. A reader would see that, so it was left.

## What is next

Nothing of the order is open. For the chair: the two lines named in the next part, and the text of new settlements that moves.

## The two registers of claims

Point 3 changed the words of sixteen banked lines. They were carried to their new words by the registers' own doors (`--follow`, the list in CARRIED.tsv beside
this page), so no ceiling moved. The one reason the door drops when a named row is carried was written back by hand. Two lines are new and no door may bank them:
"Gem mining and lapidary" and the stored name "Armed escort & mercenary hire", both in src/domain/display/printedNames.js. They stand red in
tests/lint/presumptionClasses.walker.test.js and presumedThings.walker.test.js, which are red over the start commit for 13 and 60 lines of others. The chair rules.

## Seen and left

- src/domain/customContentSchema.js: ten choices of a person's own content are written with a long dash ("Watch - patrol and policing" with the long one). The
  guide allows none. Not on the list; only the sign "&" in three of them was changed.
- The Realm's map files keep three headings with "&", by the order.
- One slip of this lane: six plain searches early on ran over all of tests/ without leaving out the nine closed files. They looked for "8b1a1a", "Power & Factions",
  "years old", "Regenerate Narrative", "Setting & Context" and "Food & drink". Nothing out of the nine was printed, and none was opened, run or changed. Every later search left them out.

## Where the order and the code differ

1. Eight pages of a dossier have no section heading, not two: Crisis without a crisis, Institutions, Outlook, Daily life, Traditions, Chronicle, Sharing,
   Comments. Daily life and Traditions are the two that are a settlement's text from the first line and had no heading at all; Chronicle has none by an
   older ruling ("No Chronicle title under a tab already named Chronicle"), the others open with their own names, labels or one line.
2. The words "Apply & Revert to Raw" and their two neighbours (en.js, narrativeDrift) change their sign and keep their capitals: tests hold them, and the
   control they name is hidden today.

## The measure

`CHROMIUM=<browser> node docs/chair/2026-12-25/last-looks/sweep.mjs desk|phone addresses1|addresses2|saved|made|shared`: letters under the floor, the print's red,
the short sign, titles. At 1440 and at 390: every address, a shared settlement and the Gallery's pages, every page of a saved village and of a made draft; at
1440 also every page of a besieged city and of a metropolis in three crises. Nothing under the floor, no print's red, no "&", one title at the most.
The browser needs the forge's server: `npm run build:edge-shared` first, and `git checkout -- supabase/functions/_shared` after. The bundle in the record is older
than the function that imports it, as three lanes wrote down before.

Seen by the looks and cured: the report form's fields ran 51 px out of the bookmark once their letters were 16 px (GalleryReportDialog.jsx); and the
page's link maker knew by the sign "&" that "Religion" in "Religion & civic" is no name of a power: it knows the site's titles of two parts by their words now
(src/domain/dossier/linkMentions.js, held in tests/ui/everyNameIsALink.test.jsx).

A page law was blind before this lane: src/domain/coherence/pageCensusFindings.js asks a page for "Faith & Worship" and "Beasts & Monsters", which no page has
printed since the names took one capital. Left as it was; it reads "Faith and worship" and "Beasts and monsters" today.

## Text of new settlements that moves

The pressure sentence of six lines of generators/narrativeText.js (mass migration, two; insurgency, three; a losing war, one with two forms). No draw moves:
the same line is chosen, its words are new. Every recorded settlement that prints one of them is signed at the very end by the chair.
The 360 settlements of tests/property/espionageDormancyFence.test.js were born over the start commit and here and compared field by field: 11 differ, each in
pressureSentence and in nothing else (thorp 1, hamlet 1, village 2, town 1, city 3, metropolis 3). That fence was red before; its number was not touched.
tests/property/espionageRiderDormancyFence.test.js is green, its number where it was.
docs/census/declarations/PRESSURE_SENTENCES.json follows the new words in four lines.

## New words for a reader

1. "Visit {name}": the spoken name of a settlement's picture and name in the Gallery and the Library. src/components/gallery/GalleryCard.jsx,
   GalleryListCard.jsx, GalleryMoreByCreator.jsx, src/components/settlements/SettlementCard.jsx.
2. "Visit {settlementName}": the card "Welcome back" on the first page of Forge. src/copy/en.js, hero.welcomeBack.openCta.
3. "Magic": the choice on the forms of Forge, its line in the recap, in the first entry of "What has changed" and in the Guide.
4. "Edit", and "Your words. Revert brings the first ones back.": src/components/primitives/EditableText.jsx.
5. "Some of that wording cannot be published. If this is wrong, write to Support.": src/copy/en.js, errors.civilityShareText.
6. "The newcomers camp where they can, and {ruler} is counting heads without a plan for them.": src/generators/narrativeText.js, mass_migration.
7. "and {ruler} has not decided whether to govern it; until that is settled, the outer town keeps its own rules.": the same.
8. "{Ruler} still holds the buildings and the official seal, but orders go unanswered,": the same file, insurgency.
9. "{Ruler} gives orders that are not obeyed, and looks weaker with every one of them.": the same.
10. "{Ruler} is being held up by rules that the clerks know better than anyone.": the same.
11. "{Ruler} signed a requisition order last week that could not be refused, and has paid it.": the same file, wartime.
12. "{Ruler} signed a requisition order last week that could not be refused, and that the place cannot afford.": the same.
    Of lines 8 to 12 a power that is many reads in the plural: "{Ruler} still hold", "give orders", "look weaker", "are being held up", "have paid it"; of line 6 "are
    counting heads", of line 7 "have not decided".
13. "Plan and credits", and spoken "Plan and credits, {n} credits left": src/components/AccountMenu.jsx. "Privacy and data": src/components/PrivacySettings.jsx.
14. Headings on a dossier: "Crime and public order", "Armed Forces and Fortifications" (new/tabs/DefenseTab.jsx), "Deity and magic" (MagicTab.jsx), "Tensions and
    Conflicts" (OverviewTab.jsx), "Safety and crime" (PlotHooksTab.jsx, src/domain/dossier/plotHooks.js), "Gaps and Opportunities" (ResourcesTab.jsx), "Muster and
    condition" (WarTab.jsx), "What changed and why" (settlement/WhatChangedPanel.jsx), "Temples and orders" (settlement/faithPanelModel.js), "Law and order"
    (src/domain/causalState.js, display/foundationRowsShown.js), "Power and Conflict", "Setting and Context" (new/SummaryTab.jsx).
15. Headings in the print and the journal: "Faith and war", "Tensions and conflicts", "Character and origin", "Gaps and opportunities", "Armed forces and
    fortifications", "Crime and public order" (src/pdf/sections, src/pdf/SettlementPDF.jsx, src/foundry/journalPages.js), "Power and Factions"
    (foundry-module/scripts/build-journals.js).
16. The campaign's brief: "Powers and conspiracies", "Wars and fraying peace", "Blocs and conspiracies": src/domain/briefs/composers.js.
17. A person's own content: "Government and law", "Economy and trade", "Military and defence", "Arcane and magic", "Crime and underworld", "Social and cultural",
    and the ends "patrol and policing", "supply and siege endurance", "scouting and spies": src/domain/customContentSchema.js.
18. "New and lost steadings": the Compendium's page Living world, and the campaign's rules (src/domain/worldPulse/simulationProfile.js, events/realmManifest.js).
19. "The living-world snapshot: state, the war front and the pantheon, and the timeline.": src/pdf/variants.js, shown when the Realm is open.
20. "Daily life", "Traditions": the headings of those two pages, new/tabs/DailyLifeTab.jsx and TraditionsTab.jsx.
21. "Apply and Regenerate Narrative", "Apply and Progress Narrative ({cost} credits)", "Apply and Revert to Raw": src/copy/en.js, narrativeDrift.
22. Income rows: "Temple tithes and rents", "Apothecary and alchemy", "Court fees and fines", "Herbalist and apothecary", "Iron and metalwork", "Wool and textile
    trade", "Fish and maritime produce", "Fish and preserved produce": src/domain/display/incomeDisplayName.js.
23. Houses: "Bowyer and fletcher", "Bowyers and fletchers (guild)": src/domain/display/institutionDisplayName.js; "the bowyers and fletchers" in a person's want.
24. Chains, groups and outputs, all in src/domain/display/printedNames.js: "Grain and bread", "Livestock and dairy", "Salt and preservation", "Foraging and
    smallholding", "Fishing and seafood", "Hunting and trapping", "Brewing and malting", "Horse and animal trade", "Raw materials and fuel", "Timber and
    lumber", "Iron and metalwork", "Stone and construction", "Fuel and heating", "Clay and ceramics", "Smelting and refining", "Reed and marsh harvest",
    "Boatbuilding and river transport", "Mining and coinage", "Mining and quarrying", "Harbour and maritime", "Shipbuilding and timber", "Alpine wool and
    dairy", "Oasis water and agriculture", "Desert glass and sand", "Manufacturing and crafts", "Textiles and cloth", "Leather and hides", "Weapons and
    armour", "Glass and print", "Cloth finishing and clothing", "Leatherworking and cordwaining", "Pottery and brickmaking", "Beekeeping and wax", "Trade and
    transit", "Spices and dyes", "Silk and luxury textiles", "Letters of credit and finance", "Storage and logistics", "Furs and pelts", "Wine and spirits",
    "Caravan and overland trade", "Defence and security", "Adventuring and escort", "Healing and medicine", "Herbalism and remedies", "Hospital and surgery",
    "Divine and magical healing", "Knowledge and information", "Maps and cartography", "Scholarship and publishing", "Intelligence and communications", "News
    and public information", "Arcane and magical", "Alchemy and reagents", "Magical items and enchanting", "Religion and civic", "Faith and worship", "Law and
    governance", "Pilgrimage and holy sites", "Entertainment and culture", "Taverns and social life", "Performance and theatre", "Gambling and arena",
    "Smuggling and contraband", "Banking and finance", "Education and scholarship", "Gem mining and lapidary", "Advanced weapons and armour", "advanced
    weapons and armour", "Alchemical products and services", "Arcane and spellcasting services", "Armed escort and mercenary hire", "Entertainment and
    cultural tourism", "Extraplanar goods and services", "Medical and surgical services", "Pilgrimage and religious tourism", "Port and maritime services",
    "Research and scholarly services".

## What is red and why

The wide run: 1391 test files by name, 16845 tests: every file that names a file this lane touched, all of tests/copy, tests/docs, tests/lint, tests/architecture and
tests/build, less the nine closed files. 349 are red, in 174 files, and every one is red over the start commit too: RED.txt beside this page lists them. The words
of each failure were compared, not the name alone. Where they differ:

- presumptionClasses.walker and presumedThings.walker: one line more each, the two named above.
- sovereigntyLightingContract.walker counts the test files: one more, andWrittenOut.test.jsx.
- espionageDormancyFence: see "Text of new settlements that moves".
- tests/ui/dossierWordsHold.test.jsx, red for 1081 pages over the start commit, now for 1131: "and" for "&", and the two new headings.
- generationWorkerLazy: the forge's worker is 259 bytes smaller than it was, and still over its ceiling.

Most of tests/build is red for one reason, the bundle in the record (supabase/functions/_shared/engineBundle.js), older than what imports it.

In the browser: 127 cases green, 6 red, the same 6 over the start commit: the Sharing page and a shared settlement's Sharing page at 390 and 601 wide
(phone-reads-pages), and "no line can be pushed sideways" at 360 in Select, twice (library-lines).

`npm run build` is green. `node scripts/boot-smoke.mjs --dist dist` ends with 0: 812 of 812 files start, so no two wait for each other.

## How to run the proof again

`npx vitest run --maxWorkers=3 <files>` for the files of RED.txt, here and over a38767e1 in a second worktree with node_modules linked; then compare the messages.
The registers: `node scripts/presumption-classes-door.mjs --check` and `node scripts/presumed-things-door.mjs --check`.
The build, then `NODE_OPTIONS=--max-old-space-size=6144 node scripts/boot-smoke.mjs --dist dist`.
