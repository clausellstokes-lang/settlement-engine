`git rev-parse HEAD` at the seat's start: cdd43784ba505aab9a3b9dbe4c02002aa6e83abd (the join `lane/fourth-join-2026-12-06`, 2026-12-09 01:40 UTC)

# AMENDS CHECK 1: STATE (a reader seat of the seventeenth chair)

Branch `lane/amends-check-2026-12-09`, cut from the checkout's HEAD above. I change no source and no test of the
product. Each lane read was fetched read only into a detached worktree OUTSIDE this checkout (my scratchpad), never
merged here and never pushed. Every figure below was executed in this seat's container unless marked READ. Tools:
`tools/` beside this file; results: `out/`. Plants whose form an arm does not see are held back from this file
(RULE 13): it says how many and WHAT is not held; their forms went to the chair by message.

## THE WORDS

| amendment | word |
|---|---|
| A. the Gallery's list page (`lane/site-page-gallery-2026-12-08`, cec81e11fd to 7e20b85e5) | AC AMEND (2.1 and 2.2: see A2); 1.1 STANDS, A3 and A4 TRUE |
| B. the Guide's reference rows (`lane/site-page-guide-2026-12-08`, 4945e44954 to 8452b906b) | AC AMEND (narrow: the look on hover, and what holds the row's box); every reading at rest TRUE |
| C. the doors' two units (`lane/doors-cures-2026-12-08`, d31c879a84 to 1020450a07) | AC AMEND (C1, the cut and the arm's reach); C2 STANDS; C3 a list for the chair |

## A. THE GALLERY'S LIST PAGE

Read: the first reader's findings 1.1, 2.1, 2.2 in its own words (`lane/page-check-gallery-2026-12-08` at
0cb79f792e, STATE lines 54 to 70 and 132 to 136); the cures 89156debb (1.1), de2a08bfd (2.1), b8533c7de (2.2); the
builder's STATE at 7e20b85e5 (its veto table, its section SITE-PAGE GALLERY 5).

