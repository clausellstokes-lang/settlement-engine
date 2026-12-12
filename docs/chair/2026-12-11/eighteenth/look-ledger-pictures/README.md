# LOOK LEDGER PICTURES 1: the rebuilt Economics and Resources tabs in the real dossier, old beside new

Taken on 2026-12-12 between 00:15 and 00:33 UTC by LOOK LEDGER PICTURES 1, a seat of the eighteenth chair, at commit
302143f90b7da8258301623ffbb8705726fa6e41 of `lane/dossier-look-f2-2026-12-05` (the look's own lane, with the kit's five
cures K1, the verb, the tabs, K3 and K4 in it).

**READ THIS FIRST.** In every picture the LEFT pane is the live tab at that commit, and the RIGHT pane is the rebuilt
tab MOUNTED IN THE APP IN A SCRATCH TREE: it is live nowhere. Only the tab's own body is rebuilt; the frame round it
(the site's header, the dossier's bar, the tabs, the actions rail, the footer) is today's on both sides.

## How the pictures were made

- **Two builds of the same commit**, both for production, served from this container: `live` as it is, and `twin`, a
  scratch copy outside the repository in which two route lines of `src/components/dossier/dossierLazyTabs.js` point
  Economics at `src/components/organic/proving/EconomicsLedger.jsx` and Resources at `ResourcesLedger.jsx`. Nothing
  else was changed. Nothing of the scratch copy is committed. No hosted service and no real account was used, and no
  request left the machine.
- **The owner's page** is a saved town opened from the local library under the test build's stand-in sign-in. **The
  players' page** is the town's party link (`/gallery/party-dunham`), the gallery's read answered from fixed data by
  the browser tests' own helper (`e2e/support/pageProof.js`); the page then applies its own projection in the browser.
  The server's own filtering is not part of these pictures.
- **Three towns**, each made once by this tree's own engine and the same file handed to both builds:
  - **Town A, Khanpur** (printed "Khānpur"), a city of 9,421, seed `ledger-pictures-202`, sha256
    `94e1b686cf2aa46e166da5b68753930b37ffc171f39654543602a2993d74cf5b`. Chosen from 410 cities as the one holding the
    most kinds the two tabs print: a re-exported transit good, imports the terrain cannot produce, a settlement
    necessity, needs not brought in, 7 impaired flows, criminal income, a shadow economy of 25% with criminal chains,
    fully exploited resources, depleted and abundant grounds, three gaps, an export. It has no stopped trade, no failed
    resource and no unexploited, partial or moved resource card.
  - **Town B, Collemonte**, a city of 12,364 made under a siege and a famine, seed `ledger-pictures-s17`, sha256
    `74e3c79a29546e75f3b16d87b32d640d2bf87693b02e7129befd87aec4755baa`: used ALONE for a town whose trade has stopped and
    a resource that failed this year (picture 17).
  - **Town C, Qal'atchowk**, a metropolis of 152,219, seed `ledger-pictures-m33`, sha256
    `a33a9d5bfa47c65e3e8e911c3a9ab29a223720e983db3c419cf45c07f501658e`: used ALONE for the largest figure (picture 12).
