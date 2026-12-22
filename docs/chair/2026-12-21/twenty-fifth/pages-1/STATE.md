# PAGES 1: STATE (05:47 UTC on 2026-12-22)

Lane `lane/pages-1-2026-12-22`, cut from 071a692849. Second reader: A for READER 4, B for READER 1.

MERGED, in this order: NEW WORDS 9 (5fabebbc92) 45cf43b73c; NEW WORDS 13 (d61f48a48b) e18961bc9f; NEW WORDS 14 (0442f29dcb) bedfb032b8; EDGE 1 (03ceafd8b1) 20f122ccab.

BUILT (each HELD for its second reader)
| point | commit |
| --- | --- |
| A1 | 8f76b161a5 |
| A2 | 96d94ab29a, 728d40a4f2 |
| A3 | f59cb634ac |
| A4 | d21e79d135, db0697e13a |
| A5 | 1aaab47917 |
| B1 | f8146da1fc |
| B2 | b2ec271cbc |
| B3 | no commit here: it stands with NEW WORDS 14's row 1016 (3a284ec2ff), taken in by bedfb032b8, with its cases in campaignSlice.deletionSync |

HOW THE CLASHES WERE MET (both sides stay; where both wrote one sentence, one of them)
- publicSafe.js, functionGrantClasses.js, cardFocusReadsThePage: as the seat's page says.
- AccountPage, MakerSharing: NEW WORDS 13's form. The AI model's failure line: NEW WORDS 13's.
- The paid PDF's "unlocked" line, and a wait whose file did not load: NEW WORDS 9's.
- "Your purchase is not confirmed yet. Reload the page later. ...": NEW WORDS 14's row 1014, a plain sentence.
- The credits' row in Account: the way to the packs (13) and "Your credits did not load." (14).
- Narration with credits not read: row 1015's sentence, unless the free narration is unused.

RE-AIMED
- tests/components/checkoutStartedFrom: a pack pressed on Account -> a purchase that names Account asked of lib/stripe.js; Account sells no pack (13, row 968).
- tests/components/checkoutReturnPage: "The settlement you were about to buy is back." -> "The purchase was cancelled. Your settlement is back." (14, row 1032).
- tests/components/dossierNotSoldTwice: LATE is row 1014's sentence.
- tests/lint/launchPillHostWrap.walker: 33 (9) and 34 (13) -> 32, the three pills both lanes took out.
- tests/lib/standingPlanOpensBilling (EDGE 1): the billing page opens by itself -> the refusal reaches the page with its status and code (the second chair's ruling on A2).
- tests/components/newTokenEachPurchase (EDGE 1): the right of its settlement is read (14, row 1036).
- docs/implementation/PACKET_MANIFEST.json, two rows follow the lines as they stand: DOM-3 (pricingPage.js, the charter's lead); DA-A2 (UndoHistoryPanel.jsx, "week 1").

RED, NOT SORTED
- tests/ui/pricingPageBands: "tier-row cards, the CTA is last" (listed by NEW WORDS 9 and 13).
- tests/components/phoneChromeFloor.census: four cases (three listed by NEW WORDS 9 and 14).
- Seen in a selection too wide, stopped before its end, and not traced but for the three below: domain/townCartographyCalibration,
  generators/pipelinePinnedMode, property/dossierProseManifest, property/espionageDormancyFence, property/generatorGoldenMaster,
  lint/observedShapeReaders.
- lint/sourceCitationIntegrity: a line cited past the end of SettlementDetail.jsx; citations of split tabs in older notes.
- lint/testRatchet: docs/DEPLOY.md does not name the newest migration.
- lint/sovereigntyLightingContract: the count of test files, and of files parked for `each` (204 over 106).

FOR STRIKING
- A1: where the profile could not be read, the press stands for Cartographer and for a Founder as before, and not for a free account.
- A5: a code typed before any sign-in is kept at a signed-out start; it leaves when a signed-in person signs out.

RULED BY THE SECOND CHAIR, and built: A2 stands where it meets EDGE 1; the mark of A4 stands while the payment is on its way.

NOT BUILT, "after the opening": A6 to A9, C1 to C4.

RESUME PLAN
1. Nothing is open in the order.
2. Answer the second readers' cases on the commits above, one case a commit.
