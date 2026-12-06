# Words by page: the checker's digest

Checked on 2026-12-06 against `WORDS-BY-PAGE-BRIEF.md`, `tables/site-weights.tsv`, `tables/anatomy-pages.tsv`, the records and the pictures. Bands cut for checking are in `/tmp/claude-0/s/272501939186/scratchpad/words/check/`.

## a. The folder

- One `.md` for each kind of page (18): home, pricing, signup, checkout, onboarding, account; creator, output, library, map, share; help, reference, browse; about, legal, error, other (the roadmap and change log sit in `other.md`).
- Four `.tsv`, one for each reader's group: `arriving` (the first six kinds), `making` (the next five), `looking-up` (help, reference, browse), `standing` (about, legal, error, roadmap). Block 1 is every Table B row, block 2 every Table E row.
- Each `.md` runs: pages read; Table A to E; our page line by line; the best lines; four lists; what was not read. Corrections sit at the foot of each file changed.
- This file digests them. Figures are given as class 1 present of looked; weighted share; all alike.

## b. Each kind of page

"Can go" is the words on ours that repeat a point or carry none. Lines read "topic (class 1; weighted; all alike)".

Two counts of the large sites' words exist and must not be mixed. The column "class 1 median words" below is the readers' own count of the pages they read line by line, from records, pictures and the lead's notes. The roadmap's budgets (its section 3.2) use the machine count of every captured page of the kind, 1440 wide, each site once (`tables/anatomy-pages.tsv`), which is the same counter that counted our own pages and so the like-for-like measure. Where the two differ: prices 609 here and 564 there; sign-up 114 and 279; browse 659 and 1,150; help 301 and 377; a bad address 181 and 233; the made thing 870 and 1,396; about 703 (World Anvil, by notes) and 895 (Paizo, by machine). Home (474), reference (2,014) and legal (2,613) agree.

