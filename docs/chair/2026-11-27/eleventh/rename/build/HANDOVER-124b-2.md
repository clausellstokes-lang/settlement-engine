# HANDOVER: point 124b REOPENED (RENAME-BUILD 2, written at 19:31 UTC on 2026-11-29, the lane at 912d98302)

**Why.** READER 124b's stopper (the chair, about 19:35 UTC on 2026-11-29): with EVERY power renamed by the store's `renameFaction`, three kind-from-NAME readers move owner AND shared lines:
1. `src/domain/display/governanceAccount.js` `lineOf` (`e.name === 'Occupation Authority'`, ~:437) and the same test ~:491 ("The hall is at odds with the Occupation Authority." becomes "... takes its orders no longer.": C dp-thorp-1, -81, -87, dp-hamlet-12);
2. `src/domain/facts/guild.js :: namesGuild` (GUILD_RE, criminal excluded, on `f.faction`/`f.name`): the guild presence (C dp-hamlet-54 Overview);
3. `src/domain/summary/settlementQuickGuide.js :: powersNamed` (~:469: GUILD_POWER, ESTATE_POWER, CRIMINAL_POWER on the name).

**The rulings (R1-R4).**
- R1: route the three through the STORED kind, one reader each; keys from the kind schema, named in the commit; red first (rename every power; red today on each).
- R2: THE SWEEP: every place in `src` deciding anything from a power's name (===, !==, .test, .match, .includes, startsWith, a map keyed by name: seatTable.js:148, holderOfSeat.js:107, cultureOfficeTitles.js:85, stressPowerFaces.js:46, rulingPower.js:422, a called regex helper): route, or one line why it is not a kind reader. Widen the walker (`tests/architecture/powerKindNameReads.test.js`) to equality and called-helper forms; show it red on today's three.
- R3: `kind.dmOccupier` WITHDRAWN: the occupier key must reach the shared record (back to a travelling `occupier`, on TRAVELLING_KIND_KEYS). `dmCreditor` stands unless the sweep finds a name reader of it.
- R4: C and V, 900 + 900: rename EVERY power by the store's action; owner and shared pages against the BORN town: 0 lines beyond the name except the K-named (K8's picks). Births byte-equal. Registers by their doors. Then "TIP? 124b <hash>" with the new delta.

**Proposed keys (sent 19:32):** `kind.occupier` (travelling again); `kind.commerceGuild` (namesGuild's / GUILD_POWER's answer; NOT `guild`, which the guard and the pglite control use as the criminal-guild plain-key plant); `kind.estate` (ESTATE_POWER). The writer: `facts/powerKind.js :: kindFromName` (the name rules live there: OCCUPIER_NAMED etc.); the readers read `powerKindOf(f)?.<key> ?? <name rule>`.

**The harnesses (scratch: /tmp/claude-0/-home-user-settlement-engine/93ce9ee5-824b-5fc3-9ee1-a8072bcf1c60/scratchpad/rt; copies in `tools/`).**
- `build-k3.mjs <tree> <out.mjs> <harness.jsx>` + `rboot-plain.mjs <tree> <bundle> <plan.json> <out.jsonl> [from] [to]`; `rename-harness.jsx` and `rboot-plain.mjs` come from baae9f1b7's `rename/tools/` (not in this folder).
- `k327p-harness.jsx` renames EVERY power by `applyFactionRenameToSettlement(..., { storeKind: true })` and renders owner + shared views; `analyze-k327p.mjs A.jsonl B.jsonl` diffs two runs. R4 needs the BORN town as the comparand: render the born record too, and canonicalise the names (`analyze-k3p.mjs`'s `canon` does that for one power; extend it to every power's old -> new name).
- `k3p-harness.jsx` + `analyze-k3p.mjs` (the K3 proof: the GOVERNING power only, against the born, names canonicalised).
- Plans: C = `docs/chair/2026-11-20/content/kinds/out/k5/plan-census.json`, V = `plan-visitor.json` (900 each).
- The gates as run for the last TIP: `results/TIP-124b-*.tsv`; the runner `scratchpad/run-each.sh <list> <outdir> <jobs>`; base worktree `scratchpad/base-tree` (node_modules symlinked; check out any sha with `git -C <it> checkout --detach`).

**State of the lane at this handover (updated after R1).**
- R1 + R3 BUILT: 05beb30af RED (case (n): the occupier line on C dp-thorp-1, -81, -87, dp-hamlet-12; guildOf on C dp-hamlet-54, dp-village-8; the quick guide's guild clause on V dp-town-49: the only town of all non-city C and V births where that clause moves); 3dddb781d CURE.
- THE KEYS AS BUILT: `kind.occupier` (travels; dmOccupier withdrawn), `kind.commerceGuild` (the chair accepted the name `kind.guild`; built as `commerceGuild` because a plain `kind.guild` is the guard's and the pglite control's planted CRIMINAL-guild key: say so to the chair; renaming it is one edit in powerKind.js, guild.js, settlementQuickGuide.js and the test), `kind.estate`. The criminal exclusion is inside each verdict (CRIMINAL_POWER_NAMED, the readers' own words), no fourth key.
- THE KEY PROOF (CONFIRMED, `results/R1-keys-C-V.jsonl.gz`): every birth of C and V (3,470 | 3,208 powers): the writer's verdict against the name readers' sets: guild 687 | 694, estate 273 | 183, occupier 12 | 9: 0 differences (guild.js's namesGuild, the quick guide's GUILD_POWER and ESTATE_POWER, governanceAccount's `=== 'Occupation Authority'`).
- R2: `R2-SWEEP-DRAFT.md` (a read-only sweep, PLAUSIBLE, not executed): the next seat's starting list. Note guardLineUnderTheLaw.js is only partly routed (the current name is read BEFORE kind.families).
- NOT DONE: R2 (route or one line each; widen the walker, red on today's three); R4 (900 + 900, every power renamed by the store, owner and shared pages against the BORN town, names canonicalised); the registers (the lighting census titles moved with case (n): +3 titles; re-take by its door); the gates; "TIP? 124b".
