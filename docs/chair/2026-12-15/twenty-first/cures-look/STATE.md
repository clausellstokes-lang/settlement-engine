# CURES LOOK 1: STATE

Seat: CURES LOOK 1, a builder seat of the twenty-first chair (session_019yED1Q88q87QZZumdG6rAK).
Lane: `lane/cures-look-2026-12-16`, made at `bb487ca572c72aee94e1f5663254fab17a45013c` (THE SECOND MERGE, the tip of
`lane/fifth-join-2026-12-13` read by name at seating). Seated 2026-12-16 about 00:58 UTC.
Order: the seating message (to stand at `docs/chair/2026-12-15/twenty-first/prompts/START-CURES-LOOK-1.txt` on the
record), its point 5: units (5), (6), (8), (9), (10), (11), (12), (13), each pushed alone, in that order. Unit (7) is
SITE-PAGE GALLERY 12's unit C and not touched here. Fast track (X-7 point 2 (c) to (i)): no red-first proof, no plant,
no walker run for the look; no word changed; every press does what it does today.

## UNITS

| unit | what | state |
|---|---|---|
| (5) | Pricing: the launch button's "Available at launch" loses its pale box; small light letters under "Subscribe" | BUILT `90a55c8a879fc0c542a85568160d5baf2bdd5397` |
| (6) | the phone's mark before "Actions" to the line's right end, the ruled pair | BUILT `8ccc8ffdec07764a8477a9cde445295c0a4ffce8` |
| (8) | the phone's bottom bar takes the header's letter case | BUILT (this push) |
| (9) | at 390 the made draft's dark bar takes the blotched edge it has at 1440 | not begun |
| (10) | the joint's one red (saved page at 1440, the right box's first line inside the dark's foot band); its checks at 1920 and of the left box | not begun |
| (11) | the widened page of X-7 point 4 (d) wherever the joined tree still widens a phone page | not begun |
| (12) | the words' floor: pressed words and body 14 px or more, other needed words 12 px or more, at 1440 and 390 | not begun |
| (13) | the phone-width column heads LOOK PANELS 8 named and did not cure | not begun |

## UNIT (5)

`src/components/pricing/PricingBands.jsx`, `PlanButton`: the pill inside a launch-locked Subscribe no longer takes
`background: GOLD_SOFT` (the pale box); it takes `flexBasis: 100%` (its own line under the label, the button already
wrapping), centred, no padding, its letters `GOLD_SOFT` (the light gold) at weight 600. The launch skin (purple ground,
gloss, gold letters, shimmer, edge) is untouched: `Button.jsx` not changed. Ran by name: `launchLock.pricing`,
`launchPillHostWrap.walker`, `pricingGround`, `buttonLaunchSkin`: 29 of 29.

## UNIT (6)

MEASURED at 390 on a made draft (the e2e mode's local data): the docked row read "Jump to [The settlement] ▾Actions". The mark
before "Actions" was NOT the control's own: it is the "Jump to" field's own mark (`sectionList.css`, `.lk-sl-jump__field::after`),
standing at the field's right end with no room before "Actions"; "Actions" itself drew no mark at all. CURE:
`organic/DossierRail.jsx` gives the row's control the kit's section fold by its two classes (`lk-secfold` on the details,
`lk-secfold__summary` on the summary), so the ruled pair is drawn after the word by the kit's own rule (open the down triangle,
folded the up one); `organic/dossierRail.css` takes the fold's own rule and room off the control, sets 1.25rem of room before
it, and 0.35em between the word and its mark. No glyph is drawn by the rail's own sheet (its guard F2 holds). Ran by name:
`dossierRailLive`, `dossierFrameSwitch`, `dossierBookmarks`, `dossierBookmarksSide`, `frameFloatingPanel`,
`lookPanelsFoldMarks`, `sectionFoldKit`, `organicDevices`: 85 of 89; the four red are the base's own (the three of
`frameFloatingPanel` of X-7 point 2 (k); the faith case of `lookPanelsFoldMarks` of X-8 point 5 (a)), unrelated to the row.

## UNIT (8)

`src/App.jsx`, the phone's bottom bar (`nav[aria-label="Primary"]`, under 1024 px): `textTransform: 'uppercase'` taken off,
so each seat reads as the route table and the header write it ("Create", "Library", "Compendium", "Gallery", "About").
Measured at 390 and 360: no seat ellipsises. The bar's width arithmetic in `tests/lint/phoneBarOrder.walker.test.js` was
recorded in capitals, which are wider: it stands as an upper bound and is not changed. Ran by name: `publicChromeFloor.census`,
`navFlowArrows`, `phoneChromeFloor.census`, `phoneBarOrder.walker`, `bottomAnchoredChrome.walker`: 59 of 62; the three red
are `phoneChromeFloor.census`'s, red alike on the base (run in a worktree at `8ccc8ffde`).

## CHOICES MADE, FOR STRIKING

1. (5) The light letters are the soft gold `GOLD_SOFT` (gold-100), weight 600, at the pill's own size (11 px at 1440,
   the phone floor at 390); unit (12) may raise the size.
2. (5) Only the Pricing page's plan button is changed. The same pale box stands on the pricing moment card's locked
   upgrade (`PricingMomentCard.jsx`), which is not on the Pricing page: left as it is.
3. (6) The "Jump to" field keeps its own mark at its right end (it is the field's, a select's); "Actions" is parted from it by
   1.25rem and carries the ruled pair after its word. The kit's mark under the control's underline is kept (the underline is
   the control's own and runs under its mark).
4. (8) The tablet's 0.02em letter spacing on the bar is kept as it is (it was set for capitals; it is the tablet's alone).

## SIGNED BY THE SEAT (N-96)

None.

## TO FIX AFTERWARDS

1. `tests/components/phoneChromeFloor.census.test.js`: three cases red on the base and on this lane alike ("the walk judged
   almost no sub-floor sizes", 1442 against 2000; the helper-or-ruling case; the registry case). Not this seat's to cure.

## FOR THE OWNER'S SIGNING

None.

## RESUME PLAN (for a successor on another account)

1. `git fetch origin lane/cures-look-2026-12-16` and stand at its tip; read this file, the seating message (record,
   `seats/` or `prompts/START-CURES-LOOK-1.txt`), COMMON-TWENTIETH and COMMON-TWENTY-FIRST, then the chair's file
   from X-7 on.
2. The first unit marked "not begun" above is next; each is pushed alone by
   `git push origin HEAD:refs/heads/lane/cures-look-2026-12-16`, then one line to the chair.
3. When the chair names THE THIRD MERGE's sha: merge it into this lane (a merge, never a rebase), run the tests the
   units touched, push.
