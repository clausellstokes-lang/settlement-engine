# GROUND GUARDS 1: STATE (branch `lane/site-ground-guards-2026-12-09`)

`git rev-parse HEAD` at the start: b23ebcb1c968b3c75c9d6b74e88ab3b46530c064 (the ground lane's tip, as the seating
prompt expected). Seated 2026-12-09 ~03:17 UTC by the seventeenth chair (session_019yED1SKqbHW8cJMgVvEVp3) to make the
three guards PAGE CHECK GROUND found not biting (A1, A2, A3) bite. This branch changes ONLY `e2e/pinned-footer.spec.js`,
`docs/chair/2026-12-08/seventeenth/site-ground/tools/mainChildren.mjs` and this file. NO PRODUCT FILE CHANGES: every plant
below was made in the working tree by one exact one-place replacement and restored by copy from a saved original, its
sha256 read equal after each; `git status` showed only the spec (and, later, the tool and this file) modified.

HOW THIS SEAT RAN THINGS: `npm ci`; the headless shell link `/opt/pw-browsers/chromium_headless_shell-1223 ->
...-1243` (as SITE-GROUND 9 made it); every e2e case by NAME through `sh scripts/gate-tail.sh npx playwright test
e2e/pinned-footer.spec.js --project=chromium --trace off -g "<name>"` (the dev server the config starts; a plant in a
stylesheet is read by that server as it stands when the run starts).

THE ORIGINALS' sha256 (each re-read equal after every restore):
- `src/styles/siteWash.css` c953c1aa60608c2488cd1ad0e3d5b5975bd2002bace44bf6c52d4f4638baae7f
- `src/styles/siteGrammar.css` 2ceddd106a049c57a16156b2e00ca080545732f112fff31736ac63a9de28f5b1
- `src/styles/aboutPage.css` dbf86a22625be1aa9db5401478a388e8794bd0f069e50bb5e885f84e4c1383e0
- `src/components/about/AboutWhatThisIs.jsx` 077a942b111c1e2020bd94b5f7c6e6ecd455eae685cbcc3ad19f9959adfe44f7

## A1: A FIXED LAYER INSIDE THE WRAPPER (BITES)

