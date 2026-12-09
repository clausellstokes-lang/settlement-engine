# PAGE CHECK GALLERY: STATE

Seat: PAGE CHECK GALLERY, a reader seat of the seventeenth chair, started 2026-12-08 23:41 UTC. It reads ONE rebuilt
page lane, `lane/site-page-gallery-2026-12-08` (the Gallery's list, wave 7, closed `SITE-PAGE GALLERY 4 BUILT`),
by execution, in five readings. It changes no source and no test; it pushes only this folder.

- BASE c9d474ebd5 (the join the lane holds; its merge 227bb84314). TIP cec81e11fd (`git rev-parse HEAD` on this
  branch's start). The lane's change is the difference of those two trees: 22 files outside the lane's own docs.
- Trees, each built ONCE outside the checkout by the proof tool (`rebuild-guard/tools/proofPages.mjs build`):
  base and tip worktrees, `node_modules` linked (package files equal in both); both builds exit 0, no tracked file
  changed by a build. Plants in two further worktrees (tip and base), restored byte for byte (sha256 equal).

## THE WORDS

| Reading | Word |
|---|---|
| 1. Nothing a control does changed | PC AMEND (one spoken name no ruling names) |
| 2. No guarantee was weakened | PC AMEND (two arms; one register the lane's edit turned red) |
| 3. The words | PC STANDS |
| 4. The lane stayed in its lane | PC STANDS |
| 5. The proofs are true | PC STANDS |

THE WHOLE READ: PC AMEND. The lane's list of reds not its own is NOT TRUE for one of its five.

## READING 2: NO GUARANTEE WAS WEAKENED (PC AMEND)

THE EDITED FILES, found by `git diff c9d474ebd5 cec81e11fd` over `tests/`, `e2e/`, `scripts/` and every stored list
they read: 14 (12 under `tests/`, 2 under `scripts/`; none under `e2e/`; no golden, baseline, words table or register
file re-recorded). The lane's reader table has 14 rows: the same 14 files. No edited test lacks a row.

| File | Before, as the test reads | After, as the test reads | At least as strong? | Plant (this seat's), result |
|---|---|---|---|---|
| `galleryListGuards.test.jsx` (new, 5 arms) | (none) | 1 ceiling 0/0 on values shown at once; 2 the list in the grammar, anchors present; 3 six choices ask the recorded rpcs; 4 only the list on the wash; 5 an unlabelled value cased, a labelled one bare | new | P1 folds open on load: RED; P2 an inline corner on the facts line: RED; P3 the sort ignored: RED; P4 a hub put on the wash: RED; P5 every value wrapped: RED |
| `galleryListGuards.base.json` (new record) | (none) | the six choices' rpcs, written at the lane's 2cba2da58 | new; recorded once, at the base | the lane's own guard file of 2cba2da58, run on THIS base c9d474ebd5: ceiling 2 passed (40, 0), composition 2 FAILED (red first), behaviour 6 passed (the record is this base's behaviour); the record is byte equal at 2cba2da58 and at the tip |
| `siteGrammarSheet.test.js` (new arm) | (none) | `galleryPage.css`: every rule under `.sg`, no breach | new | P6 a corner in one rule: RED |
| `aboutSplit.test.jsx` | GalleryPage imports and renders the shared PageHeader | the source holds one `className="sg-head"` and no `<PageHeader` | as strong as before; WEAKER than the chair's head ruling for grammar pages (see FINDING 2.2) | P7 a second `sg-head`: RED; a second rendered head (P17): GREEN |
| `galleryFilterParity.test.jsx` | the Settlements panel is the shared bordered shell, a "Filters" heading, no glyph | an aside with no style of its own, folds, no glyph, a complementary named "Filters" | re-keyed by the accepted sample (sample 5, RULED-1); the parity with Maps and Campaigns is given up for Settlements by that ruling | P8 a border on the aside: RED |
| `galleryListErrorSurface.test.jsx` | clicking the "Town" chip is a new query whose failure shows | clicking the "Town" tick box (`hidden: true`) is the same | yes for its guarantee (the error surface); the `hidden: true` matcher reads a box in a closed fold, so this file says nothing of reachability (reading 1 holds that) | P9 the tick box calling nothing: RED |
| `galleryPage.test.jsx` | the text "Filters" is printed | a complementary named "Filters" | re-keyed by the ruling "Filters" as the column's spoken name only | P10 the column named "Filter": RED |
| `galleryFilterNames.census.test.jsx` | each group's chip names equal Create's | each group's tick box names (closed folds included) equal Create's | yes | P11 a labelled group printing its keys: RED (2 failed) |
| `galleryFocusOrder.test.jsx` | source order: layout, topbar, sidebar; runtime: search first | source order: find row, find fields, sidebar (list); runtime arm unchanged | yes | P12 the phone fold written before the search: RED; P13 the desk column moved before the find row: RED (both arms) |
| `gallerySidebarRestore.test.jsx` | desk: a selected chip says pressed; phone: no facet in the page until the "Filters" trigger, then the facets | desk: a checked box in a fold open on load; phone: the "Filters" fold closed on load, then a click and `getByText('Size')` | desk yes; phone NO (see FINDING 2.1) | P14 the fold shut on a selection: RED; P15 the phone fold open on load: RED; an unopenable phone fold (P16): GREEN |
| `economyReadModelCoverage.walker.test.js` | GallerySidebar exempted | exemption removed | stronger (an exemption list only shrank) | not planted (a removal) |
| `lucideTotality.test.js` | GalleryPage a frozen direct importer | removed | stronger (a frozen list only shrank) | not planted (a removal) |
| `scripts/mutation-sweep.sh` | the plant swapped topbar and sidebar; caught by the runtime arm | the plant swaps the find fields and the phone fold; caught by the source arm | as strong: this seat's P13 shows the runtime arm still bites at the tip | (P12 is the sweep's own plant) |
| `scripts/mutation-coverage-manifest.json` | (none) | a rationale entry for the new guard file | neutral | none |

PLANTS RUN: 17, one at a time, each restored byte for byte (sha256 equal, every one). 15 RED as expected; 2 GREEN
on the fault their arm guards. The two forms went to the chair BY MESSAGE ONLY (the start file's rule 13); this
file says which arms.

THE BASELINE before the plants: the nine edited test files at the tip, by name: 122 passed, 2 skipped, exit 0.

FINDING 2.1 (an arm green on the fault it guards): `tests/ui/gallerySidebarRestore.test.jsx`, the phone arm. Before,
it held two promises: no facet in the page until "Filters" is opened, and opening it shows the facets. After, the
facets are in the page inside the closed fold from the start, so the closing `getByText('Size')` holds whether or not
the fold opens: a phone fold that a visitor cannot open stays GREEN. CURE, as a guarantee: the phone arm goes red
when opening the "Filters" fold does not show the facets (the fold is open, or a value is visible, only after the
click).

FINDING 2.2 (a register the lane's edit moved, and an arm weaker than the chair's ruling): the lane's new arm in
`tests/components/aboutSplit.test.jsx` (line 317, `expect(src).not.toMatch(/<PageHeader\b/)`) is an un-anchored
negative assertion; `tests/lint/negativeAssertionAnchor.walker.test.js` is GREEN on the base c9d474ebd5 and RED on
the tip, naming that line against its frozen ceiling 0. The lane lists that red as not its own (see THE LANE'S REDS
below): it is the lane's. And the arm is a source count, where the chair's ruling for every page composed in the
grammar (written in the same file, the What this Is arm) is held by render: `.sg-head` holds exactly one h1 and the
page renders no other h1. A second head rendered on the list stays GREEN (P17). CURE, as a guarantee: the Gallery's
head arm holds the chair's head ruling by render (one h1, inside `.sg-head`, no other h1 on the page, no shared page
header imported or rendered), with its negative anchored as the walker requires, so the walker is green at the tip
as at the base.

## READING 4: THE LANE STAYED IN ITS LANE (PC STANDS)

The lane's own commits, `git log --first-parent --no-merges ea155aa2a..cec81e11fd` (the lane started at the join
ea155aa2a; its two merges, f35808606 and 227bb8431, take a join sha as their second parent, 741fe2e3c0 and
c9d474ebd5): together they change exactly the 22 files of the base-to-tip diff, plus the lane's docs folder.

- The page's own files: `GalleryPage.jsx`, `gallery/GalleryList.jsx`, `gallery/GalleryListCard.jsx` (new),
  `gallery/GallerySidebar.jsx`, `gallery/GalleryTopbar.jsx`, `styles/galleryPage.css` (new), `styles/wash/wash-gallery.css`
  (generated). The shared list: `config/pageBackgrounds.js` (the gallery's scoped entry, `WASH_NAMES`). Tests and the
  two sweep lists: reading 2.
- No engine file; no file of the dossier; no entitlement or selling file; neither floating scroll button; no sign-in
  field; no stored shape (no migration, no store file).
- Closed doors: `GalleryPage.jsx` is named by the doors' tables (`doorSites.walker`, `doorMounts.walker`); the lane
  ran them and `underDevelopmentDoors` by name before and after (its 31 pins). The change there sets a closed tab's
  door panel in a `.sg-notice`, the panel itself unchanged. `GalleryTopbar.jsx` is rendered by the two closed tabs
  (Maps, Campaigns) and by no open page at the tip: the change ADDS exports (`GalleryFindFields`, `GalleryCountLine`,
  `countWords`, `searchOffWords`) and routes the old component's two printed strings through the new helpers with the
  same text; STATE (SITE-PAGE GALLERY 2) explains it ("its own render unchanged, so Maps and Campaigns are as they
  were"), and the proof tool's Maps and Campaigns states are read in reading 5.

## THE LANE'S REDS THAT ARE NOT ITS OWN: THE LIST IS NOT TRUE

The lane lists five reds, the same before and after: `phoneChromeFloor.census` (1), `negativeAssertionAnchor.walker`
(1), `observedShapeReaders.walker` (2), `safetyReaderBytes` (1). Its "before" was its own commit d39d88149, AFTER its
test edits, not the join. Two run here, on the base c9d474ebd5 and on the tip, by name:
- `tests/ui/safetyReaderBytes.test.jsx`: red on both, the same test, the same 3,235 lines (equal digest). NOT the
  lane's: TRUE.
- `tests/lint/negativeAssertionAnchor.walker.test.js`: GREEN on the base (its arms pass), RED on the tip, naming the
  lane's line (FINDING 2.2). The lane's: the list is NOT TRUE for this one.

## READING 1: NOTHING A CONTROL DOES CHANGED (PC AMEND)

THE BROWSER CENSUS (`tools/census.mjs`, compared by `tools/compareCensus.py`): each tree's configured build, the
lane's fixed backend (six listings; nothing leaves the machine), signed out, at 1440 x 900 and 390 x 844, in the
states with towns, empty, a filter applied (Town), Maps, Campaigns, and with every fold opened. For each: the
browser's ARIA snapshot of the page (role, accessible name, state) and a sweep of every control (tag, type, name,
autocomplete, href). Then 57 clicks a width on each tree. SIGNED IN, BY A DOUBLE (a store user in jsdom on the real
components, `tools/pageCheckProbe.test.jsx`, never an account): the vote and the "Yours" values.

| What | Base beside tip | Word |
|---|---|---|
| Every filter value a visitor could choose | 40 at each width on both (34 chips and 6 tick boxes; 40 tick boxes once the folds open), the same names in the same order | reachable |
| A click on each of the 40, at each width | the same server question (rpc and every argument), the value on after (pressed / checked), the same six cards, the same address: 80 of 80 equal | equal |
| The 10 sorts, the search ("moss") | each the same question, cards and address, both widths | equal |
| Clear (desk), with Town applied | the same call (the filters emptied); visible "Clear" to "Clear all" (G6) | equal call; see FINDING 1.1 |
| The vote, signed out (browser and jsdom) | no rpc, the notice "Sign in to vote on public settlements.", the name "Upvote (N votes)", not pressed, a 44 px target | equal |
| The vote, signed in by a double (jsdom) | `toggle_gallery_vote` with the card's id; after: "Remove upvote (4 votes)", pressed | equal |
| "My settlements only", "My unlisted only" (double) | a tick box each; `list_my_gallery_dossiers`, `list_my_unlisted_dossiers` | equal |
| The picture's "Open Dunham" and the name's "Dunham" | both open `/gallery/dunham`, both widths | equal |
| Share; the head's action; the tabs | "Share" copies the card's address; the action opens Create; Maps and Campaigns show their doors, no rpc | equal |
| Fields and links | no field gains a name or an autocomplete; the search field is the same; no link changes | equal |
| The report control and the party link | the list shows neither on base or tip; no line of the diff touches them; the frame, the party link and the report dialog are equal to the pixel (reading 5) | equal |

DIFFERENCES, each with the ruling that names it: the values are tick boxes in folds where they were chips (map row
9, accepted with the chair's part-0 rulings; G6; the ceiling); the phone's "Filters" button opening a sheet (with
its "Close") is one "Filters" fold (map row 9; its figure, veto row 6); the desk's printed heading "Filters" is the
column's spoken name (veto row 6); the vote's pressed look is weight and an underline (Q3); the card's name button
sits inside its h3 where it held it (role and name the same); a `search` landmark and a list of cards are added (no
control). The shell's "↓" leaves the empty desk page with the page's height (the shell's own rule, unchanged).

FINDING 1.1 (a spoken name no ruling names): with a filter applied, the desk's clear control spoke "Clear" on the
base and speaks "Clear all 1 active filters" on the tip (the phone sheet's existing label, now at both widths). G6
names the visible "Clear all", not this spoken name. CURE, as a guarantee: the desk's clear control speaks today's
name, or the owner's veto rows show the new spoken name old beside new.

## READING 3: THE WORDS (PC STANDS)

My own text diff of the rendered pages (the proof tool's text of each page-width, base beside tip, 8 page-widths
differ): every differing printed word is a veto row: "FROM THE COMMUNITY" cut (row 1, the class sets the case); the
"N votes" badges cut (row 2); the dates cut (row 3); "Town / 141 pop. / River" to "Town, River, 141 pop." (row 4,
CHOICE (1)); the 40 values folded and the desk's "Filters" heading gone (rows 5 and 6, the ceiling); the tags as one
line, "Elder Council, High Magic, Camel Herds" (row 7). "6 public settlements" and the phone's "Filters" moved, the
same words. Words the fixture does not show, from the real cards in jsdom with tags, reactions and the three marks:
the same words in the ruled forms ("Town, River Valley, 141 pop."; "Curated, Unlisted, Living world 72"; "Worth
exploring 3, Well made 1"; the tags joined by commas). The literals of the page's files differ only by those rows,
"Filters: " (row 5) and words moved between files. Each row's old and new wording is what the page prints.

## READING 5: THE PROOFS ARE TRUE (PC STANDS)

| Proof | This seat's figure | The lane's | Word |
|---|---|---|---|
| The proof tool, base beside tip, every page | 150 page-widths, 142 equal to the pixel and the character (the fixed set, the hubs, the public frame, the party link, the report dialog, every other page); 8 differ: gallery 2,707,044 px 95.474% and 1,187,586 px 96.516%; empty 2,043,609 89.425% and 433,529 87.049%; Maps 83.000% and 63.708%; Campaigns 82.994% and 63.686% | the same | RE-TAKEN, EQUAL |
| Text off the paper (tip, configured build, the lane's backend) | 1440: 0 of 133 boxes, 3 screens, 1,026,734 px; 390: 0 of 124, 6 screens, 955,606 px; plants 9,065 px 14 boxes and 3,626 px 1 box | the same | RE-TAKEN, EQUAL |
| `tests/design/contrast.test.js` | 78 passed, exit 0, on base and tip | green | RE-TAKEN, EQUAL |
| The print | under print media the only difference is the base's painting element (`.parchment-bg.page-painted`), gone at the tip; the tip adds nothing painted at either width | no painting prints | READ, AND PROBED (`tools/printProbe.mjs`) |
| The scroll | not re-taken | see below | READ ONLY |

THE SCROLL, read against the chair's rule (T-50, 22:42 UTC). At 1440 the base list is 1,587 px on a 900 px screen,
1.76 screens, so THE RULE'S REFERENCE IS /terms AND /pricing, THE WORSE OF THE TWO; the lane also read its base,
a surplus that changes no verdict. Against the rule's reference: (i) the tip's worst raster 16.098 ms a frame,
against the worse reference 17.221 (limit 21.526): passes; (ii) the tip's worst run drops 1 of 99, no more than one
frame, which passes whatever the reference read; (iii) the middle run, 2 of 12 against 2 of 12: passes. At 390 the
base is 3,155 px on 844, 3.74 screens, so the base is the reference, as the lane read: (i) 0.794 against 6.101
(limit 7.626); (ii) 1 of 216; (iii) 0 of 12 against 1 of 12: passes. One sitting, turn about, three runs each, as
the rule says. The lane's copy of the tool only labels each frame by pass and place; its count of dropped frames
(over 25 ms) is the ground tool's. AS THE RULE SAYS: the reference at 1440 was chosen as the rule says.

## METHOD AND COUNTS

- Runs, each to its own log with its exit code, one heavy run at a time: two proof builds; the proof tool's take on
  base and tip and its compare; two census runs and one re-run of the open clicks; two print probes; four off-paper
  runs; the probe at base and tip (twice: the reaction keys corrected); 17 plants; the lane's guard file of 2cba2da58
  on this base; two of the lane's foreign reds on base and tip; `contrast.test.js` on base and tip.
- Tools committed under `tools/`: `plants.py` (15 of the 17 plants; two by message only), `census.mjs`,
  `compareCensus.py`, `pageCheckProbe.test.jsx`, `printProbe.mjs`, `serveDist.mjs`. The proof tool, the off-paper
  tool and the lane's backend are the record's own.
- No source and no test of the product changed; every plant restored byte for byte; the plant worktrees clean.

## RESUME

Nothing is left of the five readings. To re-run a reading: `node docs/chair/2026-12-08/seventeenth/rebuild-guard/tools/proofPages.mjs build --tree <tree> --work <dir>` for each sha, then `tools/census.mjs --dist <dir>/configured --tree <tree> --out <json>` and `python3 -I tools/compareCensus.py base.json tip.json`; `python3 -I tools/plants.py --tree <tip worktree> --out <dir>`.
