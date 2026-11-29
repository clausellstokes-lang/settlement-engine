# K3-2 (7) MEASURE: what a served `face` and `archetype` give away (the chair's ruling of 02:16 UTC, measure first)

RENAME-BUILD, 2026-11-29, 03:28-04:17 UTC. 124b at c05a7a6bc. CONFIRMED by execution.
- The harness is `tools/k3s7-harness.jsx`; the sums are in `results/K3-2-7-analysis.json`.
- The corpora: every 6th birth of C and of V (150 each, every size), 0 errors.
- EVERY power is renamed by the DM's writer. The SHARED page is rendered as stored, then with every `kind.face` dropped, then with every `kind.archetype` dropped.

## (i) What the shared page prints that differs by them

| value | towns whose shared page moves (C / V) | what moves |
|---|---|---|
| `face` | 1 / 1 | the Power tab's LEADERLESS line under a stress power: "It has no one captain: the able-bodied householders sit on it by turns and decide together." (C dp-thorp-126); "It has no one leader: each cell knows only its own, and no one speaks for the whole." (V dp-metropolis-132) |
| `archetype` | 1 / 2 (8 / 16 lines) | the Power tab's category label of a renamed ruler: "Government" with it, "Other" without (C dp-village-90; V dp-village-114, -120: Elected Reeve renamed) |

## (ii) How many born names map to each stored value (the old names of the renamed powers)

| stored value | born names (C / V) | so a served value gives away |
|---|---|---|
| `face` [6, 22] (the two archetype rows: "other", "noble") | 50 / 65 (Elder Council, Household Council, Feudal Stewardship, …) | a class: nothing |
| `face` [0, 1, 6, 22] | War Council | **the born name** |
| `face` [2, 6, 22] / [6, 7, 22] / [6, 8, 22] / [6, 9, 22] / [5, 6, 22] / [6, 11, 22] | Occupation Authority / Resistance Network / Quarantine Council / Grain Holders / Third Bloc (Neutrals) / People's Council, ONE each | **the born name**: a row is keyed by a power name |
| `archetype` "other" | 3 / 5 | a class |
| `archetype` "government" | 1 / 1 (Elected Reeve) | printed by the page as "Government" |
| `archetype` "criminal" | 0 / 0 in these corpora | (none seen) |

## The proposed shape (NOT built; the chair rules)

- **`face`**: a shared surface reads it, but only for ONE answer, the leaderless line it prints.
  - The proposal: the served kind holds THE ANSWER, `kind.leaderless` (the line's text, or none).
  - The POSITIONS move under the owner-only rule, `kind.dmFace`. The owner-side readers (the mint, the crisis cast's faces, the pointer line) keep reading them.
  - A stress-born power's served record then holds no position, and its born name cannot be read back.
  - Cost: `people/stressPowerFaces.js :: leaderlessLineOf` (and its pointer form, which names the STRONGER power from the roster, a live name) reads `kind.leaderless` where it stands.
- **`archetype`**: the only values stored in these corpora are "other" and "government", and the shared page PRINTS each as the category label.
  - So it is already the answer the page prints, and it travels.
  - "criminal" is never stored here. The writer stores an archetype only where the category does not decide, and a criminal power's category is "criminal".
  - The proposal: where the stored archetype is "criminal" AND the category is not, the writer stores it as `kind.dmArchetype` (owner-only). Otherwise it is unchanged. A guard case plants it.
