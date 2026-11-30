# K12 MEASURE: THE PERSON's RENAME AND THE STORED SENTENCES (RENAME-TAIL; written 06:31 UTC on 2026-11-29). MEASURE ONLY; NOTHING BUILT

What was asked (the chair's ruling of 05:13): the bracket-stripped possessive stored at birth ("Masao Deng the brewer's name",
C dp-town-2), and what the product's own person rename leaves of the old name.

The product's action: `store/settlementRenameHelpers.js :: renameNpcImpl`, which calls
`domain/factionRename.js :: applyNpcRenameToSettlement` and then the AI copy (K2-10).

The probes: `tools/k12-probe.test.js.txt` (every bracketed person of plan-C and plan-V, each renamed alone) and
`tools/analyze-k12.mjs`, printing `results/k12.txt`. CONFIRMED by execution unless marked.

| measure | C | V |
|---|---|---|
| bracketed people (towns) | 126 (61) | 137 (67) |
| standing in a stored sentence under the STRIPPED form at birth (every one possessive: "B the role's") | 36 people, 28 towns, 49 leaves | 48 people, 39 towns, 78 leaves |
| after the rename: the STRIPPED form left | 36 people, 49 leaves (all) | 48 people, 78 leaves (all) |
| after the rename: the FULL old name left in a stored sentence | 125 of 126 people, 465 leaves, 61 towns | 137 of 137, 542 leaves, 67 towns |
| where the full old name is left | relationships[].description 126, .tension 125, npcs[].secret.what 11, pressureSentence 5, prominentRelationship.* 3 | the same homes: 137, 136, 11, 5, 4 |

THE CAUSE (read, then run):
- `applyNpcRenameToSettlement` rewrites name KEYS only: `npcs[].name`, `relationships[].npc1Name` / `npc2Name`,
  `interSettlementRelationships[].npcName`, the casts' roles and levers.
- It rewrites NO stored sentence.
- So this is not the bracket's alone. On plain-named people (C, first 60 rows, 19 people, each named in more than two leaves),
  91 of 91 sentence leaves keep the old name after the rename: `relationships[].description` / `.tension`,
  `npcs[].goal.long` / `.short`, `prominentRelationship.*`.

THE PAGE PRINTS IT (CONFIRMED on V's 6 towns of the rename-page run, `results/rolename-V6-pages.txt`'s base views):
- after the product's person rename, the owner's page still prints the OLD name;
- dp-village-91: 3 lines; dp-village-99: 5; dp-town-137: 7; dp-city-21: 7; dp-city-78: 10; dp-metropolis-31: 7;
- in World/Relationships, World/NPCs (a secret), Summary/Overview, Foundry and Tonight;
- e.g. "Chagatai Kipchak nursed Senggum Chagatai (the senior guild master) through a winter fever ...".
- My earlier six-town report counted the lines that CHANGED; these lines do not change, so it did not see them.

THE FORMS THE PERSON's REWRITE MUST KNOW, for the chair's cure:
1. the full stored name, which a whole-word rewrite (`lib/wholeWord.js`) already matches, ")" included;
2. the bracket-stripped possessive, "${base} ${role}'s" (every stripped form found is possessive: 36 + 48 people).

The homes are the stored person sentences listed above (relationships, secrets, goals, prominentRelationship,
pressureSentence). A plain-named person needs (1) alone.
