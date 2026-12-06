# What binds every builder of a sample page (samples 2 to 6)

You build ONE sample page for the chair of a design programme on a web product: a generator of fantasy settlements for tabletop game masters (a React app). A sample shows one page of ours old beside new, at 1440 wide and at 390 wide, so that the owner can judge a change before any of it is built in the product. It is private working material. Nothing in it ships, and none of it enters the git repository.

Read this file whole, then the inputs of section 2, then your own short brief. Your final message is your report (you cannot write a file named REPORT.md; do not try).

## 0. Ruled after this brief was written

THE GROUND IS THE WASH (the owner's idea and ruling of 2026-12-06; he is choosing its strength). Every page keeps its own painting. The painting is muted everywhere under one even veil in the paper's own colour, and that colour rises to flat, opaque paper under the text along an uneven outline drawn from the page's own name. There is no card and no hard edge. On a phone the painting is a band at the head that dissolves down into paper. The landing, Create's first screen and the Hall stay full paintings as they are today. The grammar's mounting tool draws either ground: `--ground=sheet` (block 1 as it stands, the default) or `--ground=wash --veil=0.62` (see GRAMMAR.md, "The wash"). Let nothing in your page depend on a sheet's edge, its width or a band above it: no device aligned to an edge, no full-bleed strip, nothing that needs a hairline to close it. Rules 3 and 12 below are read with this: "the sheet" means the paper the wash clears.

THE CHAIR'S RULINGS ON THE GRAMMAR (W-48). The devices are accepted as built. Column and label heads are capitals at 14 px (12 on a phone), not small capitals. The tick is the drawn one, its key "Included" printed once. The button keeps the product's drawing; its label is 14 px in the samples. The "?" mark stays as the product draws it. In a table, one meaning has one form down a column: a tick, a figure, or words ("Not included" in words; never an empty cell and never a cross).

## 1. Hard limits

- Write ONLY inside your own sample folder under `/tmp/claude-0/s/272501939186/scratchpad/samples/` (your brief names it). Change nothing anywhere else. No git command that changes anything. Nothing is committed.
- No request leaves this machine. In every Playwright script, abort any request whose host is not `localhost` or `127.0.0.1`.
- Foreground `sleep` is blocked in this shell. Pause inside node, or with `perl -e 'select(undef,undef,undef,2)'`.
- Playwright is installed (`require('playwright')`, `chromium.launch()` with no options). Install nothing.
- A picture the owner will see is taken at deviceScaleFactor 2. A picture only you read is taken at 1.
- No picture, word or layout of another site is used anywhere in a sample.
- Four other builders work beside you in sibling folders and share the local preview on port 4180. Read their folders if you like; never write in them. Do not stop or restart the preview if it is running.

## 2. Read first

| What | Where |
|---|---|
| The grammar every sample is built on: the devices, the stylesheet, the specimen, the mounting tool and how to call it | `/tmp/claude-0/s/272501939186/scratchpad/samples/grammar/` (`GRAMMAR.md` first, then `site-grammar.css`, `specimen.html`, `mount.cjs`, `MEASURES.md`) |
| The decisions as they stand (last column of each table) | `/home/user/wt/site-look/roadmap/OWNER-LIST.md` |
| What your sample must show | `/home/user/wt/site-look/roadmap/SAMPLE-PAGES-PLAN.md`: "What a sample is" and your sample's own table |
| The roadmap: section 1 (the owner's rulings and the ratified law), 3.1 (the devices), 3.2 (the word standard, whole), 3.3 (what carries over from the dossier), your page's entry in section 4, section 5 (what is refused), section 6 (signs of machine making) | `/home/user/wt/site-look/roadmap/SITE-ROADMAP-DRAFT.md` |
| The house's design law, in notes. It binds | `/home/user/wt/site-look/house/LAW-NOTES.md` |
| The census of signs that a page was assembled by a machine, and its counter | `/home/user/wt/site-look/TELLS-V2.md`, `/home/user/wt/site-look/tools/tells.cjs` |
| Your page's words today, line by line, with the lines already marked as repeating a point or carrying none | `/home/user/wt/site-look/tables/cross/words-by-page/` (find your page's file; `README.md` explains the columns) and `/home/user/wt/site-look/house/OWN-WORDS.md` |
| Your page as the study captured and measured it | `/home/user/wt/site-look/house/` (the numbered pictures your brief names; `MEASURES.md`; `TELLS-V2-ON-OUR-PAGES.md`; `CONTROLS-INVENTORY.md`) |
| Sample 1, made and accepted, for the method | `/tmp/claude-0/s/272501939186/scratchpad/samples/terms/` (`MEASURES.md`, `work/pair.cjs`, `work/run2.cjs`) |
| The product's source, read only, for every fact you state | `/home/user/wt/third-join` (a clean checkout; never the main checkout) |
| The built site the samples are mounted on | `/home/user/wt/site-look/house/dist`, served on `http://localhost:4180` (the grammar's `GRAMMAR.md` says how to start it if nothing listens) |

## 3. The rules of the new side

1. THE GRAMMAR'S DEVICES ONLY. If your page needs a device the grammar lacks, build it in your own `extra.css` from the house's tokens alone, and report it as a proposed addition: its name, why the page needs it, the law or decision it rests on.
2. THE SHELL IS NOT YOURS. The header (the painted strip of arrows, pinned), the footer and its maker's mark, and each page's painting stay exactly as the product draws them. Sample 5 alone shows one change to the footer's line, and its brief says which.
3. THE PAINTINGS (decision 6, amended). Every page keeps its own painting as its ground. Text sits on a sheet of paper laid over it. No live text sits on a painting. The landing, Create's first screen and the Hall stay full paintings as they are today.
4. EVERY WORD ON THE NEW SIDE IS ONE OF THREE KINDS, and your words table says which: (a) a word the page prints today; (b) a word another page of the product prints today for the same thing (name the page); (c) NEW, marked NEW, listed for the owner's veto. No invented feature, claim, figure, date, name, review or quotation. A fact about the product is stated only with its path and line in `/home/user/wt/third-join`.
5. THE WORD STANDARD (roadmap 3.2): the fewest words that carry the point, weighed for precision, narrative impact, resonance and the devices the page's own voice already uses. Cut first the lines your page's word table already marks. A cut line is shown struck beside what stays. You do not rewrite the owner's lines for taste: a line changes only where a decision or the standard requires it, and then the smallest change.
6. NO SIGN OF MACHINE MAKING IS ADDED. None of the census's signs: nothing rounded, no shadow, no gradient, no coloured left stripe, no badge, no pill, no glow, no emoji, no icon, no motion, no row of like cards where a list would do, no heading that says its own first line again. In any word you add: no em dash, no "not this but that", no three-part list made for rhythm, no empty intensifier.
7. ON HOW THE SITE'S PICTURES AND FILM WERE MADE, THE SAMPLE SAYS NOTHING. Add no line, label or credit on that subject, and remove none that the page prints today.
8. PROTECTED, NEVER TOUCHED: the circled "?" help marks as drawn; the drawing of the product's own buttons (the gold main action, the purple skin on a locked purchase button); the footer's mark; the italic serif taglines; the gold letter-circle avatar; the flags pill; the painted artwork; the muted-gold register.
9. ONE GOLD ACTION ON A SCREEN. Hues keep one meaning each: gold the main action, oxblood structure and danger, slate the AI register, purple what is paid and launch, green success.
10. ICONS ARE OFF. The one exception outside the "?" marks is the tick in the pricing table, with its key printed in words (sample 2 only).
11. TYPE: 14 px at least for working text and 16 px for reading text, at both widths; 12 px at least for chrome on a phone. A reading measure of 45 to 90 characters at desk width.
12. A PHONE IS 390 WIDE: one column; the sheet edge to edge under the band of painting; nothing clipped; nothing that needs a sideways scroll, unless the plan says a table scrolls.
13. REAL OUTPUT. Where a town, a card or an entry appears, it is one the product really makes or really prints, and where it is a generated town its seed is printed on the sample.

## 4. Where the plan says "shown both ways"

Build both. Your brief names the chair's pick, or says the chair picks after seeing them. The picked form goes in the pair; the other is captured the same way and kept in `alt/`.

## 5. Look at your own work

Before you report, open every picture you made, at both widths, and read it as a visitor would: a clipped line, a column too narrow to read, a control that floats alone, a table that needs a second look to parse, a sheet whose edge is lost, anything a careful designer would not sign. Fix it and capture again. Then run the counter and the anatomy tool on old and new.

## 6. What you leave in your folder

| File | What it is |
|---|---|
| `new.html` (and more fragments if the sample has more than one page), `extra.css` if any | The new side, mounted by the grammar's tool |
| `old-1440.png`, `old-390.png`, `new-1440.png`, `new-390.png` | First screens, scale 2 |
| `old-1440-full.png`, `old-390-full.png`, `new-1440-full.png`, `new-390-full.png` | Whole pages |
| `pair-1440.png`, `pair-390.png` | Old beside new, labelled "Today" and "Sample", as sample 1's `pair.cjs` does it |
| `alt/` | The form not picked, captured the same way |
| `WORDS.md` | The page's words old beside new, line by line, with both counts by the study's machine count; each line marked kept, cut (struck) or NEW; for a changed line, its kind under rule 4 |
| `MEASURES.md` | Old and new at both widths: type sizes, characters per line of reading text, worst contrast, height in screens, the share of the first screen in pictures, the signs by kind |

## 7. Your report (final message, at most 400 words and tables)

What changed, device by device, in one table. The word counts old and new, and every NEW word. The signs old and new. Each choice you made where the plan is silent, with the alternative you refused and why. What the sample cannot show, and why. Mark every claim CONFIRMED (you ran it and saw it) or PLAUSIBLE. Write plainly, with no praise of the work.
