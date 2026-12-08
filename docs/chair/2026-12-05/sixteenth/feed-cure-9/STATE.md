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

## PART 1 (c), presumedThings: BUILT, A MOVE NOT A RISE (CONFIRMED; 2026-12-08 18:45 UTC)
| step | proof |
|---|---|
| the door, its own commit (c529b8144) | `scripts/presumed-things-door.mjs --move <from> <to> --base <rev> [--twin <thing>]...`: each stale row at <from> is written at <to> in its OWN register, thing, reason, label and hash unchanged, and leaves <from>; it writes only when every fresh hit is at <to>, every stale row of either register at <from>, the fresh keys at <to> equal the moved rows' keys (thing, hash), no strip fresh or stale; and when every literal it carries stands in the two files now exactly as often as at <rev> (folded text, as `--bank` folds it: a rise by occurrence is refused). A row at <from> that still covers a literal there stays; its twin is banked at <to> ONLY for a thing named by `--twin`. Otherwise exit 1, nothing written. Its header says it raises nothing. `--check`'s output byte for byte the same as before the change; eslint clean. No door test file, so no harness. (Cosmetic: git's own `fatal: path ... not in 'c3a911fe3^'` goes to stderr when <to> is absent at <rev>, counted as empty, the same pattern `--bank` uses.) |
| refusal 1, by execution (scratch worktree at c529b8144; both registers' sha256 taken together) | one extra line at <to> with a new literal (`hasMutsweepWatch: hasAny(names, ['professional city watch house']),`): fresh 10; refused (`a line rises at ... institutionFlags.js that no row at ... priorityHelpers.js banks: watch 6a37c9827a31946b`, and a rise by occurrence of "professional city watch", 3 against 2); exit 1; ce8e89dfe5c37507 before and after |
| refusal 1b (the occurrence guard) | one extra line at <to> carrying a MOVED literal again (`['professional city watch']`): the keys alone match (fresh 9), refused only by the guard (`a rise by occurrence: "professional city watch" stands 3 time(s) in the two files, 2 at c3a911fe3^`); exit 1; ce8e89dfe5c37507 before and after |
| refusal 2 | one thing changed (the first register's `watch` row at <from> banked under `garrison`, the edit scoped to that file's block): refused twice over (`a first-register row falls at ... that does not rise at ...: garrison 4fcdf8d8e07451d2`; `a line rises at ... that no row at ... banks: watch 4fcdf8d8e07451d2`); exit 1; e0a8a59a8c5cc17c before and after |
| refusal 3 | a line left standing at <from> (`export const mutsweepStanding = ['professional city watch'];` in priorityHelpers.js): first-register stale 2; refused (`a line rises at ... whose first-register row still stands at ... (a twin no --twin names): watch 4fcdf8d8e07451d2`); exit 1; ce8e89dfe5c37507 before and after. The scratch restored after each case. (A first try at refusal 2 missed its plant, the row's text standing five times in the register, and so ran the real move unplanted in the scratch: exit 0, the same counts as the move below; restored. It is a positive control, not a refusal.) |
| the move, its own commit (1fffef534) | `node scripts/presumed-things-door.mjs --move src/generators/priorityHelpers.js src/domain/facts/institutionFlags.js --base 'c3a911fe3^' --twin 'house: academy'`. FIRST register: 3 rows moved by `--move` (guildhall, mercenary, watch, `after-release`), rows 743 -> 743. WIDENED register: 5 rows moved by `--move` (`family`: adventurers' charter, adventurers' guild, wizard's tower, thieves' guild twice); the ninth row, the twin of `house: academy` (8f8aa8b21d5ed32c, `family`), written by the same command's `--twin 'house: academy'`; the old row stays at priorityHelpers (it covers the priority table's literal, line 80); rows 4625 -> 4626. At the two paths: 11 rows -> 12 (old path 3 first + 8 widened -> 0 + 3; new path 0 -> 3 + 6). Checked by script: no other file's rows and no other key of either register changed; the widened register byte for byte as its door writes it (`JSON.stringify(register, null, 1)` and one newline); the first register re-written by its own `writeMain` (only its arm-1 block's lines for the two paths changed). `--check` after: fresh 0, stale 0, first-register stale 0, banked 4629 |
| the walker | `tests/lint/presumedThings.walker.test.js`: red at c529b8144, 2 of 43 by name ("every source literal that names a thing declares it, or has its row"; "no stale row"); green at 1fffef534, 43 of 43 |

THE PROOF, `tools/ptMoveProof.mjs` (`node docs/chair/2026-12-05/sixteenth/feed-cure-9/tools/ptMoveProof.mjs <worktree at c3a911fe3^> .`;
one instrument, this tree's arm-1 scanner, reads both trees). The scanner keeps one hit per (file, thing, literal), so a
literal standing twice in one file is one hit there; an OCCURRENCE here is one literal node of the source. Exit 0, "A MOVE":

| thing | hash | literal | hits before (old, new) | hits after (old, new) | occurrences before | after |
|---|---|---|---|---|---|---|
| guildhall | d84d99937b7ed61c | "adventurers' guild hall" | 1, 0 | 0, 1 | 1 | 1 |
| house: academy | 8f8aa8b21d5ed32c | "academy of magic" | 1, 0 | 1, 1 | 2 | 2 |
| house: adventurers' charter | 08c163d1492bbd2d | "adventurers' charter hall" | 1, 0 | 0, 1 | 1 | 1 |
| house: adventurers' guild | d84d99937b7ed61c | "adventurers' guild hall" | 1, 0 | 0, 1 | 1 | 1 |
| house: grove council | 3aa0ee6c9ef99e5a | "elder grove council" | 1, 0 | 1, 0 | 1 | 1 |
| house: hedge wizard | 8c24d883405ad471 | "traveling hedge wizard" | 1, 0 | 1, 0 | 1 | 1 |
| house: thieves' guild | 2bb8bfaeb9b5acaa | "thieves' guild chapter" | 1, 0 | 0, 1 | 1 | 1 |
| house: thieves' guild | d974d2c2e43179dc | "thieves' guild (powerful)" | 1, 0 | 0, 1 | 1 | 1 |
| house: wizard's tower | 35e59ff9c054107a | "multiple wizard towers" | 1, 0 | 0, 1 | 1 | 1 |
| mercenary | 2e032338502e118a | "free company hall" | 1, 0 | 0, 1 | 1 | 1 |
| watch | 4fcdf8d8e07451d2 | "professional city watch" | 1, 0 | 0, 1 | 1 | 1 |

(1) every hit at the new path has the same whole literal under the same thing at the old path before: holds. (2) per thing
the occurrences across the two files are equal before and after: holds for every thing (academy 2 -> 2). The one count that
rises is academy's HITS, 1 -> 2, which is the ruled row 11 -> 12 (the owner told, his to veto). No rise by occurrence.

## ARM (v) OF `tests/security/presenceFlagsShownHouses.test.js`: BUILT (a0dd8fba2; CONFIRMED; 2026-12-08 19:15 UTC)
| step | proof |
|---|---|
| the fault (T-15 point 4) | (v) looped over `hidesAHouse()` alone and asserted no count. MEASURED FIRST (plant worktree at cf57e3741): the plant that writes the players' roster back onto the owner's record (`playersRecordAtRest.js`: `if (settlement) settlement.institutions = page.institutions;`) empties that set; the presence test then reads 2 red of 7, (ii) births and (vi); (v) GREEN |
| the cure | (v) reads EVERY birth of the corpus (`TOWNS`, 25) and asserts `read === CORPUS.length`; the header's (v) line says so. Title unchanged, so #193's entry still names it. eslint clean |
| on every birth | 7 of 7 green: on all 25 births the deep-frozen owner's record does not move and the players' record is the same. NO FIND |
| the plant against the cured arm (plant worktree, restored by sha256 1cc66ee0f8adee80) | 3 red of 7: (ii) births, (vi), and (v) BY NAME with 25 of 25 births (`TypeError: Cannot assign to read only property 'institutions'`) |
| in the sweep | entry #211, `check_caught "feed-cure-9/the record at rest writes the players' roster back onto the owner's record"`, expected title (v); its target already in `MUTATED_FILES`; manifest row `meta:feed-cure-9-roster-back` added after #193's (the diff of the sweep and the manifest: added lines only). Run once by `tools/sweepOne.mjs` (FEED-CURE 8's), with #193 beside it on the new (v): 2 CAUGHT, exit 0, tree clean |
| the manifest test | 9 of 10: the totality arm red on the same two files as at FEED-CURE 8's tip (`figurelessRosterReadsEmpty`, `incomeMixFollowsPrintedShares`, the figures lane's, their rows on the join); every other arm green |

Note on the pushes: `git push origin lane/feed-cure-2026-12-06` for unit (c) printed `51246173a..cf57e3741`, but the remote
read a0dd8fba2 right after (this unit's commit, made while that push's hook ran). Every commit on the remote is this seat's.
