# DEFECTS CHECK 1: STATE

`git rev-parse HEAD` at seating = 481525cfe10e606b37cdf1bab1e645a86c15b345 (the defects lane's tip). Branch `lane/defects-check-2026-12-09`, cut from that HEAD. A READER: nothing of the product is changed by this seat; this folder (STATE, tools, out) is all it pushes.

Base 36da4bddd50fa3510a248b78cf6b2f819630c07f. Cures: P41 afe49603d, P41b 8a4bfb751, P43 91568ba94, P44 ccf8f0838, P42 3e8f222dd.

## WORDS SO FAR (2026-12-09T02:09Z)

| cure | word | on what |
|---|---|---|
| P41 | PD STANDS | read in the browser, no simulation: R1 below |
| P41b | PD STANDS UNDER A SIMULATED KEYBOARD | the owner's look settles it (R2's three things) |
| P43 | PD STANDS UNDER A SIMULATED KEYBOARD | the owner's look settles it (R2's three things) |
| P44 | PD STANDS | R1 and R4 |
| P42 | PD AMEND | at rest the tab covers the "Back" of the 11 compendium section pages at all three phones: a tap on "Back" opens the chat (R3) |

## METHOD

Builds: `git archive` of the base and of the tip into the scratchpad (outside this checkout, never written after), `node_modules` linked, `vite build --mode e2e` each (EXIT 0 both), served by `vite preview --mode e2e` (base on 4301, tip on 4302). Chromium from `/opt/pw-browsers/chromium` (the repository's Playwright 1.60.0 driving it). Phones: `isMobile` + `hasTouch`, device scale 1, taps by touch; the desk 1440x900 by mouse. The session: the e2e suite's own localStorage seam `settlement_mock_auth`, role admin (no real account, no network account of any kind).

My instrument, `tools/pd-r1.cjs` with `tools/pd-lib.cjs` (boxes read from the page by `getBoundingClientRect`): on /create, the tab at rest; the tab tapped; the first-open chat empty and typed; the P44 close; one send; the grown log. For EVERY control inside the chat (the box, the send arrow, the close), not only the send arrow: its box's overlap in px squared with the bottom bar's box; `elementFromPoint` at its centre and four 2 px-inset corners; and every point of a 2 px grid over its whole box (own / all). Readings in `out/r1.jsonl`, a digest in `out/r1-summary.txt`.

The builders' cases, by name (`-g "P41|P43|P44|P42"`, project chromium, `--trace off`), through `sh scripts/gate-tail.sh`, under a scratch config outside the tree (`tools/scratch-playwright.config.example.mjs`: the tree's own `playwright.config.js` unchanged plus the container's Chromium, an absolute testDir and the dev server's cwd): at the tip as built, and at the base with the tip's `e2e/phone-horizontal-overflow.spec.js` laid in (a third scratch tree; the base's own files untouched).

## R1. EACH GUARANTEE, BY MY OWN MEASURE, BASE BESIDE TIP

P41, THE SHEET STANDS ON THE BAR (no keyboard; this is read, not simulated). Bar box 0,799,390,45 / 0,887,430,45 / 0,595,360,45 at both trees.

| state | tree | 390x844 | 430x932 | 360x640 |
|---|---|---|---|---|
| first open, empty | base | send 88/484 grid points its own, overlap with the bar 1584 px sq; the box 1764/4032, overlap 9072 | the same | the same |
| first open, empty | tip | box 3232/3232, send 483/484, close 483/484; overlap 0 for each; all five points own | the same | the same |
| first open, typed | base | send 88/484 (1584); box 252/2520 (9072) | the same | the same |
| first open, typed | tip | box 2020/2020, send 483/484, close 483/484; overlap 0 | the same | the same |
| grown log | base | close 483/484 (0); box 2754/4896 (8568); send 176/484 (1232) | box 1038/3460 (9688); send 176/484 (1232) | box 2484/4416 (7728); send 176/484 (1232) |
| grown log | tip | close, box, send: 483/484, 4896/4896, 483/484; overlap 0 | the same, overlap 0 | the same, overlap 0 |

