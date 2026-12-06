# The website study: what is filed here, and what is not

Written by the sixteenth chair at 03:13 UTC on 2026-12-06. The roadmap this study feeds is not written yet; this folder is the evidence it will stand on.

## The order

The owner asked for a study of the whole website outside the dossier: Pathfinder, D&D Beyond, World Anvil, Kanka and other game sites, a decent sample, each of our pages against its counterparts, the customer's whole experience, and what the others leave out as well as what they include. He added: the same fidelity as the dossier's study; fonts, colour, iconography, images, graphics, use of language, dropdown selections and other controls; the best of what our peers do reconciled with the themes we have already built; and no sign of having been constructed by a machine.

## How the pages were seen

Two ways, one set of instruments (`tools/tells.cjs` counts candidate signs of a machine-made page; `tools/anatomy.cjs` measures faces, sizes, colours, pictures, icons, words and controls).

1. **The study's own automated browser**, logged out, honest about what it is. 447 pages on 21 sites and on our own site, 436 of them measured, 612 native select menus and 673 control rows recorded. A refusal from a site was final and was never worked around.
2. **On the owner's computer, on his order**, for the sites that refused: one ordinary browser window with a clean profile, one page at a time, logged out, nothing pressed, each site's robots file read first. 80 page views on seven sites. Three sites were left out because their own files or pages shut out automated readers (Kassoon, Owlbear Rodeo, Pathbuilder 2e). One was ended after two block pages (Obsidian Portal).

## What is here

| File | What it is | Standing |
|---|---|---|
| `CHAIR-VIEWING-NOTES.md` | What the chair saw first hand on the seven sites that refused the automated browser: page by page, with counts, what is worth taking, what is not, and what each leaves out | Stands. Every count is the instrument's; what the eye confirmed is said in words |
| `reading/` (seven files and a README) | Reading passes: users' own voices, the refused sites at second hand, signed-in areas from help pages, the list of machine-made signs checked against practitioners, needs and page rules, rules for type, colour, icons, words and controls | See `reading/README.md` for how far each can be leaned on |
| `tables/anatomy-sites.tsv`, `anatomy-pages.tsv` | The measurements, one row a site and one row a page, from the automated pass | Stands as measured |
| `tables/anatomy-sites-first-hand.tsv` | The same measures for the seven sites viewed on the owner's computer | Stands as measured |
| `tables/controls-all.tsv`, `controls-native.tsv` | Every control recorded: select menus with their options, sliders, switches, custom dropdowns | Stands as measured |
| `tables/look-all.tsv`, `closeups-all.tsv` | The rubric rows and close readings from the capture passes | Stands; scored only on what was in the picture opened |
| `RUBRIC.md`, `ANATOMY-BRIEF.md` | The briefs the capture and measuring passes worked to | Method record |
| `TELLS.md` | The list of machine-made signs, version 1 | SUPERSEDED by `TELLS-V2.md` |
| `tools/` | The instruments | As used. `tells.cjs` is now version 2; version 1 is `tells-v1.cjs` |

## What is not here, and why

- **No picture of anyone else's page.** The captures were for looking at and stay out of the repository. Those taken on the owner's computer stay on that computer.
- **No copy of anyone else's page text.** The notes quote what they need, in quotation marks. Whole page texts are not republished.
- **No raw measurement lines.** The per-page and per-site tables are filed; the instruments' line-by-line output is not.
- **The script that drove the window on the owner's computer** is not filed. What it did is said in words at the top of the viewing notes.

## Added at 05:33 UTC on 2026-12-06, after the owner's two words

The owner said: "Give more weight, appropriately, to your measurements to the more popular, stress tested, and relevant used websites and apps." And, on how pictures and film are made: "simply say nothing". Both bind every file below.

