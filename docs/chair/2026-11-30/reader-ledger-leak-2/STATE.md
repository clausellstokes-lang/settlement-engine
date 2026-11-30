seat: READER LEDGER-LEAK 2 (an independent reader of the thirteenth chair, session_01FbPLbfwr9Z4QGmaBvzwqyi)
branch: lane/reader-ledger-leak-2026-11-29 (push ONLY this; no pull request; notes at docs/chair/2026-11-30/reader-ledger-leak-2/NOTES.md)
judged: lane/ledger-leak-rebuild-2026-11-30 at f0bbb6b49 against master db832c89, each a DETACHED worktree (/home/user/cure, /home/user/master)
started Mon Nov 30 10:44 UTC 2026

## 15:30 UTC: IDLE BY THE CHAIR's ORDER OF 15:24 (the owner's word on usage, decision T-11): NO WORK UNTIL THE CHAIR SENDS THE TIP
- NO pre-running of probes, NO polling of the builder's branch, NO interim messages. When the tip comes: ONE judgement, ONE
  report (the whole word). A stopper already in hand is the only exception: I HOLD NONE.
- THE CHAIR's MESSAGES ARRIVE IN THE NOTIFICATION QUEUE: read it (ReadNotifications) first on waking, before every message,
  before every push and before the whole word.
- **BEFORE EVERY PUSH: `git ls-remote origin lane/reader-ledger-leak-2026-11-29` against `git rev-parse HEAD`; IF EQUAL, DO
  NOT PUSH** (an up-to-date lane push hands the hook no ref and the hook then runs the WHOLE suite inside itself). NO COMMIT
  WHILE A PUSH IS IN FLIGHT.
- JUDGED, each on its own tip, and sent: everything on f0bbb6b49; 6d, 6e, 6g (bff347e11); 6h (86ef32033); 6i, m1, m2
  (95ec470b3); 6k (cddc8419e). ALL HOLD. Detached worktrees `/home/user/cure` to `/home/user/cure5`, master `/home/user/master`,
  the chair's record `/home/user/chair` (all lost if the container is reclaimed: see "how to resume").
- MY FINDS AND THE CHAIR's RULINGS ON THEM: F6 (the tenth chair's GRANTS-1 hole; with the owner; no call recipe here);
  F7 and F7b (the freeze is a client mirror: tile, title, the live record, the IMPORT: the line's unit of three functions;
  the owner's note, items 23 and 24); F8 (the public chronicle: IN THIS CURE as unit 6n, LL-15, houses only; LL-18: an
  untimed line is dropped from a frozen page); LL-16 (m1 accepted, named; J2 and J4 get a hand-built case each); LL-17 (the
  import box gains "It copies the town as it is today, not the frozen copy."); "the veil does not read prose" (a sentence
  in the note, item 25).
- OWED BY THE BUILDER (REBUILD 7): 6n, 6f, 6s. THE CHAIR SENDS ONE TIP after its third whole check.

## the very next steps, in order (ONLY WHEN THE CHAIR's TIP ARRIVES)
1. Read the queue. `git fetch origin lane/ledger-leak-rebuild-2026-11-30`; a detached worktree of the tip the chair names
   (`../cure6`, `node_modules` linked) and a scratch copy of it outside the repository; `git diff cddc8419e..<tip>` read
   whole (6n's code, the two hand-built cases, 6f's note, 6s's registers).
2. THE BATTERY, one command: `READER_SCRATCH=<scratch> sh tools/final-battery.sh <the worktree> <the scratch copy> final`
   (a1 48 towns, c8 300 towns, b7, then by render: the chronicle's seven rows, the map member page with and without a
   chronicle, the party link, the 19 screen roads with the import box's words, the pages at rest on desktop and phone,
   the share screen's sentences; then my 17 mutants). WHAT 6n OWES: row A withheld, D back, E and E2 printed (a person or a
   power is never hidden whole), C's later line dropped, F's kept, G's untimed line dropped; the member page's line withheld;
   the import box ends "It copies the town as it is today, not the frozen copy."; J2 and J4 now killed.
3. My own mutants of 6n's arms, written after reading its code (the matcher on the line as `labelOf` prints it; the
   frozen cut by `appliedAt`, else `timestamp`; the member page's seam), against the builder's named tests.
4. 6f: `OWNER-REQUEST.md` read step by step against items 1 to 25 of the chair's `UNITS-REMAINING.md`; its count queries
   run by `q2-owner-queries.mjs`; the recipe to drop 6h executed on a scratch copy; the applied-head sentence.
5. 6s: the size registers' diff against the chair's third whole check (`verify:dist`).
6. The gates as named commands on a CLEAN scratch copy (the builder's ledger-leak test files; `tests/security` whole;
   `npm run typecheck:ratchet`; `npm run typecheck:domain:strict`; eslint on the touched files; the migration head).
7. THE WHOLE WORD: first line `READER LEDGER-LEAK 2 FINAL: THE CURE STANDS` or `STANDS IF <list>` or `DOES NOT STAND:
   <stoppers>`; at most 300 words and one table; the full record in NOTES.md, pushed by the rule above.

## how to resume from this branch alone
`npm ci` here; `git fetch origin lane/ledger-leak-rebuild-2026-11-30 && git worktree add --detach ../cure FETCH_HEAD`;
`git worktree add --detach ../master db832c89`; link `node_modules` into both; never push or commit from those two.
Every tool is `node docs/chair/2026-11-30/reader-ledger-leak-2/tools/<name>.mjs <out.json>` with `CURE`, `MASTER`, `TOWNS`.