The one grid point in 484 a tip control does not own is its outer corner pixel, where the rounded corner gives the point to the row beneath (never to the bar). At the base a real tap on the send arrow is refused by the browser at every phone size ("a button of the page's subtree intercepts pointer events": the bar), recorded in `out/r1.jsonl` as `SEND NOT TAPPABLE AT ITS POINT`; at the tip every tap of my run landed on its own control. So no control of the chat is covered by the bar at the tip, at the three sizes, empty, typed and grown.

P41b AND P43, THE KEYBOARD (simulated, see R2). Gap = the keyboard's edge (`innerHeight - L`) minus the foot of the typing row (`.sf-door-chat-composer`); in brackets, the row's foot to the bar's top. Every size reads the same to the pixel, at both modes (A the builders' simulation, B mine driving the product's own listener).

| chat | tree | no keyboard | L 30 | L 45 | L 150 | L 300 |
|---|---|---|---|---|---|---|
| first open | base | 9 (under the bar by 36) | -21 | -36 | -141 | -291 |
| first open | tip | 54 (9 over the bar) | 24 (9 over the bar) | 9 | 9 | 9 |
| grown log | base | 17 (under the bar by 28) | 17 | 17 | 17 | 17 |
| grown log | tip | 62 (17 over the bar) | 32 (17 over the bar) | 17 | 17 | 17 |

So at the tip: with no keyboard both chats stand on the bar (P41); a keyboard shorter than the bar does not move them; from the bar's height up, the first-open row stands 9 px over the keyboard's edge and the grown row 17 px, each exactly as far as it stands over the bar with none: the bar's height is not added (P41b), and the first-open row is above the keyboard as the grown row is (P43). Every control of the row (the box, send, close) reads the same gap.

P44 AND P42 at /create (their whole readings are R4 and R3): at each phone the first-open chat draws `Close the Surveyor`, 44 by 44, after the send arrow (send at x 217, close at x 267); a tap closes it; focus goes to the tab; the draft "half a thought" is there on re-opening; the tap where the sheet stood is taken by the page (`img`, `article`, `div` of the page, never the door). At 1440x900 the first-open chat draws no close at base or tip. The tab at rest: base 44 by 44 at the left edge's middle (top 400 / 444 / 298), its label at opacity 0 and OUTSIDE its box (x 43 to 141.5): an empty box; tip 116.5 by 44 at (0, 96) at all three sizes, the label "Ask the Surveyor" at opacity 1 wholly inside; with the first-open chat up the tab's visibility is hidden and its centre is the page's.

THE BUILDERS' CASES: at the tip 5 passed (P41, P41b, P43, P44, P42). At the base with their spec laid in, 5 failed, each red: P41 "at rest, another control takes a tap on the send glyph"; P43 "with no keyboard the first-open row stands on the bar, never under it" (its first arm); P44 "the first-open chat on a phone draws no control that closes it"; P42 "at rest on a phone the tab's label is not shown: an empty box"; P41b by a timeout clicking the send arrow (the bar takes the click), so at the base P41b's case falls on P41's defect before its own arm is reached (its own red was shown by its builder at P41's tip, where the send arrow was already clear).

WHERE MINE AND THEIRS DIFFER: theirs read 390x844 only; mine read the three phones and the desk. Their P41 reads the send arrow's five points; mine reads every control of the chat (the box and the close too) over a 2 px grid and the box overlap, in the grown log as well. Their keyboard cases set the property on the sheet; mine also drive it through the product's own `visualViewport` listener (mode B), which they do not exercise. No figure of theirs that I re-read differs from mine (54, 62, 9 and 17; 0,717,320,82; 116.5 by 44 at (0, 96)).

## R2. THE KEYBOARD IS SIMULATED

