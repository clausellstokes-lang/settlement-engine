# The dossier redesign: the roadmap

Status: DECIDED by the fifteenth chair at 18:25 UTC on 2026-12-05, after the inspection recorded in
section 2. It finishes a law the owner already ratified; it does not open a second design language.
The items of section 6 stay the owner's, and no live tab moves before he has seen the samples.

## 0. What it is for, in the owner's words

- "I wanted it to feel natural handcrafted, organic and simulating and modernizing official document and
  book keeping by an official."
- "remove all of the tell tell signs of AI constructed"
- "Do it all before this release"
- "look online to medieval documentation, and examples of modern versions of it that fit with our goals
  before deciding the roadmap … for inspiration not emulation"
- "reconciled with how D&D or pathfinder and similar sources lay out their information (for how users
  experience and perceive and are familiar with it) balanced by what we already have"
- "comprehensively holistically objectively inspecting each research bucket's visual elements and layout
  with decent sample sizes"

## 1. What decides what

1. **The owner's standing rulings** decide what may not move. The full table is
   `dossier-look/OWNER-RULINGS-ON-THE-LOOK.md` on the look lane. The ones that shape this plan: the frame
   law (no section or heading is cut because it is empty); the flush rule (blocks edge to edge, one hairline
   end to end, nothing rounded, nothing floating); the order of tabs and of blocks inside a tab; every name
   a link; search above the group strip; "rubrics not pills, rules not borders, never a dashboard"; the
   header's idiom never extends downward; no icons that are not logos; the "?" pills on section heads; one
   status word per house, beside its name; show the ratings, never the machinery; Lora and Nunito; the
   phone type floors; the purple launch skin; the Crisis tab's black and red; and the list of things not to
   bring back.
2. **The house design law** decides the look: `docs/DESIGN_ORGANIC_CRAFT.md`,
   `docs/DESIGN_DEEP_CRAFT_PAGES.md` (the dossier is "the bound report"), `docs/DESIGN_BOUND_BOOK.md`, and
   the five approved samples under `docs/samples/organic-craft/`.
3. **The security reader's requirements** decide what a players' page may carry: the words printed do not
   change; every printed figure is computed from the rows that page prints; no total or balance on a
   players' page; a town and its twin (the town less every house its page hides) print the same.
4. **The record research** decides the devices: how officials in several traditions, and their modern
   editors, set out entries, sums, keys and notes.
5. **The game books** decide what a game master expects to find, in what order inside a block, and in what
   familiar form.

Where two of these disagree, the higher one wins. No tab and no block is re-ordered to suit a lower one.

## 2. What the inspection found

### 2.1 What was looked at

277 pages were collected in six groups. Every one was opened as an image. 274 were scored on one rubric of
24 columns (`inspection/tools/RUBRIC.md`); three were set aside (two covered by a consent banner that
offers no single refusal, one broken capture). The chair went through all of them on twenty-one contact
sheets and more than forty at full size before deciding (`inspection/CHAIR-VIEWING-NOTES.md`).

| Group | Scored | What it holds | Source groups (largest) |
|---|---|---|---|
| European records | 35 | 22 photographs of manuscripts, 13 facsimile plates; ten are monochrome, so their inks are not counted | 13 (4) |
| Other traditions | 36 | Ottoman registers, Chinese gazetteers, Vindolanda tablets, Mesopotamian tablets, Japanese land surveys, Egyptian papyri, the Genizah, Mesoamerican tribute records, Korean household registers, Ming and Qing registers, a khipu, an Indo-Persian account, a Russian cadastre, an Ethiopian manuscript | 14 (5) |
| Printed editions and modern registers | 37 | 17 printed pages (record editions, gazetteers, official returns, guidebooks, directories, year-books) and 20 screens of official registers and editions (11 desk, 8 phone, 1 issued as a PDF) | 17 (4) |
| Document-idiom design | 47 | 15 pages of typographic essays and magazines, 14 screens of video games built on documents, 18 pages of small-press game books | 29 (3) |
| Game books and their reference sites | 41 | 14 book pages (two system reference documents, an open rule set, an official adventure, a quick-start kit), 21 reference-site screens, 6 screens of town generators; 10 of the screens on a phone | 18 (5) |
| Our own pages | 78 | 14 approved samples, 22 live dossier tabs at desk width and 8 on a phone, 20 pages of the rest of the site, 14 pages of the PDF | n/a |