(a) THE READER'S FINDING, REPRODUCED AT b23ebcb1c (03:21 UTC). P2 planted as the reader made it, in siteWash.css:
`.page-wash main#main-content > * { position: relative; }` -> `... { position: relative; z-index: 0; }`. The lane's three
cases by name: the named case ("the generation reveal covers ..."), the arm ("... every fixed layer is painted against
the shell ..."), proof (a)'s case: 3 passed. GREEN though the thing is broken (the new case below, on the same plant,
shows a layer at z 45 on the wrapper painted UNDER the phone footer's Terms).

(b) THE GUARD: a new case in `e2e/pinned-footer.spec.js`, "on a washed page a fixed layer mounted inside the wrapper or
deep in it is painted as one on main, and as on the page without the wash". On /terms and /privacy, phone 375 x 812 at
the end of the page and desk 1280 x 800 at the top: a stand-in (fixed, inset 0, opaque) at the reveal's z-index (read
from PipelineReveal.jsx, 45) and at 1000 is mounted in turn ON <main>, ON the wrapper (main's direct child, `div.sg`)
and on the DEEPEST element of the wrapper; at each, what is painted at the footer's Terms (when in view) and at the
header's centre. It reds when (1) a mount inside the wrapper is painted otherwise than the mount on <main> on the same
washed page (a stacking context on the wrapper, whoever's rule makes it), or (2) any mount point is painted otherwise
than on the same page with `page-wash` taken off its painted wrapper (the page without the wash). Presence controls:
the page stands on the wash; the wrapper has an element at depth 3 or more; the z 1000 layer on <main> wins over the
header; on the phone the Terms link is in view; the wash is truly taken off before (2).

THE PLANTS RED IT (each run beside the two old paint cases):
| plant | the named case | the arm | the new case |
| --- | --- | --- | --- |
| P2, siteWash.css, the cure's rule given `z-index: 0` | GREEN | GREEN | RED: "/terms 375: a layer at z 45 on the wrapper (div.sg) is painted at Terms as one on main", expected "the layer", received "Terms" |
| isolation on the wrapper by the WASH: siteWash.css, `... > * { position: relative; isolation: isolate; }` | GREEN | GREEN | RED, the same line |
| isolation on the wrapper by the PAGE: siteGrammar.css, `.sg { isolation: isolate; }` put before `.sg .sg-vh {` (a page's own rule: it holds on the page without the wash too, so only check (1) can see it) | GREEN | GREEN | RED, the same line |

(c) THE UNPLANTED TREE: the new case GREEN three runs (`--repeat-each=3`, 03:23 UTC: 3 passed, 20.6 s).
(d) RESTORED: siteWash.css and siteGrammar.css copied back from the saved originals after each plant; sha256 equal to
the values above.

A SHORT PAGE: this case uses NO short page. /terms and /privacy are read whole; at the phone it reads at the END of the
page (scrolled to max: the in-flow footer in view) and at the desk at the TOP (the band pinned). What it reads is
paint order at two fixed points of the screen (the Terms link's centre, the header's centre), not where the sheet
stands; it assumes only that each page is long enough that the phone's Terms link is in view at the end (a presence
control says so if not). If the other seat's centring of a short page changes /terms or /privacy themselves (it should
not: both are long), run it again.

## A2: AN AUTHORED POSITION IN ANY STATE THE PAGE CAN REACH (BITES)

(a) THE READER'S FINDING, REPRODUCED (03:25 UTC). P4 planted as the reader made it: in `src/styles/aboutPage.css`
`.sg.pc-later { position: sticky; top: 0; }` (put before its `@media (min-width: 601px) {`), and ONE line in
`AboutWhatThisIs.jsx` after `useAboutHashScroll();` that puts the class `pc-later` on `main#main-content > .sg` at the
visitor's first scroll. Proof (a)'s case by name: 1 passed, GREEN. The position IS lost (a script on the dev server,
/about/what-this-is at 1280 x 800): at rest `sg` relative; after one wheel scroll `sg pc-later` computes `relative` on
the washed page and `sticky` once `page-wash` is taken off.

(b) THE GUARD: proof (a)'s case ("on a washed page no direct child of main is given a position by a stylesheet the wash
would override") now reads each rule IN ANY STATE THE PAGE CAN REACH, by `reachingSelectors` (in the spec): for each
selector of a rule's list, its SUBJECT must name the child by its own class, id or element (a simple selector the child
satisfies now; a subject that is a pseudo-element is skipped: it positions that, not the child); every further class,
attribute and state the subject asks for is dropped (`.pc-later`, `:hover`, `[data-x]`, `:not(...)`), and each compound
before it keeps only its element and id (an ancestor's later class or state: `html.pc-scrolled`); the child must match
the relaxed selector. A rule matching at rest is still read as before. And it reads every stylesheet UNDER `src/` (parsed
in the page by `CSSStyleSheet.replaceSync`), not only those loaded, since a chunk not yet loaded is a state the page can
reach; the wash's own sheet and its outlines (`src/styles/wash/`) apart, as before. New presence controls: the sheets
under src/ are found (more than 5) and read (more than 50 rules); on each child, a rule waiting on a later class and an
ancestor's state (`html.a-later-state <own>.a-class-put-on-later:hover`) is seen.

THE PLANTS RED IT:
| plant | proof (a)'s case before | proof (a)'s case now |
| --- | --- | --- |
| P4 (the reader's: the rule and the JSX line) | GREEN | RED at /terms (first page read), "div.sg: .sg.pc-later  (read as: .sg) { position: sticky } (src/styles/aboutPage.css)" |
| P4 with the state on an ancestor: `html.pc-scrolled main > .sg { position: sticky; top: 0; }` in aboutPage.css | (not run) | RED, "div.sg: html.pc-scrolled main > .sg  (read as: html main > .sg) { position: sticky } (src/styles/aboutPage.css)" |
Not re-run: the reader's P3 (a rule that matches at rest under a media query); the case still reads every rule that
matches at rest (`el.matches`), so what reddened it then reddens it now.

(c) THE UNPLANTED TREE: GREEN three runs (`--repeat-each=3`, 03:29 UTC: 3 passed, 22.3 s). The stronger reading named
NOTHING on the unplanted tree: no rule under src/, read in any state, gives a direct child of main on a washed page a
position other than relative or static.
(d) RESTORED: aboutPage.css and AboutWhatThisIs.jsx copied back from the saved originals after each plant; sha256 equal.

A SHORT PAGE: this case uses NO short page and reads no geometry: it reads rules and selectors on each washed page at
the desk size the suite runs at. Nothing in the other seat's centring of a short page touches it.
