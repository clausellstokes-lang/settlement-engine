# The inspection rubric (one row per sample; score ONLY what you can see in the image you opened)

Files in your bucket directory:
- `NN-slug.<ext>`  the sample as inspected (two-digit number first: 01, 02, ...). For a PDF, render the page to PNG. For a web page, a screenshot.
- `manifest.tsv`   header row, then one row per sample, TAB-separated:
  `file	source_url	what	medium	source_group	note`
  - what: plain words: the kind of document, its date or century, where from (e.g. "manorial rental, 1724, Lancashire").
  - medium: one of `manuscript-photo` `printed-scan` `pdf-page` `screen-desktop` `screen-phone` `game-screenshot`
  - source_group: a short name for the source or genre, used to check that the bucket is spread over at least eight groups.
- `rubric.tsv`     header row, then one row per sample, TAB-separated, columns EXACTLY in this order:

`file	columns	margin_share	margin_use	entry_opener	entry_separator	fixed_formula	figures_pos	totals	type_sizes	emphasis	inks	accent_meaning	h_rules	v_rules	boxes	shading	lines	whitespace	marks	key_present	nav_furniture	hand_evidence	phone	one_line`

Allowed values (use these words exactly; `n/a` where a column cannot apply; `?` only if the image truly does not show it):
- columns: integer: text columns of the main block (a table counts as 1 block; a two-column page = 2).
- margin_share: by eye, the share of the page or screen WIDTH that is not main text block, in steps of 5 (0, 5, 10 ... 60).
- margin_use: `empty` `notes` `keys` (look-up labels, names, numbers, cross-references) `sums` `mixed`
- entry_opener (how one entry announces itself): `initial` (enlarged/coloured first letter) `bold-headword` `caps-headword` `smallcaps` `number` `paraph` (a mark or repeated word such as Item) `indent` `outdent` (hanging, begun in the margin) `heading` (own line) `rule` `none`
- entry_separator: `space` `rule` `paraph` `indent` `box` `none`
- fixed_formula (do entries carry the same fields in the same order?): `yes` `partly` `no` `n/a`
- figures_pos (numbers, prices, quantities): `right-column` `inline` `both` `none`
- totals: `none` `summa-line` (a total on its own labelled line) `ruled-total` (single rule above or below) `double-rule` `brace` `inline`
- type_sizes: integer count of clearly distinct text sizes visible (1 to 6; write 6 for six or more).
- emphasis: comma list from `bold,italic,caps,smallcaps,underline,colour,size` (what is used to stress things inside the text).
- inks: integer count of text/ink colours, not counting the page ground (1 = one ink only).
- accent_meaning (what the second colour is used for): `heads` `initials` `keys` `totals` `marks` `links` `status` `decoration` `mixed` `none`
- h_rules (horizontal rules on the page/screen): `0` `1-3` `4-10` `10+`
- v_rules: `none` `column-separators` `grid`
- boxes (framed or filled rectangles enclosing content, including cards and sidebars): `0` `1` `2` `3+`
- shading: `none` `zebra` `tinted-blocks`
- lines: approximate number of text lines visible on the page or first screen (integer).
- whitespace: `low` `medium` `high`
- marks (small signs carrying meaning): comma list from `asterisk,dagger,check,nota,manicule,dot,brace,icon,pill,badge,star,none`
- key_present (is there a key/legend for the marks on the same page?): `yes` `no` `n/a`
- nav_furniture: comma list from `running-head,folio,contents,tabs,breadcrumbs,cross-refs,index,sticky-head,section-numbers,none`
- hand_evidence (manuscripts): `corrections` `later-hand` `both` `none` `n/a`
- phone (screens only): `single-column-stack` `horizontal-scroll` `shrink` `n/a`
- one_line: ONE sentence, plain words: the thing this page does that a designer should notice. No TAB characters.

RULES OF THE INSPECTION
1. You may score only a sample you have OPENED AS AN IMAGE with the Read tool (open the copy in `view/`). A page you only read as text is not a sample.
2. Score what is on the page, not what you know about the genre. If two samples from one source look alike, still score each.
3. Spread: at least eight different source_group values; no more than five samples from one source_group.
4. Honest access only: fetch one thing at a time; identify as a plain client (curl's default or a generic name such as "layout-research/1.0"; never a personal or project detail, never a disguised browser). If a site answers 401/403/429/5xx or a bot wall, note it in `refused.txt` (one line: host, status, what you wanted) and move to another source; one retry after 60 s is allowed for 429/503 only. Do not route around a refusal.
5. Images are for private inspection: write only inside your bucket directory; nothing is committed, pushed or published.
