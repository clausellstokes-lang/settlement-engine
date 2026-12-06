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

---

# SITE-DEFECTS B2 (the second seat on this lane), from 1b927bd29a

Written Sun Dec  6 11:02:32 UTC 2026 (from `date -u`). Took over at 1b927bd29a; the first seat's scratch was lost and everything below was measured again here. Same method as above: Chromium driven by Playwright against a production build of each state served by `vite preview` on localhost (signed in through the e2e mock-auth seam, which the production build honours when no hosted project is configured), every request that was not localhost aborted, pictures in this seat's scratch folder only. CONFIRMED means executed here. The list, in the chair's order: P26, P17, P25, P29, P31, P16, P21, P22, then section G.

## The defects built by this seat

| No. | Reproduced (route, state, width) | Red on the parent | Green | Plant (red, restored, sha256 checked) | Pictures looked at | Commit |
|---|---|---|---|---|---|---|
| P26 | CONFIRMED: `/no-such-page` and `/nowhere?x=1`, signed out, 1440 and 390: lands on /create (and /create?x=1), no element of role alert | `tests/components/notFoundNotice.test.jsx`, new arm "THE COLD LOAD": the hook under a `<Suspense>` beside a lazy view, App's rewrite effect outside the boundary, a fresh module graph; red (no miss after the view arrived). Its CONTROL arm (the same order, nothing to suspend on) is green on the parent: THE CAUSE IS PROVED, it is the suspension | yes | the module's boot read of the address removed: red | after, 1440 and 390: "NO SUCH PAGE / There is no page at /no-such-page, so this is the Create page instead. The address may be mistyped, or the link may have gone stale." with Close; Tab reaches Close (focus ring 3px), Enter closes it, the Create page stays; closed, then away and back to /create: it does not return; `/create`, `/pricing`, `/`, `/compendium/no-such-entry` show no notice; no sideways scroll | 4b35bf4f2 |
| P17 | CONFIRMED: /create, a free account, 390: Thorpe, Hamlet, Village, Town on row one, City and Metropolis on row two (group 324 px; each station a 76 px floor plus 4 px a side: 504 px asked) | `tests/ui/homeHeroGaugeOneRow.test.jsx`: the stations' declared floors against the 324 px row; red (504) | yes | the phone station's min width set back to 76: red | after: one row at 390, 375 and 360 (measured), no station's text wider than its station; 1440 unchanged (85 px stations); focus ring on a station visible at 390 | 886b4900f |
| P25 | CONFIRMED: /realm, a paid and a free account, nothing open, 390: the notice and no control | `tests/components/realmPhoneNotice.test.jsx`, new arm (one door, "Library", navigating to settlements); red (no control) | yes | the door's navigation pointed at Create: red | after, 390: the notice ends in one button, "Library"; it lands on /settlements; focus ring 3px; with a settlement open the door is still the relationship web alone (new arm) | fed833366 |
| P29 | CONFIRMED: `/` and `/home`, a free account, 1440 and 390: the first-visit hero, "Forge your first settlement" and nothing leading to the Library (measured with nothing saved; the study's case had one saved town) | `tests/ui/homeLanding.test.jsx`, new arms at both widths; red | yes | the control's navigation pointed at Create: red | after, 1440 and 390: "Forge your first settlement" beside "Library" in the slot Sign in holds for a visitor; it lands on /settlements; focus ring 3px; a visitor still sees Sign in (control arm) | 1c70e6505 |
| P31 | CONFIRMED: /home, signed out, 1440, a fine pointer, no scroll: `leg-1-desk-to-thorp.mp4` (6,387 KB on disk) and `leg-2-thorp-to-hamlet.mp4` (6,100 KB) requested; 12,524 KB transferred counting repeated ranges. At 390 no film is fetched (the phone mounts none). The study counted three files and 4,378 KB; here two files were seen | `tests/components/welcomeFilmNearing.test.jsx`; red (two films mounted at the top) | yes | the gate removed (`&& neared`): red | after, 1440: no film before a scroll; on the first scroll leg 1 and leg 2 arrive, leg 3 when the visitor reaches it; leg 1 plays at full opacity inside the first leg (picture); no sideways scroll | 670d29934 |
| P21 | CONFIRMED: /create, a free account, 1440 and 390, during the wait: steps to come drew `#5a4530` at 0.4, measured 1.17 to 1.24 to 1 against the ground sampled from the rendered card (lightest rgb(65,51,31)); the step list named "JetBrains Mono" (the mono token named JetBrains Mono, Fira Code, Consolas); the page loaded two faces, Nunito and Crimson Text | `tests/components/pipelineRevealSteps.test.jsx`; red on all three claims (contrast over the lightest ground the card can show, rgb(75,66,52); a token leading with a face the site never loads; the list's private stack) | yes | the old brown restored: red | after, 1440 and 390: steps to come 6.45 to 7.93 to 1 measured, in `ui-monospace, monospace`; readable in the picture | 1f5a5a00f |
| P22 | CONFIRMED: /create, a paid account, 1440 and 390: "Basic Generate" and "Advanced Generate" (the mode cards) are buttons in Arial; the Surveyor composer's send button too (390). The content studio itself was not reached by script here (PLAUSIBLE: the same cause, any button no rule names) | `tests/components/buttonHouseFace.test.js` (the global sheet's button rule names the body's face); red | yes | the button's face set to Arial: red | after, 1440 and 390: no button on /create in Arial; the cards' lines in Nunito (picture) | f7c4c19e4 |
| G | CONFIRMED: /settlements, a free account with one saved town, 1440 and 390: "Dec 6, 26, 10:14 AM"; delete a bin with no word | `tests/components/libraryRowDateAndDelete.test.jsx`; both arms red | yes | the year back to two figures: red | after, 1440 and 390: "Dec 6, 2026, 10:17 AM" and "Delete" in the danger ink; focus ring 3px; no sideways scroll | c43bf23be |

No new test file of this seat falls under the manifest's enumeration rule (`tests/lint/mutationCoverage.shared.mjs`: tests/lint, tests/design, tests/docs, tests/data, … or a name like census, walker, pin), so none takes a manifest entry; an entry made for `tests/ui/homeHeroGaugeOneRow.test.jsx` was refused by the manifest's own "no stale entries" arm and removed. The plants were applied by hand and restored by copy, each checked by sha256.

The cures, in six words each: P26, the miss carried past the suspension. P17, phone stations claim only their content. P25, no dossier open: the Library door. P29, signed in: Library where Sign in was. P31, the film arms on first scroll. P21, steps to come in overlay ink. P22, unstyled buttons take the body's face. G, full year; Delete said in words.

## SITE-DEFECTS B STOP P16

Measured: /realm, /create, /compendium, /about, a paid account (the door shows for it in this build), 390: the door is a fixed 44 by 44 tab at x 0, y 400, background rgb(228,233,238), its label at opacity 0 (a phone has no hover), its name only in the aria-label "Ask the Surveyor". On /about at 390 it lies over the line "SettlementForge is a deterministic world…"; on /create it overlaps the plate's left edge. At 1440 it is 44 by 32 (its sheet asks a 96 px tab; the Button's own size wins).

Why it stops: the brief's cure (it covers no text and carries its name) and the owner's ruling for the door ("one floating slate tab on the LEFT edge of the page … no text until hover/focus", `SurveyorDoor.jsx` header; the roadmap's 4.J4: "Its cure stays inside his ruling; if it cannot, it comes back to him") cannot both hold at phone width. Showing the name without hover is text before hover; a fixed tab at the left edge of a scrolling page, at the 44 px hit floor its sheet pins, lies over the 16 px gutter and 28 px of the reading column at some scroll position whatever its height. The cure needs his word: where the door goes on a phone, and whether it may show its name there.

Noticed while measuring (not built): at 1440 on /create the door cannot be clicked at all; the page's `<main>` takes the pointer over it (Playwright: "main … intercepts pointer events"); it opens by keyboard. The composer, opened at 390, sits partly under the bottom bar.

## The words, old to new (this seat)

| Where | Old | New | Why |
|---|---|---|---|
| The dead address's notice (P26), `src/copy/en.js` `refusals.pageNotFound.body` | "There is no page at {path}, so this is the Create page instead. The address may be mistyped, or the link that sent you here may have gone stale." | "There is no page at {path}, so this is the Create page instead. The address may be mistyped, or the link may have gone stale." | the chair's cut of four words, for the owner's veto; nothing else changes |
| The Realm's phone notice with nothing open (P25) | no control | the button "Library" | the header's station's name for the place (`NAV` in `src/lib/routes.js`), read from there, not typed |
| The landing's hero, signed in (P29) | no control (Sign in hidden) | the button "Library" | the same name, the same source |
| The Library row (G) | "Dec 6, 26, 10:14 AM" | "Dec 6, 2026, 10:14 AM" | the date form the Gallery and the purchase ledger print, the row's time kept |
| The Library row (G) | a bin (aria-label "Delete {name}") | "Delete" (aria-label unchanged) | the act named by its word |
| P17, P31, P21, P22 | none | none | no word changes |

## Behaviour shifts and noticed items (this seat, for the chair)

7. P26: the miss is carried in module scope from the address the modules were evaluated at (a cold load). A miss reached by an in-app navigation while the notice's chunk is not yet loaded is not carried (PLAUSIBLE unreachable: every in-app link goes to a known route and the rewrite replaces the history entry). The comment in `AppViews.jsx` that calls the hook "two effects" was already stale and is untouched.
8. P26: the notice draws the refusal primitive's coloured left rule and a rounded Close; both are the primitive's, not this cure's (the house laws bind what a cure adds).
9. P17: below about 350 px the six stations wrap again (the group keeps `flex-wrap`, so a narrower phone wraps rather than scrolls sideways).
10. P21: the mono token now renders `ui-monospace` (SF Mono on Apple systems) or the browser's monospace elsewhere, on every surface that reads it (the wait's step list, two landing chips). Steps already done still read 2.4 to 1 (`#a08060` at 0.7); the ruling named the steps to come only. The step marks "▸" and "✓" are glyphs the house law may count as icons; untouched.
11. G: the row's "More actions" is a chevron drawn alone (a second icon standing alone on the same row) and the date carries a clock glyph; untouched (the brief's G row names the bin only).
12. Created here on this lane's work and not in the chair's rulings: `tests/components/phoneChromeFloor.census.test.js` is red on 1b927bd29a and green on the lane base fcc2894aa: `/create floored 625 -> 624`, `/settlements 870 -> 869`, `/gallery 670 -> 669`. Cause: row T removed `FirstDossierCallouts.jsx`, which carried one floored line (`chromeFontSize(FS.micro, mobile)`). A stored figure that moved down by a removal; NAMED, not re-recorded (the census's door re-records the rows; the chair's ruling covered the four lint reds only).

