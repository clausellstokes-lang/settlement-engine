# PAGE CHECK HALL: STATE (a reader seat of the seventeenth chair)

Branch `lane/page-check-hall-2026-12-09`, created at the join's tip `4945e44954647be866e0e7238b57006b961229eb`
(`git rev-parse HEAD`, 2026-12-09 00:45 UTC). I change no source and no test. Every figure below was executed in this
seat's container unless marked READ (taken from a lane's STATE). Tools: `tools/` beside this file, with their commands.

THE LANE READ: the Hall (`lane/site-page-founders-2026-12-08`), as its merge into the join: `99ea369536` of the lane at
`84055aa23`. `git log -1 --format='%p' 99ea369536` gives `5bbb074b5 84055aa23`: BASE `5bbb074b5`, TIP `99ea369536`.
The lane rebuilt TWO pages, `/founders` (the Founders' Hall) and `/first-hundred` (the First Hundred).

## THE WORDS

| reading | `/founders` | `/first-hundred` |
|---|---|---|
| 2, no guarantee weakened | PC AMEND (finding H-1: the phone census's rows re-recorded by the lane) | PC AMEND (the same finding H-1, two of its three figures) |
| 1, nothing a control does changed | PC STANDS | PC STANDS |
| 4, the lane stayed in its lane | PC STANDS | PC STANDS |
| 3, the words | PC STANDS | PC STANDS |
| 5, the proofs are true | PC STANDS (every proof re-taken, equal; the scroll READ, passing) | PC STANDS (every proof re-taken, equal; the scroll RE-TAKEN under T-50, passing) |

## METHOD

Base and tip are worktrees outside the checkout (`/home/user/wt/hb`, `/home/user/wt/ht`; a plant worktree at the tip,
`/home/user/wt/hp`, and one at the base, `/home/user/wt/hbp`), `node_modules` linked (package.json and the lock are
byte-equal at base, tip and this branch). Each built ONCE by the join's proof tool
(`node docs/chair/2026-12-08/seventeenth/rebuild-guard/tools/proofPages.mjs build --tree <wt> --work <dir>`: the
e2e build and the configured build, its server at the mock host).

- Reading 2: `git diff 5bbb074b5 99ea369536` over `tests/`, `e2e/`, `scripts/` and the stored lists it reads; the
  lane's own commits by `git log --first-parent 84055aa23 ^954738e697` (the lane's cut point). Plants by
  `node tools/plant.mjs --tree /home/user/wt/hp --list tools/plants-hall.json` (the earlier reader's tool; this copy also
  prints the failing line of each red arm): each fault planted, the ONE guarding file run by name through
  `scripts/gate-tail.sh`, the file restored and its sha256 compared (the run stops if unequal).
- Reading 1: `node tools/hallCensus.mjs --tree <wt> --work <build dir> --out <dir> --chromium /opt/pw-browsers/chromium`
  on each tree: the browser's own accessibility tree (CDP) in eight states at 1440 and 390 (below), every other host
  refused; `node tools/censusCompare.mjs <base dir> <tip dir>`: controls as SORTED MULTISETS of their whole line, the
  roll's spoken names in page order, the drawer's paint at its four corners. Signed in by the proof tool's own double
  (`e2e/support/pageProof.js`, `who: 'free'`, the e2e build's mock auth "Wanderer"), never a real account.
- Reading 3: `node tools/wordsCompare.mjs <base dir> <tip dir>`: the printed text of `main` (innerText) from the same
  census, empty lines set aside, as a multiset of lines; words as letter-bearing tokens; the shell's words apart.
- Reading 4: each non-merge commit's files of the lane's first parent; each merge's combined diff (`git show --cc`).

# READING 2: NO GUARANTEE WAS WEAKENED. PC AMEND (finding H-1)

THE LANE'S TABLES. Its STATE holds NO READER'S TABLE (search "reader": none; it closed before the chair asked for one):
reading 2 is taken wholly from my own diff. Its section for the owner is "FOR THE OWNER, GATHERED AT THE CLOSE" (veto
rows of wave 4, "FIGURES THAT MOVED", "FOR THE OWNER'S SIGNING: nothing"); its reds not its own are its (e) "RED ALIKE
ON BOTH, THE JOIN'S".

`git diff 5bbb074b5 99ea369536` over the test folders, `e2e/`, `scripts/` and the stored lists: no file under `e2e/`;
`scripts/mutation-coverage-manifest.json` (two rationale rows added, one for each new test file); the stored lists
`src/config/pageBackgrounds.js` (`first-hundred` added to `WASH_NAMES` and to `VIEW_GROUNDS`) and the outline it
generates, `src/styles/wash/wash-first-hundred.css` (`node scripts/generate-wash-outlines.mjs --check` on the tip: "OK:
6 outline(s) are the generator's own", exit 0); and SIX test files: two new, two edited, one census, one pin. Each has
some line in the lane's STATE.

| test (edit, commit) | before, read from the test | after | at least as strong | ruling | my plant -> result |
|---|---|---|---|---|---|
| `tests/design/foundersHallGrammar.test.jsx` (NEW, `42b9d797be`; two negatives anchored in `bc84966f59`) | none | 17 arms: (a) root `sg sg-hall`, one reading sheet; (b) the head (seal alt '', kicker, h1, deck); (c) every word in a device, no element of the page's own with a style; (d) "Read the roll" to `/first-hundred` by `onNavigate('first-hundred')`, "Sign in to write a letter" to `/signin?next=%2Ffounders`; (e) the covenant's three clauses, words exact, `.sg-clauses`; (a) to (e) in three states (no answer, empty, three held); (f) three held: three rows under "3 of 30 chairs held", each row's one control the drawer's, no details, no table, no "The roll, as a table"; (g) no answer: no count, no list, no empty line; empty: "30 chairs stand ready" and "No chair has been taken yet." | new | recipe; the chair's ruling on the Hall | H1 sheet class cut: (a) RED x3 at l.103; H2 kicker class: (b) RED x3 l.111; H3 an inline size on the deck: (c) RED x3 l.122; H4 sign-in `next` to /first-hundred: (d) RED x3 l.133; H4b "Read the roll" navigates to founders: (d) RED x3 l.131; H5 clauses class cut: (e) RED x3 l.141; H6 the row's click emptied: (f) RED l.171; H7 the counter with no answer: (g) RED l.178; H8 the empty line with no answer: (g) RED AT THE ANCHORED NEGATIVE l.182; H9 the cut fold's words after the list: (f) RED AT THE ANCHORED NEGATIVE l.169 |
| `tests/components/foundersHallPage.test.jsx` (RE-CAST, `a38a16e6d9`, the cut) | "the table rung of the ladder carries the same roll": the fold's table has 6 rows (header and five chairs) and a column head "Chair" | "the roll is one ruled list": 5 list items in `ul.sg-roll`, each with "Seat <numeral>", no element of role row, no "The roll, as a table" | yes for the roll (the count kept, the seat on every row added); the table it held is cut by ruling | the chair's ruling on the Hall; veto row "The test that held the fold" | HP1 the list's class: RED l.172; HP2 a table row added: RED l.174; HP3 one chair dropped: RED (8 arms of the file, the re-cast one among them, at the render helper l.45-46) |
| `tests/design/siteGrammarSheet.test.js` (NEW describe, `991ca76eeb`) | none | `src/styles/foundersHall.css` breaks none of the sheet's laws, more than 5 rules, every selector under `.sg.sg-hall`; its sheet's paper is `background: var(--sem-page-bg)` and nothing else | new | recipe step 6 | SG1 a shadow on the sheet: both arms RED (l.183, l.188); SG2 one rule outside `.sg.sg-hall`: RED l.183; SG3 the paper ink-dark: RED l.188 |
| `tests/design/firstHundredGrammar.test.jsx` (NEW, `2d19f7faa4`) | none | 10 arms: (a) root `sg`, one reading sheet; (b) kicker, h1, deck; (c) every word in a device, no style of its own; (d) the Hall's link to `/founders` by `onNavigate('founders')`; (a) to (d) in two states (empty roll; a named roll by mock); (e) empty: the notice with one gold action "Forge your first settlement" to `generate`; named: "2 of 100 named" over a ruled list, one row a name | new | recipe | F1 sheet class: (a) RED x2 l.77; F2 kicker: (b) RED x2 l.84; F3 inline size: (c) RED x2 l.95; F4 the link to first-hundred: (d) RED x2 l.103; F5 the action to pricing: (e) RED l.116; F6 the notice's class: (e) RED l.111; F7 the list's class: (e) named RED l.126 (and (c) l.94) |
| `tests/copy/pins/hall-words.txt` (RE-RECORDED by `PIN_WRITE=1`, `e6cb6e4a92`) | the Hall's words before RULED-4 | five lines changed (below) | equal (an exact pin both sides) | the chair's ruling (the pin predates the words lane's ruled cut) | see (b) |
| `tests/components/phoneChromeFloor.census.test.js` (TWO ROWS RE-RECORDED, `2d19f7faa4` and `991ca76eeb`) | `/founders` files 13, floored 8; `/first-hundred` files 6, floored 4 | `/founders` floored 5; `/first-hundred` files 4, floored 0 | `floored` is an exact pin before and after; `files` is a floor, lowered | NONE: FINDING H-1 | see (a) |

Unplanted on the tip, by name, each green: foundersHallGrammar 17/17, foundersHallPage 24/24, siteGrammarSheet 16 and 2
skipped (18), firstHundredGrammar 10/10, hallWordsPin 1/1. 23 plants, 23 RED, 23 restored byte for byte (sha256 equal),
the plant tree clean after (`git status --porcelain`: nothing but the linked `node_modules`).

(a) THE PHONE CENSUS: FINDING H-1. What the lane wrote into `tests/components/phoneChromeFloor.census.test.js`,
`ROUTE_BASELINE`, old beside new:

| row | old (base) | new (tip) | commit | what it cites |
|---|---|---|---|---|
| `/first-hundred` | `{ roots: 1, files: 6, floored: 4, ruled: 1, bare: 0 }` | `{ roots: 1, files: 4, floored: 0, ruled: 1, bare: 0 }` | `2d19f7faa4` (the First Hundred's layout) | its comment: "re-measured by this census"; its STATE: "CEILINGS MOVED" |
| `/founders` | `{ roots: 1, files: 13, floored: 8, ruled: 1, bare: 0 }` | `{ roots: 1, files: 13, floored: 5, ruled: 1, bare: 0 }` | `991ca76eeb` (the Hall's layout) | the same |

The census's arm "each surface matches its registry row" holds `floored` EXACT (`now.floored !== row.floored` is a
drift, either way: "A floored number that FELL means a surface stopped being floored") and `files` as a FLOOR (only a
fall reds: "files COLLAPSED"). Neither is a ceiling that may only fall. The start file's COUNTS and COMMON-REBUILD point
7 put "an exact pin that must be re-pinned" under FOR THE OWNER'S SIGNING ("you sign nothing"); COMMON-FOURTEENTH point
5 forbids re-recording a register's row in the direction it may not move (a floor, downward); T-40 keeps the census's
baseline "his signing at the final tree". The lane's STATE calls the rows "CEILINGS MOVED" and lists "FOR THE OWNER'S
SIGNING: nothing". NO RULING ALLOWS IT. The figures did reach the owner (the lane's "FIGURES THAT MOVED"; T-50's
"FIGURES THE MERGES MOVED"), but as already recorded: the About and the Guide lanes left their rows red for him, this
lane did not.

HAD IT NOT, by execution (the base's two rows planted into the tip's census in the plant tree, the census run by name
with the json reporter; restored, sha256 equal): the census's arm reads 23 drift rows instead of the tip's 20, the three
added being exactly `/first-hundred  files COLLAPSED 6 -> 4` (with the census's words "the page stopped reaching its own subtree"),
`/first-hundred  floored 4 -> 0`, `/founders  floored 8 -> 5`. (The census is red at the tip either way, by one arm
of 9, on 20 rows of other routes: `/about/guide` 3 and 17 others.)

THE CURE, AS A GUARANTEE: the census's `/founders` and `/first-hundred` rows hold the base's figures (red, three rows for
the owner's signing at the final tree) until the owner signs 8 -> 5, 6 -> 4 and 4 -> 0; or the owner's signing of these
three is recorded where the chair records his signings. ON THE RULE: the census's own message invites "re-record the row
in the same car", which is how the lane read it; the chair's rule is the narrower one, and a word in the census's
message, or in the start file, would stop the next lane reading it the same way.

(b) THE WORDS PIN (`e6cb6e4a92`, `PIN_WRITE=1`). Its diff is five lines, and nothing else (`@@ -2,12 +2,12 @@`; the pin
unmoved from that commit to the tip; the base `954738e697..5bbb074b5` does not touch it):

| line | old | new | ruled row (PLEDGES section 5, accepted by RULED-4 "with HC4 as 1.1 rules it") |
|---|---|---|---|
| L5 | No chair has been taken yet. The Hall opens with its covenant, and the first name will be written into it by invitation. | No chair has been taken yet. | HC4 |
| L7 | There are 30 chairs in this Hall, and there will never be more. Every one of them is given, never sold. A chair is held by one founder, permanently: the line that reads "Seat IX" beside a name is a sentence that will not change. | The Hall has 30 chairs. They are given by invitation and are not for sale. Each is held by one founder. | HC1 |
| L8 | A founder holds everything Cartographer runs, for as long as SettlementForge runs. No renewal, no tier to climb back up, nothing to keep paying for. | A founder has the paid Cartographer tier's features, with no renewal. | HC2 |
| L9 | Chairs are offered by invitation. They cannot be bought, traded, inherited, or transferred, and a founder is shown by the name they chose to be shown by, never by their account. | A founder is shown only by the display name they chose. | HC3 |
| L11 | Chairs are few and invitations are rare. A letter may not be answered with a chair. Every letter is read. | A letter may not be answered with a chair. | HC6 |

Each old and new is the ruled row's old and new to the character (the pin and the product print curly quotes and
apostrophes where PLEDGES writes straight ones). PROVEN BY EXECUTION that the pin's change is the words lane's and not
the Hall lane's: `hallWordsPin` on the base `5bbb074b5` with its own pin, RED at line 5; the base's product against the
TIP's pin, GREEN (1/1); on the tip, GREEN. The base's pin restored, sha256 equal. EVERY ROW OF THE PIN'S DIFF IS A RULED
ROW: (b) STANDS.

(c) Every other edited test: the table above; every re-cast or new arm red under my own plant.

# READING 1: NOTHING A CONTROL DOES CHANGED. PC STANDS (both pages)

States, from the lane's STATE (its (f): no answer, an empty answer, three held, the drawer; signed in, the letter):
`/founders` anon-none (e2e build), anon-empty and anon-held (configured build, `list_founder_chairs_public` answered
`[]` or the lane's three-chair fixture), anon-held-drawer (Seat IV pressed), member-none and member-letter (signed in by
the double; "Request a chair" pressed); `/first-hundred` anon and member. Each at 1440 and 390, base beside tip: 32
page-widths, 0 page errors. The double is signed in (the header's "Sign In" becomes "Account menu, Wanderer").

| state | controls base -> tip (1440 / 390) | difference | ruling |
|---|---|---|---|
| founders anon-none, anon-empty, member-none | 18 -> 18 / 17 -> 17 | none | |
| founders anon-held | 22 -> 21 / 21 -> 20 | gone: the disclosure "The roll, as a table" (`summary`, expanded=false, in main) | the chair's ruling on the Hall; veto row "The fold's words (CUT, `a38a16e6d`)" |
| founders anon-held-drawer | 24 -> 23 / 23 -> 22 | the same fold, gone | the same |
| founders member-letter | 21 -> 22 / 20 -> 21 | added: the shell's floating "Scroll to bottom" (1440) / "Scroll to top" (390), outside main | NOT THE PAGE'S: the tip's page is longer (1295 against 1021 px at 1440 at rest; 1750 against 1172 with the letter open), so pressing "Request a chair" leaves it scrolled (395 px; base 0) and the shell shows its button. At rest the sets are equal (member-none). The lane touched neither scroll button (reading 4) |
| first-hundred anon, member | 18 -> 18 / 17 -> 17 | none | |

In main, at the tip: the three rows "Seat I · Ada · Seated MMXXVI. Open this founder's plate.", "Seat IV · Brannoc ·
Developer · Seated MMXXVI. Open this founder's plate.", "Seat IX · held · Seated MMXXVI. Open this founder's plate."
(buttons; each the WHOLE ROW: the Button wraps the seat, the name, the role and the seated line); "Sign in to write a
letter" (link, `/signin?next=%2Ffounders`; a gold button's look, the same link); "Read the roll" (link,
`/first-hundred`); the drawer's "Close this founder's plate" and "Close"; signed in, "Request a chair", then two text
boxes "Why do you wish to be a founder?" and "What would holding a chair mean to you?" (no type, NO name, NO
autocomplete, before and after), "Send the letter", "Not now". The First Hundred: "Forge your first settlement"
(button, to `generate`) and "the Founders' Hall" (link, `/founders`). Every one equal base beside tip in role, name,
state and target. THE ROLL: the same three names in the same order at both trees and widths. No row, fold or link that
was a whole row became a label. THE DRAWER (the one fixed layer the Hall mounts, unchanged by the lane; the Hall takes
no wash): at both trees and widths it paints over the header and the footer at its four corners (1440: x 1020 to 1440;
390: the whole screen), focus inside it.

WHAT A CLICK CALLS, by the diff of the page's files: `onOpen(chair)` on a row; `onNavigate('first-hundred')` and
`viewToPath('first-hundred')` on "Read the roll"; `SIGN_IN_HREF` (`/signin?next=` + `/founders`); `setWriting(true)`,
`handleSubmit`, `setWriting(false)`; `onSubmit={submitLetter}`, `onLoadStanding`, `onClose` of the drawer; the First
Hundred's `onNavigate('founders')` and `onNavigate('generate')`: the same lines at base and tip (styles moved to
classes). The fold (`details`, `summary`, `table`) is the only control element gone.

# READING 4: THE LANE STAYED IN ITS LANE. PC STANDS

The lane's first parent from its cut point `954738e697` to `84055aa23`: 22 commits, 21 non-merge, and one merge of the
join (`39511495da`, parents `db7d8797a8` and the join `25593112d2`). The non-merge commits change, outside the lane's own
STATE folder: the pages' own files (`src/components/founders/FirstHundredPage.jsx`, `FoundersHallPage.jsx`,
`ChairPlate.jsx`, `HallCovenant.jsx`, `RequestChairLetter.jsx`; `src/styles/foundersHall.css`, new); the shared lists
(`src/config/pageBackgrounds.js`; `src/styles/wash/wash-first-hundred.css`, generated; two manifest rows); the six tests
of reading 2. Who else renders them: no file under `src` imports any of the four founders parts or the Hall's sheet
(`TermsPage.jsx`, `ChairDrawer.jsx` and `src/design/tokens.js` name them in comments only; the pages are rendered by
`src/AppViews.jsx` alone). The merges' combined diffs: the lane's merge touches the manifest, `pageBackgrounds.js` and
`siteGrammarSheet.test.js`, the join's merge `99ea369536` the last two; neither drops a parent's line but the two
`WASH_NAMES` lines, replaced by their union. No engine file, no dossier file, no entitlement or selling pin (no file of
`src/config/tier*` or its tests), no file a doors' table names (no door table or `doorSites.walker` names a founders
file), no stored shape, neither floating scroll button, no sign-in field (the letter's two text boxes gain no name and no
autocomplete). No fixed layer of its own: no `position: fixed` in the lane's files (the drawer's is the unchanged
`ChairDrawer.jsx`). The census rows it moved are reading 2's finding, not a file outside its lane.

# READING 3: THE WORDS. PC STANDS (both pages)

The printed text of `main`, base beside tip, at both widths, in all eight states (`tools/wordsCompare.mjs`):

| state | main words base -> tip | lines |
|---|---|---|
| founders anon-none / anon-empty / member-none / member-letter | 110 / 119 / 107 / 157, equal | the same lines in the same order; every character equal |
| founders anon-held / anon-held-drawer | 137 -> 132 / 159 -> 154 | gone: "The roll, as a table" (5 words); nothing added |
| first-hundred anon / member | 124 -> 124 | the same lines in the same order; every character equal |

The shell's words are equal in every state. THE ONE CHANGED LINE has its row: the veto row "The fold's words (CUT,
`a38a16e6d`)", old "the fold 'The roll, as a table'; its caption ...; heads ...; the cell word 'Held'; the empty-value
dash", new "none" (the caption, heads and cells print only when the fold is opened, and go with it). The row's old is
what the base prints; its new is what the tip prints. The Hall's covenant words (HC1 to HC6) are the base's already
(reading 2 (b)): the lane changed no other word. The kicker's element changed (`p` to `div`, the chair's ruling on the
lane's finding 3): one empty line in a reader's text, no character.

# READING 5: THE PROOFS ARE TRUE

| proof | mine (base `5bbb074b5` beside tip `99ea369536`) | the lane's claim | |
|---|---|---|---|
| proof tool, the fixed set (create, compendium-entry, public-frame, pricing, terms) | 10 page-widths: 0 pixels changed, text equal, words equal | the same (on its own base `a3dc68a866` beside `1fdeda692`) | RE-TAKEN, EQUAL |
| proof tool, founders@1440 | 1,451,424 px (77.653%), height 1021 -> 1298, "-1 +0 lines" (one empty line), words 111 -> 111, shell 13 -> 13 | 1,451,424 px (77.653%), 1021 -> 1298, -1 +0, 111 -> 111 | RE-TAKEN, EQUAL |
| proof tool, founders@390 | 524,285 px (89.205%), height 1125 -> 1507, "-1 +0 lines", 111 -> 111, shell 18 -> 18 | 524,285 px (89.205%), 1125 -> 1507, -1 +0, 111 -> 111 | RE-TAKEN, EQUAL |
| proof tool, first-hundred@1440 / @390 | 1,641,078 px (96.172%), 1021 -> 1185 / 489,933 px (91.763%), 1133 -> 1369; text EQUAL, words 124 -> 124 | moved, text EQUAL, 124 -> 124 | RE-TAKEN, EQUAL |
| text off the paper, `/first-hundred` (`site-ground/tools/offPaper.mjs --root .sg`, tip e2e) | 0 at 1440 (23 boxes, 2 screens), 0 at 390 (26 boxes, 3 screens); plant `.sg .sg-notice{transform:translateX(-560px)}` at 1440: 6,384 px in 2 boxes | 0 (23), 0 (26); plant 6,384 px | RE-TAKEN, EQUAL |
| text off the paper, `/founders` (the lane's `offPaperSheet.mjs`, its sheet the paper; tip e2e) | 0 at 1440 (21 boxes, 2 screens), 0 at 390 (26 boxes, 3 screens); plant `.sg.sg-hall .sg-head{transform:translateX(-400px)}` at 1440: 30,623 px in 5 boxes | 0 (21), 0 (26); plant 30,623 px, 5 boxes | RE-TAKEN, EQUAL |
| `tests/design/contrast.test.js` by name, tip | 78/78 green | 78/78 (its gates on the merge) | RE-TAKEN, EQUAL |
| the generator's check of the outlines, tip | OK, 6 outlines, exit 0 | OK (5, before the Guide joined) | RE-TAKEN, EQUAL |

KNOWN, NOT FINDINGS (the chair's line): printed with background graphics on, the Hall prints its painting round the
sheet (named for the owner); the wash's fixed layer under the footer (the ground's, not joined): neither page mounts a
fixed layer of its own (the drawer is the Hall's unchanged one, and paints over header and footer, reading 1).

THE SCROLL PROOF, READ AGAINST T-50'S RULE (and the chair's added sentence for a run too short to read a share, the
ruling on the lane's finding 1).
- `/founders`: TAKEN AS READ by the earlier reader (its STATE, `lane/page-check-reading-2026-12-08`): the reference
  chosen as the rule says (the base Hall is 1.1 and 1.3 screens: /terms and /pricing of the seat's tree); (i), (ii) and
  (iii) pass as written. Nothing of mine contradicts it: not re-taken.
- `/first-hundred`: the lane's figures (READ: its part 1 table, 20:35 to 21:00 UTC, before T-48 and T-50) are whole-run
  dropped counts only, tip against its own base (1440: base 1, 1, 0 of 18; tip 1, 0, 2; 390: base 0, 0, 0 of 33; tip
  0, 0, 0), read by the rule then in force ("twice today's worst"). THE REFERENCE WAS NOT CHOSEN AS T-50 SAYS (the base
  is 1.1 and 1.3 screens, so /terms and /pricing), and the figures carry no raster a frame, no frames a run at the tip
  and no split of a pass: (i) cannot be read at either width, (ii) and (iii) not at 1440 (worst run 2, middle run 1).
  They do not pass the rule as written: RE-TAKEN below.

THE FIRST HUNDRED'S SCROLL, RE-TAKEN: one sitting, 01:09 to 01:12 UTC, the four rows turn about, three runs each, at
1440 then 390 (`node tools/scrollSplit.mjs --bases <base e2e>,<tip e2e>,<tip e2e>,<tip e2e> --routes
/first-hundred,/first-hundred,/terms,/pricing --labels fh-base,fh-tip,terms-tip,pricing-tip --width <w> --runs 3`;
scrollCost.mjs's counting unchanged; the builds served by `vite preview` from each tree). Dropped a run; dropped in
the first four frames of each pass (a run's 12); the rest; raster ms a frame:

| row | frames a run | dropped | start | rest | raster ms a frame |
|---|---|---|---|---|---|
| 1440 first-hundred, base | 18 | 1, 1, 2 | 1, 1, 2 | 0/6 each | 12.83, 13.72, 16.51 |
| 1440 first-hundred, tip | 33 | 1, 1, 0 | 1, 1, 0 | 0/21 each | 20.23, 16.57, 18.11 |
| 1440 /terms, tip | 324 | 2, 3, 3 | 1, 2, 1 | 1, 1, 2 of 312 | 18.71, 18.18, 18.82 |
| 1440 /pricing, tip | 270 | 8, 4, 6 | 3, 2, 2 | 5, 2, 4 of 258 | 17.90, 18.58, 20.12 |
| 390 first-hundred, base | 33 | 0, 0, 0 | 0, 0, 0 | 0/21 each | 4.33, 4.32, 5.34 |
| 390 first-hundred, tip | 57 | 0, 0, 0 | 0, 0, 0 | 0/45 each | 0.30, 0.30, 0.31 |
| 390 /terms, tip | 465 | 2, 2, 2 | 2, 2, 2 | 0/453 each | 1.60, 1.73, 1.66 |
| 390 /pricing, tip | 507 | 3, 3, 1 | 1, 1, 1 | 2, 2, 0 of 495 | 6.25, 5.77, 5.75 |

THE READINGS (the reference /terms and /pricing of the tip, the worse of the two). 1440: (i) the page's worst raster a
frame 20.23 against /pricing's worst 20.12 (+0.5%; against /terms' 18.82, +7.5%): PASSES; (ii) the rest 0 of 21 on
every run, and its worst run dropped one frame: PASSES; (iii) the start, middle run 1 a run against /pricing's 2 and
/terms' 1: PASSES. 390: (i) 0.31 against 6.25: PASSES; (ii) 0 of 45: PASSES; (iii) 0 against 1 and 2: PASSES. THE
FIRST HUNDRED PASSES T-50 AS WRITTEN at both widths; the lane's verdict holds, now on the rule's readings. No ten-run
sitting was owed. (The sentence the chair added at 22:17 for a run too short to read a share is replaced by T-50; under
it the tip's 1440 middle run of 1 would have been a finding. I read T-50 as the rule, as T-50 itself says.)

THE REDS NOT THE LANE'S (its (e): "RED ALIKE ON BOTH, THE JOIN'S"). Two run by name on the base `5bbb074b5`:
`phoneChromeFloor.census` 1 failed of 9, 20 drift rows, none `/founders` or `/first-hundred` (the lane said 17 rows on
`25593112d`; the Guide's 3 joined between); `sovereigntyLightingContract.walker` 1 failed of 34, the file count 4180
against its pin 3996 (the lane: 4179 on the join, 4181 on its merge, its own +2 the two new test files, for the owner at
the final tree, not re-recorded). THE LIST IS TRUE.

# THE WORD OF THE WHOLE READ: PC AMEND (H-1)

THE HALL'S TWO PAGES. Readings 1, 3, 4 and 5 STAND for both; reading 2 AMENDS for both by ONE finding, H-1: the lane
re-recorded the phone census's rows for its two pages (`/founders` floored 8 to 5; `/first-hundred` files 6 to 4,
floored 4 to 0) with no ruling that allows a seat to re-pin an exact pin or lower a floor; had it not, the census would
carry those three rows red for the owner (23 rows, not 20). THE CURE, AS A GUARANTEE: those two rows hold the base's
figures until the owner signs the three moves, or his signing of them is recorded. The words pin's re-record (the
chair's ruling) is exactly the five ruled rows and nothing else; every re-cast or new arm reds under its plant.

ON THE CHAIR'S RULINGS MET. (1) The census rule is sound, but the census's own message ("re-record the row in the same
car") says the opposite to a builder, and the start file's COUNTS calls a "ceiling" what this census holds exact; a word
in either would close the gap the lane fell into. (2) T-50 rightly replaces the 22:17 sentence: under that sentence the
First Hundred's tip at 1440 (one dropped frame in its middle run, at a pass's start) would have been a finding that
T-50's reading (iii) shows is no worse than /terms. (3) The ruling on the lane's finding 3 (the kicker's empty line)
is right: every character equal.

COUNTS: 2 trees built once (base, tip); 23 plants (23 red, 23 restored, sha256 equal) and 2 swaps restored (the census's
two rows; the words pin on the base); 14 test-file runs by name besides the plants (the four guarded files, the words
pin 3, the census 5 on two trees, the sovereignty walker, contrast); 40 census page-widths (32 + 8 with scroll
measures); 28 proof page-widths taken and 14 compared; 4 off-paper takes and 2 plants; 24 scroll runs; 1 generator
check. NOT READ: nothing of the seating prompt. A leak or a plant a walker does not see: none found, none sent.

RESUME: nothing is left. To re-run any reading, the commands are in METHOD and in each table; the worktrees are
`git worktree add --detach /home/user/wt/hb 5bbb074b5` and `/home/user/wt/ht 99ea369536` with `node_modules` linked.
