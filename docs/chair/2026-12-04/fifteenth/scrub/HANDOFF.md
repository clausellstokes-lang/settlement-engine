# SCRUB handoff — the generation journey's video (owner, 2026-12-05: "sometimes doesn't show and it isn't as smooth")
Saved 2026-12-05 ~21:15 UTC on the owner's order. Branch `lane/scrub-2026-12-05`, base `e0af05d0ae4e` (merge-base with `origin/lane/close-2026-12-02`). Harness: `harness/*.txt` (rename to .js/.sh; Playwright Chromium + `vite build --mode e2e` + `vite preview --port 4173`).

**Cause (measured, CONFIRMED).** Doesn't show: `ProgressJourneyOverlay` replaced the stills with opaque ink as soon as the HEAD probe passed, until a frame of a 20.7 MB file (1080p, 2 keyframes / 361 frames, moov at end) decoded; the file is requested only when the reveal (~7.5 s) mounts. Below ~25 Mbps cold: ink for the whole reveal (fast 3G 30/30, 1.5 Mbps 30/30, 10 Mbps 8/8). Not smooth: the reveal's 21-step staircase progress made the chase hard-seek ~7×/generation, a quarter stacked on a running seek → ~8 fps, stalls 0.6–1.3 s.

**Commits.** `e6bad0d0` A: fallback (stills) stays under the overlay until the video's first decoded frame (`loadeddata`). `e106cc2d` B: continuous eased progress (`journeyProgress.js :: easedStepProgress`, ≤1 step ahead) + no seek stacked on a running seek. `3f4da28c` A′: realm video requested only after the floor's first still; still hand-over (previous still kept until the next loads). `3a442e45` A″: one still in flight, never cancelled, newest next (last GATED tip is P). `5b8e1eb3` P: Create warms still-0 once, after load + idle, fetchPriority low, not under saveData. `3e42d628` **WIP, not gated** L: 977 B soft copy of still-0 (data URI with XMP trainedAlgorithmicMedia) painted blurred until the sharp still decodes.

**Gates.** On e106cc2d: tests/components 479/479; tests/lint 11 red + tests/build 13 red (VERIFY_DIST=1), IDENTICAL by name on base e0af05d0 (pre-existing). aiMediaProvenance, loadingJourneyLazy, realmJourneyAsset, boundBook green. NOT re-run on 3f4da28c..3e42d628 (only the journey test files, green). Bytes on e106cc2d (prod): ProgressJourneyOverlay chunk 3690→4565 B, PipelineReveal 3229→3336, entry unchanged; not re-taken for A′/A″/P/L.

**Fast lines (30 runs each, localhost):** fps / longest-stall median / seeks (stacked)
| cond | before (e0af05d0) | after B (e106cc2d) | A′ (3f4da28c) |
|---|---|---|---|
| warm | 8.0 / 666 ms / 210 (50) | 42.4 / 50 / 0 (0) | 42.4 / 50 / 0 |
| cold | 8.2 / 634 / 210 (46) | 42.1 / 50 / 0 | 42.0 / 51 / 0 |
| CPU 4x | 7.9 / 1280 / 210 (63) | 39.7 / 62 / 20 (0) | 38.8 / 109 / 6 (0) |
| CPU 6x | 7.4 / 1277 / 208 (73) | 39.2 / 181 / 59 (0) | 35.9 / 76 / 28 (0) |
Between-halves spread of the stall median under CPU throttle: ±100–250 ms (62/58, 67/122, 103/332, 66/263).

**Slow lines on P (5b8e1eb3), cold, throttled FROM PAGE LOAD, 30 runs; "picture at the reveal's first frame (first 50 ms sample)" / first picture median, worst / film shown:**
fast 3G at once 29/30, 23 ms, 52 · think 8 s 27/30, 32, 52 · 1.5 Mbps at once 0/30, 3708 ms, 3811 · think 8 s 30/30, 31, 47 · 10 Mbps at once 29/30, 36, 76 · think 25/30, 36, 53 · 25 Mbps at once 24/30, 35, 60 · think 29/30, 32, 52 · phone at once 28/30, 36, 54 · think 14/14 (stopped). Film itself showed 0 in every slow cell. Misses at the first sample are all ≤76 ms (PLAUSIBLE: sampling before first paint).
L (3e42d628, :4175 build), at once: 1.5 Mbps 30/30 (soft at first frame 30/30; sharp at 3654 ms median, 3802 worst; no blank after); fast 3G 28/30 (sharp, soft never mounted; worst 53 ms).

**Adopt rules set by the chair.** CPU rerun (owed, NOT run): interleaved after vs tip, 4x and 6x, 60 runs each; tip stands if median fps within 2 fps, median stall within the between-halves spread, p90 stall not worse by more than that spread. L stands only if a picture is at the first frame in 60/60 pressed-at-once runs (fast 3G + 1.5 Mbps) and nothing else moves beyond the spread — measured 58/60, so L stays WIP until re-ruled.

**Asset facts (untouched).** public/videos/realm-journey.mp4: 20,715,193 B, H.264 High 1920×1080, 24 fps, 15.04 s, 11 Mbps, B-frames, keyframes at 0 and 228, moov at end, carries a VALID C2PA manifest pinned by tests/build/aiMediaProvenance.test.js :: SURVIVED_UNTOUCHED. Candidate 720p GOP 12 no-B faststart = 4.7 MB (SSIM 0.987); faststart alone gains nothing; any re-encode breaks C2PA — owner's call.

**Open, in order.** 1) 25 Mbps: a blank sample after the first picture in 24/30 (at once) and 15/30 (think) — PLAUSIBLE cause: the overlay paints ink the instant the video frames while the video fades in over 200 ms (A: ink should wait for the fade). 2) The interleaved CPU rerun under the rule above. 3) Gates whole on the tip (components, lint, build by name vs base) + prod bytes incl. first paint 0 B. 4) Rule on L (58/60). 5) Owner: the asset. 6) Measures not yet done on the tip: 10/25 Mbps video showing again (A′ holds the video behind the still; 25 Mbps video 0/30).

**Resume.** `npm ci && NODE_OPTIONS=--max-old-space-size=4096 npx vite build --mode e2e && npx vite preview --mode e2e --port 4173 &` then e.g. `node run.js S-fast3g-at0 30 net=fast3g cold=1 throttleload=1` (options: cpu=, net=fast3g|1.5mbps|10mbps|25mbps, cold=1, phone=1, think=ms, rm=1, base=URL) and `node analyze.js res-*.jsonl`. Interleave: build e106cc2d into a worktree, preview on :4174, `node interleave.js R-cpu4 60 cpu=4 bases=after@http://localhost:4174,tip@http://localhost:4173`.