| kind | ours, with words | class 1 median words | can go | cut, two strongest | add, two strongest | considered and left out |
|---|---|---|---|---|---|---|
| home | Welcome landing, house/01, 1,175 (02 signed in 1,172; 49 the same page lower, 1,175) | 474 | about 150, 13% | opening line a contrast that names nothing (1 of 6; 0.32; 5 of 12); "Sign in" beside the main button (1 of 5; 0.42; 7 of 13), the owner's | a grid of features (5 of 6; 0.90; 11 of 12), the form the owner's; opening line names the thing (3 of 6; 0.48; 11 of 19) | strip of steps (1 of 5; 0.16; 1 of 9); maker named (0 of 5; 0.08; 1 of 9) |
| pricing | Pricing, house/18, 759 | 609 | about 95, 13% | how the site makes money (0 of 3; 0.40; 5 of 9); one-time buys and credit packs at length (2 of 4; 0.43; 4 of 10) | tax or currency note (4 of 4; 0.91; 8 of 10); yearly choice (4 of 5; 0.86; 10 of 12) | quoted praise (0 of 3; 0.00; 0 of 9); a trial (1 of 3; 0.30; 2 of 9) |
| signup | Auth modal 21, 257; Sign-in page 22, 77; Register page 23, 60; Reset password 24, 74; Verify email 25, 52; Email confirmed 26, 48; Set new password 27, 49 | 114 | 15 of 193 counted, 8% | gains beside the form (1 of 6; 0.18; 3 of 12); label and placeholder in the same words (no peer figure) | a line about terms (4 of 4; 0.77; 7 of 10); password rules before the mistake (2 of 4; 0.42; 4 of 10) | "no card needed" (1 of 5; 0.14; 1 of 10); the no-account path on the form (0 of 5; 0.00; 0 of 10) |
| checkout | Checkout success, house/20, 60 | 180 (Paizo alone) | 13 of 40 counted, 33% | heading said twice (no peer figure); title "Purchase Complete" (no figure) | price or total (0 of 1; 0.25; 1 of 2); a way back (0 of 1; 0.25; 1 of 2) | safety of payment (0 of 1; 0.00; 0 of 2); refund line (0 of 1; 0.00; 0 of 2) |
| onboarding | none of ours; Create first screen, house/03, 207, stands in | 999 | 10, 5% | limits of free use said (0 of 2; 0.00; 0 of 3); opening of 9 words against 3.5 | links to rules or help (2 of 2; 0.91; 3 of 4); no second line | numbered steps (0 of 1; 0.00; 0 of 2); video or tour (1 of 2; 0.56; 2 of 3) |
| account | Account page 29, 121; data 30, 322; subscription 31, 210; menu 28, 214 | no peer page | 29: 10, 8%; 30: 15, 5%; 31: 15, 7% | no peer figure | no peer figure | no peer figure |
| creator | Create first screen 03, 207; Basic configuration 05, 274 (04, 204; 06, 396 not set out) | 368 | 03: 10, 5%; 05: 32, 12% | time stated (0 of 2; 19%; 2 of 10); numbers on sizes (0 of 2; 16%; 3 of 10) | one randomise-all control (0 of 2; 45%; 6 of 11); reroll for one field (1 of 2; 48%; 5 of 10) | a named fold (0 of 2; 42%; 5 of 10); sentence above the first control (1 of 2; 29%; 3 of 10) |
| output | Generated dossier, house/08, 525 | 870 | 48, 9% | kind and figures in the title (0 of 3; 21%; 3 of 11); ratings in words (0 of 2; 7%; 1 of 10) | source or author named (4 of 4; 62%; 7 of 13); place in a chain of places (1 of 3; 29%; 2 of 11) | share act (0 of 2; 11%; 2 of 10); contents or tabs (1 of 3; 32%; 4 of 11) |
| library | Library 09, 78; Library sample 10, 224 | no peer page | 09: 4, 5%; 10: 40, 18% | no peer figure | no peer figure | no peer figure |
| map | Realm, house/11, 237 | no class 1 page | 30, 13% | words of an empty state (none; 0%; 0 of 3); legend in words (none; 0%; 0 of 3) | map titled with its name (none; 60%; 2 of 3); save or export (none; 80%; 2 of 3) | help on the page (none; 40%; 1 of 3); the "?" is the owner's ruling, not weighed; search (none; 40%; 1 of 3) |
| share | Public dossier frame 52, 499; Party link view frame 53, 467 | not counted (lead's notes only) | 52: 27, 5%; 53: 11, 2% | button to make your own (0 of 1; 0%; 0 of 5); who can see it (0 of 0; 0%; 0 of 4) | maker named on 52 (2 of 2; 95%; 5 of 6); a filled description (2 of 2; 95%; 5 of 6) | export on the shared page (0 of 0; 18%; 2 of 5) |
| help | About: Practical Guide, house/35, 2,543 | 301 | about 520, 20% | plans and prices on help (1 of 4; 15%; 12%); how it works underneath (1 of 3; 38%; 43%) | search (7 of 7; 95%; 93%); date updated (4 of 4; 74%; 57%) | numbered steps (1 of 2; 44%; 29%) |
| reference | Compendium overview 12, 85; section 13, 1,429; entry address 14 (shows a section), 325 | 2,014 | 14: 8, 3%; 12: 21, 25% | count of entries (0 of 3; 0%; 0%); selling on the page (1 of 3; 35%; 40%) | linked cross-references (2 of 3; 87%; 80%); contents list (2 of 3; 63%; 50%) | facts as label and value (0 of 3; 35%; 40%); tables (1 of 3; 35%; 40%) |
| browse | Gallery list 51, 224 (17 empty, 146); Gallery hub 55, 172 | 659 | 51: 16, 7% | a date on each card (0 of 4; 11%; 17%); votes and views on each card (0 of 4; 22%; 33%) | pages or "load more" (3 of 4; 83%; 83%); maker on the card (3 of 5; 68%; 67%) | one-line description on the card (0 of 4; 12%; 20%) |
| about | What this Is 34, 2,896; Founders' Hall 36, 227; First Hundred 37, 146 | 703 (World Anvil, lead's notes) | 34: about 490, 17% | comparison with rivals (0 of 1; 0%; 0%); how it works, nine parts (0 of 1; 20%; 25%) | maker named (1 of 1; 82%; 78%), the owner's to decide; when it began (1 of 1; 60%; 50%) | counts (0 of 1; 13%; 12%); photographs (0 of 1; 40%; 38%) |
| legal | Terms 39, 1,077; Privacy 40, 887 (Covenant 41, 251; Bounty 42, 226 not set out) | 2,613 | 39: about 105, 10%; 40: about 80, 9% | what is never collected (0 of 1; 36%; 50%); a version number (1 of 2; 30%; 25%) | terms: licence to use (2 of 2; 100%; 100%); privacy: plain summary (1 of 2; 63%; 60%) | contents list: terms (0 of 2; 0%; 0%), privacy (0 of 1; 18%; 25%) |
| error | none: an unknown address lands on Create, house/44, 207 | 181 | no notice to cut | landing silently (1 of 7; 10%; 9%) | says plainly the page is not there (5 of 5; 88%; 84%); the number 404 (4 of 5; 70%; 71%) | apology (1 of 5; 13%; 11%); report link (0 of 4; 9%; 12%) |
| other | Roadmap, house/38 (typed "about"), 343 | 824 (Foundry) | about 20, 6% | button to the product (0 of 1; 0%; 0%) | dated entries (3 of 3; 100%; 100%); a label for each entry's kind (3 of 3; 90%; 67%) | a way to follow (0 of 1; 30%; 50%); ask for a feature (1 of 2; 38%; 40%) |

