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

## What is next

17 (a look), 21, the wide run of the tests, the build.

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

13. "Plan and credits": src/components/AccountMenu.jsx. "Privacy and data": src/components/PrivacySettings.jsx.
14. On a dossier: "Crime and public order", "Armed forces and fortifications", "Deity and magic", "Tensions and conflicts", "Safety and crime", "Gaps and
    opportunities", "Muster and condition", "What changed and why", "Temples and orders", "Law and order"; in the print also "Faith and war" and "Character and
    origin".
15. Every chain, group, income row and output whose stored name has the sign, with "and" in its place, such as "Grain and bread", "Court fees and fines",
    "Medical and surgical services", "Bowyer and fletcher".
16. "New and lost steadings": the Compendium's page Living world, and the campaign's rules.
17. "The living-world snapshot: state, the war front and the pantheon, and the timeline.": src/pdf/variants.js, shown when the Realm is open.
18. "Daily life", "Traditions": the headings of those two pages.

## What is red and why

tests/components/createAdvancedCensus.test.jsx (2) and tests/ui/homeLanding.test.jsx, "the exact forge" (2): red over the start commit too.

## How to run the proof again

`npx vitest run --maxWorkers=2 <file>` for the files named in each commit; the start commit in a second worktree with node_modules linked.
