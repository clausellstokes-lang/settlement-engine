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

## Item 6 — SCRUB BUILT 131784c3 (the code tip; this file rides on top of it)
For the owner, what a visitor sees behind the "Forging…" card on the tip, cold unless named (all measured here):
| line | what a visitor sees |
|---|---|
| fast (localhost), warm or cold | stills at once (first picture med 38–41 ms); the film from second 0.5 (med 484 / 501 ms), moving, median 42 fps |
| 25 Mbps | stills at once (25 of 30 at the first sample, worst 69 ms); in 22 of 30 the film's FIRST FRAME, frozen, from second 6.6 (med); it never moves |
| 10 Mbps | stills at once (28 of 30, worst 52 ms); stills only (film 0 of 30, with or without 8 s on Create) |
| fast 3G | stills at once (15 of 15); stills only |
| 1.5 Mbps, pressed at once | no picture until second 3.7 (med 3743 ms, worst 3816), then stills only |
| 1.5 Mbps, after 8 s on Create | stills at once (14 of 15, worst 51 ms); stills only |
| phone | stills at once (11 of 15, worst 58 ms); stills only (no film on touch, by law) |
Misses at the first 50 ms sample are all under 82 ms (PLAUSIBLE: sampled before first paint).
Open for the chair: item 2 (the tip fails the CPU rule on fps, −2.9 at 4x and −2.6 at 6x; stalls pass);
the 25 Mbps frozen first frame; the ~30 Hz tail (7 of 90 runs on P vs 18 of 90 on the cure). The asset stays the
owner's (20,715,193 B; any re-encode breaks its C2PA manifest).

## Next
Item 6: the report (SCRUB BUILT), below; the chair's rulings on item 2 (the tip fails the CPU rule on fps).
