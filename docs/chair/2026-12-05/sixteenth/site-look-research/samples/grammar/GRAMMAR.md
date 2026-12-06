# The site grammar, for the five builders

Files: `site-grammar.css` (every rule under the root class `.sg`), `specimen.html` (each device once), `mount.cjs`, `MEASURES.md`, pictures in `out/`. Values are the house's tokens, named in the stylesheet beside each one.

## The devices

| # | Device (classes) | For | Rests on | Tokens | Phone form | Dossier |
|---|---|---|---|---|---|---|
| 1 | The ground and THE SHEET (`.sg-sheet`, `.sg-sheet--reading`) | text on flat paper over the page's own painting | decision on paintings; OC texture never under live text; BB plate | --sem-page-bg, --oc-ink-hairline, space-8/9/10 | edge to edge, 64 px band of painting above, runs into the footer | site's own |
| 2 | Head (`.sg-head`, `.sg-kicker`, `h1`, `.sg-deck`) | where the reader is, what the page is | owner list 8; italic taglines protected (BB 6) | Lora; display-l 32, prose-l 18 italic, 14 capitals | title 28 | site's own (the dossier's sheet head is its alone) |
| 3 | Prose (`.sg-prose`), links | reading | OC 4: one serif, 16 px, 45 to 90 characters; links body ink, underlined | prose-m 16/1.5, --oc-ink-body | 16 px, about 45 characters | shared |
| 4 | Rule and section head (`hr.sg-rule`, `h2` with an id) | sections and anchors | rules not borders (OC 3; §934.25) | --oc-ink-hairline, display-m 22 | same | shared |
| 5 | Ruled table (`.sg-table`, `.sg-num`, `.sg-group`, `.sg-tick`, `.sg-key`) | comparisons, figures | roadmap 3.3 schedule; owner list 9 (one tick, key in words) | hairline; Nunito 16; heads 14 capitals ui-m/ui-l; group rows --oc-rubric; tabular numerals | heads 12, cells 14, scrolls sideways if it must | shared; the tick for Pricing only |
| 6 | Field list (`dl.sg-fields`) | label and value pairs | roadmap 3.3 | --oc-rubric labels 14 capitals; values Lora 16 | label above value | shared |
| 7 | Action row (`.sg-actions`, `.sg-btn--main`, `.sg-btn--plain`) | one gold action, plain second actions | owner list 7; Button.jsx drawing kept | --color-gold-500, --oc-btn-fill/ink/border, 44 px | stacked, full width, gold first | site's own |
| 8 | Form field (`.sg-field`, `.sg-q`, `.sg-help-line`) | one setting | X-42 "?" marks; native `select`; product focus ring | BORDER_STRONG edge, inputs 16, help 14 ink-secondary, --sf-focus | "?" at 24 px | site's own |
| 9 | Folded filters (`.sg-filters`, `.sg-applied`, `.sg-linkbtn`) | narrowing a list | roadmap 3.1 Controls (fold over ten values); rubrics not pills; native `details` | hairlines between groups, labels 14 capitals, checkboxes in --oc-ink-strong | rows 44 px | group label shared; the rest site's own |
| 10 | Plate (`figure.sg-plate`, `.sg-plate-ring`) | one picture of the thing itself | BB seam "plate" | hairline, space-1 ring on parchment-100; caption Nunito 14 | full width | site's own |
| 11 | Card at +1 (`.sg-cards`, `.sg-card`) | dense pages: three alike things | BB density rule, three tones | --parchment-step-card, hairline, space-5/6 | one column under 900 px | site's own |
| 12 | Ruled list with index (`.sg-index`, `.sg-roll`, `.sg-roll-group`) | a section's contents, a name and one fact each | roadmap 3.3 roll; 4.E2 add 1 | hairlines, --oc-rubric group heads, tabular numerals | rows 44 px | shared (the dossier's margin index is its alone) |
| 13 | Notice (`.sg-notice`) | one state, one way onward | roadmap 3.1 empty and error states | Lora 16, closing hairline | same | site's own |

Not used, being the dossier's alone (roadmap 3.3): its sheet head, index tabs, entry formula, account with leaders, margin index, clerk's and rating words.

Spacing: each device takes its spacing from its own rules (`.sg-block` gives 48 px between devices). None reads the sheet's edge or padding.

## A replacement ground (the wash)

Block 1 of `site-grammar.css` is the only part that frames the page and may be swapped whole. A replacement keeps the root `.sg` and provides `.sg-sheet` with flat, opaque `--sg-paper` (the page tone, #FBF5E6) under every text box; a content box at most `--sg-content-read` (552 px) wide for `.sg-sheet--reading` and `--sg-content-work` (942 px) for the working form, and an edge-to-edge content box with 20 px side margins at 600 px and under.

## Choices where the law is silent

| Choice | Taken | Refused | Why |
|---|---|---|---|
| Reading width | 552 px line, 666 px sheet | 708 px line (layout.prose 820) | 552 gives 69 to 76 characters; 708 runs near 90; 666 is the Terms sheet already accepted |
| Working width | 1040 px sheet | 1200 (layout.page); 820 | 1200 leaves 120 px of painting a side; at 820 three cards fall to about 22 characters a line |
| Painting above the sheet, desk | 96 px (space-10) | 42 px (Terms) | the header's feather hangs to 109 px; a 1040 px sheet at 42 px would lie under it |
| Band on a phone | 64 px (space-9) | 96, 128 | the scrim shows the painting at 2 to 7 percent there either way; 64 costs least of the first screen |
| Sheet's end | desk: 64 px of painting, then the footer; phone: runs into the footer | a gap on the phone | on a phone the dark footer closes it; a band of cream-washed painting read as an empty strip |
| Column and label heads | capitals, Nunito 700, 14 desk / 12 phone | Lora small capitals at 13 | the floor is 14; Lora has no true small capitals, and synthetic ones are banned (OC 4) |
| The tick | drawn with two strokes | a ✓ glyph | neither loaded face was shown to hold one; a fallback face would break "only faces the site loads" (glyph coverage not checked: PLAUSIBLE) |

## mount.cjs

Start the preview if nothing answers on 4180 (in the background): `cd srv && /home/user/wt/third-join/node_modules/.bin/vite preview --config <grammar>/srv/vite.config.mjs`.

```
node mount.cjs <route> <fragment.html|-> [page.css|-] <1440|390> <out/prefix> [--old] [--no-full] [--dsf=1|2] [--focus=<sel>] [--bg=<painting>] [--measure]
```

It opens the route with its real header, footer and painting, hides what `main#main-content` holds (kept in the DOM), appends your fragment under one `.sg`, injects `site-grammar.css` then your stylesheet, and waits for fonts. It writes `-first.png`, `-full.png`, `-anatomy.json`, `-tells.json`, `-summary.json` (signs by kind), and with `--measure` `-measure.json` (characters a line of `.sg-prose p`, worst text contrast, the sheet's edge against the painting). `--old` captures the route as it is, same framing. Owner pictures at the default dsf 2, yours at `--dsf=1`. Requests off localhost are aborted.

## Words the grammar adds to a page (for the owner's veto)

| Words | Where | Note |
|---|---|---|
| "Clear all" | folded filters | new |
| "Filters: " followed by the applied values, comma separated | folded filters | "Filters" is the Gallery's own button word; the line form is new |
| "Included" as the tick's key | pricing table | the table's own word, now printed once as a key |
| "Help: <field label>" | the "?" mark's spoken name | the pattern the product already uses ("Help: Settlement Tier") |

Case changes no word ("CULTURAL TRADITION" set "Cultural tradition"). The specimen's numbered labels go on no page.
