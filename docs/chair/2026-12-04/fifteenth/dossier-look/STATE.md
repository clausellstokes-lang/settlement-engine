# DOSSIER-LOOK 5 (orders NO NOTE and THE SECTION LIST, the owner's words of 2026-12-06), from c6371b4457 (06:39 UTC)
Reports go out as this session's final message. CONFIRMED = executed here. Sample pages only; nothing live moves.

## Step 0 (CONFIRMED, 06:40-06:43 UTC, on c6371b4457)
The proving file, the device tests, the mount walker, economyReadModelCoverage, organicLedgerTowns and organicSamples:
6 files, 95 green (the predecessor's 5 files, 91, and organicSamples' 4). Nothing refutes the brief.

## ORDER 1, NO NOTE ON THE PAGE (CONFIRMED; the commit that carries this line)
- No look page carries the note above its dossier (S1 to S6, F1, F2: 28 pages). Each composition draws its note only as
  `part="note"`; `samples/look/registry.jsx` gives every look sample a `note`, and `buildIndex` sets it, the same markup,
  in that sample's entry of `docs/samples/organic-craft/index.html`, after its link. The forms' captions and labels below
  a page (`lk-note`, `lk-note__form`) stay where they are. look.css is not touched (it is inlined in each page).
- PROOF (`tools/no-note-proof.py c6371b4457`): 28 look pages, old bytes less the note's element equal the new bytes:
  28 equal, 0 differ; each removed element is exactly the note in its index entry; the five approved pages identical
  (sha256 c37a06e0..., e6804b5f..., c3fd1ed3..., 6be39afc..., f494fc3d...).
- Tests that asserted the note: none asserted it by name (the drift guard pinned it only as bytes; the capture tool skips
  `[data-look-note]`). NEW law in `tests/design/organicSamples.test.js`: no `lk-note` stands above a look page's dossier,
  each look sample's note is its index entry, and the five approved screens carry none; RED FIRST on the old fixtures
  ("look-overview-city: a note stands above the dossier"), green after the re-mint. tests/design whole: 21 files, 252
  green (251 + 1); the proving file and its neighbours with organicPrimitives: 6 files, 98 green.

## ORDER 2, THE SECTION LIST, family F3 (CONFIRMED; the commit that carries this line; a SAMPLE, nothing routed)
Pages: `look-f3-economics-city`, `-thorp`, `-players-city` (the F2 ledger in the frame as LookOverview draws it: the bar
with L4's verbs, the search slip, the Systems tab strip with Economics on, the foot; the first-visit callouts not drawn).
The device is sample-side: `samples/look/LookSectionList.jsx` + `look-f3.css`; `EconomicsTab.jsx` not edited. The twin
gained ids on its seven section heads (`economics-income`, `-trade`, `-food`, `-flows`, `-shadow`, `-custom-chains`,
`-live-trade`), each on its own line: NO line of EconomicsLedger.jsx moved (371 lines; the proseNumerics rows stay at 213).
The four F2 pages re-minted by those ids alone (5 / 4 / 3 / 3 ids; old bytes = new less the ids, checked).
The forms are the page's address: `?form=b` (form B), `?list=none` (R9 (ii)); the index entry links each.
- R1 entries = the printed heads, page order, own words, one level. R2 read from the ledger's own markup (`headsOf`): the
  players' city has no Shadow economy entry and no `economics-shadow` id. MUTANT (plant 144, `scripts/mutation-sweep.sh`;
  manifest entry): the withheld section given an entry: R1, R2, R9 red, the R2 title once; restored by sha256; clean 10.