Limits, stated plainly. Not obtained: a Byzantine praktikon, a true Yellow Register or fish-scale register,
a court register or endowment deed, a Mughal manuscript leaf, and the 2024 settlement tables of D&D (behind
a purchase wall). Pathfinder, Starfinder, Traveller and Dungeon World were seen through reference sites, not
as book pages. Twenty-three refusals by sites were recorded and treated as final
(`inspection/scores/*.refused.txt`). No sample image is kept in this repository; the scores, the source
lists, the tools and the scorers' reports are (`inspection/`).

### 2.2 The comparison

The full table is `inspection/MATRIX.md` (16 groups by 24 features, made by `inspection/tools/matrix.py`).
Unknown values are left out of each base. The one register page issued as a PDF is counted with the printed
editions. The rows that decide the plan:

| | European records | Other traditions | Printed editions | Register web pages | Game books | Small-press game books | Game reference sites, desk | Document video games | Our approved samples | Our live dossier, desk | Our live dossier, phone |
|---|---|---|---|---|---|---|---|---|---|---|---|
| pages scored | 35 | 36 | 18 | 19 | 14 | 18 | 12 | 14 | 14 | 22 | 8 |
| no box on the page | 94% | 83% | 67% | 0% | 86% | 61% | 25% | 7% | 50% | 0% | 0% |
| three or more boxes | 0% | 0% | 6% | 79% | 0% | 6% | 50% | 79% | 0% | 68% | 100% |
| entries parted by a box | 0% | 0% | 0% | 16% | 0% | 6% | 8% | 36% | 0% | 50% | 88% |
| no shading | 100% | 100% | 94% | 11% | 21% | 39% | 17% | 14% | 83% | 36% | 25% |
| zebra rows | 0% | 0% | 0% | 0% | 36% | 33% | 33% | 0% | 0% | 0% | 0% |
| one or two inks | 100% | 89% | 94% | 0% | 86% | 89% | 42% | 71% | 71% | 41% | 12% |
| entries in one formula | 82% | 75% | 83% | 100% | 71% | 78% | 75% | 92% | 100% | 86% | 88% |
| the margin carries something | 56% | 19% | 6% | 32% | 0% | 6% | 42% | 57% | 33% | 0% | 0% |
| a total shown, of pages with figures | 47% | 39% | 39% | 6% | 0% | 0% | 0% | 0% | 25% | 78% | 86% |
| figures at the line end, of pages with figures | 41% | 26% | 39% | 6% | 67% | 44% | 67% | 20% | 50% | 22% | 29% |
| a key beside the marks, of pages with marks | 17% | 13% | 67% | 0% | 50% | 25% | 29% | 7% | 0% | 9% | 38% |
| text sizes, median | 2 | 2 | 3 | 4 | 4 | 3.5 | 4 | 3 | 6 or more | 6 or more | 6 or more |
| lines in view, median | 30 | 23 | 53.5 | 20 | 90 | 44.5 | 30 | 12.5 | 23 | 21 | 22 |

### 2.3 What recurs everywhere

1. **One formula for every entry.** 71 to 100 per cent of the pages in the records, the editions, the game
   books and their sites. The
   game books reuse one shape for every kind of thing: the name, a kind line, bold run-in fields, the text.
   The records do the same with "Item". Our live tabs already do it (86 per cent); it is kept.
2. **An entry is parted from the next by space, a hairline or an indent, never by a box.** Not one boxed
   entry in 68 record pages, 18 printed editions or 14 game-book pages. Half of our live tabs at desk width
   and seven of eight on a phone box every entry.
3. **One or two inks, and the second ink has one job.** Every European page seen in colour, 89 per cent of
   the other traditions, 94 per cent of the printed editions, 86 per cent of the game books. The second ink
   marks heads, keys, a status or a sum. Our live tabs: 41 per cent at desk width, 12 per cent on a phone.
4. **Few sizes of writing.** Two in the records, three in the printed editions, three to four in the game
   books. Ours: six or more on every page scored, twenty distinct sizes across the dossier at desk width,
   from 7 px.
5. **An empty heading is printed.** A register of 1744 sets the head and the sum line of a category on an
   almost empty ruled page; a ruled form leaves its cells empty where nothing is entered. The owner's frame
   law has the records behind it.
