# LOOK HOUSES PICTURES 1: the rebuilt Institutions tab in the real dossier, old beside new

Taken on 2026-12-11 between 18:00 and 18:14 UTC by LOOK HOUSES PICTURES 1, a seat of the eighteenth chair, at commit
4e5a5edd0e2a6bde20663df61cab60eeb4e5a640 of `lane/dossier-look-houses-2026-12-11`.

**READ THIS FIRST.** The frame round the tab is TODAY'S frame on both sides of every picture: the site's header row,
the dossier's bar, the search line, the strips of tabs, the actions rail on the right and the footer. Its rebuild is
another lane's (LOOK FRAME 1). So the right pane is not the whole new look: only the tab's own body is rebuilt.

**ONE TAB ONLY: INSTITUTIONS.** Services' rebuilt twin is not built at this commit (its draft is kept as a patch beside
the houses' STATE and was not applied), so Services is not photographed here, and the cuts asked of Services (a fold
shut and open, the criminal services' black band on the owner's page and its absence on a players' page) are not taken.
Services is to be photographed later, with the tools of this seat.

## How the pictures were made

- **Left pane:** the live Institutions tab, built from this commit as it is.
- **Right pane:** the rebuilt tab (`src/components/organic/proving/InstitutionsRoll.jsx`) MOUNTED IN THE APP. It was
  routed in a scratch copy of the tree outside the repository, by changing the one route line of the tab in
  `src/components/dossier/dossierLazyTabs.js` to point at the rebuilt tab. Nothing else was changed in that copy. Nothing
  of it is committed. The rebuilt tab is live nowhere.
