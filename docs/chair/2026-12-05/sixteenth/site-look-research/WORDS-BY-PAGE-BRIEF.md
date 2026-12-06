# Words and content, one kind of page at a time: the brief for three readers

You are one of three readers in a study that compares one product's own website ("house", "ours") with other tabletop-game and worldbuilding sites. Ours is a generator of fantasy towns: a visitor makes a town with no account, reads it as a dossier, and may keep it in a library, share it in a gallery, look things up in a compendium, place towns on a realm map, and pay for a tier.

Everything you need is on disk under `/home/user/wt/site-look/` (a plain folder, not a git checkout). You make no web request, run no git command, install nothing. You write only inside `/home/user/wt/site-look/tables/cross/words-by-page/` (create it if it is not there), and only the files named in section 4. You change no existing file.

## 1. Why this is being done

The owner asked, in his own words:

- "have you also taken look at what content/words/language was used per each page to compare to what is in ours as well as what was ommitted that you would have suggested? all of this as relevant and appropriate to us?"
- "and what is ommited is also important as well so we don't give too much detail which wuold be noise"
- "Give more weight , appropriately, to your measurements to the more popular, stress tested, and relevant used websites and apps."
- "overall be holistic and comprehensive taking the best of what our peers are doing and reconciling it with the themes that we have already built in."

What exists already compares the sites as wholes (the verb for making, the name of the made thing, the voice, the words on main buttons) and counts words per page. What does not exist is a reading of what each kind of page SAYS and LEAVES UNSAID, laid beside our page of the same kind. That is your job. You read; you do not design. A roadmap written by someone else decides what changes.

## 2. What is on disk

- `tables/site-weights.tsv`: every site's class and weight, and in the column `same_job_as_our` the kinds of page on which that site does the same job as ours. Its first line states the rule. Class 1 is 1a and 1b together (seven sites: D&D Beyond, Roll20, Paizo, DriveThruRPG, World Anvil, Foundry, Inkarnate).
- `tables/anatomy-pages.tsv`: one row for each captured page (447 rows; columns `site`, `page_type`, `width`, `words`, `avg_sentence`, `you_per_1000`, `we_per_1000`, `ctas`, `cta_first_words`, `headings_n`, `nav`, and more). Read its header line.
- `<bucket>/anatomy.jsonl` in each of `official-a`, `official-b`, `worlds`, `makers`, `second`, `added`, `house`: the raw record for each page. Under `a.language` it holds `headings` (the texts, up to 40), `ctas`, `ctaFirstWords`, `nav`, `placeholders`, `labels`, `terms`, and the counts; under `a.controls` the selects, inputs and tabs. `<bucket>/manifest.tsv` names each capture and its address.
- `tables/controls-all.tsv` and `house/CONTROLS-INVENTORY.md`: each control's label, its choices, their order, the word for "any" or "random", the help beside it.
- `tables/look-all.tsv`: what was noted by eye for each site (columns `voice`, `button_verbs`, `names_for_things`, `microcopy_samples`, `dropdown_habits`, `leaves_out`).
- `tables/closeups-all.tsv` and each bucket's `closeups/`.
- The pictures: `<bucket>/NN-site-kind-1440.png` and `-390.png` (whole pages; some are many screens tall), and a smaller copy of each in `<bucket>/view/`. Ours also has `house/view-tall/`. Read a picture with the Read tool. A whole-page picture of a tall page is shrunk when read and its small text goes soft: when that happens, cut it into bands of about 1,600 px with a short script (python3 with PIL if it is present, or `node` with playwright's `chromium` showing the file and taking clipped screenshots) and write the bands only under `/tmp/claude-0/s/272501939186/scratchpad/words/<your group>/`.
- `CHAIR-VIEWING-NOTES.md`: what the study's lead saw first hand on seven sites that were not captured by machine (World Anvil, DriveThruRPG, Roll20, D&D Beyond's help pages, Fantasy Name Generators, Notebook.ai, Obsidian Portal). There are no pictures of those pages here. Use the notes; mark every cell that rests on them "lead's notes"; where the notes do not say, the cell is "not seen".
- `reading/R5b-needs-and-page-rules-checked.md` (section 3, the rules for each kind of page that survived a check against primary sources; section 4, what game masters say they need) and `reading/R6-type-colour-icons-words-controls.md` (sections 5 to 7: wording, controls, leaving things out).
- `tables/cross/` (README.md first): the tables already made. `words.md`, `left-out.md`, `journey.md`, `generator-controls.md`, `page-kinds-by-site.md`. Follow their house style.
- Ours: `house/INVENTORY.md` (every page of ours and its states), `house/ASSETS-INVENTORY.md` (our verbs and names), `house/MEASURES.md`, `house/LAW-NOTES.md` (the design rules already ratified for our site).

