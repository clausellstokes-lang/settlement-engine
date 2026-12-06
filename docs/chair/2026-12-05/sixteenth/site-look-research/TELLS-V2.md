# TELLS, version 2: the signs that a page was put together by a machine

Written 2026-12-06 by the TELLS-V2 pass. Version 1 is `TELLS.md`, kept as it was. This version applies the corrections of the reading pass `reading/R4-tells-checked.md` (R4 below), which checked version 1 against what practitioners name. Source numbers S1 to S25 are R4's own, from its part 2. The counter is `tools/tells.cjs` (version 2); version 1 of it is kept as `tools/tells-v1.cjs`.

The owner's order, 2026-12-05: "avoid and remove any of the tell tell signs of being constructed by AI". As in version 1, it is read as the pages a visitor sees.

Two limits stand over everything below.

1. No honest record of how something was made is removed. The realm video carries a provenance manifest that a test pins; it stays. Where the site says today how a thing was made, it goes on saying so.
2. No claim of hand making is added that is not true.

How pictures and film were made is outside this list by the owner's ruling of 2026-12-06. This list counts how pages are built and worded. It proposes no statement, label, badge or credit line, and no change to the footer's mark.

Weights. Every threshold in this version comes from R4's practitioners, and none is drawn from the peers' pages. Where a later version takes a normal figure from the peers, it takes it from the class 1 sites first and the weighted whole second. The classes and weights are in `tables/site-weights.tsv` (final, ruled by the chair at 05:21 UTC on 2026-12-06, after this list was written).

A note on the numbering. The brief for this pass speaks of version 1's ids as A1 to A17. Version 1 in fact numbers its signs E1 to E12, D1 to D17 and W1 to W14; A1 to A17 are the signs R4 adds. This version keeps every version 1 id and gives R4's additions R4's own numbers, which are the next free ones in the A series. R4 adds no sign past A17.

## 1. What changed from version 1

| id | version 1 | version 2 | R4's ground |
|---|---|---|---|
| E1 | template run, and each part on its own | the run only, four or more parts in order | each part is older than AI tools (S23); S1 gives the plain hero severity 1 |
| D1 | rounded cards, any count | kept, weak alone; the sign is one radius on everything (`radiusShare`) | S1 #10, S4 |
| D2 | drop shadows | kept, weak alone, strong with D1 | S1 #10, S4 |
| D4 | pills, chips, badges | retired as a sign; house law only | no source names tags (none of S1 to S5) |
| D5 | tinted callouts | retired as a sign; house law only | not found; S3 section 19 names only the prose cousin (A16) |
| D7 | bars and gauges | merged into A3 (big-number rows); decorative charts by eye | S1 #6, #11 |
| D8 | library glyphs and emoji | narrowed and merged into A2 (icon tile above a heading); emoji counted apart | S1 #18, S5 |
| D10 | everything centred, a count | kept as a share only (`centredShare`) | S1 #17: centring suits short landing pages |
| D11 | spaced capital labels | merged into A1 (eyebrow above a heading) | S4 |
| D12 | one sans at many sizes | merged into A4 (default face for text and display) | S1 #8, S2, S5 |
| D14 | grey text that fails contrast | narrowed to grey on a coloured ground (`lowContrastOnColour`); the rest moves to quality | S1 #24, S5 |
| D15 | phone targets under 44px | moved to the quality list | no source names it as an AI sign |
| D16 | controls with no name | moved to the quality list | no source |
| D17 | glass and sticky bars | glass kept; `stickyBars` retired | S1 #2, S2; a fixed header is plain convention |
| W1 | not just X but Y; x, not y | narrowed: needs a frame word after the negative; `xNotY` kept for the eye, out of the total | S3 section 1, S9, S6 |
| W2 | triads anywhere | lowercase triads in chrome text only; the eye strikes real lists | S3 section 6, S6 |
| W3 | one stock list | split: model words (`stockModel`) and sales jargon (`stockSales`); bare fiction words dropped | S3, S14, S15, S16, S24 |
| W4 | signposts, "here is" | narrowed; "here is" alone passes | S3 sections 4, 25 |
| W5 | summing closers | narrowed; "ultimately", "in other words", "the takeaway" dropped | S3 section 2, S10 |
| W6 | whether you're, ready to | kept, labelled older than AI; "no matter how" dropped | S2, memory |
| W7 | fog counts | narrowed; "hundreds of" in fiction passes; claims move to A13 | S2 |
| W8 | the cheerful machine | kept, labelled older than AI; the model form is A12 | S3 section 22 |
| W9 | benefit talk | narrowed; "helps you", "lets you", "designed to", "to life" alone pass | S4, S24 |
| W10 | long dashes, a count | demoted: weak alone, a dash between letters only, per 1,000 words, out of the total | S3 section 8, S11, S12, S13, S25 |
| W11 | Title Case | chrome only; names keep their capitals | S6, S3 section 20, S2 |
| W12 | No X. No Y. | kept; one fragment is fine | S3 section 2; S2 gives a good example |
| W13 | helper repeats its label | kept, now counted as A10 | S1 #19, S3 section 24 |
| W14 | mixed registers | kept as house rule only | not found as an AI sign |
| E7, E11 | control like display; dead links | moved to the quality list | no source |
| E12 | form-letter legal pages | moved to the quality list | older than AI |
| A1 to A17 | none | added | R4 part 4 |