BUILDS (outside the checkout, `npm ci` once, every lockfile equal): three trees, each built twice by
`npm run build -- --mode e2e --outDir <dir>` (plain; and with the proof tool's configured environment, the Supabase
URL its stub answers): c9d474ebd5 (the join the lane holds: the page BEFORE THE REBUILD, the first reader's base),
cec81e11fd (the cure's base), 7e20b85e5 (the tip). Each vite build whole; the postbuild prerender fails as told.

### A1. FINDING 1.1, THE CLEAR CONTROL'S SPOKEN NAME: STANDS

Method: `tools/probeClear.mjs`, the browser's own accessibility tree (CDP `Accessibility.getFullAXTree`), on the
Gallery with the proof tool's six listings (its configured build, its backend stub, its fixed clock), viewport and
device as the proof tool sets them (390 as a phone: touch, mobile). Every control in the tree whose spoken name or
printed text says "clear", with no filter and with one ("Town", ticked as a person does: its fold opened first), the
phone's filter UI closed and open. Output: `out/A1-clear-control.txt`. 30 states read, 0 probe errors.

| tree | 1440, none | 1440, Town | 390, none (UI shut; opened) | 390, Town, UI open | 390, Town, UI shut |
|---|---|---|---|---|---|
| c9d474ebd5 (before the rebuild) | no control | button "Clear", shows "Clear" | none; none | button "Clear all 1 active filters", shows "Clear" | no control (it lived in the sheet) |
| cec81e11fd (the cure's base) | no control | button "Clear all 1 active filters", shows "Clear all" | none; none | button "Clear all 1 active filters", shows "Clear all" | the same |
| 7e20b85e5 (the tip) | no control | button "Clear all", shows "Clear all" | none; none | button "Clear all 1 active filters", shows "Clear all" | the same |

Every one of these buttons: role button, states focusable and not invalid, no pressed, no expanded, not disabled,
painted, not ignored by the tree: equal on all three trees at both widths.

- AT A DESK the tip speaks the words it shows, "Clear all", nothing more (the chair's ruling as the builder records
  it). This is not equal to either base's name: the page before the rebuild spoke "Clear", the cure's base spoke
  "Clear all 1 active filters". No tree spoke "Clear all" at a desk before the tip; the change from "Clear" is the
  ruled one, carried by the veto row.
- ON A PHONE the tip speaks "Clear all 1 active filters": equal to both bases.
- WITH NO FILTER no tree has a clear control, at either width.
- THE VETO ROW (builder's STATE at 7e20b85e5, line 577): old "its SPOKEN NAME "Clear" at a desk, "Clear all N active
  filters" in the phone's sheet"; new "at a desk the words it shows, "Clear all", nothing more; on a phone what the
  base's sheet spoke, "Clear all N active filters"". All four names TRUE by the browser's tree.
- Of record (G6, ruled, not 1.1): before the rebuild the phone's clear control existed only while the sheet was open;
  on both later trees it sits on the applied line, there with the fold shut.

### A2. THE TWO RE-CAST ARMS: AC AMEND (both)

Clean, before any plant, the tip, by name (`gallerySidebarRestore`, `aboutSplit`): 2 files, 40 passed, exit 0.
Plants: 5 of my own (none the builder's or the first reader's), each put into the tip's worktree (one into the
cure's base for the old arm), the arm's file run by name, taken out, sha256 shown equal (`tools/plant.py`,
`tools/a2.sh`; the plant texts held back). 2 red, 3 green, 1 old-arm red.

2.1, `tests/ui/gallerySidebarRestore.test.jsx`, THE PHONE ARM.
- BEFORE (cec81e11fd), its title: "mobile keeps the facet wall behind one Filters fold, closed on opening". Held:
  the fold `details.gx-phonefilters` exists; its own summary reads "Filters"; the fold is shut on load; after a
  click on that summary `getByText('Size')` finds one element.
- AFTER (de2a08bfd), its title: "mobile keeps the facet wall behind one Filters fold: closed on opening, and pressing
  "Filters" shows the facets". Held: the summary reads "Filters" and is seen; the fold's group heads include
  "Size"; the fold is shut on load and no head is seen; after the click the fold is open, every head is seen, and
  the one "Size" is seen (`seen`: the HTML rule for a shut fold and `hidden`, read in jsdom).
- LOST: nothing. Every check of the old arm is in the new one (`getByText('Size')` kept).
- PLANTS: P1, the fault the arm exists for (a press on "Filters" that shows a person no facets), in a form of my
  own: GREEN (2 passed). The same fault put into the tip's built page in a browser at 390
  (a tool held back): right after the press the fold reads open and "Size" painted, which is all the arm reads;
  600 ms later the fold is shut and nothing is painted. P2, its neighbour (the fold opens, its facets are not
  shown): RED (1 failed, 1 passed). `GallerySidebar.jsx` sha256 a884e10e891acdbdeeebc1abbc3970aca93cd481e4260a03138c7ec1f4cb6ac1
  before and after each.
- WHAT IS NOT HELD: the arm reads the fold at the instant of the press, before the page has answered it; a fold a
  person cannot keep open stays green.
- AC AMEND, as a guarantee: PRESSING "Filters" SHOWS THE FACETS TO A PERSON, READ ONCE THE PRESS HAS SETTLED (every
  event the press set off has run), so a fold that opens and does not stay open is red.

2.2, `tests/components/aboutSplit.test.jsx`, THE GALLERY'S HEAD ARM.
- BEFORE (cec81e11fd), its title: "the Gallery writes ONE head, the site grammar's (the owner accepted sample 5)".
  Held: `GalleryPage.jsx`'s source holds exactly one `className="sg-head"` and no `<PageHeader`.
- AFTER (b8533c7de), its title: "the Gallery: its head is the grammar's (one h1, in .sg-head, no other) and it
  renders no shared page header". Held, by render: a `.sg-head` exists; the first `.sg-head` holds exactly one h1;
  `.gx-results` is rendered; the page renders exactly one h1. By source: `GalleryPage.jsx` holds
  `className="sg-head"` at least once and neither `primitives/PageHeader.jsx` nor `<PageHeader` (marked anchored).
- LOST: YES, one: "exactly one `sg-head`" (the page writes ONE head) became "at least one".
- PLANTS: P3, the fault (a second h1 on the list), in a place of my own: RED (1 failed, 37 passed). P4, a second
  grammar head without an h1: the tip's arm GREEN (38 passed); the OLD arm, the same plant at cec81e11fd, RED
  (1 failed, 37 passed). P5, a neighbour (a shared page header rendered on the list, written outside the page
  file): GREEN (38 passed). sha256 equal before and after: `GalleryPage.jsx`
  9f2c9a1bacd8158e9896eaae270c87e912a6ca85ca12f16a77b6d036561a3bd0 (tip and base), `GalleryList.jsx`
  f8e69c71209a8c9e09449de8a8c63ff4cfe5f5a0d88a6f14c1dc14bad5623220, `GallerySidebar.jsx` as above.
- WHAT IS NOT HELD: (i) one grammar head (the old arm's "ONE head"); (ii) "renders no shared page header" is read
  in the page file's source alone, so a shared header rendered from elsewhere in the page stays green, where the
  first reader's cure asked "no shared page header imported or rendered".
- AC AMEND, as a guarantee: THE GALLERY RENDERS EXACTLY ONE GRAMMAR HEAD, ONE h1 IN IT AND NO OTHER h1, AND NO
  SHARED PAGE HEADER ANYWHERE IN ITS RENDER; the negative stays anchored (the walker green).

### A3. NOTHING OUTSIDE THE THREE: TRUE; THE LIST OF REDS: TRUE

`git diff --stat cec81e11fd 7e20b85e5`: 6 files, and per commit:
- 89156debb (1.1): `src/components/gallery/GalleryList.jsx` (the clear button's `aria-label` given only when the
  list is folded, the phone, and its comment; nothing else), `tests/design/galleryListGuards.test.jsx` (arm 6),
  the lane's STATE.
- de2a08bfd (2.1): `tests/ui/gallerySidebarRestore.test.jsx`, STATE.
- b8533c7de (2.2): `tests/components/aboutSplit.test.jsx`, STATE.
- 7e20b85e5: `docs/chair/2026-12-08/seventeenth/site-pages/gallery/STATE.md`,
  `docs/chair/2026-12-08/seventeenth/site-pages/gallery/proofs/proof-cec81e11fd-b8533c7de.md`.
One product line moved; every file is a cure's or the lane's record.

Walkers by name (`tools/vt.sh`, the tree's `scripts/gate-tail.sh`), the failure blocks digested with paths and times
normalised (`tools/failDigest.py`):

| file | c9d474ebd5 (the join the lane holds) | cec81e11fd | 7e20b85e5 | the lane's word | read |
|---|---|---|---|---|---|
| `tests/lint/negativeAssertionAnchor.walker.test.js` | (the first reader: green) | RED, 1 (digest 045fa62ad6ecf355) | green | its own, now green | TRUE |
| `tests/lint/observedShapeReaders.walker.test.js` | RED, 2 (cf6762fdc5ed7db2, 56738345facead93) | RED, the same 2, equal digests | RED, equal digests | not its own | TRUE |
| `tests/components/phoneChromeFloor.census.test.js` | RED, 1 (1be4795884e46fb5) | RED, 1 (6b5bce0b654b359a) | RED, equal to cec81e11fd | not its own | TRUE, with one line of record |

Totals: the three files, base 4 failed 61 passed, tip 3 failed 62 passed; the two at the join 3 failed 53 passed;
each exit 1. THE LINE OF RECORD: the census is red at the join without the lane, so its red is not the lane's; the
two blocks differ in one row only, `/gallery`: "floored 669 -> 670" at the join, "floored 669 -> 667" on the lane
(the rebuild's figure, before the cures: equal at cec81e11fd and the tip). The joiner's census meets 667 there.

### A4. THE 4 PIXELS ON gallery@1440: ONE TAKE'S NOISE, TRUE

The proof tool (`rebuild-guard/tools/proofPages.mjs` at the tip) `take --only gallery --widths 1440` four times, alone,
alternating trees (base 1, tip 1, base 2, tip 2), on the configured builds above; `compare` pairwise; my own pixel
box (`tools/pxbox.py`).

| pair | pixels | text | words |
|---|---|---|---|
| base 1 beside base 2 | 4 (box x 1078 to 1080, y 219 to 220) | equal | 134, 134 |
| tip 1 beside tip 2 | 0 | equal | 134, 134 |
| base 1 beside tip 1 | 4 (the same box) | equal | 134, 134 |
| base 2 beside tip 2 | 0 | equal | 134, 134 |

Base 2, tip 1 and tip 2 are one picture to the byte (sha256 4410f1d4db962b8f...); base 1 is the odd take. The same
3 by 2 box the builder names, here on a BASE take: noise of a take at that spot, not a difference of the trees.

## B. THE GUIDE'S REFERENCE ROWS

Read: the first reader's finding G-1 in its own words (`lane/page-check-reading-2026-12-08` at a52b42a65e, STATE
lines 93 and 99 to 102); the cure f3edb8f0a (`HowToUse.jsx`: label and line both inside the link; `guidePage.css`:
the link a block of the row's height); the builder's STATE at 8452b906b (section G-1). THE GUARANTEE (the chair's):
each of the eight rows is one link from edge to edge, as on the page before the rebuild: a click anywhere on the row
follows it, it is spoken as its label and its line, its address is unchanged, and the page looks the same.

BUILDS: three trees, plain e2e builds outside the checkout: 25593112d (the page BEFORE THE REBUILD, the first
reader's base, the merge 51de964849's first parent), 4945e44954 (the cure's base), 8452b906b (the tip).

Method: `tools/rowProbe.mjs` in a browser at 1440 and 390 (the proof tool's phone emulation): for each of the 8 rows,
6 points (the row's four corners 2 px in, its centre, the gap between label and line) hit-tested by the browser (what
a click lands on), one real click at the gap (where the page goes), the spoken name from the browser's accessibility
tree, the address; the keyboard from the top of the page. `tools/focusHover.mjs`: the first row pictured focused and
blurred (pixels counted), its inks at rest and with the pointer on it. Output `out/B-rows.txt`. 288 points, 48 clicks.

| reading | 25593112d (before the rebuild) | 4945e44954 (the cure's base) | 8452b906b (the tip) |
|---|---|---|---|
| the row's 6 points on the link, 8 rows, 1440 and 390 | 96 of 96 (the row IS the link) | 0 of 96 | 96 of 96 |
| a real click at the gap | 16 of 16 reach `/compendium?tab=<key>` | 0 of 16 (the page stays) | 16 of 16 |
| spoken name (browser tree) | label then line, e.g. "Tiers & RoutesSize tiers, trade routes, and what each unlocks." | the label alone | equal to before the rebuild, all 8 |
| address | tiers, economy, power, arcane, living, stress, neighbour, institutions | the same | the same |
| keyboard | 8 stops in order, focus-visible, outline solid 3 px | the same, the ring round the label | the same, the ring round the row |
| a visible focus, first row (pixels changed, focused beside blurred) | 2,561 and 2,448 | 856 and 856 | 3,498 and 2,912 |
| presses from the top to the first row (phone emulated) | 20 and 19 | 20 and 19 | 20 and 19 |

(`out/B-rows.txt` printed 0 for the first stop's picture on two trees: taken before the ring painted; re-taken with a
settle by `focusHover.mjs`, every tree changes, as above.)

THE PAGE AT REST: the proof tool (`rebuild-guard/tools/proofPages.mjs` at the tip) `take --only guide`, base beside
tip: guide@1440 0 pixels, text equal, words 2,412 and 2,412; guide@390 0 pixels, text equal, 2,412 and 2,412
(`out/B-guide-proof.md`).

ARM 5 of `tests/components/guideGrammar.test.jsx` (the builder's plant moved the line back outside the link). Clean at
the tip: 5 passed. My plants, the tip's worktree, the file by name, each taken out with sha256 equal (`HowToUse.jsx`
136b62c9911217cb30c45d5cd91db000f5b3276f832e374c154ebae24369c116, `guidePage.css`
072b1fc9e5646755c12fdb6433bfbf6c88f5f2d49909259682fc2a4281dadc2f):
- P6, the fault in a form of my own (the line inside the link, not spoken): RED (1 failed, 4 passed).
- P7, a neighbour (a second thing in the row beside the link): RED (1 failed, 4 passed).
- P8 (one more, of record): the row's box no longer the link's box: GREEN (5 passed), as the arm's own comment says
  (jsdom lays nothing out); the same change in a browser on the tip's build: the row's right corners miss the link on
  every row at both widths.

FINDINGS:
- B-1, THE LOOK ON HOVER. At rest the page is the base's to the pixel. With the pointer on a row the tip darkens the
  label AND the line (74,59,34 to 27,20,8); on the base the line keeps its ink (it is outside the link), and before the
  rebuild neither the label's nor the line's ink changed on hover (201,162,76 and 44,34,16, both unchanged). The
  builder's STATE says "the whole row now takes the link's hover ink, as the row did before the rebuild": NOT TRUE by
  this measurement. AC AMEND, as a guarantee: WITH THE POINTER ON A ROW, THE ROW LOOKS AS ON THE BASE (the line keeps
  its ink), OR THE OWNER'S VETO ROWS CARRY THE HOVER, OLD BESIDE NEW, AND THE STATE'S SENTENCE IS CORRECTED.
- B-2, WHAT HOLDS "A CLICK ANYWHERE ON THE ROW". The cure delivers it (96 of 96), but no standing arm holds it: arm 5
  reads names, addresses and the row's markup; the box is held by the lane's one-off probe. A change of the row's box
  stays green (P8). For the chair: A STANDING GUARD IN A BROWSER HOLDS THE ROW'S BOX AS THE LINK'S, or the chair
  accepts the probe as its holder.

## C. THE DOORS' TWO UNITS

Read: the lane `lane/doors-cures-2026-12-08` base d31c879a84, unit 1 a930017e3, unit 2 4caefea94, tip 1020450a07 (the
branch now at c27c40388, one STATE commit past the tip); the files base to tip: the lane's STATE,
`AccountDataPrivacySection.jsx`, `doorsCuresCensusRows.test.jsx` (unit 1; unchanged by unit 2),
`doorsCuresImportIntro.test.jsx` (new, unit 2), `tests/helpers/doorSites/customContent.js` (one row, unit 2).
Worktrees outside the checkout at d31c879a84 and 1020450a07.

### C1. UNIT 1, THE DM SCREEN'S OWN WORDS: AC AMEND

THE GUARANTEE: while the Realm is closed the DM Screen's own words name neither the auspices nor the letter, with
nothing open and with a settlement open. The arm (`doorsCuresCensusRows`, a settlement open) reads "the screen's own
words" as the rendered page less two elements: the dossier's name line and the element after it, the facts line.

IS THE CUT RIGHT: NO. The facts line is printed by the DM Screen (`DmScreen.jsx`, `DossierSummary`): the town's tier
and counts, AND the screen's own words "souls", "institutions", "named folk". The cut takes the whole line, so the
screen's own words in it fall in the part the arm leaves out. Beyond the cut: the arm renders the four panels as
stand-ins (`TableLedgerPanel`, `AuspicePanel`, `TemperamentPicker`, `ChroniclersLetterPanel` mocked to empty
`div`s), so the words of the ledger, the one panel that stands with the Realm closed, are never read; and it reads
printed text only, not spoken names.

PLANTS (the tip's worktree; `tools/c1.sh`, `tools/plant.py`; each out with sha256 equal: `DmScreen.jsx`
aaeb33d03d39d9c1d7b3cc0e98be78615d6f53141b8fe84a87ab17deae5e5c91, `TableLedgerPanel.jsx`
d6f33c684e014256fb578bfeb96b9a76d3d695192a90fc95c970a66cb4828674, the arm's file
6caa23e8d177446e9c3cfcf1f6637d5124cb4690117d1a9d307d9defd6dacaa4). Clean first: 8 passed.
- A screen-own line naming the letter in the page's head: RED (2 failed: both rows see it).
- In the dossier's card, under the facts line: RED (1 failed).
- In a third place of the screen, the panel that stands with the Realm closed: GREEN (8 passed). Form by message.
- Inside the facts line, beside "souls": GREEN (8 passed). Form by message.
- In the town's own data (the dossier's body): GREEN, as it should be.
- In a spoken name on the screen (of record): GREEN (8 passed). Form by message.
Of three screen-own places, two red and one green; the cut's own question, green where the screen speaks.

WHAT IS NOT HELD: the screen's own words inside the dossier's facts line; the words of the ledger panel (rendered as a
stand-in); the screen's spoken names. AC AMEND, as a guarantee: THE ARM READS EVERY WORD THE DM SCREEN ITSELF PRINTS
WITH A SETTLEMENT OPEN, ITS STANDING PANELS INCLUDED, AND SETS ASIDE ONLY THE TOWN'S OWN DATA (its name, its tier,
its counts), not the lines that carry them.

### C2. UNIT 2, THE IMPORT'S INTRODUCTION: AC STANDS

By render (my own probe, `tools/acProbeImportIntro.test.jsx.txt`, the lane test's mocks, the raw `textContent`, no
whitespace folded; `out/C2-intro-raw-*.txt`):

| tree | custom content closed | opened |
|---|---|---|
| d31c879a84 (base) | "Bring settlements, campaigns, and private custom content in from an export file. Imported records are added to this account. Nothing you have is overwritten." | the same |
| 1020450a07 (tip) | "Bring settlements and campaigns in from an export file. Imported records are added to this account. Nothing you have is overwritten." | equal to the base's, to the character (checked by program) |

The door is asked of the registry: `doorClosed(DOOR.CUSTOM_CONTENT)` from `src/lib/underDevelopment.js`, whose
`CLOSED_DOORS` holds `custom-content`; nothing spelled locally. The registry's row: `tests/helpers/doorSites/customContent.js`
gains `AccountDataPrivacySection.jsx`, doors custom-content, cure withheld. The lane's arm `doorsCuresImportIntro`: 2
passed. The walkers the lane names, by name, base and tip: `doorSites.walker`, `presumedThings.walker`,
`negativeAssertionAnchor.walker`: 56 of 56 on each, exit 0.

### C3. IS THERE ANOTHER SITE THE CENSUS MISSED: YES (a list for the chair; nothing cured)

HOW I SEARCHED (for the next census): the registry first (`src/lib/underDevelopment.js`: four doors, all closed:
realm, custom-content, share-maps, share-campaign; no temperament or ledger door, the Letter, the Auspice and the
temper picker are withheld behind the Realm on the DM Screen). Then case-insensitive greps over `src/` with comment
lines dropped, for each closed thing's words and variants: custom content (custom institution, resource, stressor,
preset, deity, god, patron, tradition, faction, definition; homebrew; "your custom", "my custom"; own gods, deities,
pantheon); the Realm (realm, world map, campaign map, the map, living world, advance time or the realm, world clock,
pulse, war layer, faith spread, pantheon, auspic, chronicler, letter, temper, ledger); sharing (shared maps, realms,
campaigns; party link; player view; the Maps and Campaigns tabs); then every copy key naming a closed thing traced to
its consumer. Each hit read for: words a person reads or hears; held already (a door check on its path, a row of
`tests/helpers/doorSites/*.js`, a doors test, a mark); reachable with the door closed. Done by a read-only search
agent on 1020450a07; three of its candidates re-read by me (the sentences confirmed; their reach is the agent's
reading, not rendered by me).

THE COUNT: 20 candidate sentences or groups: 14 in files no table lists, 6 in listed files with no row, test or mark
for the sentence. By door: the Realm 14 (its auspices and letter among them), custom content 6, sharing 3 (some name
two doors). Reachable with the door closed: YES for 15, UNSURE for 5 (older data, or an edge case). About 300 hits
set aside (about 160 held, about 135 not readable or not reachable). THE PARTICULARS (file, line, sentence, reach)
went to the chair by message (RULE 13: each is a place where a closed thing is named).

## WHERE THE READ STANDS

A, B and C: READ, every reading. THE WORDS: A AC AMEND, B AC AMEND, C AC AMEND.

Counts (A): 6 vite builds (3 trees, plain and configured); 1 accessibility probe (30 states); 4 proof takes and 4
compares; 1 clean run and 6 plant runs (5 plants, 1 also on the old arm); 3 walker runs. A real-browser check of P1
(tool held back, RULE 13). Counts (B): 3 vite builds; the row probe (3 trees, 2 widths, 288 points, 48 clicks, 6
keyboard walks); the focus and hover probe (6); the row probe once more on the tip with P8's change injected; 2 proof
takes and 1 compare; 1 clean run and 3 plant runs. Counts (C): 1 clean run and 6 plant runs (C1); 4 render-probe runs
(2 swallowed by the test config's console, re-run writing to a file), 2 walker runs, 1 run of the lane's arm (C2).
Every plant out, sha256 equal.

RESUME: nothing left of this seat's three. Worktrees and builds live only in this container's scratchpad.
