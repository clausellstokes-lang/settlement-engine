# The site inspection rubric (one row per captured page; score ONLY what you can see in the image you opened)

The question behind it (the owner, 2026-12-05): look at each of OUR pages and at the counterpart of that page on
other game and worldbuilding sites, and at the whole customer experience, noting what is omitted as well as what is
included. So every capture is filed under a PAGE TYPE, and every site also gets one JOURNEY row.

## Files in your bucket directory `/home/user/wt/site-look/<bucket>/`
- `NN-site-pagetype-WIDTH.png`  the capture (two-digit number first). WIDTH is 1440 or 390.
- `view/` and `sheets/`  made by `python3 ../tools/view.py .` and `python3 ../tools/sheet.py .` (run both when done).
- `manifest.tsv`  header, then one row per capture, TAB-separated: `file	url	site	page_type	width	auth_state	note`
- `rubric.tsv`    header, then one row per capture, columns EXACTLY in the order given below.
- `journey.tsv`   header, then one row per SITE, columns below.
- `refused.txt`   one line per refusal: host, status, what you wanted.
- `failed-hosts.txt`  one line per host a page asked for and could not reach (from the tool's `failedHosts`), with the page.
- `REPORT.md`     at most 500 words and one table: what this bucket does that we should notice, by page type; what it omits.

## page_type (use these words exactly)
`home` `pricing` `signup` (register or sign-in) `onboarding` (first run, tour, tutorial, templates) `creator` (the tool
that makes the thing: a generator, a wizard, a builder, an editor's entry screen) `output` (the made thing as a page: an
article, an entity, a generated town, a character sheet, a map view) `library` (my things: a dashboard, a campaign list)
`browse` (a gallery, a community showcase, a marketplace or catalogue list) `share` (a public page made for others to
read) `map` `reference` (rules, compendium, a wiki of game content) `account` (profile, settings, subscription)
`help` (how-to, docs, FAQ, support) `about` `legal` `error` (404, empty state) `checkout` `other`

## rubric.tsv columns
`file	site	page_type	width	auth_state	says_first	primary_action	cta_first_screen	nav_model	nav_items	search	hero	columns	content_width	type_families	type_sizes	display_face	ground	inks	accent_meaning	boxes	cards	imagery_share	density	genre_dress	gate	ads	trust	footer	phone	one_line`

Allowed values (these words exactly; `n/a` where a column cannot apply; `?` only if the image truly does not show it):
- auth_state: `public` (no account) `demo` (a public demo or sample of a signed-in surface) `signed-in` (the house bucket only)
- says_first (what the first screen tells a stranger): comma list from `what` (what the product is) `who` (for whom) `proof` (numbers, quotes, logos) `price` `free` (that something is free) `none`
- primary_action: the words on the ONE most prominent button or link of the first screen, verbatim, or `none`
- cta_first_screen: integer, the buttons or button-like links competing on the first screen (not nav items)
- nav_model: comma list from `top-bar` `side-rail` `hamburger` `tabs` `bottom-bar` `mega-menu` `breadcrumbs` `none`
- nav_items: integer, top-level items shown without opening anything
- search: `prominent` `present` `none`
- hero: `product-shot` (the real interface or output) `illustration` `photo` `video` `text-only` `interactive` (the tool itself is on the first screen) `none`
- columns: integer, columns of the main content
- content_width: `narrow` (a reading column) `medium` `wide` `full`
- type_families: integer, clearly distinct typefaces
- type_sizes: integer (1 to 6; 6 for six or more)
- display_face (the headings): `serif` `sans` `slab` `blackletter` `script` `mixed`
- ground: `light` `dark` `parchment` (a paper or vellum tone or texture) `image`
- inks: integer, text colours not counting the ground
- accent_meaning (what the accent colour is spent on): `action` `links` `status` `brand` `decoration` `mixed` `none`
- boxes (framed or filled rectangles enclosing content, on the first two screens): `0` `1-3` `4-10` `10+`
- cards (a repeated card grid or list): `yes` `no`
- imagery_share: by eye, the share of the first screen that is picture, in steps of 10 (0 to 100)
- density: `low` `medium` `high`
- genre_dress (how much fantasy costume: textures, ornaments, faux parchment, themed frames): `none` `light` `heavy`
- gate (what stands between the visitor and the content): comma list from `none` `login-wall` `paywall` `upsell-inline` `cookie-wall` `email-capture` `age-or-region`
- ads: `none` `some` `heavy`
- trust: comma list from `testimonials` `counts` `logos` `press` `licence` (an official or open-licence notice) `community` (Discord, forum, social) `none`
- footer: `none` `minimal` `sitemap`
- phone (390 captures only): `single-column-stack` `horizontal-scroll` `shrink` `broken` `n/a`
- one_line: ONE sentence, plain words: the thing this page does that our designer should notice. No TAB characters.

## journey.tsv columns (one row per site; walk it as a first-time visitor WITHOUT an account)
`site	what_it_is	first_value_clicks	account_needed_at	paywall_first_seen	free_stated	price_reach_clicks	onboarding_aids	export_share	help_reach_clicks	phone_usable	omissions	inclusions_to_note`
- first_value_clicks: clicks from the home page to a first usable result (a generated thing, a readable article, a working tool) with no account; `account` if none is reachable without one
- account_needed_at: the first action that demands an account, in plain words; `never` if you met none
- paywall_first_seen: where a paid tier is first shown or demanded, in plain words; `none seen`
- free_stated: `yes-home` `yes-pricing` `unclear` `no`
- price_reach_clicks: clicks from home to an actual price
- onboarding_aids: comma list from `tour` `sample` `templates` `video` `docs-link` `checklist` `none`
- export_share: comma list of what a visitor is told they can take away or share (pdf, print, link, image, json, vtt, none-stated)
- help_reach_clicks: clicks from home to help or documentation
- phone_usable: `yes` `partly` `no` (from your 390 captures)
- omissions: what a first-time visitor would look for and not find (plain words, short)
- inclusions_to_note: what is there that we should consider (plain words, short)

## RULES OF THE INSPECTION
1. You may score only a capture you have OPENED AS AN IMAGE with the Read tool (open the copy in `view/`). A page you only read as text is not a sample.
2. Score what is on the page, not what you know about the site.
3. Honest access only. Use `node ../tools/shot.cjs <url> <out.png> <width>` (or your own Playwright script built the same way: the browser's own identity, no stealth, one page at a time, at least 2 s between requests to one host). You sign in to NOTHING, create NO account, submit NO form that sends personal data, accept no paid trial. Pressing a public tool's own "generate" button as any visitor would is allowed. A site that answers 401/403/429/5xx or shows a bot wall is REFUSED: one line in `refused.txt`, then move on. Never route around a refusal (no other user agent, no cache or archive copy passed off as the site, no plain fetch in its place).
4. No personal or project detail goes into any request (no names, no e-mail, nothing about our product).
5. A capture whose `failedHosts` shows a failed font, style or image host is INCOMPLETE: list the host in `failed-hosts.txt`; still score the page only if it plainly rendered as designed, and say `incomplete` in the manifest note.
6. Images are for private inspection: write only inside your bucket directory; nothing is committed, pushed or published.
7. Our own dossier (the generated town's page) is OUT of this study: where another site's `output` page is its counterpart, capture one for context and do not dwell on it.
