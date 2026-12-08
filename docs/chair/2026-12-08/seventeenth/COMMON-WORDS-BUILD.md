# COMMON TO THE THREE WORDS BUILDERS (wave 1 of the site's rebuild; the seventeenth chair)

Read after `COMMON-REBUILD.md` (beside this file), which binds you whole. You BUILD THE NINE WORDS RULINGS in the
product, each of you on your own pages, and nothing else: no layout, no size, no colour.

1. **WHAT IS RULED.** `docs/chair/2026-12-05/sixteenth/site-look-research/words/RULED-1.md` to `RULED-9.md` on the
   record. A ruling points at the tables a seat wrote (`NOT-AI.md`, `SIGNS-*.md`, `KILL-LIST.md`, `PLEDGES.md`,
   `PAGE-*.md` beside it): the table gives each row's file, line, old and new; the ruling says which rows are accepted,
   amended, cut, withheld, listed or sent by message. WHERE THEY DIFFER THE RULING HOLDS. `WORDS-RULES.md` binds every
   line: read it whole first. Read whole every ruling that names a file of yours, and its table's rows for your files.
2. **YOUR ROWS** are every ruled row whose file is on your pages (your start file lists the pages), from ALL NINE
   rulings. Make your own list first, by script over the tables, and put its count in STATE: ruling, row id, file,
   mark. A row whose file is on no one's list, or on two, is sent to the chair at once in one line.
3. **A ROW IS BUILT ONLY IF ITS "OLD" STILL STANDS.** The tables read the product before the doors and before three
   lanes of small repairs joined. For each row: the old text is found where the table says, or, where the line
   moved, by its own words. If today's text is neither the old nor the new, the row is NOT GUESSED: list it under
   "MOVED" with what stands now and which lane changed it (`git log -S`), and go on. If today's text is already the
   new, count it as standing.
4. **NOT BUILT, AND LISTED** (COMMON-REBUILD point 8): rows that need a fact only the owner holds (the Kickstarter link
   and its state; the currency he charges in; whether a founder was shown a line); rows marked his word, his fact or
   his pick where the ruling records no pick of the chair's; rows ruled "by message"; DOOR ROWS (a line the ruling
   gives to the doors, or a line behind a closed door); a line of the dossier.
5. **A BUILDER'S CONDITION IN A RULING IS PART OF THE ROW.** Where a ruling says a row is accepted on a condition the
   builder reads first (for one: RULED-9's SE1 and FW3), you read it, say what you found, and build or cut as the
   ruling says.
6. **THE PINS MOVE WITH THEIR LINES**, in the same commit: the copy tests (`tests/copy/*`), `tests/lint/
   errorCopyBaseline.test.js`, the locale parity, any test that quotes the old line. A baseline that counts lines is
   moved only by what your rows change, and you say the figure before and after. A pin that holds a line for a reason
   the ruling did not see (a legal or a safety test) is a STOP on that row, not a re-pin.
7. **THE LEGAL PAGES**: only the sentences `RULED-5.md` rules, and no other character. The seat REBUILD-GUARD 1 pins
   the legal text character for character; if its pin has joined when you build, you re-pin in the same commit; if
   not, say in STATE exactly which sentences changed so that it can.
8. **THE MAILS AND ANY TEXT INSIDE `supabase/`**: you change no file there and rebuild no bundle. A ruled row that
   lives there is listed under "SERVER TEXT" with its file and line: the joiner's lane takes it at the final tree.
9. **RETIRED PAGES** (`RULED-4.md`: `/covenant` and `/bounty`): the redirects, the sitemap, the prerender list, the
   footer and every link to them move together, by the tests that hold routes (`tests/build/prerenderRoutes.test.js`,
   `sitemap.test.js`, `metaShell.test.js`). This is the one place a words builder changes a route; it belongs to
   WORDS-BUILD B alone.
10. **COMMITS**: one commit a ruling for your pages (or a page, where a ruling is large), by explicit paths; each
    names the ruling and the count of rows. Nothing but strings and their pins in a commit.
11. **PROOF**: for every page of yours, by the proof tool when it has joined (COMMON-REBUILD point 9): text changed
    only where a row changed it; no pixel moved on a page you did not change; words before and after. Until it has
    joined, a script of your own that prints each changed string's file and line beside its row id.
12. **YOUR REPORT**: per page, rows built / standing already / moved / not built (by reason); words before and after;
    the pins moved; then the owner's list (STATE holds it whole; the report gives its size and its five largest
    changes in his terms).
