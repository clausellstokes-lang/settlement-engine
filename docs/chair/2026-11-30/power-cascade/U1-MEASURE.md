# U1, THE DOUBLING — THE MEASURE (sent to the chair before the build)

Probe: `tools/zz_124e_u1.test.js.txt`, through the real store's `renameFaction` (only `lib/saves.js` stubbed), a fresh
`hydrateFromSave` of the born record per rename. Every power of every birth; shapes "Old P", "P II", "The P" (P with no
article), "P of T", each with its rename back; and a neutral control "Zyx Quorum" (the oracle: the neutral rename with its
printed forms swapped for the new name's; run where P's said form is P itself).

## The line (08bbea4e7), C, all 900 births, 3,470 powers (CONFIRMED, executed 14:27 to 14:46 UTC)

| | renames | written twice (renames / leaves) | towns | rename back not byte for byte |
|---|---|---|---|---|
| "Old P" | 3,470 | 2,745 | | 2,745 |
| "P II" | 3,470 | 2,407 | | 98 |
| "P of T" | 3,470 | 2,407 | | 98 |
| "The P" | 2,992 | 2,395 | | 97 |
| all four | 13,402 | 9,954 / 100,507 | 742 of 900 | 3,038 |
| neutral control | 3,470 | 0 | 0 | 0 |

- The oracle agrees: 9,950 renames wrong (100,503 leaves); every wrong rename is a doubled one, and the 4 doubled renames
  the oracle could not judge are a bracket name ("Crown Creditors (Noble Coalition) II" wrote "… (Noble Coalition) II
  (Noble Coalition) II II": the said form, "Crown Creditors", found inside the whole name just written).
- The 293 "back" failures outside "Old P": 291 are one shape, "Military/Guard" back from any containing name leaving the
  tension's party roster "The Guard/Guard"; 2 are the bracket name above.
- V, all 900 births, 3,208 powers (CONFIRMED, ended 15:05 UTC): 12,356 containing renames, 8,959 written twice (100,044
  leaves, 737 towns), 2,819 not back; by shape (renames / twice / not back): Old P 3,208 / 2,495 / 2,495; P II 3,208 / 2,159
  / 112; P of T 3,208 / 2,159 / 112; The P 2,732 / 2,146 / 100. Neutral 3,208, 0 not back. Oracle wrong 8,953.
- Rows: `results/u1-line-08bbea4e7.jsonl.gz`.

## THE CAUSE (CONFIRMED by the cure's red and green): `factionRename.js :: substituteName` runs the article inside a sentence,
the article at its head, the whole name and the said form IN SEQUENCE over one text; each later pass finds the old name in
what an earlier one wrote. Where the bodies are equal ("The P") the article passes were skipped and the whole-name pass
wrote "the The P".

## MASTER (db832c892, production's code), C every 5th birth (180 towns), read-only worktree (CONFIRMED, executed)

`factionRename.js` there has no `substituteName` and no article pass: one `substituteWholeWord` per text.
- 2,743 containing renames: 0 written twice BY THE PASSES; the rename back byte for byte 2,743 of 2,743; neutral 711, 0.
- BUT the same visible fault in its one-pass form: where a master sentence already says "the P" (the debt goal "Renegotiate
  the debt terms before the Guild Council sends …"), renaming P to "The P" writes "before the The Guild Council": 3 of 610
  such renames, 20 leaves, 3 towns (C dp-town-60, dp-metropolis-0, dp-metropolis-75).
- And 2 "P of T" renames print "Elder Council of Karakqala of Karakqala" where the born sentence already held "Elder Council of
  Karakqala" (a faithful substitution, the oracle agrees; counted apart).
Rows: `results/u1-master-db832c892-C-step5.jsonl.gz`.

## THE CURE AS PLANNED (built in a scratch tree; red and green shown there; NOT on the branch until the chair's word)
- `substituteName` becomes ONE regular expression over the text as it stood: the forms in the order the passes ran, so
  nothing written is read again. No placeholder (nothing masked), so there is no second spelling of the K2-9 shield: the
  town's and person's placeholder stays in `townRename.js`; what is shared is `lib/wholeWord.js`'s word boundary.
- Two rules come with it, each needed by a cured shape's rename back, each shown by a red case:
  (i) where old and new share their body ("The P"), the article forms are written as they stand ("the Elder Council" stays),
  and a text that IS the old name (a party-roster label) takes the new name whole;
  (ii) at one place the longer of the whole name and the head's article wins ("The Military/Guard" renamed back to
  "Military/Guard" no longer leaves "The Guard/Guard").
- Red first: `tests/domain/powerRenameWritesOnce.test.js` (corpus births C dp-hamlet-0, dp-thorp-14, dp-town-14; every power,
  four shapes, oracle and back; READER 124d's witnesses word for word): line 4 of 4 red (279 failures in (a)); scratch cure
  4 of 4 green.
- NOT in the plan unless ruled: the AI copy's power rename (`narrativeMutations.js :: applyRenameToAiData`, one plain
  substitution) writes "the The P" when P becomes "The P" (READER 124d: 100 of 100 planted). It could take the same
  substitution (the store passes `kind: 'power'`). Asked.
