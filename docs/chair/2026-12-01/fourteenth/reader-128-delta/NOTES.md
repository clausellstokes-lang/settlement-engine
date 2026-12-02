# READER 128 DELTA: NOTES (the evidence behind each answer; CONFIRMED = executed or rendered by this seat)

Seat: READER 128, the delta seat, fourteenth chair (session_019yED1NvWK6am5kNmc2radA). Judges `lane/page-truth-128-2026-11-30`
at EXACTLY ab01c1481f103bef70e6a456a490748374e829e0 (T). The last read: 0ec4cf5fe (P). The line: 08bbea4e7 (B).
Every hour from `date -u`. Worktrees beside the repository: `/home/user/wt/{tip,prev,base}`, `/home/user/chair`; node_modules
linked; `npx husky` in each. Tools in `tools/` (the corpus measure is my predecessor's `rd.measure.jsx`, unchanged but for its
directory); probes in `tools/probes/*.txt`, copied into a tree as untracked files and run BY NAME through
`scripts/gate-tail.sh` (`tools/rr-probe.sh`). Nothing tracked in any tree is touched.

## D1. F2, THE PEOPLE REROLL: MY OWN PLANT (CONFIRMED, executed on P and on T; 01:47–01:55 UTC)
**The product's roads, read first.** The store calls `regenNPCsPipeline(settlement, settlement.config, { locks })`
(`src/store/settlementRegenAction.js :: regenSectionAction`): no mode (so `rebalance`), no seed, a canon town refused. A card is
KEPT when `tagEntityCanon` makes it canon or locked: `_authored` (the ONE DM edit that sets it is the inline secret edit,
`npcComponents.jsx` → `applyUserEditAction('npc', idx, 'secret.what', …)`; the edit queue's `edit-npc` facets set no
`_authored`), an old save's padlock (`locked: true`), or an event's creation (`createdByEventId`, ADD_NPC). A KILL_NPC or
ASSIGN card is NOT kept (`killNpc` stamps `removedByEventId` only). The DM cannot type a "How they deal" line (no editable path).