6. **A page that stays live.** Space is left for a later hand; a tick is added per person; an old value is
   struck through and stays readable. This is what an editable dossier is.

### 2.4 What belongs to one tradition only

- **Shaded and zebra rows** belong to the game books and their sites (a third of them). No record and no
  printed edition has one.
- **Boxes as the unit of the page** belong to screens: 79 per cent of the official register web pages and of
  the document video games hold three or more, and so do our live tabs. They are the mark of a web
  application, in any decade, and of nothing older.
- **Totals** belong to the records (about four in ten pages that carry figures). No game table shows one.
- **The margin as an index** belongs to the European records: of the 19 margins that carry anything, 14
  carry keys (a category word, a year, a sum) and 2 carry notes. Game books leave the margin empty.
- **A key beside the marks** belongs to the printed reference book (4 of 6), not to the manuscript (4 of 27).
- **Full ruled grids** occur in five pages of the other traditions (Mesopotamian tablets, an Egyptian
  temple account, a table in a Chinese gazetteer) and nowhere in Europe; vertical rules occur on a fifth to a quarter of record
  pages, for money columns and as line guides.
- **Colour for a category** occurs once with discipline: a tribute register of 1565 with three coloured
  discs for three kinds, the same on every row, each also told by its place. Cord colours on a khipu are the
  other case. Elsewhere a second colour is a status, a seal or a head.
- **Costume** (parchment, scrollwork, a script face for every line) belongs to the video games, and even
  they ration it to one word or one voice.

### 2.5 Where the game books and the registers pull apart

| The matter | Registers and editions | Game books | Settled as | Why |
|---|---|---|---|---|
| Parting rows of a table | hairlines or nothing | zebra shading, no rules | hairlines | the house law; and three small-press books and the plainest official pages do the same. Zebra is offered to the owner on request |
| A thing set apart | the margin, an indent | a framed sidebar, a read-aloud box | the margin, an indent | the flush rule and "rules not borders" |
| Order of the matter | by office and by date | name, kind, government, population, people, market | the owner's order of tabs and blocks; the game books' order only inside the sheet head and inside an entry | the owner's ruling |
| Colour | one job for the second ink | heads in the publisher's colour; links on sites | one rubric ink for heads, keys and sums; the category said by a word | the house law; accents are put to the owner (section 6) |
| A wide table on a phone | not applicable | breaks: every table of six or seven columns in the sample was cut off, scrolled sideways or shrank | a list of name and figure stays a table; anything wider becomes entries | label-and-value blocks were the only form that survived unchanged |
| A rating | a word, or a figure in its column | a word (a prosperity tag), a signed number, a short track of boxes | a word, always; a measure beside it only if the owner chooses one (section 6) | no record and no game book in the sample shows a level as a filled bar |
| Totals | under a rule, in the owner's books | none | in an account on the owner's page; never on a players' page | the security reader's rule |
| Tags | a keyword in the margin | a comma line of plain words | plain words: a roll or a comma line | replaces the clouds of chips |

### 2.6 Our own pages

The approved sample dossier and the live dossier are two different pages. Counted by the same counter:

| | Boxes | Left stripes (colours) | Pills | Bars | Text sizes, desk / phone | Body |
|---|---|---|---|---|---|---|
| The approved sample | 0 | 1 (1) | 0 | 0 | 6 / 5 | serif, 16 to 18 px |
| The 22 live tabs together | 283 | 229 (37) | 190 | 23 | 20 / 12 | sans, 10 to 13 px at desk width |

The per-tab counts are in `inspection/SCORERS-REPORTS.md`. Nearest the samples today: Institutions,
Foundations, Magic. Furthest: Economics (98 pills, 29 boxes, 9 bars), Services (43 boxes, 45 stripes in 11
colours), Power, Overview. A key to the colours is printed on 2 of 22 tabs. The margin is 15 per cent of
the width and empty; on the sample it is 35 to 60 per cent and carries the gloss.

Defects seen in passing, to be cured by the tab that owns them: Daily Life asks for Georgia instead of the
house serif (`src/components/new/tabs/DailyLifeTab.jsx`, two places); on Economics the italic prose lines
sit flush at the container's edge, outside the padding, at desk width and on a phone; the status words on
Foundations are about 7 px high inside filled blocks; the paragraph under "The place" on Overview runs
about 165 characters a line; each person's row on the People tab uses about a quarter of its width; the
sub-tab strip carries icons at desk width and none on a phone; the left edges of the plot hooks are coloured
with no key; form controls on Relationships fall to a system face (reported by count, to be confirmed).