## The chair's rulings on the four lint reds, done

| Test | Ruling | Done | Commit |
|---|---|---|---|
| `loadingNarrationRatchet` `NULL_FALLBACK_PIN` | to the measured figure by the test's own door, its own commit | 37 -> 36 (measured 36) | f5d51f56d |
| `rawColorLiteral` `BUDGET` | the same | 1,198 -> 1,194 (measured 1,194: T's three, 1,198 -> 1,195; P21's one, -> 1,194) | 8ddfce6ae |
| `proseNumerics` baseline | rows that only moved or left, by the baseline's own door; a new row stops | 181 rows before, 181 after; ONE row re-addressed (`OutputContainer.jsx` 995 -> 989, floatInterpolation, `{displayProgress || 'Regenerating…'}`); none left, none came. The first seat's "the cards' 11 days row leaves" was PLAUSIBLE and is not so: no such row was in the baseline. Regenerated by `scanProseNumericsSource` over src/ (the chair's tool `docs/chair/2026-11-20/content/page/build/OUTPUT/proseNumerics.regen.mjs`, the test's own walk) | a3e85cf3a |
| `presumedThings` "no stale row" (the DM Screen sentence) | the row is not deleted; the walker sees the sentence again, red first, by a house pattern | the house pattern found and named: `src/components/edit/FreeField.jsx:116`, `t('edit.field.uncovered').split('{chars}')`, one string split around its slot to place an element. The DM Screen's sentence is one literal again, byte for byte the registered one, split around the link's own words "your library". Red on the parent (the stale row), green after; a plant that edits the literal reds the walker; the register is untouched; P28's own test stays green | 6b06d9015 |