- R3 desk at 60rem (960 px) and wider; below 960 the desk form gives way (at 960 the column's content is 637 px against
  the 590 px measure line). R4 form A: current entry in the names' ink, bold; form B: a 1 px rule in the single rule's ink
  from the entry to the sheet's edge. R5 one native select, in flow (A) or carried in the pinned bar once the tab's head is
  gone (B); nothing fixed. R6 links to `#economics-*`; a shut fold opens; focus moves to the head; heads land 11-12 px
  under the bar (script or none); back returns; smooth only with no reduced-motion preference. R7 nav named "Economics"
  (the tab's own label), aria-current, labelled selects; list 12.5 px (12.0 on a phone), labels 12.0, select 16 px. R8 print
  display none on all three parts (measured); nothing outside samples/look imports it. Test file:
  `tests/design/organicSectionList.test.jsx`, 10 tests.
- OLD -> NEW for the veto list: (none: the tab has no section list) -> "Jump to" (the select's label).
- NAMED: (1) the F3 pages pin the dossier's bar (sticky); the S1/F1 drawings and the live dossier's own bar do not (the
  live site's arrow header pins); R3 and R5(B) presume a pinned bar. (2) Without script the select is inert (a native select
  needs a script or a button; no button word was added); the desk links work. (3) "Market Prices" (campaign only, drawn by
  the live Section, not a SectionFold) would get no entry: on none of the three pages. (4) Form B on a phone: the bar grows
  from 72 to 125 px while the select rides in it.

| Measured in Chromium (served with the app's fonts) | City 1440 | City 390 | Thorp 1440 | Thorp 390 |
|---|---|---|---|---|
| Height in screens, list / no list | 4.43 / 4.43 | 6.10 / 6.04 | 2.01 / 2.01 | 2.34 / 2.28 |
| The list's place and width | margin, sheet's left edge, 208 px wide, pinned at the bar's foot | none (the select) | as the city | none |
| Reading column (box / content), 1440 · 1280 · 1024 | 896/816 · 896/816 · 775/695; measure line 612 · 612 · 595 = F2's | n/a | the same | n/a |
| Column's left, list / no list | 376 / 376 px | 12 / 12 | 376 / 376 | 12 / 12 |
| Select's share of the first phone screen | n/a | 56 px at y 245 (of 844) | n/a | 56 px at y 245 |
| Bytes added (nav + selects + script; sheet) | 420 + 1,137 + 3,480; 5,024 | (same page) | 274 + 837 + 3,480; 5,024 | (same page) |
| Reader characters added | entries 105, labels 14 (options repeat the heads: 210) | | 40, 14 (80) | |
| A1 A3 A6 A10 / A8 (→, A·B·C, 01) / A16 / left stripes, first paint and every fold open; F2 the same | 0 0 0 0 / 0,0,0 and 0,5,0 / 0 and 7 / 0; F2 identical; the list alone 0 on all | | all 0; F2 identical | |

- PROOF OF NOTHING ELSE: against c7382471a4, the five approved and the 24 look pages byte-identical (29 of 29, sha256);
  the four F2 pages moved by the ids alone; the index by the three F3 entries.
- GATES (07:00-07:27 UTC, through scripts/gate-tail.sh, one at a time): tests/design whole 22 files, 262 green; the proving
  file, the device tests, the mount walker, economyReadModelCoverage, organicLedgerTowns, organicPrimitives and the
  presumedThings walker: 7 files, 142 green; tests/lint whole: 18 red files, the foundation's 18 BY NAME, 38 red tests
  (3,436 green). A 19th red, ledgerCitationIntegrity, was this container's missing local ref `review-fixes-2026-07-08`
  (COMMON 4's fetch, then done): 10 green. The 38 are matched by count and file, not re-run by name on the foundation.
- STORED FIGURES MOVED, NAMED, NOT REFRESHED: sovereigntyLightingContract's estate file count 4,044 -> 4,045 (the new test
  file; pinned 3,996; the owner's signing, B6). negativeAssertionAnchor: the new file's three negatives anchored (one by
  expectAbsentWithAnchor, two by a one-line marker), so it names nothing of F3's. observedShapeReaders unchanged at 6
  violations; proseNumerics: the ledger's two rows still at line 213 (no line moved).
- NEXT: the owner looks at the three F3 pages (both forms; the thorp without the list); the switch is not this seat's;
  debts B4 to B7 stay named and untouched. WAITING.

## ORDER 3, THE VOICE IS ONE DEVICE (CONFIRMED; the commit that carries this line). Received from the chair at 06:41 UTC,
read by this seat only at 07:29, after ORDER 2 was pushed: so it lands after F3, not between orders 1 and 2.
- One primitive, `LookPrimitives.jsx :: Voice`, draws a card's quote on every look page (People, History S4 and F1,
  Institutions A/B/C); one sheet, `look-voice.css`, styles it, inlined only into the pages that print a quote. The per-tab
  quote rules left look-people.css, look-history.css, look-institutions.css. The quote sits on its card's text column
  (offset 0; People's 1.5rem indent gone), at the reading measure, Lora italic at the detail size in the body ink; the
  byline "Name, role" upright on its own line in the quieter hand; the liar's DM note in one owner-only form. Its lines
  are blocks, not paragraphs: the house rule `.lk-entry__desc p + p` had given History's and Institutions' bylines a gap
  People's lacked (found by the test).
- NO WORD CHANGED: the printed characters of every moved page are equal except one space on each Institutions city page
  (15,999 -> 15,998; 16,010 -> 16,009 on C): the space that joined the quote to its byline on one line. The dash the sheets
  DREW before People's and Institutions' bylines (`::before { content: '— ' }`) is gone, as the product prints none (R3-8).
- Measured in Chromium, every quote at 1440: offset 0 from its card's line, 510 px wide, Lora 15 px italic rgb(74,59,34),
  byline upright rgb(107,83,64) on its own line (at 390: 14.0 px, 334 px; Institutions A 317, its striped card narrower).
- Quotes printed: People city 3, History city 3 (S4 and F1 each), Institutions city 1 on each of A/B/C (one with a DM
  note: 1); every thorp page 0. Product tabs with a quote slot (`<CardVoice>`) and no look page: Power (PowerStrata.jsx),
  Traditions, Crisis (and SessionMode, the session view, not a dossier tab).
- Pages re-minted (bytes before -> after): history-city 68,036 -> 69,273; f1-history-city 68,688 -> 69,925; people-city
  155,368 -> 156,181; institutions-city-a/b/c 133,610 -> 134,686, 131,274 -> 132,350, 130,338 -> 131,414; and, by their
  tab's sheets alone (no quote, text equal), history-thorp 65,239 -> 65,123, f1-history-thorp 65,606 -> 65,490,
  people-thorp 66,059 -> 65,627, institutions-thorp-a/b/c 65,932 -> 65,680, 65,740 -> 65,488, 65,602 -> 65,350. Every
  other page byte-identical, the five approved among them.
- TEST `tests/design/organicVoice.test.jsx` (4): the quotes are the primitive's, and only pages that print one carry its
  sheet; no sheet but the voice's names a quote; NO RULE BUT THE VOICE'S OWN SHEET REACHES A QUOTE, its byline or DM note,
  whatever its specificity (every rule of every sheet a page carries, matched against the voice's parts); one computed
  style and a zero offset from the card's line (jsdom's cascade, which orders by source, not specificity: hence the arm
  before it). MUTANT plant 145 (People indented again by `.lk-people-line + div`): 1 red, the title once; restored by
  sha256; clean 4. Manifest entry added.
- GATES at 07:35-07:38 UTC: tests/design whole 23 files, 266 green; the neighbours 7 files, 145 green with
  negativeAssertionAnchor's two foundation reds (my files not named); tests/lint whole (07:38-07:57 UTC): 18 red files, the
  foundation's 18 by name, 38 red tests (3,446 green). NAMED, NOT REFRESHED: the estate file count 4,045 -> 4,046 (this
  order's test file; pinned 3,996; the owner's signing).
- NEXT: WAITING. The switch is not this seat's; debts B4 to B7 stay named and untouched.

## THE CHAIR'S RULINGS ON F3 (received 07:40 UTC; recorded for the successor, NOT BUILT by this seat)
Under the owner's deferral of the forms, the sixteenth chair ruled: (1) the desk mark is form A (ink and weight);
(2) an entry is the head's name without its figure ("Economic flows", "Shadow economy"); (3) the dossier's bar is NOT
pinned, as on the live page: the desk list pins by itself under the site's header; (4) on a phone the "Jump to" row stands
in flow at the tab's head, and that row alone docks under the site's header once the head has scrolled away, over no
text; (5) a tab prints the list when it has four section heads or more; (6) the label "Jump to" stands. Also: the three
first-visit teaching cards are REMOVED from the product by the owner's deferral (a fix lane does it); the look's one preface
line for them is withdrawn. A fresh builder takes these. This seat stopped at the chair's word (context past its limit).

---

# DOSSIER-LOOK 4 (the seat that carries out MIRROR ROWS), from 20adb4b4d53c (2026-12-06 02:44 UTC)
Reports go out as this session's final message (messages to the chair are refused). CONFIRMED = executed here.

## Step 0 (CONFIRMED, 02:46-02:50 UTC, on 20adb4b4d53c)
The proving file, the device tests, the mount walker and economyReadModelCoverage: 4 files, 87 tests, all green (72 + 15),
as the predecessor said. presumedThings.walker alone: red on exactly the three food sentences of economicsView.js
(arm 1) and one strip of EconomicsLedger.jsx (arm 3); 41 of 43 green. Nothing refutes the brief.

## MIRROR ROWS 1, the register (CONFIRMED, commit c401e374a4)
- `after-base: look-twin` in `presumedThings.widened.register.json` with the ruling's text; four rows under it, no other:
  economicsView.js famineToCome x3 (the live tab's literals and hashes cfea0dc4b97b3d2c, 0472acdb359dd1ea,
  00b8c0b243849636) and the strip EconomicsLedger.jsx :: revenuesOffTheLists(s). arm1 4,623 -> 4,626, strips 108 -> 109:
  the chair's counts, checked, no difference.
- ONE CODE LINE to make the pin's "same receiver" literal: the twin's strip read `off.map` through a local `off`; it now
  spells the live tab's `revenuesOffTheLists(s).map` (the local's line became a comment, so no line moved; same output).
  The chair may veto this and rule the pin by another key instead.
- THE PIN is in the walker's file (`tests/lint/presumedThings.walker.test.js`, "the register" describe, "MIRROR ROWS"):
  a look-twin row stands only under `src/components/organic/proving/`, with the row of a live file its own `PROVING_TWIN`
  names beside it (arm 1: same thing and hash under `family`; strips: same receiver under `not-a-draw`), and the
  look-twin rows number at most 4. Red first on the real register twice (a planted counterpart-less arm-1 row; the live
  strip row removed), each restored byte for byte (sha256 eeea3ea0...); in-memory plants pinned in the test too.
  The walker whole: 44 green. The register's other readers (templeTithes127, r3cRekeyed, lastDeclare) and the proving
  file: 31 green.
- At the switch: the live tab's row leaves, so the pin reds by design; the switch's own commit re-reasons these rows.

## MIRROR ROWS 2, the machine-made signs (CONFIRMED, commit 71d859f9cc), on the twin only; EconomicsTab.jsx not edited
Each a named PENDING item in `tests/ui/economicsLedgerProves.test.jsx` (no matcher loosened); the owner may veto each.
| Old (live tab, kept) | New (twin) | 60-birth corpus, owner / players, before -> after |
|---|---|---|
| "✓ Running", "✓ Productive (N)" | "Running", "Productive (N)" | ✓ 235 / 235 -> 0 / 0 |
| "○ Operational" | "Operational" | ○ 368 / 334 -> 0 / 0 |
| "↔ Trade with neighbours" | "Trade with neighbours" | 0 / 0 (campaign towns only) |
| "Contributes to X - N% of income" | "Contributes to X, N% of income" | 120 / 119 lines re-punctuated |
| "Produced locally": "Grain", "Furs And Pelts" (display capitals) | "grain", "Furs and pelts" (the catalogue's case) | 521 / 521 items |
- The capitals were the display's: the twin, like the live tab, set `text-transform: capitalize` (`.lk-ledger-cap`); the
  roll's items no longer carry the class. The class stays on the head's "Trade" value, Live trade flow's Inbound/Outbound
  and the custom chains' nodes (not named in the ruling).
- Mutants red: the dash, the capitalising class and one glyph put back each red the fixture towns' words guard
  (`"-": live 6, ledger 8`; `"○": live 0, ledger 15`; `case: 17 roll item(s) forced to title case`); restored byte for byte.
  The proving file whole: 13 green. organicSamples and dossierDeviceCeilings: 6 green.
- Re-minted: `look-f2-economics-city` (103,957 -> 103,485 B) and `-players-city` (102,164 -> 101,696 B): ✓ 9 -> 0,
  ○ 15 / 14 -> 0, the dash 2 -> 0, 17 goods in the catalogue's case. The two thorp F2 pages, the five approved and the 24
  look pages: byte-identical (sha256 of all 36 checked).
- No line of EconomicsLedger.jsx moved (371 lines before and after): its two proseNumerics baseline rows stay at line 213
  (`{incomeEntry.percentage}`); the baseline is not touched.
- NAMED, NOT CHANGED (60-birth corpus, every fold open, owner / players): the italic closing paragraph after a block
  (`.lk-ledger-desk`): 306 / 299, on 60 of 60 pages each; the sentence saying what its section holds ("Live movement on the
  trade roads: …", campaign only): 0 / 0; Food security: 60 / 60 pages, 179 / 179 account rows, of them "imported" 35 / 35
  and "by … provision" 5 / 5 as lower-case labels, the bare "+ N" 40 / 40. The "✦" of "✦ Magically Sustained" (ruled
  data mark) 19 / 19, kept.

## STOP (MIRROR ROWS 2, one item): "← imported from · → exported to" -> "imported from · exported to" is HELD
The arrows are not only in the key: each neighbour row prints them as marks ("**Partner** ← wool, salt → cloth"; live
EconomicsTab.jsx 538-539, the twin 166-167), and the key line is their key. By the ruling's letter the key loses its
arrows while the rows keep theirs: marks with no key, against the roadmap's device 8 ("the key printed where the mark is
used"). Dropping the rows' arrows too leaves imports and exports untold apart unless the rows take words, and the
roadmap's section 5 and the brief refuse any new sentence. The key line stands at today's form (only the "↔" picture went).
The block prints on 0 of 120 corpus pages and on none of the four F2 sample pages (campaign towns only).
To rule: (A) keep "←"/"→" as marks in the rows and in the key (device 8; the seat's recommendation); (B) the rows carry
the key's own words in place of the marks, e.g. "**Partner**: imported from them wool, salt; exported to them cloth"
(new words: needs the owner's veto list); (C) the letter, arrows kept in the rows with no key (refused by device 8).

## The chair's ruling on the STOP: "(A), THE KEY STAYS WHOLE" (received 2026-12-06 04:47 UTC)
1. The neighbours' block keeps "←" and "→" as marks in the rows and in the key, exactly as the live tab prints them; the
   earlier line ("… -> imported from · exported to") is WITHDRAWN. Reasons: a mark printed with its key where the mark is
   used is a device (the roadmap's device 8), not a decoration; the block prints on 0 of 120 corpus pages and on none of
   the four F2 pages; taking the marks off needs words in the rows, and those are the owner's. The "↔" stays gone.
2. ON THE OWNER'S LIST, A CANDIDATE, NOTHING BUILT: "the neighbours' rows: marks with a key (today), or the key's words in
   the rows and no key line". Shown to him on a campaign-town sample page when one exists; none is made by this seat.
3. The twin's strip spelled `revenuesOffTheLists(s).map` (MIRROR ROWS 1): ACCEPTED. The pin stays in the walker's file.
So MIRROR ROWS 2 is complete as built at 71d859f9cc; nothing further changes for it.

## MIRROR ROWS 3, the site study (CONFIRMED: measured in Chromium, 2026-12-06 04:50 UTC, on the four F2 pages at 57e8ffa161)
Served with the app's own font files (`public/fonts` at `/fonts`); faces read per text node from the browser's own report
of the font it drew (web face or the reader's own); colours, sizes and controls from computed styles. First paint unless
"open" (every fold open). City = the owner's page; the players' city and both thorp pages in brackets where they differ.
| What | Measured |
|---|---|
| Faces drawn | the ledger: Lora, a web face, 4,235 glyphs of 4,310 (98%); Nunito and Nunito ExtraBold, web faces, 75 (the rubric labels, the marks, the clerk's word). The reader's own face: 0 glyphs in the ledger, 0 in the sample's frame (the frame's note had drawn 3 in a system face while it quoted the removed glyphs: reworded, 57e8ffa161) |
| Sizes | four, the same on all four pages: 27 / 18 / 15 / 12.5 px at 1440; 21.2 / 16.1 / 14.0 / 12.0 at 390; no sideways scroll at 390 |
| Colours, and what each means | ground #FBF5E6 (cream): the page. Ink #4A3B22: running words and notes (one job). #1B1408: names (heads, account and entry names, the rating word) (one job). #2C2210: the figures, and the section and sum rules (two jobs, both the account's). Rubric #8B2E2E: the labels (roll, field, group), the clerk's status word, the "*" and its key, the pressed filter's underline (FOUR jobs: fails one meaning per colour). #6B5340: an entry's kind line and its labels, the filter words, the key's words, the unit "%", the "?" and its ring, the fold markers (the quieter hand: SEVERAL jobs, fails). Hairline #C8B89A: rules between rows (one job) |
| Glyphs and pictures left | "*" 3 (two marks and their key), "+" 2 (Food security's bare "+ N"), "·" 1 (21 open); drawn by the sheet: a fold marker "▴"/"▾" on each fold (5; thorp 3), the "?" ring 1 (thorp 0). Pictures (img, svg): 0 on all four pages |
| Native controls | 5 disclosures (summary) and 5 buttons (the filter words, inside the shut flows fold) [players' city 4 + 5; thorp 3 + 0] |
| Verbs on controls | none: every control is named by a noun. The folds by their heads ("Income sources", "Trade profile", "Food security", "Economic flows (38 active)", "Shadow economy: 31% of trade unrecorded"); the filters by "All (38)", "Issues (14)", "Productive (8)", "Entrepôt (9)", "Services (7)" |

The six counts (city owner, first paint / every fold open; the players' city the same; both thorp pages 0 / 0 on all six):
A1 small capitals over a heading 0 / 0 · A3 a row of big numbers 0 / 0 (the one text at 24 px or more is the rating
word) · A6 an accented word in a headline 0 / 0 · A8 template chrome: "→" on links 0, "A · B · C" lines 0 / 5 (the flows'
"Via Wizard's tower · Enchanter's shop · Scroll scribe"), 01/02/03 markers 0 · A10 a heading echoed by the line under it
0 / 0 · A16 a bold label ending in a colon opening a paragraph 0 / 7 (the service economy's "Via: …", where the chains'
own lines say "Via" with no colon); and, in the Food security account, 3 row labels ending in a colon ("Production:",
"Need:", "Short:"; thorp 2): L7, owner-pending.

A17: the town's own material on these pages is its figures (19 on the city's first paint, 3 on the thorp's), its
seed-born words (the rating "Moderate", the insurgency line, the goods in their catalogue's case, the houses in the Via
lines, the desk sentences) and its uneven weight (3,725 characters and five folds on the city, 1,148 and three on the
thorp, the clerk's word "Criminal" once on the city's first paint and none on the thorp's); everything else (the cream ground, Lora at four sizes,
hairlines and square edges, the rubric labels, the fold markers, the "?") is frame, identical on all four pages, so the
pages vary only in how much the town has to say, not in how it is set.

## MIRROR ROWS 4, the gates (CONFIRMED, 2026-12-06 04:52-05:14 UTC, through scripts/gate-tail.sh, one heavy run at a time)
| Gate | At 57e8ffa161 |
|---|---|
| tests/lint whole | 239 files: 18 red, 221 green; 38 red tests. The 18 are the foundation's 18 BY NAME, and the 38 red tests are the foundation's 38 by name (the 18 run on 38a5a6a41 in a worktree: 18 files, 38 tests). presumedThings and economyReadModelCoverage green |
| tests/design whole | 21 files, 251 green |
| the proving file, the device tests, the mount walker, economyReadModelCoverage, organicLedgerTowns | 5 files, 91 green |
| presumedThings.walker alone (MIRROR ROWS 1) | 44 green |

NAMED, NOT CURED (the chair's to rule; no row or figure refreshed): BY CONTENT the F2 branch adds debt inside seven of the
foundation's red files. Each diffed against 38a5a6a41 and against this seat's start, 20adb4b4d53c: ALL SEVEN WERE ALREADY
THERE at 20adb4b4d (F2.1 to F2.6, before this seat); none is this seat's.
1. factLayers READERS: `proving/economicsView.js` reads `crime` (`crimChains … needKey === 'criminal_economy'`) and `magic`
   (`flowFilter === 'magic' ? …`), mirrored from EconomicsTab.jsx, whose same reads are banked in factLayers.register.json.
   A census walker outside the chair's six, like presumedThings (it hid because the file was already red).
2. mutationCoverageManifest: `tests/design/organicLedgerTowns.test.jsx` has no manifest entry.
3. negativeAssertionAnchor: `tests/ui/organicDevices.test.jsx` un-anchored negatives 8 -> 12 (lines 97, 98, 115, 122, 124,
   127, 165, 176, 187, 206, 210, 220).
4. observedShapeReaders: violations 5 -> 6; the frozen records `samples/towns/city.ledger.json`, `thorp.ledger.json` flagged
   (files 450 -> 451, 53 -> 54; reads 2,206 -> 2,208; identities 1,558 -> 1,560, 134 -> 136; counts 198 -> 200).
5. proseNumerics: the ledger's 2 baseline rows (already named), total 186 -> 188 over the reviewed 183, percentToken now
   44 over 43; the ledger's rows themselves match at line 213.
6. sovereigntyLightingContract: the estate's file count 4,042 -> 4,044 (pinned 3,996).
7. tuningRegister: `tonightSheet.js#WANT_MAX_WORDS` dependents moved (SEAT_CIRCUMSTANCE_TUNING's move is the foundation's).

The F2 pages' note (the sample frame, not the ledger) names MIRROR ROWS 2's changes in words (5c550da0f9, 57e8ffa161).

## Next: the chair looks at the four F2 pages; the security reader reads the twin on a players' page; the chair rules
the seven named debts above. The switch (one line in the lazy-tab table) is the chair's word, not this seat's. WAITING.

---

# DOSSIER-LOOK 3: STATE (F2, the proving Economics tab)

Branch `lane/dossier-look-f2-2026-12-05`; started at c0dc748a5d73 (2026-12-05 23:56 UTC). The live `EconomicsTab.jsx`
is not edited: it is the oracle. Nothing is routed; no live tab moves. CONFIRMED = executed here; UNVERIFIED otherwise.

## Step 0: the predecessor's unrun work, re-run (CONFIRMED, 2026-12-06 00:00 UTC)
The mount walker, the device tests and the begun proving test, on c0dc748a5: 3 files, 71 tests, all GREEN. Nothing red.
Its guards were stronger than "begun": (a) words on both towns and the 60-birth corpus, (b) twins, (c) arithmetic,
(d) counter were all written and passing; what was missing was the census rows, the choices, the sample pages, bytes.

## What is built (commits on this branch)
| Commit | What |
|---|---|
| a94b4e23b | F2.3 the chair's choices in DEVICE_CHOICES (own commit); the look pages pin the forms they were drawn with |
| 22fbd12ef | F2.4 the ledger takes the choices and loses its tells; the six census walkers' rows |
| 352d7a519 | F2.5 the four F2 sample pages, rendered from frozen trimmed records of the two fixture towns |

## The chair's choices, as set (`src/design/organic/deviceChoices.js :: DEVICE_CHOICES`)
accent 'b' · measure 'rule' (drawn only where a level is given) · headCase 'sentence' · headOrder 'today' ·
terrainPlace 'particulars' (new; L5; no device reads it yet: the sheet head's adopter will) · total 'none' · transitKey 'dagger'.
The 24 look pages and the five approved pages stay byte-identical: `samples/look/LookPrimitives.jsx` pins the moved
devices to the forms the pages were drawn with (CONFIRMED: re-minted, no byte moved).

## Every changed wording, old -> new (the owner's veto list; on the twin only)
1. Heads in sentence case: "Income Sources" -> "Income sources"; "Trade Profile" -> "Trade profile"; "Food Security" ->
   "Food security"; "Economic Flows (…)" -> "Economic flows (…)"; "Shadow Economy: N% of trade unrecorded" -> "Shadow
   economy: N% of trade unrecorded"; "Custom Supply Chains (…)" -> "Custom supply chains (…)"; "Live Trade Flow" -> "Live trade flow".
2. "Blue = re-exported transit goods" -> "† re-exported transit goods", and a "†" after each re-exported transit good.
3. A level stated once: the Shadow Economy fold's "N%" over "Off-book" is not printed (the head states the share).
4. Kept from F1/F2 (already named in the guard): the fold arrows "▲/▼" (drawn by the sheet); "%" once in the account's
   head instead of after each share; "*" on each import the terrain cannot produce, keyed "Terrain cannot produce".
5. "Total": prints nowhere on Economics now (no total). One preface line for the first-visit callouts: not on this tab
   (the frame's callouts); nothing changed. The rating's graduated rule: Economics has no rating bar (its bars are the
   income shares and the food bar, which became accounts), so no rule is drawn.
Owner-pending at today's form: Food Security's labels and colons (L7); the timeline's kind words.

## NO HUNDRED (the owner's order, the chair's ruling)
MEASURED: the live Economics tab prints NO total of the shares on any page state (EconomicsTab.jsx 413-458: each share in
its bar, no sum line). The "100" the owner saw is the look samples' account total (look-economics-*, look-f1-economics-*:
"Total 100" / "100" under the double rule), frozen as shown. On a one-source town the live tab's single share itself reads
"100%" (look-thorp: one income source); that is a share, kept by ruling 1. The twin prints no total (DEVICE_CHOICES.total
'none'), so no pending entry is needed: live and twin agree. Totals 100 by construction in Economics: Income Sources only.
Not 100 by construction, kept as ruled: Food Security's "Short: N lbs/day" (need less what comes in). Outside Economics,
named only: Power's ruling share bar (76/24 on the audited village; LOOK-AUDIT item 4); not walked further.

## TELLS (the device counter on the twin, the live tab's record beside it), CONFIRMED by the guard (d)
| Town / state | boxes | stripes | pills | bars | sizes | pictographs | shadow/rounded | feigned caps |
|---|---|---|---|---|---|---|---|---|
| city / owner | 0 (live 68) | 0 (42) | 0 (215) | 0 (2) | 1 inline (9) | 0 | 0 / 0 | 0 |
| city / players | 0 (63) | 0 (40) | 0 (206) | 0 (2) | 1 (7) | 0 | 0 / 0 | 0 |
| thorp / owner | 0 (9) | 0 (3) | 0 (6) | 0 (1) | 1 (7) | 0 | 0 / 0 | 0 |
| thorp / players | 0 (9) | 0 (3) | 0 (6) | 0 (1) | 1 (7) | 0 | 0 / 0 | 0 |
The "?" pill (ruled) and the "✦" custom mark (ruled) are counted apart. The four sample pages render this same ledger;
measured in Chromium: four sizes of writing (12.5/15/18/27 at 1440; 12.0/14.0/16.1/21.2 at 390), no sideways scroll at
390, prose at 14 px or more on the phone, labels and the "?" at 12.0 px (the chrome floor).
No sentence under a head saying what the section holds, EXCEPT the live tab's own (named below). No closing summary line.

## Read as machine-made, NOT on the TELLS list: named, not cured
- The status glyphs "✓ Running", "○ Operational", the filter "✓ Productive (N)" (live words; the corpus prints ✓ 95, ○ 138).
- "↔ Trade with neighbours" and "← imported from · → exported to" (arrows as icons; campaign towns only).
- Food security's rows: "imported" and "by arcane provision" as lower-case bold labels, figures "+ 6,638" with no unit
  beside "10,766 lbs/day" (the live stat line's pieces set as account rows).
- "Produced locally": the live tab's forced title case ("Furs And Pelts"), repeating exports (LOOK-AUDIT item 10).
- An italic closing paragraph after nearly every block (the desk lines; LOOK-AUDIT item 8).
- "Live movement on the trade roads: a drift on top of …": a sentence saying what its section holds (campaign only).
- "Contributes to X - N% of income": a hyphen standing for a dash (live words).

## The census rows (the chair's authorisation; the live tab's classification for the same read)
chainPrintSites: PRINT_SITES += the ledger. economyReadModelCoverage: COVERED += the ledger (renders the note leaf);
FROZEN_DEFERRED += economicsView.js (renders nothing). houseDescReader: the ledger { r: 1, a revenue row }.
proseNumerics: baseline += the ledger's 2 rows (`{incomeEntry.percentage}`, line 213, floatInterpolation and
percentToken). institutionLabelSeam and resourceLabelSeam: no row needed (green as they stand).

## Stored figures this work moves (NAMED, not refreshed)
- `tests/lint/.prose-numerics-baseline.json`: +2 rows (above). The file is red on the foundation already (its own
  EconomicsTab rows sit 3 lines off; 3 tests red), and stays red by exactly those.
- `dossierDeviceCeilings.base.json`: untouched (the twin is unrouted; banked only at routing).
- New frozen records: `samples/towns/city.ledger.json` (195,414 B), `thorp.ledger.json` (31,310 B).

## STOP: a seventh walker, `tests/lint/presumedThings.walker.test.js` (awaiting the chair's ruling)
Outside the chair's six, and the twin reds it (the foundation does not). ARM 1: the three food sentences mirrored from
EconomicsTab.jsx :: shortWords into proving/economicsView.js ("A few households still go short, and a bad season would
leave more of them hungry.", "Some households …", "Many households go short, and a bad season would bring real hunger.").
ARM 3: one strip, EconomicsLedger.jsx :: off (the live tab's `revenuesOffTheLists(s).map`). The live tab passes because
the same lines are BANKED rows in `presumedThings.widened.register.json`; the walker's message says "declare the thing on
the line … never add a row". To rule: (A) 4 rows for the twin in the widened register (the live tab's classification;
a shrink-only register grows) or (B) declarations on the line in the twin (a form its oracle does not carry). Neither
done. The STOP message to the chair was REFUSED by the platform before 01:16 UTC ("elevated_session_untrusted_device": this
cloud session may not message a session that has had the owner's computer attached); per the brief the refusal stands
and nothing was tried in its place. This file carries it.

## Gates (CONFIRMED, 2026-12-06, through scripts/gate-tail.sh, one at a time)
- Build: the foundation 38a5a6a41 and this tip built to scratch (`vite build`, no prebuild): 1,192 files each,
  byte-identical (sha256), first paint 0 B. (The hand-over's 1,504 counted another way; not re-measured.)
- tests/design whole: 21 files; the first run red by the kill-list (borderRadius/boxShadow mentions in the ledger's
  unset list: cured, the list no longer names them; the TELLS check now counts rounding only where an edge or ground
  draws it) and then by organicSamples (the F2 pages re-minted for that cure: only the two city F2 pages moved); after
  both: 20 files green on the whole re-run, organicSamples green on its re-run.
- tests/ui whole: 186 files, 1 red: safetyReaderBytes (3,233 surfaces: Overview, Defense, PDF, Foundry). RED ON THE
  FOUNDATION TOO, same 3,233 (run there, before 01:16 UTC): not this work's.
- tests/lint whole: 20 red files = the foundation's 18 (measured here; the hand-over says 19) + economyReadModelCoverage
  (its taxonomy docblock: cured, `economyFreshness.js` names the ledger; the file re-run green) + presumedThings (the
  STOP above). So the tip stands at the foundation's 18 + presumedThings.
- The proving file, the device tests, the mount walker and economyReadModelCoverage after the last edit: 87 tests green.
  The foundation's 18: domainAnyCastBaseline, factLayers, mutationCoverageManifest, negativeAssertionAnchor,
  observedShapeReaders, proseComposed, proseCorpusBytes, proseNumerics, proseWiringCensus, ruinFilterRoster,
  samenessCensus, siteCoherenceRatchet, sovereigntyLightingContract, stablePickIds, tradeListWriters, tuningRegister,
  wiringCensusDeclared, writerReach.
- Named: the filter words are the house's Button; in the app its hover floor (a11y.css, `--sf-btn-bg`) may paint a
  faint fill with the primitive's 4 px rounding under the pointer. Not seen on the sample pages (that sheet is not inlined).

## The chair's ruling "MIRROR ROWS" (received 2026-12-06 02:36 UTC), NOT YET CARRIED OUT: this seat stopped at its context limit
The route: reports to the chair are this session's final output (messages are refused); the same facts go here.
1. presumedThings, (A) on terms: one new reason `after-base: look-twin` in `presumedThings.widened.register.json`
   `reasons` (the text is the chair's: the twin's mirror of a row the live Economics tab holds banked, the same literal
   under `family`, the same strip receiver under `not-a-draw`; banked by hand under the sixteenth chair's ruling of
   2026-12-06 on DOSSIER-LOOK 3's STOP, against the letter of the door's base rule, as record 405's rows; it stands only
   while the twin and the live tab both stand; at the switch the live tab's row leaves in the switch's own commit and this
   row carries the same debt; owed: the line declares through a door when the family's atom has its getter). Four rows
   under it only: the three arm-1 rows for economicsView.js (thing famineToCome, reason, first 120 characters, the rule
   book's own hash) and one strips row for EconomicsLedger.jsx :: off. A PIN arm: red unless every look-twin arm-1 row
   has a live-tab row with the same thing and hash under `family`, and every look-twin strips row the live tab's row with
   the same receiver (in the walker's file if this brief allows, else in the proving file; say which); red first with a
   planted counterpart-less row. Own commit naming the ruling and the counts (the chair reads arm1 4,623 -> 4,626,
   strips 108 -> 109; check). On the owner's list as a register grown by four mirror rows; he may veto.
2. On the twin only, each a declared difference in the words guard and a wording old -> new here: "✓ Running",
   "○ Operational", "✓ Productive (N)" -> the word alone; "↔ Trade with neighbours" -> "Trade with neighbours";
   "← imported from · → exported to" -> "imported from · exported to"; "Contributes to X - N% of income" -> "Contributes
   to X, N% of income"; "Produced locally": the catalogue's case IF the capitals are the display's (they are: the ledger,
   like the live tab, sets `text-transform: capitalize` via .lk-ledger-cap; verify), else name the source. Counted, not
   changed (60-birth corpus): the italic closing paragraphs, the section-describing sentence, Food security's labels (L7).
   Re-mint the four F2 pages; the 5 approved and 24 look pages byte-identical. NOTE: any edit above line 213 of
   EconomicsLedger.jsx moves its two proseNumerics baseline rows (keep them on the printed line).
3. The site-study table, measured in Chromium on the four F2 pages: faces (web or the reader's own), sizes, distinct
   colours and the one meaning of each, glyphs/pictures left, native controls, verbs; counts A1, A3, A6, A8, A10, A16;
   one sentence on A17 (the town's own material versus frame).
4. tests/lint whole (against the foundation's 18) and tests/design whole; report `F2 PROVEN <sha>` (300 words, two tables).

## Next
A fresh seat carries out MIRROR ROWS 1 to 4 above, in that order. The switch stays on the chair's word; no live tab moves.

## The chair's ruling "F2 SHOWN" (received 2026-12-06 05:27 UTC): CARRIED OUT, see "F2 SHOWN, CARRIED OUT" below
MIRROR ROWS 3 and 4 accepted as measured. On the twin only, each a declared difference in the words guard, red first, a
mutant run and restored, an "old, new" line here for the owner's veto:
- A1 THE ROLL'S CASE (the chair's ruling corrected): every "Produced locally" item with its first letter upper case and the
  rest as the catalogue has it (not `capitalize`): live "Grain", "Furs And Pelts" -> twin "Grain", "Furs and pelts". Any other
  roll or list on the twin printing catalogue names that begin in lower case: the same rule, each named.
- A2 THE LONG DASH IN THE HEAD ("Diversified — broad institutional economic base"): a display join -> a colon; a record
  string -> nothing changed, the writer named. Count long dashes on the 60-birth corpus, every fold open, both states, split
  into display joins and record strings.
- A3 FOOD SECURITY'S ACCOUNT (L7, the chair's, the owner may veto): every row label in sentence case with no colon
  ("Production", "Imported", "By arcane provision", "Need", "Short", any other by the same rule); the unit once in the head;
  bare figures; no "+"; no new word, no figure changed, same order, the rule before "Need" kept. Every label the corpus prints
  there, with its count, here.
- B1 factLayers: MIRROR ROWS on MIRROR ROWS 1's terms (the twin's `crime` and `magic` reads banked beside the live rows, a
  reason naming the twin and this ruling; a pin: each twin row has the live row with the same layer and read, at most 2; red
  first; own commit). On the owner's list: six mirror rows.
- B2 mutationCoverageManifest: the entry for tests/design/organicLedgerTowns.test.jsx, a mutant run red and restored; own commit.
- B3 negativeAssertionAnchor: anchor all twelve negatives in tests/ui/organicDevices.test.jsx; no baseline raised; one that
  cannot be anchored without new behaviour is named and left.
- B4 observedShapeReaders: measure and propose (why it counts the two frozen records; what door it gives one). Refresh nothing.
- B5 proseNumerics: named; say only whether the lint has a declared form for a figure in an account's cell.
- B6 sovereigntyLightingContract: named (the owner's signing, at the look's join).
- B7 tuningRegister: measure and propose (which arm, which row, why F2 moved WANT_MAX_WORDS's dependents). Refresh nothing.
- C named for the owner: "Black market · Operational" (status after a middle dot; distinct status words there, counts); the
  italic closing paragraphs (306 / 299).
- D re-mint the F2 pages (5 approved + 24 look byte-identical); tests/design whole; the proving file and its neighbours;
  tests/lint whole against the 18 by name, saying by how many red tests the count inside them falls. Report `F2 SHOWN <sha>`.

## F2 SHOWN, CARRIED OUT (DOSSIER-LOOK 4, 2026-12-06 05:28-06:00 UTC; CONFIRMED unless marked)
The owner's veto list, old (live tab, kept) -> new (twin only), each a named PENDING item of the words guard, red by a mutant:
| Item | Old | New | 60-birth corpus (owner / players) |
|---|---|---|---|
| A1 | "Produced locally": "Grain", "Furs And Pelts" (display `capitalize`) | "Grain", "Furs and pelts" (first letter only, `upperFirst`) | 521 / 521 items; 158 began in lower case, now 0 |
| A2 | "Diversified — broad institutional economic base" | unchanged: the record's own string, written by `src/generators/economy/prosperity.js :: complexityByExports` | 32 / 32 long dashes, all record strings, 0 display joins |
| A3 | "Production: N lbs/day", "+ N imported", "+ N by X provision", "Need: N lbs/day", "Short: N lbs/day" | "Production", "Imported", "By X provision", "Need", "Short", the unit "lbs/day" once in the head, bare figures, no "+" | labels: Production 60, Imported 35, By arcane provision 2, By druidic provision 3, Need 60, Short 19 (each state); 179 figures, all bare; the unit in the head on 60 pages |
- A1: no other roll or list on the twin prints catalogue names that begin in lower case (Exports 490 / 488, Imports 384 / 384,
  the comma lists 1,996 / 1,864 items: none). Mutants (the rule dropped; a colon and a "+" put back) red, restored. 81a27194ad.
- B1 (b0e0bfd02a): factLayers readers += `proving/economicsView.js` `crime` and `magic`, reason "LOOK-TWIN MIRROR …"; readers
  453 -> 455 (ceiling 483). The pin is in factLayers.walker.test.js, red first on the real register, restored byte for byte.
  The READERS failure now names only the foundation's two files. ON THE OWNER'S LIST: SIX MIRROR ROWS (4 + 2).
- B2 (4ebb3886a9): mutation-sweep plant 143 (the thorp record's seed re-labelled) and its manifest entry; run by hand:
  clean 4, planted 1 red + 3 (the expected title once), restored 4.
- B3 (a443d92568): the twelve negatives of organicDevices.test.jsx anchored (8 by expectPresentThenAbsent, 4 by a one-line
  marker naming a positive on the same subject); no baseline raised; none left un-anchored.
- B4 PROPOSAL, nothing refreshed: the instrument admits every `.js|.jsx|.json` under `src/` as a subject
  (`isObservedShapeSubjectPath`), so the two frozen records are execution INPUTS (the provenance classifier names them with
  the foundation's own `city.town.json`, `thorp.town.json`, `warFaith.generated.js`) and their shapes join the corpus
  (files 450 -> 451, 53 -> 54; reads +2; identities +2, +2; counts +2; violations 5 -> 6). It gives a frozen sample record
  no door of its own: the one door is the shrink-only `--write` re-freeze, which "may absorb" input drift. The sixth
  violation cannot be named here: the instrument refuses `--report` while its inputs have drifted (UNVERIFIED which row).
  Proposed: the re-freeze at the look's own join, on the chair's word, the town.json records with them.
- B5 NAMED: proseNumerics has no declared form for a figure in an account's cell; it reads a `*Word` field as a word, and
  a figure passed through `formatCount(...)` is not a numeric call to it (why the food figures bank nothing). Nothing used.
- B6 NAMED: sovereigntyLightingContract's estate count (4,044 against the pinned 3,996) is the owner's signing.
- B7 PROPOSAL, nothing refreshed: arm "the measured tree matches the committed inventory exactly", row
  `src/domain/summary/tonightSheet.js#WANT_MAX_WORDS` (`tests/lint/.tuning-inventory.json`), field `dependents`: the
  importers of tonightSheet.js. `proving/economicsView.js` imports `foodStoresWords` from it (the mirror of
  EconomicsTab.jsx:31), so the twin joins the list; the value (18) and its digest did not move. Proposed: re-freeze the
  dependents at the switch, in the switch's commit.
- C NAMED FOR THE OWNER, NOT BUILT: "Criminal supply chains" prints its status after a middle dot ("Black market ·
  Operational") where device 9 sets the clerk's word beside the name: owner pages "Operational" 5, "Transhipment hub" 1
  (2 distinct words); players' pages 0 (hidden). The italic closing paragraphs: 306 / 299 on 60 of 60 pages.
- D GATES (06:00 UTC, at a443d92568, through scripts/gate-tail.sh, one at a time): tests/design whole 21 files, 251 green;
  the proving file, the device tests, the mount walker, economyReadModelCoverage, organicLedgerTowns: 5 files, 91 green;
  tests/lint whole: 18 red files, the foundation's 18 by name, and 38 red tests, the foundation's 38 by name (3,446 green,
  one more: B1's pin). The count of red TESTS falls by 0; by CONTENT inside them F2's debt falls by three files' worth
  (factLayers' twin lines, mutationCoverage's organicLedgerTowns, negativeAssertionAnchor's organicDevices, its foundation
  eight with it); left, named above: observedShapeReaders (B4), proseNumerics (B5), sovereigntyLightingContract (B6),
  tuningRegister (B7). The four F2 pages as re-minted at 81a27194ad; the five approved and the 24 look pages byte-identical.
- NEXT: the switch stays the chair's word, after a security reader has read the twin on a players' page and the owner has
  seen the pages. WAITING.
