# LONG PAGES: STATE

Lane: lane/long-pages-2026-12-21. Base: lane/fifth-join-2026-12-13 at 9dfdb81e176e7555b9c8b749e53b877ba3c72d84 (join 27).
Seat: LONG PAGES 1. Order: build every row of SHEET.md, in its order, a commit a row; HELD rows alone, "HELD" in the title.
Updated: 2026-12-21 14:45 UTC.

## BUILT, by sha
- 29e2fbe9 SHEET.md and this STATE.
- 1cc3fdd8 H1.
- a83c1855 H2 HELD.
- 7af1b8b0 H3.
- b3239da7 A1 HELD.
- 0631340e A2.
- 497d75e7 A3 HELD.
- 4351205d A4.
- 06c8169f A5 HELD (its "Support" half was already on the base).
- A6: no commit; the sheet changes nothing now.
- 1b186ab1 G1 (ruled yes by the chair, 13:59 UTC; built after P1) and b508fd66 its re-aims.
- c3f1db9b G2 HELD.
- 6c240846 G3.
- 3c2b13f2 G4 HELD.
- d4aaa13e G5 HELD.
- a7c7fbcd G6.
- 07c900e5 G7.
- G8: no commit; the four labels already read so on the base (DOSSIER_TAB_GROUPS).
- G9: no commit; the row already reads "Support" on the base.
- 64c6a230 G10 HELD ("New ticket" added to GUIDE_CONTROLS, naming AccountTickets.jsx).
- 1a400f54 P1 HELD.

## RED ON THE BASE (before any change; 76 named files, 13 red)
- tests/build/vendorPdfLazy.test.js (2 cases)
- tests/components/createFirstScreen.guards.test.jsx (4)
- tests/components/layeredConfigurationPanel.test.jsx (1)
- tests/components/welcomeJourney.test.jsx (1)
- tests/copy/defencePrinted.test.jsx (1)
- tests/copy/voiceMechanics.test.js (1)
- tests/design/deepCraftKillList.test.js (2)
- tests/lint/guideControls.guard.test.js (1; G1 cures it)
- tests/lint/negativeAssertionAnchor.walker.test.js (2)
- tests/lint/proseDrawnAnchors.walker.test.js (1)
- tests/lint/sourceCitationIntegrity.walker.test.js (3)
- tests/lint/sovereigntyLightingContract.walker.test.js (2)
- tests/ui/pricingPageBands.test.jsx (1)
- tests/lint/oneSpelling.walker.test.js (3) and tests/lint/presumedThings.walker.test.js (3), measured at H3; no row of this lane's added to them
- tests/components/phoneChromeFloor.census.test.js (2), measured at A5 with About at the base

## RED AND WHY
- none of this lane's; tests/lint/guideControls.guard.test.js green since G1

## NOT FOUND
- none yet

## NOT BUILT
- none yet

## FOR STRIKING
- G6: the sheet calls the Remove Curse line a step; it was a note under the steps and stays a note, the last line of its new part.
- G10: "New ticket" is quoted through the Guide's Q part, as every control it names.

## TESTS RE-AIMED (file; old; new; cause)
- tests/components/sellingDoors.test.jsx (2), tests/ui/homeLanding.test.jsx, tests/copy/landingClaimsParity.test.js; "Copy from the Gallery"; "Import from the Gallery"; H2
- tests/data/foundingWorldBones.test.js; teaser and two clause labels "harbor"; "harbour"; H3
- tests/lint/presumedThings.widened.register.json (2 rows); old teaser, hash fc62ae5e4b99161a; new teaser, hash be53beba542ee95b; H3
- tests/lint/oneSpelling.register.json; the sampleSettlements 'harbor' row; removed (cured, shrink-only); H3
- tests/lint/presumedThings.widened.register.json (1 'smith' row); "Homebrew rarely..." hash 6f4d7bb002f9c2c0; "Every settlement you forge is yours..." hash bbfe309e721f8490; A1
- tests/ui/aboutManifesto.test.jsx, tests/copy/wordsBuildC.pins.test.js (PLAIN-REST-1 3595); "You can remove it at any time."; "You can remove it."; A3
- tests/components/aboutCurrent.test.jsx; anchor '<Q>Edit Names</Q>'; '<Q>Export PDF</Q>'; G2
- tests/components/doorsGuideHowToUse.test.jsx (2); anchor 'Edit Names'; 'Export a campaign as one PDF from its folder'; G2
- tests/ui/aboutManifesto.test.jsx, tests/copy/wordsBuildC.pins.test.js (PLAIN-REST-1 3596); "The Surveyor answers..."; "The Surveyor is the AI you ask about a settlement. It answers..."; A4

## THE CHAIR'S NAMED CHANGES (re-aims, ruling of 13:59 UTC)
- b508fd66 tests/components/handbookClaimsParity.test.js; roster toContain each of seven; not.toContain each of seven; G1
- b508fd66 tests/components/handbookClaimsParity.test.js (3 anchors); "A link adds each settlement to the other"; "Forced institutions stay, and excluded ones stay out, when the settlement is forged again."; G1
- b508fd66 tests/ui/howToUseLivingWorld.test.jsx:114-115 (anchor, toContain); "gives both npc contacts and conflicts that suit the relationship"; the same Forced line, lower case; G1

## CHOICES NOT BUILT
- none yet

## RESUME PLAN
1. Fetch lane/long-pages-2026-12-21; read SHEET.md and this STATE; npm ci.
2. Build the next row of SHEET.md not listed under BUILT, in the sheet's order (H1 H2 H3 A1..A6 G1..G10 P1 P2 F1).
3. A6 changes nothing (the sheet says so); record it as no commit.
4. Each row: its words, and any test pinning the old line moved to the new line, in one commit titled with the row's number.
5. HELD rows (H2 A1 A3 A5 G2 G4 G5 G10 P1 P2): a commit each, "HELD" in the title, only the row's words.
6. Run by name the tests that name the changed files or words, through sh scripts/gate-tail.sh.
7. Push by git push origin HEAD:refs/heads/lane/long-pages-2026-12-21; update this file with every push.
8. When all rows are built: six full-page phone pictures (390 wide, scale 2), OLD on a base build, NEW on a lane build, committed here; send their paths to the chair in one message.
