# PDF-CURE — STATE (the fifteenth chair's builder seat; branch `lane/pdf-cure-2026-12-04`)

Base: `cead7ba52565ca7926de1a5db6048ce2598b109e` (lane/close-2026-12-02's tip where the container started). Started 18:35 UTC 2026-12-04.

Measurement: 600 births, 100 each of thorp, hamlet, village, town, city, metropolis, seeds `pdfcure-<tier>-<i>`, the Create
page's defaults born as ACCEPT B's tools birth them (DEFAULT_CONFIG, the generate lane's riders, `_randomizePriorities`), read
through `printRecordOf(normalizeSettlement(town), owner)` and `buildViewModel`, the three chapters rendered to their text
(scratch tools, outside the repository). Re-renders: ACCEPT A's own `tools/pdf.render.jsx` (draft_brief and canon_dossier).

## AR-14 — the PDF sells what it says is abandoned (CONFIRMED)

- MEASURED (base): 10 of 600 PDFs list a venture-marked service as plain buyable (hamlet 1, village 3, town 4, city 2).
  Marks met: "Abandoned: a failed venture." 4 rows in 3 towns; "Failing: a failed venture." 9 rows in 7 towns. The PDF's
  print record and the owner's page give every row the same mark (0 differences).
- CLASSED: "Abandoned" = cannot be bought (not counted); "Failing" = the venture still trades (mark carried, counted).
  These are the only two marks `supplyStory.js :: ventureMarkText` gives.
- CURE: `src/pdf/sections/Services.jsx`: each pill carries the mark the page's gate gives the row
  (`shortOnPage` → `crisisStoppedRow.js :: rowShortOf`, i.e. `ventureMarkText`'s words) as `Name (mark)`, after any door
  word; the "N buyable" figure leaves out the "Abandoned" rows; the category figure counts only categories with something
  buyable. No new wording. Each category card's own "N options" count is unchanged (not in the ruling: asked of the chair).
- RED FIRST: `tests/pdf/pdfCureServicesVenture.test.jsx`, 3 tests, all 3 red on the base file, green after; mutants
  (the unbuyable set emptied: 2 red; the mark dropped from the pill: 3 red).
- NOVOICHI (w1-town-1, fingerprint 7db629931ea65ff3, both variants): before "34 buyable across 8 categories", "Fired brick",
  "Roof tiles" bare; after "32 buyable across 8 categories", "Fired brick (Abandoned: a failed venture.)",
  "Roof tiles (Abandoned: a failed venture.)".
- AFTER (600): the PDF's figure equals the rows less the abandoned in all 600; the category figure moved in none.
- Neighbouring tests run by name, green: 12 files, 153 tests (the Services readers in tests/pdf and the lint walkers).
- Stored figures moved: none found (no view-model slice touched; `goldenViewModel` unread by the change).

## AR-16, AR-18 — not started.

## NEXT

AR-16 (the fallback, see below), then AR-18.