WHAT THE SIMULATION IS. A headless browser draws no software keyboard and shrinks nothing for one. Mode A (the builders', P41b and P43): the lift is written straight onto the sheet as the shell writes it, `dialog.style.setProperty('--sf-door-kbd-inset', L + 'px')`, and the keyboard's edge is taken as `innerHeight - L`. Mode B (mine): before the page's scripts run, `window.visualViewport` is replaced by a stand-in whose `height` is `innerHeight - L` and `offsetTop` 0 and which fires `resize`; the product's OWN effect (SurveyorTextIntentShell.jsx, THE MOBILE KEYBOARD INSET: `max(0, round(innerHeight - vv.height - vv.offsetTop))` on `resize` and `scroll`) then writes the property. A and B read the same to the pixel at every lift and size, so the chain from the API's report to the sheet's padding is the product's and it holds; what is stood in is only the report.

HOW A REAL BROWSER REPORTS A KEYBOARD, AND WHETHER THE PRODUCT READS THAT SAME THING (training knowledge, not seen here): iOS Safari, and Chrome on Android from version 108 (its default `interactive-widget=resizes-visual`; index.html sets no `interactive-widget`), shrink the VISUAL viewport for the keyboard and leave the layout viewport, and so `innerHeight` and the fixed bar, where they were: that is exactly the shape the formula reads. A browser that resizes the layout viewport instead gives the formula 0 and carries the bar above the keyboard, where standing on the bar is right. What I could see in real Chromium (no stand-in, `tools/pd-zoom.cjs`): a pinch zoom set through the DevTools protocol shrinks the same visual viewport (1.5x: `vv.height` 563 of 844; 2x: 422), the product's listener fires and writes 281 px and 422 px, and at the tip the first-open sheet follows it (padding 244 px and 385 px, the row's foot from 790 to 554 and 413, inside the zoomed view's foot); at the base the first-open composer ignored it (8 px). So the product reads the visible area's foot, whatever moves it: a keyboard in the browsers above, and a zoom too (the grown log did so at the base already; since P43 the first-open chat does as well). That is consistent with the guarantees, said so the owner is not surprised by it.

WHAT THE SIMULATION CANNOT SHOW: (1) the real numbers of a real keyboard: whether `innerHeight - vv.height - vv.offsetTop` equals the keyboard's top on his phone, including iOS's scroll of the page to the focused box (`offsetTop` above 0) and the suggestion strip; (2) the keyboard's slide: the stand-in lifts in one frame, a real keyboard animates, and a browser may report the resize only at its end, so the row can lie under the keyboard during the slide; (3) the bar on a device: `--sf-bottom-nav-h` is `calc(45px + env(safe-area-inset-bottom))` and the headless inset is 0 (index.html sets no `viewport-fit=cover`, so it should be 0 on an iPhone too: inferred).

THE THREE THINGS FOR THE OWNER'S OWN PHONE:
1. Open the chat by its tab and tap the typing box so the keyboard rises: the whole typing row (the box, the send arrow, the cross) stands just above the keyboard, not behind it, and not a thumb's width (the bar's height, about 45 px) above it. (P43)
2. Send one message, then tap the box again with the keyboard up: the grown chat's typing row stands just above the keyboard in the same way, not a thumb's width above it. (P41b)
3. Put the keyboard away with the chat still open: the chat stands on the bottom bar with every button of the bar showing below it, and the send arrow and the cross each take a tap. (P41 on a real device, its own bar and inset)

## R3. P42, "AT REST IT COVERS NO CONTROL ON ANY PAGE": MY OWN CENSUS