Seventeen signs added. Four retired as signs (D4 and D5 to house law, D15 and D16 to quality), three more moved to quality (E7, E11, E12), one half retired (sticky bars). Four merged into an added sign (D7, D8, D11, D12), and two are now counted by one (E3 by A1, W13 by A10). The other rows narrow a sign or label it older than AI.

## 2. How a tell is counted

As in version 1: a count is a candidate, and a tell is a candidate the eye confirms on the capture. The source scanners come first, the counter second, the eye last.

R4's rule for the whole list: act on several tells together, never on one. Weak tells need company (S3). People who judge by feel do little better than chance; frequent users of these tools are accurate (S17). A page with one long dash and nothing else is not a page to change.

The counter now sorts its fields into four groups, printed with every line as `groups`.

| group | what it holds | in the version 2 candidate total |
|---|---|---|
| tell | the signs below marked kept, narrowed or added | yes |
| houseLaw | pills, chip buttons, callouts, tinted boxes, false small caps | no; reported apart, house law still applies |
| quality | small phone targets, controls with no name, all low contrast | no; real faults of every era, reported apart |
| retired | sticky bars, bars, glyph counts, caps labels, `xNotY`, dashes, symbols | no; printed for comparison only |

Scope. The counter reads the page twice: chrome (the visible text blocks of the site itself) and content (blocks inside tables, code, quotes and anything marked `data-tells="content"`). Every word field appears again under `w.chrome` and `w.content`. Our pages carry no such marks today, so on them content is only tables and the like, and the generator's fiction is still read as chrome. Stock words that fall in generator prose are routed to the generator's own list (`house/OWN-WORDS.md`) and do not fault the page.

## 3. The list

Columns: what is counted (the counter field, or the eye); why a reader takes it as machine-made, with R4's source; the threshold where R4 gives one; the honest use that is not a sign; the cure.

### S. The skeleton of a page

