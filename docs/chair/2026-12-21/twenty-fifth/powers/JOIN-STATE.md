# POWERS JOIN 1 STATE (2026-12-21 04:52 UTC)

MERGES (plain, in order)
- cfb5d81f9 lane/power-law-2026-12-20 at cda8c91 (clean)
- 94a4dca82 lane/town-second-2026-12-20 at 1c54802 (one meeting: PowerTab.jsx; combined copy's PowerRow rewrite kept, the lane's one quill kept at the head of the roster)
- 14b8e71ea lane/income-shares-2026-12-20 at a68b775 (clean; one countsOpenly export remains)

- ea1ce91af lane/words-b-2026-12-21 at fc53a5d (three meetings: TownBacksPage.jsx, townPages.js, viewModel.js; words lane's words kept letter for letter, town lane's sliders, projection, names kept)
- ebb25c86a lane/income-shares-2026-12-20 (clean; weightPass and incomeShares green)
- 54a7eed80 lane/power-law-2026-12-20 at 7bafecc (clean; the readers taught the simpler names)

- fe516379a lane/powers-members-2026-12-21 at 3677d2a0b (clean)

- 16e23c60a lane/town-second-2026-12-20 at 7235712 (the rename's cures; clean; editKitPage now all green)

- 7013415fe lane/income-shares-2026-12-20 at 39fd936 (the weight seam; clean)

- eba46963f lane/town-second-2026-12-20 at 7328fd7 (rename hides; clean)

- 54248c26a lane/income-shares-2026-12-20 at 3dad033 (documents and a count script; no src or tests changed)

- dd168355d lane/powers-members-2026-12-21 at 5457948 (support filter; clean)

- c167c8dc0 lane/income-shares-2026-12-20 at ea536a6 (re-aims 63766f8 and 1fa5068; ledgerLeakCriminalIncome 24 of 24)

- b11527524 lane/powers-served-2026-12-21 at f51ca41 (served gate; clean; five served cases 30, gallerySanitizer 36, servedVeilWhole 73, editKitPage 8, ledgerLeak 24, townPowersPage 5, all green)

RED AND WHY (all red on a lane parent, none the merge's own)
- tests/security/editKitPage.test.jsx G-P11 one door for a part's Save: red on town-second (known)
- (cured by the later income merge) tests/generators/incomeShares.test.js "a line whose houses stand and none of them works goes": red on income-shares
- tests/generators/weightPass.test.js (i), (ii), (iv): red on income-shares

RUN BY NAME: rulerPlace, legitimacyPlace, houseState, weightPass, incomeShares, editKitPage, and 8 component tests naming PowerTab/powerSupport: all else green.

RESUME PLAN
1. Fetch the three lane branches; take later pushes by plain merge, one commit each.
2. Meeting in PowerTab.jsx: keep PowerRow rewrite and PowersQuill at head of TheFactions.
3. Rerun the tests named above by name through scripts/gate-tail.sh.
4. Push by git push origin HEAD:refs/heads/lane/powers-economy-2026-12-21.

LATER RED (red on our own parent before the words merge, not the merge's own)
- kindClaimNotFlat (2 cases), pdfCureLeadingExportRoutes, pdfCureRoutes3, pdfCureTradeListRoutes (1 each); the last three red on words-b too