Instrument: `tools/pd-census.cjs` (digest `tools/pd-census-digest.cjs`). Paths (`out/paths.json`, 40): the 28 routes of `src/lib/routes.js` on which the door is allowed (the retired ones land where they redirect), `/`, and the compendium's 11 section pages (`/compendium/<slug>`, from `staticUrls()`, reached by a tap on their links in /compendium). Each at 390x844, 430x932, 360x640, signed out and with the mock session, base and tip. A control: every visible `a[href]`, button, input, select, textarea, summary, ARIA button, link, tab, checkbox, switch, menuitem and focusable element in the viewport, the tab's own excepted. The test: the tab's WHOLE box against each control's WHOLE box (any overlap of area above 0), and separately every control whose edge comes within 8 px. Then a screen down, at the end, and SWEPT: every 24 px of scroll from the top to the end, each control that passes under the tab named once. 480 page readings, 0 errors; the sweeps read 30,204 scroll positions at the base (9,998, 9,421 and 10,785 at 390, 430 and 360) and as many at the tip. Readings in `out/census.jsonl`, digest `out/census-digest.txt`.

SIGNED OUT: the tab is drawn on 0 of 40 paths at every size, at base and tip (the door draws nothing for a visitor without the Surveyor).

AT REST, WITH THE SESSION (overlaps of area above 0):

| tree | 390x844 | 430x932 | 360x640 |
|---|---|---|---|
| base (44 by 44, the left edge's middle, an empty box) | 6: /about/guide "Quick start" 24x21 and "Power user" 24x6; slivers of 1 px on /compendium/powers, /living-world, /a-z (3) | 6: /create and /workshop "Basic" 11x34; /about/guide "Power user" 24x44; slivers on /compendium/powers and /a-z (3) | 4: /create and /workshop "Thorpe" 11x28; /settlements "New campaign" 16x19; /gallery "Settlements" 12x19 |
| tip (116.5 by 44 at (0, 96)) | 11: the "Back" button of every compendium section page, 45x41 of it | 11: the same, 45x41 | 11: the same, 45x36 |

THE FINDING. On all 11 compendium section pages (/compendium/tiers, economy, powers, institutions, magic-and-religion, stress, calamity, neighbours, operations, living-world, a-z) the page's own "Back" button (box 28,93,45,44 at 390x844) lies under the tab at rest. By a real touch tap (`tools/pd-back.cjs`, `out/back.jsonl`; /compendium/tiers reached by a tap on "Tiers"): at the tip only 22 of 506 grid points of "Back" are its own at 390x844 (44 at 430x932, 68 at 360x640); its centre is the tab's; a tap at its centre OPENS THE SURVEYOR CHAT and the page stays; at the base the same tap goes back to /compendium (503 of 506 its own). The builders' census read 28 paths and did not read these 11 pages; their case reads two cards of /about/guide. So P42's tab at rest covers a control on 11 pages at all three sizes, where the base's tab covered none of them; the tip covers 11 controls at rest at each size, the base 6, 6 and 4.

THE DM SCREEN AT 360x640 (`tools/pd-screen-edge.cjs`): the tab's foot at y 140, the "DM view" button's top at 140.34: a 0.34 px gap (at 390x844, 5.06 px). `elementFromPoint` 1 px above that top is the tab; at the top and 1 px into it, the control's own wrapper; from 2 px in, the control. A touch tap 1 px into "DM view" reaches the page (its wrapper), not the tab; the chat stays closed. So the tab does not take that control's own edge in the browser; a fingertip is some 40 px across, and where a tap aimed at the control's upper edge also covers the tab, the phone's own touch adjustment decides (inferred, not measurable here).

SCROLLED. The tab is fixed at (0, 96); what passes under it is the page's own left column, 96 to 140 px from the screen's top, as a person scrolls. A screen down: 5, 8 and 8 controls under the tab at the tip (390, 430, 360), 4, 3 and 2 at the base; at the end, 4, 10 and 10 at the tip, 3, 5 and 0 at the base. Swept through every scroll position: 333, 316 and 364 distinct controls pass under the tip's tab (273, 263 and 290 under the base's); most on /compendium/a-z (about 220 at each size, its left-hand list of terms), then /about/guide (16 to 17), /pricing (6 to 14), the compendium's sections, /create (the size buttons "Thorpe" and "Hamlet" at the page's top, "Basic", the "Visit" cards), /settlements ("New settlement", "New campaign"). What a person meets: while they scroll, the left part of the row that passes just under the header is behind the tab, and a tap there opens the chat; at rest the tab sits where the compendium pages put their "Back".

