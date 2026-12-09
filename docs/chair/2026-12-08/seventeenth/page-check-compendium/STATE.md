# PAGE CHECK COMPENDIUM: STATE

The reader seat PAGE CHECK COMPENDIUM of the seventeenth chair (the chair: session_019yED1SKqbHW8cJMgVvEVp3). Branch
`lane/page-check-compendium-2026-12-09`, created at `e91b7e43ee25777d1ffae33b2326d24d68d94812` (`git rev-parse HEAD`
at the start). Started 2026-12-09 03:39 UTC (`date -u`).

THE LANE READ: `lane/site-page-compendium-2026-12-08`, closed `SITE-PAGE COMPENDIUM FOUR PAGES BUILT b5e5e962e`.
TIP `e91b7e43ee` (the lane's STATE commit on `b5e5e962e`). BASE the join `cdd43784ba`, merged by the lane at
`e4aaf5b51`. The lane's change is the difference of those two trees: 25 files, 8 of the product
(`CompendiumPanel.jsx`, four files under `src/components/compendium/`, `pageBackgrounds.js`,
`styles/compendiumPage.css`, `styles/wash/wash-compendium.css`), 11 of tests, 6 of its own record.

## THE WORD OF EACH READING (filled as each reading closes)

| Reading | Word |
|---|---|
| 2. No guarantee weakened | `PC AMEND` (R2-1 the phone census row re-recorded; R2-2 two stylesheet-reading arms green on an override; R2-3 the reader's table not whole; R2-4 the desk's tile columns unheld) |
| 1. Nothing a control does changed | `PC AMEND` (R1-1 the Institutions search shows rows that print no word; R1-2 the tiles renamed at the desk; R1-3 50 folds say "MillCore"; R1-4 a hash change leaves the fold shut; R1-5 five framed sections land under the header; R1-6 the fields' ring, R1-7 the scroll arrow on two pages, to name) |
| 4. The lane stayed in its lane | `PC STANDS` |
| 3. The words | `PC AMEND` (R3-1 the front page's kickers, no row) |
| 5. The proofs are true | `PC STANDS` (the fixed set equal to the pixel; contrast 78 of 78; text off the paper re-taken; the scroll read: the reference as the rule says) |

## METHOD

Worktrees OUTSIDE the checkout: `../chair` (the chair's record, read-only), `../base` (`cdd43784ba`), `../tip`
(`e91b7e43ee`), `../plant` (`e91b7e43ee`, the only tree a plant touches). `node_modules` from one `npm ci`
(the lockfiles of base and tip are equal), hard-linked into each. Builds: `rebuild-guard/tools/proofPages.mjs build`
of `../base` and of `../tip`, each once, into the reader's scratch (base 2026-12-09 03:40 UTC, tip 03:42 UTC, both
exit 0, neither changed its tree). Every test run by name through `sh scripts/gate-tail.sh`, its output to a file.

TOOLS (committed under `tools/`): `plant.mjs` (one plant: a literal replaced once in a file of the plant worktree,
the named test files run, the file restored from the bytes read before and its sha256 compared);
`runPlants.mjs` (a list of plants, one at a time; the list itself stays in the reader's scratch, rule 13);
`controls.mjs` (reading 1's census of what acts, base beside tip, in Chromium at 1440 and 390).

## READING 2, NO GUARANTEE WAS WEAKENED: `PC AMEND`

FOUND BY `git diff cdd43784ba e91b7e43ee` over `tests/`, `e2e/`, `scripts/` and the stored lists they read, not
from the lane's table. `e2e/` and `scripts/`: no file changed. Tests: 9 files (7 edited, 2 new), one new stored pin
(`tests/ui/compendiumEntryCensus.base.json`), one shared list read by tests (`src/config/pageBackgrounds.js`).
THE OLD VERSIONS AT THE BASE (`../base`, 7 files by name): 65 of 65 green. THE LANE'S SET AT THE TIP (9 files by
name): 84 passed, 2 skipped, exit 0.

THE PLANTS (CONFIRMED by execution, 2026-12-09 03:44 to 03:51 UTC, `tools/runPlants.mjs` in `../plant`, each file
restored from its own bytes and its sha256 read equal after every plant; `git status` of `../plant` clean at the end):
35 plant runs: 33 plants each against the edited or new arm alone, then 2 of them again against the lane's whole set
(11 files by name). 30 RED as they should be. 3 green on their own arm: A04 is red on another arm of the lane's that
holds the same fault (G10, the same plant); A03 and P02 STAYED GREEN on all 11 files (their form goes to the chair by
message only, rule 13).

| Test file | Guarantee before (read from the test at the base) | Guarantee after (read at the tip) | At least as strong? | Plants | Row in THE READER'S TABLE |
|---|---|---|---|---|---|
| `tests/ui/compendiumGrammar.test.jsx` (NEW, 18 arms) | none | the four pages' root, head, field, tiles, frame, path line, index, roll, counts (at rest and under a search, displayed counts equal displayed rows), the size on the row, the entry's field lists, its 2,142 characters by sha256, no inline size, stripe, corner, shadow, fill or colour, the entry's own rules in the sheet | new | 18 of 18 red, one for each arm (G01 to G18: the kicker's class, the field's label, the group head's tag, an inline size on a tile name, the path link's address, the custom page put in the grammar, the reading sheet off, a heading's id, a row's entry mark, an inline size on a description, one count off by one, the counts left whole under a search, the roll's head dropped, the entry's current mark dropped, a long label's class dropped, one character of the tiers, an inline colour, the 390 rule's width) | not owed (new) |
| `tests/ui/compendiumEntryCensus.test.jsx` + `.base.json` (NEW, 2 arms) | none | 556 entries reachable by id, name and section; every element id of the hub and of each section page kept | new | 2 of 2 red (E01 the rows' anchors changed: "274 to be 556"; E02 the Tiers note's id dropped) | not owed (new) |
| `tests/ui/compendiumInstitutionsPage.test.jsx` H7, the Mill's size | the fold's field line reads exactly "Size: Village" | the row's fact: its seen text "Village", its whole (spoken) text "Size Village" | yes for the Mill's size; it now also pins the spoken form | 2 of 2 red (H01 the hidden label dropped; H02 "Size: " printed on the row) | YES |
| same file, a2, the description's size | `style.fontSize` of the description at least the fact line's (desktop only), read off the element | `compendiumPage.css` read as text: `.sg .cx-body p` at least `.sg .cx-facts dd` and `.sg .cx-fact`, at rest and under each `@media` that restates one, tokens resolved | NO, in one respect (below); stronger in another (every width) | A01 (the description's own rule made smaller) RED; A02 (a media query restating a fact larger) RED; A03 (a rule of the page's own sheet that sizes the description under the facts without touching the named rule) GREEN on this arm and on all 11 files (164 tests); A04 (an inline size on the description) green here, RED on `compendiumGrammar` "its body included" | YES |
| `tests/design/compendiumHubPhone.test.jsx` | the grid's inline `gridTemplateColumns` is two columns with the phone flag; 12 tiles | the lists carry `cx-tiles`; the FIRST `@media (max-width: 900px)` block of the sheet holds a `.sg .cx-tiles` rule of two columns; 12 tiles | NO, in one respect (below) | P01 (the rule's two made three) RED; P02 (a rule of the page's own sheet that lays the phone's tiles in three columns without touching the named rule) GREEN on this arm and on all 11 files | NO (old beside new in COMPENDIUM 2, "Pins (d)") |
| `tests/ui/compendiumPanel.smoke.test.jsx` | one grid of three columns (inline); a kicker on each tile; the first tile reads "The worldTiers & Routes6" | three tile lists of 8, 2, 2; each tile's group head ("The world" x8, "How it works" x2, none x2); "Tiers & Routes6" | the grouping yes; THE DESK'S COLUMN COUNT IS HELD BY NO ARM NOW (was three; the sheet lays four, unpinned) | M01 (a group head's word changed) RED | NO (COMPENDIUM 2, "Pins (d)") |
| `tests/design/compendiumTierWord.test.jsx` (P38) | the Institutions page's text matches `Size:\s*Thorpe` | a row's `summary .cx-fact[data-inst-fact="Size"]` reads "Size Thorpe" (the spoken text); the bare word still absent | yes (the value is still the label "Thorpe") | T01 (the raw token printed) RED | NO (COMPENDIUM 4) |
| `tests/components/washWrapper.test.jsx` | `/compendium` (the hub) has no wash class or attribute; main keeps its padding | the same, of `/compendium/custom` (the one Compendium page the ground's ruling leaves on today's ground) | yes (the hub's wash is the ruling's; the custom page's today ground is held) | W01 (the custom page put on the wash) RED (2 arms) | NO (COMPENDIUM 3) |
| `tests/design/siteGrammarSheet.test.js` (an arm added) | none for this sheet | `compendiumPage.css` breaks none of the grammar's laws | new | S01 (a shadow in the sheet) RED | not a re-cast |
| `tests/lint/rawColorLiteral.test.js` | BUDGET 1193, exact | BUDGET 1166, exact ("lower on a shrink; never raise") | yes (a ceiling that may only fall, lowered by the lane's own commits) | L01 (one raw colour added) RED: "1167 (committed 1166)" | FIGURES THAT MOVED |
| `tests/components/phoneChromeFloor.census.test.js` | `/compendium` floored 203 (exact) | `/compendium` floored 193 (exact), RE-RECORDED by the lane (203 -> 199 -> 193, commits `f7e01c419`, `0fdd271d0`) | a row moved without the owner's signing | (not planted: a re-record, not a re-cast) | NO; FIGURES THAT MOVED calls it "a ceiling that fell"; FOR THE OWNER'S SIGNING does not list it |

THE TWO ARMS IN THE CHAIR'S SPECIAL CARE:
(i) THE SIZE ON THE MILL'S CARD: A GUARANTEE RE-POINTED AND A PRINTED WORD MOVED, BOTH WITH ROWS, BUT NOT IN ONE ROW
AGAINST THE SITE TODAY. The arm now holds the row's seen text "Village" and its spoken text "Size Village" (planted
red both ways). The printed word left each row: at the base every card printed "Size: Village"; at the tip each class
roll prints one head "Size" (hidden from a screen reader) and each row prints the size alone. The owner's rows exist,
in two parts: COMPENDIUM 3's veto row ("Size: Thorpe" -> "SIZE  Thorpe", the colon gone) and COMPENDIUM 4's ("the
label Size on each of 282 entries, inside its fold" -> "the head Size over each of the 11 class rolls; the size on
the row, once; heard Size Thorpe"). COMPENDIUM 4's "before" is the lane's own intermediate page, not the site today;
the closing FOR THE OWNER says only "each institution's size on its row". Reading 3 says whether the page prints it.
(ii) THE DESCRIPTION'S SIZE ARM CAN STILL GO RED on the faults it reads (the named rule made smaller, a media query
restating a size): A01 and A02 red. IT STAYS GREEN on a rule of the page's own sheet that sizes the description under
its facts by any other selector (A03), and so does every arm of the lane. The old arm read the element itself (the
sizes were inline, and an inline size wins), so the same fault could not pass it. The same holds of the hub's phone
arm (P02). Reading 1 reads the sizes and columns the browser computes today, base beside tip.

FINDINGS OF READING 2 (each said as the guarantee that would cure it):
- R2-1 (T-53). THE PHONE CENSUS'S `/compendium` ROW HOLDS ITS BASE'S FIGURE UNTIL THE OWNER SIGNS ITS MOVE: at the
  tip it reads floored 193, re-recorded by the lane from the base's 203. Cure: the row stands at 203 and the move
  203 -> 193 is listed under FOR THE OWNER'S SIGNING with the census's other moves, as the chair ruled for the Hall's
  two rows (T-53, H-1). BY EXECUTION: the census on the base and on the tip reads the SAME 23 drifted rows, no
  `/compendium` row among them on either side; so the source measures 203 at the base and 193 at the tip, and the
  row was moved with it. Kept at 203, the tip reads a 24th row for the owner.
- R2-2. AN ARM RE-CAST TO READ THE STYLESHEET HOLDS WHAT THE BROWSER LAYS OUT, NOT ONLY THE NAMED RULE'S TEXT: the
  description's size (a2) and the phone's two columns (`compendiumHubPhone`) each stay green on one plant of their
  own fault (2 plants; their form to the chair by message). Cure: each arm fails when the element's computed size
  (or the list's computed columns) at each width it names breaks the guarantee, or when any rule of the page's
  sheets other than the named one sets that property on that element.
- R2-3. THE READER'S TABLE NAMES EVERY EDITED ARM: it is called whole and names two; five more edited files
  (`compendiumHubPhone`, `compendiumPanel.smoke`, `compendiumTierWord`, `washWrapper`, the phone census row) carry
  their old beside new only in COMPENDIUM 2, 3 and 4, or not at all (the census row). Cure: one table, old beside new,
  for each.
- R2-4 (small). THE HUB'S TILES AT THE DESK ARE HELD: no arm holds their column count now (the smoke test held three;
  the rebuilt sheet lays four). Cure: an arm holds the desk's columns as it holds the phone's.

## READING 1, NOTHING A CONTROL DOES CHANGED: `PC AMEND`

BY EXECUTION (CONFIRMED), `tools/controls.mjs` on the two builds (base `cdd43784ba`, tip `e91b7e43ee`, each `e2e/`
build served as the host serves it, each page set up still by `e2e/support/pageProof.js :: prepare`), Chromium at
1440 x 900 and 390 x 844, 2026-12-09 03:51 to 04:06 UTC and (the Tab walk again, the counts under a search, the
folds and the spoken names by Chromium's own computed name) 04:07 to 04:13 UTC. Pages: the front page, Tiers & Routes,
Institutions, the entries `tier-village` and `arch-arcane-academy`, and three framed sections (Economy, Operations,
A to Z). The lane's census of 556 entries ran green at the tip (reading 2's run).

| Item | Base beside tip | Verdict |
|---|---|---|
| (a) every address form | `/compendium`, `/compendium/economy`, `/compendium/tier-village`, `/compendium/arch-arcane-academy`, `?tab=institutions`, `?tab=power`, `?tab=az`, `/compendium/no-such-entry`, `/compendium/custom`, `/compendium/institutions#inst-mill`: the address it settles on, the title and the h1 EQUAL at both widths | stands |
| (a) Back, the path line | Back goes to `/compendium` from a section and from an entry, both sides. The path line is new (named in FOR THE OWNER): "Compendium" goes where Back goes; an entry's section link to `/compendium/tiers`, `/compendium/powers` | stands |
| (a) 40 entries, 4 a section over the ten sections that hold entries (A to Z holds none of its own: its first link lands on `/compendium/operations#op-addforest` both sides; the custom page holds none), each from its own address | found and shown 40 of 40 on both sides at both widths. Clear of the header (its top between the header's foot and mid-screen): 1440 base 22, tip 21; 390 base 19, tip 21. The rebuilt pages land clear (Tiers 56 / 39 px, Institutions 57 / 39, against a header of 41 / 23); the base did not land Institutions reliably on a fresh load (719 px at 1440, -2,204 at 390). AT THE VIEWPORT'S TOP, UNDER THE HEADER (0 px): 1440 base 15, tip 19; 390 base 21, tip 19 | R1-5 |
| (b) the front page's search | options shown: "trade" 14, "Lighthouse" 0, "zzqx" 0, "Écon" 0 (no accent folding, both sides), "Rel" 19, cleared by its button 0; the tiles' seven printed counts the same: EQUAL at both widths | stands |
| (b) Institutions' search | EVERY DISPLAYED COUNT EQUALS ITS DISPLAYED ROWS at the tip for all six queries ("trade", "Rel", "Magic", "Guild", "Economy", "farm") at both widths; the counts add to the count line's figure; the count line is hidden under every search (the in-place filter). THE ROWS SHOWN: "trade" base 30 (each prints the word), TIP 91 (30 print it); "Guild" 29 -> 30; "Rel" 32, "Magic" 16, "Economy" 80, "farm" 6 equal; "Lighthouse", "zzqx", "Écon" 0 both | R1-1 |
| (b) Tiers' search | the same entries shown under "trade" and "river" (case set by the class) | stands |
| (c) the folds | a click opens; Enter and Space toggle; Chromium names the control's state (`expanded` true / false); two open at once (Mill and Fuller); a fresh load of a row's address opens its fold; the front page's search landing on Mill opens it; each of the 11 class links lands on its heading clear of the header (Magic 57 / 39 px). An address that changes only its hash on the page lands on the row WITH ITS FOLD CLOSED | R1-4 |
| (d) the Tab order | the header's stops equal. In main: base Back, field, body; tip Back, the path link(s), field, (Institutions) the 11 class links, then the folds; the body's controls in the base's order (Powers: All, Economic, Military ...) | stands (the added stops are named) |
| (d) the focus ring | every stop in main shows a ring at the tip (outline 3 px, 160,118,42, offset 2 px on a fold); at the base the search fields showed NONE (`outline: none` inline) | R1-6 |
| (d) spoken names | Back "Back", the fields "Search this section" / combobox "Search the whole Compendium" (expanded false), the custom tile "My Custom Content Available at launch": EQUAL. The ten tiles at 1440: base "THE WORLD Tiers & Routes 6", tip "Tiers & Routes 6" (at 390 equal, the base hid the kicker there). A fold (new): role DisclosureTriangle, "MillCore Size Village": 50 OF 282 FOLDS JOIN THE NAME AND ITS CORE MARK ("Subsistence farmingCore Size Thorpe"; the base's card text read "Subsistence farming Core") | R1-2, R1-3 |
| (e) the census by spoken name | front page 13 controls both sides (10 renamed at 1440); Tiers 2 -> 3 (+ "Compendium"); Institutions 2 -> 14 links (+ "Compendium", + 11 class links) and + 282 folds; entries 2 -> 4 and 9 -> 11 (+ "Compendium", + the section); Economy 2 -> 3, Operations 7 -> 8, A to Z 229 -> 230 (+ "Compendium"). FIELDS: the same type (none), name (none), autocomplete (`off` on the front page's, none on a section's) and label both sides | stands but for the renames (R1-2): every control added is named in FOR THE OWNER (the path line, the class links, the folds) |
| what a click calls (the diff) | Back `backToLanding` both sides; the path's "Compendium" `backToLanding`, its section link `openSection`; a row's address (load, search, A to Z) now also `revealFold` | stands |

FINDINGS OF READING 1 (each a difference no ruling names, said as the guarantee that cures it):
- R1-1. UNDER A SEARCH THE INSTITUTIONS PAGE SHOWS THE ROWS IT SHOWED, or the owner's table names the new rule. The
  in-place filter (kept to the character by the chair's ruling) narrows a list of five children or more; the rebuilt
  page sets each class as a section of two (its heading, its roll), so inside a class that prints it no longer hides
  the rows whose text lacks the word. Under "trade" the tip shows 91 rows where the base showed 30, and 61 of the 91
  print no "trade" (kept by the section's own search on tags it does not print). The lane's (0) says it to the chair
  ("inside a section that prints, every row the search keeps prints"); no row of FOR THE OWNER says it.
- R1-2. THE TEN TILES' SPOKEN NAMES AT THE DESK ("THE WORLD Tiers & Routes 6" -> "Tiers & Routes 6", the kicker now
  the group's heading) are named for the owner, old beside new.
- R1-3. EACH FOLD'S SPOKEN NAME SAYS THE NAME AND ITS CORE MARK AS TWO WORDS (50 folds say "MillCore").
- R1-4. EVERY ARRIVAL AT A ROW'S ADDRESS OPENS ITS FOLD, a change of the hash on the same page included (the effect
  that opens it runs when the section changes, not when the hash does); the base showed every card's text always.
- R1-5. AN ADDRESS INTO A SECTION OF THE FAMILY LANDS ITS TARGET CLEAR OF THE HEADER (the start file's layout
  paragraph): on Economy, Powers, Magic & Religion, Stress and Neighbours every sampled entry lands at 0 px under the
  header at both widths. At the base the same, but for Neighbours at 1440 (175 px: its page was 1,039 px tall and
  could not scroll further; in the frame it is 1,347 px and lands under the header).
- R1-6. NAMED FOR THE OWNER: the search fields now show the focus ring (the base drew none on them).
- R1-7. NAMED FOR THE OWNER: the shell's floating scroll button (its arrow) now shows on Calamity and Neighbours at
  1440, where the base page was too short for it (1,168 -> 1,456 and 1,039 -> 1,347 px tall).

## READING 4, THE LANE STAYED IN ITS LANE: `PC STANDS`

`git log --first-parent ea155aa2ad..e91b7e43ee`: 37 commits, two merges of the join (`73426ac75` = `4d4e979d2` +
`be48e037e`; `e4aaf5b51` = `efa40e4aa` + `cdd43784ba`), set aside. The lane's own (non-merge) commits changed exactly the
25 files of the base-to-tip difference: its record folder (6 files), 11 test files (reading 2), and 8 of the product.
`git diff-tree --cc` of the two merges: `e4aaf5b51` settled `CompendiumPanel.jsx`, `pageBackgrounds.js`,
`siteGrammarSheet.test.js` and auto-merged `phoneChromeFloor.census.test.js` (the lane's STATE, UNIT 3, names the
same); `73426ac75` `pageBackgrounds.js` and `siteGrammarSheet.test.js`.
| Product file | Whose | Explained by |
|---|---|---|
| `src/components/CompendiumPanel.jsx` | the page's own; ALSO a door's mount (`doorMounts.walker`: CUSTOM_CONTENT) | the frame and the front page; the door's condition at the custom count kept at the merge (the chair's ruling (D)); the custom page keeps today's frame |
| `src/components/compendium/CatalogTabs.jsx` | the page's own (Tiers, Institutions; `ArcaneTab`, read by a door's test, not touched: no hunk in it) | the rebuild |
| `src/components/compendium/CompendiumDashboard.jsx`, `CompendiumGlobalSearch.jsx`, `CompendiumRoll.jsx` (new) | the page's own | the rebuild |
| `src/styles/compendiumPage.css` (new) | the page's own sheet under `.sg` (the recipe's step 6) | the rebuild |
| `src/config/pageBackgrounds.js` | a shared list (`WASH_NAMES` + `compendium`; `VIEW_GROUNDS` the Compendium by its pages, custom unnamed) | the chair's ruling on the ground (the lane's STATE, "THE CHAIR'S RULING ON THE GROUND") |
| `src/styles/wash/wash-compendium.css` (new) | generated by `scripts/generate-wash-outlines.mjs` from `WASH_NAMES` (`--check` the gate) | the recipe's step 9 |
WHO ELSE RENDERS THEM (a search under `src`): `CompendiumPanel` is rendered only by `src/AppViews.jsx` (standalone);
`CatalogTabs`, the dashboard, the search and the roll only inside it; every other file under `src` that names them
does so in a comment. No engine file, no dossier file, no entitlement or selling file, no door table's feature
file beyond the mount above, neither floating scroll button, no sign-in field, no stored shape: none of the 25.
THE DOORS' TABLES, BEFORE AND AFTER (CONFIRMED, 2026-12-09 04:13 UTC, by name through `gate-tail`):
`doorMounts.walker`, `doorSites.walker`, `doorsCuresCompendiumCount`, `underDevelopmentDoors`,
`doorsGuideCatalogFaith`: base 5 files, 47 of 47 green; tip 5 files, 47 of 47 green. The custom content page (the
door's page) answers its address with the same title and h1 at both widths, base beside tip (reading 1).
No finding.

## READING 3, THE WORDS: `PC AMEND`

BY EXECUTION (CONFIRMED, 2026-12-09 04:16 to 04:18 UTC): `proofPages.mjs take` on both builds, the hub, the twelve
section pages, the fixed entry (`arch-merchant-republic`), the custom page and the fixed set, at 1440 and 390, then
`compare` and my own line diff of each page's printed text (`difflib`, case folded where said). The base's
Institutions page draws its cards lazily, so its printed text reads in part (1,407 words at 1440, 311 at 390):
for it, `tools/pageWords.mjs` counts every text node under `main`, each apart, case folded, the tip's folds opened.
| Page (both widths unless said) | Words, base -> tip | Every printed difference | Row or ruling |
|---|---|---|---|
| the twelve framed and rebuilt sections, the fixed entry | +1 to +3 | the path line's last item, the section's word ("ECONOMY", "A–Z INDEX", "NEIGHBOUR SYSTEM" ...), an entry also its own ("POWERS", "MERCHANT REPUBLIC") | the ruling "the path line prints the section's word, and an entry its section and its own word; no line removed" |
| Tiers & Routes, `tier-village` | 303 -> 305 | the path's "TIERS & ROUTES"; 22 lines differ in case only ("Thorpe" -> "THORPE", set by the class): case-folded, no other line | the ruling; "case set by a class changes no word" |
| Institutions (every text node) | 11,380 -> 11,132 | the class word on each row gone: 260 words (Economy 78, Crafts 53, Religious 22, Criminal 20, Infrastructure 20, Government 18, Defense 17, Entertainment 14, Magic 9, Exotic 5, Adventuring 4), each class now printed twice (its heading and its index link); "Size" +11 (one head a roll); "Institutions" +1 (the path line); the counts beside the class links (figures); "Size:" loses its colon; the size's label hidden from the eye on each row and kept for a screen reader | COMPENDIUM 3's veto rows (the class tag; the colon; the deck; the text in the fold), COMPENDIUM 4's (the counts; the head "Size"), COMPENDIUM 5's (the counts under a search): every word has a row. Against the site today the size reads, in one row: "Size: Village" on each of 282 cards -> the head "SIZE" over each of 11 rolls (not heard) and "Village" on the row (heard "Size Village") |
| THE FRONT PAGE @1440 | 58 -> 41 | "THE WORLD" printed 8 times -> once, "HOW IT WORKS" 2 -> once (the kickers leave the tiles and stand as two group heads) | NONE: the lane's COMPENDIUM 2 says "the front page's printed words equal to the character ... FOR THE OWNER'S VETO: none new" |
| THE FRONT PAGE @390 | 36 -> 41 | "THE WORLD" and "HOW IT WORKS" printed where the base printed no kicker (it hid them on a phone) | NONE |
| the custom content page | 5 -> 5 | none (0 pixels changed) | not touched, as FOR THE OWNER says |

FINDING OF READING 3:
- R3-1. THE FRONT PAGE'S KICKERS HAVE THE OWNER'S ROW, old beside new at each width: at the desk "The world" on each
  of eight tiles and "How it works" on each of two -> one head each (17 words fewer); on the phone two heads printed
  where none was. The lane recorded it as "the same words" and listed nothing for the veto.
NOT WORDS, SAID ONCE: the shell's floating scroll arrow now shows on Calamity and Neighbours at 1440 (their pages grew
past the height at which it shows): reading 1, R1-7.

## READING 5, THE PROOFS ARE TRUE: `PC STANDS`

| Proof | Re-taken on my builds | Against the lane's claim |
|---|---|---|
| THE PROOF TOOL ON THE FIXED SET (`proofPages.mjs take` + `compare`, 04:16 to 04:18 UTC) | `create`, `public-frame`, `pricing`, `terms`: 0 pixels changed and the text equal at 1440 and 390; `compendium-entry` (the lane's) moves; the custom page (not the lane's to touch) 0 pixels at both widths | re-taken, EQUAL to the claim |
| TEXT OFF THE PAPER (`site-ground/tools/offPaper.mjs` on the tip, served by `tools/serveDist.mjs`) | 0 pixels off the paper on all 14 rows read (the front page, Tiers, Institutions, `tier-village`, `arch-merchant-republic`, Economy, A to Z, at 1440 and 390; every box measured: Economy 108 / 151, Institutions 963 / 970, A to Z 710 / 710, as the lane's). THE PLANT BITES: the body moved 200 px left on Economy at 1440, 49,095 px in 51 boxes; the paper taken away at 390, 2,964 px in 5 boxes (a first plant at 390, the body moved, measured 7 boxes and read 0: it moved them off the screen, not off the paper) | re-taken, EQUAL to the claim (the same figures to the pixel) |
| `tests/design/contrast.test.js` by name (tip) | 78 of 78 green | re-taken, EQUAL (the lane: 78) |
| THE SCROLL PROOF | read, not re-taken (below) | read only |
| THE JOIN'S REDS THE LANE LISTS AS NOT ITS OWN (two run on the base `cdd43784ba`) | `phoneChromeFloor.census`: red on the base with 23 drifted rows, THE SAME 23 at the tip (diffed equal; no `/compendium` row among them on either side); `dossierProseManifest` (`tests/property/`): 3 failed of 20 on the base, as the lane says | THE LIST IS TRUE for the two run |

THE SCROLL PROOF, READ, NOT RE-TAKEN (the lane's COMPENDIUM 8 (2) and COMPENDIUM 9 UNIT 0, against T-50's rule as
re-ruled). THE REFERENCE WAS CHOSEN AS THE RULE SAYS on all twelve rows: the page's own base where the base page is
two screens or more (Institutions, operations and living-world at both widths; Tiers and tier-village at 390, 2.83
screens), else /terms and /pricing (the front page at both widths; Tiers and tier-village at 1440, 1.70 screens).
One sitting a width, the targets turning about, three runs each, then ten-run sittings where the three runs failed:
as the rule says. WHAT THE LANE'S FIGURES DO NOT SHOW AS WRITTEN: reading (i) is the page's raster on its WORST run
against the reference; the three-run table gives the mean of three. Readings (ii) and (iii) split each pass at its
fourth frame (the rest of a pass on the worst run; the start of a pass on the MIDDLE run); the table gives whole-run
totals. Where the totals bound them they pass: every row but two drops at most one frame on its worst run or stays
under twice its reference's worst share (operations @390 0.0020 against 0.0029; living-world @390 0.0022 against
0.0041; Tiers @1440 0.0098 against the worse reference's 0.0111). THE TWO ROWS THAT FAIL AS WRITTEN are the raster of
Institutions and operations at 1440 (ten runs: +4.4 ms a frame, about three tenths above the base), the cost the
seating prompt names as NOT A FINDING (the paper's soft edge and veil, the ground lane's to cure; the lane's unit 0
took the mask away and the raster fell to the base's or under it). Not re-taken: no row fails the rule as written
beyond those two. Said once: the split of (ii) and (iii) is not in the lane's table; its tool (`scrollPasses.mjs`)
names each dropped frame by pass and place, so the split can be read from its runs.

## WHERE THE READ STANDS (2026-12-09 04:24 UTC)

ALL FIVE READINGS READ. THE WORD OF THE WHOLE READ: `PC AMEND`. Readings 2, 1 and 3 `PC AMEND`; 4 and 5 `PC STANDS`.
Two plants that stayed green on their own fault (A03, P02): their form went to the chair by message, not here.
COUNTS OF WHAT RAN: 35 plant runs (30 red as they should be, 3 green on their own arm of which 1 red on another);
test runs by name: the lane's 9 files at the tip (84 passed), their 7 old versions at the base (65), the doors' 5
files at the base and the tip (47 and 47), `contrast` at the tip (78), the census at the base and the tip, the
manifest at the base; two browser censuses (6 parts, then 3) of 8 pages at two widths, base beside tip; the proof
tool on 18 pages at two widths a side; text off the paper on 14 rows and 3 plants; one word count of Institutions.
TO RESUME (a successor starts here): nothing is owed but the chair's ruling on the findings. To re-run any reading:
build both trees (`proofPages.mjs build --tree ../base` and `--tree ../tip`), then `tools/controls.mjs --base
<base work>/e2e --tip <tip work>/e2e --out <dir>` (reading 1), `tools/runPlants.mjs` with a list of plants in scratch
(reading 2), `tools/serveDist.mjs` + `tools/pageWords.mjs` (reading 3's Institutions count).
