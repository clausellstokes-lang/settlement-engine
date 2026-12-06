# STATE-B: SITE-DEFECTS B (lane/site-defects-b-2026-12-06)

The seat: SITE-DEFECTS B of the sixteenth chair. Cut from the fourth join `fcc2894aa`. Brief: `docs/chair/2026-12-05/sixteenth/site-defects/COMMON-SITE-DEFECTS.md` section B, on `lane/chair-2026-11-08`. This file is rewritten at every push.

Written 2026-12-06 09:16 UTC (from `date -u`). The seat stops here at about 300k tokens of context, with five defects built and proved. The rest of the list is measured below, in order, for the next seat.

## How each defect was measured

Every reproduction ran here, in Chromium driven by Playwright, against Vite servers in e2e mode: the base `fcc2894aa` (a scratch worktree, port 5174) and this branch (port 5173); P14 against production builds of each served by `vite preview` (the stale-deploy recovery stands down under the dev server). Every request that was not localhost was aborted. Signed-in states use the e2e build's mock-auth seam (`settlement_mock_auth` in localStorage), as `e2e/*.spec.js` and the study's `cap.cjs` do. Pictures stay in the seat's scratch folder; none is committed. CONFIRMED means executed here.

## The defects built

| No. | Reproduced (route, state, width) | Red on the parent | Green | Plant | Pictures looked at | Commit |
|---|---|---|---|---|---|---|
| T | CONFIRMED: /create, a free account with nothing saved, one forge, 1440 and 390: the region "First-dossier teaching callouts", three cards over the Overview | `tests/copy/firstDossierNoTeachingCard.test.jsx`, both arms red | yes | one card's eyebrow re-added to `src/copy/en.js`: red; restored, sha256 checked; manifest entry added | before and after, 1440 and 390: no card; nothing clipped; scrollWidth = clientWidth | 89018a180 |
| P5 | CONFIRMED: /create, a free account, first "Save to Library", 1440 and 390: the card "UPGRADE / Save it. Come back tomorrow. / Sign in to unlock"; its click opened nothing | `tests/ui/pricingMomentRouting.test.jsx` P5 block, red (the button list held "Sign in to unlock") | yes | the parent is the plant (the file is not enumerated by the manifest rule, so it takes no entry) | before and after, 1440 and 390: "See Cartographer" with the launch pill, disabled like every upgrade before launch; no sideways scroll. See noticed item 4 | a3263fe3b |
| P13 | CONFIRMED: /about signed out, 390 to 1440: six `<button>`s with no address; at 390 two lines and a "|" at the end of the first | `tests/components/landingFooterMigration.test.jsx` P13 block, both arms red | yes | the parent is the plant (not enumerated) | measured at 390, 640, 700, 800, 1024, 1440 before and after: no bar at a line's start or end after; five links with addresses; focus ring 3px at 1440 and 390 | fbb6dbad8 |
| P14 | CONFIRMED (production build): signed out, a town on screen, a stale deploy, /pricing, 1440 and 390: the boundary's box "This page couldn't be loaded" and the strip "SettlementForge was updated while this page was open" together | `tests/components/featureErrorBoundary.test.jsx` P14 block, red (the box stayed beside the strip) | yes | the parent is the plant (not enumerated) | before and after, 1440 and 390: after, the strip alone; no sideways scroll | a47fbbb3c |
| P28 | CONFIRMED: /screen, a free account, nothing open, 1440 and 390: "Open a settlement from your library ..." and no link | `tests/copy/dmScreenEmptyLibraryLink.test.jsx`, red | yes | the link's address pointed at Create: red; restored, sha256 checked; manifest entry added | after, 1440 and 390: "your library" underlined in the line's ink, lands on /settlements; nothing clipped; no sideways scroll | b441bde82 |

The cures, in six words each: T, the band and its whisper removed. P5, signed in, the card offers upgrade. P13, page items are links; phone drops bars. P14, a stale chunk's box yields to strip. P28, "your library" becomes the one link.

## Tests that pinned a defect (each named; only that assertion changed)