- **Both sides were built for production** (the rebuild guard's own build step) and served from this container. No
  hosted service and no real account was used. Every request that would have left the machine was refused, and none was
  made.
- **The owner's page** is a saved town opened from the local library, under the test build's own stand-in sign-in.
- **The players' page** is the town's party link (`/gallery/party-dunham`). The gallery's read was answered from fixed
  data by the browser tests' own helper (`e2e/support/pageProof.js`), handing back the same town. The players' page then
  applies its own projection in the browser, as it does for a real link. The server's own filtering is not part of these
  pictures.
- **The same town on both sides.** One city, Khanbash (12,245 people), was made once by this tree's own engine from the
  seed `houses-pictures-1`. The same file (sha256 `2253364d3096372c16a20904753f2dd9d054217d5dd286c9ba1bb82d49de708a`) was
  handed to all four builds. On each page the houses' addresses were read in order on both sides and compared:
  - the owner's page prints 79 houses on both sides, in the same order;
  - the players' page prints 75 houses on both sides, in the same order.
- **The same place on the page.** The clock is fixed, the random stream is seeded, and motion is reduced. Every face
  is loaded before a picture is taken. Each overview's two screens are taken at the same scroll position on both sides,
  starting from the dossier's search line. The scroll figures are printed on each picture.
- **The typefaces are the site's own** on both sides, checked by measuring and not by eye. Each face was loaded from the
  site's own font files and was shown in use: the same words, set once in the face and once in a fallback, measured to
  different widths.
  - Live: house names in Lora (through the site's "Crimson Text" alias), 13 px at weight 600; the lines in Nunito, 11 px.
  - Rebuilt: house names in Lora, 18 px at weight 700; the description and the Backs and Services lines in Lora, 15 px;
    the labels and categories in Nunito, 12.5 px at weight 700.
- **Sizes.** Overviews at 1440 are at device scale 1; overviews at 390 and every cut are at device scale 2. No picture is
  wider or taller than 7,500 px.
- **The cuts.** Each cut is one house or line, found on the live page by its address and taken at the same address on
  the rebuilt tab. A cut of a single line shows a sliver of the lines above and below it at its top and bottom edges.

## The pictures

| File | Tab, page, width | What it shows |
|---|---|---|
| `01-overview-owner-1440.png` | Institutions, owner's page, 1440 x 900 | the first two screens |
| `02-overview-owner-390.png` | Institutions, owner's page, 390 x 844 | the first two screens |
| `03-overview-players-1440.png` | Institutions, players' page, 1440 x 900 | the first two screens |
| `04-overview-players-390.png` | Institutions, players' page, 390 x 844 | the first two screens |
| `05-cut-link-states-1440.png` | owner's page, 1440 | a name that is a link: at rest, under the pointer, holding the keyboard's focus |
| `06-cut-names-on-a-line.png` | owner's page, 1440 and 390 | two names on one line; a long line of names wrapping on a phone |
| `07-cut-between-houses.png` | owner's page, 1440 and 390 | the line between two houses |
| `08-cut-category.png` | owner's page, 1440 and 390 | a category (in the margin on the rebuilt tab) |
| `09-cut-status-word.png` | owner's page, 1440 and 390 | a house with its status word ("Vulnerable") |
| `10-cut-help.png` | owner's page, 1440 and 390 | the "?" at rest and under the pointer, and what it opens |
| `11-cut-fabric.png` | owner's page, 1440 and 390 | the town's fabric (this town has one entry) |
| `12-cut-voice-line.png` | owner's page of a SECOND town, 1440 and 390 | a house with a quoted voice line (the first town prints none) |

`figures.json` holds the figures quoted below as the tool wrote them.

## What a person sees differ between the panes

Said plainly, left (live) then right (rebuilt). None of this says which is better.

**The page as a whole (01 to 04).**
- The words are larger on the right. Descriptions and lines are in the serif face at 15 px, where the live tab sets them
  in the sans face at 11 px. House names are 18 px bold on the right, 13 px semibold on the left.
- So the page is longer on the right:
  - owner's page: 13,417 px tall against 11,144 at 1440, and 16,125 against 14,690 at 390;
  - players' page: 12,918 against 10,780 at 1440, and 15,779 against 14,110 at 390.
- At 1440 the first screen holds about six houses on the left and four on the right.
- At 1440 the right pane's lines are set to a narrower measure: a description wraps at about 60 characters, where the
  left runs nearly the full width of the tab.
- The tab's ground is a near-white panel on the left and a warmer parchment colour on the right.
- On the left a dark stripe runs down the left edge of every house. On the right no such stripe is drawn.
- The "?" stands a little lower on the right. The first house begins 26 px lower at 1440 (owner's page).
- The players' page shows the same differences as the owner's page.
- At 390 on the players' page (04), the right pane sets some contact lines as "Connection:" alone on one line with the
  person's name on the next: the first house on screen 1, and the Brewery on screen 2. The left keeps them on one line.
  On the owner's page at 390 (02) the same contacts fit on one line on both sides.

**A category (08).** On the left each house prints its category as a small grey word after its name, on every house.
On the right the category stands in a column of its own to the left of the house, in small capitals, and only on the
first house of a run: "Crafts" is printed once, before the Alchemist quarter, and not again for the houses after it. At
390 the right sets the category above the house's name instead of beside it.

**A house with its status word (09).** On the left "Vulnerable" sits after the category in a small tinted box. On the
right it is a red word in small capitals straight after the house's name, with no box.

**The labels of the lines.** On the left "Backs" is a plain word and "Services" a smaller bold word in another colour.
On the right both are the same small capitals, BACKS and SERVICES, run into their line. The lines of a house stand
closer together on the right.

**A name that is a link (05; the figures are from `figures.json`).**
- Left: the name is in near-black ink (rgb 28, 20, 9) at weight 600, with an underline in half-strength gold.
- Right: the name is in the same ink as the words around it (rgb 74, 59, 34) at the same weight (400), with a thin
  underline of 0.9 px in a pale tan (rgb 200, 184, 154).
- Under the pointer neither side changes anything a picture can show: the colour, weight, underline and background read
  the same as at rest.
- Holding the keyboard's focus, both sides draw the same 3 px gold outline round the name.

**Where each kind of link stands.**
- *The roll's own links* are drawn in the rebuilt form on the right: the contact ("Connection: ..."), each name of a
  Backs line, and each name of a Services line. They are visible on every house in 01 to 09.
- *A link inside a quoted voice line*: THERE IS NONE TO SHOW. At this commit the live voice line on a house prints its
  quote and its speaker as plain words, with no link (`src/components/primitives/CardVoice.jsx`), on both sides. The
  first town prints no voice line at all. So a second town was made the same way (Qarakher, a city of 14,861, seed
  `houses-pictures-3`, sha256 `4d5ae460bf05d595387ee98268bd6277b35f02022af73bede369f19d3846b880`), and its Fuller is
  shown in picture 12. On its owner's page two houses carry a voice line, on both sides, and neither line holds a link.
  So this tab cannot show two kinds of link side by side: every link it draws is drawn in the rebuilt form.
- *A link inside a house's description*: this town's descriptions name no other entry, on either side, so no picture
  shows one either.

**Two names on one line (06, top two rows), and the gap the chair asked to be measured.** Before the wrapper, the chair's
simulation on the sample pages put two backers on one line touching, with no gap. In the app, on every Backs and
Services line of the owner's page, measured between the drawn names:

| | Live, 1440 | Rebuilt, 1440 | Live, 390 | Rebuilt, 390 |
|---|---|---|---|---|
| Backs: pairs of names on one line | 13 | 13 | 13 | 13 |
| Backs: gap between them | 8 px every time | 9.6 px every time | 8 px every time | 9.6 px every time |
| Backs: pairs touching | 0 | 0 | 0 | 0 |
| Services: pairs on one line | 54 | 53 | 45 | 37 |
| Services: gap between them | 10 px every time | 9.6 px every time | 10 px every time | 9.6 px every time |
| Services: pairs touching | 0 | 0 | 0 | 0 |

The wrapper holds: in the app no two names touch on the rebuilt tab, at either width.

**A long line of names on a phone (06, bottom row; also 02).** Both sides wrap the City administration's six services
onto three rows, each name kept whole. On the left a new row starts at the line's left edge, under the label. On the
right a new row starts 9.6 px to the right of the label's left edge. Measured on every wrapped Backs and Services line:
20 of 20 wrapped rows at 390 and 1 of 1 at 1440 start 9.6 px in; on the left, 13 of 13 at 390 start at 0. The rebuilt
tab's record says a wrapped line starts at the label's left edge. This was reported to the chair as a fault and is not
cured here.

**The line between two houses (07).** Both draw a hairline. On the left it runs the full width of the tab and meets the
dark stripe. On the right it stops short of the tab's edges, and the next house's category stands in the margin below it.

**The "?" and what it opens (10).**
- Both open the same words under the pointer.
- On the left the "?" is a button: the keyboard can reach it, and a click pins it open.
- On the right nothing in the tab's head can take the keyboard's focus. The "?" opens under the pointer only. This was
  reported to the chair.
- SEEN ON BOTH SIDES at 1440: the opened tip runs under the page's actions rail, which covers about 80 to 85 per cent
  of it.
- SEEN ON BOTH SIDES at 390: the opened tip begins at 341 px and is 220 px wide on the left and 288 px on the right, so
  it lies off the screen's right edge and nothing of it shows.

**A house with a quoted voice line (12, the second town).** The voice line is the live part on both sides: the same
quote, the same speaker, and on the owner's page the same DM note under it. On the left the quote is in the sans face
at the size of the description. On the right it is in the serif face it takes from the rebuilt tab, set smaller than
the description beside it. Neither side draws a link in it.

**The town's fabric (11).**
- Left: the heading "The fabric of the place" is a muted serif title.
- Right: the heading is in red small capitals between two hairlines, and the entry's category ("Infrastructure") stands
  in the margin.
- Neither side prints a contact line on the fabric's entry.

## The controls a keyboard reaches (E-38 point 4)

Read at 1440 on the first town, within the tab's own body (the frame is today's on both sides), by role and name in
the page's order. Every control found had a tab index of 0, so the page's order is the order the Tab key gives. The
lists are in `keys.json`.

| Page | Live | Rebuilt | On the live tab only | On the rebuilt tab only | The shared controls in the same order |
|---|---|---|---|---|---|
| Owner's page | 290 buttons | 289 buttons | the "?" ("What this shows") | none | yes |
| Players' page | 282 buttons | 281 buttons | the "?" ("What this shows") | none | yes |

- Every other control is a name that is a link: a contact, a Backs name or a Services name. Each has the same role and
  the same name on both sides (for example "Go to Shahrukh Tanghud", "Go to Military/Guard").
- One press was tried on each side: Enter on the first contact. On both sides it opened the dossier's World tab, at the
  same address.
- No other press was tried.
- The owner's page was read outside edit mode, so the Backs editor's controls are not in these lists.

## What no picture shows

- **Services**, every cut asked of it (its folds, the criminal services' black band and its absence on a players'
  page), and the frame's rebuild.
- A link inside a voice line, which this commit never draws, and a link inside a house's description, which neither
  town prints.
- The second town's other pages: only the one cut (12) was taken of it.
- The owner's page in edit mode (the Backs editor, the "✎ Edit" and "✎ YOU" marks), a custom house, a house in a crisis,
  and the "ordinary times" line: none is in this town's state as made.
- A real touch on a phone: the pointer in every picture is a mouse pointer.
- The server's own filtering of a party link: the players' page here is filtered in the browser only.
- The tab in any width but 1440 and 390, or in a browser other than Chromium.
- Anything beyond the first two screens in the overviews; the cuts reach further down the same page.

## Reported to the chair, by message

- The 9.6 px start of every wrapped row on the rebuilt tab, against the record's word that it starts at the label's
  edge.
- The rebuilt tab's "?" that the keyboard cannot reach.
- That the voice line draws no link at this commit, so the two kinds of link the record asks for cannot both be shown.
- A correction to one line of the houses' STATE: it says the live tab draws each name in gold and bold. In the app at
  this commit the live tab draws its names in near-black ink at weight 600 with a half-gold underline. The gold at weight
  700 is the link's own default, which the live tab overrides.
- No players' page printed anything the owner's page alone should print.
