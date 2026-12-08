# REBUILD-GUARD 5: STATE

STATE: base `7283492efd2b12667b21b0a61cf9133a01869725` (`git rev-parse HEAD` at seating; the census lane's tip, REBUILD-GUARD 2's STOP). Branch `lane/rebuild-hues-2026-12-08`. Seated 2026-12-08 by the seventeenth chair (session_019yED1SKqbHW8cJMgVvEVp3). Start file: `docs/chair/2026-12-08/seventeenth/prompts/START-REBUILD-GUARD-2.txt` on `lane/chair-2026-11-08`, part 2 (the hues) only. No product file and no test is changed by this lane.

CONFIRMED means executed in this seat's container; UNVERIFIED otherwise.

## THE RULE (part 2 of `../rebuild-census/STATE.md`, with the chair's ruling, is the rule; this seat applies it unchanged)

What follows is only how this seat reads the words the rule leaves open, written 2026-12-08 before the first run.

THE TOOL. `tools/census.mjs` is a COPY of `../rebuild-census/tools/census.mjs` at 7283492 (another seat edits that file on the census lane; the two branches never touch one file). Its imports needed no change (the folder sits at the same depth as the census lane's). Of part 1 only `take` changes (it also collects the hues) and the dispatch. Added: `collectHues` (in the page), `hueTrace`, `hues` (the tables), `agreeHues`.

A USE, as the rule says: the text colour of a run (part 1's runs, with part 1's class); each border side with a width over 0 and a style not `none` (an `hr` included); a background colour whose alpha is over 0, on any visible element (part 1's test of visible). TWO ADDITIONS, in their own columns so the chair may strike them: (i) a `background-image` gradient's colour stops, on a visible element, role `gradient`; (ii) the `fill` and `stroke` of a visible `svg` shape (`path, circle, rect, line, polyline, polygon, ellipse`, not `none`, not transparent), role `svg`. Not uses: `box-shadow`, `outline`, `text-decoration-color`, pseudo-elements, images.

THE TOKEN. A colour is named by the first token whose value equals it (hex and alpha, case folded; `rgba(r,g,b,a)` literals compared by value), in this order: `color[...]`, `semantic.*`, `legacy.*`, the named exports of `tokens.js`, `launchSkin.*`, the CSS custom properties of `src/index.css` (`--x`), `swatch['#..']` (the registry of raw literals). No token: the literal.

THE FAMILY. (1) By the token's name where one matched and names a family: `parchment, ink, muted, text*, pageBg, cardBg, cardHover, cardBorder, BORDER, BORDER2, CARD*, PARCH*, INK*, MUTED, BODY, SECOND` neutral; `gold, GOLD*, cta(Primary)*, BORDER_STRONG, tintGold` gold; `slate, SLATE*, ctaAi*` slate; `launch*, Violet` purple; `red*, RED*, destructive*, operatorAlert, rubric` reds; `green*, GREEN*, success*` green; `amber*, AMBER*, warning*` amber; `info*, BLUE*, ring-blue` blue; `ring-mauve, founderRingAdmin` pink. (2) Otherwise by OKLCH of the colour (its alpha set aside; alpha 0 is not a use): NEUTRAL when chroma C < 0.012, or the hue is warm (45 to 110 degrees) and C < 0.05, or warm and lightness L > 0.85 and C < 0.065 (the parchments, inks, browns and muted of the house); else by hue: reds (oxblood and every red) at 355 to 45; AMBER at 45 to 75; gold at 75 to 110; green at 110 to 200; SLATE at 225 to 260 with C < 0.06; BLUE elsewhere in 200 to 280; LAVENDER at 280 to 330 with L > 0.8; PURPLE at 280 to 330 otherwise; PINK at 330 to 355. AMBER is a family the rule does not name (the house's warning ink, `amber-500`, hue 64): it is counted apart, never forced into gold or the reds.

THE MEANING, the rule's order, as this seat reads its open words:
1. data: `el.closest('svg, canvas, input[type=range], [role=slider], meter, progress')`; or the element or one of its three nearest ancestors has a class word (split on `-`, `_`, space and camel case) `chart`, `bar`, `bars`, `slider`, `meter`.
2. AI: the element or any ancestor has a class, test id or `aria-label` with a word part `ai` (a whole word after the same split) or containing `surveyor`, `analyst`, `narrat`; or the element's own text (below) matches `\bSurveyor\b` or `\bAI\b`.
3. paid or launch: the element or any ancestor has a class, test id or `aria-label` containing `price`, `pricing`, `purchase`, `premium`, `paid`, `founder`, `launch`, `subscri`, `checkout`, or the word `plan`/`plans`; or the element's own text does (the same words, `\b` bounded, `plan`/`plans` as whole words).
4. danger: `el.closest('[role=alert]')`; the element has `aria-invalid=true`; the element's own class, test id or own text names `error`, `danger`, `warning`, `delete`, `remove`, `destructive`.
5. success: the element's own class, test id or own text names `success`, `saved`, `done`, `complete`, `confirmed` (`[role=status]` adds nothing beyond its words).
6. tier ink: the element's own text, whole, case folded, is `thorp, hamlet, village, town, city, metropolis, wanderer, cartographer, founder` (and a plural); or its class names `tier`.
7. the main action: the controls (`button, [role=button], input[type=submit], input[type=button], a`) inside the open dialog if one is open (`[role=dialog], dialog[open], [aria-modal=true]`), else inside `main`, that are visible and have a FILLED GROUND (a background colour of alpha 0.5 or more that differs from the background behind it, or a gradient); of those, the largest box (width x height, rounded to the pixel). All its uses (fill, borders, the text colour of every run inside it) are the main action. A tie: both are taken, and the table names both.
8. a control's own chrome: the element or an ancestor is `button, [role=button], [role=tab], [role=switch], [role=menuitem], summary, input, select, textarea`, or an `a` that has a fill, a border, or stands alone (part 1's test).
9. a link in running text: the element is inside an `a` and its run's part-1 class is reading prose (for a text use); for a border or fill, the `a`'s own text is under a reading-prose block.
10. structure: a border (or `hr`) not on a control; the text of a heading (`h1-h6, [role=heading]`); a rubric: text set in capitals (`text-transform: uppercase`, or two or more letters and no lower case) with `letter-spacing` over 0.
11. decoration: `el.closest('[aria-hidden=true]')` with a glyph or a fill; a fill (or gradient) of a box that is not a control.
12. unclassed.
THE ELEMENT'S OWN TEXT, for 2 to 6: its `innerText` collapsed when 80 characters or fewer, else the text of its own text nodes only.

THE ONE MEANING (roadmap item 7, as the seating prompt states it), the test of "in its one meaning": gold, the main action; reds (oxblood), structure or danger; slate, the AI register; purple, paid or launch; green, success. Everything else a ruled family carries is "outside", table (c). Blue, lavender, pink and amber have no meaning under item 7; every use of theirs is listed in (d). Neutral uses are counted, never classed for a ruling.

## PROGRESS
- [x] the collector works on one page (CONFIRMED 2026-12-08: `take --only pricing` on a build of 7283492, both widths; 335 uses at 1440, the main action the $9.99 credit pack's button "Available at launch")
- [x] take twice, agree (CONFIRMED 2026-12-08, on a production build of 7283492: runs A and B, 136 page-widths each, 0 failed; `agree-hues` exit 0, every use and every main action equal; part 1's `agree` exit 0 too)
- [ ] trace (source lines)
- [ ] HUES.md (a) to (e) and the main-action column (push after each)
- [ ] report to the chair
