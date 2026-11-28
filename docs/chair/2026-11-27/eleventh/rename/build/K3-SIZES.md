# K3 SIZES: the real build before and after K3 (the chair's ruling K3-2, build judgement (3): "PLAUSIBLE is not a size")

RENAME-BUILD, 2026-11-28, about 23:50 UTC. Every figure comes from a FRESH dist (`rm -rf dist; npm run build`) measured by `tools/sizes.mjs` (first paint = entry + modulepreloads), CONFIRMED. The engine-core and worker rows are each file's own bytes: raw / gzip -9 / Brotli. The JSONs are in `results/K3-sizes-*.json`.

## K3 alone: dd57dfc54 (K4's cure) -> 952b66bd9 (K3-2's cure)

| chunk | dd57dfc54 | 952b66bd9 | K3's growth |
|---|---|---|---|
| first paint (entry + 8 modulepreloads, the pre-join line) | 1,201,350 / 383,377 / 321,784 | 1,202,666 / 383,912 / 322,310 | **+1,316 / +535 / +526** |
| `engine-core` (a first-paint modulepreload: THE CHUNK THE LEAF `facts/powerKind.js` LANDS IN) | 323,411 / 103,706 / 87,304 | 324,713 / 104,208 / 87,734 | **+1,302 / +502 / +430** |
| the generation worker | 2,744,088 / 847,914 / 648,617 (`generation.worker-9WZMNtSE.js`) | 2,745,281 / 848,255 / 649,025 (`-Dm2Sg5n8`) | **+1,193 / +341 / +408** |
| the engine chunk | 937,247 / 307,235 / 249,707 | 937,248 / 307,231 / 249,706 | +1 / -4 / -1 |
| the PDF render worker | 3,150,678 / 1,020,183 / 830,499 | 3,151,278 / 1,020,376 / 830,194 | +600 / +193 / -305 |
| the advance worker | 3,055,052 / 987,535 / 768,219 | 3,055,750 / 987,614 / 768,796 | +698 / +79 / +577 |

**What K3 does to the chunks:**
- The leaf is EAGER: it lands in `engine-core` (first paint). The readers the leaf serves (rulerKind, rulingBody, factionArchetypes, guardLineUnderTheLaw, stressPowerFaces) are themselves eager or reached by eager code.
- The generation worker is no longer byte-identical: the classifiers it bundles now read the leaf. The births it makes move 0 (`K3-PROOF.md`: 0 of 300 + 300 by sha1).
- No lazy table goes eager. The first paint gains the leaf and the readers' lines only.

## 124b against the join (all of 124b's code: K4 and K3): the join's final tip 37cb31dfb -> 124b a97e256a7

| chunk | the join (`JOIN-sizes-final.json`) | 124b | growth |
|---|---|---|---|
| first paint (entry + 7 modulepreloads) | 1,199,290 / 382,633 / 321,364 | 1,201,601 / 383,514 / 321,970 | **+2,311 / +881 / +606** |
| the generation worker | 2,744,088 / 847,914 / 648,617 | 2,745,281 / 848,255 / 649,025 | +1,193 / +341 / +408 |
| the engine chunk | 937,182 / 307,197 / 249,522 | 937,183 / 307,188 / 249,577 | +1 / -9 / +55 |
| the PDF render worker | 3,150,676 / 1,019,971 / 830,082 | 3,151,276 / 1,020,172 / 830,252 | +600 / +201 / +170 |
| the advance worker | 3,007,219 / 972,512 / 757,415 | 3,007,969 / 972,554 / 757,524 | +750 / +42 / +109 |

For the owner's size signing. K3-3 and K3-4 will re-state the 124b row at "TIP? 124b".
