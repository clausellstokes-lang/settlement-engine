# SCRUB — STATE (second seat of the lane, sixteenth chair)

Branch `lane/scrub-2026-12-05`; taken over at f57f9be64b79 on 2026-12-05 23:28 UTC.
CONFIRMED = executed here; UNVERIFIED otherwise.

## Item 0 — candidate L taken off the tip (DONE)
- L (3e42d628, "WIP, not gated") met 58 of 60 against its 60-of-60 rule: NOT adopted.
- Its patch is saved beside this file: `L-3e42d628-soft-first-still.patch` (format-patch; the
  session trailer lines removed; CONFIRMED to `git apply --check` cleanly on 5b8e1eb3).
- Taken off by a `git revert` commit; `src/` and `tests/` on the tip are byte-identical to P
  (5b8e1eb3) — CONFIRMED (`git diff 5b8e1eb -- src tests` empty).

## Item 1 — the 25 Mbps blank after the first picture (BUILT, 52b5095b)
Measure first (P = 5b8e1eb3, cold, throttled from page load, 30 runs, every blank sample classified by
what the page held — CONFIRMED): 58 of 58 blank samples after the first picture, in 26 of 30 runs, had
the overlay's ink up, the realm video at opacity <= 0.5 (its 200 ms fade-in) and a loaded still (opacity 1)
hidden under the ink. Screenshots from the instant the ink rose: ink-flat (stdev < 3) in 8 of 8 runs,
rising as the video faded in. The hand-over's PLAUSIBLE cause is CONFIRMED.
Cure: the ink waits for `covered` (fade run, fallback released), not `framed`. Red first: the new test in
tests/components/progressJourneyOverlay.test.jsx reds on P; a never-ink mutant reds it too.

| line (30 cold runs, from page load) | P: picture at first sample / blank after first picture | cure |
|---|---|---|
| 25 Mbps, pressed at once | 26/30 / 26 | 25/30 / 0 |
| 25 Mbps, 8 s think | 28/30 / 21 | 29/30 / 0 |
Misses at the first sample: worst 58 ms (P) / 69 ms (cure), sampling before first paint (PLAUSIBLE).
Pixels on the cure at the instant the ink rose: never flat (stdev 5.2–20.3, 4 of 4 runs that rose; 4 kept
stills to the end).

Fast lines, P vs cure, INTERLEAVED (fps median / longest-stall median, p90 / blank after first picture):
| set | P | cure |
|---|---|---|
| warm 30 | 41.7 / 50, 77 / 30 of 30 | 41.7 / 50, 86 / 0 of 30 |
| cold 30 | 42.0 / 50, 60 / 30 of 30 | 42.0 / 51, 81 / 0 of 30 |
| warm 30 (replication) | 41.7 / 50, 77 / 30 of 30 | 41.8 / 50, 70 / 0 of 30 |
The ink flash was on the fast lines too (every run). Medians do not move. A steady ~30 Hz scrub cadence
(from the first second to the last) appeared in P 2+1+4 = 7 of 90 runs and the cure 8+4+6 = 18 of 90:
PLAUSIBLE that the cure raises its rate (no mechanism shown), NOT CONFIRMED; sent to the chair.

## Item 2 — the interleaved CPU rerun under the chair's rule (RUN; the tip FAILS on fps)
after = e106cc2d, tip = P + the item-1 cure (52b5095b); warm, interleaved, 60 runs per build per throttle,
2026-12-06 00:43–01:27 UTC (CONFIRMED). Spread = the larger between-halves spread of the stall median.
| throttle | after fps / stall med / p90 | tip fps / stall med / p90 | spread | rule |
|---|---|---|---|---|
| 4x | 40.1 / 91 / 300 | 37.2 / 98 / 325 | 67 ms | fps −2.9: FAIL; stall +7, p90 +25: pass |
| 6x | 35.1 / 385 / 772 | 32.5 / 388 / 803 | 49 ms | fps −2.6: FAIL; stall +3, p90 +32: pass |
fps per run is bimodal (a steady ~30 Hz or ~40 Hz cadence from the first second): runs under 35 fps were
17 → 20 (4x) and 29 → 34 (6x). At 4x the loss runs through the whole scrub (seconds 1–3: 32.6 vs 30.3
frames/s), not inside the 250 ms first-frame fade the item-1 cure touches. Cause UNKNOWN; not bisected.
The report to the chair was REFUSED by the platform (send_message: elevated_session_untrusted_device); the
text was given to the owner in this session. Open for the chair: does the tip stand; bisect P vs tip?

