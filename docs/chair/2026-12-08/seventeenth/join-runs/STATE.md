# JOIN-RUNS 1 — STATE

**LATEST: started 18:55Z; part 2 next.**

`git rev-parse HEAD` at the start: **42626583b7535db1098c9b16f2c7da27aa54f4ef** (`lane/doors-debts-2026-12-08`, the join's tip with
the doors' debts on it; DOORS 18 BUILT b4238f51c5). This branch, `lane/join-runs-2026-12-08`, is cut there; it carries only this file.
The base of the doors: c0a157a5ce.

THE UNIT (the chair's prompt, seventeenth chair): parts 2 and 3 of the one set of runs and first paint with the Account page's load,
base beside tip, as JOINER 9's CLOSE (`docs/chair/2026-12-05/sixteenth/fourth-join/STATE.md` on `lane/fourth-join-2026-12-06` at
8558d1ead5) names them. Nothing merged, cured or re-recorded; no edge bundle rebuilt.

THE TOOLS: JOINER 9's `tools/one-set-of-runs.sh` and `tools/first-paint.mjs` from that commit, copied unchanged into this container's
scratch folder (outside the tree), read before run. The runs tool sends every run through `sh scripts/gate-tail.sh` to its own log
(and a vitest json), one at a time. Setup: `npm ci` (exit 0) on Node v22.23.5; the tree clean after it.

**PART 2, how it ran.** A first start at 18:59:56Z (`RUNS_DIR=<scratch> sh one-set-of-runs.sh 2` as a harness background command) was
STOPPED by this seat at 19:30Z, nothing read: tests/generators had done 83 of its 474 files in 30 minutes (4 cores, load ~5), so the
part would pass the harness's two-hour kill mid-run. Restarted at 19:30:31Z, the same command unchanged, detached from the harness
(`setsid nohup`), so no limit stops it; watched by a monitor on its progress log.