### 2.7 What the chair had wrong before the inspection

- That figures stand at the line's end as a rule. They do on 41 per cent of the European pages with figures
  and 26 per cent of the others; as often they sit in the running words or stacked under their own label.
  The account is kept for sums, not forced on every figure.
- That vertical rules are foreign to registers. They are not; they are kept out here by the house law.
- That the margin is a column for notes. In the records it is an index of keys.
- That manuscripts explain their marks. Printed reference books do.
- That modern official register pages are a model of plainness. None of 19 is free of boxes; the plain ones
  (a gazette notice set as a numbered, dated entry; a summary list of label over value) are the exception
  and are the ones worth learning from.
- That our approved samples are restrained in type. They use six or more sizes; the target below is stricter
  than the samples.
- One scorer's finding was struck: that the dossier is set in another serif. The name it read is an alias
  registered to the Lora files (`src/index.css`).

## 3. The devices

Each device is named with where it was seen, its counterpart in the game books, what it replaces on
today's page, and how it reads on a phone.

| # | Device | Seen in the records and editions | Counterpart in the game books | Replaces today | On a phone |
|---|---|---|---|---|---|
| 1 | **The sheet head.** The town's name, then its particulars as one formula line. | Gazetteers open every place with a fixed lead: kind, district, distance, population. A Chinese gazetteer does the same: name, then a locating formula. | The stat block's top: a band with the name left and the level right, then kind and size, then government and population as run-in lines. | The gradient identity band and its bordered chip. | The same line, wrapped. |
| 2 | **The group label.** Small capitals between two hairlines. | "PRIVATE RESIDENTS." and "COMMERCIAL." in a county directory; centred sub-heads in rentals and account rolls. | "DEMOGRAPHICS", "NOTABLE NPCS", "MARKETPLACE" in a settlement block. | Coloured heads with a count in brackets. The People tab already has this device. | The same. |
| 3 | **The entry.** One fixed formula for every house, service, person, event, rumour and hook: a bold lead-in name at reading size, its particulars run in, the description one size smaller beneath. Parted from the next by a hairline. | "Item …" in every account; the survey that gives the tenant as a head, the holding described smaller beneath, the figures at the right. | One shape for every kind of thing: name, a kind line, bold run-in fields, text. The person line "Name (descriptor) office". | Cards with a coloured left stripe; bordered event cards (283 boxes on 22 tabs). | The same, single column. |
| 4 | **The field list.** Label at the left in rubric small capitals, value at the right, a hairline between rows. | Modern registers and summary lists; a land register's parts. Our own Compendium entry page already does it. | Bold run-in labels: "Government …", "Population …". The one form that survived every phone in the sample. | Tinted tiles with stripes; label-and-value grids inside boxes. | Label above value. |
| 5 | **The account.** For sums only. Items with their figures at the line's end, a leader between, the unit once in the head, a rule only as wide as the figures, the total under a double rule, a closing sentence in words. | A parish works list of 1858; a printed edition of churchwardens' accounts with dot leaders and a Summa line; rentals; an inventory. | Price lists: name left, figure in its own column. | Gradient bars with percentages; the food bar. | Leaders drop; the figure stays at the line's end. |
| 6 | **The schedule.** A real table where the matter is tabular: head row in small capitals, hairlines between rows, no vertical rules, no shading, figures right-aligned in tabular numerals, units in the head. | Statistical year-books and shipping registers; a Japanese land survey that makes a table by position alone. | Equipment and services tables; a faction register with Tier, Hold and Status columns. | Chip clouds and card stacks for supply chains, relationships, prices. | A list of name and figure stays a table; anything wider becomes entries. |
| 7 | **The roll.** Short names in three, two or one columns, each able to carry a mark; or one comma line of plain words. | Directory lists; a gazetteer's index of landholders. | A settlement's tag line of plain words; lists of goods, deities, qualities. | Chip clouds of exports, imports and local produce (190 pills on 22 tabs). | One column. |
| 8 | **Marks with their key.** A few typographic marks, one meaning each, the key printed where the mark is used. | "Marked thus ° farm 150 acres or over"; a guidebook's asterisk; four of the six printed reference pages that use marks print the key beside them. | The asterisk note under a table; the key to codes directly under a price list. | Colour-coded chips and edges whose key is printed on 2 of 22 tabs. | The same. |
| 9 | **The clerk's word.** A status said once, as a rubric word beside the name. | The keyword a court roll sets in the margin beside each entry. | Trait words; a status column. | Bordered pills and tags. | The same. |
| 10 | **The margin, as an index.** A margin column that carries a key for each entry: its category word, its date. | Dates in the margin of a calendar of rolls and of a parish register; a one-word key beside each entry in an account book; 14 of the 19 European margins that carry anything carry keys. | None; the game books leave it empty. | The coloured left stripe (229 on 22 tabs, in 37 colours) and the "47y ago" block at a card's right. | Folds in above its entry, as the essay sites fold a side note. |
| 11 | **Two sizes for two depths, five on a tab at most.** The glance line at reading size, the detail one step smaller, never below the floors; with the title, the head and the label that makes five. | A guidebook sets its main route large and the detail small; a Chinese gazetteer sets its notes at half size in double lines. | The glance layer and the depth layer of a table-side page. | Ten to twelve pixel sans nearly everywhere; twenty sizes across the dossier. | The phone floors hold. |
| 12 | **The rules.** Hairline for a subdivision, single rule for a section's close, double rule for a total, swelled rule for a pause; one rubric rule, for the active crisis only. | Already the house law. Totals "fenced by rules no wider than the figures". | Ruled group labels in a stat block. | Borders, boxes and stripes. | The same. |
| 13 | **Index tabs.** The four groups as tabs cut into the top edge, the sub-tabs as plain words with a drawn underline, no icons. | A ledger's thumb index; the running head of every printed reference book. | Chapter tabs; the document games' contents page and thumb tabs. | Button-pills and an icon strip. The phone already shows the sub-tabs as plain words. | The same. |
| 14 | **The rating word, and the measure** (the owner chooses on the samples). Three forms are shown side by side: the word alone; the word with a short track of boxes; the word with a graduated rule filled to the level. | A surveyor's scale; no record in the sample shows a level as a filled bar. | A prosperity word; a tier numeral; a track of boxes. | Coloured progress bars (23 on 22 tabs). | The same, shorter. |

