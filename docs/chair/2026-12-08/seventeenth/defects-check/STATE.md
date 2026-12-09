# DEFECTS CHECK 1: STATE

`git rev-parse HEAD` at seating = 481525cfe10e606b37cdf1bab1e645a86c15b345 (the defects lane's tip). Branch `lane/defects-check-2026-12-09`, cut from that HEAD. A READER: nothing of the product is changed by this seat; this folder (STATE, tools, out) is all it pushes.

Base 36da4bddd50fa3510a248b78cf6b2f819630c07f. Cures: P41 afe49603d, P41b 8a4bfb751, P43 91568ba94, P44 ccf8f0838, P42 3e8f222dd.

## WORDS SO FAR (2026-12-09T02:09Z)

| cure | word | on what |
|---|---|---|
| P41 | PD STANDS | read in the browser, no simulation: R1 below |
| P41b | PD STANDS UNDER A SIMULATED KEYBOARD | the owner's look settles it (R2's three things) |
| P43 | PD STANDS UNDER A SIMULATED KEYBOARD | the owner's look settles it (R2's three things) |
| P44 | to come with R4 (R1's figures below hold) | |
| P42 | to come with R3 (R1's figures below hold) | |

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

STATE: R1 and R2 read; R3 next, then R4 to R8.