## Item 3 — at 10 and 25 Mbps, does the film itself show again, and when (MEASURED on the tip)
Tip build (P + cure), cold, throttled from page load (CONFIRMED, 2026-12-05 23:43 – 2026-12-06 01:46 UTC).
| line | realm first frame inside the reveal | film covers the stills | film moves |
|---|---|---|---|
| 25 Mbps at once (30) | 23/30, med 6282 ms | 22/30, from med 6568 ms (4369–7234) | 0/30 |
| 25 Mbps 8 s think (30) | 21/30, med 6600 ms | 18/30, from med 6826 ms (5934–7357) | 0/30 |
| 10 Mbps at once (30) | 0/30 | 0/30 | 0/30 |
| 10 Mbps 8 s think (30) | 0/30 | 0/30 | 0/30 |
FINDING (25 Mbps): where the film covers the stills it is its FIRST frame, frozen, for the reveal's last
~1.2–1.9 s: the chase has already seeked toward the end of a file that has not arrived (readyState 1,
seeking, held at frame 0; pixels steady across 600 ms in every shot run). Not cured: no rule for it.
10 Mbps: stills from the first sample in 28/30 (at once) and 29/30 (think), no blank after, film never.

Table lines on the tip, pressed at once (15 cold runs each): fast 3G picture at first sample 15/15 (worst
45 ms), film 0; 1.5 Mbps 0/15 at first sample, first picture med 3743 ms (worst 3816), no blank after,
film 0; phone (no throttle; coarse pointer, no film by law) 11/15 at first sample (worst 58 ms), film 0.
Item 5 is NOT triggered: the cure changes nothing a pressed-at-once slow line shows (ink never rises at
fast 3G or 1.5 Mbps; 1.5 Mbps first picture med 3743 ms vs P's stored 3708).

## Item 4 — gates whole on the final tip 131784c310cd, by name against base e0af05d0ae4e (CONFIRMED)
Each run whole, one at a time, through `sh scripts/gate-tail.sh` (2026-12-06 03:03–03:31 UTC).
| gate | final tip | base | by name |
|---|---|---|---|
| tests/components | 479/479 files, 3583/3583 tests, exit 0 | — | — |
| tests/lint | 11 red (10 tests + ledgerCitationIntegrity file), exit 1 | 11 red | IDENTICAL |
| VERIFY_DIST=1 tests/build (after `npm run build`) | 13 red, 616 passed, exit 1 | 13 red | IDENTICAL |
The journey's own build tests (aiMediaProvenance, loadingJourneyLazy, realmJourneyAsset, boundBook) are green.

FIRST PAINT HAD MOVED, AND IS CURED (131784c3). On the tip before it, P's static import of journeyManifest into
GenerateWizard made the manifest a shared chunk named in the entry's preload table: static closure 1,216,562 →
1,216,603 B (+41), Brotli 326,422 → 326,496. Cure: the Create page loads the manifest with import() inside the
same idle-warm effect. Red first: a new tests/build/loadingJourneyLazy.test.js case (no chunk named in the
entry's preload table carries a journey fingerprint) reds on that dist, green on base and after. The warm still
works through the import: 1.5 Mbps with the 8 s think, picture at the first sample 14/15 (worst 51 ms).
Production bytes, final tip vs base (raw / gzip):
| file | base | final tip |
|---|---|---|
| entry index.js | 486,859 / 155,396 | 486,859 / 155,391 |
| first paint (repo measure: closure / gzip / Brotli) | 1,216,562 / 388,885 / 326,422 | 1,216,562 / 388,880 / 326,484 |
| ProgressJourneyOverlay chunk | 3,690 / 1,774 | 4,584 / 2,075 |
| PipelineReveal chunk | 3,229 / 1,710 | 3,504 / 1,834 |
| JourneyFilm chunk | 2,520 / 1,254 | 2,902 / 1,367 |
The entry is byte-identical to base apart from 180 content-hash strings (CONFIRMED by normalizing them): first
paint moves 0 B raw; gzip −5 / Brotli +62 are hash entropy only. The first-paint budgets were already red on base
(same names). Nothing re-recorded.

## Item 5 — L once more: NOT TRIGGERED
The item-1 cure changes nothing a pressed-at-once slow line shows (ink never rises at fast 3G or 1.5 Mbps;
see item 3). L's patch stays saved; the rule stays 60 of 60.

## Item 6 — SCRUB BUILT 131784c3 (superseded: the code tip is now 8fabcf34, see the cover guarantee)
For the owner, what a visitor sees behind the "Forging…" card on the tip 8fabcf34, cold unless named (all measured here; fast and 25 Mbps rows re-measured on 8fabcf34):
| line | what a visitor sees |
|---|---|
| fast (localhost), warm or cold | stills at once (first picture med 38–41 ms); the film from second 0.5 (med 483 ms on 8fabcf34), moving, median 42 fps |
| 25 Mbps | stills at once (27 of 30 at the first sample, worst 78 ms); stills to the end, no blank; the film never shows (0 of 30 at once, 0 of 30 after 8 s on Create; 8fabcf34) |
| 10 Mbps | stills at once (28 of 30, worst 52 ms); stills only (film 0 of 30, with or without 8 s on Create) |
| fast 3G | stills at once (15 of 15); stills only |
| 1.5 Mbps, pressed at once | no picture until second 3.7 (med 3743 ms, worst 3816), then stills only |
| 1.5 Mbps, after 8 s on Create | stills at once (14 of 15, worst 51 ms); stills only |
| phone | stills at once (11 of 15, worst 58 ms); stills only (no film on touch, by law) |
Misses at the first 50 ms sample are all under 82 ms (PLAUSIBLE: sampled before first paint).
Open for the chair: item 2 (the tip fails the CPU rule on fps, −2.9 at 4x and −2.6 at 6x; stalls pass);
the 25 Mbps frozen first frame; the ~30 Hz tail (7 of 90 runs on P vs 18 of 90 on the cure). The asset stays the
owner's (20,715,193 B; any re-encode breaks its C2PA manifest).

## The chair's ruling "BISECT FIRST" (received 2026-12-06 03:35 UTC) — the bisect (CONFIRMED)
Interleaved, warm, CPU 4x, 60 runs a build, same harness. Mode = the first second's frame-callback interval:
~33 ms (every other display refresh, "~30 Hz") or ~17 ms ("~40 Hz").
| pair | fps med | ~30 Hz runs (halves) | fast-mode med (halves) | stall med / p90 | spread |
|---|---|---|---|---|---|
| after e106cc2d vs tip (item 2) | 40.1 vs 37.2 | 21 (8/13) vs 24 (12/12) | 42.2 (41.8/44.0) vs 39.9 (38.9/41.0) | 91/300 vs 98/325 | 67 |
| (a) P 5b8e1eb3 vs tip 131784c3 | 39.3 vs 39.0 | 11 (7/4) vs 13 (3/10) | 40.3 (40.5/40.0) vs 39.8 (39.4/40.9) | 56/217 vs 71/259 | 11 |
| (c) after vs P | 38.2 vs 38.7 | 20 (7/13) vs 19 (8/11) | 39.2 (39.4/39.0) vs 39.5 (39.7/39.5) | 85/269 vs 64/266 | 29 |
- The cure is NEUTRAL on fps (−0.3; mix 11 vs 13, inside one build's halves, which differ by up to 7).
- P is NEUTRAL against after (+0.5). Neither half of the bisect reproduces item 2's −2.9: the same "after" build's
  fast-mode median was 42.2 in one session and 39.2 in another, so a ~3 fps swing arises between sessions even when
  interleaved. 17 vs 20 (by fps) or 21 vs 24 (by interval) of 60 is inside what two halves of one build differ by.
- What the cure DOES cost (CONFIRMED): the hand-over, not the scrub. The longest stall falls in the first 400 ms after
  the film appears; worst gap there med 53 ms (P) vs 71 ms (tip); after 400 ms both 50 ms. Under the rule's letter
  against P's narrow spread (11 ms) the stall median (+15) and p90 (+42) fail; against after (item 2) they pass.
- (d) What clocks a frame: the scrub loop runs on requestAnimationFrame (the display refresh) and only sets
  playbackRate / play / an occasional seek; the video's own media clock advances the frames and the compositor
  presents one per refresh or one per two (the frame callback measures that). A run's mode is fixed in its first
  second; neither the first-frame time (loadeddata 280–355 ms in both modes), the playback rate (4.2–4.6 in both)
  nor seeks (0) separate the modes; slow-mode runs show their first frame ~100 ms later (668–731 vs 585–648 ms).
  PLAUSIBLE: the browser's video renderer picks a two-refresh cadence when the first frames arrive late under CPU load.

## The cover guarantee (8fabcf34) — built red-first, re-measured (CONFIRMED)
One condition at the cover step: a frame covers the stills only when the video is not seeking and its time is
within one chase SNAP (the chase's existing 1.5 s line) of the place reached; a landed seek can now cover. The new
test reds on 131784c3; mutants without the seeking check and without the seeked trigger each red.
| line (30 cold runs) | before (131784c3): film covers the stills | after (8fabcf34) |
|---|---|---|
| 25 Mbps at once | 22/30, its first frame frozen from ~6.6 s | 0/30, stills to the end, no blank |
| 25 Mbps 8 s think | 18/30, likewise | 0/30, stills to the end, no blank |
| 10 Mbps at once | 0/30 | 0/30 |
| fast, cold | 30/30 from 501 ms, moving, 42.0 fps, stall 51/81 | 30/30 from 483 ms, moving, 42.0 fps, stall 50/67 |
Gates on 8fabcf34, whole, one at a time (2026-12-06 04:41–05:12 UTC): tests/components 3584/3584 exit 0;
tests/lint 11 red, IDENTICAL by name to base; VERIFY_DIST=1 tests/build 13 red, IDENTICAL by name to base.
First paint: static closure 1,216,562 B = base (0 B raw); gzip 388,887 (base 388,885), Brotli 326,336 (base
326,422): hash strings only. Chunks: ProgressJourneyOverlay 4,823 / 2,163 gz (base 3,690 / 1,774), PipelineReveal
3,504 / 1,836, JourneyFilm 2,902 / 1,367. Entry index.js 486,859 B raw = base.

## The chair's ruling "THE HAND-OVER STANDS" (2026-12-06 05:27 UTC)
SCRUB BUILT 8fabcf34 accepted. The bisect accepted (item 2's −2.9 was between sessions; fps is now judged by the
slow-mode count and the fast-mode median against two halves of one build, over two sessions). The hand-over stall
(+15 ms median, +42 ms p90 against P at 4x, first 400 ms only; passes against after) STANDS as a named exception.
The cover guarantee accepted. The lane stays off the fourth join; the film and its 20,715,193 B asset stay the owner's.

## Next
Nothing asked of this seat. A reader reads this lane before it joins anything.