## Gates (this seat), each read by name

| Gate | Branch (run at 6b06d9015; its one branch-only red cured in 510dcf3b4) | Lane base fcc2894aa (scratch worktree) | Reds only on the branch |
|---|---|---|---|
| `tests/lint` whole (vitest JSON reporter) | 3,473 tests, 23 red, plus `ledgerCitationIntegrity` failing to run | 3,473 tests, 22 red, the same file failing to run the same way | one at the first run, `negativeAssertionAnchor.walker` (this seat's new G arm, un-anchored on its line), cured in 510dcf3b4 and green after (`tests/lint/negativeAssertionAnchor.walker.test.js` run alone). Every other red is the base's own, the same names as the first seat lists above. The first seat's four branch-only lint reds are gone: three moved by their doors, one cured |
| `tests/design` whole | 243 tests, 0 red | | none |
| `tests/docs/docCounts.test.js` | red (ARCHITECTURE.md's migration count, 215 against 216) | red the same way | none |
| `tests/components/phoneChromeFloor.census.test.js` | red, the three rows of item 12 | green | the three rows, row T's (item 12), named and not re-recorded |
| `npm run build` | EXIT 0 | | |
| The test files naming each touched file | run per defect (P26: the 158 files naming the route hook, the notice or the refusal copy, every red the base's or another lane's; P17: the 48 naming HomeHero or the manifest; P25 and P29: the 12 naming RealmPhoneNotice or HomeLanding; P31: the journey and film files and the media register; P21: the 30 naming PipelineReveal or the tokens; P22: the 11 naming index.css; G: the 20 naming SettlementCard; the walker cure: the DM Screen's 9) | | none but the census rows above; not the whole list of files naming `src/copy/en.js` (PLAUSIBLE beyond those batches) |

First paint (`VERIFY_DIST=1 npx vitest run tests/build/vendorPdfLazy.test.js` on the build at 510dcf3b4; the same four tests are red on the base):

| Figure | Base fcc2894aa | First seat's branch | This branch | Cause of this seat's part |
|---|---|---|---|---|
| Entry closure raw (budget 1,175,492) | 1,219,003 | 1,219,758 | 1,220,038 (+280) | eager files: `useMissedPath.js` (P26), `index.css` (P22), `tokens.js` (P21) |
| Gzip (budget 373,999) | 390,013 | 390,300 | 390,381 (+81) | the same |
| Brotli (budget 313,994) | 327,035 | 327,248 | 327,170 (−78) | the same |
| Engine chunk (ceiling 909,928) | 939,443 | 939,443 | 939,443 | unchanged |

## Next

This seat's list is in: P26, P17, P25, P29, P31, P21, P22 and G built and proved; P16 stopped (above) for the owner's word on the door at phone width. Nothing of section B is left to build. Open for the chair: P16's ruling; item 12's census rows (the census's own door); the noticed items 7 to 11.


## The chair's three further units (ruled on 5ef1e6f62), written 2026-12-06 11:36 UTC

| Unit | Measured | Red on the parent | Green | Plant | Pictures | Commit |
|---|---|---|---|---|---|---|
| (2) the census rows of item 12 | `/create` 625 -> 624, `/settlements` 870 -> 869, `/gallery` 670 -> 669 (`floored`); `bare` unmoved | the census red on 5ef1e6f62 | re-recorded by the census's own door, the cause named in the row's note and the commit (FirstDossierCallouts.jsx left the tree) | n/a | n/a | 49213a188 |
| (3) P21b, the steps done | before (after P21), the running wait at 1440 and 390: done 2.37 to 2.52, current 5.53, to come 6.45 to 7.93; on the lightest ground the card can show, done 2.04 | `tests/components/pipelineRevealSteps.test.jsx`, new P21b arm (all three states at 4.5 or more on the lightest ground; the current strongest; none faded; done and to come in one ink): red, done 2.04 | yes. After, the running wait at 1440 and 390: done 5.83 to 6.21, current 6.79, to come 6.45 to 7.93 (the lower rows sit on darker ground); on the lightest ground: done and to come 4.76, current 5.05 | done faded back to 0.7: red | 390 looked at: done and to come told apart by ✓, current in the house's bright gold (`GOLD_B`); no word, no mark changed | e536d3641; the raw-colour BUDGET 1,194 -> 1,193 by its door (`#a08060` left) in a827b3a05 |
| (1) P16b, the door takes the pointer | a paid account, 1440 and 1024, twelve routes (/create, /home, /settlements, /realm, /compendium, /gallery, /about, /about/guide, /pricing, /screen, /account, /roadmap): at rest the element at the door's centre is the door on every one; a click still never opened it. CAUSE: on mouse-down the door's transform went `translateY(-16px)` -> `scale(0.985) translateY(1px)`: the shared press give `.oc-m-press:active` (src/styles/organic.css:261) sets `transform` and replaced the door's centring; the door dropped about 17 px, the release landed on `<main>`, no click | `tests/components/surveyorDoorPress.test.js` (by the rule: the press sets `transform`; the door must centre by a property it cannot replace): red | yes: the door is centred by `translate: 0 -50%` (src/index.css). After: a click opens it at 1440 and 1024; at rest every route's centre is the door at both widths; place unchanged (0,434 44x32 at 1440; 0,400 44x44 at 390) | `transform: translateY(-50%)` restored: red | the composer open at 1440 after a click, looked at | dfbe334d1 |

PLAUSIBLE, not measured: the same press drop happened on a phone's tap (the transform is width-independent); the cure removes it there too without moving the door's place. Nothing of P16 (the phone's place, look or name) is built.
