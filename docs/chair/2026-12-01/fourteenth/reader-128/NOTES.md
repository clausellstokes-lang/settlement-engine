# READER 128: NOTES (the evidence behind each finding; CONFIRMED = executed or rendered by this seat)

Base `B` = 08bbea4e7 (the line). Tip `T` = 0ec4cf5fe (the change). Scratch logs and probe outputs are named where they were
read; the tools that produced them are in `tools/`.

## N1. STOPPER: a new red at the tip (CONFIRMED; sent to the chair at once)
`tests/domain/contentSamplePreview.test.js` › "custom-content sample preview > uses canonical unsaved activation paths and
labels their real limits": B 11 of 11 green; T 1 failed / 10 passed, `TypeError: Cannot read properties of null (reading
'startWeekOfYear')`. Cause: U3 (a) 72efaa5fb, `src/domain/traditions/customFounding.js :: adaptCustomTradition` now gives
`window: null`; the test reaches it through `src/domain/content/contentSampleCategoryFixtures.js :: traditionFixture` and
still asserts the seeded week is 1..52. It names `contentSamplePreview`, not `customFounding`, so it was outside the
builder's governing set (833 files) and outside the 85 files run for U3/U5. 72efaa5fb's message names the Content Studio
receipt but not this test.

## N2. A register row made false by U3 (a) (CONFIRMED by reading; no walker reads it)
`src/domain/worldPulse/habitForkRegistry.js` row HBF-101 (`adaptCustomTradition`) still says a DM's rite's
`startWeekOfYear` "is seeded off the tradition's OWN id (randInt(0,51)+1)". At T the function draws nothing (the
`createPRNG` site is gone: 128-S3's entropy pins 36→35, 47→46). Also stale: the comments `src/pdf/variants.js` ("dark ⇒ no
chapter") and `src/pdf/SettlementPDF.jsx` above `litTraditions` ("any export while the traditions layer is DARK ⇒ no
chapter"), which U3 (b) made untrue for an unlit canon town with the DM's rites.

## N3. U4 does not hold through a people reroll (CONFIRMED, executed on B and T)
Probe `.reader-scratch/u4regen*.probe.test.js` (scratch, tools/probes/u4regen.probe.test.js.txt): 25 born towns (C towns 0..24 and V cities
0..14 that hold a card wearing a coherence-overlay row); that card is kept as the product keeps it (a DM edit sets
`_authored: true`, `src/domain/userEdits.js :: applyUserEdit`; rebalance keeps canon), then
`generateSettlementPipeline.js :: regenNPCsPipeline` with 12 seeds each (300 rerolls):
- T: 47 of 300 rerolls hold a "How they deal" line twice; 44 of them are the KEPT card's line taken again by a fresh card.
- B: 61 of 300; 36 of them the kept card's line.
Mechanism (read): the reroll runs `enrichNpcCoherence(view)` over the FRESH roster only, then `mergePreservedNpcs` seats the
keepers, so a keeper's line is never in the guard's held set (`narrativeGenerator.js :: enrichNpcCoherence`,
`heldByOthers(dealingNow, idx)`). The guard raises the keeper collisions (36 → 44): it moves fresh cards off each other's
rows onto other rows of the same mode, the keeper's among them. The same result with `pinned: true`.

## N4. U3 on the screen's surfaces, B against T (CONFIRMED; tools/probes/u3surf, 6 towns × lit/unlit × 4 libraries)
Every generated row is identical on B and T (owner's tab, player view, shared page, search); only the DM's rites change:
"Kept in Deepwinter, the fourth week." (B, an invented season) → no calendar line (T); the session sheet gains a section
"Traditions" listing the DM's rites in an unlit town, none in a lit town. The shared page shows no DM rite in any of the
168 readings (B and T). Odd libraries (null, a string, `{}`, an empty name, a bad motif) crash no surface on B or T; a
nameless row prints as "Custom tradition" (B and T; the admission manifest requires a name).

## N5. U5 under wide plants (CONFIRMED; tools/probes/u5bag, u5pdf)
- The frozen card's bag is EXACTLY `{ phase, customTraditions }`, the rites the store's own array (identity), with every live
  value planted (the working settlement, the AI copy, the system state, the event log, the store's phase, the other custom
  categories, prefs, a live campaign and world, the props' world and graph): none crosses, by identity or by text.
  No library, an empty one, a non-array, odd rows: the bag keeps two keys and the click does not fail.
- Through the real exporter: a planted unauthored field on a rite (`secretNote`, `createdBy`, `dmOnly`) reaches nothing in the
  document's props; the library moves the quote of NO non-rite card (8 towns, unlit and lit twins: 0 of 3–8 cards each);
  in an unlit town only rite cards move.
- AFTER FREEZING: the frozen PDF follows the library at the click. A rite renamed prints the new name; a rite deleted
  removes the chapter. The card's only words are "Frozen until …. Reactivate or export." and the button's title "Export this
  settlement as a PDF, yours to keep even while frozen": nothing tells the DM the rites chapter is read live.

## N6. The AI grounding still carries U1's old lines (CONFIRMED by grep; a NAMED LIMIT, not this lane's door)
`supabase/functions/_shared/aiGroundingBundle.js` holds "The players arrive as this decision is being forced." and
"someone the players will recognise"; `engineBundle.js` holds those and "the players have already met them", "hired the
party", "approached the party seeking". The bundles were last built 2026-11-19 and their freshness tests are red on B and
T alike (the same 8 failures): the line's own state. U1 reaches the edge surfaces only at the bundle rebuild.

## Pending (UNVERIFIED until run)
Q1's diff; the arrival class re-sized on the whole corpus; Q3 on the rendered pages; the builds.

## N7. 128b's 26 lines read in their rendered places (CONFIRMED; tools/probes/p128b, on T)
On a born town holding all four responding powers (Uaymtzal, a city), each seed's event answered by
`generateFactionResponses` and printed where the product prints it: the composer's preview ("Hook seed: …") and the PDF's
Timeline ("Hook: …"). The 12 tradition hooks on the owner's Plot Hooks tab of the lit twin, every variant of each of the six
pools. All 26 read as grammatical facts of the town; none places the party; none dangles. One clause read cold is awkward and
was so before 128b: T10 "…the first free keeping stirs up who collaborated and who resisted." (it now ends the sentence).

## N8. A 15th seed of the same class, missed by the walker and by 128b (CONFIRMED, rendered)
`src/domain/events/factionResponses.js :: respondAsMerchantGuild`, DEPLETE_RESOURCE: "Two guild houses are now openly bidding
for any party willing to source a substitute supply." It prints in the same two places as F1–F14 (rendered on T). The
walker's PARTY_RE matches "a party could|may", never "any party willing", so the OWED census (28) never held it. Softer, by
the same rule: "A retired captain reaches out, claiming someone inside the watch enabled the attack." (reaches out to whom).

## N9. The second-person arrival class: the walker sees one line of it (CONFIRMED on the corpus pages)
The walker's one OWED arrival line ("…sees your group, and is gone.", narrativeData.js STRESS_DESCS) is caught only by the
words "your group". Its own header rule ("a line of the town says what happens there, never who arrives") reaches its
siblings, which it cannot see. On the whole base corpus (1,800 towns; the lines are the same on T, Q1): a STRICT second-person
sentence of arrival or visit (the reader reaching, entering, passing, coming again; "How they deal" manner lines excluded)
prints in 519 towns (C 282 = 31.3%, V 237 = 26.3%), on BOTH the owner's page and the players' page (Overview, Defense); with
the manner lines, 921. The same order as the U1 defect itself (the pilot: 31.4% C, 36.0% V). Examples (first 1,421 towns),
e.g. "Come to {town} by the road and you come in by a gate, where someone
sees you come." (110 towns, Defense), "The first person you meet on the road into {town} wants to know your business…" (80),
"{town} has no one thing to look at as you come in…" (66, Overview), "You come into {town} along the riverbank…" (16),
"More army carts pass through {town} every time you come…" (18), "In {town} you see thin faces at every door, and more of them
each time you pass through." (15). Sources: narrativeData.js ARRIVAL_SCENES, arrivalProse.js, the DS-DEF and DS-STR prose
leaves. A class for the chair to rule (read-aloud second person), not a cure inside 128.

## N10. Mutants (CONFIRMED; tools/rd-mutants.py, rd-mutants.json, in a scratch archive of T, every file restored and compared)
27 mutants of the new rules: 25 KILLED by the branch's own tests, 2 SURVIVE:
- M13b: the compromised_presents_professional mode left unguarded (`presentationOnce(…, null)`): U4's three births never
  draw that mode, so 6 of 6 pass. One of U4's three guarded modes is unpinned.
- M18: every field of a DM's rite handed to the PDF document (`...c` in `generateSettlementPDF.js :: customRitesForPrint`):
  no branch test plants an unauthored field. My probe's planted-field arm kills it (1 failed, tools/probes/u5pdf).

## N11. The registers by their doors (CONFIRMED)
`node scripts/wiring-census.mjs --check` exit 0 and `node scripts/check-observed-shape-readers.mjs` exit 0 on T. The 14
register walkers on T: 432 of 432 (entropyRootCensus, mutationCoverageManifest, negativeAssertionAnchor, observedShape
Baseline/Readers/Sentinel, partyPlacingLines, presumedThings, presumptionClasses, proseDrawnAnchors, proseEntryContradiction,
proseNumerics, proseWiringCensus, sovereigntyLightingContract). The hand re-keyed rows, at both ends: on B the same walkers
(less partyPlacingLines) 415 of 415 that ran; presumedThings' worker was killed by the box's memory limit (my load, not the
test), re-run alone: 43 of 43. So every hand re-keyed row holds at both ends (the old row on the old line, the new on the new).
`createPRNG(` sites: B 36 in src/domain, 47 in src; T 35 and 46 (the one customFounding site).
The merge 39e025732 equals `git merge-tree` of its parents except the two conflicted registers, each the line's side exactly.

## N12. 128-S1's departure in form (CONFIRMED)
The union of UNIT-PROOFS' three lists equals the WIP 82e20ba4e's 16 non-record paths. U4's archive rebuilt (b340f50a0 + its
four files): red first 3 of 6 (dp-town-27, -32, -69), green 9 of 9 with dealingLines.test, the mutant 3 of 6. The stored golden
rows reproduce the builder's table on all four corpora (tip = U1 ∪ U4, U2 0, 0 unexplained); my own x46 rows on b340f50a0 and
on the U4 archive equal the stored rows 60 of 60 each, and U4 alone moves the same four.

## N13. U3 (b) and U5 hold only in a CANON export (CONFIRMED; tools/probes/u3phase, on T)
The real exporter on unlit C dp-city-4 with one rite of the DM's, every variant of `src/pdf/variants.js` × both phases: a
Traditions chapter prints for `canon_dossier`/canon and `campaign_state`/canon only (1 each); every DRAFT export (4 variants)
and `draft_brief`/`timeline_packet` in canon print none (the variants' `traditions: 'if-canon'` gate). So a DM's town in draft
shows the rites on its tab and its session sheet, and its PDF prints none; a frozen card of a draft save likewise. The claim
("the PDF of an unlit town prints only the DM's rites") holds for canon exports; its test passes `phase: 'canon'` and says so.

## N14. The library a frozen PDF reads is this browser's (CONFIRMED by reading)
`src/store/customContentSlice.js` keeps the library in owner-scoped localStorage with an asynchronous cloud hydration; the
free tier's view is read-only (`ReadOnlyCustomContentList.jsx`: "no command writer"), so a lapsed DM cannot edit or delete a
rite in the product, but the frozen export prints whatever library this browser holds at the click (none until it has
loaded). Whether a DM who still holds a frozen save can ever change the library in the product (a paid tier with a save
over its cap) is UNVERIFIED here; where it can, the next frozen PDF follows the change (N5).

## N15. The cost (CONFIRMED; tools/rd-build.sh, rd-first-paint.cjs, a fresh `npm run build` on B and on T)
First paint (the entry and every modulepreload of index.html): raw 1,211,785 → 1,211,561 (−224 B); gzip -9 386,830 → 386,815
(−15 B); Brotli 11 324,619 → 324,704 (+85 B): the builder's figures exactly, under the signed +300 B raw. The workers:
generation.worker 2,752,903 → 2,752,938 (+35 B); advanceInterval.worker 3,011,730 → 3,011,827 (+97 B); pdfRender.worker
3,158,491 → 3,158,332 (−159 B); customContentPreview.worker 2,943,814 → 2,943,734 (−80 B) (the builder named the first only).
Lazy chunks: SessionMode +1,226; customCategoryDefs a new chunk of 1,114 (CompendiumPanel −914); SettlementPDF +422;
engine +306; generateSettlementPDF +280; SettlementsPanel +187; engine-core +142; data-lazy −667; data −372. All assets
+1,590 B. `VERIFY_DIST=1` tests/build: 13 red on B and on T, the same 13 by name (the line's: bundle replay and service parity,
the worker ceiling, the four first-paint budgets).

## N16. U1's 14 spans read cold on T's pages (CONFIRMED, the corpus pages)
They print on the owner's Crisis, Plot Hooks and Power tabs and the session screen (never on the players' page, B or T). All
read as grammatical facts of the town; none dangles or places the party. Two things a cold read finds:
- The occupied hook adds a fact (`crisisHooks.js :: CRISIS_HOOK_SLOTS` occupied fill, `stressTypes.js` occupied). C dp-city-23
  (a city of 7,578): B "…collaborators include Pilgrim Noll, someone the players will recognise." → T "…include Pilgrim Noll,
  someone everyone here knows." Pilgrim Noll is "the luxury merchant", importance minor, rank member. C dp-metropolis-132:
  "…include Mimir Flokason, someone everyone here knows." (a notable alchemist of a metropolis). The rule was "no new fact";
  the old clause was the party's acquaintance, the new one is the town's fame. The chair accepted the table line by line.
- The succession hook's new words repeat a history description verbatim (`historyData.js` byMemory "Who will lead next is the
  quarrel of the day, and the would-be successors are each gathering support"): C dp-city-34 on T prints the clause in
  Summary/Overview, Summary/Crisis and World/History of one page; 24 of 1,800 towns hold both on B.

## N17. Q1, nothing else moved (CONFIRMED; tools/rd-diff.mjs over the two whole runs, 1,800 + 1,800)
Determinism first: my tip run equals the builder's stored 128b run (`measure/b128`) on every hash of all 1,800 towns (births,
towns, the three pages, the grades), as my base run equals its `measure/line`. So U3, U5, U6, 128b and the register commits
move nothing in the corpus. Base → tip:
- births moved 636 (C 312, V 324) = U1's 571 ∪ U4's 124 towns. Every moved RECORD leaf is attributed: U1 929 (the old leaf with
  U1's rewrites is the new leaf), U4 367 (a card's presentation row, or a leaf differing only by that row's swap); OTHER 0;
- the owner's page moved in 667 towns (C 320, V 347): the 636, and 31 whose birth is unmoved, every one on Systems/Power
  (U1's DS-POW-6 advisory, drawn at view time); the session screen in 259 (C 113, V 146); owner's grades 0;
- page lines, paired one by one: U1 950, U4 286, U2 696, QUOTE 7, OTHER 0. The 7 QUOTE lines are townspeople's quotes (and
  one speaker) on other cards, in 6 towns, each a town where U4 re-dealt a card: the quote plan takes a speaker's temper from
  `presentation.disposition` (`voicePlan.js`), and U4 swaps the whole row (impression, disposition, behaviour). A knock-on of
  U4, e.g. C dp-town-69 (U4 alone): "Every order waits on materials that cost more each time." → "The neighbours get small
  repairs for free, for their patience." on an institution card;
- the players' page moved in 1,473 towns (C 761, V 712): 772 with changed lines (U2's trust row in 696, the base's band gaps,
  and U4's rows, which the players' page prints too), 701 order-only, every reorder inside Summary/Foundations (U2's score
  change re-sorts the rows). So the players' page moves by U2 AND U4, never by U1. Players' grades moved in 1,798.
These are the builder's merge figures exactly (636, 667, 259, 1,473, 1,798, 0).

## N18. Q3, U2 as a tell (CONFIRMED on the rendered pages of all 1,800 towns at T; no NEW way found)
- The owner's grade never takes the -4 (0 of 1,800); the players' takes it in 2: V dp-town-47 (36 → 32) and V dp-town-101 (45 →
  41), both "Strained" on both pages. The printed trust row differs between the two pages in 0 of 1,800 towns; 783 towns hold
  a veiled card, and in every one the players' row equals the owner's (`rd-u2.mjs` prints 20 of them with both rows).
- The score and the contributor ("No one here stands out…") print on neither page; the players' grade reads only the players'
  record, which shows no head exactly where the page shows none. A player cannot learn from the grade, or from its absence,
  what the page does not already show.
- In both towns the players' Power tab says "No named seat-holder stands in the record." It does so on 39 V towns, B and T
  alike, and never on an owner's page: a pre-existing pattern ALREADY IN THE RECORD (the eleventh chair's handoff, routed to the
  share lane as A19). Not U2's; U2's -4 lands in 2 of those 39.

## N19. Q4, U4 on the corpus (CONFIRMED)
- Repeats on the record: B C 84 / V 65 towns (overlay lines 137, trait lines 25) → T C 18 / V 13 (overlay 9, the rows of a
  mode all held; trait 25, E13b's ruled exhaustion). The owner's page prints a line twice in exactly those towns (149 → 31),
  the players' page likewise; on every town of B and T the owner's page prints exactly the record's lines and the players'
  page the owner's.
- Every birth whose dealing moved held a repeat on B: 124 of 124. 152 cards re-dealt: 144 held a repeated line, 8 did not (a
  CHAIN: the held set counts a later card's pre-overlay line, which that card is about to lose, so an earlier card falls
  through needlessly; V dp-town-16: card 8 P→Q, then card 15 R→P). The town-level claim holds; the 8 cards' whole rows move.
- Deterministic: B = the builder's line run, T = its 128b and merged-tip runs, on every hash.
