# JOIN-REDS 4 - STATE

`git rev-parse HEAD` at the start: **e0526b8f2a3abacb5148ef4ba0f32e09f4eaa55f** (`lane/fourth-join-2026-12-06`, the join). This branch,
`lane/join-reds-build-2026-12-08`, is cut there. Setup: `npm ci` (exit 0, Node v22.23.5) in the tree; a scratch worktree
(`../scratch`, detached, its own `npm ci`, exit 0) for placement. The lockfile is the same at every commit placed below.

THE UNIT (the seventeenth chair's prompt): five groups of reds the runs seat (JOIN-RUNS 1, `lane/join-runs-2026-12-08`) found; each read
by execution, placed on the commit that moved it, and laid as DEFECT, FIGURE or the test's own fault.

**LATEST: GROUPS (1) AND (2) LAID. (1) cured; (2) six cases re-pointed, the seventh sent to the chair. Groups (3) to (5) next.**

## GROUP (1): `tests/build/landingFixtureForgeRoad`, arms (a) and (b), 2 red

**Read alone at the join (22:05Z):** 2 of 2 red, both "expected { name: 'Cnocby', ...(39) } to deeply equal { name: 'Cnocby', ...(40) }".
The one key the store's forge carries and the script's birth does not: `customContentProvenance` = `{ schemaVersion: 1, scope:
'standalone', environment: { environmentId: 'system:vanilla', environmentRevisionId: 'system:vanilla:v1', source: 'vanilla',
environmentHash: aeb02a6f... }, bindingHash: null, materializedDefinitions: [], receiptHash: 719f8137... }`. Nothing else differs.

**Placed BY RUNNING, CONFIRMED (scratch worktree, 22:07Z):** green 2 of 2 at 68f5c4e8a9 (the parent), red 2 of 2 at **7a0b0c124**
"DOORS STOP Part 2 (context): the draw closed while custom content is closed; path A ..." (DOORS-DRAW).

**WHICH SIDE IS RIGHT: THE STORE'S. The key is ruled; the script was stale.**
- The real store has always stamped this on a town made by an account with no custom content: `customContentSlice.js ::
  getActiveCustomContentRuntime` answers `VANILLA_CONTENT_ENVIRONMENT` when the account holds no environment, and
  `settlementContentRuntime.js` hands that environment to the pipeline, which writes the receipt (`generateSettlementPipeline.js` lines
  157 to 165). The test's stub slice carries no `getActiveCustomContentRuntime`, so before 7a0b0c124 its forge took `environment: null`
  and no stamp: the stub hid the real button's stamp, and the two births agreed by that accident.
- 7a0b0c124's path A answers, while the custom content page is closed and the switch is on or unset, deep-equal to "an account holding
  nothing, vanilla stamp included" without asking the slice (the doors' `STATE-4.md` line 11). The doors' `DRAW.md` line 28 rules the
  stamp by name: "A today stamps a vanilla `customContentProvenance { scope:'standalone', environmentId:'system:vanilla', receiptHash }`
  on each town the store makes", and "a gate that empties content and tunables but KEEPS the vanilla stamp moves none of them". So the
  door made the stub's road the real road; the script never carried the stamp.
- NOT AN ENGINE DEFECT: no engine file and no store file is touched.

**LAID: THE SCRIPT'S FAULT (stale), CURED.** `scripts/generate-landing-fixture.mjs :: birthOnTheButtonsRoad` hands the pipeline the
content runtime of a reader who holds nothing, as the store does: `contentProvenance: { scope: 'standalone', environment:
VANILLA_CONTENT_ENVIRONMENT, bindingHash: null }` (and `customContent: {}` as before). One import added
(`src/domain/content/contentEnvironmentDefaults.js`). The vanilla spelling is the store's answer with the door closed (path A) and open
(the slice), so it holds either way. Every birth of the region (the town and its four neighbours) takes it; they are all "the button's
road" by the script's one spelling.
- Red first: the two arms red at the join (above). After the cure: **2 of 2 green** (22:06Z).
- **The committed fixture is NOT made again.** `landingFixtureFreshness` (which re-runs the script and diffs its bytes against
  `src/components/home/landingFixture.js`): 3 of 3 green before the cure and 3 of 3 green after it. The stamp never reaches the emitted
  module (no `customContentProvenance` in it, before or after). No stored figure moves.
- Every other reader of the script, by name, after the cure: `landingChronicleTagCategory`, `powerSentenceName`, `npcAimFrames`,
  `landingNarrationGrounding` green; `tests/lint/proseNumerics` 1 red, **RED ALIKE ON THE UNTOUCHED JOIN** (scratch worktree at
  e0526b8f2a, 22:07Z: 1 failed of 29; the baseline's `FaithSection.jsx` lines moved 256 -> 257): not this cure's, not in my five groups,
  named and not chased. `e2e/support/pageProof.js` and `e2e/landing-realm-capture.spec.js` import the script (the latter green at the
  runs seat's tip; not re-run here).
- **Plant G1** (22:07Z): the stamp's `scope` set to `'campaign'` in the script: the two arms **red 2 of 2** (`- "scope": "standalone"` /
  `+ "scope": "campaign"`); restored by sha256 (`9e52ccea9dc077ed`).

## GROUP (2): `e2e/pinned-footer`, 7 red on Chromium

**Setup (outside the tree, nothing installed):** the tree's Playwright 1.60.0 asks for browser revision 1223; this container holds 1243.
Two links in `/opt/pw-browsers` (`chromium-1223`, `chromium_headless_shell-1223` -> the 1243 builds), as the runs seat linked. Every run
`--project=chromium --trace off`, one at a time (the config reuses a running dev server on 5173, so two trees never run at once).

**Read alone at the join (22:13Z):** 7 failed, 14 passed of 21, the runs seat's seven by line: 195 three times (the getBoundingClientRect
TypeError), 426 and 492 (the `footer nav[aria-label="Footer"] button` locator times out on Privacy, Pricing), 559 ("presence control: the
footer Terms link rendered"), 643 (the TypeError).

**Placed BY RUNNING, CONFIRMED (scratch worktree, each commit's own spec):** green 21 of 21 at a3263fe3b6 (the parent), red 7 of 21 at
**fbb6dbad8** "fix(site defects B, P13): the footer's pages are real links" (the same seven).

**LAID: THE TEST'S POINTING, for six cases; the seventh read on its own (below).** fbb6dbad8 made each item that opens a page (Pricing,
Terms, Privacy, Guide, Roadmap) an `<a href>`; Feedback & support stays a button. The spec sought the pages as `button`s. Re-pointed,
the selector only; every assertion, message and step word for word:
| line (now) | case | old | new |
|---|---|---|---|
| 215 | the landing band, at three viewports (line 199) | `footer.querySelectorAll('nav[aria-label="Footer"] button')` .find Terms | `... a[href]` |
| 441 | Tab to the tucked home button (line 430) | `page.locator('footer nav[aria-label="Footer"] button', { hasText: 'Privacy' })` | `... a[href]` |
| 504 | focusing footer controls mid-page (line 496) | the same locator, 'Pricing' | `... a[href]` |
| 596 | phones keep the in-flow footer (line 563) | `document.querySelectorAll('footer nav[aria-label="Footer"] button')` .find Terms | `... a[href]` |
| 637 | the generation reveal probe (line 647) | the same, Terms | `... a[href]` |
The header gains four lines saying so. The walk at line 496 (Pricing, Feedback & support, Terms, Privacy, Guide, Roadmap by Tab) is
unchanged: Tab walks links and buttons alike.
- After (22:15Z): **20 passed, 1 failed** of 21. The six re-pointed cases green.
- **Plant G2** (scratch worktree at e0526b8f2a, 22:18Z): the footer's page links lose `href` (`href=` -> `data-plant=` in
  `LegalRibbonRow.jsx`): **7 red** (199 x3, 430, 496, 563, 647), 14 passed; restored by `git checkout` in the scratch tree.

**THE SEVENTH, READ ON ITS OWN: line 647 "the generation reveal covers the in-flow phone footer; the desktop band shows over it like
the header".** Once it finds the link it fails on its own guarantee: "the reveal, not the footer, is painted at the Terms link":
expected `{ inView: true, reveal: true, terms: false }`, received `{ inView: true, reveal: false, terms: true }` (the phone half, 375x812,
on `/terms`).
- WHY, MEASURED in the browser (22:16Z): `main#main-content` carries `isolation: isolate` (`src/styles/siteWash.css` line 49, `.page-wash
  main#main-content`), so the probe's fixed stand-in (z-index 45, mounted inside `<main>` where GenerateWizard mounts the real reveal) is
  trapped in `<main>`'s stacking context, and the footer (`position: relative; z-index: 2`) paints over it. The spec's own note says
  `<main>` "forms no stacking context": true until the wash.
- **Placed BY RUNNING, CONFIRMED** (scratch, the re-pointed spec dropped into each tree; the spec otherwise differs there only in one
  copy line no case of this test reads): green 1 of 1 at ef60705866, red at **a9b4c56be** "SITE-GROUND 2 part 3 (layout): the legal
  frame in the site grammar; terms, refunds and privacy take the wash" (SITE-GROUND, joined by be48e037e).
- The same case with only its page `/terms` -> `/pricing` (an unwashed page), at e0526b8f2a: **1 of 1 green**, both halves. The washed
  views are five reading pages (`config/pageBackgrounds.js :: VIEW_GROUNDS`: terms, refunds, privacy, about-what-this-is, roadmap); the
  generation flow takes no wash (the flow guard, same file), so the real reveal never plays under a washed `<main>`.
- **NOT BUILT; SENT TO THE CHAIR.** Two readings, the chair's: (i) the probe's page is stale (the reveal plays only on flow pages, which
  are never washed): re-point the case's page off a washed view, the guarantee word for word; or (ii) a defect of the wash: on the five
  reading pages any fixed layer mounted inside `<main>` (not portaled) paints under the pinned footer and header; the cure is in
  SITE-GROUND's `siteWash.css`, a ruled file of another lane. The case stays red here.

## SEEN, NOT MINE
- `tests/lint/proseNumerics` 1 red at the join (above).
