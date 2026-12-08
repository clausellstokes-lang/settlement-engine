# READER CLOSE 18's committed tools (each shows no step of a finding)

- `plant.mjs`: `node plant.mjs <tree> <plants.json> <label|all>...` plants each listed edit, runs the arm through
  `sh scripts/gate-tail.sh npx vitest run <file> [-t <arm>]`, restores every file byte for byte and compares sha256 before
  and after; one JSON line a plant to `$PLANT_LOG`.
- `cmp-pages.mjs`: `node cmp-pages.mjs <outDir> <treeA> <treeB>` compares two trees' rendered pages (`pages-<tree>-<n>.ndjson.gz`,
  one line per record, road and tab: the page's text entries, every fold open), page by page.
- `cmp-pdf.sh`: `sh cmp-pdf.sh <outDir> <treeA> <treeB>` compares two trees' PDFs (`pdf-<tree>/*.pdf`) by `pdftotext -layout`.
- `r18pdf.test.jsx.txt`: copy to `<tree>/tests/__r18/r18pdf.test.jsx`; `R18_OUT=<dir holding recs.json.gz> R18_TREE=<name>
  R18_PDF_IDS=<ids> sh scripts/gate-tail.sh npx vitest run tests/__r18/r18pdf.test.jsx` paints the PDF through the real export.