**The plant** (`tools/probes/rr.probe.test.js.txt`): 44 born towns (C town 25–34, city 15–24, metropolis 0–3, village 10–13;
V town 30–37, city 15–22; none of my predecessor's 40), up to FIVE kept cards each, made by the product's own functions:
K1 a card on a coherence-overlay row, its secret edited (`applyUserEdit`); K2 a TITLED face on its title's own row, its secret
edited; K3 a card on a trait-pool line, its secret edited; K4 an old save's padlock; K5 a person ADDED by `mutateSettlement`
ADD_NPC. Ten rerolls a town as the store calls them (no mode), seeds `rdd-<corpus>-<seed>-<k>`: 440 rerolls. Each repeat is
classed (overlay mode / trait pool / title rows / other), who holds it (keeper or fresh), and FORCED only when the class's
holders in the FINAL roster outnumber its rows.

| | P 0ec4cf5fe | T ab01c1481 |
|---|---|---|
| rerolls with a line held twice | 59 of 440 | 14 of 440 |
| of which a KEPT card's line | 57 | 9 |
| NOT forced (a row free in the final town) | 48 (47 overlay, 1 title) | **2** (1 title, 1 overlay) |
| keepers changed (every byte but `id`) | 0 | 0 |
| keepers kept | 440 of 440 (5/5 or 4/4) | the same |
| the ADD_NPC person's line | none | none |

The kept card's `id` is re-issued by design (`regenerationPreservation.js :: mergePreservedNpcs`: "a keeper INHERITS the id of
the slot it took"), on B, P and T alike; every other byte is equal in 880 of 880 kept-card readings.

**THE TWO LEAKS AT T** (instrumented at the merge: `tools/probes/rrx.probe.test.js.txt`, `results/f2-leaks-instrumented-tip.jsonl`):
1. **A TITLED FACE'S OWN ROWS ARE NOT GUARDED** (V dp-city-15, reroll `rdd-V-dp-city-15-9`). The fresh roll held a namesake of
   the kept innkeeper Erin O'Connor at another seat (`npc_river_boatyard`), so the merge seated her there (a namesake takes the
   slot first) and left the fresh innkeeper Liber Nolan (`npc_inns_and_taverns_district`). Liber drew the innkeeper title's row
   by a plain pick (`npcGenerator.js :: generateNPC`, `pickFromArray(titled.presentations)`: no held set on this draw at birth or
   at a reroll; `presentationOnce` guards only `getStressHistory`'s three modes). The title has 3 rows; 2 holders. The page
   (World/NPCs, owner and players') prints "How they deal Friendly while the coin lasts; asks for payment up front from anyone
   they have not seen before." twice. The same leak is on P (unchanged by the cure).
2. **THE OVERLAY GUARD COUNTS THE CARD THE KEEPER WILL DISPLACE** (V dp-city-22, reroll `rdd-V-dp-city-22-4`). The kept
   senior abbot Kaloyan Makarov holds "Helpful in the small practical ways that don't invite scrutiny." (held first, as built).
   The fresh roll's own senior abbot Ctirad Kudryavtsev (the card the keeper then displaces, same role) holds the mode's second
   row, the vintner the third; so when the grove elder Mikhail Nikolayev is dealt, all three rows are held, the guard steps
   aside (`dealingGuard.js :: presentationOnce`, every row held → the plain pick) and he takes the keeper's row. The merge then
   removes Ctirad. Final town: 3 holders on 3 rows, one row free, the keeper's line printed twice (World/NPCs, both pages).
   The held set counts BOTH the keeper and the fresh card of the same seat.

**The builder's plant re-run** (my predecessor's: one overlay card kept, C town 0–24 and V city 0–14, 12 seeds, rebalance;
`tools/probes/rrpred.probe.test.js.txt`) classified in the FINAL roster at T: 300 rerolls, 7 with a repeat, ALL 7 forced (4
overlay 4 holders on 3 rows, 3 trait 4 on 3), 0 involving the kept card, keepers unchanged. The builder's figure exactly.
So "0 after; 7 left are pigeonholes" is TRUE OF THAT PLANT; it is not true of the road (above).

**The forced repeats and what the pages print** (`tools/probes/rrpage.probe.test.jsx.txt`, every rerolled town of T holding a
repeat, rendered whole, owner and players'): each of the 16 repeated lines prints exactly twice on BOTH pages (World/NPCs).
In 7 of the 14 FORCED repeats the fresh card takes the KEPT card's line (6 trait: `dealingLinesOfTown.js` wraps the excess to
`lines[0]`, often the kept card's; 1 overlay: the plain pick); the guard does not prefer to repeat a fresh card's line first.

## D2. THE OTHER ROADS THAT SEAT PEOPLE (CONFIRMED where executed; `tools/probes/roads.probe.test.js.txt`, 15 C towns)
The writers of a card's `presentation` in `src` (census by grep, then read): `npcGenerator.js :: generateNPC` (birth row),
`narrativeGenerator.js :: buildPoliticalNarrative` (the overlay), `people/poolMap.js` (a title's own row re-picked) and
`people/dealingLinesOfTown.js` (the town pass). All four run inside a birth or a people reroll only. Executed at T:
- ADD_NPC (a DM adds a person): 0 lines written; the person has no line (`createNpc` deals none). CONFIRMED.
- KILL_NPC of a pillar, then ASSIGN_NPC_TO_ROLE of a new name (the successor prompt's follow-up): 0 lines written, the new
  successor has none. CONFIRMED.
- EXPOSE_CORRUPTION (11 towns with a corrupt card): its successor (`worldPulse/successorNpc.js`) has no `presentation`; the
  tick's ousting mints the same (`npcVerdictPulse.js :: replaceOustedNpcs`). CONFIRMED (the function; no advance was run).
- The history reroll returns `{ history, _regenSeed }` only. CONFIRMED.
- Undo restores a stored record; an import copies the record's lines (READ; no writer on either path).
- DORMANT, outside the guard and named so by the builder: the full generate's lock carry (`normalizeLocks` reads no lock since
  2026-09-17); the DM layer's re-derive (`dmLayer.js :: rederive`, held `npcs` pins: no re-deal) behind `canEditSettlement`,
  which answers false for every account today (READ).
- The REMOTE reroll (`VITE_ENGINE_REMOTE === 'true'`) runs the edge `engineBundle.js`, stale until the close (the named limit).
