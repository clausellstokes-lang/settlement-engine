# Cross tables: our site beside 25 peers

Six tables. Each `.tsv` starts with a comment line that names its sources, and a `.md` beside it says in under 300 words what the table shows. Our site is always the first row or column. The peers follow by class, class 1 first, with each site's class printed beside its name.

| table | one row per | what it answers |
|---|---|---|
| `page-kinds-by-site` | kind of page | which pages each site has, with capture ids |
| `journey` | site | first action, steps to a made thing, sign-up wall, first price, first screen, phone |
| `left-out` | feature | present, absent or not seen, ranked in its `.md` by weighted absent count |
| `generator-controls` | making form | controls, defaults, random, fold, button, results a press, stated limits |
| `type-colour-icons` | site | faces, sizes, colours, accent meanings, icons, picture share, medians |
| `words` | site | making verb, noun, address, sentence length, naming, button words |

## Weights

Classes and weights come from `tables/site-weights.tsv`, the final file, as ruled at 05:21. Its sources are in `reading/R7-how-big-how-tested.md`.

| class | weight | sites |
|---|---|---|
| 1a | 4 | D&D Beyond, Roll20 |
| 1b | 3 | Paizo, DriveThruRPG, World Anvil, Foundry, Inkarnate |
| 2 | 2 | as printed beside each name |
| 3 | 1 | as printed beside each name |

Archives of Nethys and Notebook.ai are class 2.

Every median, count or share comes three ways: class 1 alone (1a and 1b together, seven sites), all peers weighted, and all peers unweighted. When all peers were looked at, the weighted whole is 53.

For a kind of page, a site's weight is multiplied by its relevance. Relevance is 1 where the weights file names the kind as the same job as ours, and 0.5 otherwise. Whole-site traits count with relevance 1. Each site counts once; Orani's 28 pages count as one site.

Where the two 1a sites agree with each other against the class 1 median, the table's `.md` has a line starting "1a:". Only `type-colour-icons` has one.

## Reading the cells

"absent" means the study looked and the thing was not there. Each such cell names the pages or row looked at. "not seen" means the study did not look, could not get past a sign-in or a crash, or pressed nothing. A "not seen" site drops out of both the top and the bottom of every share. Where the page counter and the eye disagree, the cell says so and the eye wins. Ids are `bucket/NN`, where NN is the number that starts a capture file in that bucket's `manifest.tsv`. First-hand sites are cited as `CHAIR-VIEWING-NOTES.md:line`.

## Second-hand rows

- **World Anvil's world creation form.** This comes from search results (`reading/R2-refused-sites-second-hand.md:13`) and is marked second hand where it appears.
- **Kassoon, Owlbear Rodeo and Pathbuilder 2e.** These are known only second hand (R2, lines 163 to 172) and are kept out of every table.

## Five facts that bear most on what our pages add and take out

1. **Accounts.** Every class 1 site seen that makes a thing for the visitor asks for an account before the first one: D&D Beyond, Inkarnate and World Anvil. Ours gives a town in 2 steps with no account. Only class 2 and 3 generators do the same, so their practice is an idea to try, not proof that it holds under load. (journey)
2. **Type and icons.** All 7 class 1 sites set body text at 15 or 16 px, and all 7 use 4 to 34 icons a page. Ours sets 12 px on its median page and uses 1 icon. Its first screen is 100% picture, against a class 1 median of 12%. (type-colour-icons)
3. **Words.** Where class 1 sites make something, the act is called "Create". Ours uses eight verbs for the one act and four names for the thing it makes. (words)
4. **Features.** All 7 class 1 sites leave out advertising and emoji. 6 of 7 leave out a newsletter box, a pop-up on arrival, a back-to-top button and a theme switch. Seen by eye, ours has neither (see below). Ours also pins its header on every page, which 4 of 7 class 1 sites leave out, and plays a 4.4 MB film on its landing. (left-out)
5. **Kinds of page.** All 3 class 1 sites looked at keep a change log or roadmap, all 5 seen have a shop or product page, and 6 of 7 have a prices page. Ours has a roadmap and no change log. It has no shop, and its prices page is linked only from the footer. The nearest counterparts of our making form are small sites. Showing a result first (donjon, Azgaar, Eigengrau) and stating the form's limits with 10 results a press (Fantasy Name Generators) are ideas from those small sites, not class 1 practice. (page-kinds-by-site, generator-controls)

## Our own pages checked by eye, and house files that are wrong

- **Not-found page.** The capture of /no-such-page (house/44, both widths) shows the Create page with no notice. `house/journey.tsv` line 2 is right. Two house files call it a "Not-found notice", and both are wrong: `house/manifest.tsv` (row 44 note) and `house/MEASURES.md:59`.
- **Newsletter box.** `tools/anatomy.cjs:257` counts any e-mail field outside a password form. On our site it matched the e-mail fields of the auth modal, sign-in, register and reset pages (house/21 to 24), and the feedback form (house/46). None of these is a newsletter. So `tables/anatomy-sites.tsv` line 22, f_newsletter 9, is a false reading.
- **Pop-up on arrival.** `tools/anatomy.cjs:271` counts any open dialog or large fixed panel. It matched four things: the loading overlay after Forge (house/07), the auth modal (21), the command palette (45) and the feedback form (46). The capture script opened each one by pressing something; none appears on arrival. f_popupOnLoad 8 on the same line is false.
- **Testimonials.** `tools/anatomy.cjs:262` counts any blockquote. It matched one unattributed pull quote in our own voice on About (house/34): "The settlement that emerges from your constraints isn't one you scripted." That quote is not a testimonial, so f_testimonials 2 on line 22 is false.