| Defect | Test | Why the pin was wrong | What changed |
|---|---|---|---|
| T | `tests/lint/guidanceOrigin.walker.test.js` "the hosts that DO ask are exactly the two that evaluate eligibility" | it named the removed band as a host | now `['PostGenCoach']`; the band's HOST_PATHS row goes |
| T | `tests/store/guidancePageOrigin.test.js` "a signed-in newborn is taught the dossier band FIRST, then the coach" | it pinned the band outranking the coach | the coach first, then the preserved steps |
| T | `tests/components/postGenCoach.test.jsx` "THE BUDGET" | it pinned the coach blocked by the band | the coach arrives at once for a signed-in newborn |
| P5 | `tests/components/launchLock.pricing.test.jsx` "the gold Sign in to unlock CTA stays live with no pill" | it ran the gold sign-in CTA on a SIGNED-IN reader, which is the defect | that case sets a signed-out reader; assertions unchanged |
| P13 | `tests/components/landingFooterMigration.test.jsx` two arms; `tests/components/navFlowArrows.test.jsx` two arms | they addressed the footer's page items as buttons | selectors read `a` and `button`; assertions unchanged; `aboutControls` widened, not narrowed |

## The words, old to new

| Where | Old | New | Why |
|---|---|---|---|
| The first dossier (T) | the three cards: "Why this town hangs together / The captain is corrupt because the wall fund is short. Towns hang together when their problems explain each other.", "Why this is a session / If the salt road closes, this town runs out in 11 days. That's a session. Supply chains aren't flavor, they're fuel.", "Where hooks come from / This hook came from the tension above, not a random table. That's the difference between a simulator and a roller.", "Got it" | none | the cards are removed (the chair's ruling under the owner's deferral) |
| The pricing-moment card, to a signed-in account (P5) | eyebrow "Upgrade", button "Sign in to unlock" | eyebrow "Cartographer", button "See Cartographer" | the card's own upgrade words; a signed-in account cannot sign in |
| The footer (P13) | none | none | no word changes |
| The stale deploy (P14) | none | none | the box yields; the strip's words stand |
| The empty DM Screen (P28) | "your library" as plain text | "your library" as the link | no word changes |

## Stored figures that move (named, not re-recorded)

| Figure | Base `fcc2894aa` | This branch | Cause |
|---|---|---|---|
| First paint, entry closure raw (`tests/build/vendorPdfLazy.test.js`, budget 1,175,492) | 1,219,003 | 1,219,758 (+755) | P13 (`LegalRibbonRow.jsx`) and P14 (`FeatureErrorBoundary.jsx`) are eager |
| First paint gzip (budget 373,999) | 390,013 | 390,300 (+287) | the same |
| First paint Brotli (budget 313,994) | 327,035 | 327,248 (+213) | the same |
| Engine chunk ceiling (909,928) | 939,443 | 939,443 | unchanged |

