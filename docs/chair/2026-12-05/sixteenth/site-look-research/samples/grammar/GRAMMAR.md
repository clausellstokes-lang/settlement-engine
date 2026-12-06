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

## The wash

The second ground, in place of block 1 (the sheet). The page keeps its own painting under one even veil of the paper's colour (#FBF5E6); along an uneven outline seeded by the page's name, that colour rises to flat opaque paper under the content, plus a margin: no card, no edge, nothing rounded, no shadow. On a phone the painting is set WHOLE across the head of the page, sized to the screen's width, and it scrolls with the page (a slice of a screen-filling picture did not read as a picture); it dissolves down into paper, and the paper runs edge to edge. Under the wash the sheet's top padding on a phone is 12 px, not 32, so a page's first line stands about 20 px higher. The header strip and the footer are not touched. The painting is never drawn with `background-attachment: fixed` (the product's own comment says iOS Safari ignores it).

```
node mount.cjs <route> <fragment|-> [page.css|-] <1440|390> <out/prefix> --ground=wash [--veil=0.62] [--wash-name=<name>] [--measure] [--scrolled]
```

- `--ground=sheet|wash`: default `sheet`, today's behaviour, unchanged. `--old` ignores it.
- `--veil=<0..1>`: the even veil over the painting, default 0.62; read only with `--ground=wash`.
- `--wash-name=<name>`: the outline's seed name (FNV-1a of "<name>:wash"). Default: the route's first path segment (`/gallery/dunham` gives `gallery`, `/` gives `home`, `/settlements` gives `library`). Any name works; the outline is made on demand.
- `--scrolled`: also writes `<prefix>-scrolled.png`, the screen one viewport down (either ground).

The wash injects, after `site-grammar.css` and the page's stylesheet: the page's outline, `ground/wash.css`, `ground/wash-grammar.css`, the veil. Files in `ground/`: `gen-wash.cjs` (the final outline settings; `node ground/gen-wash.cjs [names]` writes `css/` and `svg/`, pre-generated for home, terms, privacy, pricing, gallery, compendium, create, library, account, about, roadmap, covenant, bounty), `wash.css` (the veil and the paper as `main#main-content::before`), `wash-grammar.css` (the sheet keeps its box and padding, loses its paper and hairline).

Two widths, as the grammar has them: a page whose every sheet is `.sg-sheet--reading` gets the paper cleared for the reading sheet's box (666 px); every other `.sg` page for the working sheet's box (1040 px). If any of `.sg`'s content (a head row, a line between two sheets) reaches beyond that at the sides, the tool widens the clearing to hold it and says so (`clearingWidened` in the summary). At 600 px and under the paper runs edge to edge and the content keeps the sheet's phone margins.

With `--measure` on the wash, `-measure.json` adds `groundOffPaper`: with `.sg`'s content made invisible, every pixel under its text line boxes, controls and pictures is read on each screen while scrolling (steps of 0.6 of a viewport; boxes under the header, footer or anything fixed skipped), and counted off paper if any channel differs from #FBF5E6 by more than 2. `pixels` and `offPaper` are device pixels at the run's dsf; `worst` names the boxes off paper. Text inside a closed `details` is not counted. The sheet's edge against the painting is reported as not applicable (`edge.applicable: false`).

The one rule for a builder: nothing in a page may depend on a sheet's edge. On the wash the sheet has no edge, no paper of its own and no hairline; whatever a page draws must read the same with the sheet's box invisible.

## Choices where the law is silent

| Choice | Taken | Refused | Why |
|---|---|---|---|
| Reading width | 552 px line, 666 px sheet | 708 px line (layout.prose 820) | 552 gives 69 to 76 characters; 708 runs near 90; 666 is the Terms sheet already accepted |
| Working width | 1040 px sheet | 1200 (layout.page); 820 | 1200 leaves 120 px of painting a side; at 820 three cards fall to about 22 characters a line |
| Painting above the sheet, desk | 96 px (space-10) | 42 px (Terms) | the header's feather hangs to 109 px; a 1040 px sheet at 42 px would lie under it |
| Band on a phone | 64 px (space-9) | 96, 128 | the scrim shows the painting at 2 to 7 percent there either way; 64 costs least of the first screen |
| Sheet's end | desk: 64 px of painting, then the footer; phone: runs into the footer | a gap on the phone | on a phone the dark footer closes it; a band of cream-washed painting read as an empty strip |
| Column and label heads | capitals, Nunito 700, 14 desk / 12 phone | Lora small capitals at 13 | the floor is 14; Lora has no true small capitals, and synthetic ones are banned (OC 4) |
| Action row on a phone with one gold and several plain actions | the gold full width, the plain ones sharing one row (built in the Gallery sample's own stylesheet for the frame) | every button stacked full width | four stacked buttons read as a column of equals; Report is not the equal of the main action |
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