## 4. Tab by tab

No tab or block moves. Words do not change except by the owner's veto table (section 6).

**Summary.**
- Overview: the identity band becomes the sheet head. "The place" keeps its drop cap and is held to a
  reading measure. "Systems Health" (five tinted tiles and four bars) becomes the situation register of the
  approved sample: label, rating word, the sentence where there is one, a hairline between rows. Conflicts
  become entries with a clerk's word for their severity. The origin line becomes an indented italic
  quotation with no rule at its left.
- Foundations: label, measure and word rows become register rows; the status words are set at reading size
  as clerk's words.
- Plot Hooks: numbered entries with rubric numerals; the numbering runs over the rows printed; the kind of
  hook is a margin word, not an edge colour.

**Systems, the factor's ledgers.**
- Institutions: entries under group labels: name and kind, the one status word, the description smaller,
  then the run-in lines "Connection:", "Backs", "Services".
- Services, the posted bill: group labels by category; each service an entry with its provider as a link
  and its description beneath. The criminal services keep their black band.
- Economics: the head becomes a field list; Income Sources becomes an account; exports and imports become
  two rolls with a dagger for re-exported transit goods and the key beneath; local produce a roll; Food
  Security an account with its sentence; Economic Flows a schedule. On a players' page the account carries
  its unit line and no total.
- Resources, Power (its three strata kept), Defense, Magic, Outlook: field lists, register rows and
  entries by the same rules.

**World, the dated annals.**
- People: entries under group labels, "Name, role · house · standing" on one line across the full measure,
  the quotation beneath; the fold stays.
- Relationships: a schedule; entries on a phone.
- Daily Life and Traditions: prose pages keep their reading column, in the house serif.
- History: tensions as entries; the founding as a field list; events as annals with the date in the
  margin, the event's name as the head, its kind as a rubric word.
- Rumors and News, War, Faith: their launch state is untouched.

**Notes, the field notebook.** DM Notes on feint rules; AI Notes in slate; the Chronicle as annals.

**The frame.** The dark header bar and its verbs stay. Search stays above the group strip, as a ruled
slip. The group strip and the sub-tabs become index tabs. The "?" pills stay. The Surveyor door's label
is cured in the stylesheet.