All four of those `vendorPdfLazy` tests are red on the base already; the same four are red here. The branch figures are from the build after P14 (P28's file is lazy).

## Behaviour shifts and noticed items (for the chair, by the intake rule)

1. T: with the band gone, the what's-next coach (PostGenCoach, `wizard_next_steps`) shows on a signed-in newborn's first dossier at once; before, the band outranked it 60 to 50.
2. T: the coach's three preserved steps (`postgen_read_dossier`, `postgen_watch_simulated`, `postgen_save_it`) were registered as hosted by the band, which never drew them (it read its own whisper alone). They now name PostGenCoach and still draw nowhere. Removing them is the chair's call: it would take the registry under the origin walker's floor of 15 whispers (16 today; 13 without the three).
3. T: `src/lib/guidance.js` keeps its read-once migration rows for the removed whisper's legacy keys (harmless, untouched). Comments in `src/components/PostGenCoach.jsx` and one failure message in `tests/build/vendorPdfLazy.test.js` still name FirstDossierCallouts.
4. P5, seen at 1440: two fixed cards share the lower right corner. After a first save the pricing-moment card is drawn over the what's-next coach card (both pre-existing; item 1 makes the pair reachable for a signed-in newborn). Which card yields is a layout question, not this lane's.
5. P13: Feedback & support stays a button. It opens a panel and has no address; a link with no address would be a false link.
6. P14: the box yields wherever a boundary catches a stale chunk with the strip up, not only on the route (a dossier tab's boundary too). If the reader dismisses the strip, that area stays empty until a reload or a navigation.

## The rest of section B, in order, as measured on the base (not built)

| No. | Measured here on the base | Status |
|---|---|---|
| P16 | /realm, a paid account, 390: the Surveyor door is a 44 by 44 control at the left edge (x 0, y 400) with its name in aria-label; whether it covers text was not measured | reproduce in full first |
| P17 | /create, a free account, 390: Thorpe, Hamlet, Village and Town on one row, City and Metropolis on a second | CONFIRMED, not built |
| P21 | not measured | open |
| P22 | not measured | open |
| P25 | /realm, a paid account, 390: the notice "The realm map opens on a tablet or larger screen. Your world is saved and waiting, exactly here, when you next sit down at one." and no action in the page | CONFIRMED, not built. `en.dossier.relationshipsDoor` ("Open the relationship web") is a door the product already prints for this case; read its gate in source first |
| P26 | /no-such-page, signed out, 1440: the Create page, no notice; `en.refusals.pageNotFound` ("No such page" / "There is no page at {path}, so this is the Create page instead. ...") exists in source | CONFIRMED, not built; why it does not show is the first read |
| P29 | /, a free account, 1440: lands on /home with the first-visit heading and no link to the Library (measured with nothing saved; the study's case had one saved town) | reproduced in part |
| P31 | /, signed out, 1440: `leg-1-desk-to-thorp.mp4` and `leg-2-thorp-to-hamlet.mp4` fetched (each twice) before any scroll; bytes not summed | reproduced in part (two films seen, the study counted three) |
| G | not measured | open |

## Gates

Run here, each against the base `fcc2894aa` in a scratch worktree, reds compared BY NAME (vitest JSON reporter):

| Gate | Branch | Base | Reds only on the branch |
|---|---|---|---|
| `tests/design` whole | 243 tests, 0 red | not needed (0 on the branch) | none |
| `tests/lint` whole | 3,473 tests, 26 red | 3,473 tests, 22 red | 4, below; the other 22 are the base's own, the same names (`mutationCoverageManifest` TOTALITY, `observedShapeReaders` x3, `proseComposed`, `proseCorpusBytes` x2, `proseWiringCensus` x9, `ruinFilterRoster`, `siteCoherenceRatchet`, `sovereigntyLightingContract`, `tuningRegister` x2, `writerReach`) |
| `tests/lint/ledgerCitationIntegrity.test.js` | fails to run | fails to run, the same way | none: the file reads `refs/heads/review-fixes-2026-07-08`, which neither checkout has |
| `npm run build` | EXIT 0 | EXIT 0 | first paint as in the figures table |
| the test files naming a touched file | run per defect, every batch green except the base's own reds (the T batch: the guidance walkers, page origin, PostGenCoach, style law, mount registry, anchor walker, onboarding nudge, dossier smoke, vendorPdfLazy, testRatchet, errorCopyBaseline, tierViewerRender, settlement detail smoke, page census; the P5 batch: routing, launch lock, realm hub, launch pill, bottom chrome, kill list, footer and header tests; P13: footer, nav arrows, pinned footer, pricing words, ui contract; P14: the boundary, gallery and campaign boundaries, dossier hero, stale notice; P28: the new file, the DM Screen privacy and oracle tests, screen letter, table clerk) | | not the whole list of files that name `src/copy/en.js` (that is most of `tests/copy`): PLAUSIBLE beyond the batches named |

THE FOUR BRANCH-ONLY LINT REDS. Each is a shrink-only register that this lane's own removals moved. By the brief none is re-recorded here; signing them is the owner's (through the chair):

| Test | Figure | Base | Branch | Cause |
|---|---|---|---|---|
| `tests/lint/loadingNarrationRatchet.test.js` (`NULL_FALLBACK_PIN`) | silent `fallback={null}` boundaries across src | 37 | 36 | T removed the band's `<Suspense fallback={null}>` in OutputContainer |
| `tests/lint/rawColorLiteral.test.js` (`BUDGET`) | raw colour literals | 1,198 | 1,195 | T removed the band's three card grounds |
| `tests/lint/proseNumerics.test.js` (`.prose-numerics-baseline.json`) | path + line + snippet rows (181 either side) | as committed | rows of `src/copy/en.js` after the removed blocks move line; the cards' "11 days" row leaves | T's removals in `src/copy/en.js`. The exact rows are PLAUSIBLE (not listed one by one) |
| `tests/lint/presumedThings.walker.test.js` "no stale row" (`presumedThings.widened.register.json`, the `src/components/screen/DmScreen.jsx` row "Open a settlement from your library to set the table ...") | one register row | matched | stale | P28 split the sentence around its new link. The words still print, so this is the walker losing sight of the line, not a cure: the chair should rule whether the row goes or the walker learns to read across a link |

## Next

The next seat takes P17, then P26, P25, P29, P31, P16, P21, P22 and G, in that order (the reproduced ones first). This seat's branch is pushed with the five built defects above.