| id | status | counted | why it reads as machine-made | threshold | honest use | cure |
|---|---|---|---|---|---|---|
| E1 | narrowed | the eye: the template run of hero, feature cards, alternating rows, praise, prices, folding questions, closing band, deep footer | it is the default output of page builders and AI site tools (S1 #25, S2, S4, S20) | four or more parts in that order; R4: count the run, never one part | a short landing page with one hero and one button | build the page from what this page is for, in the subject's own material (R4 part 6, point 7) |
| E2 | kept | `uniformGrids`, `uniformGridMax`, and the eye | every item made the same card of glyph, title and two lines (S1 #7, S2, S4, S5) | R4 gives none | a catalogue of like things, such as a shop shelf | vary the item by what it holds; let a list be a list |
| E3 | kept, counted as A1 | the eye, and `eyebrowHeads` | every section built alike, label then heading then line then grid (S1, S4 trait 5) | three or more sections in a row | a reference page whose sections are truly parallel | build each section to its content |
| E4 | kept | the eye, on what the picture shows | glow, shapes or a tilted screenshot where the real output could stand (S1 #25, S2) | R4 gives none | a picture that shows the thing itself | show real output, with its seed (R4 part 6, point 1) |
| E5 | kept | the eye, across a site's captures | the same skeleton whatever the page is for (S4) | R4 gives none | a family of pages that truly share one job | let each page take the shape of its job |

E4 judges what a picture shows. Who or what made it is outside this list (see the header).

### D. Devices on the rendered page

| id | status | counted | why it reads as machine-made | threshold | honest use | cure |
|---|---|---|---|---|---|---|
| D1 | kept, weak alone | `roundedBoxes`; `radiusTop`, `radiusShare` | one radius on everything is the component-kit default (S1 #10, S2, S4 trait 4) | R4 gives none; weak alone | a rounded control, a rounded picture | let corners follow material; house law already says no card radius |
| D2 | kept, weak alone | `shadows` (inset apart) | the same soft grey shadow on every card (S1 #10, S4) | none; strong only with D1 | a true overlay such as a menu or dialog | flat print; a shadow only for what floats |
| D3 | kept | `gradients`, `gradientText` | gradient text is the most named single device (S1 #1, #5, S2, S5, S21, S22) | none | a feather over artwork | flat colour |
| D4 | retired as a sign | `pills`, `pillButtons`, `qPills` (houseLaw) | not named by any source read (S1 to S5) | none | tags and filters | house chip law only |
| D5 | retired as a sign | `callouts`, `tintedBoxes` (houseLaw) | not named as such; see A16 for the prose cousin | none | a true warning | house kill list only |
| D6 | kept | `leftStripes` | one-sided accent borders (S1 #15, S5) | none | a quotation rule in print | remove the stripe, or rule a full line |
| D7 | merged into A3 | `bars`, `barLike` (retired) | decorative sparklines and hero metrics (S1 #6, #11) | see A3 | a real progress bar; the size gauge on Create | see A3 |
| D8 | narrowed into A2 | `svgBig`, `svgDisplay`, `iconFont`, `smallIconImgs` (retired); `emoji` | the icon tile above a heading (S1 #18, S2, S5); emoji as decoration (S2) | see A2 | a glyph inside a control | see A2; plain words for emoji |
| D9 | kept | `nest3plus`, `nestMax`, `boxes` | containers inside containers (S1 #9, #23, S5) | none | a dialog over a page | typeset; drop a box level |
| D10 | kept as a share | `centredShare` (`centredBlocks` of `textBlocks`) | everything centred (S1 #17, S2) | R4: fault only a ratio, gives no figure | a short landing page | set long text to the left |
| D11 | merged into A1 | `capsLabels` (retired), `smallCapsRule` (houseLaw) | eyebrows above headings (S4) | see A1 | a small capital label on a form or table | see A1 |
| D12 | merged into A4 | `fontFamilyCount`, `fontSizeCount` (retired) | the default face for both text and display (S1 #8, S2, S5) | see A4 | a system face in a form control | see A4 |
| D13 | kept | `animated` (`transitions` reported) | fade-up and hover on every element (S1 #13, S2, S4) | none | motion that shows a change of state | the closed vocabulary: settle, reveal, scrub, none |
| D14 | narrowed | `lowContrastOnColour`; all low contrast in `lowContrast` (quality) | grey text on a coloured ground (S1 #24, S5) | 4.5 to 1 for body, 3 to 1 for large | none: every failure is a fault, of every era | darken the text or the ground |
| D15 | moved to quality | `tapSmall` | no source names it as an AI sign | 44px | none | 44 to 48px targets |
| D16 | moved to quality | `noName` | no source | any | none | name every control |
| D17 | glass kept | `glass`; `stickyBars` retired | the blurred backdrop (S1 #2, S2) | none | a fixed header is plain convention | an opaque ground |

### W. Wording

| id | status | counted | why it reads as machine-made | threshold | honest use | cure |
|---|---|---|---|---|---|---|
| W1 | narrowed | `notJust`; `xNotY` printed for the eye only | the negative parallel is the best supported prose tell (S3 section 1, S9, S6) | R4 gives none | "Strength, not Dexterity" in rules; "not hostile, but wary" in fiction | say the thing once, plainly |
| W2 | narrowed | `triadWords` (chrome, lowercase), `triadSentences` | three by reflex (S3 section 6, S6) | eye only, or chrome only | a real list of three things | say as many as there are |
| W3 | split | `stock` = `stockModel` + `stockSales` | model words are supported by counts (S14, S15); sales jargon is older and on plain-English lists (S24) | R4 gives none | a dwarf delves, a horse wears harness, a will is a testament, a wizard is powerful | the plain word |
| W4 | narrowed | `signpost` | a sentence that announces the section (S3 sections 4, 25) | none | "Here is the tavern" | cut the sentence and start with the content |
| W5 | narrowed | `closers`, `colonReveal` | the summing close (S3 section 2, S10) | none | "ultimately" in a real argument | end on the last real point |
| W6 | kept, older than AI | `whether`, `readyTo` | the direct-response formula (S2, memory) | none | "no matter how" in narration | ask nothing the page cannot answer |
| W7 | narrowed | `vague` | counts replaced by fog (S2) | none | "hundreds of soldiers" in fiction | the exact count with its source |
| W8 | kept, older than AI | `botVoice`, `exclamations` | a 2010s product voice; the model form is A12 | none | an exclamation in a quoted voice | say what happened |
| W9 | narrowed | `benefit` | sales forms: at your fingertips, in seconds, with one click, brings your X to life (S4, S24) | none | "helps you", "lets you" are plain English | describe what the thing is (S4) |
| W10 | demoted, weak alone | `emDashes` (between letters), `emDashPer1k`; `emDashesAll` is the version 1 count | models use more dashes; so do many editors (S3 section 8, S11 to S13, S25) | never act on one dash; R4 gives no density figure | an editor's dash; a lone dash in a table cell meaning none | none needed alone |
| W11 | narrowed | `headingsTitleCase`, `buttonsTitleCase` (chrome), `headingsColon` | Title Case everywhere (S6, S3 section 20, S2) | none | a name of a place or book | sentence case |
| W12 | kept, disputed | `noNo` | rows of fragments (S3 section 2) | two or more in a row; one fragment is fine (S2) | one short fragment | a full sentence |
| W13 | kept, counted as A10 | `echoHeads` | the line under a heading repeats it (S1 #19, S3 section 24) | see A10 | none | let the line add something |
| W14 | house rule only | the eye | not found as an AI sign | none | none | the four registers of BOUND_BOOK |

### B. Behaviour and states

| id | status | counted | why it reads as machine-made | threshold | honest use | cure |
|---|---|---|---|---|---|---|
| E6 | kept | the eye, each state against its page | missing or stock states, no skeletons (S2, S4 on error copy) | none | none | dress the edge states as the main path |
| E7 | moved to quality | the eye | no source | none | none | make controls look pressable |
| E8 | partly supported | the eye, on the 390 capture | full-height desktop folded onto a phone (S2) | none | a page that is simple at every width | compose the phone page |
| E9 | kept | `title`, `metaDescription`, the eye | left-overs: filler, default titles, lorem ipsum (S1, S2) | any one | none | write each title and description |
| E10 | kept | the eye; A13 finds candidates | invented praise, "Jane Doe", "trusted by" (S2) | any one | a real quote with a name and a date | exact counts with a source (R4 part 6, point 2) |
| E11 | moved to quality | by pressing | no source | none | none | make it work or remove it |
| E12 | moved to quality | by reading | generator-filled legal templates are older than AI | none | none | write the terms for this product |

### A. Signs added by R4

| id | counted | why it reads as machine-made | threshold | honest use | cure |
|---|---|---|---|---|---|
| A1 | `eyebrowHeads`: an h2 or h3 right after text of 13px or less in capitals or spaced 0.05em or more | "eyebrow above every heading", the strongest layout tell in S4 | the field counts each; a page is suspect when most headings have one | a label that names a real category | drop the eyebrow; let the heading carry it |
| A2 | `iconAboveHeading`: an svg, img or small box with one svg right before an h2 to h4 | the icon tile above every heading (S1 #18, S5) | under 80px wide | an icon inside a control | the heading alone, or a picture of the real thing |
| A3 | `heroNumbers`: runs of 24px or more that are only a figure | the big-number stat row (S1 #6, S4) | two or more on a page | a real figure with its source | the figure in a sentence, with its source and date |
| A4 | `genericFace`: body and h1 both in Inter, Roboto, Arial, Helvetica, Open Sans, system faces | the default face (S1 #8, S2, S5) | 1 | a system face in form controls | a chosen text face and display face |
| A5 | `violetGradients` (a stop of hue 220 to 290), `glows` (no offset, blur 20px or more, saturated colour) | purple-blue gradients and neon glow (S1 #3, #5, S2, S22) | blur 20px; hue 220 to 290 | a ruled launch skin (see part 4) | flat colour, no glow |
| A6 | `accentWordHeads`: an h1 or h2 with a child span in another colour, style or weight | one accented word in a headline (S4) | none | a name set in italic by rule | one weight per heading |
| A7 | `revealOnScroll` at load (below the fold, opacity under 0.1, or shifted 10px or more); `uniformHover` not measured (null) | fade-up on every section; the same hover lift on every card (S1 #26, S2, S4) | none | a single reveal that shows a change | let content stand at load |
| A8 | `arrowLabels`, `midDotMeta`, `dashLabels`, `numberMarkers` | template chrome: arrows on links, A · B · C meta, WORD then a dash, 01 02 03 (S4) | none | a breadcrumb; a real step number | plain link text; one meta item per line |
| A9 | `genericCTA`: Get started, Learn more, Read more, Try now, Sign up | generic labels repeated (S1) | three or more on a page | one such link where it is the plain word | name what the button does |
| A10 | `echoHeads`: words of four letters or more in the heading found in the next block | the heading echoed by the next line (S1 #19, S3 section 24) | overlap over 0.4 | a definition that must restate its term | let the next line add a fact |
| A11 | `significance` | inflated significance: stands as a testament, plays a pivotal role, lasting legacy (S3 section 13, S6) | none | none on a product page | say what happened |
| A12 | `residue` | chat residue: I hope this helps, great question, Certainly! (S3 sections 22, 23) | one hit is enough to act | quoted dialogue in fiction | remove it |
| A13 | `roundClaim`: 10,000+, 5k+, thousands of users, trusted by | round claims with no source (S2) | any one; the eye checks for a source | a counted figure with its source | the exact count, its source and its date |
| A14 | `fantasyStock`: Elara, Eldoria, Elias, Thorne, Whispering Woods, Pines, Hollow, Glade | the names chatbots give by default (S18, S19) | any one in sample copy or generator output shown on the site | a name a user typed | the generator's own culture tables |
| A15 | `samePrimary`, `samePrimaryShare` | every button primary (S1 #20, S2) | share over 0.6 with three or more buttons | a form with one action | one primary per view |
| A16 | `boldLabels`: an li or p that opens with bold text ending in a colon | bold-label lists (S3 section 19, S10) | none | a glossary or a definition list | sentences |
| A17 | the eye only | the new tasteful defaults: cream ground, high-contrast serif, warm clay accent; hairline broadsheet (S4 traits 1, 3). Our house law sits close to both | none | none | the subject's own material: fold-outs, ledger ruling, wax, ink, dice (R4 part 6, point 7) |

For the generator's output (A14 and W3), R4 part 7 also names "bustling" with "vibrant" and "nestled". `house/OWN-WORDS.md` counts it beside the W3 lists. The counter's page patterns are R4's exact text and do not include it.

## 4. What the owner has ruled and stays

Unchanged from version 1: the purple launch skin, the "?" pills, the Crisis tab's black and red, the criminal services' band, and the protected delights of BOUND_BOOK (the gold letter-circle avatar, the flags pill, the footer's maker's mark, the italic serif taglines, the painted artwork, the muted-gold register). They are counted and reported and are not treated as faults. A5 will count the purple launch skin; that count is reported, not acted on.

## 5. The census

As in version 1, with the version 2 files beside the old ones: `house/tells-v2.jsonl` (both counters on the same loaded page), `house/tells-v2.tsv`, and `house/TELLS-V2-ON-OUR-PAGES.md`. The version 1 files are left as they were.
