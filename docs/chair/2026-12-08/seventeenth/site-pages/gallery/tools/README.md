# Gallery part-0 measuring tools

Run from the repository's root, with the plain build served on 4181 and the proof tool's configured build on 4183
(`npx vite preview --outDir /home/user/base-dist --port 4181 --strictPort`; the same with `/home/user/base-dist-configured` and `--port 4183`).

- `node docs/chair/2026-12-08/seventeenth/site-pages/gallery/tools/measureGallery.mjs --listed http://localhost:4183 --empty http://localhost:4181 --out docs/chair/2026-12-08/seventeenth/site-pages/gallery/part0 --shots /home/user/gallery-shots` measures L, E and F at 1440 and 390 (writes `part0/measure.json` and `part0/text-<state>-<width>.txt`; screenshots go outside the repo).
- `node --import ./docs/chair/2026-12-08/seventeenth/site-pages/gallery/tools/withMockBackend.mjs docs/chair/2026-12-08/seventeenth/site-ground/tools/scrollCost.mjs --base http://localhost:4183 --route /gallery --width 1440 --runs 3` runs the site-ground tools unchanged on the LISTED state (the preload answers mock.supabase.co from the fixed six listings; same for `printMeasure.mjs`).
- `lib/backend.mjs`: the proof tool's `stubGalleryBackend` plus one layer: a search that names none of the six is answered with no rows.
- `node docs/chair/2026-12-08/seventeenth/site-pages/gallery/tools/wordsTable.mjs` writes `part0/WORDS-F.md`, the words table: each fragment string (`gallery-new.html`, `gallery-empty-new.html` in the sixteenth chair's samples; `--samples <dir>` to point elsewhere) beside the product's string from `part0/text-*.txt` and `src/copy/en.js`, one mark each (no build, no browser).