THE HEADER AND THE FLOATING BUTTONS (`tools/pd-float.cjs`, `out/float.jsonl`, /about/guide at the top, a screen down and at the end): the header's controls end at y 44, the tab begins at 96: 52 px clear at every size. The only floating scroll button drawn in these readings is "Scroll to top" at the right edge (330,674 at 390x844; 370,762 at 430x932; 300,470 at 360x640), never near the tab; "Scroll to bottom" was not drawn in these readings. In the census, at rest and in every sweep, no control of the header, the bar or the floating buttons ever met the tab: all overlaps are the page's.

A MADE SETTLEMENT OPEN (`PD_MADE=1`, `out/census-made.jsonl`: /create, "Forge a town" pressed, the reveal skipped, the dossier drawn with "Save to Library"): at rest the tip's tab covers the dossier's own "Back" (53x33 of it at 390x844, 53x39 at 430x932, 53x28 at 360x640); the base's tab covered a sliver (31x44) of the dossier's title strip. By a real tap (`tools/pd-made-back.cjs`, `out/made-back.jsonl`, 390x844): the dossier's "Back" at 28,85,53,44, its centre the tab's at the tip, and a tap there OPENS THE CHAT; at the base its centre is its own and the chat stays closed. A screen down and at the end, the tip's tab lies over the dossier's sticky title strip (104x44) and the "Systems Health" toggle (101x18 to 101x21); swept, 9 to 11 controls of the dossier pass under it (6 at the base).

## WORD FOR P42 (R3)

`PD AMEND`. What stands: on a phone held upright the tab shows "Ask the Surveyor" inside its own 116.5 by 44 box at opacity 1 (R1), it is never the empty box at rest, and it is not drawn while the first-open chat is up (visibility hidden, its centre the page's). What must change, as a guarantee: AT REST, ON A PHONE, THE TAB'S BOX MEETS NO CONTROL'S BOX ON ANY PAGE A PERSON CAN REACH, THE COMPENDIUM'S ELEVEN SECTION PAGES INCLUDED: THEIR "BACK" TAKES ITS OWN TAP AND GOES BACK, AND SO DOES A MADE SETTLEMENT'S "BACK", AT 360x640, 390x844 AND 430x932. As built, a tap on "Back" in any compendium section, or on a made settlement's "Back", opens the chat instead.

## R4. P44, CLOSING BY TOUCH (from R1's run, `out/r1.jsonl` rows `p44`)

At 390x844, 430x932 and 360x640 at the tip: the first-open chat draws one `Close the Surveyor`, 44 by 44, after the send arrow (send at x 217, close at x 267, the same row; in the DOM, send then close). Its spoken name is its accessible label, "Close the Surveyor", role button (read from the element's `aria-label`, the name the browser gives it; not heard through a screen reader). "half a thought" typed, the close tapped: no chat remains; FOCUS GOES TO THE TAB ("Ask the Surveyor"), which is drawn again; a touch tap where the sheet stood is taken by the page (the click's target `img`, `article`, `div` of the page, never the door) and opens nothing; the tab tapped again opens the chat with "half a thought" in the box. At 1440x900 the first-open chat draws no close at base or tip (0), and `tests/components/surveyorDoor.test.jsx` "one composer and nothing else" holds the desk's first open to no button at all. At the base no phone draws a close (0).

WORD FOR P44: `PD STANDS`.

## R5. THE RE-CAST ARM

`tests/components/surveyorDoor.test.jsx`, "on mobile Return inserts a newline and the ONE send glyph in the composer sends". BEFORE: `expect(within(chat()).getAllByRole('button').map(aria-label)).toEqual(['Send'])`: in the phone's first-open chat there is exactly one button and it is Send. AFTER: `.toEqual(['Send', 'Close the Surveyor'])`: exactly two buttons, Send then Close the Surveyor, in that order. STILL HELD: exactly one send control (an exact array admits no second "Send", and the arm's `screen.getByRole('button', { name: 'Send' })` throws on two); that the close comes after the send (DOM order). NO LONGER HELD: "the send is the only button", which the ruling replaced by "send and close are the only buttons". Not held by this arm, and not before either: what the close does (the e2e P44 case holds it, at 390x844 only). Nothing the old arm held about the send is lost.

