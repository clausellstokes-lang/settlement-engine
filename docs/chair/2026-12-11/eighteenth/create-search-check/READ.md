Commit read: f9894f8f90082dff0329dbf4306afc465ad5854a (the Create lane `lane/site-page-create-2026-12-08` at its tip as the chair read it by name at 17:52 UTC on 2026-12-11).

# CREATE SEARCH CHECK 1: an independent read of the owner's search

A reader of the eighteenth chair, on `lane/site-page-create-check-2026-12-11` cut at that commit, reading from 17:55
to 18:30 UTC on 2026-12-11. This file is the only thing pushed. No source, no test, no fixture and no stored record was
changed. Every probe and every plant ran in scratch outside the tree and was not committed ("a probe of my own, not
pushed"). The three rows that do not hold went to the chair at 18:16 UTC; the chair ruled on them in its E-39 points 6
and 7 (judged below).

THE SEARCH, AS READ: under "Institutions, services and trade" (Create, "Designer mode", at a desk) one field, "Search
institutions, services and goods", filters the folds Institutions, Available Services and Trade Dynamics. Six commits
built it: 9443eeb7d (the shared fold's driven form), 78308608e (2a, the filters moved out unchanged), 44ea5f708 (2b, the
one field), 89571cab1 (3, the field held in view), 705d933aa (4, groups that hold a match stand open), 3cad534f8 (the
echo commit). The tip also holds 940cec16a (Available Services' insides on the sheet), which my measures include.

HOW I RAN THINGS: tests by name through `sh scripts/gate-tail.sh`; the lane's browser cases under a scratch config that
points the runner at this container's Chromium, traces off, against the e2e dev server; my own probes in that Chromium
against a production build of this commit (`vite build --mode e2e`, served by `vite preview`), 1440 by 900, a stand-in
member by the e2e build's mock sign-in (no real account), at the form's own size ("random", all sizes) unless named;
the plants in a detached scratch worktree of this commit, each file restored and its sha256 shown equal after.

## THE VERDICTS, ROW BY ROW

| row | verdict | what I ran |
|---|---|---|
| S1 one field | HOLDS | `sectionSearch.test.jsx` 14 passed, 2 skipped (the walks), 18:00 UTC: the field's arm (name, place, folds shut, before the first fold, no positive tabindex), the cross-tree arm (for each of the pin's nine texts, each fold's rows by name, its bulk figures and its Forced pill equal the pin), no input inside any fold. THE PIN'S PROVENANCE: re-made by its own tool `tools/sectionSearchMeasure.sh` on the tree before the search (934b5fc4d), each text typed in each panel's own box: byte-equal to `tests/fixtures/sectionSearchBase.json` (sha256 0d360585...). In the browser (a probe of my own): Tab from the field reaches the Institutions fold first, Shift+Tab the section before; the three folds shut at rest. |
| S2 the counts | HOLDS with each panel's filter at "All"; DOES NOT HOLD with a filter pressed | 28 texts typed (a probe of my own): every fold's line equals what the fold shows (Institutions' cards, Available Services' houses, Trade's goods with its lists opened); no count with no text (the arm, and the probe after clearing). WITH A FILTER PRESSED: "guild" typed, one row forced in Institutions and one in Available Services, each panel's "Forced (1)" pressed: the lines say "30 matches" and "23 matches" over one card and one house of four services. The count hooks read the filter at "All" (2a); the filter is the panel's own state. Ruled since: E-39 point 7 (c). |
| S3 the folds and the groups | DOES NOT HOLD in two cases; the rest HOLDS | (i) THE RETURN (a probe of my own, all three folds): open a fold and a group in it, type a text with no match in that fold, clear: the fold returns open with every group shut (Institutions' "Adventuring", Available Services' "Academy of magic", Trade's "Export Goods"). The same when the fold is shut by hand while "guild" stands, and when a text with no match is only passed through ("xy", then two Backspaces). A fold draws its panel only while open; the panel keeps its groups, its filter and Trade's two lists in its own state; a text with no match shuts the fold (2b) and the state is lost with the panel. (ii) TRADE: under every text tried, Trade opens with its count and its two lists, Export Goods and Import Goods, stand shut. HOLDING: every group drawn in Institutions and Available Services opens for every text tried; a fold shut by hand stays shut while the text stands; typing and clearing fast end at rest; every group opened by hand, then "a", then cleared: as before; the arms of points (7), (8), (A), (9), (C) green. Ruled since: E-39 point 7 (a), (b). |
| S4 what counts as viewed | HOLDS | the arms "ruling (d)" and "points (10) and (12)" green; no analytics in either panel, the strip or the fold's file but the fold's own first-opening press (read). |
| S5 the field held in view | HOLDS | `e2e/create-search-held.spec.js` 4 of 4 at this commit, 18:21 UTC. Mine, on the production build: with every Institutions category open (the section 13,969 px) the field stood at the header's bottom (40.8 px) at every step sampled; 120 Tabs and 120 Shift+Tabs through Institutions' cards: no card came to rest under the field. At 390 the notice stands and no field is drawn. |
| S6 every key's echo | HOLDS on the median, by my own method | my figures below (the browser's own trace), beside the builder's; `e2e/create-search-echo.spec.js` 2 of 2 at this commit. The line itself has no arm: see S9. |
| S7 what the search must not touch | HOLDS today; "nothing is stored" is NOT PROVEN by the arms as the suite runs them | THE WALKS at this commit (each end read through a file): `CREATE_ADVANCED_REQUESTS=1` on `sectionSearch.test.jsx -t "point \(6\)"` (the census's walk with "guild" in the field): 2 passed, exit 0, 18:01:54 to 18:04:54 UTC; on `createAdvancedCensus.test.jsx`: 4 passed (4), exit 0, 18:04:55 to 18:14:05 UTC, the expectation unedited: no request moved, free or paid, with or without a text. THE BULK BUTTONS: the cross-tree arm's figures (Force All and Exclude All write 232, 874 and 16 rows whatever the text; Reset empties). NOTHING STORED, in the browser (a probe of my own): the storage keys and the address are the same after "guild", "zzqx" and "Clear search". THE PHONE: the probe above and the held spec's (5). |
| S8 a person without a mouse or without sight | NAMED (no guarantee was given beyond the name and the order) | a probe of my own; what a person meets is listed under MY PROBES. |
| S9 the proofs bite | for S1, S2, S3 (as built), S4, S5 and S7 (bulk, requests, phone): YES; for S6's line and S7's "nothing stored": NO; for S3's return and Trade, and S2 with a filter: no arm exists | my plants below. |

## THE ECHO: MY FIGURES BESIDE THE BUILDER'S

MY METHOD: the browser's own trace (Chromium's timeline events), not a clock in the page. Each key is sent by the input
protocol without waiting on the page; its echo runs from the key's dispatch on the page's main thread to the END of the
first frame's paint work on that thread after the key's input event (the frame that shows the letter, the counts and
the folds: checked frame by frame in the page). Production build of each tree, 1440 by 900, one warm-up and ten runs,
medians with the worst run in brackets, ms. The builder's figures are its STATE's (its clock: the key's time stamp to a
task queued from the next animation frame; its tip 3cad534f8, mine f9894f8f9, which adds 940cec16a).

| case | builder: today 48b27d2ed | builder: 3cad534f8 | mine: today 48b27d2ed | mine: f9894f8f9 |
|---|---|---|---|---|
| K1 "a" from rest | 44.8 (73.4) | 52.4 (106.4) | 58.3 (84.0) | 61.5 (80.5) |
| K2 "a" | 45.1 (59.7) | 45.2 (58.2) | 53.1 (64.5) | 51.1 (54.8) |
| K2 "b", about 80 ms after "a" | 77.6 (104.0) | 78.3 (89.2) | 96.1 (121.7) | 94.1 (131.5) |
| K3 the two panels opened by hand, then "a" | 20.1 (24.0) | 26.3 (27.8) | 22.1 (24.5) | 22.4 (24.8) |
| K4 every group opened by hand, then "a" (not in the ruling's measure) | | | 57.6 (60.6) | 43.5 (65.5) |
| recorded: the last key to the groups standing open, K1 / K2 / K3 / K4 | none open | 240 / 155 / 188 | none open | 115 / 106 / 65 / 131 |

READ: every median of the ruling's cases is under 100 ms at this commit, and equal to the tree before commit 4 within
the machine's noise: the echo commit did what it said. The second key is near the line by my clock on BOTH trees (3 of
10 runs over 100 at this commit: 104.7, 102.2, 131.5): it is the one field's own cost, not commit 4's or the echo's.
K4: in the key's own frame all 276 groups opened by hand stand SHUT, and they reopen about 131 ms later; before
commit 4 they stayed open. A person who had opened every list sees the list fold up and open again on the first letter.

## MY PROBES (on the production build; none pushed)

| probe | what a person meets | a fault? |
|---|---|---|
| a leading or trailing space: " guild", "guild ", " guild " | 29 / 20 / 1, 14 / 18 / 1 and 12 / 15 / 1 matches, against 30 / 23 / 3 for "guild": a space at the end drops about half | not by the rows: each panel's own rule (ruling (c)) never trimmed |
| capitals: "GUILD", "Guild" | the same as "guild" | no |
| several words: "merchant guild", "guild hall", "guild  hall" | matched as one phrase: 3 / 2 / 0, then 0 / 2 / 0, and a double space finds nothing | not by the rows (the rule kept); the owner may expect words |
| marks: ( [ * \\ ? + . ^ $ \| | plain text, never a pattern: "(" finds 46 / 58 / 2 (the size marks in names), "." 282 / 253 / 1, the rest nothing; no error | no |
| letters outside the Latin alphabet (é, Ñ, 城, Ж, an emoji, a combining accent) | "No matches" in each fold; no error | no |
| 2,000 characters | "No matches"; the field keeps the text; no error | no |
| one space | every row that holds a space: 282 / 265 / 57 | no |
| typing fast, clearing fast, a burst of "gu" and two Backspaces six times | ends at rest; with "guild" every drawn group open | no |
| a filter pressed with a text | the count says the whole list's matches, not what shows | S2, sent; ruled |
| the size changed while "guild" stands (village, city, metropolis) | the counts follow the size (Trade 0, 1, 0: its fold shuts and opens); the field keeps its text | no |
| every group opened by hand, then "a" | the groups fold up for about an eighth of a second, then reopen | not by the rows (ruling E-16 (b) opens after the paint); a jump a person sees |
| typing in the held field from deep in Available Services' open list (60 per cent down) | the field stays at the top, but the page shrinks under it: the matches stand about 9,200 px above the window and the section's end is at 119 px; the person must scroll up to see them | not by S5's words; a person may not expect it |
| S8: the field | a plain text box named "Search institutions, services and goods" (its placeholder); no search landmark | NAMED |
| S8: the order of focus | the fold before the section, the field, "Clear search" (only while a text stands), the Institutions fold | NAMED, as guaranteed |
| S8: what is said | no live region on the page: a change of a count or of what opens is said to no one; each fold's count is part of its spoken name ("Institutions 30 matches"), heard only on reaching it | NAMED |
| S8: the groups | Available Services' houses say "collapse" or "expand" and carry their open state; Institutions' categories carry none (a ▲ or ▼ only); Trade's two lists carry none | NAMED (before the search too) |
| S8: Escape and "Clear search" | Escape does not clear; "Clear search" pressed by the keyboard clears and the focus drops to the page (the button leaves), the next Tab going on to the Institutions fold | NAMED |

## S9: MY PLANTS (each in the scratch worktree of this commit, each file restored, its sha256 equal after)

| plant | row | the arm run | result |
|---|---|---|---|
| Institutions' rule loses its description clause | S1 | "commit 2a" and the cross-tree arm | RED (2 failed) |
| the count words printed with no text | S2 | "point (3)" | RED |
| Available Services counted by services, not houses | S2 | "commit 2a" | RED |
| a fold's hand choice overridden by the count while the text changes | S3 | "point (3)" | RED (2 failed) |
| the first key wipes the houses opened before the text | S3 | "point (9)" | RED |
| the search's opening of a fold sent as viewed (another direction) | S4 | "ruling (d)", "points (10) and (12)" | RED at (10); (d) alone stayed green, it reads only the "expand" calls |
| the field 12 px under the header | S5 | the held spec's (1) (2) (3) | RED |
| the field's layering taken out | S5 | the held spec's (1) (2) (3) | green, and rightly: every hit test still reached the field, so nothing broke |
| every key's render 150 ms slower while a text stands | S6 | the echo spec (1), (2) | GREEN: the order holds, the line has no arm |
| Trade's Force All writes only the goods the text shows | S7 | the cross-tree arm | RED |
| a press in Available Services keyed otherwise while a text stands | S7 | the "guild" walk, `CREATE_ADVANCED_REQUESTS=1` | RED (2 failed, free and paid) |
| the typed text written to local storage under one key on every key | S7 | "points (5) and (6)", "points (10) and (12)"; then the whole file; then the arm alone | GREEN, GREEN (14 passed), RED alone: the arms compare the keys' names only, and storage carries over between the file's tests, so a key an earlier test wrote is already in the "before" list |
| a phone drawn as a desk | S7 | "on a phone" | RED |

The builder's plants (thirteen of commit 4, three of the echo commit, seven of commit 3, nine of 2b) are their STATE's
and were not re-run. NOT PROVEN, however true today: S6's 100 ms line (no arm reads a time) and S7's "nothing is
stored" in the suite's own run. S3's return after a shut fold, Trade's lists and S2 with a filter have no arm: no arm
walks them.

## THE CHAIR'S RULINGS I MET

- E-16 point 3 and E-23 point 3, THE ECHO: right in aim, and the build meets it on the median. Blunt in two places.
  (1) It asked for an arm of the ORDER only, so nothing holds the 100 ms: my plant added 150 ms to every key and both
  echo arms stayed green. (2) Its measure leaves out groups opened by hand (O had measured that case at 81 and 85 ms):
  there the build now folds every open group up for a moment on the first key. Reading the line on the median (E-23)
  is fair and checkable; the worst runs it keeps matter, since the second key's worst runs pass 100 on both trees by my
  clock. The clock is the main thread's: a figure of work done, not of light on the screen.
- RULINGS (a) TO (e) OF THE CREATE N START FILE: (a) held (the phone, probed). (b) held: the shared fold's file is
  changed by commit 1 only. (c) held, and it carries each box's plain rule into the one field: a trailing space, a
  phrase of several words and a double space all behave as one literal text, which a person may not expect from a
  search field. (d) held exactly, and it is the thing a person is likeliest to misread: with "guild" showing 30
  institutions, Force All forces every institution of the size. (e) followed.
- RULINGS (A) TO (C) OF THE CREATE O STATE: (A) right and held by arms. (B) followed here. (C) right, but built only
  for a category hidden inside a grid that stays mounted; it does not hold when the fold itself is shut (S3 (i)).
- E-39 POINT 7, ON MY THREE ROWS (read on the record at 18:29 UTC): (a) right, and its arm for each of the three panels
  is what was missing. (b) right; Trade's two lists show the same goods, so with both open each good is listed twice,
  as Expand All already does. (c) right that the count must be of what shows, but its last clause sets a trap: a fold
  whose OWN filter hides every match would say "No matches" and shut, hiding the pressed filter that caused it, so a
  person reads "no guild institutions" where 30 exist. Worth weighing: a fold whose matches only its filter hides stays
  as the person left it, or its words name the filter (a word change, the owner's).

## FOR THE OWNER (in a person's words)

WHAT WORKS: one field finds across institutions, services and goods at once; each list's count says how many match
and is right; the lists with matches open and those without shut; the categories and houses that hold a match open
by themselves a moment after you stop typing; each letter shows as quickly as before they did; the field stays at the
top while you work down a long list and never covers a row you reach with the keyboard; nothing is saved, nothing your
town is made from changes, and the phone is unchanged.

WHAT DOES NOT (sent to the chair and ruled for the next builder): (1) clearing the search can lose what you had opened:
if your text shut a list, or you shut it while searching, clearing brings that list back with everything inside shut
and its filter reset; (2) in Trade Dynamics the matching goods stay inside two shut lists, one press away; (3) with a
"Forced" or "Excluded" filter pressed, the count is of the whole list, not of what you see.

WHAT YOU MIGHT NOT EXPECT: a space at the end of a word drops about half the matches; several words are found only as
one exact phrase; "Force All" and "Exclude All" still act on the whole list, not on what the search shows; searching
from deep inside a long list leaves the matches above you, out of view; if you had opened every list by hand, they
fold up for a moment on the first letter and open again; a screen reader is not told how many match, and Escape does
not clear the field.

## WHAT I DID NOT READ
- The insides of Available Services and Institutions as drawn on the sheet (unit (e2), Create Q's (e3)) and section
  (f): builders' work, not the search's. I read the panels' code only where it decides what a text shows or opens.
- The 120 lines of `InstitutionalGrid.jsx` that nothing mounts (E-26 point 4): their head only.
- The lane's STATE outside "## SITE-PAGE CREATE K" to "## SITE-PAGE CREATE P", and inside those only what each commit
  says it built, measured and left (by search, as briefed). The pictures were not looked at.
- `tests/helpers/createCensus.js` and `createAdvancedCensus.test.jsx` were run, not read line by line; the census
  expectation (1.4 MB) was not read. The builders' own plants were not re-run.
- No other page, no paper, no gate beyond those named here, no whole-directory run, no browser other than Chromium.
