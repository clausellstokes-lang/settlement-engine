# PDF-FOOT — handoff (seat PDF-FOOT, fifteenth chair; saved 2026-12-05 21:13 UTC on the owner's "stop everything and save")

**State:** 8f2156c1 ACCEPTED by the chair (20:30 UTC). Lane `lane/pdf-foot-2026-12-05`, cut from e32398b0. **NOT yet merged with the third join.**

**Commits:** dd369fef RED grids · 1e699925 CURE grids (`wrap={false}` on the row View in `src/pdf/sections/Institutions.jsx :: CategoryGrid` and the NotableNPCs compact grid, rows `cg-`) · d850e2f0 test as plain tests (the `each`-park ratchet) · f3170413 RED Power Structure arm · 8f2156c1 CURE `src/pdf/sections/WhoRunsThisTown.jsx :: WhoRunsThisTown` returns a fragment (the wrapper's 6pt above the callout dropped; shared Callout untouched).
**Cause:** an unbreakable card or row inside a breakable parent, whose first child empties at the foot: `@react-pdf/layout :: splitNodes` ("current page is empty, include the parent") keeps it squeezed into the space left. Old: origin/master shows it.
**Test:** `tests/pdf/cardGridFoot.test.jsx`, 3 arms (Institutions, Notable NPCs over 7 towns; Power Structure over 10). Mutants (each edit removed) red their own arm.

**Census (60 towns: DEFAULT_CONFIG + settType, seeds `pdffoot-<size>-<1..10>`; × 4 variants; squeezed cards Institutions / NPC / WhoRuns):**
- Before (e32398b0): canon_dossier and draft_brief 186 / 5 / 13 · timeline_packet 0 / 0 / 0 · campaign_state 0 / 0 / 13.
- After (8f2156c1): 0 / 0 / 0 in all four.
- Pages: 230 of 240 unchanged; +1 page in canon_dossier and draft_brief for city-6, metropolis-6, metropolis-8, metropolis-9, town-7. Tallest callout (metropolis-7, 621pt) sits whole on p38, nothing past the edge.
- Method: the full SettlementPDF laid out (Document onRender `_INTERNAL__LAYOUT__DATA_`, props as `src/utils/generateSettlementPDF.js` builds them); the `squeezedTexts` walk of the test over every page.

**Gates at 8f2156c1:** tests/pdf 97 files / 710 tests exit 0 · 16 importer files 89 tests exit 0 · tests/lint exit 1, 18 files / 36 tests, equal to e32398b0's reds by name · safetyReaderBytes hash map base vs lane 0 of 3,300 differ.
**Bytes vs base:** SettlementPDF chunk +2 raw; pdfRender.worker same size; first paint 1,236,273 unchanged.

**Item 5, left for the PDF's later work (layout-detected, canon_dossier):** Plot Hooks cards past the content foot 32 towns first page + 18 continuation (town-2 p5, city-8 p9–10) · Notable NPCs list rows past the foot 13 (city-1 p39, metropolis-7 p50) · Services past the foot 7 (city-8 p12, metropolis-1 p11) · SESSION SCRATCH alone at the foot 9 (hamlet-9 p4, city-10 p5) · Defense kicker alone 3 (city-6 p35, metropolis-4 p36) · small headings 1–1.5pt short 7 ("How they deal" hamlet-1 p19, "SECRETS" city-8 p44).

**Open, in order:**
1. When the chair accepts the third join: `git fetch origin lane/third-join-2026-12-05 && git merge origin/lane/third-join-2026-12-05` on this lane.
2. Re-run `sh scripts/gate-tail.sh npx vitest run tests/pdf` and `sh scripts/gate-tail.sh npx vitest run tests/pdf/cardGridFoot.test.jsx`; re-take the census (the walk above over the 60 seeds) and the safetyReaderBytes hash map (the test's computed `now`, base against joined) — compare the maps, not the test's colour.
3. For the last close, as measures: `tests/lint/sovereigntyLightingContract.walker.test.js` estate file count (4037 at e32398b0, 4038 with the new test; stored 3996, red at base); page floors `tests/pdf/fullPdf.render.test.jsx :: PAGE_FLOOR` (floors only).

**Resume:** `git fetch origin lane/pdf-foot-2026-12-05 && git checkout lane/pdf-foot-2026-12-05 && npm ci`.
