# STATE-B: SITE-DEFECTS B (lane/site-defects-b-2026-12-06)

The seat: SITE-DEFECTS B of the sixteenth chair. Cut from the fourth join `fcc2894aa`. Brief: `docs/chair/2026-12-05/sixteenth/site-defects/COMMON-SITE-DEFECTS.md` section B, on `lane/chair-2026-11-08`. This file is rewritten at every push; the last line of each section is the very next step.

Written 2026-12-06 08:17 UTC (from `date -u`).

## How each defect was measured

Every reproduction ran here, in Chromium driven by Playwright, against two Vite servers in e2e mode: the base `fcc2894aa` (a scratch worktree, port 5174) and this branch (port 5173). Every request that was not localhost was aborted. Signed-in states use the e2e build's mock-auth seam (`settlement_mock_auth` in localStorage), as `e2e/*.spec.js` and the study's `cap.cjs` do. Pictures stay in the seat's scratch folder; none is committed. CONFIRMED means executed here.

## The defects

| No. | Reproduced (route, state, width) | Red on the parent | Green | Plant | Pictures looked at | Commit |
|---|---|---|---|---|---|---|
| T | CONFIRMED: /create, a free account with nothing saved, one forge, 1440 and 390: the region "First-dossier teaching callouts", three cards over the Overview | `tests/copy/firstDossierNoTeachingCard.test.jsx`, both arms red | yes | one card's eyebrow re-added to `src/copy/en.js`: red; restored, sha256 checked; manifest entry added | before and after, 1440 and 390: no card; nothing clipped; scrollWidth = clientWidth | 89018a180 |
| P5 | CONFIRMED: /create, a free account, first "Save to Library", 1440 and 390: the card "UPGRADE / Save it. Come back tomorrow. / Sign in to unlock"; its click opened nothing | `tests/ui/pricingMomentRouting.test.jsx` P5 block, red (the button list held "Sign in to unlock") | yes | the parent itself is the plant (existing file, not enumerated by the manifest rule) | before and after, 1440 and 390: "See Cartographer" with the launch pill, disabled like every upgrade before launch; no sideways scroll. See the note on the corner cards below | a3263fe3b |
| P13 | CONFIRMED: /about signed out, 390 to 1440: six `<button>`s with no address; at 390 two lines and a "|" at the end of the first | `tests/components/landingFooterMigration.test.jsx` P13 block, both arms red | yes | the parent itself is the plant (existing file) | before and after at 390, 640, 700, 800, 1024, 1440 measured: no bar at a line's start or end; five links with addresses; focus ring 3px visible at 1440 and 390 | fbb6dbad8 |

## Tests that pinned a defect (each named; only that assertion changed)

| Defect | Test | Why the pin was wrong | What changed |
|---|---|---|---|
| T | `tests/lint/guidanceOrigin.walker.test.js` "the hosts that DO ask are exactly the two that evaluate eligibility" | it named the removed band as a host | now `['PostGenCoach']`; the band's HOST_PATHS row goes |
| T | `tests/store/guidancePageOrigin.test.js` "a signed-in newborn is taught the dossier band FIRST, then the coach" | it pinned the band outranking the coach | the coach is first, then the preserved steps |
| T | `tests/components/postGenCoach.test.jsx` "THE BUDGET" | it pinned the coach blocked by the band | the coach arrives at once for a signed-in newborn |
| P5 | `tests/components/launchLock.pricing.test.jsx` "the gold Sign in to unlock CTA stays live with no pill" | it ran the gold sign-in CTA on a SIGNED-IN reader, which is the defect | that case sets a signed-out reader; its assertions are unchanged |
| P13 | `tests/components/landingFooterMigration.test.jsx` two arms; `tests/components/navFlowArrows.test.jsx` two arms | they addressed the footer's page items as buttons | selectors read `a` and `button`; assertions unchanged; `aboutControls` widened, not narrowed |

## The words, old to new

| Where | Old | New | Why |
|---|---|---|---|
| The first dossier (T) | the three cards: "Why this town hangs together / The captain is corrupt because the wall fund is short. ...", "Why this is a session / If the salt road closes, this town runs out in 11 days. ...", "Where hooks come from / This hook came from the tension above, not a random table. ...", and "Got it" | none | the cards are removed (the chair's ruling under the owner's deferral) |
| The pricing-moment card to a signed-in account (P5) | eyebrow "Upgrade", button "Sign in to unlock" | eyebrow "Cartographer", button "See Cartographer" | the card's own upgrade words; a signed-in account cannot sign in |
| The footer (P13) | none | none | no word changes |

## Stored figures that move (named, not re-recorded)

| Figure | Old | New | Cause |
|---|---|---|---|
| First paint, entry closure (`tests/build/vendorPdfLazy.test.js`), measured after T | raw 1,219,003 · gzip 390,013 · Brotli 327,035 (base build) | raw 1,219,003 · gzip 390,008 · Brotli 327,154 | T touches no eager file; the drift is chunk-name hashing. The base is already over all three budgets (1,175,492 · 373,999 · 313,994) and over the engine-chunk ceiling (939,443 against 909,928): four reds on the base, the same four here |
| P13's eager bytes | to be measured at the lane's last build | | `LegalRibbonRow.jsx` is in the entry chunk |

## Behaviour shifts and noticed items (for the chair, by the intake rule)

1. T: with the band gone, the what's-next coach (PostGenCoach, `wizard_next_steps`) shows on a signed-in newborn's first dossier at once; before, the band outranked it 60 to 50.
2. T: the coach's three preserved steps (`postgen_read_dossier`, `postgen_watch_simulated`, `postgen_save_it`) were registered as hosted by the band but never drawn by it (the band read its own whisper alone). They now name PostGenCoach and still draw nowhere. Removing them is the chair's call: it takes the registry under the origin walker's floor of 15 whispers (17 today, 13 without the band and the three).
3. T: `src/lib/guidance.js` keeps its read-once migration rows for the removed whisper's legacy keys (harmless; untouched). Comments in `src/components/PostGenCoach.jsx` and a failure message in `tests/build/vendorPdfLazy.test.js` still name FirstDossierCallouts.
4. P5, seen at 1440: two fixed cards share the lower right corner. After a first save the pricing-moment card is drawn over the what's-next coach card (both pre-existing; item 1 makes the pair reachable for a signed-in newborn). Which card yields is a layout question, not this lane's.
5. P13: Feedback & support stays a button. It opens a panel and has no address; a link with no address would be a false link.

## Gates

To be filled at the end: `tests/lint` whole against the base's own reds by name; `tests/design` whole; the test files that name a touched file; `npm run build` and the first-paint bytes before and after.

Base reds seen so far, the same on the base and here: `tests/lint/observedShapeReaders.walker.test.js` (3: stale 4, reads 2193 against 2197, one INSTRUMENT EROSION row in `realmEntityWeb.js`); `tests/lint/mutationCoverageManifest.test.js` TOTALITY (two other lanes' files with no entry: `tests/security/figurelessRosterReadsEmpty.test.js`, `tests/security/incomeMixFollowsPrintedShares.test.js`); `tests/build/vendorPdfLazy.test.js` (the four byte reds above).

## Next

P14 (the stale-deploy prompts), then P16, P17, P21, P22, P25, P26, P28, P29, P31, G.
