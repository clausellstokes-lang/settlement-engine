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

## D3. STOPPER: A SAVED OCCUPIED TOWN PRINTS THE COLLABORATOR SENTENCE TWICE (CONFIRMED by render; sent to the chair 02:2x UTC)
`src/domain/crisis/crisisHooks.js :: CRISIS_HOOK_SLOTS.occupied` keys on the phrase `'known faces.'` since f2935e0b4 (fill
`known faces. ${OCCUPIED_COLLABORATOR_SENTENCE}`). The stress entry STORES its template at birth (`stressGenerator.js:62`,
`assembleSettlement.js:228`) and nothing re-reads it from the catalog on load (grep of `src/lib`, `src/store`, the normaliser
and the migrations: no writer of `crisisHook` but the birth). Every town saved before the tip (the line's text, and master's,
`git show origin/master:src/data/stressTypes.js`: the same sentence) stores "…people who aren't known faces. The occupation's
local collaborators include someone the players will recognise." The new phrase occurs in it; the old sentence stays.
Executed (`tools/probes/births-json` on the line, then `tools/probes/savedpage` on each tree; `results/f5-line-born-on-*.jsonl`):
the 70 F5 towns born on the LINE and rendered whole on the line's page and on the TIP's page. The 6 occupied towns with a
collaborator cast (C dp-city-23, dp-metropolis-132, dp-town-32, dp-village-86; V dp-city-23, dp-metropolis-132), on the tip:
- C dp-city-23, Summary/Crisis: "A resistance cell needs outside help: people who aren't known faces. The occupation's local
  collaborators include Pilgrim Noll. The occupation's local collaborators include someone the players will recognise."
- the line, the same record: "…The occupation's local collaborators include Pilgrim Noll, someone the players will recognise."
The 15 with no collaborator print the stored text unchanged on both (the party clause a saved town keeps, as on the line).
`crisisHookFor` feeds OverviewTab, SummaryTab (and its copied "Active Crisis" text), the quick guide, crisisPage and the PDF's
view model. The players' page and the session screen print no crisis hook for these towns (rendered). A NEWBORN at the tip
prints right (D4). Not a named limit of the tip; not in the builder's account.

## D4. (3) F3, F4, F7 (CONFIRMED)
- **F3 as printed** (`tools/probes/f3`, a city holding a merchant power, DEPLETE_RESOURCE): the composer's preview "Hook seed: Two
  guild houses are now openly bidding for anyone willing to source a substitute supply." and the PDF Timeline "Hook: Two guild
  houses are now openly bidding for anyone willing to source a substitute supply." Grammatical, a fact of the town, no party.
- **F4, the walker's plants** (`tools/walker-plants.json`, run in a scratch archive of the tip, each file restored and compared;
  `results/f4-walker-plants.tsv`): SEEN (red): a second-person line in ARRIVAL_SCENES (W1) and in arrivalProse.js (W2); "your
  group" anywhere (W5); F3's old line put back (W6). NOT SEEN (green): a second-person line in `narrativeData.js :: STRESS_DESCS`
  (W3), a second-person "How they deal" row (W4), "any party prepared to" (W7, a sibling form the widened regex does not name).
  The header's limit ("a second-person line OUTSIDE these three pools is not seen") is TRUE as written.