## c. Economy of words

Class 1; weighted; all alike; ours. "none" means no page of that kind was read by picture.

| kind | opening line, words | words for each point | devices on a page |
|---|---|---|---|
| home | 3; 5; 5; ours 11 | 59; 62; 62; ours 90 | 5; 6; 6; ours 15 |
| pricing | 3; 3; 4.5; ours 1 (11 with the line under it) | 102; 86; 67; ours 47 | 4; 4; 3.5; ours 13 |
| signup (register) | 2.5; 2; 2; ours 3 | 24.5; 15; 12; ours 15 | 0; 0; 0; ours 1 |
| checkout | 4; 4; 4.5; ours 5 | 180; 180; 95; ours 20 | 0; 0; 1; ours 0 |
| onboarding (Create 03) | 3.5; 3; 3; ours 9 | 129; 69; 69; ours 21 | 4; 2; 2; ours 6 |
| account (29, 30, 31) | none; ours 1, 3, 2 | none; ours 20, 54, 19 | none; ours pooled over three pages, not comparable |
| creator (03) | 4; 4; 3.5; ours 9 | 45; 29; 28; ours 21 | 4; 2; 2; ours 6 |
| output | 2.5; 2; 2; ours 8 | 56; 25; 25; ours 24 | 1.5; 1; 1.5; ours 10 |
| library | none; ours 1 and 1 | none; ours 8 and 28 | none; ours 1 and 4 |
| map | none; 1; 1; ours 5 | none; 29; 18; ours 17 | none; 0; 0; ours 3 |
| share (52) | none; 6; 6; ours 1 | none; 75; 58; ours 36 | none; 0; 0.5; ours 7 |
| help | 3; 2; 2.5; ours 3 | 7.5; 7.6; 9.4; ours 30 | 1; 1; 1; ours 16 |
| reference (14) | 4; 2; 2; ours 3 | 123; 100.5; 112; ours 13 | 1; 1; 1; ours 2 |
| browse (51) | 3.5; 3; 3; ours 1 | 25; 20.5; 20.5; ours 11 | 1; 2; 2; ours 1 |
| about (34) | 6 (lead's notes); 2; 2; ours 10 | none; 61; 61; ours 97 | none; 5; 5; ours 20 |
| legal | 4; 3; 3; ours 3 and 2 | 186; 130; 101; ours 98 and 99 | 0; 0; 0; ours 2 and 2 |
| error | 3; 3; 3; ours none | 11.5; 10; 10 (notice words); ours none | 1.5; 1; 1; ours none |
| roadmap | 2; 1; 1; ours 5 | 20; 20; 40; ours 34 | 0; 0; 0.5 to 1; ours 9 |

## d. Ten best lines

| line | site | why |
|---|---|---|
| "All prices in USD. Taxes may apply." | Inkarnate | two facts a buyer needs, six words (seen in the picture) |
| "Free to start. No credit card required." | Inkarnate | removes two fears beside the button |
| "Build and explore without registering." | D&D Beyond | the no-account promise in five words, at the form (seen) |
| "The roadmap is not a promise of features guaranteed to release." | Roll20 (lead's notes) | sets the reader's expectation in one plain sentence |
| "Optional, leave blank for random name" | Fantasy Town Generator | optional, the default and random in six words |
| "Wealth (1 poor to 3 rich)" | Orani | the label carries both ends of its scale |
| "Bad Axweiler is the capital of the province of Arden." | Kanka | rank and place of a town in one sentence |
| "It looks like we rolled a natural 1 on our "Find" check." | Foundry | owns the fault in game terms, no blame |
| "Privacy at a Glance" | LegendKeeper | names a summary before the detail |
| "No filters applied" | Paizo | a state in three words |

## e. Mismatches

### Corrected in place

| file, line | what was wrong | old | new |
|---|---|---|---|
| pricing.md, s.1, Table A, Table B, s.9, s.10; arriving.tsv | Fantasy Grounds' prices page (added/30) was called discarded; on the chair's word it was read and added (class 2, weight 2, relevance 1) | 16 rows' weighted, all-alike and same-job figures; full table at the foot of pricing.md | for example a yearly choice 0.85; 9 of 11 became 0.86; 10 of 12, a table comparing tiers 0.52; 5 of 11 became 0.48; 5 of 12 |
| pricing.md, s.7 | "Payments are not available in local mode." prints only on the local build | carries none; can go about 94 (none 17) | not counted; about 88 (none 11), still 12% |
| home.md, Table E, s.7, s.9; arriving.tsv | opening lines miscounted | ours 12, Roll20 8, Kanka 11, "four times" | 11, 7, 10, "nearly four times"; medians unchanged |
| help.md, reference.md, browse.md, Table B | 9, 6 and 6 stray rows repeating Table E; every cell agreed with Table E | stray rows | deleted |
| help.md, our page line by line | blocks marked "carries a point alone" add to 1,798 | about 1,900; 21% | about 1,800; 20% of 2,543 |
| other.md, Table E medians | weighted words a point: Foundry (20) holds two thirds of the weight | about 30 | about 20 |
| signup.md, Table A | reset page words against `anatomy-pages.tsv` | about 50 | 74 |
| about.md, s.6 and Table E | wording, on the chair's word | the sentence on unmarked words; "in scope" | "About 276 words in two blocks were left unmarked; they stay as they are."; "marked" |

### Ruled by the lead and applied

Each change is recorded at the foot of the file changed, with old and new.

| file, line | what was found | what the lead ruled, as applied |
|---|---|---|
| help.md:157 | a row in the table of our devices | a row was withdrawn on the lead's word; devices on our page 17 (6 stock) became 16 (5 stock), in help.md, `looking-up.tsv` and table c; one line of ours was left unmarked and stays as it is |
| creator.md:106; making.tsv:19 | the reason given for a "not ours" line | a row was withdrawn on the lead's word; the reason now reads "ours explains the tool on About and in the Guide, not beside the controls" |
| map.md:73 | the "?" help mark on the cut list | off the cut list; on keep as the owner's ruling, not weighed; "Help" beside it not proposed for cutting; can go 31 became 30 |
| home.md Table B; arriving.tsv:12 | a grid of features "left-out" against 5 of 6 class 1 | list "add (form the owner's)", with the lead's note |
| reference.md:91, :101 | facts as label and value on two lists | considered and left out only; ours keeps them |
| making.tsv:20; output.md | "title is the name alone" read the reverse way | restated as "the title carries more than the name (kind, figures)": 0 of 4; 10%; 2 of 14; same job 1 of 6; ours present; cut |
| making.tsv, 24 rows | empty list column | filled from each `.md`; "none" with a short reason where the `.md` lists the topic nowhere |
| share.md; browse.md | StartPlaying at relevance 0.5 | relevance 1; all 16 share rows moved (largest: report 25% to 40%, tags 38% to 50%, date 80% to 73%); the weighted opening-line median 1 became 6 words; browse rows do not move (see "Not settled") |
| creator.md; onboarding.md | house/03 read two ways | one count: 10 points, 21 words a point, 6 devices (1 stock), 5 plain and 1 dressed working words, can go 10 of 207 (5%) |
| pricing.md; about.md; other.md; error.md; onboarding.md | footer links not counted | "present: footer only" for a contact or help topic; who to write to (pricing) and a way to write (about) moved from add to keep |
| legal.md:5; about.md:5 | medians over unlike pages of ours | the sentences are deleted |
| account.md | three pages pooled | page by page: 121, 322 and 210 words; 6, 6 and 11 points; 20, 54 and 19 words a point; can go 10, 15 and 15; devices and working words pooled, not comparable |
| output.md:33, :150 | a mean over towns of all sizes | medians for each size from `house/TOWN-WORDS.md` table A1, thorp 3,004 to metropolis 24,041 |
| other.md, Table E | devices all alike given as 1 | 0.5 to 1, by how Obsidian's two pages join |
| pricing.md | the third card left out | "Surveyor" ("AI · EARLY ACCESS") added to the tiers and the line by line (75 words); can go 88 became 95 (13%); points 14 became 16; words a point 54 became 47 |
| help.md:3 | a figure the brief does not hold | the sentence is deleted |
| signup.md:114 | a line printed by the local build only | not counted; can go 22 of 200 became 15 of 193 (8%); sign-in page points 7 became 6 |

### Not settled

- Browse and StartPlaying. The writer's site-by-site marks for browse are not saved. Every browse row can be rebuilt with StartPlaying left out, and the price row only that way, so the relevance change moves no browse figure. This rests on that test, not on the marks.
- Output.md now holds two rows in one sense: "the title carries more than the name" (0 of 4; 10%; 2 of 14) and "kind and size beside the name" (0 of 3; 21%; 3 of 11). Their site sets differ; both stand as ruled.
- House/03, ruled by the lead after this pass: can go stands at 10 of 207 (5%). The first 6 words of the opening are the set-up of its contrast, a device and not a point; whether the contrast stays is the owner's, the same question as the landing's opening line. If it goes, can go is 16 (8%).
- About.md's topic is "a way to write, in the body". Under the footer rule it reads present, footer only, so the name and the cell do not quite agree.

### Checks that held

- Rule 1. Every share is given three ways where a peer was read; "not seen" and "no such page" stay out of shares in every file. Relevance matches `same_job_as_our` everywhere, StartPlaying now included. No quote from another site runs past 15 words; the longer quotes found are all ours. Lines touching the no-account town, the "?" marks and the painted artwork are marked the owner's.
- Rule 2. All 249 Table B rows in the four `.tsv` were tested against the sites each file lists: for every row a set of looked and present sites exists that gives its class 1, all-alike, same-job and weighted figures. Rows rebuilt by hand: pricing names of the tiers (25.5 of 28.5), a trial (6 of 18), a questions list (11 of 18); onboarding greeting, visitor sorted, links to help; checkout what is bought, ways to pay, a way back; creator account need, sentence above, sizes carry numbers; share maker named, date, report act; map titled, scale, count placed; reference path, source cited, contents list; legal T summary, T version, P never collected; roadmap kind label, line on what it is not, search box. Every Table B row in the `.md` files agrees with its `.tsv`. Medians in every Table E were recomputed; only the roadmap's weighted words a point failed. Home, signup, output, browse, help, about and error rest on the site-set test and the medians; account and library have no shares.
- Rule 3. Every word total for our pages agrees with `anatomy-pages.tsv` at 1440, save house/24 (corrected). Five claims of ours or more were checked in each file, by record (headings, buttons, labels, placeholders) or by picture (house/01, 09, 14, 18, 24, 39, 51, 53). All held except the pricing tiers line, now ruled above.
- Rule 5. Class 1 claims at the head of the cut and add lists, checked: Inkarnate tax note and yearly switch, Foundry contact and USD total, D&D Beyond's "Build and explore without registering." and its per-card dice, D&D Beyond's 404 page (plain line, faint 404, joke, no home link in the notice), all by picture; D&D Beyond "ANNUALLY", Roll20 "User Testimonials", Roll20's sign-in offer on the dice roller, both "Goblin" titles and "CREATE NOW", Paizo's and Inkarnate's help search, Roll20's "Table of Contents", D&D Beyond's "CREATE HOMEBREW MONSTER", Roll20's "Page Not Found.", Paizo's "Children Under the Age of 16", Foundry's release headings, by record; World Anvil's about page and Roll20's terms and roadmap lines against `CHAIR-VIEWING-NOTES.md`. All held. Foundry's help date and its legal version line were not checked: the records lack them.

## f. Not read, across all files

- No peer page at all: account, library, our password pages, a filled cart or a finished purchase, any peer empty gallery.
- Behind sign-in or refused: Roll20's app and library, World Anvil's world form and library, Kanka, Inkarnate, Nexus and Notebook.ai forms and libraries, Inkarnate's gallery and map editor, LegendKeeper's shared page, StartPlaying's help, Obsidian Portal (block page), D&D Beyond's character sheet and checkout, DriveThruRPG's checkout.
- Not captured: D&D Beyond, Roll20, Foundry and Inkarnate about pages; Roll20, Inkarnate and LegendKeeper map pages; four class 1 reference pages; Azgaar's home; Fantasy Name Generators' main home; Kanka's roadmap.
- Broken or not measured: Campfire's prices, about and legal pages; Alchemy's universe, help and creators form.
- Cut at 6,000 px: our home tail (canon, gallery, Founding Worlds, closing band), D&D Beyond, Roll20, Kanka, LegendKeeper and Obsidian homes; D&D Beyond terms; Foundry and Obsidian change logs; Fantasy Grounds' prices footer.
- Record only: Paizo, Azgaar, Eigengrau and many class 2 and 3 pages, so none of them counts as absent.
- Lead's notes only: World Anvil, DriveThruRPG, Roll20 (pricing, help, legal, change log), D&D Beyond help, Obsidian Portal, Notebook.ai, Fantasy Name Generators.
- Ours not captured or not read: the purchase modal and Stripe's page; the Security, Messages, Support and Preferences sections; the Realm's terrain (refused at http), so its scale, compass and names; our error captures 33, 48 and 50; Create 04 and 06 and the content studio 16; Covenant and Bounty line by line.
- Canvas text the record does not count: Watabou. Text in its own pane: Obsidian help.
- Fantasy Grounds has no Table E row; pricing medians leave it out.

## g. Plain defects on our pages

| defect | capture | confirmed |
|---|---|---|
| "1 votes" on a card | house/51, 55 | yes, picture of 51 |
| "Thorp" in the Compendium, "Thorpe" in the gallery chip, the Create sizes and the Guide | house/13, 14 against 51, 28, 35 | yes, pictures of 14 and 51; record of 28 |
| page title "Purchase Complete" over the heading "We couldn't verify this dossier" | house/20 | CONFIRMED: the chair read `src/lib/routes.js` line 162; the heading is in the record. The tab's title was not read in a live browser. |
| "Back to sign in" and "Back to Sign In" on one page | house/24 | yes, picture |
| "Go to Sign In" and "Go to sign in" | house/25, 26 | yes, pictures and records of 25 and 26 |
| "Shared with the players by A game master." with a capital A | house/53 | yes, picture |
| one tier called "Wanderer" on its card and "Free" in the table | house/18 | card seen in the picture; table not looked at |
| "2.4k Population" in the frame and "2,392 pop." in the dossier below | house/52 | yes, picture of 52 |
| three names for the subscription page: "Manage subscription & credits", "Subscription", "Subscription & Credits" | house/28, 29, 31 | yes, records of 28 and 29 |
| sign-out on the account page, absent from the account menu | house/28, 29 | yes, records |
| the help page has three names: title "Practical Guide", heading "The Keeper's Handbook", footer "Guide" | house/35 | from MEASURES.md:146; not looked at |
| five names for the link sent by mail ("sign-in link", "secure link", "confirmation link", "fresh link", "recovery link") | house/22 to 27 | yes, pictures of 22, 24, 25 and 27 |
| label and placeholder in the same words, "Email address" | house/22 | yes, picture of 22 (also "Password") |
| a terrain error line written for a developer | house/11 | capture only: the picture shows it, and the capture's http caused it |
| a row date written "Dec 6, 26, 12:09 AM", a two-figure year (seen by the checker) | house/09 | yes, picture |
| delete in the library is a bin with no visible word (it bears on "no icons", the owner's) | house/09 | yes, picture |
| a footer or header band drawn across the middle of tall captures | house/14, 18, 51 | seen in the pictures; may be the capture, not the live site |

Caveat: "Payments are not available in local mode." (house/18) is printed by the local build only and does not show on the live site.