## R6, R7, R8: WHAT IS READ AND WHAT IS NOT

R6, THE PLANTS: NOT READ (my context's line). Prepared and not run: `tools/pd-plants.sh` with a list of ten plants, the fault and one neighbour for each cure, each found exactly once in the tip's file (the list's forms are held back from this public file by rule 13 and kept in the seat's scratchpad) and `tools/pd-plant-check.cjs`; it plants in a scratch copy of the tip, reads my check and the builders' case, takes the plant out and prints the file's sha256 beside the tip blob's. To resume: `sh tools/pd-plants.sh <scratch> <repo> 481525cfe10e606b37cdf1bab1e645a86c15b345` with base and tip served as in METHOD. No plant was made by this seat; no file of any tree was changed.

R7, THE DESK: PARTLY READ. At 1440x900 (R1's run) base and tip read equal: the tab at rest 0,434,44,32, its label at opacity 0 at 43,442.5; the first-open composer 12,409,320,82 with one textbox and no button; typed, 12,421,320,58. In my run a send by Enter did not grow a log within 10 s at either tree, so the grown log at the desk is NOT READ, nor the tab's hover, keyboard focus, tucked and beside-the-log drawings (`tools/pd-desk.cjs` prepared, not run). The lane's own desk proof script is NOT IN THE REPOSITORY (the STATE names "the proof tool, a Playwright script over two builds"; no such file is in the diff), so its desk hold cannot be re-run from the tree: a finding of method, for the chair. THE DIFF base..tip, every file (17): `e2e/phone-horizontal-overflow.spec.js` (+310, five cases in their own describes), `src/components/surveyor/SurveyorDoor.jsx` (+3 -1), `src/components/surveyor/SurveyorTextIntentShell.jsx` (+5), `src/index.css` (+20), `src/styles/surveyorChat.css` (+16 -3), `tests/components/surveyorDoor.test.jsx` (one arm), `tests/lint/bottomAnchoredChrome.walker.test.js` (doc comment only), and under `docs/chair/2026-12-08/seventeenth/site-defects-e/` the STATE and nine pictures. `src/index.css` is the global sheet: its 20 new lines are all under `.sf-door-tab.sf-door-tab--phone` selectors, and `sf-door-tab` is used by `SurveyorDoor.jsx` alone (search of `src/`). Nothing outside the chat's own files and styles, its tests and the lane's record.

R8, THE COUNTS: NOT READ (the phone census file `e2e/phone-horizontal-overflow.spec.js` whole and the lane's 22 vitest files, on base and tip). To resume: the 22 files are the lane STATE's gate lists (P42's 21 and `tests/components/postGenCoach.test.jsx`); run each tree's list by name through `sh scripts/gate-tail.sh npx vitest run <files>`, and the spec through the scratch config. My own counts are above: R1 70 readings; R3 480 page readings and 60,408 scroll positions; the made settlement 6; the probes 6, 6, 2, 2.

## THE WORDS (2026-12-09)

| cure | word |
|---|---|
| P41 | PD STANDS |
| P41b | PD STANDS, under a simulated keyboard only: the owner's look settles it |
| P43 | PD STANDS, under a simulated keyboard only: the owner's look settles it |
| P44 | PD STANDS |
| P42 | PD AMEND: at rest on a phone the tab meets no control on any page a person can reach, the compendium's section pages and a made settlement included; their "Back" takes its own tap |

THE WHOLE READ: `PD AMEND` (P42). Read: R1 to R5, R7 in part. NOT READ: R6, R7's grown log and the tab's hover, focus and tucked drawings at the desk, R8.
