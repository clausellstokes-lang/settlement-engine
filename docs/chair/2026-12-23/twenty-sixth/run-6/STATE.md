# RUN 6: the red browser cases of 27 files

Base: f829cd2ad8 (lane/quills-3-2026-12-22). GitHub's run 51251973764 on that commit: 147 red browser cases, 81 of them in these 27 files. All 81 are green here (chromium; mobile-pointer-targets under its phone form on chromium, WebKit is not in this container). Nothing skipped, no case deleted.

## Cured, by cause (commit subject)
- The Forge's section by its new name: 8 files. e0c5a0880e
- The kind and the population stand at the sheet's head, not in the dark bar: flow-a, flow-b, flow-c, engine-remote-flagged, draft-bar-name; one helper, e2e/support/dossierHead.js
- The export unfolds in the page, no dialog: flow-d, draft-actions-box; "Making the PDF": flow-f
- Words of the second pass: engine-remote-flagged, flow-e, made-town-actions, account-questions-on-paper, frozen-notice-on-paper, search-temp-text-fits, create-search-held, create-search-echo, page-widths-rule, signin-one-container, signin-escape-and-new-password, pinned-footer
- The ink blot is not overflow and not an outside picture: gallery-card-foot, visual-polish
- The strip was read before the settlement's sheet had come (about a second late): footer-strip-fade waits for the sheet; 30 of 30 on five repeats
- tonight-sheet-pinned, dossier-wheel, war-tab-column: the Forge's section name alone. search-results-as-page: green on GitHub's list and here, not changed

## Re-aimed: file, old, new, the commit behind it
- 8 files: section "Make a settlement" / "Forge a settlement"; 21b4b8658d
- flow-a, b, c, engine-remote-flagged, draft-bar-name: kind and population in the bar / at the sheet's head, body size, strong ink; f02352aace
- engine-remote-flagged: "Visit" / "Forge your own ..."; d8eb0ddd2f
- flow-d, draft-actions-box (5): export dialog / a part of the page, answers inside the box, apart and on top; cff58ef4da. "Export PDF"; 53517390a0
- draft-actions-box, phone: "Export dossier" / it is gone, its neighbours found; 0b580a3403
- flow-f: "Preparing PDF" / "Making the PDF"; 53517390a0
- flow-e: processing notice with a session reference / "Your purchase is not confirmed yet. Reload the page later." and the receipt line, no reference printed; 01cf50adbd
- made-town-actions: a visitor's "Copy link" / "Share"; 3b20eb2712
- account-questions-on-paper: "Request account deletion" / "Delete account"; 25abe9e6cd
- frozen-notice-on-paper: "Frozen until {day}." in the second ink / "Frozen. Reactivate it before {day}, or it is deleted ..." in the body ink; f3b815077d, f53f9d8068
- gallery-card-foot: overflow by scroll width / by the controls' boxes, and the page has no sideways scroll; d21ccdef28
- visual-polish: every url() / references inside the blot's own drawing left out; d21ccdef28
- page-widths-rule: the Compendium's tile pictures read with words; 1a3e442201
- search-temp-text-fits: the Compendium's new search words, 1a3e442201; five Library settlements, for the search stands from there, 894f4549f6
- create-search-held: "Exports and imports" / "Exports", the notice's new words, 47130622a8; the notice at 700 / at 620, and no Designer mode at 390, 2d17f23a96
- create-search-echo: the folds that show a match, institutions and services; 47130622a8
- signin-escape-and-new-password: one refusal line / two, the same password and the expired link; 40ba4bb7a2
- signin-one-container: "Working" / "Setting password", a field's help line at its field's left edge, 40ba4bb7a2; the refusal line held by its whole words, 9cacd1803e
- pinned-footer: the footer's links from A to Z, starting at Guide; afc52aedbd

## Cured on the site (each a commit of its own)
- src/components/organic/Manuscript.jsx: a settlement's page raised React's missing key error; held by tests/ui/curlyMark.test.jsx
- src/components/settlement/ExportSheet.jsx: Cancel and Export PDF lay over each other in the draft's narrow box; they wrap
- src/components/HomeHero.jsx: the phone's "sign in" link was 43 px wide, under the 44 px floor; one pixel more each side, no word changed

## Left and why
- Red on the base too, not touched: tests/lint/presumptionClasses.walker.test.js (2 cases, 94 lines of src/data), tests/ui/frameFloatingPanel.test.jsx (THE MAKER'S SAVED PAGE)
- signed in, the Forge page has two nested regions both named "Forge a settlement"; the cases read the first. Not changed
- signin-escape-and-new-password holds a two second limit; once in three runs it came at 2006 ms on this loaded machine, green on the runs before and after. Limit not changed

## Resume
1. Nothing is open. The proof is GitHub's next full run on this lane's tip.
2. A red in one of the 27 files there: read its first line, then the table above for the commit behind the words.
