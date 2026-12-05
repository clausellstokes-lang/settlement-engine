# SCRUB — STATE (second seat of the lane, sixteenth chair)

Branch `lane/scrub-2026-12-05`; taken over at f57f9be64b79 on 2026-12-05 23:28 UTC.
CONFIRMED = executed here; UNVERIFIED otherwise.

## Item 0 — candidate L taken off the tip (DONE)
- L (3e42d628, "WIP, not gated") met 58 of 60 against its 60-of-60 rule: NOT adopted.
- Its patch is saved beside this file: `L-3e42d628-soft-first-still.patch` (format-patch; the
  session trailer lines removed; CONFIRMED to `git apply --check` cleanly on 5b8e1eb3).
- Taken off by a `git revert` commit; `src/` and `tests/` on the tip are byte-identical to P
  (5b8e1eb3) — CONFIRMED (`git diff 5b8e1eb -- src tests` empty).

## Next
Item 1: one instrumented run set at 25 Mbps that confirms or refutes the PLAUSIBLE cause of the
blank sample after the first picture.
