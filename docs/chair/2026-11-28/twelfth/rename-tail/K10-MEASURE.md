# K10 MEASURE: THE BORN PAGE PRINTS A BRACKETED NAME's ROLE TWICE (RENAME-TAIL; written 04:57 UTC on 2026-11-29). MEASURE ONLY; NOTHING BUILT

The chair's ruling of 04:27. The generator gives a person whose name another person shares a born name that holds its role in brackets ("Senggum Chagatai (the senior guild master)"). Some views then print the role a second time right after it.

Harness `tools/k10-harness.jsx` (the rename harness's pages): every birth of plan-C and plan-V holding such a person, born, its owner's page and its shared page, every view, and the non-DOM surfaces (PDF, Foundry, Tonight). On each line naming such a person it looks for three things:
- DOUBLED: the full name followed at once by the same role ("X (the alewife), the alewife");
- CELL: Foundry's table, name cell then role cell;
- STRIPPED: the name printed without its brackets ("Masao Deng the brewer").

Counts are in `results/k10-counts.txt`; every DOUBLED and STRIPPED line is in `results/k10-lines.txt`. CONFIRMED by execution unless marked.

| measure | C | V |
|---|---|---|
| towns holding such a person, rendered (errors) | 61 (0) | 67 (0) |
| such people | 126 | 137 |
| lines naming them (owner + share) | 2,789 | 3,274 |
| DOUBLED lines, towns, people | 17, 8, 8 | 42, 12, 12 |
| ... Systems/Power (owner / share) | 2 / 2 | 12 / 12 |
| ... PDF headline; Foundry NPC Quick Reference (the same sentence) | 5; 5 | 6; 6 |
| ... World/Traditions | 3 | 6 |
| CELL (Foundry's NPC table: `| name | title |`) | 124 on 61 towns | 132 on 65 towns |
| STRIPPED lines, towns, people (World/Relationships, owner and share, nearly all) | 40, 15, 18 | 73, 30, 33 |

THE PLACES THAT COMPOSE A NAME WITH ITS ROLE. There are many, and no one helper (read: grep, then each line traced to its composer).

Unguarded: they print the role after a name that already holds it.
- `components/new/tabs/PowerTab.jsx:141-143`, the seat row (`{chain.npc.name}` then `, {chain.npc.role}`);
- `domain/display/governanceAccount.js:334-335`, the seat sentence (`who`, `whoEnd`: three variants and the occupied twins);
- `pdf/lib/headlines.js:430-431`, the NPC headline (`${top.name}, ${who},`), which Foundry reuses (`foundry/journalPages.js:205`);
- `data/traditionDescriptionTable.js:200-206`, six templates `{person}, {title}` (HOUSE.bodyPerson.1-3, HOUSE.placePerson.1-3).
- A table, not prose: `foundry/journalPages.js:211` (`| name | title |`).

Guarded, each with its own copy of the check:
- `domain/people/seatKeeper.js:90` and `domain/people/seatKeeperDisplay.js:57` (`!name.includes(`(${title})`)`).
- A precedent of the same rule, for the office word: `domain/people/cardPowers.js:136` (COHERENCE-POWERS-5: "never doubled").

STRIPPED IS NOT A VIEW's: IT IS STORED AT BIRTH (CONFIRMED on C dp-town-2). `relationships[26].description` holds "Lingling Zhang kept Masao Deng the brewer's name out of a scandal that ruined two others. Masao Deng (the brewer) has voted with Lingling Zhang ever since.", and `.tension` holds "… in front of Masao Deng the brewer's partners."

AND IT BEARS ON THE RENAME, a finding for the chair (`tools/k10-possessive-probe.test.js.txt`): after `applyNpcRenameToSettlement(rec, 'Masao Deng (the brewer)', 'Odalric Venn')`:
- the possessive form stays (2 of 2);
- the FULL old name stays once, in that same description ("Masao Deng (the brewer) has voted with …").
- The person's rename does not reach that sentence. Measured on one town, not counted across the corpus.

## AFTER THE BUILD (544c94545; the proof written 06:24 UTC on 2026-11-29)
The build: the chair's ruling of 05:13; red first at 05824de4c (`tests/domain/nameHoldsItsRole.test.js`, 3 of 3 red, 3 of 3 green).
The proof by render, every town holding such a person on plan-C and plan-V:
- base: 05824de4c, built from the scratch worktree;
- cure: 544c94545;
- `tools/k10-harness.jsx`, now with a hash of every line of every view;
- `tools/analyze-k10-proof.mjs`, printing `results/k10-proof.txt`.

CONFIRMED by execution.

| measure | C | V |
|---|---|---|
| towns rendered (errors) | 61 (0) | 67 (0) |
| DOUBLED lines, base -> cure | 17 -> 0 | 42 -> 0 |
| lines gone / lines come, all views, owner and share | 17 / 17 | 42 / 42 |
| towns whose pages move | 8 | 12 |
| towns where the lines moved differ from the doubled lines | 0 | 0 |
| by view (gone) | PDF 5, Foundry quick reference 5, Traditions 3, Power 2 + 2 | PDF 6, Foundry 6, Traditions 6, Power 12 + 12 |
| births (1,800, sha1, against the base) | 900 identical | 900 identical |

How the cured lines read:
- "Itzel Hau (the alewife), second of Free Elder Council, comes first."
- "It takes place at the mill, with Yafang Song (the miller) presiding."
- "The seat: Clodia Caesar (the quarry master), Elder", where the office is kept and the title dropped.

Towns without such a person cannot move: the helper answers false without a bracket.
