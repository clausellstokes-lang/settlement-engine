# POWERS JOIN 1 STATE (2026-12-21 06:34 UTC) - CLOSED

MERGES, in order (all plain, each its own commit; base b81a15f60)
1. cfb5d81f9 lane/power-law-2026-12-20 at cda8c91
2. 94a4dca82 lane/town-second-2026-12-20 at 1c54802 (one meeting, PowerTab.jsx: combined copy's PowerRow rewrite kept, the lane's one quill kept)
3. 14b8e71ea lane/income-shares-2026-12-20 at a68b775 (one countsOpenly export)
4. ea1ce91af lane/words-b-2026-12-21 at fc53a5d (three meetings: TownBacksPage.jsx, townPages.js, viewModel.js; words kept letter for letter, sliders/projection/names kept)
5. ebb25c86a lane/income-shares-2026-12-20 at 0decbc5
6. 54a7eed80 lane/power-law-2026-12-20 at 7bafecc
7. fe516379a lane/powers-members-2026-12-21 at 3677d2a
8. 16e23c60a lane/town-second-2026-12-20 at 7235712
9. 7013415fe lane/income-shares-2026-12-20 at 39fd936
10. eba46963f lane/town-second-2026-12-20 at 7328fd7
11. 54248c26a lane/income-shares-2026-12-20 at 3dad033 (documents only)
12. dd168355d lane/powers-members-2026-12-21 at 5457948
13. c167c8dc0 lane/income-shares-2026-12-20 at ea536a6 (both re-aims 63766f8, 1fa5068)
14. b11527524 lane/powers-served-2026-12-21 at f51ca41

15. 982523687 lane/powers-served-2026-12-21 at b504221 (servedPowerRowKeys 10 of 10)
16. 6c3e6d886 lane/powers-projection-2026-12-21 at 52ec5fa (clean; townBacks* 18 of 18)

NOT MERGED (nothing now; the old note on projection is spent)
- lane/powers-projection-2026-12-21 at 52ec5faea (take by plain merge; may meet the words lane in backsProjection.js; run tests/ui/townBacksProjection.test.js and the backs page's two test files, 18 cases)

RED, BY NAME, AND ON WHICH PARENT
- kindClaimNotFlat (2 cases), pdfCureLeadingExportRoutes, pdfCureRoutes3, pdfCureTradeListRoutes: red on the combined copy line before merge 4 (all five); the last three also red on words-b. Not run again since.
- earlier reds (editKitPage G-P11, incomeShares, weightPass i/ii/iv): cured by later merges; green now.

RUN GREEN BY NAME ON THE TIP: gate files of merge 14 (servedBacks* 30, gallerySanitizer 36, servedVeilWhole 73, editKitPage 8, ledgerLeakCriminalIncome 24, townPowersPage 5)

RESUME PLAN
1. git fetch origin; check out lane/powers-economy-2026-12-21 at its tip.
2. Merge 52ec5faea (projection) plainly; on a meeting keep both intents, the words lane's words letter for letter.
3. Run by name tests/ui/townBacksProjection.test.js and the backs page's two test files.
4. Take later pushes of the other lanes only at the chair's named shas.
5. Run the five red cases above on the new tip; send the chair any that is red on neither parent.
6. Push by git push origin HEAD:refs/heads/lane/powers-economy-2026-12-21; no pull request; one line to the chair per push.