- **THE FAMILY IS WIDER THAN THE THREE POOLS** (`tools/you-census.mjs`, `tools/you-printed.mjs` over my tip corpus): the arrival
  scene draws from THREE pools (`src/generators/narrative/arrivalScene.js:52`: ARRIVAL_SCENES, **STRESS_DESCS**, arrivalProse.js);
  the walker names two. STRESS_DESCS holds 41 second-person spans (it is the pool of the walker's own OWED arrival line, "…sees
  your group, and is gone."), and prints on BOTH pages, e.g. "Oxteco is friendly. Everyone you meet is helpful, and everyone you
  meet asks one question more than they need to: where you are going next, and who you know there." (the `infiltrated` stress).
  Also unnamed and printing on both pages: `crisisSummaryVantage.js :: CRISIS_SUMMARY_POOLS` traveller rows ("Crossing {name},
  you pass from one power's ground to another's, and each side notes which way you came."), `safetyProfile.js` ("You will see
  the garrison and city watch on the rounds…"), `narrativeGenerator.js :: SMALL_PLACE_TIER_LINES` ("…you could greet everyone in
  it before noon."). Counts by town: D6.
- **F7, the frozen card clicked** (`tools/probes/pdf`, part B; the real `SettlementCard`, a retention-frozen save, the real
  exporter): the title prints "Export this settlement as a PDF, yours to keep even while frozen; it prints your own traditions
  as they are today." UNLIT town: a rite renamed after freezing prints renamed ("The Salt Wake"); a rite deleted drops; canon and
  draft alike. TRUE. **LIT town** (its traditions mirror; canon): the PDF prints the mirror's 4 rites and NONE of the DM's; a lit
  draft save prints no chapter at all. The sentence is NOT true of a lit town. A town is lit by the campaign: the DEFAULT
  preset `realistic_regional` spreads `ONE_REGEN` with `traditionsEnabled: true` (`worldPulse/simulationRules.js:742–751,
  873–901`); the mover mints the mirror at a settlement's first lit tick (`traditionsKernel.js`). So every campaign town that has
  ticked is lit, and a lapsed campaign DM is who sees the frozen card.

## D5. (4) F6, every variant by a run (CONFIRMED; `tools/probes/pdf`, part A, the real exporter)
C dp-city-4 UNLIT with the DM's two rites: every variant (draft_brief, canon_dossier, timeline_packet, campaign_state) x both
phases prints ONE Traditions chapter with both rites, and the table of contents lists it (8 of 8). Its LIT twin: no DM rite in
any of the 8; the mirror prints in canon_dossier and campaign_state in canon only (the named residue (e)). Every variant declares
`audience: 'owner'`. WHO PRODUCES EACH (read): the dossier's export sheet (`SettlementDetail.jsx:429`, the four variants, the
library passed), the draft export (`ExportDraftButton.jsx:65`, default variant, library passed), the frozen card
(`SettlementCard.jsx:164`, default variant, library passed): all the owner's. The single-dossier purchase page
(`SingleDossierSuccessPage.jsx:186`) passes NO library: its buyer is an anonymous visitor of the homepage hero, so none exists.
No player-facing page offers a PDF (grep of PartyLinkView, PublicDossierView, gallery); the World Book's player mode prints no
traditions. A COLD READ the delta made false: the export sheet shows each variant's `description`
(`ExportSheet.jsx:218,239`); `timeline_packet` says "Lean recap: cover, current state, timeline only." and now prints a
Traditions chapter in an unlit town with the DM's rites (915ed0c32).

## D6. (2) F5's words on NEWBORN towns, counted on every page (CONFIRMED; `tools/f5-words.mjs` over my tip corpus)
My corpus measure on T (C and V, 1,800 births, the owner's page walked whole, the session screen, the players' page; 3 forks,
all exit 0): 21 occupied towns, 6 with a collaborator person in the cast, 15 with none (C 8, V 7). The occupation hook prints
21 times, all on the owner's page (Summary/Crisis), never on the session screen or the players' page. BROKEN: 0. Each of the
15 prints exactly "A resistance cell needs outside help: people who aren't known faces." (no "include", no double space, no
"..", no " .", no trailing space, no lower-case sentence start); each of the 6 exactly that and "The occupation's local
collaborators include <name>." The six named are cards of their town, alive, and the same tab's cast row names them
("collaborates: Pilgrim Noll · corrupt, with ties to the underworld"): C dp-city-23 Pilgrim Noll, C dp-metropolis-132 Mimir
Flokason, C dp-town-32 Heracles Melas (all "corrupt, with ties to the underworld"), C dp-village-86 Mathilde Müller ("the most
ambitious of a power that gains"), V dp-city-23 Pansa Nasica, V dp-metropolis-132 Sisinnios Nikerites. (The cast's own choice,
the line's: no card mentions the occupiers.) The succession hook prints in all 49 succession towns as "The would-be successors
each believe theirs is the legitimate or best claim. Each of them is partly right." The tension's clause ("…are each gathering
support") prints in 69 towns, at most TWICE a page (Summary/Overview and World/History, owner's AND players' page), never thrice.
LINE → TIP on the 70 (line-born on the line's page against tip-born on the tip's page, `results/f5-*`): 6 lose ", someone the
players will recognise"; 15 lose the sentence "The occupation's local collaborators include someone the players will
recognise." (128-S9's); 49 lose "have each approached the players for support". Nothing else in those hook lines.

## D7. (5) NOTHING ELSE MOVED (CONFIRMED; `tools/rd-vs-builder.mjs`, my T run against the builder's stored runs, which my
predecessor showed equal to its own runs of the line and of 0ec4cf5fe on every hash)
- T against the builder's f2935e0b4 births (`measure/tip6-births`): births equal on 1,800 of 1,800.
- T against 0ec4cf5fe (`measure/tip3`, 0ec4cf5fe's src): births move in 70 (C 40, V 30), EXACTLY the 21 occupied + 49
  succession towns, all inside the 636; the owner's page moves in those 70 only; the session screen 0; the PLAYERS' PAGE 0 of
  1,800 (every veiled town included); the owner's and the players' grades 0. So no new tell: the players' page, its trust row
  and its length are byte-equal to 0ec4cf5fe's in every town, and the 70 moved lines are owner-only hook lines (D6).
- T against the line (`measure/line4`): births move in 636, the SAME 636 towns as 0ec4cf5fe's; the owner's page 667, the
  players' page 1,473, the players' grades 1,798, the owner's grades 0 (the builder's figures and my predecessor's).

## D8. (8) THE `/settlements` PHONE FLOOR (CONFIRMED)
At T: `tests/components/phoneChromeFloor.census.test.js` 9 of 9; `/settlements` floored 867. JOINED with point 129 (its branch
now at 39ff911a4, not e66c63d70): `git merge-tree` of ab01c1481 and 39ff911a4 conflicts only in three registers (the mutation
manifest, this census file, the lighting baseline); `src` merges clean. On that merged source with T's census file the census
measures `/settlements` floored **866** (867 → 866: 128's motif chip +1, 129's Provenance chip −1; 129's own file says 865), and
two reds that are 129's own (the `/world` route gone: the route floor 36 → 35 and its stale row). So the joined row is 866, both
causes named, once, by the census's door (`results/f8-phone-census-joined-128-129.log`).

## D9. (2)/(5) LINE BY LINE ON THE 70 MOVED TOWNS, 0ec4cf5fe AGAINST THE TIP (CONFIRMED)
The 70 born on 0ec4cf5fe and rendered whole there (`results/f5-0ec4cf5fe-born-all-lines.jsonl.gz`) against my tip corpus:
the players' page equal in 70 of 70, the session screen equal in 70 of 70; the owner's page differs ONLY in the hook lines:
49 × "The would-be successors are each gathering support, each believing…" → "The would-be successors each believe…";
21 × "…include {name}, someone everyone here knows." / "…include someone everyone here knows." → 6 × "…include {name}." and
15 × "…known faces." Four more lines differed in ONE town, C dp-city-23, the first town of an un-warmed process (a quote, a card
head and the Systems/Power deity panel missing on the 0ec4cf5fe side); rendered again second in line, it differs in the hook line
alone. (My savedpage probe has no warm-up test; every finding above was re-checked warmed where it mattered, the stopper's town
included: `results/f5-line-born-on-tip-warm-city23.jsonl` prints the doubled sentence.)

## D10. THE BUILDER'S 7 PIGEONHOLES ON THE PAGE (CONFIRMED; `results/f2-predecessor-plant-pages-tip.jsonl`)
V dp-city-0 #3, dp-city-2 #0 and #8, dp-city-3 #6, dp-city-5 #11, dp-city-6 #8, dp-city-7 #8: each FORCED in the final roster
(4 holders on a 3-row overlay mode or a 3-line trait pool), each fresh + fresh; each prints its line exactly twice on the owner's
page AND the players' page (World/NPCs). Three of the seven are "Asks good questions about your journey. Remembers the answers."

## D11. THE DELTA'S TESTS, READ (what each can and cannot see)
- `tests/domain/crisisHooks.test.js` (5 new): every arm builds the hook from the CURRENT catalog text; none hands
  `crisisHookFor` / `slotCrisisHook` a template stored by an earlier engine, so the suite is blind to D3. Its header comment is
  stale ("with no collaborator cast, 'someone here'"), the arms assert the omission.
- `tests/generators/people/dealingLineOnceInTown.test.js` (3 reroll arms, 2 M13b arms): the reroll arms are my predecessor's
  plant (one overlay-row card kept, an explicit `mode: 'rebalance'`); no titled keeper, no keeper displacing a same-mode fresh
  card: blind to both leaks of D1.
- `tests/pdf/customRitesPdfChapter.test.jsx` (F6, M18): 8 (variant, phase) pairs and the audiences; the planted field. Sound.
- `tests/ui/frozenExportNoLiveRites.test.jsx` (F7): the title's exact words only; nothing renders a lit save (D4).
- `tests/lint/partyPlacingLines.walker.test.js` (F3, F4): the widened regex is literal ("any party prepared to" unseen, W7);
  the pools are two of the arrival scene's three (D4).
- `contentSamplePreview` (window null), `powerEconomyFreshness` A5 (35/46), `phoneChromeFloor.census` (867): moved by meaning
  or by their doors, each with the cause in the comment.
- 128-S5's slice is direct importers only. A grep of `tests/`, `e2e/`, `scripts/` for the delta's changed words finds 7 test
  files OUTSIDE the 1,023 (exportSheetStrandedPick, seat/holderOfSeat, seat/seatContest, seat/seatTransfer, foundryFaithGate,
  foundryManifest, and the sameness walker in tests/lint): run separately (D12).

## D12. THE NAMED LIMITS, EACH CHECKED
1. "Two edge bundles stale until the close rebuilds them": TRUE (READ, counted). `supabase/functions/_shared/aiGroundingBundle.js`
   and `engineBundle.js` (built 2026-11-19, 319d75ac1) hold the line's occupation sentence ("someone the players will
   recognise": 1 and 2 times), the line's succession clause ("have each approached the players for support": 1 and 1), "The
   players arrive as" (1 and 1), and no `presentationOnce` / `heldDealing` (0 and 0). A remote build (`VITE_ENGINE_REMOTE`) births
   and rerolls through the second until then.
2. "The fourth unit re-plans 7 quotes in 6 towns": my predecessor's executed figure against the line. NOT re-counted against the
   line by me; at this tip every page equals 0ec4cf5fe's but the 70 owner hook lines (D7, D9), so the count stands.
3. "The arrival scenes' voice": the owner's; the chair recorded (CUT-1) that they stay in the second person. TRUE as a limit;
   the walker's instrument names two of the arrival scene's three pools (D4).
4. "The occupied slot carries its own sentence": TRUE (`crisisHooks.js` CRISIS_HOOK_SLOTS.occupied, its comment names the
   exception); it prints in 6 of the 21 occupied births. It is ALSO the slot that doubles a saved town's sentence (D3).

## D13. THE LIST FOR THE OWNER'S VETO (READ against the delta's `src` diff)
Every printed sentence the delta changes is on `OWNER-VETO-128b.md` as a newborn prints it: F15 "Two guild houses are now openly
bidding for anyone willing to source a substitute supply."; F7 "Export this settlement as a PDF, yours to keep even while frozen;
it prints your own traditions as they are today."; the occupation hook's two forms ("A resistance cell needs outside help: people
who aren't known faces." and that with "The occupation's local collaborators include {name}."); the succession hook ("The
would-be successors each believe theirs is the legitimate or best claim. Each of them is partly right."). The same catalog text
also prints in the Compendium ("At the table: …") and the stressor picker. Not on it (not a wording): the saved town's doubled
sentence (D3). HBF-101's reason and the variants' comments print nowhere.

## D14. THE CHAIR'S 128-S10 CLASS (its message of 02:28 UTC, read 03:16 UTC): STORED LINE-BORN TOWNS OPENED BY THE TIP
The bar (128-S10): a stored town prints either exactly what the line printed or the tip's new form whole, never both.
**Campaign time** (`tools/probes/storedcamp`: made on the LINE (`RR_MODE=make`: a city holding the four responding powers, the 10
events of READER 128's p128b probe answered by the LINE's `generateFactionResponses` and stored as log entries; the town lit
with the LINE's founding mirror, each record given one of the six conditions), then opened on the TIP (`RR_MODE=render`);
`results/s10-campaign-*.txt`), CONFIRMED:
- the PDF Timeline of the stored log: the tip prints EXACTLY the line's 15 stored seeds, party clauses and all ("A junior factor
  approaches the party with…", "Two guild houses are now openly bidding for any party willing to source a substitute supply.");
  a FRESH event on the tip previews the tip's words ("…for anyone willing…"). The line's own; nothing doubled or mixed.
- the Plot Hooks tab of the stored lit town: every tradition hook prints the TIP's wording whole (composed at view time from the
  stored mirror record; `plotHooks.js:632` → `traditionHook`), e.g. "The Common Procession came apart this year. Someone profited
  from the disgrace, or arranged it." where the line printed "…The party may be the ones to find out who." Nothing mixed.
**The PDF of the six** (`tools/probes/pdfocc`, the real exporter, line-born records; `results/s10-pdf-line-born-on-tip.jsonl`):
all six print the doubled sentence in the document too; C dp-thorp-81 (no collaborator) prints the line's stored sentence.
**The whole corpus, stored** (`tools/rds.measure.jsx`, `rds-run.sh`: each town the STORED record of my line run, born and stamped
by the line's code, opened and rendered by the tip's code; `tools/s10-diff.mjs`; `results/s10-stored-class-diff.txt`), CONFIRMED.
My line run equals the builder's stored `measure/line` and `measure/line4` on every hash of 1,800 towns; my tip run against my
line run: births 636, the owner's page 667, the session 259, the players' page 1,473, the players' record 124, the owner's grades
0, the players' grades 1,798 (my predecessor's figures, both ends now executed here). Stored line-born records on the tip
against the same records on the line: 749 towns move; EVERY moved line is one of three: (a) a players' Foundations grade row
(U2, derived at view: the tip's form whole), 696 towns; (b) the Systems/Power advisory (DS-POW-6, drawn at view), 61 towns, each
EXACTLY the line's text less "; every one of them is a thread the party can pull."; (c) the occupation hook, the 6 (D3). The
session screen: 0. Doubled sentences (one sentence twice, or two opening with the same five words) among the moved lines: the 6
only. Lines mixing a sentence only the line prints with one only the tip's newborns print: the 6 only.
**The dealing lines, stored:** 149 stored towns print a "How they deal" line twice on the tip's page, the same 149 as on the line
(the line's own, printed as stored); the tip's newborns 31. **The reroll of a stored town** (`tools/probes/rrs`, my plant on the
line's stored records, the tip's `regenNPCsPipeline`; `results/s10-rr-line-born-on-tip.jsonl`): 440 rerolls, kept cards
unchanged in 440, 14 with a repeat, the same 2 unforced (V dp-city-15 #9, V dp-city-22 #4) as on newborns (D1).
SENT TO THE CHAIR (04:5x UTC): "the class is clean beyond the six", with (1) to (4) above.

## D15. (6) THE TESTS: MUTANTS AND RED-FIRST (CONFIRMED; `tools/mk-mutants.py`, `tools/rd-mutants.py`, `results/mutants-delta.*`)
Each mutant is one exact replacement in the TIP's `src`, made in a scratch copy of the tip (`/home/user/wt/mut`), the test files
named for it run BY NAME through `scripts/gate-tail.sh`, then the file restored byte-equal. KILLED = a test FAILED BY AN ASSERTION
(a load error is not a kill: D16's first form had unescaped quotes and broke a file's syntax; re-run well-formed as D16b).
- **F8's two (my predecessor's, re-run on this tip):** M13b (`src/generators/npcGenerator.js`: the compromised mode handed
  `presentationOnce(…, null)`) KILLED, 3 of 11 in `dealingLineOnceInTown`; M18 (`src/utils/generateSettlementPDF.js`: `...c`
  spread into the rite, every field handed to the document) KILLED, 1 of 9 in `customRitesPdfChapter`.
- **Mine, 17 on the delta's own lines:** F2: D01 (the reroll hands the overlay no kept lines), D02 (`enrichNpcCoherence` ignores
  `opts.heldDealing`), D03 (`keptNpcsOf` returns no keeper), D04 (`keptNpcsOf` reads the lock map only), D05 (EVERY previous
  card's line held: over-holding) KILLED, each by U4's reroll arms (D05 by the dormant byte-identity arm). F5: D06 (a double
  space), D07 (the slot keyed on "known faces" without its stop), D08 (the refused filler "…include someone here."), D09 (U1's
  "someone everyone here knows"), D10 (the tension's succession clause back) KILLED (crisisHooks; D08 and D09 by the
  presumed-things walker's ARM 1). F6: D11 (a LIT town prints the DM's rites too), D12 (the chapter gated on the variant's
  traditions row again), D14 (the Timeline Packet declared a players' variant) KILLED; **D13 SURVIVED, EQUIVALENT**: handing the
  lit chapter the DM's rites changes nothing, because `src/pdf/sections/Traditions.jsx:68` drops them when lit
  (`const dmRites = !lit && …`). F7: D15 (the card's sentence promising a snapshot) KILLED. F3: D17 (the 15th seed's party clause
  back) KILLED by the walker. 128-S4: **D16b SURVIVED**: HBF-101's reason (`habitForkRegistry.js:858`) reverted to the seeded
  week; no test reads a register reason's words (a documentation survivor; the reason prints nowhere).
- Tally: 19 run, 17 killed by an assertion, 1 equivalent (named, with the line that makes it so), 1 documentation survivor.
- What none of them can see: finding 1 (every hook test builds its template from the CURRENT catalog), finding 2's two shapes
  (the reroll arms keep one overlay-row card, no titled keeper, no keeper displacing a fresh card), F7 for a lit save (D11).
- **Red-first** (`results/redfirst-P-src-tip-tests.txt`): 0ec4cf5fe's `src` with the tip's 8 changed test files, run by name
  (05:17-05:19 UTC): 13 red of 87. The 12 new arms are red, each for the delta's own change (F2's three reroll arms, F5's five,
  F6's one, F7's one, the walker's two); A4 (`powerEconomyFreshness`, "the pin-aware guards moved generated output with no pin
  bag") is red too: a known red of the line, red on both. The three tests the delta moved by meaning are GREEN on 0ec4cf5fe's
  `src` with the tip's words (the `/settlements` census at 867, the sample's `window: null`, A5's 35/46): their `src` change
  landed before 0ec4cf5fe, so the delta's edits are test-only cures of three of the shards' 63 (the line's 60 + these 3).

## D16. (7) THE SLICE AND THE GATES (CONFIRMED; `tools/rd-chain-7.sh`, `tools/slice-run.sh`, `tools/slice-fails.mjs`,
`tools/tip-vs-base.mjs`, `tools/rd-build.sh`; every run BY NAME through `scripts/gate-tail.sh`, one at a time, its exit kept)
- **The typechecks at the tip** (02:41 and 02:42 UTC): `typecheck:ratchet` "OK — no type regressions (167 error(s), ceiling
  167)", exit 0; `typecheck:domain:strict` "no strict-type regressions (1113 errors, ceiling 1113)", exit 0. The delta touches
  no ceiling (its diff is `src`, `tests` and `docs` only). **ESLint at the tip** (02:44): 0 errors, 39 warnings, exit 0.
- **The six test files outside the slice that pin a word the delta changed** (05:24 UTC, at the tip): exportSheetStrandedPick,
  seat/holderOfSeat, seat/seatContest, seat/seatTransfer, foundryFaithGate, foundryManifest: 6 files, 141 tests, 141 passed,
  exit 0. (The seventh, the sameness walker, runs in `tests/lint` below.)
- **`tests/lint` whole at the tip** (05:24 to 05:40 UTC): 238 files, 3,468 tests, 4 red in 3 files, exit 1; all 4 among the
  shards' known reds, 0 new: `proseComposed.walker` (A0b, "THE SHIPPED CORPUS READING … SHRINK-ONLY"), `proseCorpusBytes`
  ("RAW is EXACT…", "GZIP sits inside the 1 % band…"), `siteCoherenceRatchet` (C1, "the live row set equals the frozen
  baseline in both directions"): the line's own three files, as the builder says. The delta's walker
  (`partyPlacingLines.walker`) and the sameness walkers green.
- **The builder's slice at the tip** (1,023 files, the builder's own list, in four parts of 256/256/256/255 by name; 05:44 to
  06:56 UTC, part 1 re-run whole after the push's gap): 10,363 tests, 10,321 passed, **42 red in 24 files**, 0 suite errors:
  EXACTLY the builder's "24 red files / 42 tests", and all 42 among the shards' known reds (`results/slice-tip-summary.txt`).
- **Every red at the tip, run BY NAME at the BASE** (the line 08bbea4e7; the 25 files red at the tip in the slice, `tests/lint`
  and the outside six, all present there; 06:56 to 07:12 UTC): `tools/tip-vs-base.mjs` over 13,969 tip tests: 46 red at the
  tip in 25 files, **46 red at the base too, 0 new at the tip, 0 outside the LAND128 shards' list** (`results/tip-vs-base.txt`).
  So at ab01c1481 the only reds are the line's own, as claimed.

## D17. THE FINAL SHA fea8cff6b (the chair's message, queued 06:55:02 UTC, read 06:55:05 UTC): THE DELTA ab01c1481..fea8cff6b, READ
"YOUR FINAL IS ON THIS SHA … what you executed on ab01c1481 STANDS wherever `git diff ab01c1481 fea8cff6b` does not touch it (say
so by file); re-run only what the delta touches." Fetched; `fea8cff6b5b0b6c422be7b20c680cabe5b1960ac` the remote tip (06:51:15
UTC commit). 13 commits; 31 files: `src` 6, `tests` 2 + 2 fixtures, the lighting census, `docs` (the builder's proofs and
measure). Worktrees added: `/home/user/wt/fea` (fea8cff6b), `/home/user/wt/rf2` (ab01c1481 with fea8cff6b's two changed test
files and two fixtures: the red-first tree), `/home/user/wt/hist` (moved between the delta's own commits for (d)); the mutant
tree `/home/user/wt/mut` re-copied from fea8cff6b's `src` and `tests`.
- `src/domain/crisis/crisisHooks.js`: the occupied slot `carries` OCCUPIED_COLLABORATOR_SENTENCE; `slotCrisisHook`: when the
  (resolved) stored hook already holds the sentence's lead ("The occupation's local collaborators include "), the holder's name
  and ", " go after the lead if the cast holds one, else nothing; the slot's own fill is skipped. The LINE's slot was phrase
  "someone the players will recognise" → "{holder}, someone the players will recognise" (`git show 08bbea4e7:…` and master's
  db832c892 the same), so a stored line hook prints the line's words exactly. Only `occupied` has `carries`.
- `src/domain/regenerationPreservation.js`: `keptDealingOf` (the kept cards' lines, trimmed: the old inline expression, typed) and
  `displacedSlotsOf` (each keeper's slot by the merge's own `chooseSlot`, read on the fresh roster BEFORE the enrichment; the
  merge itself chooses on the ENRICHED roster).
- `src/generators/generateSettlementPipeline.js :: regenNPCsPipeline`: keptDealingOf to `generateRepresentatives` (a 6th
  parameter) and { heldDealing, displaced } to `enrichNpcCoherence`; `narrativeGenerator.js`: a displaced slot holds no line,
  before and after its own deal; `npcGenerator.js`: a titled face's row by `presentationOnce(rows, options.heldDealing ?? null)`;
  `people/representatives.js`: on a reroll a COPY of the kept lines, each dealt title row joining it; at a birth null.
- Births cannot move for ANY seed (READ): with nothing held `presentationOnce` → `drawRefusingHeldThrough` spends ONE roll,
  `random()` = `_roll()`, index `Math.floor(u * len)`, exactly `rngContext.pick`'s (`pick` = `arr[Math.floor(_roll() * len)]`);
  an empty pool rolls neither. Executed for C and V below (D19).
- No escape hatch added: no `any`, `ts-ignore`, `ts-expect-error` or `eslint-disable` on a `+` line of the `src`/`tests` diff;
  the one `any` cast of the line's inline expression is gone. Registers: ONLY `tests/lint/.lighting-census-baseline.json`
  (titles 32,555 → 32,560, suiteTitles 9,119 → 9,122: the 5 new `it`s and 3 new `describe`s of the two test files).
- The two test files: `crisisHooks.test.js` 3 arms (C dp-city-23 stored, a cast; C dp-thorp-81 stored, none; the general arm, all
  21 line-born occupied entries word for word as the line's render printed them); `dealingLineOnceInTown.test.js` 2 reroll arms
  (C dp-city-1 five kept; C dp-town-27 titled-row faces kept), each asserting no FRESH card holds a KEPT card's line.
- WHAT STANDS FROM ab01c1481, BY FILE (the delta touches none of these): finding 3 (F4: `narrativeData.js`, `arrivalScene.js`,
  `partyPlacingLines.walker`), finding 4 (F7: `SettlementCard.jsx`), finding 5 (F6: `src/pdf/variants.js`), finding 6 (the
  regex literal; `crisisHooks.test.js:310` still "with no collaborator cast, 'someone here'"; `entropyRootCensus.walker:799`
  still "36 … 47"); answers (3) and (4) whole; (2)'s newborn words (`stressTypes.js` untouched; the slot re-checked in (a));
  (6)'s results for the previous delta's six other test files and its mutants (files untouched); (7) at ab01c1481 (D16) as
  ab01c1481's; (9) items 1 to 3. RE-RUN on fea8cff6b: everything the six `src` files and two test files reach (D18 on).
- **`npm run build` on the line** (`tools/rd-build.sh` on /home/user/wt/base, 07:12 to 07:17 UTC): exit 0; the first paint
  (`rd-first-paint.cjs`, the entry and every modulepreload `index.html` names: 8 files) **raw 1,211,785, gzip -9 386,830,
  Brotli 11 324,619** (the builder's line figure, 1,211,785 raw, exactly). VERIFY_DIST `tests/build` on the line: 72 files, 13
  red in 5 (`engineBundleReplay` 3, `engineServiceCore` 1, `engineServiceStoreParity` 4, `generationWorkerLazy` 1 (the worker
  ceiling), `vendorPdfLazy` 4 (the first-paint budget tests: the line is itself over 1,175,492 raw)), exit 1: the line's own,
  the reference for the tip's build (`results/build-line.txt`).
- **`npm run build` at ab01c1481** (07:17 UTC on): exit 0; first paint raw 1,211,605, gzip 386,819, Brotli 324,797: against the
  line **−180 raw, −11 gzip, +178 Brotli, EXACTLY the builder's claim** for that tip.
- **ab01c1481's dist** (VERIFY_DIST `tests/build` after its build, to 07:22 UTC): the SAME 13 reds in the same 5 files as the
  line's, title for title (`diff` of the two FAIL lists empty): 0 new with a built dist.

## D20. (c) THE NAMED LIMIT BY A PLANT; U1's REWORDED KEYS AGAINST EVERY STORED HOOK (CONFIRMED where executed)
**The keys** (`tools/sibkeys.mjs`, each tree's own `stressTypes.js` imported; `results/c-print-twin-keys-line-vs-fea.txt`): the
print-time twin map `STRESS_TYPE_PRINT_SIBLINGS` has 5 keys on the line and 5 on fea8cff6b; U1 reworded EXACTLY ONE, the
famine's hook (the line's key ends "…their price is not money. The players can intervene in how this plays out."; fea's
drops that clause); plague_onset's and religious_conversion's hook and note keys are byte-equal. Only `crisisHookFor`
re-answers a STORED text against it, and only the `crisisHook` (grep of every reader: `assembleSettlement.js` reads the
birth set at birth; READ). The line's other reworded sentences (the infiltration hook, the two safety plot hooks, DS-POW-6,
the occupation and succession hooks) are each written only in their own data file on the line (grep), so no other keyed
lookup holds them. **The stored hooks of the 1,800** (`tools/famine-scan.mjs` over my line run's stored records;
`results/c-famine-stored-hooks-1800.txt`): 42 stored hooks are line keys: famine 18 (the reworded key: 14 villages/towns
with a "Mill", 4 cities/metropolises with "Mills (2-5)"), plague_onset 8, religious_conversion 16; the last 24 still find
their twins on fea8cff6b (keys byte-equal), so U1's rewording breaks NO OTHER stored hook's twin. (The 27 other famine towns
store the line's twin, which is no key on either tree: printed as stored on both.)
**The plant** (`tools/probes/mill`, the product's own road: `mutateSettlement` REMOVE_INSTITUTION on every grain mill of the
18 stored records, the same events code on both trees; 07:25 UTC; `results/c-mill-*.jsonl`): before, both trees print the
stored hook with the lever's name, e.g. C dp-village-117 "Sang Xu has stores laid in before the shortage, enough to matter.
They will sell, but their price is not money. The players can intervene in how this plays out." After the mill is removed
(the fact `institution: mill` false on both trees after the grain mill alone, 18 of 18): the LINE prints its twin, "Someone
here still has food put by, enough to matter. They will sell it, but their price is not money. The players can intervene in
how this plays out." (18 of 18); fea8cff6b prints the stored hook unchanged, "Sang Xu has stores laid in before the
shortage, …" (18 of 18). In every one the lever is a cast member still on the roster (the miller 13, the fishmonger 3, the
granary keeper 2), so the slot names a living person: NO "A grain merchant" prints in any of the 18. "A grain merchant"
would print only with the lever gone from the cast; the engine's stored cast keeps a killed lever (`effectiveCastOf` filters
only a DM's cast edit, READ), so only a DM's cast edit dropping the lever reaches it (not planted).
**Verdict on the limit:** what a user sees is the hook as it was before the mill was lost, naming a person who is still in the
town; the words do not mention the mill, so nothing printed is false on its face. It breaks the line's own DECLARED rule (the
main hook `needs: ['institution: mill']`; on the line a refused hook gives way to its twin), and a NEWBORN famine town on
fea8cff6b swaps (its stored key is fea's own; executed, 18 of 18, below). So: a missing refinement, not a visible untruth, in 18 of 1,800 saved
line-born towns (1 %), reached only after the DM removes the mill; the builder's wording "naming a merchant the place now
lacks" is not what prints in any of them.
The PDF (the real exporter, `tools/probes/pdfocc`, canon dossier, every text leaf; 07:27 UTC): each of the 18 planted towns'
PDF prints what its page reader prints: the LINE's "Someone here still has food put by, …" 18 of 18, fea8cff6b's "{lever} has
stores laid in before the shortage, …" 18 of 18. The LINE's page (savedpage, owner's Summary/Crisis): the twin, 18 of 18.
fea8cff6b's page (re-run 08:34 UTC, its helper now in the tree): the stored hook, 18 of 18 (C dp-village-117 Summary/Crisis
"Sang Xu has stores laid in before the shortage, …"). **A NEWBORN** (the same 18 seeds born by the tip, fea8cff6b's births;
the plant again, 08:40 UTC; `results/c-mill-fea-newborn.jsonl`): 18 of 18 swap to fea's own twin, "Someone here still has food
put by, enough to matter. They will sell it, but their price is not money." So one state, two births: the stored town keeps the
lever's stored hook, the newborn swaps.

## D18. (a) THE OCCUPIED CURE ON MY OWN STORED FIXTURES (CONFIRMED where executed)
The 21 occupied towns of C and V (6 with a collaborator cast: C dp-city-23, dp-metropolis-132, dp-town-32, dp-village-86;
V dp-city-23, dp-metropolis-132; 15 without), each the record BORN AND STORED BY THE LINE (`<scratch>/f5/base-born.dir`), and
the same seed BORN BY THE TIP (ab01c1481's birth, which fea8cff6b's births equal: D19).
**The PDF** (`tools/probes/pdfocc`, the real exporter; 07:27 to 07:28 UTC; `results/a-occ-pdf-*.jsonl`): the stored record in
fea8cff6b's PDF equals the LINE's PDF of the same record in **21 of 21**; the collaborator sentence twice: **0**. As printed:
STORED (6, a cast): "A resistance cell needs outside help: people who aren't known faces. The occupation's local collaborators
include Pilgrim Noll, someone the players will recognise." (C dp-city-23); STORED (15, none): "… The occupation's local
collaborators include someone the players will recognise."; NEWBORN (6): "… people who aren't known faces. The occupation's
local collaborators include Pilgrim Noll."; NEWBORN (15): "A resistance cell needs outside help: people who aren't known faces."

## D19. (b) THE REROLL GUARD ON fea8cff6b: MY PLANT AGAIN, WITH AN INSTRUMENT (CONFIRMED; `tools/probes/rrd`, 07:28 to 07:29 UTC)
My plant of D1 unchanged (44 towns, five kept cards by the product's own roads, ten rerolls each as the store calls them: 440),
with ONE instrument: `displacedSlotsOf`'s cards (read on the fresh roster BEFORE the enrichment) against the cards
`mergePreservedNpcs` removes (on the ENRICHED roster), by name, each reroll (`results/b-rrd-fea*.`).
| | ab01c1481 (D1) | fea8cff6b |
|---|---|---|
| rerolls with a line held twice | 14 of 440 | 13 of 440 |
| NOT forced | 2 (V dp-city-15 #9 title row; V dp-city-22 #4 the displaced card) | **1, NEW** (C dp-city-23 #1) |
| keepers changed / kept | 0 / 440 | 0 / 440 (5/5 270, 4/4 170); the ADD_NPC person dealt no line |
The two old leaks are GONE (both rerolls now hold no repeat). **The new one:** C dp-city-23, reroll `rdd-C-dp-city-23-1`: "Asks
reasonable questions. Gives reasonable answers. Nothing out of the ordinary." held by TWO FRESH cards, Felix Uhl (the wizard) and
Hedwig Eisenberg (the chief magistrate): overlay mode `compromised_presents_professional`, 2 holders on 3 rows, a row free, NOT
forced; the same reroll on ab01c1481 held no repeat. **Its cause, by the instrument:** `displacedSlotsOf` named Hedwig Eisenberg
and Josef Kern as displaced, so the overlay held nothing for them; the merge, choosing on the enriched roster (62 cards became 63
and were re-ordered), removed Christine Schulz and Johann Werner instead and KEPT Hedwig, whose line the wizard had drawn.
**The rule's premise fails in most rerolls:** the named set equals the merge's in 46 of 440; in 394 it differs (640 cards named
displaced survive the merge, 640 cards the merge removes were held); the enriched roster keeps the fresh order in 10 of 440 and
is longer (a minted face) in 130; `chooseSlot` scans same-role, same-category and the fallback FROM THE END, so the order picks
the card. So 128-S12's displaced-card cure is not "the merge's own rule": it names the wrong card in 9 rerolls of 10, cures the
two cases it was built on, and makes a new unforced repeat (1 of 440 here). The title-row cure holds (V dp-city-15 #9 clean).
**Births** (`tools/rdb-run.sh` + `rdb.measure.jsx`, births only, C and V, 3 forks, 07:29 to 07:32 UTC; `tools/births-cmp.mjs`):
fea8cff6b's births equal ab01c1481's on BOTH hashes (born, stamped) in **1,800 of 1,800** (C 900, V 900): the guard moves no
birth (so against the line the same 636, against 0ec4cf5fe the same 70). **The named residue** (`tools/residue.mjs` on fea's own
births, its cards' titles and lines): 31 towns print a "How they deal" line twice (34 repeats: 25 trait-pool, 9 overlay, ALL
forced); a titled face's own row held twice: **0 of 1,800**. So "a birth's titled rows stay unguarded" is true of the code and
reaches no town of C or V.
**The whole stored class on fea8cff6b** (`tools/rds.measure.jsx` via `rds-run.sh`: each of the 1,800 records BORN AND STORED BY
MY LINE RUN opened by fea8cff6b's code, the owner's page walked whole, the session screen, the players' page; 3 forks, 07:32 to
08:29 UTC, 601 + 601 + 601 passed; `tools/sr-classify.mjs` and `tools/s10-diff.mjs` against my line run's render of the same
records; `results/a-stored-class-fea*.txt`): **743 towns move (749 on ab01c1481: the six occupied are gone); every moved line
is U2's players' Foundations grade row (696 towns, 1,392 lines) or DS-POW-6's advisory less its party clause (61 towns, 122
lines); the occupation hook 0; UNEXPLAINED 0; a sentence twice 0; a line mixing the line's and the newborns' sentences 0;**
the session screen 0. The 21 occupied towns' owner's-page hook lines equal the line's render in **21 of 21** (C dp-city-23,
Summary/Crisis: "…The occupation's local collaborators include Pilgrim Noll, someone the players will recognise."); none on
the players' page or the session screen. So the builder's claim (1) holds on my own run, page side: the line's text or the
tip's form whole, never both, 0 unexplained (its PDF side for the 61 advisory towns not re-run by me; the 21 occupied PDFs are).
**The page** (savedpage, the owner's page walked whole with the session screen and the players' page, re-run 08:34 to 08:40 UTC
once its helper was in the tree; `tools/fea-occ.mjs`, `results/a-occ-*.`): the stored record on fea8cff6b's page equals the
LINE's page of it in **21 of 21**; a sentence twice 0; the newborn page prints 128-S9's forms (6 named "…include {name}.",
15 cut "…people who aren't known faces."), the stored 6 "…include {name}, someone the players will recognise." and 15 "…include
someone the players will recognise."; neither the session screen nor the players' page prints the hook. (a) CONFIRMED whole.
**The new repeat on the page** (`tools/probes/rrpage` on fea8cff6b, the rerolled C dp-city-23 #1 rendered whole, warmed; 08:40
UTC; `results/b-rrpage-fea-C-dp-city-23-1.jsonl`): "How they deal Asks reasonable questions. Gives reasonable answers. Nothing
out of the ordinary." printed TWICE on the owner's page and TWICE on the players' page (World/NPCs), 62 dealing lines each.

## D22. (e)/(6) THE TESTS OF THE LAST DELTA: RED FIRST, AND MUTANTS (CONFIRMED where executed)
**Red first** (ab01c1481's `src` with fea8cff6b's two changed test files and two fixtures, `/home/user/wt/rf2`, by name, 08:40
UTC; `results/e-redfirst-ab01c1481-src-fea-tests.txt`): **4 red of 47**: the C dp-city-23 stored arm, the general arm of 21
(each red for the doubled sentence), the C dp-city-1 displaced arm and the C dp-town-27 title-row arm. The C dp-thorp-81 arm (no
cast) is GREEN on ab01c1481 too: the no-cast path already printed as stored there, so that arm guards, it does not prove the
cure. The same two files on fea8cff6b: 47 of 47. What none of them can see: finding 1 (the reroll arms assert only that no
FRESH card holds a KEPT card's line; the new repeat is fresh + fresh); a stored town after an act (the mill).
**My plant on the LINE-BORN STORED records** (`tools/probes/rrs` on fea8cff6b: each of the 44 towns the record my line run
stored, edited and rerolled by fea8cff6b's code, 440 rerolls; 08:43 to 08:44 UTC; `results/b-rrs-fea*`): 13 with a line twice,
**1 NOT forced, the same C dp-city-23 #1** (fresh + fresh, 2 holders on 3 rows); kept cards unchanged 440 of 440. A saved
town rerolls into the new leak exactly as a newborn does.
**Mutants on fea8cff6b** (`tools/rd-mutants.py` in `/home/user/wt/mut`, a plain copy of fea8cff6b's `src` and `tests`; the 25
named test files first run unmutated: 25 files, 327 of 327 passed; each mutant one exact replacement, its files run by name
through `scripts/gate-tail.sh`, the file restored byte-equal; 08:44 to 08:53 UTC; `results/e-mutants-fea.tsv`,
`results/mutants-fea.json`). KILLED = a test FAILED BY AN ASSERTION.
- **The builder's three:** E01 (128-S10's stored-sentence guard removed) KILLED, 2 of 67 (crisisHooks: the C dp-city-23 arm and
  the general arm); E12 (the displaced slots not handed on) KILLED, 1 of 92; E13 (the kept lines not handed to the
  representatives) KILLED, 1 of 92.
- **My ten:** E02 (the name without the line's comma) KILLED 2 of 67; E03 (a no-holder stored hook REWRITTEN at print, its
  collaborator sentence cut) KILLED 2 of 67; E04 (the lead read as the whole sentence) KILLED 2 of 67; E05 (the occupied slot
  carries nothing) KILLED 2 of 67; E06 (displacedSlotsOf names no slot) KILLED 1 of 92; E07 (keptDealingOf holds no line)
  KILLED 5 of 92; E09 (the displaced card's dealt line held after its deal) KILLED 1 of 92; E10 (the title row drawn with
  nothing held on a reroll) KILLED 1 of 92. **E08 SURVIVED** (the overlay's STARTING held set counts the displaced card again:
  92 of 92 green): no test reads the order of the deal, so half of the displaced rule is unpinned. **E11 SURVIVED** (a BIRTH's
  titled rows guarded town-wide, so births move: 181 of 181 green across the 11 birth-side people files): no test pins a
  birth's title rows; "no birth moves" rests on the corpus run (D19) alone.
- Tally: 13 run, 11 killed, 2 survivors (E08 a real gap in the displaced arm; E11 a gap behind the births claim). None of the
  13 can see finding 1: every arm passes on fea8cff6b while the rule names the wrong card in 394 of 440 rerolls.

## D21. (d) THE FOUR REDS THE BUILDER'S TIP REFUSED, RE-RUN AT ITS OWN COMMITS (CONFIRMED; `/home/user/wt/hist`, 09:35 to 09:40 UTC)
`npm run typecheck:ratchet` BY NAME through `scripts/gate-tail.sh` at each commit (`results/d-gates-and-refusals.txt`):
- **1d5d866db** (the cure as first written): exit 1, `src/generators/generateSettlementPipeline.js: 1 error(s) (baseline 0) — +1`,
  `src/generators/people/representatives.js: 2 error(s) (baseline 0) — +2` ('_heldDealing' not in the first argument's type).
- **cc9f83474** (declared on the argument): exit 0, 167 of 167.
- **bc352b800** (the lines as their own parameter, the cast typed): exit 1, `src/domain/regenerationPreservation.js: 1 error(s)
  (baseline 0) — +1` ('trim' on unknown). **08cc1f25e** (the flatMap narrowing) is fea8cff6b's `src`: 167 of 167 (below).
`tests/lint/observedShapeReaders.walker.test.js` and `tests/lint/domainAnyCastBaseline.test.js` BY NAME:
- **cc9f83474**: exit 1, 6 red of 66: observedShapeReaders 2 ("expected { reads: 2201, identities: 1554, … } to deeply equal
  { reads: 2199, identities: 1553, … }", files 446 → 447: `settlement?._heldDealing`, a field no writer writes), and
  domainAnyCastBaseline 4 ("src/domain/regenerationPreservation.js: 1 any-holes (allowance 0)").
- **bc352b800**: 66 of 66.
So all four refusals are real and each is cured in code. One correction to the claim's words: the two type regressions were the
PRE-PUSH HOOK's (its ratchet); the two "lint reds" were `tests/lint` walkers, named by the builder's own `tests/lint` run (the
hook runs ESLint, which was clean). WEAKENED NOTHING (READ, the whole `git diff ab01c1481 fea8cff6b`): no ceiling, baseline or
allowance moved but the lighting census (+5 titles, +3 suites, the five new arms); no `any`, `ts-ignore`, `ts-expect-error` or
`eslint-disable` added, the line's one `any` cast removed; the first argument's type back to ab01c1481's.

## D23. (f), (7) AND (8) ON fea8cff6b: THE DELTA'S SLICE, THE GATES, THE BUILD, THE FLOOR (CONFIRMED; `tools/rd-chain-fea2.sh`)
- **The delta's slice** (385 files BY NAME, 4 parts, 08:53 to 09:32 UTC; `results/f-slice-fea-*`): the 37 test files that name a
  function the delta changed, `tests/lint` whole (238), `tests/architecture` and `tests/build` whole, and the 25 files red on
  ab01c1481 (the file list kept). 5,078 tests, 4,898 passed, **45 red in 26 files, all 45 among the shards' known reds, 0 new,
  0 suite errors**; against ab01c1481's own runs (`<scratch>/ab01-all`: its slice, `tests/lint`, the outside six) 44 red there
  too; the 45th (`tests/build/engineServiceCore.test.js`, "the bundle's runGenerationRequest equals the in-process core…") was
  in none of ab01c1481's runs and is red on the line's own build (D16). `tests/lint`: the line's three files only
  (proseComposed.walker 1, proseCorpusBytes 2, siteCoherenceRatchet 1); the lighting census and the two walkers above green.
- **The typechecks and ESLint at fea8cff6b** (09:32 to 09:35 UTC): "OK — no type regressions (167 error(s), ceiling 167)";
  "no strict-type regressions (1113 errors, ceiling 1113)"; ESLint 0 errors, 39 warnings (ab01c1481's 39).
- **The `/settlements` phone floor** (09:40 UTC): `tests/components/phoneChromeFloor.census.test.js` 9 of 9 at fea8cff6b; the
  census row floored 867 (the last delta touches no component). The join with point 129's final sha 3be789566: not re-run.
- **`npm run build` at fea8cff6b** (`tools/rd-build.sh`, 09:40 to 09:44 UTC; `results/f-build-fea.txt`): exit 0; the first
  paint (8 files) raw 1,211,878, gzip 386,925, Brotli 324,733: against the line **+93 raw, +95 gzip, +114 Brotli**, against
  ab01c1481 +273 raw: the builder's figures exactly (its "+273 for the reroll code" too); VERIFY_DIST `tests/build`: the SAME
  13 reds as the line's, title for title.

## D24. THE SHORT MECHANICAL ADDENDUM ON f6e81a0fa (128-S14; the chair's message of 11:2x UTC), THE DELTA ONLY (CONFIRMED)
`tools/rd-chain-addendum.sh`, serial, by name, 11:26:38 to 11:57:28 UTC (31 minutes of machine time); `results/addendum/`.
`git diff fea8cff6b f6e81a0fa`: 13 files, each one of 128-S14's items or its proof (SettlementCard.jsx (1); variants.js (2);
regenerationPreservation.js and generateSettlementPipeline.js (3); the walker's OWED row (4); the docs' named items (5); the E08
arm (6); the Timeline Packet and frozen-card arms; the census +3 titles; `crisisHooks.test.js:310`'s stale comment fixed). Nothing else.
- (a) `tools/probes/pdf` (the real exporter, react-pdf's tree): the frozen card itself, clicked, six saves (unlit canon, a rite
  renamed, a rite deleted, a LIT canon save, an unlit draft, a LIT draft): its title "Export this settlement as a PDF, yours to
  keep even while frozen." on all six, each exporting (unlit: the DM's rites; lit canon: the mirror's 4; lit draft: no chapter):
  TRUE of every one (the line's own sentence, plus a stop). The Timeline Packet's description "Lean recap: cover, current state,
  the timeline, and your own traditions where the town has none of its own. For reviewing what changed.": unlit, draft and
  canon, the DM's two rites printed (ToC "Traditions"); LIT, draft and canon, no Traditions chapter (neither the DM's nor the
  mirror's). TRUE, and the plain reading (yours only where the town keeps none of its own) is what the packet does. Its
  timeline prints in canon only (`timeline: 'if-canon'`), as the line's description already claimed.
- (b) My plant (440 rerolls, each whole result hashed): 14 with a line twice, **0 unforced**, kept cards unchanged 440 of 440
  (5/5 270, 4/4 170); the guard's planned cards equal the merge's removals in **440 of 440** (fea8cff6b: 46); the same plant at
  547ac17fb (the cure before its trim): **byte-identical in 440 of 440**. Births at f6e81a0fa against fea8cff6b: **0 of 1,800**.
- (c) E11 applied to f6e81a0fa's `src` (births only): **0 of 1,800 moved**; the title table holds 147 titles, 441 rows, no row
  shared by two titles (`tools/titlerows.mjs`), so the guard can bite only on two faces of ONE table title in a town. AGREED.
- (d) `tests/lint` whole: 238 files, 3,468 tests, 4 red in the line's three files, 0 new. `npm run build`: exit 0; first paint
  raw 1,212,010 / gzip 387,012 / Brotli 324,883: **+225 / +182 / +264 against the line**, the builder's exactly (+132 / +87 /
  +150 against fea8cff6b); VERIFY_DIST `tests/build`: the line's 13 reds.

## D25. ADDENDUM 2 ON edae4c23a (128-S15: 128-S14 (3) withdrawn; the chair's message of 14:5x UTC), THE DELTA ONLY (CONFIRMED)
WHY (the chair's): JOIN B, the builder and the join seat each measured that 128-S14 (3)'s cure, which I passed in D24, dealt a
SECOND HOLDER of a kept office through a people reroll on f6e81a0fa (105 of 210; 32 of 360). My plant of D1/D19/D24 counted
"How they deal" lines and the kept cards' bytes; it never counted who holds each role after the merge, and D24's instrument
("the guard's cards are the merge's, 440 of 440") measured the new rule against itself. `tools/rd-chain-addendum2.sh`, serial,
by name, 14:53 to 15:3x UTC; `results/addendum2/`.
- (a) `git diff fea8cff6b edae4c23a -- src`: `SettlementCard.jsx` (the frozen card's sentence, 128-S14 (1)) and
  `src/pdf/variants.js` (the Timeline Packet's description, (2)), one line each; `regenerationPreservation.js` and
  `generateSettlementPipeline.js` byte-equal to fea8cff6b's (0 diff lines). (4) and (6) are test files.
- (b) **THE ONE-HOLDER RULE, MY OWN PLANT** (`tools/probes/oh`): the SAME 30 line-born STORED records (15 C, 15 V: villages,
  hamlets, thorps, towns, cities, metropolises; the builder's V dp-village-126 and 100..104 among them), rerolled by each tree's
  code; of the cards whose role one card holds, an OFFICE (29 towns), a TITLE-ROW FACE (27), a TRADE (28) kept by the DM's
  secret edit, each alone and all three together (114 plants), five rerolls each: 570 rerolls a tree. A kept card's role held
  twice: **the line 2** (C dp-city-40, all three: "the watch commander", Egil Nidudsson and Vagn Jokullsson; C dp-village-11,
  the title-row face "Reeve", Sarnai Olqunu'ud and Qutula Jalayir; trades 0); **fea8cff6b 2**, the same; **f6e81a0fa 165**
  (office 11, title-row 105, trade 52; V dp-village-126 "Elder Priest": Eadgyth Klein and a fresh holder in every reroll);
  **edae4c23a 2**, the line's own, its 570 rerolls byte-identical to fea8cff6b's (and to the line's in 550; the other 20 differ by
  the dealing guard's lines). The kept card held its role in every reroll of every tree. Every role one card held before and two
  hold after (kept or not): the line 9, fea8cff6b 9, f6e81a0fa 175, edae4c23a 9.
- (c) My 440 (`tools/probes/rrd`): at edae4c23a byte-identical to fea8cff6b's 440 of 440: 13 with a line twice, 1 unforced (the
  named repeat), kept cards unchanged.
- (d) `tools/probes/pdf`: the frozen card's title "Export this settlement as a PDF, yours to keep even while frozen." on six
  saves lit and unlit; the Timeline Packet's description as in D24, unlit printing the DM's two rites (draft and canon), lit no
  Traditions chapter. Births: 1,800 of 1,800 equal to fea8cff6b's. `tests/lint` whole: 238 files, 3,468 tests, 4 red in the
  line's three, 0 new (its pool-dominance walker re-measured its 2,050-town corpus cold, alone, after the container restarted).
- `npm run build` at edae4c23a (15:26 to 15:31 UTC): exit 0; first paint raw 1,211,878 / gzip 386,906 / Brotli 324,811: **+93 /
  +76 / +192 against the line**, the builder's exactly; VERIFY_DIST `tests/build`: the line's 13 reds. Machine time 14:53:11 to
  15:31:27 UTC: 38 minutes.
- WHAT MY READINGS OF A REROLL-CHANGING POINT DID NOT CHECK: who holds each role after the merge. D1, D19 and D24 counted the
  lines dealt and the kept cards' bytes; a reroll reading must also count every role's holders (offices, title-row faces,
  trades) against the line's on the same stored towns, and never take an instrument that compares a rule with itself as proof.
