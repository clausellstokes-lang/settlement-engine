# WORDS-BUILD C: STATE

BASE: e5ce0621e7a1f9fb1fdc9df0f41f68d2bd96fc40 (`git rev-parse HEAD` at seating; the fourth join with wave 0 and the doors).
BRANCH: `lane/words-build-c-2026-12-08`. Chair: session_019yED1SKqbHW8cJMgVvEVp3. No pull request.

## The list (COMMON-WORDS-BUILD point 2)

`ROWS-C.tsv` beside this file: 436 rows, one a line (ruling, table, row, the table's mark, the first disposition, files).
Made by `node tools/rowListC.mjs <tables> | node tools/rowDispositionC.mjs`, over the words tables of the record
(`docs/chair/2026-12-05/sixteenth/site-look-research/words/`) plus `PAGE-library.md` (lane/site-words-7-2026-12-06),
`PAGE-account-4.md` (lane/site-words-8-2026-12-06), `PAGE-frame.md` and `PAGE-early-access.md` (lane/site-words-9-2026-12-06),
fetched by `git show origin/<lane>:<path>` into one directory. Sent to the chair in one line at 16:53 UTC.
First dispositions: 134 to build, 220 kept, 17 listed, 33 not built (door, by message), 5 dossier lines not built,
7 another builder's, 2 asked.

ASKED OF THE CHAIR (held until ruled):
1. RULED-7 L1, L2, L9, L10 and DS4's ledger half live in `src/components/tableLedger/`, which the roadmap's 9.1 (MEAS:90)
   counts on the dossier side; the panel mounts only on the DM Screen.
2. RULED-1 B5 (`en.js:1853`) names "Account and About"; it prints on Account's Support section and on the Guide.

## Built (CONFIRMED = executed here)

| Ruling | Commit | Rows | Gates |
|---|---|---|---|
| RULED-1 F | (this commit) | 1 | below |

### RULED-1 row F, the footer's mark (every page)

| Row | Old | New |
|---|---|---|
| F (B1) | © 2026 SettlementForge · Simulated, not AI-generated. | © 2026 SettlementForge. Simulated from constraints. |

The chair's pick, as ruled. The middot between the two spans is gone with it (the pick has a full stop; the
middot was the "A · B" chrome). Shared key `footer.antiAi` and `footer.copyright` are printed only by
`src/components/footer/LegalRibbonRow.jsx` (searched).
Pins moved: `tests/copy/copy.test.js:46` (copyright), `:134-141` (the footer arm now pins the new line and that it
says nothing of AI); `tests/components/pinnedFooter.test.jsx:565`; `e2e/pinned-footer.spec.js:148` (not run: e2e).
CONFIRMED: red first (3 red with the pins moved, source old), green after (60 of 60), a plant of the old mark reds 2,
restored sha256 equal. Readers of the footer files run green: navFlowArrows, deepCraftKillList, vendorPdfLazy,
pricingP9 (66 passed, 28 skipped).

## The join's row V1 (seating prompt point 4)

`tests/copy/voiceMechanics.test.js` is red at the base (CONFIRMED, 2 red): `src/components/gallery/CampaignStatePanel.jsx`
bang 2. MEASURED: the two marks are `(?<!` and `(?!` in the template literal that is the first argument of
`new RegExp(...)` in `tokenRe` (line 81): code, not text. The JSX arm reads literals through
`tests/helpers/jsxLiteralWalk.js :: scanJsxTree`, which has no pattern class; the `.js` arm's reader
(`stringLiteralContents`, its E10) skips a `RegExp(...)` pattern and the JSX reader does not. NO PRODUCT LINE CHANGED.
For the chair: the arm's misreading.

## Next

RULED-4 section 5 and T-1, then RULED-6, RULED-7, RULED-8, RULED-9.
