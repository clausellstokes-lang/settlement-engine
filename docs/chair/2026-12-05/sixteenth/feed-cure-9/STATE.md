# FEED-CURE 9 — STATE

## Seat taken

- HEAD on taking the seat: the container's clone stood at `9da72605bf` (FEED-CURE 7's pause); fetched and fast-forwarded to
  `776ad717c963ab9b1abead2b68fbd481757fbc83`, FEED-CURE 8's stop, exactly the base the prompt names. Every unit below is on it.
- Seat: FEED-CURE 9, builder of the seventeenth chair (session_019yED1SKqbHW8cJMgVvEVp3), successor of FEED-CURE 8; the start
  file is `docs/chair/2026-12-08/seventeenth/prompts/START-FEED-CURE-8.txt` on the record, read as this seat's own.
- Branch: `lane/feed-cure-2026-12-06` (the only branch this seat pushes; no pull request).
- Hour: 2026-12-08 17:43 UTC. Set up: `npm ci` (green).
- Order (the chair's): part 1 (b) factLayers, (c) presumedThings; arm (v) of the presence test; plants #194-#210 as sweep
  entries; the pre-check on a merge with the join's tip.

CONFIRMED = executed in this seat. Tools are committed under `tools/` beside this file, each with the command that runs it.

## PART 1 (b), factLayers: BUILT (CONFIRMED; 2026-12-08 18:05 UTC)
| step | proof |
|---|---|
| the door, its own commit (3b07863fc) | `scripts/fact-layers-door.mjs --move <from> <to>`: the readers arm only; writes only when every rise is a reader line at <to>, every fall a reader line at <from>, the two equal as multisets of (family, line), no other arm or file rising or falling; each moved row keeps its reason (the fallen row object itself is written); the readers' total checked equal before writing; otherwise exit 1, nothing written. Its header says it raises nothing. The plain read's output byte for byte the same as before the change; eslint clean. The door has no test file of its own, so no harness (the ruling) |
| refusal 1, by execution (scratch worktree at 3b07863fc) | one extra line at <to> (`hasMutsweepBank: hasAny(names, ['bank']),` beside `hasNavy`): 20 rises, 19 falls; `MOVE REFUSED: a line rises at ... institutionFlags.js that did not fall at ... priorityHelpers.js: bank: ...`; exit 1; register sha256 37d34e1164ac9686 before and after |
| refusal 2 | one family changed (the banked `hasNavy` row at <from> put under `granary`, not `docks`): 19 rises, 19 falls; refused twice over (a docks line rises that did not fall; a granary line falls that does not rise); exit 1; the planted register's sha256 4dfee9bf8bda52e2 before and after |
| refusal 3 | a line left standing at <from> (`hasNavy: hasAny(names, ['navy','major port']),` read again in priorityHelpers.js): 19 rises, 18 falls; refused (the docks line rises that did not fall); exit 1; sha256 37d34e1164ac9686 before and after. The scratch restored after each case (`git status` clean but its node_modules link) |
| the move, its own commit (4f8d28525) | `node scripts/fact-layers-door.mjs --move src/generators/priorityHelpers.js src/domain/facts/institutionFlags.js`: 19 rows moved; 2 rows stay at priorityHelpers (still read there, `magic`). Totals before and after: leaves 8, pools 12, readers 463 (files 106 -> 107). Checked by script: the (family, line, reason) rows at the two paths are the same 21 before and after; no other file's rows and no other key of the register changed. The plain read after: 0 rises, 0 falls, exit 0 |
| the walker | `tests/lint/factLayers.walker.test.js`: red at 3b07863fc, 1 of 17 (READERS, by name); green at 4f8d28525, 17 of 17 |
