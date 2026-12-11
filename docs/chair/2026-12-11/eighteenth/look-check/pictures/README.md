# The dossier's look, old beside new: the pictures (LOOK PICTURES 1, 2026-12-11, 13:49 UTC; the choices side by side added 14:09 UTC)

These pictures are for the owner. Each one sets two pages side by side, and says what is on each side in a band
across its top.

- THE LEFT PANE (blue band) is a LIVE TAB of the product, drawn on a local build of this branch. The live tab files on
  this branch are exactly as they stood when the look's lane was cut on 2026-12-05 (the lane's base, the pdf-cure tip
  e32398b093): the lane added files beside them and changed none of them (checked with `git diff e32398b093` over the
  dossier's tab, settlement, dossier, style and design files). So the left pane is the live tab AS IT WAS ON
  2026-12-05, not as it is in the product today. What the later join has changed on each tab since then is said under
  each picture, from READ.md's Q5 beside this folder.
- THE RIGHT PANE (sand band) is a SAMPLE PAGE, NOT A LIVE TAB: a still page from `docs/samples/organic-craft/`, the
  newest family that exists for that tab. Nothing on it can be clicked through to the product.
- THE SAME TOWN ON BOTH SIDES. The live tab is drawn from a town born from the same seed the sample pages were made
  from (`look-city`, a city called Sanctamagnum; `look-thorp`, a thorp called Kalidvor), born the way the sample
  bench's own test births it. The town's name was read off both panes of every picture and is the same on both.
- No account is signed in: the build runs in its test mode with a made-up session.
- WIDTHS. Every tab at 1440 px (a desk) and at 390 px (a phone). Each picture shows the whole page of both sides at
  its real size. Where a page is longer than about 6,000 px, a second picture (its name ends `-top`) shows only the
  first two screens of both sides, drawn twice as sharp, so that it can be read.
- TYPEFACES. Both sides are drawn in the site's own faces, Lora and Nunito, from the site's own font files. This was
  measured on every pane before the pictures were made: every face a pane asks for is loaded from `/fonts/`, and a
  line set in it measures a different width from the same line in a plain fallback face (for example Lora at 20 px:
  495 px against 590 px). The live page asks for a family called "Crimson Text"; the site's style sheet points that
  name at the Lora files, so it is Lora. The only text in another face on any pane is the two small scroll arrows
  (‹ and ›) beside the live row of sub-tabs, in Arial. No sample page has any text in a fallback face.

## The pictures

Heights are of the page itself in px, live / sample.

| # | Tab (page) | 1440 px | 390 px | Files |
|---|---|---|---|---|
| 01 | Overview, owner's page, city | 1,815 / 2,601 | 3,192 / 3,123 | `01-overview-city-1440.jpg`, `01-overview-city-390.jpg` |
| 02 | Institutions, owner's page, city | 10,388 / 11,840 | 13,031 / 13,073 | `02-institutions-city-1440.jpg`, `-1440-top.jpg`, `-390.jpg`, `-390-top.jpg` |
| 03 | Institutions, owner's page, thorp | 1,159 / 1,293 | 1,516 / 1,393 | `03-institutions-thorp-1440.jpg`, `-390.jpg` |
| 04 | Economics, owner's page, city | 2,343 / 3,984 | 4,155 / 5,156 | `04-economics-city-1440.jpg`, `-390.jpg` |
| 05 | Economics, owner's page, thorp | 1,241 / 1,808 | 1,923 / 1,931 | `05-economics-thorp-1440.jpg`, `-390.jpg` |
| 06 | Economics, players' page stamped at rest, city | 2,098 / 3,545 | 3,837 / 4,595 | `06-economics-players-city-1440.jpg`, `-390.jpg` |
| 07 | People, owner's page, city | 6,127 / 5,801 | 6,817 / 7,646 | `07-people-city-1440.jpg`, `-1440-top.jpg`, `-390.jpg`, `-390-top.jpg` |
| 08 | History, owner's page, city | 1,707 / 1,834 | 2,731 / 2,161 | `08-history-city-1440.jpg`, `-390.jpg` |
| 09 | DM Notes, owner's page, city | 1,021 / 1,160 | 1,125 / 1,148 | `09-dm-notes-city-1440.jpg`, `-390.jpg` |
| 10 | AI Notes, owner's page, city | 1,021 / 1,160 | 1,185 / 1,148 | `10-ai-notes-city-1440.jpg`, `-390.jpg` |
| 11 | Chronicle, owner's page, city | 1,021 / 1,160 | 1,125 / 1,148 | `11-chronicle-city-1440.jpg`, `-390.jpg` |
| 12 | Institutions at 390 px, one phone screen of the sample only, scrolled to the docked "Jump to" row | | one screen | `12-institutions-city-390-docked-row.jpg` |
| 13 | The accents A, B and C: three sample pages, Institutions, city, first two screens | 11,544 / 11,544 / 11,550 | 13,022 / 13,835 / 12,726 | `13-accents-institutions-city-1440-top.jpg`, `-390-top.jpg` |
| 14 | The rating's measure: the three forms one sample page draws side by side | one note | one note | `14-rating-measure-overview-city-1440.jpg`, `-390.jpg` |
| 15 | The head's order: the two forms one sample page draws side by side | one note | one note | `15-head-order-overview-city-1440.jpg`, `-390.jpg` |
| 16 | "Total": the two forms one sample page draws, beside the newest page's account | one note | one note | `16-total-economics-city-1440.jpg`, `-390.jpg` |

35 files: 22 old-beside-new pictures (11 tabs or pages, each at two widths), 4 pictures of first two screens, 1 phone
screen of a sample alone, and 8 pictures of the owner's choices side by side (four choices at two widths). Row 13's
heights are of the three whole pages, A / B / C. Pictures 13 to 16 hold sample pages only: every pane in them is a
SAMPLE PAGE, NOT A LIVE TAB, and the same town (Sanctamagnum).

### Tab by tab

01 OVERVIEW. Right: `look-f3-overview-city.html` (family F3, with the section list). Since 2026-12-05 the join has
deleted the first-visit cards' file: the three coloured cards at the top of the live pane ("Why this town hangs
together" and the two below it) are no longer in the product. The sample page has no site header above the dossier;
the live pane has the site's own. On the live pane the textured background stops after the first screen: that is how a
whole-page picture draws a background fixed to the window, not a part of the page.

02 and 03 INSTITUTIONS. Right: `look-f3-institutions-city.html` and `look-f3-institutions-thorp.html` (F3, the list by
category runs, a run's category printed once). Since 2026-12-05 the join changed the live tab's file: a reader's page
prints a house's own line or none (Q5). The owner's page, which these pictures show, is not named as changed.

04 and 05 ECONOMICS, OWNER'S PAGE. Right: `look-f3-economics-city.html` and `look-f3-economics-thorp.html`. Since
2026-12-05 the join changed the live tab's file for the players' page only (the next picture).

06 ECONOMICS, PLAYERS' PAGE. Left: the players' page stamped at rest, mounted through the product's own shared-page
view in place of the app's main area, so the site's header and footer around it are the owner's app, not a players'
link. Right: `look-f3-economics-players-city.html`, the one players' sample page in the newest family. Since 2026-12-05
the join made the live players' page print the figures lane's words in the income head and a flow's income tail, and
added one box to it (Q5): the left pane does not show either.

07 PEOPLE. Right: `look-f3-people-city.html` (F3, the list by group labels; one name on a card). Since 2026-12-05 the
join changed the file that draws the live card (`npcComponents.jsx`; Q5 does not say how). On the sample the first
card of each group is drawn open; on the live pane every card is closed.

08 HISTORY. Right: `look-f1-history-city.html`. The newest family for History is F1; its page draws no index tabs
and no header bar, only the tab's own page. Q5 names no change by the join to this tab.

09, 10 and 11 DM NOTES, AI NOTES, CHRONICLE. Right: `look-notes-city.html` (S6), one page that draws all three tabs
one under another, with no index tabs and no header bar. So the right pane of these three pictures is the same page;
the left pane is each live tab in turn. Q5 names no change by the join to these tabs.

## The owner's decisions: where to see each thing

Page y is in px from the top of that pane's page, under its band; it is the same y in the `-top` picture.
Said as seen, not judged.

| Decision (READ.md, Q7 and Q3) | Picture | Where in it, and what is seen |
|---|---|---|
| The small labels' size (12.5 px at a desk, 12 px on a phone) | `02-institutions-city-1440-top.jpg`; `02-institutions-city-390-top.jpg` | The first card's label rows. At 1440: the sample's "CONNECTION", "BACKS", "SERVICES" at page y 395, set at 12.5 px; the live "Connection:" at page y 415, set at 11 px. At 390: the sample's at y 449, 12.0 px; the live at y 387, 14 px. |
| The accents (A, B or C; the chair's 'b' has no left stripe) | `13-accents-institutions-city-1440-top.jpg`, `-390-top.jpg`; `02-institutions-city-1440-top.jpg`, and every picture | Picture 13 sets A, B and C side by side (what each draws is below). In the old-beside-new pictures, each live Institutions card has a coloured edge down its left side; no newest-family sample card has one. Counted per pane (boxes over 30 px tall with a left border of 2 px or more): live Institutions city 73 (74 at 390), People 63, Overview 14, History 9, Economics 4, players' Economics 3; every newest-family sample pane 0; the S2 pages A 73, B 0, C 9. |
| The rating's measure | `14-rating-measure-overview-city-1440.jpg`, `-390.jpg`; `01-overview-city-1440.jpg`; `01-overview-city-390.jpg` | Picture 14 sets the three forms side by side (below). In picture 01, "Systems Health". Live, from page y about 1,010 at 1440: five coloured tiles, then four bars with a word at their end. Sample, from y 1,078: nine rows, each a small red label, a rating word and a hairline rule under it (at 390 from y 1,271, the label above the word). |
| The head's order | `15-head-order-overview-city-1440.jpg`, `-390.jpg`; `01-overview-city-1440.jpg`; `08-history-city-1440.jpg` | Picture 15 sets the two orders side by side (below). In picture 01: live Overview at page y about 605: the name and "City · 8,770 pop. · River · 103 years old" on one line, then the town's line, the quote, a "Forest" pill and "Open Tonight". Sample at y 309: the name alone on its line at 36 px, then "City · 8,770 pop. · River · 103 years old", the town's line, the quote and "Forest" as a word. History: the sample's head at y 72 is the name, "103 years old", then the quote. |
| "Total" | `16-total-economics-city-1440.jpg`, `-390.jpg` | The three forms side by side (below): at the foot of "Income sources", "Total" and 100 under a double rule; 100 alone under a double rule; no total row. |
| Sentence case | `04-economics-city-1440.jpg`; `06-economics-players-city-1440.jpg`; `01-overview-city-1440.jpg` | Economics section heads: live "Income Sources", "Trade Profile", "Food Security", "Economic Flows"; sample "Income sources", "Trade profile", "Food security", "Economic flows". On Overview both sides print "Systems Health", "Tensions & Conflicts" and "Settlement Origin". The sample's index tabs print SUMMARY, SYSTEMS, WORLD, NOTES in capitals; the live ones "Summary", "Systems", "World", "Notes". |
| A long tab's length | `02-institutions-city-1440.jpg`, `-390.jpg`; `07-people-city-1440.jpg`, `-390.jpg` | Institutions, city: live 10,388 px and sample 11,840 px at 1440; live 13,031 px and sample 13,073 px at 390. People, city: live 6,127 and sample 5,801 at 1440; live 6,817 and sample 7,646 at 390. |
| The row of sub-tabs on a phone | `02-institutions-city-390-top.jpg`; `07-people-city-390-top.jpg`; `01-overview-city-390.jpg` | Systems at 390: the live row at page y 238 shows "Institutions, Services, Economics, Resources" and the start of "Power", with a › arrow; the sample's row at y 195 shows the same four and is cut at the screen's right edge. World at 390: the live row shows "NPCs, Relationships, Daily Life, Traditions" and the start of "History"; the sample's row prints "NPCs, Daily Life, Traditions, History": its Relationships, Rumors, War and Faith entries are links with no word in them. Summary at 390: both rows show all four. |
| One name on a card | `07-people-city-1440-top.jpg`; `07-people-city-390-top.jpg` | Trebonianus Celer, the first card. Live at 1440: the name at page y 483, and under the quote a byline "Trebonianus Celer, the senior craft-guild master" at y 559 (10 px). Sample: the name at y 477 with "Guildmaster" after it, the quote, and no byline. At 390: live name y 445, byline y 546 (12 px); sample name y 487, no byline. |
| (a) A run's first card prints its category just under the docked row that names the same word (390) | `12-institutions-city-390-docked-row.jpg`; also `02-institutions-city-390-top.jpg` | Picture 12 is one phone screen of `look-f3-institutions-city.html`, scrolled to page y 862, so the "Jump to" row is docked at the screen's top (its own place in the page is y 253). The row reads "Jump to Crafts"; at screen y 140, just under it, the run's first card prints "CRAFTS" (12 px, capitals), then "Alchemist quarter". In picture 02's `-390-top`, at page y 270, the row in its own place reads "Jump to Adventuring" and "ADVENTURING" stands under it above the first card. |
| (b) The institution card's contact row label with no colon, beside the live card's | `02-institutions-city-1440-top.jpg`; `02-institutions-city-390-top.jpg`; `03-institutions-thorp-1440.jpg` | The first card, "Dungeon delving supply district". Live: "Connection:" with a colon, at page y 415 at 1440 (y 387 at 390). Sample: "CONNECTION" with no colon, in capitals, at y 395 at 1440 (y 449 at 390). The thorp's first card the same: live y 415, sample y 418. The row is printed 64 times on each city page. |

## The owner's choices side by side (pictures 13 to 16)

The lane holds each open choice in one place, `src/design/organic/deviceChoices.js`, with the chair's pick as the
default. Said as seen; which form the newest family's pages draw is said for each.

THE ACCENTS (values `a`, `b`, `c`; default `b`). Picture 13, three whole S2 pages, first two screens:
- A, `look-institutions-city-a.html`: every card has a dark stripe down its left side (73 on the page), and the house's
  kind ("Adventuring", "Crafts") follows its name in grey.
- B, `look-institutions-city-b.html`: no stripe. The kind stands in small capitals beside every card: in the left margin
  at 1440, above the card's name at 390.
- C, `look-institutions-city-c.html`: a key at the head of the list, a short red rule and "Vulnerable"; a red stripe
  only on the cards that carry a status word (9 on the page, e.g. "Sage's quarter VULNERABLE"); the kind after the name
  as in A.
- The newest family (F3, picture 02) draws B, with the kind printed once at the head of each run rather than beside
  every card.

THE RATING'S MEASURE (values `none`, `boxes`, `rule`; default `rule`). Picture 14. Only one page draws more than one
form: the S1 Overview page (`look-overview-city.html`, and its thorp twin), in its note "The rating in three forms",
on Systems Health. "The word alone" draws the nine rating words; "a short track of boxes" adds five small squares
filled to the level; "a graduated rule" adds a ticked line filled to the level. Both measures appear only on the four
rows where the live page draws a bar (Monster Defense, Economic Resilience, Magical Capability, Food Security); the
other five rows print the word alone in every form. No other sample page draws boxes or a rule: the F1 and F3
Overview pages draw the word alone, though the default is `rule`.

THE HEAD'S ORDER (values `today`, `book`; default `today`). Picture 15. Only the S1 Overview page draws the second
order, in its note "The sheet head in two orders". Today's order: "City · 8,770 pop. · River · 103 years old", then
the town's line with "GOVERNED BY Merchant Guild Council · Unstable (insurgency contests authority)". The game books'
order: "City · GOVERNED BY Merchant Guild Council · Unstable (insurgency contests authority) · 8,770 pop. · River ·
103 years old", then the town's line alone. The newest family (F3, picture 01) draws today's order.

"TOTAL" (values `figure`, `word`, `none`; default `none`, the chair's NO HUNDRED). Picture 16, three panes. The S3
Economics page (`look-economics-city.html`) draws two forms in its note "The total under the double rule": "Total" and
100 under a double rule, and 100 alone under the double rule (the S3 page's own form; the F1 Economics pages print
the same). The third pane is the newest family's account (`look-f3-economics-city.html`, "Income sources"): no total
row (the F2 pages the same).

## What no picture shows

- No live tab is switched. Every left pane is the live tab as it stood on 2026-12-05; no sample page is in the
  product. The Economics twin (unrouted) is not pictured.
- The fourteen tabs that have no sample page: Foundations, Plot Hooks, Services, Resources, Power, Defense, Magic,
  Outlook, Relationships, Daily Life, Traditions, Rumors and News, War, Faith.
- The smallest kind of town for Overview, Economics' players' page, People, History and the notes, and older families
  (S1 to S5, F1 and F2 where a newer family exists): their sample pages are in `docs/samples/organic-craft/`.

## How they were made

The tools are in `../tools/` beside READ.md: `look-pictures.mjs` (one pane, the typeface proof and the places in the
table), `shoot-all.sh` (every pane), `compose.py` and `compose-all.sh` (the pictures), `summarize.py` (the heights,
faces and places read from each pane's record). From the repository root, with `npm ci` done:
`npm run dev -- --mode e2e --port 5173 --strictPort`, then `sh <tools>/shoot-all.sh <paneDir> <pictureDir>` and
`sh <tools>/compose-all.sh <paneDir> <pictureDir>`; pictures 13 to 16 by `sh <tools>/compose-choices.sh <paneDir>
<pictureDir>` (the forms under a page's note, or one section, cut out alone with sticky rows set in the page's flow). Chromium, a 1440 x 900 window and a 390 x 844 phone. Whole pages
are drawn at one pixel per px and stored as JPEG; first two screens at two pixels per px.
