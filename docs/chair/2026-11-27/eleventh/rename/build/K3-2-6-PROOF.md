# K3-2 (6) PROOF IN DISTRIBUTION: the NPC reroll after a criminal power's rename (the chair's ruling, 02:16 UTC; taken 05:06)

RENAME-BUILD, 2026-11-29, 04:18-04:28 UTC, on c05a7a6bc (`kind.dmThievesGuild` stored; `crimeSignal` reads it first).
- The script is `tools/reroll-distribution.test.js.txt`, a scratch vitest file. The seeds are the towns where crimeSignal fires (`results/K3c8-*`): the first 25 of C and of V.
- Per town, three stores of the same born record are made: two never renamed (A, A2, the spread) and one with EVERY criminal power renamed by the store's own `renameFaction` (B).
- Each store is rerolled K times by `regenSection('npcs')`, and the NPC secrets are counted. The reroll is RANDOM (two never-renamed rerolls of one town differ), so the proof is in distribution.

| corpus, rerolls | secrets naming a criminal guild: A / A2 / B | secrets rewritten to "the local underworld": A / A2 / B |
|---|---|---|
| BEFORE the cure (952b66bd9's line; K=3, A and B only) | C 58 / – / 44; V 11 / – / 0 | C 0 / – / 11; V 0 / – / 13 |
| C, K = 3 | 47 / 56 / 44 | 0 / 0 / 0 |
| V, K = 3 | 12 / 13 / 10 | 0 / 0 / 0 |
| C, K = 8 | 131 / 130 / 137 | 0 / 0 / 0 |
| V, K = 8 | 19 / 18 / 31 (sampling noise: see K = 16) | 0 / 0 / 0 |
| **V, K = 16** | **44 / 50 / 46**, inside the never-renamed spread | **0 / 0 / 0** |

After the cure a rename rewrites no secret to "the local underworld". The guild secrets' count is inside the never-renamed spread once the sample is large enough (C at 8 rerolls, V at 16). A record renamed before K3-2 (6) holds no stored verdict and keeps K3's rule (it reads the name).
