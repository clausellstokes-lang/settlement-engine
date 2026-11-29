# READER 124b's tools (scratch harnesses; nothing here is under src or tests)

They bundle against a TREE with the builder's `build-k3.mjs` and run under its `rboot-plain.mjs` (jsdom), with the builder's
`rename-harness.jsx` beside them (all three: `docs/chair/2026-11-27/eleventh/rename/build/tools/` on 912d98302, and
`rename/tools/` at baae9f1b7). Plans: `rmeasure/tools/plan-{C,V}.json` at baae9f1b7; the 300 + 300 small births are each plan's
first 100 thorps, hamlets and villages.

- `r124b-harness.jsx` (a)/(e): born pages, every power renamed through the store's `renameFaction`, renamed pages, a demoting coup's
  pages; `analyze-r124b.mjs` (canon: one token per power over the product's display forms, `forms.mjs`) and `attribute-r124b.mjs`.
- `r124b-records.jsx` (b)/(d)/(e)/(e2), all 1,800, no pages: born sha, served kinds, the world pulse's coup on born and renamed, the
  owner roads; `analyze-r124b-records.py`.
- `r124b-dump.jsx` + `r124b-sql.mjs` (b): every renamed record through `_gallery_sanitize_public_json` and `_gallery_dm_full_json` in
  pglite, against the client.
- `r124b-drop.jsx` (b): the per-town drop test of each served value given by one born name.
- `r124b-fullhide.jsx` (c): a DM share hiding a renamed power's card. `c-plants.sh`, `c-sql-p23.mjs`: the guard plants.
- `g-writer-reach.sh` (g)(3): the writer-reach walker against the line's baseline, with and without the leaf's noble read.
- `run-chunks.sh`: a resumable chunked runner (one fresh process per chunk).
