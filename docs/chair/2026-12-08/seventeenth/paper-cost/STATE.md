# PAPER COST 1: STATE

Branch `lane/paper-cost-2026-12-09`, cut at the ground lane's tip `230f85e5298e9dcf9ba9b1b77673e3636ea67d28` (`git rev-parse HEAD`
at the seat's start, 2026-12-09 01:27 UTC by `date -u`). A measure-and-proposal seat of the seventeenth chair: no product file is
changed on this branch; only this folder is pushed.

## HOW THIS SEAT MEASURES

- Builds: `npm ci`; `npm run build -- --mode e2e --outDir <dir>` (the postbuild prerender looks for `./dist` and fails; the vite
  build is whole). /terms from this tree (`/home/user/scratch/build-terms`); Pricing from a scratch merge of
  `lane/site-page-pricing-2026-12-08` at eb4ddd78a (`git worktree add --detach`, `git merge --no-commit`, the two shared conflicts
  in `src/config/pageBackgrounds.js` and `tests/design/siteGrammarSheet.test.js` resolved by taking both lanes' entries, no test run
  there, `node_modules` linked; never committed, never pushed). Served by `tools/serve.mjs` (the app's fallback) on :4181 and :4182.
- A variant is a PLANT (`tools/plants.mjs`): a sheet injected after the page settles that overrides only the page's
  `--wash-mask` (or, where named, the paper's box or mask list) with a more specific selector. The page measured is the built
  page with only that changed. `tools/runRows.sh` runs, per variant, page and width, three takes of `tools/jumpLayers.mjs` and
  one `tools/scrollCostByPass.mjs --runs 3`, sequentially; `tools/table.mjs` prints the table. Both tools are the Pricing lane's
  (eb4ddd78a), copied unchanged but for one import path: throttle 4, the jump's frame is the second requestAnimationFrame after
  `scrollTo(0,0)` from the foot; a pass is 30 px a frame, a frame over 25 ms is dropped, START is places 0 to 3 of a pass.
- `tools/maskDiff.mjs`: the paper alone at rest (black paper on white, everything else hidden), whole page at 1 device pixel,
  each variant against today's pixel by pixel (DIFF, over 8 of 255, MAX, and CORE: the differing pixels inside the opaque
  middle). `tools/bytes.mjs`: the generated stylesheet's bytes, raw and gzip, and C2's images.
- Raw lines: `out/*.jsonl`; tables `out/*-table.md`.

## UNIT 1: THE CAUSE, CONFIRMED ON THIS TREE (2026-12-09 01:35 to 01:44 UTC)

(a) today, (b) the mask taken off, (c) the mask kept with its gradients and masks and ONLY the `feTurbulence` filter taken out
(`<filter>` and its `filter=` removed; the SVG otherwise the generator's). JUMP: the jump's frame, three takes; PAPER: the raster
of the paper's own layer in the jump's window; START: frames dropped at places 0 to 3 of a pass, of 36 (three runs, three passes).

| variant | page | width | JUMP ms (3 takes) | PAPER raster ms | START dropped / frames | worst start ms | ALL dropped / frames |
|---|---|---|---|---|---|---|---|
| (a) today | /terms | 1440 | 49.8 59.6 65.6 | 118.2 122.4 122.6 | 2 / 36 | 33.4 | 2 / 972 |
| (a) today | /terms | 390 | 46.1 54.9 58.6 | 93.4 103.2 103.1 | 1 / 36 | 26.4 | 1 / 1395 |
| (a) today | /pricing | 1440 | 130.6 98.1 116 | 235.7 191.1 230 | 16 / 36 | 92.2 | 17 / 1332 |
| (a) today | /pricing | 390 | 66 66.2 66.1 | 109.2 107.9 130.2 | 6 / 36 | 33.4 | 8 / 1593 |
| (b) mask off | /terms | 1440 | 25.5 34.7 21.5 | no layer | 3 / 36 | 33.4 | 3 / 972 |
| (b) mask off | /terms | 390 | 16.7 29.4 16.8 | no layer | 0 / 36 | none over 25 | 0 / 1395 |
| (b) mask off | /pricing | 1440 | 32.2 32.6 31.5 | no layer | 6 / 36 | 33.4 | 10 / 1332 |
| (b) mask off | /pricing | 390 | 32.3 32.3 32.1 | no layer | 2 / 36 | 33.4 | 2 / 1593 |
| (c) no filter | /terms | 1440 | 31.9 34.3 38.1 | 38.3 60.3 39.8 | 3 / 36 | 50.0 | 3 / 972 |
| (c) no filter | /terms | 390 | 23.7 17.4 18.5 | 17.9 12.7 13.3 | 0 / 36 | none over 25 | 0 / 1395 |
| (c) no filter | /pricing | 1440 | 32.2 30.3 65.5 | 55.9 53.2 71.7 | 8 / 36 | 33.4 | 10 / 1332 |
| (c) no filter | /pricing | 390 | 31.8 32.4 32.2 | 22.4 20.6 28.8 | 0 / 36 | none over 25 | 0 / 1593 |

READING. (c) reads as (b): the filter alone is the cost. With only the filter out, the paper's layer still rasters (its gradient
masks: 38 to 72 ms at 1440, 13 to 29 at 390) but the jump's frame stands at the mask-off figure (one Pricing take of 65.5 against
30 to 32; /terms at 1440 31.9 to 38.1 against 21.5 to 34.7). The start of a pass follows: Pricing at 1440 16 of 36 today, 6 with
the mask off, 8 with the filter out. Today's figures here sit near the Pricing lane's (Pricing 1440 98 to 131 against its 82; /terms
50 to 66 against its 59 to 83): the same finding on this tree.