Do not open `house/MAKING-CLAIMS.md`, `house/own-words-*.json` or any `*.mjs` under `house/scripts/`: they are outside this job.

## 3. The method

For each kind of page in your group:

1. Fix the checklist of topics BEFORE you read the pages. Start from R5b section 3's rules for that kind of page and from the usual run a redesign would propose for it. Write the checklist down first. For each topic, record your own default before reading: would a usual redesign add this to such a page, yes or no. Then, as you read, add a topic when two or more sites carry one that is not on the list, and mark it "added while reading". Never drop a topic.
   Examples of topics, to show the grain wanted (not a full list):
   - Home: what the opening line does (names the thing, names what the visitor gets, tells the visitor what to do, greets, a slogan); a line under it; a main button and its words; a second button; a strip of steps ("how it works"); a grid of features; pictures of the product in use; quoted praise; counts of users or things made; a row of marks or partners; prices or a pointer to them; a questions list; news or recent changes; a closing band that repeats the main button; the maker named.
   - Prices: names of the tiers; price per month; a yearly choice; a table comparing tiers; a "most chosen" mark; what the free tier gives, said plainly; a trial; how to cancel or get money back; a questions list; quoted praise; tax or currency note; who to write to.
   - Sign-up and sign-in: how many fields; sign-in through another service; password rules said before the mistake; a line about terms; a list of gains beside the form; "no card needed"; a box to tick for letters.
   - Create (a generator's form): a sentence above the first control; how fields are labelled (a noun, a question, an instruction); help beside fields; whether defaults are said; choices in plain words or in-world words; the word for "random" or "any"; the words on the main button; the name of the fold that hides the rest; presets.
   - Output (the made thing): how the title is formed; the names of the sections; labels and units of figures; how much is prose and how much is figures; the words on the acts (save, export, share, make again); notes of caution.
   - Library, account: the words of an empty state; what each row says; the words on acts; the words on sorting and filtering; the names of account sections; the words around deleting.
   - Gallery or browse: a line of introduction; names of filters; what each card says; counts; empty states.
   - Help and guide: how it is ordered (kinds, a search box, questions); how titles are formed (a question, "how to", a noun); a start-here page; a way to write to someone; length.
   - Reference or compendium: how an entry's title is formed; an opening line; cross-references; tables.
   - About: the maker named; a story; why it exists; who to write to.
   - Legal: a plain summary on top; the date it was last changed; length; who to write to.
   - Dead-address page: what it says (plain, an apology, a joke in the game's voice); the address that failed, printed or not; the ways out it offers; a search box.
2. Read every captured page of that kind on every site, ours included: the record in `anatomy.jsonl` first, then the picture from top to bottom. A topic is ABSENT on a site only when you have read that site's page of that kind whole and it is not there. A page you could not read whole is "not seen". A site with no captured page of that kind is "no such page". Neither counts as absent, and neither enters a share.
3. A site counts once for each kind of page. Where a site has several pages of one kind, a topic is present if any of them carries it; say which.
4. Give every count three ways: class 1 alone (n of the class 1 sites looked at), all sites weighted, and all sites counted alike. The weighted share is the sum of weight × relevance over the sites where the topic is present, divided by the same sum over the sites looked at. Relevance is 1 where `same_job_as_our` names that kind of page for the site, and 0.5 otherwise. Beside each topic also give "same job" as n of m: the sites whose relevance is 1.
5. Quote other sites only in short lines: a heading, a button, a label, at most 15 words each. Never copy a page's text. Our own words may be quoted freely.
6. Check two cells of every table by hand against the raw record and the picture, and say which two.

## 4. What to write

For each kind of page, one file `tables/cross/words-by-page/<kind>.md`, at most 700 words outside its tables, in this order:

1. Pages read: site, class, weight, relevance, capture, and how it was read (record and picture; record only; lead's notes).
2. Table A, what the page says: one row for each site (ours first, then class 1a, 1b, 2, 3): the opening line quoted, what it does, the main button's words, words on the page, the topics in the order they appear.
3. Table B, topic by topic: one row for each topic: your default (a usual redesign would add it, yes or no); class 1 present, n of m; weighted share; all alike share; same job, n of m; ours (present with our words, or absent).
4. Table C, the small words, where the kind of page has any: field labels and their form, placeholder used as a label, help lines, the wording of choices, the word for "random", empty states, error lines, person and tense, numerals and units. Ours beside the class 1 habit and the same-job habit.
5. Table D, one thing under several words: where ours names a thing differently from the class 1 majority or from the same-job majority (sign in or log in, prices or plans, create or generate, and the like): the thing, their words with counts, ours.
6. Four lists for our page, each line with its three figures:
   - Ours says it; the large sites leave it unsaid (to weigh for cutting).
   - The large sites say it; ours leaves it unsaid (to weigh for adding). List a topic here only where the same-job sites carry it too, or give the reason it bears on a town generator. Where it does not bear on us, put it under "not ours" with one line of reason.
   - A usual redesign would add it; the large sites leave it unsaid (considered and left out).
   - Ours and the large sites agree (keep).
7. What could not be read, and why.

And one file for your whole group, `tables/cross/words-by-page/<group>.tsv`: every row of every Table B, with columns `page_kind`, `topic`, `default_would_add`, `class1_present`, `class1_looked`, `weighted_share`, `all_share`, `samejob_present`, `samejob_looked`, `ours`, `ours_words`, `list` (cut, add, left-out, keep, not-ours), `note`. First line a comment naming the sources.

## 5. Rules that bind every line

- One subject is closed by the owner and stays out of your work altogether: how any site's pictures, film or text were made, by machine or by hand, and anything a site says on that. It is not a topic, not a row, not a suggestion, for any site, ours included.
- Our house decisions that stand, so a line that goes against one is marked "the owner's" and nothing is proposed: no icons; the "?" help marks; the mark in the footer; the painted artwork; a town with no account.
- Not seen is not absent. No value is guessed. A cell you cannot fill says why.
- Plain writing. Short sentences. No long dashes, no arrows or other decorative marks, no bold label ending in a colon, no heading that the next line repeats, no list of three made for rhythm, no "not x, but y" turns, no stock praise words. Write "about" for approximate figures. Table headings in sentence case.
- Stop reading new pictures when your context reaches about 250,000 tokens. Write up what you have and name what is unread.

## 6. Your last message

At most 300 words and one table: for each kind of page in your group, the strongest fact for cutting, the strongest for adding, and the strongest for "considered and left out", each with its three figures. Then what you could not read. No instructions to the lead, no praise, no summary of method.

## 7. Added while you were starting: the economy of words (the owner's new goal)

The owner's words: "and a new goal, the mininum amount of words to get the point accross balancing and blending appropriately (emulating from our peers) precision, narrative impact, resonance, literary devices, etc etc tec."

So each file gains a Table E and two lists, and its limit grows to 900 words outside tables.

Table E, economy and craft. One row for each site whose page you read by picture (ours, class 1 and the same-job sites at least):

- words on the whole page, and on the first screen where the record gives it (the record holds `firstScreenChars`; give characters if that is all there is);
- the opening line's length in words;
- points: how many distinct things the page tells or offers the visitor (a claim, an instruction, an offer, a fact the visitor can act on), counted from the picture; then words for each point (words divided by points). For ours, list the points by name;
- devices: every line that does more than state. Name the device (a figure of speech, a pairing or contrast, alliteration, rhyme, a pun, an in-world voice, a question put to the visitor, a concrete image, a number used for effect), quote the line (15 words at most), and say where it sits: the opening line, a section heading, the body, a label, a button, an empty state, an error line, the name of a thing. Count devices on the page. A list of three made for rhythm, a "not this, but that" turn and a stock praise word are counted too and marked "stock";
- the working words: of the buttons, labels, prices and error lines on the page, how many are plain and how many are dressed.

Under the table give, each three ways (class 1 alone, weighted, all alike) and ours beside them: the opening line's length at the median; words for each point at the median; devices on a page at the median; and the share of pages with a device in the opening line, in a section heading, and in a button or label.

List for ours, line by line. Mark every heading and block of our page as one of: carries a point alone; repeats a point made elsewhere on the same page (name the other line); carries none. Give the words in each group. The last two groups together are "words that can go without losing a point": give the total and the share of the page.

List, "the best lines seen". At most five for each kind of page: lines on other sites that carry the most in the fewest words. For each: the line, the site, what makes it work in one short sentence, and whether its manner suits a town generator's site. You do not rewrite our lines; that comes later, in front of the owner.

The group's `.tsv` gains a second block with one row for each Table E row.