- **The same town on both sides** (`measure.json`): the dossier's bar prints "9,421 pop." on all sixteen pages of town
  A. Economics prints the same figures on both sides, counted as a set: 34 and 34 on the players' page; 38 and 37 on the
  owner's page, the one more on the left being "25", the off-book share the live tab prints twice and the rebuilt tab
  once. Resources prints no figure; every word it prints is on both sides (101 different words on the owner's page, 64
  on the players' page).
- **Held still**: a fixed clock, a seeded random stream, reduced motion, every face loaded before a picture.
- **The whole tabs (01 to 08)** are the tab's own panel taken whole, at device scale 1, with the site's fixed header,
  rail and footer hidden in those pictures only, so they do not lie across the tab. A tab longer than 7,000 px is cut
  into parts at the same distances down the tab on both sides. The fold states are as each side opens them at first
  paint, and they are the same on both sides (Economics: every section open; Resources: every section open but "Export
  potential"). The cuts (09 to 18) are at device scale 2. No picture is wider or taller than 7,500 px.

## The pictures

| File | Tab, page, width | What it shows |
|---|---|---|
| `01-economics-owner-1440-part1/2.png` | Economics, owner's page, 1440 x 900 | the whole tab, in two parts |
| `02-economics-owner-390-part1/2.png` | Economics, owner's page, 390 x 844 | the whole tab, in two parts |
| `03-economics-players-1440-part1/2.png` | Economics, players' page, 1440 x 900 | the whole tab, in two parts |
| `04-economics-players-390-part1/2.png` | Economics, players' page, 390 x 844 | the whole tab, in two parts |
| `05` to `08` | Resources: owner 1440, owner 390, players 1440, players 390 | the whole tab |
| `09-cut-economics-account.png` | Economics, owner, 1440 and 390 | an account with its rows: Income sources |
| `10-cut-economics-trade.png` | Economics, owner, 1440 and 390 | the Trade profile: the lists of goods, the key of marks |
| `11-cut-economics-food.png` | Economics, owner, 1440 and 390 | a column of figures: Food security |
| `12-cut-largest-figure-390.png` | Economics, owner, 390, town C | the largest figure a row holds |
| `13-cut-economics-flow-card.png` | Economics, owner, 1440 and 390 | a flow card that is impaired, with its clerk's word |
| `14-cut-economics-help.png` | Economics, owner, 1440 and 390 | the "?" at rest and after one press, and what it opens |
| `15-cut-resources-cards-and-rolls.png` | Resources, owner, 1440 and 390 | the resource cards and their words; the rolls of grounds and goods |
| `16-cut-resources-fold.png` | Resources, owner, 1440 and 390 | a fold shut, and open after one press |
| `17-cut-town-b-trade-stopped-and-failed.png` | town B, owner, 1440 and 390 | Economics' Trade profile with trade stopped; Resources' cards with one failed |
| `18-cut-link-states.png` | Economics, owner, 1440 and 390 | a name that is a link, at rest, under the pointer, holding the focus: found; its cure is ordered. Resources prints no link in town A |

`figures.json` holds the figures below as the tools wrote them; `keys.json` the keyboard's lists; `measure.json` the
measure.

## What a person sees differ between the panes

Said plainly, left (live) then right (rebuilt). None of this says which is better.

**Both tabs, as a whole (01 to 08).**
- The words are larger and in the serif face on the right. Measured at 1440: the body is Nunito 13 px on the left and
  Lora 18 px on the right; a figure of the food account is Nunito 11 px on the left, inside a line ("Production: 15,119
  lbs/day"), and Lora 18 px with figures of equal width on the right; a label ("Abundant") is Nunito 10 px bold on the
  left and Nunito 12.5 px bold on the right. Each face was shown in use by a width test and loaded.
- The tab's height (the tab's own panel, px):

| | Live 1440 | Rebuilt 1440 | Live 390 | Rebuilt 390 |
|---|---|---|---|---|
| Economics, owner's page | 6,104 | 9,247 | 10,937 | 11,784 |
| Economics, players' page | 5,372 | 7,913 | 11,276 | 10,792 |
| Resources, owner's page | 758 | 1,244 | 1,097 | 1,640 |
| Resources, players' page | 703 | 1,116 | 997 | 1,450 |

- No page scrolls sideways at 390 on either side (the page was asked to scroll 200 px sideways and moved 0).
- The left draws boxes: a tinted head bar on each section, a box round each card, coloured chips round each good, a
  coloured bar for each share. The right draws none of these: a section head is a serif title over a hairline, a card
  is an entry with a hairline under it, a good is a word.
- The heads are in sentence case on the right ("Income sources", where the left prints "Income Sources").
- At the top of the Resources tab at 390 (06 and 08), the frame's hanging ribbon picture lies over the tab's first
  line in these whole-tab pictures (over "Terrain" and the town's ground on both sides in 06, on the right only in 08).
  It is the frame, and it lies there because the panel was taken from its top; at 1440 (05, 07) nothing covers it.

**An account (09).** The left prints each income as a coloured bar with its share printed in it, the name and the
description run on beside. The right prints a table: the name in bold, the description under it, the share as a bare
figure in a column at the right under a "%" sign. Every figure of that column stands at the same right edge on the
right (801 px at 1440, 361 px at 390, all 14 rows); on the left the share sits where its bar ends. Neither side prints
a total. "Criminal" stands before the criminal income on both sides: in a tinted box on the left, as a small red word
on the right.

**The lists of goods and the key of marks (10).** The left sets each good as a coloured chip, the chips wrapping across
the column; the right sets each good on a row of its own, two columns (Exports, Imports) at 1440 and one under the
other at 390. Where each row of text starts, measured from the section's left edge: on the right every row starts at
0 px (30 of 30 rows at 1440, 58 of 58 at 390); on the left rows start at 14, 22 or 24 px (inside the box and the
chips). The left keys the transit good as "Blue = re-exported transit goods" and colours the chip; the right marks it
"†" and keys it "† re-exported transit goods". Both key the imports the terrain cannot produce ("*" on the right) and
the settlement's necessities.

**A column of figures (11) and the largest figure (12).** The left prints the food in one line of three ("Production:
15,119 lbs/day · + 3,723 imported · Need: 18,842 lbs/day") over a coloured bar. The right prints an account:
Production, Imported, Need (and Short in town C), each figure at one right edge. In town C at 390 the right's largest
figure, 365,326, stands whole inside the window (its right edge at 361 px of 390); no figure on the right is cut off or
wrapped. On the left at 390 the same figures stand whole in the line of three, set smaller.

**A flow card in trouble (13), the card's colours read from the page.** Left: a card with a 3 px left rule in rgb(139,
26, 26), a pale red ground rgb(253, 244, 244), and "Impaired" in a tinted box. Right: no rule and no ground; "Impaired"
is a small red word (rgb(139, 46, 46)) after the name, and the card's kind stands in the margin.

**The "?" and what it opens (14; one press, a click).** Both open the same words, "What is made here and what it
depends on."
- 1440: on the left the opened words lie under the page's actions rail (3 of 5 points read on them are covered); on
  the right they open below the "?" in the tab's own column, inside the window and covered nowhere.
- 390: on the left the words begin at 342 px and run to 562 px, off the screen's right edge; on the right they lie
  inside the window (70 to 382 px) and are covered nowhere.

**A name that is a link (18; drawn style from `figures.json`).** "Underground network" in the Shadow economy's
paragraph. Both sides draw it in gold (rgb 160, 118, 42), bold (700), with a half-gold underline; the left in Nunito
13 px (14 px at 390), the right in Lora 18 px (16.07 px at 390). Under the pointer neither side changes anything a
picture shows. Holding the keyboard's focus, both draw the same 3 px gold outline. FOUND; ITS CURE IS ORDERED: the
chair ruled (by message, 00:38 UTC) that the rebuilt ledger tabs hand the link the look's form, built on the look's
lane by its next builder. Resources prints no link in town A, so no picture shows one there.

**Resources' cards and rolls (15).** The left prints a card's grade as a green boxed "✓ FULLY EXPLOITED" above the
name, the value as a coloured word; the right prints "Fully exploited" as a small red word after the name, and "medium
value" in the margin. The rolls (Depleted, Abundant, Commodities available) are coloured chips on the left and plain
rows on the right; every row on the right starts at the section's left edge (11 of 11 at 1440, 21 of 21 at 390); on
the left rows start at 14 or 24 px.

**A fold shut and open (16).** "Export potential" is shut on both sides at first paint; one press opens it on both,
showing the same export ("Bread, beer, animal feed").

**A town whose trade has stopped, and a resource that failed (17, town B).** Economics: both sides print the exports
and, in place of the imports, the line that the siege has stopped that trade. Resources: the left prints "✗ FAILED THIS
YEAR" in a tinted box, the card with a 3 px left rule in rgb(138, 42, 26) and a cream ground; the right prints "Failed
this year" as a small red word (rgb 139, 46, 46) after the name, with no rule, no ground and no box (the rebuilt tab
draws no coloured edge on any card under the look's present choice of accent).

## The controls a keyboard reaches (E-38 point 4)

Read at 1440 on town A, inside the tab's panel, in the page's order (`keys.json`).

| Page | Live | Rebuilt | Only on one side | The shared controls in the same order |
|---|---|---|---|---|
| Economics, owner's | 12 | 12 | none | yes |
| Economics, players' | 10 | 10 | none | yes |
| Resources, owner's | 4 | 4 | none | yes |
| Resources, players' | 4 | 4 | none | yes |

- The fold heads are buttons that say open or shut on the left and the page's own fold heads on the right; Enter on the
  first head shut it on both sides.
- The "?": Enter opened its words on both sides. Escape then shut them on the right; on the left the words still showed
  after Escape while the "?" kept the focus.
- The flows' filter words ("All (48)", "Issues (20)", ...) are the same buttons on both sides; the left prints "✓
  Productive (6)", the right "Productive (6)".
- The right's head of "Economic flows" holds its "?" inside the head's own pressable line.
- No other press was tried. The owner's page was read outside any edit mode.

## What no picture shows

- An unexploited, partial or moved resource card in town A (town A has none; town B's unexploited card is in 17), the
  trade with neighbours, a campaign's live trade and its tiles, market prices, custom supply chains, terrain effects and
  a narrative note: none is in these towns as made (some need a campaign or the owner's own content).
- The players' page of towns B and C; the owner's page in edit mode; a real touch on a phone; the server's filtering of
  a party link; any width but 1440 and 390; any browser but Chromium.
- No players' page printed anything the owner's page alone should print, looked at by eye in four pictures; that is no
  proof.

## Reported to the chair, by message

- The link "Underground network" on the rebuilt Economics tab is drawn in the link's own gold and bold, not in the form
  the look rules for a link on a rebuilt tab (the words' own colour and weight, a hairline underline).
- The times in that message and in the measure's message were written without reading the clock: they say 00:58 and
  01:31 UTC, and the messages were queued at 00:24 and 00:30 UTC.