**The targets, counted by the same counter as section 2.6.** No box round an entry on any tab; the only
bands left are the ones the owner ruled (the header bar, the Crisis tab, the criminal services). No pill
but the "?" pills. No filled bar. At most five sizes of writing on a tab, none under the floors. The left
stripes are the owner's decision (section 6); until he answers, no live tab loses one.

## 5. What is refused

- From the records: parchment texture under live text, feigned age, handwriting and blackletter faces,
  ornament as decoration, seals beyond the one, drop caps beyond the one arrival. The research is for
  devices, not for costume.
- From the game books: any publisher's trade dress (the tan block with coloured bars, bordered trait tags,
  tinted bars on every heading, their faces and marks). Their order and their run-in labels are borrowed;
  their look is not.
- Vertical rules and shaded or zebra rows. Both were counted where they occur; they are refused because the
  house law sets tables by alignment and hairlines. Zebra can be shown to the owner if he asks.
- Framed sidebars and read-aloud boxes; boxes round entries; gradient bars; chips and pills; icons at
  display level; tiles round a single figure; gauges.
- A sentence under a head saying what the section holds; a closing colophon.
- The costume of the document video games: torn paper, stamps, a script face.
- On a players' page: any total or balance, and any figure not computed from the rows that page prints.
- Any re-ordering, any section cut, any new sentence.

## 6. For the owner

1. **The look itself**, on samples made from two real towns (a city and a thorp), desk and phone, each
   beside the live tab of the same town, before any live tab moves.
2. **The coloured left accents.** Today there are 229 on 22 tabs in 37 colours, with a key on two tabs;
   most repeat a word already printed beside them. In the records a colour stands for a category once, with
   three colours, a fixed meaning and the place doubling it. The samples show three forms: today's accents;
   the category as a word in the margin with one coloured rule kept for the active crisis; and a middle
   form, an accent kept only where the tab prints its key and uses three colours at most.
3. **The rating word, the track of boxes, or the graduated rule** for ratings that today have a bar.
4. **The word changes**, each vetoable: "Total"; "† re-exported transit goods" for "Blue = re-exported
   transit goods"; sentence-case heads; a level stated once; one preface line for the first-visit
   callouts.
5. **The order of the particulars in the sheet head**, shown in the game books' order (kind and size,
   government, population) beside today's.
6. **The PDF** has the same habits and is a separate piece of work after the release. Its look does not
   move in this one. A defect in it (a card overprinting at a page's foot) is being measured apart from the
   redesign.

## 7. The sequence

1. Guards first, done: the words pin (every tab, four page states, every fold opened), the twin census,
   the arithmetic check, the owner's rulings table, the two fixture towns. To add: the counter of section
   2.6 as a guard whose ceilings only fall.
2. **Samples**, in new files only, so the five approved samples stay byte-identical. The two fixture towns
   are extended with what Overview, Institutions and People print. The primitives are written by one
   author, then the compositions:
   the frame with Overview (sheet head, situation register); Institutions (entries, the clerk's word, the
   three forms of the accents); the Economics ledger in the owner's state and in the players' state; the
   History annals with the date in the margin; a roll of people; Notes. Each at desk width and on a phone,
   each beside the live tab of the same town, with the three forms of the rating side by side.
3. **The owner looks.** His answers settle section 6.
4. **Foundation**: the devices as extensions of the organic modules, each promoted from its sample; then
   the shared pieces; then Economics live as the proving tab, read on a players' page by the security
   reader.
5. **Five tab seats in parallel**, and the frame with the lead seat.
6. **The fourth join**, the readers' re-reads, the two acceptance looks, the sizes, the stored figures
   once, the whole suite, the fast-forward, CI, the pull request's description.

## 8. How we know nothing else moved

- The words pin: the multiset of printed characters and reader attributes per tab and page state is equal
  before and after.
- The twin census: nothing printed for a town that is not printed for its twin.
- The arithmetic check: every printed count, share and numbering equals what the rows printed under it
  give.
- The device counter: boxes, stripes, pills, bars and sizes per tab only fall.
- The PDF and export hashes in `tests/ui/safetyReaderBytes.test.jsx` do not move.
- The kill-list ceilings only fall; the raw-colour budget, the type ratchets and the contrast pins hold.
- Layout commits are kept apart from any reader change.