| File | What it is | Standing |
|---|---|---|
| `reading/R7-how-big-how-tested.md` | How big each site is, how long it has run, what job it does, with a source for each figure | Five figures were read on the page itself; the rest come from search summaries. None is audited. No count of paying customers was found for any site |
| `tables/site-weights.tsv` | The final classes and weights, ruled by the chair; the rule is in the file's first line | Final. `site-weights-R7-as-written.tsv` is the reader's own table; `site-weights-provisional.tsv` is the chair's first guess, kept for the record |
| `tables/sites-missing-from-sample.tsv` | Large sites the sample missed | Three of them are being viewed; their rows are not filed yet |
| `tables/cross/` (a README, six tables, six summaries) | Our site beside the peers: kinds of page, the first visit, what sites leave out, the making forms, type and colour and icons, words | Computed with the final weights. Every figure is given three ways: class 1 alone, weighted, and all sites alike |
| `TELLS-V2.md` | The list of machine-made signs, version 2, with reading R4's corrections applied | Replaces `TELLS.md` as the working list; version 1 is kept |
| `tools/tells.cjs`, `tools/tells-v1.cjs` | The counter, version 2, and version 1 as first used | As used |
| `house/` | Our own site, inspected the same way: the inventory of 68 surfaces, measurements, controls, assets, the design laws that bind each page, the version 2 count on 103 page states, and the generator's own words measured against the list | Built from the third join's tree in a scratch copy. Pictures of our own pages are not filed either |

Corrections made to these files after they were written:

- `house/manifest.tsv` (capture 44, both widths) and `house/MEASURES.md` (row 44) called the capture of an unknown address a "Not-found notice". The capture shows no notice, and a probe of the built site at three unknown addresses found none. Both lines now say so.
- Four readings of the counter on our own site were false and are corrected in `tables/cross/`: there is no newsletter box, no pop-up on arrival and no testimonial. `tables/anatomy-sites.tsv` still carries the counter's raw figures for those three columns on our row; read the cross tables instead.

Not filed: `house/MAKING-CLAIMS.md`, because the owner has closed that subject; the two scripts that load the product's own modules to read the generator's words; the raw measurement lines; any picture.

## Added at 07:08 UTC on 2026-12-06: words page by page, the towns' printed words, and the roadmap's first draft

The owner asked whether the words on each page had been compared with ours, and what a usual rewrite would add that the large sites leave out. He then set a goal: the fewest words that carry the point, with craft spent where it counts. Three things answer that.

| File | What it is | Standing |
|---|---|---|
| `WORDS-BY-PAGE-BRIEF.md` | The readers' brief: what to count on each kind of page and how | As used |
| `tables/cross/words-by-page/` (a digest, 18 files by kind of page, 4 tables) | For each kind of page: what ours says and what the others say, topic by topic, three ways; our page line by line (carries a point, repeats one, carries none); the best lines seen; four lists (cut, add, considered and left out, keep) | Written by four readers, read whole by the chair, then verified by a checker: all 249 topic rows rebuild from the sites each file lists. 27 mismatches were found; 8 were corrected at once and 19 were ruled by the chair and applied. Each file records its corrections at its foot. What could not be read is listed in each file and in the digest |
| `house/TOWN-WORDS.md`, `house/town-words.tsv`, `house/scripts/town-words-*` | What a generated town prints in the owner's view with every tab and fold open: sixty towns, by tab and size, with repeats inside a town and across towns | Measured on the real page in jsdom. It proposes no wording: stored reference figures hold those words. The players' page was not measured |
| `roadmap/SITE-ROADMAP-DRAFT.md` | The roadmap, first draft: every page of ours with its counterparts, three figures, four lists, its signs and its words; what is refused for the whole site; the signs of machine making and their cures; the decisions; the waves; how we would know nothing else moved | A draft for the owner. Read whole and corrected by the chair. Nothing in it is built before he has read it and seen samples |
| `roadmap/OWNER-LIST.md` | The decisions that are his, set out to be answered line by line | Fourteen decisions with one recommendation each, two questions on rulings that stand, ten thin matters with none |
| `roadmap/SAMPLE-PAGES-PLAN.md` | The six sample pages he would see first, and what each shows | A plan. No sample is made before his word |

Not filed: any picture; any whole page text of another site (quotes are 15 words at most).

## What is owed now

The owner's answers to `roadmap/OWNER-LIST.md`. Then the six samples, each old beside new at two widths with its words old beside new. The plain defects of the roadmap's section 4.L go to a fix lane by the intake rule once the release line's join is closed. Still not measured: signs only an eye can judge, hover, a capture of the Realm's drawn map, the purchase modal, the time a town takes to make.
